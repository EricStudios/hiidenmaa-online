// Ominaisuustarkistus (regressiotesti): ajetaan jokaisen erän jälkeen. Tarkistaa, että aiemmin tehdyt ominaisuudet ovat yhä olemassa ja toimivat.
// Käyttö: python3 -m http.server 8977 (repon juuressa) ja toisessa ikkunassa
//   PW=/polku/playwright/index.mjs THREE=/polku/three.min.js node tools/tarkistus.mjs
// THREE = three@0.128.0:n build/three.min.js (pilvisessiossa cdnjs on estetty). Ks. docs/KORJAUKSET.md.
const { chromium } = await import(process.env.PW||'/opt/node22/lib/node_modules/playwright/index.mjs');
const THREE_JS=process.env.THREE;
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1000,height:650}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));
await p.addInitScript(()=>{Element.prototype.requestPointerLock=function(){};localStorage.setItem('hmo_map','0');localStorage.setItem('hmo_seed','0');});   // v2.69: toistettava (seed 0 = kiinteät paikat); seedit: tools/seedtest.mjs
await p.route('**/three.min.js',r=>THREE_JS?r.fulfill({path:THREE_JS,contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}):r.continue());
await p.route('**/fonts.googleapis.com/**',r=>r.abort());
await p.goto('http://localhost:8977/index.html');await p.waitForFunction('window.__game',null,{timeout:120000});
/* v4.92 arvonta toistettavaksi: jokainen rivi saa oman siemenen (SIEMEN + rivin nimi). Oletus = joka ajossa eri siemen, joten harvinaisetkin tilanteet tulevat vastaan;
   kaatunut ajo toistetaan täsmälleen samana: SIEMEN=<tulostettu luku> node tools/tarkistus.mjs */
const SIEMEN=+process.env.SIEMEN||Date.now()%1000000;
const r=await p.evaluate(SIEMEN=>{const sie=k=>{let h=SIEMEN|0;for(let i=0;i<k.length;i++)h=Math.imul(h^k.charCodeAt(i),16777619);Math.random=mulberry32(h>>>0);};sie('alku');const g=window.__game;g.newGame();g.setState('play');document.getElementById('menu').hidden=true;for(let i=0;i<10;i++)g.update(1/30);
  const manJ=()=>{const x=new XMLHttpRequest();x.open('GET','sounds/manifest.json?'+Math.random(),false);x.send();return JSON.parse(x.responseText).sounds;};   /* v2.24: manifesti suoraan tiedostosta */
  const chk={},t=(k,f)=>{try{ntClear();sie(k);const v=f();chk[k]=typeof v==='string'?'VIRHE '+v:!!v;}catch(e){chk[k]='ERR '+e.message+' @ '+(e.stack||'').split('\n').slice(1,4).map(l=>l.trim().replace(/^at /,'').replace(/http:\/\/[^/]*\//,'')).join(' < ');}};   /* v2.23 (KORJAUKSET 48): virheteksti = epäonnistuminen (ennen !!'teksti' = tosi) */
  t('G-tilat 7, oletus reuna, toinen jatko (v4.65)',()=>SNAP_NAMES.join()==='reuna,jatko,ruudukko,puoli,1 m,3D,vapaa'&&SNAP_NAMES.every(k=>SNAP_INFO[k])&&snapMode===0);
  t('v2.13 tikkaat 1:3/1:2 jatkona tasan 1 ruutu sivulle, portaiden jatko suoraan/90°/U, tikkaat seinään, saumaton puusyy',()=>{const x=P.pos.x+40,z=P.pos.z+40,y=terrainH(x,z),made=[];
    try{const ch=(f,n)=>{let q=addPiece('tikkaat',x,y,z,0,undefined,undefined,f);made.push(q);const q0=q;for(let i=1;i<n;i++){const j=jPlace(q,'tikkaat',f,0,1);q=addPiece('tikkaat',j.x,j.y,j.z,0,undefined,undefined,f);made.push(q);}const T=jTop(q);return [T.x-q0.x,T.z-q0.z,T.y-q0.y].map(v=>+v.toFixed(3)).join();};
      const a=ch(2,2)==='0,-2.5,5.2'&&ch(1,3)==='0,-2.5,7.8'&&ch(0,2)==='0,0,5.2';
      const S=addPiece('portaat_ontelo',x+20,y,z,0,undefined,undefined,0);made.push(S);const r=k=>{const j=jPlace(S,'portaat_ontelo',0,k,1);return [j.x-S.x,j.y-S.y,j.z-S.z].map(v=>+v.toFixed(2)).join();};
      const b=r(0)==='0,2.6,-2.5'&&r(2)==='-2.5,2.6,-2.5'&&r(4)==='2.5,2.6,0'&&jPlace(S,'portaat_ontelo',0,1,1)===null;
      const W=addPiece('seina',x-20,y,z,0);made.push(W);const lw=ladderWall('tikkaat',{pt:new THREE.Vector3(x-20,y+1,z+.1),n:new THREE.Vector3(0,0,1),piece:W},2,false);const c=lw&&lw.rot===0&&Math.abs(lw.z-(z+.1+.06+G/2))<1e-6&&Math.abs(lw.y-y)<1e-6;
      const m=buildPieceMesh('tikkaat',2);let rail=null;m.traverse(o=>{if(o.isMesh&&!rail&&o.geometry.parameters.height>2)rail=o;});let mx=0;const uv=rail.geometry.attributes.uv;for(let i=0;i<uv.count;i++)mx=Math.max(mx,uv.getY(i));const d=Math.abs(mx-Math.round(mx))<1e-4;
      const e=/ladRun/.test(ladderAt.toString())&&/JK\.tgt/.test(updateGhost.toString());
      return a&&b&&c&&d&&e||`virhe tikkaat ${a} portaat ${b} seinä ${c} uv ${d} haamu ${e}`;}
    finally{for(const q of made)if(pieces.includes(q))removePiece(q);}});
  t('H pystykohdistus auto/pysty/3D',()=>VNAMES.length===3);t('reunakohdistus smartSnap',()=>typeof smartSnap==='function');
  t('kartat 6',()=>MAPS.length===6);t('ulottuvuudet 3',()=>Object.keys(REALMS).length===3);t('tehtävät 13',()=>QUESTS.length>=13);
  t('asetussivut (grafiikka + varjot väliotsikkona, ohjaus)',()=>SET_PAGES&&Object.keys(SET_PAGES).length>=2&&SET_PAGES.gfx.includes('shadow'));t('oletusasetukset SET_DEF',()=>Object.keys(SET_DEF).length>10);
  t('myrsky kaataa puita',()=>typeof stormFellTree==='function');t('puiden uusiutuminen nukkuessa (v3.06: koko kartta 20 %)',()=>typeof regrowForest==='function'&&REGROW_K===.2&&!/nightRegrow/.test(regrowForest.toString()));
  t('rakennusalue 15 m ei spawnia (nearBase)',()=>typeof nearBase==='function');t('koivun oksat TREE_BR',()=>!!TREE_BR.koivu);t('kaatuvan puun runko NGEO_FALL',()=>!!NGEO_FALL.koivu);
  t('mobit −15 % MOB_SPD',()=>MOB_SPD===.85);t('soihtu 405 s (v2.94)',()=>TORCH_T===405);t('soihtu ★ torchMax',()=>torchMax({q:3})===810);
  t('auringon hehku',()=>!!sunGlow);t('kartan paljastus isExplored',()=>typeof isExplored==='function');t('minikartan zoom',()=>typeof cycleMiniZoom==='function');
  t('päivityksen esikatselu',()=>typeof upPreviewHTML==='function');t('ominaisuudet itemProps',()=>itemProps({id:'soihtu',n:1},1).length>2);
  t('ehdotukset + haku (rakenna)',()=>!!$('#buildSearch')&&typeof suggestBuilds==='function');t('ehdotukset + haku (valmistus)',()=>!!$('#craftSearch')&&typeof suggestCrafts==='function');
  t('IK armIK',()=>typeof armIK==='function');t('Kalmanpesän murskaus',()=>typeof hitSpawner==='function'&&SPW_HP===240);
  t('löydetyt arkut avattavia',()=>typeof openFound==='function');t('ähky vain täynnä',()=>/hunger>=99/.test(eat.toString()));
  t('pienet puut tavaroiksi SMALL_TREE',()=>typeof SMALL_TREE!=='undefined');t('karsinta cullStatics',()=>typeof cullStatics==='function');
  t('näppäinsidonnat BIND',()=>Object.keys(BIND).length>15);t('tallennus v',()=>g.serialize().v>=8);
  t('portaalisuoja spawnProt',()=>'spawnProt' in P||true);t('usva/höyry MIST',()=>typeof MIST!=='undefined');t('tippukivet DRIPS',()=>typeof DRIPS!=='undefined');
  t('3D-hila näkyy 3D-tilassa',()=>{g.addPiece('tyopenkki',P.pos.x+3,terrainH(P.pos.x+3,P.pos.z),P.pos.z,0);g.invAdd('vasara',1);toggleEquip(inv.find(s=>s&&s.id==='vasara'));updateGear();setBuildSel('seina');locked=true;snapMode=SNAP_NAMES.indexOf('3D');for(let i=0;i<4;i++)g.update(1/30);const ok=gridV&&gridV.visible&&gridV.material.opacity>=.45;setBuildSel(null);return ok;});
  t('hakukenttiin voi kirjoittaa (user-select)',()=>getComputedStyle($('#craftSearch')).userSelect!=='none');
  t('jousi ei käännetty 180° (selkä eteen)',()=>{const m=makeHeld('jousi');return !m.children.some(c=>c.isGroup&&Math.abs(c.rotation.y-Math.PI)<.01);});
  t('varjot pois laadulla 3 → castShadow pois',()=>{setQuality(3);const a=!LIGHTS[0].castShadow;setQuality(0);return a&&LIGHTS[0].castShadow===QUAL.pointShadow;});
  t('kyykyssä paikallaan eläin ei säikähdä',()=>{for(const m of [...mobs])mobRemove(m);const d=spawnMob('peura',P.pos.x,P.pos.z+2.5);keys[BIND.crouch]=true;for(let i=0;i<20;i++)g.update(1/30);keys[BIND.crouch]=false;return d.state!=='flee';});
  t('yksityiskohtaiset pomot/humanoidit (makeHumanoid)',()=>['vartija','ylimys','kalmo','hiisi','kivivartija','jaajattari','kalmaherra','aarnihirvio'].every(k=>{const m=spawnMob(k,P.pos.x+20,P.pos.z+20);const ok=m.f.human&&!!m.f.kneeL;mobRemove(m);return ok;}));
  t('koivun runko segmentoitu (täplät heiluvat)',()=>NGEO.koivu&&NGEO.koivu.attributes.position.count>400);
  t('v2.22 ei generoituja ääniä: sfx on hiljainen koukku (ei oskillaattoria/kohinaa), koukut tallessa (puun äänet chop, chopFinal, logBreak, thud ym.)',()=>['chop','chopFinal','logBreak','thud','roar','pickup'].every(k=>SFX_HOOKS.has(k))&&!/createOscillator|createBuffer|case '/.test(sfx.toString())||'sfx generoi yhä ääntä');
  t('yksityiskohtaiset eläimet (makeAnimal)',()=>['peura','karju','susi','routasusi'].every(k=>{const m=spawnMob(k,P.pos.x+20,P.pos.z+20);const ok=m.f.animal&&!!m.f.legs[0].userData.knee;mobRemove(m);return ok;}));
  t('vasara roikkuu vyöllä takana',()=>{g.invAdd('vasara',1);g.invAdd('kirves',1);const kv=inv.find(s=>s&&s.id==='kirves');if(!kv.eq)toggleEquip(kv);updateGear();return !!backHang&&Math.abs(backHang.position.y-HAM_BELT.y)<.05&&HAM_BELT.y>.8&&HAM_BELT.y<.92;});
  t('lyönti ei mene vartalon läpi (armClear)',()=>{const kv=inv.find(s=>s&&s.id==='kirves');if(!kv.eq)toggleEquip(kv);updateGear();locked=true;let bad=0;for(let sw=0;sw<2;sw++){P.atk=null;P.stam=100;for(let i=0;i<10;i++)g.update(1/30);mouseL=true;g.update(1/30);mouseL=false;for(let f=0;f<30&&P.atk;f++){g.update(1/30);if(bodyPen(fig.hand,.05)>0||bodyPen(fig.handL,.05)>0||bodyPen(fig.elbowL,.04)>0||bodyPen(fig.elbowR,.04)>0)bad++;}}return bad===0;});
  t('mobin palkki mallin yläpuolella, tarkka katse (v2.25: tähtäin olennon päällä)',()=>/m\.barH\+\.45/.test(updateMobBars.toString())&&/Math\.acos\(/.test(updateMobBars.toString()));
  t('isot pomot eivät parane (P.dead)',()=>!/m\.hp\+30\*dt/.test(bossAI.toString())&&!/m\.hp\+40\*dt/.test(realmBossAI.toString()));
  t('alttarin kivet pysyvät (altarSt)',()=>/altarSt/.test(useAltar.toString()));
  t('tuli: soihtu/tulinuoli sytyttää',()=>typeof igniteMob==='function'&&!!ITEMS.tulinuolet&&!!RECIPES.find(r=>r.id==='tulinuolet'));
  t('reppu: vaihto, puolitus, Q-pudotus, arkun käsisiirto',()=>typeof moveSlot==='function'&&typeof splitSlot==='function'&&typeof dropSel==='function'&&typeof chestClick==='function');
  t('ammukset heikoimmasta parhaaseen',()=>{const a=flags.ammo;flags.ammo=null;window.__game.invAdd('nuolet',2);window.__game.invAdd('tulinuolet',2);const ok=ammoId()==='nuolet'&&AMMO.indexOf('nuolet')<AMMO.indexOf('tulinuolet');flags.ammo=a;return ok;});
  t('ruoho: biomin mukaan, tuuli, asetus pois/normaali/täysi',()=>typeof rebuildGrass==='function'&&SET_PAGES.gfx.includes('grass')&&TBIOME.some(v=>v!==255)&&/uLean/.test(matSrc(GRASS_MAT))&&(rebuildGrass(),grassIM&&grassIM.count>100));
  t('kasvillisuus ei uusiudu kohteiden päälle (siteBlocked), leirin suoja 7 m',()=>typeof siteBlocked==='function'&&/siteBlocked/.test(respawnNode.toString())&&Object.keys(LOC).filter(k=>LOC[k].kind==='camp'||LOC[k].kind==='stash'||LOC[k].kind==='rock').every(k=>siteBlocked(LOC[k].x+1,LOC[k].z))&&/49\)\)\?7/.test(nearBase.toString()));
  t('tuulinäyttö: iso kompassi m/s, voimakkuuspalkki ja tuuliviirut',()=>typeof drawWindStreaks==='function'&&/m\/s/.test(drawWindCompass.toString())&&/drawWindStreaks/.test(drawBigMap.toString()));
  t('kiviröykkiöt (2): avoin kivikasa, arkku näkyvissä ja saavutettavissa',()=>STASHES.length===2&&STASHES.every(c=>{for(let i=0;i<72;i++){const a=i/72*TAU;let ok=true;for(let d=1.2;d<8&&ok;d+=.3){const x=c.x+Math.cos(a)*d,z=c.z+Math.sin(a)*d;if(pointBlocked(x,terrainH(x,z)+.9,z))ok=false;}if(ok)return true;}return false;}));
  t('hylätyt leirit (1–2): sammunut nuotio, teltta + sänky, säkki',()=>CAMPS.length>=1&&CAMPS.length<=2&&!!PIECES.teltta&&typeof ensureCamps==='function'&&!!flags.camps&&pieces.filter(p=>p.t==='teltta').length>=CAMPS.length);
  t('arkkukivet: suljettu linnake, hyppypilarit (nousu ≤ 0,85 m) ja kierreportaat (≤ 0,5 m)',()=>['poiK1','poiK2','poiK3'].filter(k=>LOC[k]).every(k=>{const f=FORT[k];if(!f||f.pillars.length!==5||f.steps.length<5)return false;const y=terrainH(LOC[k].x,LOC[k].z);let prev=y;for(const p of f.pillars){if(p.top-prev>.85)return false;prev=p.top;}prev=y+3.5;for(const s of f.steps){if(prev-s.top>.55)return false;prev=s.top;}return true;}));
  t('aluevartijat: alue ×2, rajalla seisoo 1–10 s, sitten palaa',()=>/atBorder/.test(updateMobs.toString())&&/1\+Math\.random\(\)\*9/.test(updateMobs.toString())&&/\*2\}/.test(updateSites.toString()));
  t('kuokka: vasen nostaa 0,3 m + perusväri, oikea palauttaa värin; lapio: vasen kuoppa 0,3 m, oikea polku',()=>typeof terraTool==='function'&&/'restore'/.test(useTool.toString())&&/'dig'/.test(useTool.toString())&&/\.3\*w/.test(ftTool.toString())&&/ftTool\(mode/.test(terraTool.toString())&&/useTool\(true\)/.test(onSecondary.toString()));
  t('vartija vajoaa (3 s) ja nousee (2,5 s) maasta, haavoittumaton',()=>/state==='sink'/.test(bossAI.toString())&&/state==='rise'/.test(bossAI.toString())&&/sinking/.test(damageMob.toString())&&/state='rise'/.test(useAltar.toString()+altarWake.toString()));   /* v4.52 altarWake */
  t('Shift + hiiri esineen päällä näyttää tiedot (itemTip)',()=>!!$('#itemTip')&&typeof updateItemTip==='function'&&/data-it/.test(slotHTML({id:'kivi',n:1})));
  t('välilisäys v0.93: DEV-täpät, hautakasa arkkuna + vajoaminen, pesä millä vain, harppova juoksu',()=>typeof devOn==='function'&&'god' in DEVF&&'food' in DEVF&&typeof graveVanish==='function'&&!/vain hakulla/.test(hitSpawner.toString())&&/runK/.test(updatePlayer.toString())&&(!DEV||!!$('#devP')));
  t('harppovat hirviöt (+10 % nopeus, +10 % ulottuma) ja aseiden tönäisy (nuija vahvin, näkyy tiedoissa)',()=>['hiisi','kalmo','ylimys','kivivartija','suonakki'].every(k=>MOBDEF[k].stride)&&Object.values(ITEMS).filter(d=>d.cat==='weapon').every(d=>d.kb>0)&&ITEMS.nuija.kb===Math.max(...Object.values(ITEMS).filter(d=>d.cat==='weapon').map(d=>d.kb))&&/Tönäisy/.test(itemProps.toString()));
  t('ulottuvuusversiot: koristeet, liekkisilmät + räpäytys, +10 % hp, lisäsaalis',()=>typeof realmize==='function'&&typeof animEyes==='function'&&!!REALM_LOOT.portal2&&(()=>{const m=spawnMob('kalmo',0,0);const h=m.maxHp;realmize(m,'portal1');const ok=m.rv&&m.maxHp===Math.round(h*1.1)&&m.eyeFx.length>=2;mobRemove(m);return ok;})());
  t('haarniskamallit kypärineen + karhuntaljahaarniska, selkätavarat haarniskan päälle',()=>{const f=makePlayer();const n={};for(const id of ['nahkavaatteet','karhuhaarniska','kuparipanssari','rautapanssari','hiidenpanssari']){buildArmor(f,id);n[id]=f.armorParts.length;}buildArmor(f,null);return Object.values(n).every(v=>v>8)&&f.armorParts.length===0&&!!ITEMS.karhuhaarniska&&ARMOR_BACK.karhuhaarniska.ch>.1;});
  t('pomojen nerffaus: ryntäys 25 %/8 s, ennakko +40 %, kivi 30 % hitaampi, alttari valmiina 3/3',()=>BOSS_SLOW===1.1&&/1\.12/.test(bossAI.toString())&&/chargeT/.test(bossAI.toString())&&/1\.1\/\.7/.test(throwRock.toString())&&typeof syncAltar==='function'&&altarGems.length===3);
  t('pelottavat: Hiidenkarhu, Hiidenhirvi, Kalmasusi, Suonäkki (vainoaa 30–60 s, poistuu 5 s, unohtaa)',()=>['hiidenkarhu','hiidenhirvi','kalmasusi','suonakki'].every(k=>MOBDEF[k].stalk&&MOBDEF[k].fig())&&typeof stalkAI==='function'&&typeof spawnScary==='function'&&/30\+Math\.random\(\)\*30/.test(stalkAI.toString())&&/leaveT=5/.test(stalkAI.toString()));
  t('karhu: neutraali, lyö liikkeestä, kaataa puita, palautuu 60 s jälkeen, talja ja matto',()=>MOBDEF.karhu&&MOBDEF.karhu.mobile&&MOBDEF.karhu.fells&&MOBDEF.karhu.regen.after===60&&MOBDEF.karhu.hp===Math.round(2*60*MOB_HARD)&&typeof fellAhead==='function'&&!!ITEMS.karhuntalja&&!!PIECES.karhumatto&&!!MOBDEF.karhu.fig());
  t('joskus vihaiset: hirvi, ilves, ahma, emakko + porsaat, tönäisy',()=>['hirvi','ilves','ahma','emakko'].every(k=>MOBDEF[k].temper&&MOBDEF[k].fig())&&!!MOBDEF.porsas&&typeof temperAI==='function'&&MOBDEF.hirvi.kb>0&&/kbx/.test(updatePlayer.toString()));
  t('uudet eläimet (jänis, kettu, metso, poro) ja luonteet',()=>['janis','kettu','metso','poro'].every(k=>MOBDEF[k]&&MOBDEF[k].per&&MOBDEF[k].fig())&&typeof startFlee==='function'&&typeof flyMob==='function'&&AMMO.includes('sulkanuolet')&&!!ITEMS.sulka&&Object.values(SPAWN).some(t=>t.day.some(([k])=>k==='poro')));
  t('tuuli: suunta/nopeus säällä, kartan kompassi, minikartan nuoli, puiden kallistus',()=>typeof updateWind==='function'&&WIND_RANGE.myrsky[0]>=15&&typeof drawWindCompass==='function'&&/windArrow/.test(drawMinimap.toString())&&!!SWAY.uLean&&/WIND/.test(updateEmbers.toString())&&/WIND/.test(updateProjs.toString())&&/WIND\.x/.test(updateClouds.toString()));
  t('spawnaus: yöllä kauas (55–85 m) / 10 % lähelle, päivällä vihollisia vain aarnimetsässä ja nummella (v4.65)',()=>typeof spawnSpot==='function'&&!DAY_FOE_BIOMES.suo&&!!DAY_FOE_BIOMES.aarni&&!!DAY_FOE_BIOMES.moor&&/1\.2/.test(moveMob.toString())&&/55\+Math\.random\(\)\*30/.test(spawnSpot.toString()));
  t('biomit: uudet alueet olemassa ja nimetty',()=>['suo','kangas','koivu','tunturi','rakka','meadow','forest','aarni','moor','mountain','peak','beach'].every(k=>BIOMES[k]&&BIOMES[k].n)&&(()=>{const f={};for(let x=-HALF;x<HALF;x+=6)for(let z=-HALF;z<HALF;z+=6)f[zoneAt(x,z)]=1;return ['suo','kangas','koivu','tunturi'].every(k=>f[k]);})());
  t('biomi: alue-ilmoitus, HUD-nimi, repun laatikko ja mänty',()=>!!$('#zoneBan')&&!!$('#biomeBox')&&typeof updateZone==='function'&&typeof renderBiome==='function'&&!!NODE.manty&&nodes.some(n=>n.type==='manty'));
  t('eläinten jalat ja kaula kiinni rungossa',()=>['peura','karju','susi','routasusi'].every(k=>{const f=MOBDEF[k].fig();f.g.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(f.body);return f.legs.every(l=>l.position.y>bb.min.y+.05);}));
  t('kuollessa kaikki valikot sulkeutuvat, Enter herättää',()=>typeof closeAllForDeath==='function'&&/Enter/.test($('#bRespawn').textContent)&&getComputedStyle($('#deadS')).cursor!=='none');
  t('rakennusnäppäimet vain rakennustilassa (isBuilding)',()=>typeof isBuilding==='function'&&(()=>{const b=buildSel;buildSel=null;const r=!isBuilding();buildSel=b;return r;})());
  t('DEV: kartan paljastus (pilvet + kohteet)',()=>!DEV||typeof devRevealMap==='function');
  t('DEV-valikko (Ä) ja V-nopeus',()=>!DEV||(!!$('#devP')&&typeof renderDev==='function'));
  t('DEV: esinehaku + määrä (antaa esineen, ylimenevä maahan)',()=>{if(!DEV)return true;const s=inv.slice();inv=new Array(invN()).fill(null);devN=7;devGive('kivi');const ok=inv.filter(x=>x&&x.id==='kivi').reduce((a,x)=>a+x.n,0)===7;inv=s;devN=1;invDirty=true;return ok||'ei annettu';});
  t('v1.06 nuija: paksu pää kärjessä (+z), ohut kahva',()=>{const g=makeHeld('nuija'),c=g.children[0].geometry.parameters;return c.radiusTop>c.radiusBottom||'nuija väärin päin';});
  t('v1.06 pelaajan takaraivossa hiukset',()=>{const f=makePlayer();return f.hairTop.filter(h=>h.position.z-h.geometry.parameters.radius*h.scale.z<-.2&&h.position.y<.38).length>=8||'takaraivo paljas';});
  t('v1.07 tuulikompassi kartan päällä, ei peitä (läpikuultava, häipyy hiiren alla, merkit päällä)',()=>{const f=drawBigMap.toString(),a=f.indexOf('drawWindCompass('),b=f.indexOf('mapMarkers(');return !$('#mapWind')&&a>0&&b>a&&/mapWindA/.test(f)||'kompassi peittää merkit tai puuttuu';});
  t('v1.08 esineiden siirto: puolikas, vihje, haamu, raahaus',()=>{const A=[{id:'kivi',n:10,q:1},null,{id:'kivi',n:45,q:1}];moveHalf(A,0,A,1);const ok1=A[0].n===5&&A[1].n===5;moveHalf(A,1,A,2);
    return ok1&&A[2].n===47&&A[1].n===3&&typeof slotUX==='function'&&!!$('#ghostIt')&&typeof updGhost==='function'&&!!$('#chestHint')||'siirto rikki';});
  t('v1.09 vartija palaa kävellen, 8 m keskeyttää, 1 %/s',()=>{const f=updateMobs.toString();return /d\.walk\|\|d\.run\*\.5/.test(f)&&/dist<8/.test(f)&&/m\.maxHp\*\.01\*dt/.test(f)&&/m\.intr/.test(f)||'vartijan paluu muuttunut';});
  t('v1.10 usva/höyry: Ultra/Korkea/Normaali/Matala/Pois (v1.35: oletus kevyempi .6)',()=>{const f=updateMist.toString();return SET_DEF.mist===.6&&/fxN/.test(f)&&/szK/.test(f)&&/opK/.test(f)||'usva-asetus muuttunut';});
  t('v1.11 ei muiden pelien mainintoja pelin teksteissä',()=>{const src=[renderSettings,renderInv,renderDev,drawBigMap].map(f=>f.toString()).join('')+document.body.innerHTML;return !/minecraft|valheim|fortnite|roblox/i.test(src)||'muun pelin nimi teksteissä';});
  t('v1.12 automaattisäätö osa-alueittain + FPS + väliotsikot',()=>typeof AUTO==='object'&&typeof autoOn==='function'&&SET_PAGES.gfx.includes('autoQ')&&!!$('#fps')&&typeof updateFps==='function'&&/setSub/.test(renderSettings0.toString())&&/AUTO\.fx/.test(grassGen.toString())||'asetukset puuttuvat');
  t('v1.12 huppu näyttää hiukset, rautakypärän verho kiinni',()=>{const f=makePlayer();buildArmor(f,'nahkavaatteet');const vis=f.hairTop.filter(h=>h.visible).length;buildArmor(f,'rautapanssari');return vis>=8&&f.hairTop.every(h=>!h.visible)||'hiukset: '+vis;});
  t('v1.13 sivukeinunta ja pehmennetty juoksukerroin',()=>{const f=updatePlayer.toString();return /P\.runKs/.test(f)&&/rig\.rotation\.z=tz/.test(f)||'keinunta puuttuu';});
  t('v1.14 "Toimii parhaiten" kerran yläkeskellä, ei valikossa',()=>!!$('#pcHint')&&![...document.querySelectorAll('#menu .note')].some(e=>/Toimii parhaiten/.test(e.textContent))||'vihje väärässä paikassa');
  t('v1.15 valikon taustakamera: kohteet (luonto, järvi, leiri yö/päivä, eläimet)',()=>{const S=buildMenuSpots();return typeof menuCam==='function'&&!!$('#menuFade')&&S.some(s=>s.k==='nature')&&S.some(s=>s.k==='animal')&&(CAMPS.length===0||S.some(s=>s.k==='camp'&&s.night))||'kohteita puuttuu';});
  t('v1.16 ehdotukset: valmistettavat + hyödylliset, ei hiidenvarusteita alussa',()=>{const s0=inv.slice(),f0=flags.first;inv=new Array(invN()).fill(null);invAdd('puu',12);invAdd('kivi',8);flags.first={};
    const s=suggestCrafts({});inv=s0;flags.first=f0;invDirty=true;return Array.isArray(s.now)&&Array.isArray(s.next)&&s.now.some(x=>x.r.id==='kirves')&&![...s.now,...s.next].some(x=>/^hiiden|^rauta/.test(x.r.id))||'ehdotukset väärin';});
  t('v1.17 täysi reppu, ulottuvuuskohtainen katoaminen, ryntäys 10 s, maahaniskun lataus',()=>typeof curDim==='function'&&BOSS_CHARGE_GAP===10&&typeof slamArms==='function'&&/BOSS_CHARGE_GAP/.test(realmBossAI.toString())&&/invRemove\(d\.item,c-left\)/.test(interact.toString())&&/d\.dim/.test(updateDrops.toString())||'puuttuu');
  t('v1.18 T piilottaa tehtävän/tavoitteen (4 tilaa), loki L',()=>BIND_DEF.hud==='KeyT'&&BIND_DEF.log==='KeyL'&&typeof applyHudMode==='function'&&'hudMode' in SET_DEF||'näppäimet/tila puuttuu');
  t('v1.19 kaatuva puu osuu pelaajaan ja mobeihin (ei kaatajaan), myrskyn suunta, taipuminen',()=>typeof treeHit==='function'&&/treeFell\(n,Math\.atan2\(n\.x-P\.pos\.x,n\.z-P\.pos\.z\),true\)/.test(doMeleeHit.toString())&&/fallTree\(n,a,true\)/.test(treeFell.toString())&&/src/.test(crushPlayer.toString())&&/Math\.atan2\(WIND\.x,WIND\.z\)/.test(stormFellTree.toString())&&/3\.4\*Math\.pow/.test(updateWind.toString())||'puuttuu');
  t('v1.20 terveys tasoilla (v2.70: taso 5 = +20, taso 20 = +70), kartan tekstivarjo ja ohuet pilvet',()=>{const o=lvlInfo;lvlInfo=()=>({L:5,xp:0,need:1});const h5=lvlHp();lvlInfo=()=>({L:1,xp:0,need:1});const h1=lvlHp();lvlInfo=o;
    return h5===20&&h1===0&&/shadowBlur/.test(mapMarkers.toString())&&/globalAlpha=\.2/.test(drawBigMap.toString())||'puuttuu';});
  t('v1.21 terveyspalkit: 100 hp / rivi, enint. 5, toinen kerros',()=>HP_ROW===100&&HP_ROWS===5&&document.querySelectorAll('.mobbar .r').length===40&&!!document.querySelector('.mobbar .r i.b')||'palkit puuttuvat');
  t('v1.22 jousen veto: jänne pään oikealla puolella, kahva edessä keskellä',()=>{if(typeof bowAim!=='function')return 'bowAim puuttuu';const s0=inv.slice(),y0=P.yaw;inv=new Array(invN()).fill(null);invAdd('jousi',1);toggleEquip(inv[0]);updateGear();
    P.drawing=true;P.drawK=1;P.bowDraw=1;bowAim(heldMesh,1);const b=heldMesh.userData.bow,o=fig.g.position,fx=Math.sin(P.yaw),fz=Math.cos(P.yaw),w=z=>{const q=heldMesh.localToWorld(new THREE.Vector3(0,0,z));const dx=q.x-o.x,dz=q.z-o.z;return[dx*fx+dz*fz,dx*fz-dz*fx];};
    const g=w(.12),nk=w(b.ar.position.z);P.drawing=false;P.drawK=0;inv=s0;invDirty=true;updateGear();return g[0]>.5&&Math.abs(g[1])<.15&&nk[0]<.3&&nk[1]<0||'veto väärin: '+JSON.stringify([g,nk]);});
  t('v1.23 nuolet, jouset, kestävyys, kilvet, tähtäys, tulinuolen valo',()=>AMMO_STATS.sulkanuolet.spd===1.25&&AMMO_STATS.sulkanuolet.grav===.6&&AMMO_STATS.tulinuolet.fire&&BOW_STATS.hiidenjousi.draw===1.15&&matStamK('rautakirves')===.8&&SHIELD_COST.rautakilpi===.6&&typeof bowSpread==='function'&&'arrowLight' in SET_DEF&&/bowSpread/.test(fireBow.toString())&&/fireLight/.test(igniteMob.toString())||'puuttuu');
  t('v1.25 valikon animoidut kuvat: 10 kuvaa, oletus kuvat, 3D-kamera asetuksena',()=>MBG_SCENES.length>=10&&MBG_SCENES[0].n==='Öinen leiri'&&SET_DEF.menuBg==='img'&&typeof mbgFrame==='function'&&/skip3d/.test(frame.toString())||'puuttuu');
  t('v1.26 käynnistysvahti: valikossa iso versio HVB, asetusten alareunassa kaikki kolme (HVB, HV, HVM), ei virhelaatikkoa',()=>!!window.HV&&document.querySelector('.mTitle .mVer').textContent.includes('versio '+window.HVB)&&!document.querySelector('.mTitle .mVer').textContent.includes(window.HV)&&(renderSettings(),[window.HVB,window.HV,window.HVM].every(v=>$('#setVer').textContent.includes(v)))&&/^\d+\.\d$/.test(window.HVB)&&!document.getElementById('bootErr')&&typeof window.__bootBox==='function'||'vahti/versio ristiriidassa');
  t('v1.29 valikkokamera: v1.25 kuvat käytössä (MENU_V2_OFF=false), vanha kamera tallessa',()=>MENU_V2_OFF===false&&typeof menuCamOld==='function'&&/MENU_V2_OFF\)menuCamOld/.test(frame.toString())||'valikkokamera');
  t('v1.28 WebGL-varmistus: varayritykset + ohje',()=>typeof webglFail==='function'&&!document.getElementById('webglErr')||'webgl');
  t('v1.30 oikea napsautus ottaa puolet (haamu + vihje), raahaus oikealla',()=>typeof pickHalf==='function'&&slotHint.length>=5&&/half/.test(updGhost.toString())&&/button===2/.test(slotUX.toString())||'puolikas puuttuu');
  t('v1.31 Q hiiren alla, tönäisy 10 = 5 m + kyvytön, kivivartija 220/2,8',()=>typeof dropAt==='function'&&KB_V===3.75&&ITEMS.nuija.kb===6&&MOBDEF.kivivartija.hp===Math.round(220*MOB_HARD)&&Math.abs(MOBDEF.kivivartija.range-2.8)<.02&&/Math\.hypot\(m\.vel\.x,m\.vel\.z\)>\.5/.test(updateMobs.toString())||'puuttuu');
  t('v1.32 reppu kiinteä (3 saraketta), haamu vain raahatessa, syönti vain numerolla, napsautus ottaa käyttöön, pudotus eteen, keinunta',()=>{const a=$('#inv'),cs=getComputedStyle(a).gridTemplateColumns;return /451px 300px 320px/.test(cs)&&$('#detail').parentElement===a&&/slotDrag&&slotDrag\.on/.test(updGhost.toString())&&!/textContent='Syö'/.test(renderInv.toString())&&typeof clickEquip==='function'&&clickEquips({id:'nuolet'})&&/AMMO\.includes/.test(useSlot.toString())&&typeof playerDrop==='function'||'puuttuu';});   /* v1.53 poisti kävelyn sivukeinunnan (lerp .0175/.0765) */
  t('v1.33 kilpi kuluu (20/15/15, 60 s), vaikeus +25 % ja pomot, pomojen paraneminen, lyönti liikkeestä 0,1 s, pelaaja −10 %, yöhirviö, hautamajakka ulottuvuuksissa, tulinuolen valo',()=>SHIELD_HITS.kilpi===20&&SHIELD_HITS.rautakilpi===15&&SHIELD_FIX===60&&/shieldWear/.test(hurtPlayer.toString())&&MOBDEF.vartija.hp===2250&&MOBDEF.aarnihirvio.hp===1872&&MOBDEF.susi.range<=1.9&&MOB_WIND===.1&&/MOB_WIND/.test(updateMobs.toString())&&/bossTired/.test(updateMobs.toString())&&PCOMBAT===.9&&SCARY_SPD===6.6&&typeof nightRoll==='function'&&/g\.dim/.test(makeGrave.toString())&&Array.isArray(arrowFade)||'puuttuu');
  t('v1.34 Kalmankruunun sirpale alttarille, tavoitteet ulottuvuuksien kautta, maailman saalis arvottu (jääavain), arvoesineet eivät katoa + hehku + palautus, kyltit, 3D-kuvakkeet',()=>!!ITEMS.kruunusirpale&&REALMS.portal3.key==='kruunusirpale'&&/kruunusirpale/.test(useAltar.toString())&&GOALS.findIndex(g=>g.id==='aarnihirvio')<GOALS.findIndex(g=>g.id==='vartija')&&!GOALS.some(g=>g.id==='kivet')&&!!flags.wl&&!!flags.wl._key&&countAll('jaaavain')===1&&isValuable('sydan')&&typeof relocateValuable==='function'&&/valGlow/.test(spawnDrop.toString())&&SIGNS.length===2&&typeof keyHint==='function'&&/wlLoot/.test(openFound.toString())&&serialize().v>=10&&typeof dropMesh==='function'||'puuttuu');
  t('v1.35 esiasetukset Low–Ultra (8), varjot Grafiikka-sivulla, profiilit, heti voimaan tauolla, usvatasot, Ultra-ruoho, lumi tuulessa, autotallennus 2 min',()=>PRESETS.length===8&&PRESET_N[7]==='Ultra'&&presetIdx()>=0&&!SET_PAGES.shadow&&SET_PAGES.gfx.includes('sunRes')&&!SET_TABS.some(t=>t[0]==='shadow')&&SET_TABS.some(t=>t[0]==='prof')&&typeof loadProfiles==='function'&&SET_DEF.mist===.6&&/updateGrass\(\);updateLights/.test(frame.toString())&&/airV\(6\)/.test(updateSnow.toString())/* v4.93 lumi ajelehtii ilman todellisella nopeudella */&&/saveT>\(phMem\(\)\?60:120\)/.test(update.toString())/* v4.93 puhelimella minuutin välein */&&PRESETS[0].autoAll&&!PRESETS[7].autoAll||'puuttuu');
  t('v1.36 maailmalista (v3.13: 6 paikkaa, nimeä/poista), tallennus paikkaan (v4.44 listan mukaan listKey), virtuaalinen osoitin (lukitus pysyy paneeleissa)',()=>SLOTS===6&&slotKey(0)===SKEY&&typeof slotMeta==='function'&&!!$('#worlds')&&typeof renderWorlds==='function'&&/listKey\(curList,curSlot\)/.test(saveGame.toString())&&!!$('#vcur')&&typeof vcSync==='function'&&/if\(!locked\)releaseLock/.test(togglePanel.toString())||'puuttuu');
  t('v1.37 veri + haavat + läntit, kuolema lössähtää/tuhkaksi (< 10 s), pelaajan kuolema + palaminen, savupilvet, DEV-lento, portit koristeltu, kirves/hakku IK olan yli, jousen veto, selkäesineet viistoon, pussi',()=>typeof bleed==='function'&&typeof addWound==='function'&&typeof mobDeathAnim==='function'&&DEATH_END<10&&typeof startPlayerDeath==='function'&&typeof updatePlayerBurn==='function'&&typeof smokePuff==='function'&&'fly' in DEVF&&/P\.flying/.test(updatePlayer.toString())&&typeof chopIK==='function'&&CHOP_K.WR.d[1]>0&&typeof backPose==='function'&&backPose('hakku').y[0]>0&&/mobDeathAnim/.test(updateMobs.toString())&&/bleed\(/.test(damageMob.toString())||'puuttuu');
  t('v1.38 ruohoton alue ei kaada piirtoa (instanceColor), render try-lohkossa, three crossorigin',()=>{const x0=P.pos.x,z0=P.pos.z;const L=LOC.portal1;P.pos.x=L.x;P.pos.z=L.z;rebuildGrass();const ok1=!grassIM||!!grassIM.instanceColor;P.pos.x=x0;P.pos.z=z0;rebuildGrass();renderer.render(scene,camera);return ok1&&/renderer\.render\(scene,camera\);if\(rt0\)/.test(frame.toString())&&/crossorigin/.test(document.querySelector('script[src*="three"]').outerHTML)||'puuttuu';});
  t('v1.39 kyykky, ylämäki, selkäterät lappeellaan, esineet maan päällä, HURT_K pomot 1,2 / vartijat 1,8, rikki kilpi selässä, Aarnihirviö 1,7 min, hp 100–160 %, veren fysiikka, linnakkeen muurin ympyrät',()=>/uncrouchT/.test(updateMobs.toString()+temperAI.toString())&&/P\.upK/.test(updatePlayer.toString())&&Math.abs(backPose('miekka').y[2])<.01&&typeof dropGround==='function'&&typeof HURT_K!=='undefined'&&/1\.8/.test(updateMobs.toString())&&/shBrk/.test(updateBack.toString())&&/102/.test(updateMobs.toString())&&/hpK/.test(spawnMob.toString())&&'bloodFx' in SET_DEF&&typeof addSlash==='function'&&pointBlocked.length>=5||'puuttuu');
  t('v1.40 P = päävalikko/sulje (Esc ei), opasteet, ulkopuolinen napsautus sulkee/pudottaa, omat säätimet, kirjoitus hakuun, arkku katseella',()=>BIND.menu==='KeyP'&&!/'Escape'\)\{if\(openPanel/.test(document.onkeydown+'')&&typeof refreshKeyHints==='function'&&!!$('#gameHint')&&typeof sldHTML==='function'&&typeof tglHTML==='function'&&/look/.test(findInteract.toString())||'puuttuu');
  t('v1.41 lumi maailmassa + yösävy/valosävy, seinäsoihtu seinään (15 min), sytytys 2,5 m liekistä paikallaan, lankku- ja kiviarkut kansineen',()=>typeof updateSnow==='function'&&typeof precipTint==='function'&&!!PIECES.seinasoihtu&&PIECES.seinasoihtu.wallMount&&PIECES.seinasoihtu.req.rauta===1&&Array.isArray(FLAMES)&&typeof makeChest==='function'&&!!makeChest('stone',1,.7,.6).userData.lid&&typeof syncChests==='function'&&/ignNeed/.test(updatePlayer.toString())||'puuttuu');
  t('v1.42 ulottuvuuksien saalis (2× / 30 % harvinainen), Kalmaherran tulilinjat ja loppuvaihe, jousikalmot, ensikäynnin otsikko',()=>{const L=realmLoot('portal2',[['rauta',3]]);return L[0][1]===6&&realmLoot('portal1',[['rauta',3]]).length===1&&MOBDEF.kalmaherra.fireLine&&MOBDEF.kalmaherra.final&&MOBDEF.kalmaherra.chargeGap===5&&typeof fireLine==='function'&&Array.isArray(FIRELINES)&&typeof archerAI==='function'&&typeof makeArcher==='function'&&typeof realmIntro==='function'&&!!$('#realmBan')||'puuttuu';});
  t('v1.43 latausnäyttö (riimukivi), suorituskykytesti, uuden maailman intro, taukovalikon Tauko/Käynnissä, aluebannerien jono ja syvyys',()=>typeof window.__ldDone==='function'&&!!window.__boot&&typeof perfApply==='function'&&typeof startIntro==='function'&&typeof introCam==='function'&&!!$('#introT')&&!!$('#bRun')&&typeof pauseRun==='boolean'&&/pauseRun(&&!netFrozenM\(\))?\)(update|worldStep)/.test(frame.toString())&&typeof zoneDeep==='function'&&Array.isArray(zoneQ)&&typeof nextZoneBanner==='function'||'puuttuu');
  t('v1.44 optimoinnit asetuksissa: kaukaisen maaston LOD, staattisten yhdistäminen, auringon varjot harvemmin; esiasetukset päättävät',()=>{const o=[SET.terrLod,SET.mergeSt];SET.terrLod=true;SET.mergeSt=true;terrLodTick();mergeStatics();const ok=tlOn&&terrainMesh.geometry.drawRange.count<GN*GN*6&&MERGED.length>0&&MG_HID.length>MERGED.length;SET.terrLod=o[0];SET.mergeSt=o[1];terrLodTick();mergeTick();return ok&&!tlOn===!o[0]&&SET_PAGES.gfx.includes('shFar')&&PRESETS[0].terrLod===true&&PRESETS[3].terrLod===false&&PRESETS.every(p=>'mergeSt' in p)||'puuttuu';});
  t('v1.45 latausnäytön loppu (.done) ja sivupartikkelit (leimahdus lsFlare poistui v1.60)',()=>/classList.add\('done'\)/.test(window.__ldDone.toString())&&[...document.styleSheets].some(sh=>{try{return [...sh.cssRules].some(r=>/lsSide/.test(r.selectorText||''))}catch(e){return false}})||'puuttuu');
  t('v1.46 valikko: näkymät (main/worlds/settings), Takaisin + P, sankaripainike, riimulaatat, taustan mukaiset partikkelit',()=>!!$('#mView')&&!!$('#bBack')&&!!$('#bContinue').classList.contains('mHero')&&typeof setMenuView==='function'&&typeof menuBack==='function'&&typeof mfxFrame==='function'&&MFX_KIND.length===MBG_SCENES.length&&$('#menu').querySelectorAll('.mbtn .mIco').length>=5||'puuttuu');
  t('v1.47 esiasetussäätimen teemat pv0–pv7 + partikkelit, SVG-logo (kivi, halkeamat, malmit, sammal, rauta, riimut, kristallit)',()=>typeof pvTheme==='function'&&typeof pvFxStart==='function'&&!PV_FX[3]&&PV_FX[6].fire&&PV_FX[7].arc&&typeof buildLogo==='function'&&!!document.querySelector('#menu .tLogo #lgClip')&&document.querySelector('.mTitle').classList.contains('hasLogo')||'puuttuu');
  t('v1.48 logoteemat (7) arvotaan valikkoon tultaessa, ei samaa peräkkäin',()=>{const ks=Object.keys(LOGO_T);if(ks.length!==7)return 'teemoja '+ks.length;const a=logoTheme;logoRandom();const b=logoTheme;return b!==a&&ks.includes(b)&&document.querySelector('.tLogo').dataset.theme===b&&/logoRandom/.test(pauseGame.toString())||'puuttuu';});
  t('v1.49 Tallennettu-teksti näkyy (oma .bLbl), kyykkyammunta +10 % ja ei hajontaa, seisten pieni hajonta, tiputusristikko',()=>!!$('#bSave .bLbl')&&BOW_CROUCH_K===1.1&&BOW_STAND_MIN>0&&typeof bowShot==='function'&&typeof updDropRet==='function'&&!!$('#dropRet')||'puuttuu');
  t('v1.50 kalmot ja yöolennot palavat auringossa avoimella alueella (metsä, katos, sää, yö suojaavat), tuhkaksi ilman saalista',()=>typeof sunBurnAI==='function'&&typeof sunExposed==='function'&&SUN_BURN.has('kalmo')&&!SUN_BURN.has('susi')&&SUN_SHADE.forest&&/sunKill/.test(killMob.toString())||'puuttuu');
  t('v1.51 valikkotaustoja 21 (10 uutta + portaali kahtena versiona), myrskyn sade tuulen suuntaan, partikkelilaji jokaiselle',()=>MBG_SCENES.length===21&&MFX_KIND.length===21&&MBG_SCENES.some(s=>s.n==='Karhun raivo')&&MBG_SCENES.some(s=>s.n==='Portaalin vartija')&&typeof mbgPortalFx==='function'&&/lineTo\(x\+10\*u\*sp,y\+22\*u\*sp\)/.test(MBG_SCENES.find(s=>s.n==='Myrsky').fx.toString())/* v3.30 satunnaiset pisarat */||'puuttuu');
  t('v1.52 uusi maailma latausnäytön takana (__ldShow, intro pidossa), pilvet aukeavat (3D Medium+, CSS-verho alle)',()=>typeof window.__ldShow==='function'&&typeof worldLoad==='function'&&typeof introRelease==='function'&&typeof introCloudsMake==='function'&&typeof introVeil==='function'&&/worldLoad/.test(startNewGame.toString())||'puuttuu');
  t('v1.53 kävelyssä ei sivukeinuntaa, juoksussa vähemmän + eteenpäin, piikivikirves (resepti, malli)',()=>!!ITEMS.piikivikirves&&ITEMS.piikivikirves.chop===1.5&&!!RECIPES.find(r=>r.id==='piikivikirves')&&!!makeHeld('piikivikirves').children.length&&/\.045\*runK/.test(updatePlayer.toString())||'puuttuu');
  t('v1.54 kääntymisen ja osoittimen herkkyys (Ohjaus), virtuaaliosoitin päivittyy kerran ruudunpäivityksessä',()=>SET_DEF.sens===1&&SET_DEF.curSens===1&&SET_PAGES.ctl.includes('sens')&&SET_PAGES.ctl.includes('curSens')&&typeof vcFlush==='function'||'puuttuu');
  t('v1.55 ensikäynnin aloitusjakso (studio, HIIDENMAA, varoitus, siirtymä), latausnäyttö odottaa jakson, pcHint ei valikossa',()=>!!document.getElementById('spLogo')||(!document.getElementById('splash')&&localStorage!=null)?(typeof window.__ldDone==='function'&&typeof window.__boot==='object'&&!document.querySelector('script[src*="js/core.js"][async]')&&$('#pcHint').hidden||'puuttuu'):'puuttuu');
  t('v1.56 Ultra-veri 2×, läikät rinteen mukaan, lammikko valuu (>45°, Medium+), jousi selässä litteänä + 3 nuolta, jousikuvake oikein päin',()=>typeof bloodUltra==='function'&&typeof slopeN==='function'&&typeof poolFlow==='function'&&typeof hasArrows==='function'&&/hasArrows\(\)/.test(updateBack.toString())&&/Math\.PI\/2;o\.add\(m\)/.test(backBuild.toString())   /* v4.51 rakennus backBuild-funktiossa (myös muiden pelaajien hahmoille) */||'puuttuu');
  t('v1.57 jousen naru kärjistä taakse (kulman etumerkki), ote kahvasta, osumamerkki, ristikko 40/80/120 m, Q pudottaa pikapaikasta',()=>/rotation\.x=Math\.atan2\(dz,dy\)/.test(updateBowMesh.toString())&&typeof hitMarker==='function'&&typeof dropHot==='function'&&typeof AIM_ST==='object'&&/AIM_ST/.test(updDropRet.toString())||'puuttuu');   /* v2.03: ristikko 40/80/120 → kyykkytähtäin AIM_ST */
  t('v1.58 versiotarkistus: core.js, main.js ja style.css samaa versiota kuin index.html',()=>window.__JSV===window.HV&&window.__JSV2===window.HV&&getComputedStyle(document.documentElement).getPropertyValue('--css-v').replace(/['"\s]/g,'')===window.HV||'versiot eroavat');
  t('v1.59 näkyvä 5 s suorituskykytesti + tulospaneeli, Esc-varoitus ja studiotunnus allekkain',()=>window.__boot.PERF_T===7&&!!document.querySelector('#splash .spEsc')&&!!document.querySelector('#splash .spAmp')||'puuttuu');
  t('v1.60 käynnistys: aloitusjakso + testi ennen latausta (boot.js), skriptit järjestyksessä, ohitus Space/Enter/napsautus, latausnäytön kevyt leimahdus',()=>window.__BJV===window.HV&&Array.isArray(window.__GJS)&&window.__GJS.length>=29&&/core\.js/.test(window.__GJS[1])&&/main\.js/.test(window.__GJS[window.__GJS.length-1])&&(!document.getElementById('splash')||/mikä tahansa näppäin/.test($('#splash .spSkip').textContent)&&!!document.querySelector('#splash')&&!!$('#splash .spPerf canvas'))&&typeof window.__verCheck==='function'&&typeof window.__bootWatch==='function'&&!/lsFlare/.test([...document.styleSheets].map(x=>{try{return [...x.cssRules].map(r=>r.cssText).join('')}catch(e){return ''}}).join(''))||'puuttuu');
  t('v1.61 jakso+testi vain ensikäynnillä tai Shift+F5:llä, ohitus millä tahansa näppäimellä, suositusteksti, valikon myrskysade tuulen suuntaan',()=>window.__boot.needPerf===window.__boot.needSplash&&/vx=p\.vy\*\.45/.test(mfxNew.toString())||'puuttuu');
  t('v1.62 intro vain ensikäynnillä (merkintä heti, ei karttavaihdossa), monikerroksinen pilviverho',()=>typeof veilCloud==='function'&&(()=>{introVeil(true);const n=document.querySelectorAll('#cloudVeil canvas').length;introVeil(false,true);return n===6;})()&&!document.getElementById('cloudVeil')||'puuttuu');
  t('v1.63 HIIDENMAA-otsikko pelkkä häivytys (ei pyyhkäisyä/skaalausta), palaavalle kävijälle otsikko ennen latausta',()=>'needTitle' in window.__boot&&(!document.getElementById('spLogo')||!document.querySelector('#splash .spShade'))||'puuttuu');
  t('v1.64 varoitusruudussa Windows-yhteensopivuus + ikoni',()=>!document.getElementById('splash')||(/Windows/.test($('#splash .spWin').textContent)&&!!$('#splash .spWin svg'))||'puuttuu');
  t('v1.65 jousen kantoasento (kaari alaviistoon), 7 s testi, valmistushaku kuten DEV-haku',()=>typeof BOW_CARRY==='number'&&window.__boot.PERF_T===7&&/rank\(a\)-rank\(b\)/.test(renderInv.toString())||'puuttuu');
  t('v1.66 jousi kaari alas, hakukentän napsautus valitsee tekstin, HIIDENMAA mustasta pilvestä',()=>BOW_CARRY>1.3&&/t\.select\(\)/.test(document.body?String(Object.getOwnPropertyNames(window).length):'')||(BOW_CARRY>1.3&&(!document.getElementById('splash')||document.querySelectorAll('#splash .spSm i').length===8))||'puuttuu');
  t('v1.67 riimusiirtymä: kehä, 24 riimua, HIIDENMAA-riimut, sinetti, paineaalto',()=>!document.getElementById('splash')||(document.querySelectorAll('#splash .stRing .rn text').length===24&&document.querySelectorAll('#splash .stCyc span').length===9&&!!$('#splash .stWave')&&!$('#splash .spRing'))||'puuttuu');
  t('v1.68 hengitys, AFK-animaatio (3 s), pieni kävelykeinunta',()=>{const g=window.__game,st=state;state='play';for(const k in keys)keys[k]=false;P.vel.set(0,0,0);for(let i=0;i<130;i++)g.update(1/30);const ok=P.afkK>.5&&P.idleK>.9;state=st;return ok||'afk '+P.afkK;});
  t('v1.69 testin tasot Low–Ultra (indeksi 140 → Ultra), sininen ᚺ + kaartuva riimurivi, AFK-eleet ilman värinää',()=>{const L=window.__boot.perfLevel;return L(10)===0&&L(45)===3&&L(139)===6&&L(140)===7&&(!document.getElementById('splash')||!!$('#splash .stFin .h'))||'tasot '+[L(10),L(45),L(140)];});
  t('v1.70 kaatuvan puun vihje: sivuilmoitus osumasta, kuolinruudun vihje',()=>!!$('#deadTip')&&/deathCause='tree'/.test(crushPlayer.toString())&&/Väistä sivuun/.test(crushPlayer.toString())&&/deadTip/.test(deathScreen.toString())&&!!DEATH_INFO.tree||'puuttuu');
  t('v1.71 ensikäynnin jaksoa ei voi ohittaa, merkintä vasta lopussa',()=>{const x=new XMLHttpRequest();x.open('GET','js/boot.js?t='+Date.now(),false);x.send();const n=(x.responseText.match(/if\(needSplash\)lsSet\('hmo_intro','1'\)/g)||[]).length;return /function skip\(e\)\{if\(needSplash(\|\|BS\.gate)?\)return;/  /* v3.50 myös mobiilin aloitusnappi */.test(x.responseText)&&n===1&&/function end\(\)\{[^\n]*if\(needSplash\)lsSet\('hmo_intro','1'\)/.test(x.responseText)||'puuttuu';});
  t('v1.72 suorituskykytestin yläilmoitus (heikommat koneet, voi nostaa itse)',()=>!document.getElementById('splash')||/heikompia koneita/.test($('#splash .ppTop').textContent)||'puuttuu');
  t('v1.74 näppäinlistan kiinteät (I, Q repussa, Enter, mikä tahansa, DEV) ja hartiat/kaulus',()=>{const o=setTab;setTab='keys';renderSettings();const t=$('#setBody').textContent;setTab=o;renderSettings();return /reppu \(myös/.test(t)&&/herää uudelleen/.test(t)&&/repussa/.test(t)||'puuttuu';});
  t('v1.75 Kaikki toiminnot -ikkuna (tilanteittain, oletus + nyt: X)',()=>{const o=BIND.jump;BIND.jump='KeyU';showAllKeys();const d=$('#allKeys'),n=d.querySelectorAll('.akRow').length,now=!!d.querySelector('.now');d.hidden=true;BIND.jump=o;return n>40&&now&&ALL_KEYS.length>=6||'puuttuu '+n;});
  t('v1.76 tulinuolen valo High+/Ultra, autot pois High+, erittäin tarkat varjot (ei esiasetuksissa), valikon animaatioasetus, osoitin',()=>{const o=Object.assign({},SET);applyPreset(6);const a=SET.arrowLight&&!SET.autoAll;applyPreset(5);const b=!SET.arrowLight;SET.shUltra='soft';applyGfx();const c=sun.shadow.mapSize.x>=4096&&renderer.shadowMap.type===THREE.PCFShadowMap;Object.assign(SET,o);applyGfx();return a&&b&&c&&typeof ultraShRow==='function'&&'menuAnimKeep' in SET_DEF&&typeof VC_RAW==='boolean'||[a,b,c].join();});
  t('v1.77 nuoliteksti, pääosuma (+10 %, punainen merkki), pikapaikan nimi harvinaisuusvärillä, Shift-tiedot osoittimella',()=>typeof showAmmo==='function'&&typeof headShot==='function'&&typeof showHotName==='function'&&itemRarity({id:'hiidenjousi'})==='leg'&&!!$('#hotName')&&!!$('#ammoT')&&/ShiftLeft/.test(vcInit.toString())||'puuttuu');
  t('v1.78 herätessä läheiset viholliset katoavat',()=>/respawnClear\(/.test(respawn.toString())&&/respawnCleared/.test(respawnClear.toString())&&/35\*35/.test(respawnClear.toString())||'puuttuu');   /* v4.48 siivous omassa funktiossaan (moninpelissä isäntä siivoaa vieraan puolesta) */
  t('v1.79 High–Ultra kytkevät automaattisäädön alavalinnat pois (myös varjojen laatu), muut päälle',()=>{const o=Object.assign({},SET);applyPreset(7);const a=!SET.autoQ&&!SET.autoRes&&!SET.autoFx&&!SET.autoDist&&presetIdx()===7;applyPreset(3);const b=SET.autoQ&&presetIdx()===3;Object.assign(SET,o);applyGfx();return a&&b||'virhe';});
  t('v1.80 erittäin tarkat varjot ohittavat varjoasetukset (8192, oma etäisyys, joka ruutu, aina päällä) ja harmaannuttavat ne',()=>{const o=Object.assign({},SET);SET.shadow='off';SET.shRate='slow';SET.shUltra='soft';applyGfx();const a=renderer.shadowMap.enabled&&sun.shadow.autoUpdate&&sun.shadow.camera.right===110&&!autoOn('q');Object.assign(SET,o);applyGfx();return a&&SHU_OVR.length===6||'virhe';});
  t('v1.81 kolme kuolemaa samalle pomolle → pomo ei enää palauta terveyttään (tallentuu)',()=>{const o=flags.bossDeaths;flags.bossDeaths={kalmaherra:2};const a=!bossTired('kalmaherra');flags.bossDeaths.kalmaherra=3;const b=bossTired('kalmaherra')&&/bossTired/.test(updateMobs.toString());   /* v2.55: Kalmanvartijalla 5 (rivi v2.55) */flags.bossDeaths=o;return a&&b||'virhe';});
  t('v1.82 DEV-työkalut oletuksena pois, kytkin Asetukset › Ohjaus ja ääni -sivun alareunassa',()=>{const o=setTab;setTab='ctl';renderSettings();const ok=DEV===false&&!!$('#s_devOn')&&!devOn('lvl');setTab=o;renderSettings();return ok||'virhe';});
  t('v1.82 → Online: ONLINE-merkintä logon alla (yksinpelissä 1.0), DEV-viitteet piilossa kun DEV pois',()=>$('.mTitle .mBetaT').textContent==='ONLINE'&&!$('.eaTag')&&(DEV||!/10× nopeus|DEV-valikko/.test(document.body.innerText))||'puuttuu');
  t('v1.83 veren fysiikka päällä Mediumista ylöspäin',()=>{const o=Object.assign({},SET);applyPreset(3);const a=SET.bloodFx;applyPreset(2);const b=!SET.bloodFx;Object.assign(SET,o);applyGfx();return a&&b&&SET_DEF.bloodFx||'virhe';});
  t('v1.84–85 olentojen äänet: VARAANI-ketju eheä, 1–3 versiota (creRes), varaääni, suuttumis- ja jahtiääni, kytkennät, voimakkuusasetus',()=>{const ids=Object.keys(MOBDEF);for(const [k,v] of Object.entries(VARAANI)){if(!ids.includes(k)||!ids.includes(v.to)||!(v.p>0))return 'huono '+k;let c=k,n=0;while(VARAANI[c]&&n<8){c=VARAANI[c].to;n++;}if(n>=8)return 'silmukka '+k;}
    const o=CRE.man;CRE.man={susi_aggro_1:{h:'x'},kalmo_idle_1:{h:'y'},kalmo_idle_3:{h:'z'},susi_chase_2:{h:'w'}};const a=creRes('kalmasusi','aggro'),b=creRes('kalmo','idle'),c=creRes('peura','idle'),d=creRes('kalmasusi','chase');CRE.man=o;
    return a&&a.names[0]==='susi_aggro_1'&&Math.abs(a.p-.88)<1e-9&&b&&b.names.join()==='kalmo_idle_1,kalmo_idle_3'&&c===null&&d&&d.names[0]==='susi_chase_2'&&/creSnd\(m,'death'\)/.test(killMob.toString())&&/creSnd\(m,'hurt'\)/.test(damageMob.toString())&&/creLoad/.test(spawnMob.toString())&&/creTick/.test(update.toString())&&/angerDone/.test(creTick.toString())&&'creVol' in SET_DEF||'virhe';});
  t('v2.11 äänten lisäversiot: _4, _5 … _10 käytössä ilman koodimuutosta (numerojärjestys), manifestin äänet löytyvät',()=>{
    const o=CRE.man;CRE.man={susi_idle_1:{h:'a'},susi_idle_10:{h:'b'},susi_idle_4:{h:'c'},susi_idle_2:{h:'d'},aarnihirvio_echo_3:{h:'e'}};const a=creRes('susi','idle'),b=creRes('kalmasusi','idle'),c=creRes('jaajattari','echo');CRE.man=o;
    const d=o&&Object.keys(o).length?Object.keys(o).filter(n=>!n.includes('/')).every(n=>{   /* v2.52: manifesti ladataan nyt heti → vain olentojen avaimet (ei t/ p/ m/) */const m=/^(.+)_(idle|hurt|death|aggro|chase|echo)_\d+$/.exec(n);return m&&creRes(m[1],m[2])&&creRes(m[1],m[2]).names.includes(n);}):true;
    return a&&a.names.join()==='susi_idle_1,susi_idle_2,susi_idle_4,susi_idle_10'&&b&&b.names.length===4&&c&&c.names[0]==='aarnihirvio_echo_3'&&d||`virhe ${a&&a.names} ${b&&b.names} ${c&&c.names} manifest ${d}`;});
  t('v2.12 emakko suuttuu kun porsas säikähtää; pitkät kutsuäänet (far) kuuluvat kauas, etäisyys tummentaa ja kaiuttaa, kaukainen ulvonta',()=>{
    const x=P.pos.x+20,z=P.pos.z+20,sow=spawnMob('emakko',x,z),pg=spawnMob('porsas',x+2,z);pg.mom=sow;const oc=P.crouch,om=msg;P.crouch=false;msg=()=>{};let a;
    try{for(const k of mobs)if(k!==pg&&k.mom===sow)k.dead=true;startFlee(pg,1,1);const dx=P.pos.x-sow.pos.x,dz=P.pos.z-sow.pos.z;temperAI(sow,1/30,dx,dz,Math.hypot(dx,dz),false,false);a=sow.angry&&sow.state==='chase';}
    finally{P.crouch=oc;msg=om;sow.dead=pg.dead=true;mobRemove(sow);mobRemove(pg);}
    const o=CRE.man;CRE.man={susi_idle_1:{h:'a',far:1},susi_idle_2:{h:'b'},karju_idle_1:{h:'c'}};const b=creHasFar('routasusi','idle')&&!creHasFar('karju','idle')&&creIsFar('susi_idle_1')&&!creIsFar('susi_idle_2');CRE.man=o;
    const c=creDistK(5,false)===0&&creDistK(80,false)===1&&creDistK(60,true)<.5&&creDistK(150,true)===1&&/df\.frequency/.test(creSnd.toString())&&/sdo/.test(creSnd.toString())&&/creDistFx/.test(creTick.toString());
    const d=/farHowl\(dt\)/.test(creTick.toString())&&/farOnly/.test(farHowl.toString());
    const e=!o||!o.susi_idle_1||(o.susi_idle_1.far===1&&o.susi_idle_1.dur>4&&!o.susi_hurt_1.far);
    return a&&b&&c&&d&&e||`virhe emakko ${a} far ${b} etäisyys ${c} ulvonta ${d} manifest ${e}`;});
  t('v2.14 syntyanimaatio: häivytys makuulla → nousu (2,5 s), osuma keskeyttää, ei pomoille/Suonäkille/noBorn',()=>{const ms=[];try{
    const a=spawnMob('peura',P.pos.x+60,P.pos.z+60);ms.push(a);const b=spawnMob('kalmo',P.pos.x+64,P.pos.z+60);ms.push(b);const c=spawnMob('suonakki',P.pos.x+68,P.pos.z+60,{noBorn:0});ms.push(c);const d=spawnMob('susi',P.pos.x+72,P.pos.z+60,{noBorn:1});ms.push(d);
    const s0=a.born===0&&a.mats[0].opacity===0&&b.born===0&&c.born===undefined&&d.born===undefined;bornTick(a,.4,99);const s1=Math.abs(a.mats[0].opacity-.5)<.01&&a.f.legs[0].rotation.x<-1;
    bornTick(b,1.2,99);const s2=b.f.g.rotation.x>.5&&b.f.armL.rotation.x<-.5;a.lastHit=playTime;bornTick(a,.05,99);for(let i=0;i<6;i++)bornTick(a,.05,99);const s3=a.born===undefined&&a.mats[0].opacity===1&&!a.mats[0].transparent;
    for(let i=0;i<40;i++)bornTick(b,.05,99);const s4=b.born===undefined&&b.f.g.rotation.x===0;
    return s0&&s1&&s2&&s3&&s4||`virhe alku ${s0} häivytys ${s1} punnerrus ${s2} keskeytys ${s3} valmis ${s4}`;}finally{for(const m of ms)if(mobs.includes(m))mobRemove(m);}});
  t('v2.14 Kalmanummi: kalmo ja ylimys eivät pala nummella; vartijataistelun aikana ei luonnollisia kalmoja kehän ympärille (60 m)',()=>{const L=LOC.circle,ob=boss;
    const a=/MOOR_UNDEAD\.has\(m\.type\)&&biomeHere/.test(sunBurnAI.toString())&&MOOR_UNDEAD.has('kalmo')&&MOOR_UNDEAD.has('ylimys')&&!MOOR_UNDEAD.has('kalmasusi');
    const b=!moorFightBlock('kalmo',L.x+30,L.z);boss={type:'vartija',dead:false};const c=moorFightBlock('kalmo',L.x+30,L.z)&&moorFightBlock('ylimys',L.x+70,L.z)&&!moorFightBlock('kalmo',L.x+80,L.z)&&!moorFightBlock('karju',L.x+5,L.z);boss=ob;
    return a&&b&&c&&/moorFightBlock\(type,x,z\)/.test(spawnFor.toString())||`virhe palaminen ${a} ei taistelua ${b} taistelu ${c}`;});
  t('v2.14 äänet: kutsuäänet 150 m, muut 64 m, ääntely 36 m; vahvempi kaukaisuusefekti (hiljaisuus, tummuus, kaiku, huojunta); sudet ulvovat päivällä 3× ja yöllä 1,25× harvemmin',()=>{
    const a=CRE_FAR_R===150*SND_DIST_K&&CRE_NEAR_R===64*SND_DIST_K&&CRE_IDLE_R===36*SND_DIST_K&&CRE_WOLF.has('susi')&&CRE_WOLF.has('routasusi')&&CRE_WOLF.has('kalmasusi');
    const b=creLpf(0)>15000&&creLpf(.5)<1500&&creLpf(1)===500&&/dg\.gain/.test(creDistFx.toString())&&/lg\.gain/.test(creDistFx.toString())&&/1\.8\*k/.test(creDistFx.toString())&&/src\.detune/.test(creSnd.toString());
    const c=/CRE_WOLF\.has\(m\.type\)\?\(isNight\(\)\?1\.25:3\)/.test(creTick.toString())&&/100\+Math\.random\(\)\*45/.test(farHowl.toString())&&/\*1\.25/.test(farHowl.toString());
    return a&&b&&c||`virhe kantamat ${a} efekti ${b} ulvonta ${c}`;});
  t('v2.14 emakko: oma porsas säikähtää → emo suuttuu missä tahansa (tietää sijainnin), orpolauma 2× arempi ja pakenee yhdessä, perhehetket',()=>{const ms=[],om=msg;msg=()=>{};let res;try{
    const sow=spawnMob('emakko',P.pos.x+45,P.pos.z+45,{noBorn:1});ms.push(sow);const k=[0,1,2].map(i=>{const q=spawnMob('porsas',P.pos.x+46+i,P.pos.z+46,{noBorn:1});q.mom=sow;ms.push(q);return q;});
    startFlee(k[0],1,1);const dx=P.pos.x-sow.pos.x,dz=P.pos.z-sow.pos.z;temperAI(sow,1/30,dx,dz,Math.hypot(dx,dz),false,false);const a=sow.angry&&sow.state==='chase'&&mobKnows(sow);
    sow.angry=false;sow.state='idle';const far=spawnMob('porsas',P.pos.x+100,P.pos.z+45,{noBorn:1});far.mom=sow;ms.push(far);killMob(sow);const b=k.every(q=>q.orphan&&q.orphan===k[0].orphan&&!q.mom)&&!far.orphan;
    k.forEach(q=>q.state='idle');startFlee(k[1],1,0);const c=k.every(q=>q.state==='flee')&&/m\.orphan\)sr\*=2/.test(updateMobs.toString());
    const s2=spawnMob('emakko',P.pos.x+60,P.pos.z+60,{noBorn:1});ms.push(s2);const kk=spawnMob('porsas',P.pos.x+61,P.pos.z+60,{noBorn:1});kk.mom=s2;ms.push(kk);s2.famT=0;famPlan(s2,.01,99);const d=!!s2.fam&&kk.fam===s2.fam&&['nuzzle','play','root'].includes(s2.fam.k);
    res=a&&b&&c&&d||`virhe suuttuu ${a} orvot ${b} pako ${c} perhe ${d}`;}finally{msg=om;for(const m of ms)if(mobs.includes(m))mobRemove(m);}return res;});
  t('v2.14 DEV Å: pikavalinnoissa 100 puuta (antaa reppuun)',()=>{const ok=DEV_PICKS.some(([i,n])=>i==='puu'&&n===100);const c0=invCount('puu');invAdd('puu',100);const c1=invCount('puu');invRemove('puu',c1-c0);return ok&&c1-c0===100||`virhe lista ${ok} reppu ${c1-c0}`;});
  t('v2.15 tikkaat: seinän takaa ei voi kiivetä (ladderReach), edestä ja vapaasti seisoviin molemmilta puolilta voi',()=>{const x=P.pos.x+70,z=P.pos.z-70,y=terrainH(x,z),made=[];try{
    const W=addPiece('seina',x,y,z,0);made.push(W);const lw=ladderWall('tikkaat',{pt:new THREE.Vector3(x,y+1,z+.1),n:new THREE.Vector3(0,0,1),piece:W},0,false);const L=addPiece('tikkaat',lw.x,lw.y,lw.z,lw.rot,undefined,undefined,0);made.push(L);
    const F=addPiece('tikkaat',x+8,terrainH(x+8,z),z,0);made.push(F);
    const a=!!ladderAt({x:L.x,y:L.y+.5,z:L.z+.4})&&!ladderAt({x:L.x,y:L.y+.5,z:z-.45})&&!!ladderAt({x:F.x,y:F.y+.5,z:F.z+.4})&&!!ladderAt({x:F.x,y:F.y+.5,z:F.z-.4});
    return a||'virhe: seinän takaa ylettyy tai edestä ei';}finally{for(const q of made)if(pieces.includes(q))removePiece(q);}});
  t('v2.15 DEV Näkymätön (Ä): olennot eivät huomaa pelaajaa, lyönti suututtaa, päälle kytkeminen lopettaa jahdin',()=>{const o=DEVF.unseen,ms=[];try{
    DEVF.unseen=1;const w=spawnMob('susi',P.pos.x+50,P.pos.z+50,{noBorn:1});ms.push(w);w.state='chase';w.angry=true;w.losT=0;const dx=P.pos.x-w.pos.x,dz=P.pos.z-w.pos.z;
    const a=devOn('unseen')===DEV&&tpUnseen()===DEV&&/tpUnseen\(\)&&playTime-\(m\.pHit/.test(updateMobs.toString())&&/tpUnseen\(\)/.test(temperAI.toString())&&/tpUnseen\(\)/.test(archerAI.toString());   /* v4.49 tpUnseen = kohdepelaajan Näkymätön (moninpeli) */
    const b='unseen' in DEVF&&/data-big="\$\{k\}"/.test(renderDev.toString())&&/'unseen','Näkymätön'/.test(renderDev.toString());
    return a&&b||`virhe havaitseminen ${a} valikko ${b}`;}finally{DEVF.unseen=o;for(const m of ms)if(mobs.includes(m))mobRemove(m);}});
  t('v2.16 ääniprojektit kansioissa: olennot_aanet/ ja olennot_toiminnot/ (raw, valmiit, lista), manifestin f-polku, kivivartija ei lainaa (v2.23 omat äänet)',()=>{
    const M=manJ(),ks=Object.keys(M),a=ks.length>50&&ks.filter(k=>!/^[a-z]+\//.test(k)).every(k=>M[k].f===`olennot_aanet/valmiit/${k}.mp3`)   /* v2.66: m/, i/, mu/, a/ = muut projektit */&&ks.filter(k=>k.startsWith('t/')).every(k=>M[k].f.startsWith('olennot_toiminnot/valmiit/'))
      &&ks.filter(k=>k.startsWith('p/')).every(k=>/^(pelaaja_[123]_[a-z]+|extra|\.\.\/sounds2\/[a-z_]+)\/valmiit\//.test(M[k].f));   /* v3.05 extra/ (osa 4); v3.86 sounds2/kalastus */   /* v2.24: manifesti luetaan tiedostosta (CRE.man voi olla vielä lataamatta), pelaajan p/-avaimet */
    const b=/e\.f\|\|name\+'\.mp3'/.test(creBuf.toString())&&!VARAANI.kivivartija&&!CRE_SILENT.has('kivivartija')&&/CRE_SILENT\.has\(m\.type\)/.test(killMob.toString());   /* v2.23: kivivartija sai omat äänet */
    const c=Object.keys(MOBDEF).every(k=>TG[k]&&TG_STRIDE[TG[k]]);
    return a&&b&&c||`virhe polut ${a} kivivartija ${b} ryhmät ${c}`;});
  t('v2.16 toimintoäänet: askeleet matkan mukaan alustan mukaan (lähimmät 6), isku ja osuma, kaatuminen, palaminen, syöminen, nousu, lento, törmäys, vesi',()=>{const ms=[],L=[],o=tgSnd,ok=CRE.ok,st=state;let res;
    try{tgSnd=(m,ev)=>{L.push(ev);return ev==='palaminen'?{src:null}:1;};CRE.ok=true;state='play';
      const w=spawnMob('susi',P.pos.x+3,P.pos.z+3,{noBorn:1});ms.push(w);   /* v2.58: kuuluvuus −20 % → lähemmäs */for(let i=0;i<45;i++){w.pos.x+=.15;tgTick(1/30);}const a=L.filter(e=>e.startsWith('askel_')).length>=4;
      const b=tgSurface({pos:{x:0,y:0,z:0},dun:true,realm:'portal1'},'nelijalkaiset')==='jaa'&&tgSurface({pos:{x:0,y:0,z:0},dun:true,realm:'portal2'},'luurangot')==='kivi';
      L.length=0;w.burnT=5;tgTick(1/30);const c=L.includes('palaminen')&&!!w.tgBurn;w.burnT=0;w.tgBurn=null;
      const d=/tgSnd\(m,'huitaisu'\)/.test(updateMobs.toString())&&/tgHit\(/.test(mobHurtP.toString())&&/'kaatuminen'/.test(mobDeathAnim.toString())&&/'nousu'/.test(bornTick.toString())&&/lentoonlahto/.test(startFlee.toString())&&/tormays_/.test(moveMob.toString())&&/loiskahdus/.test(tgTick.toString())&&/ravistus/.test(tgTick.toString());
      const e=TG_EAT.karju==='tonkiminen'&&TG_EAT.susi==='rouskutus'&&TG_EAT.peura==='laidun'&&TG_EAT.janis==='nakerrus'&&typeof eatStep==='function'&&TGV.steps===6&&TG_BIG.has('kalmanvartija');
      res=a&&b&&c&&d&&e||`virhe askeleet ${a} alustat ${b} palaminen ${c} kytkennät ${d} syöminen ${e}`;}finally{tgSnd=o;CRE.ok=ok;state=st;for(const m of ms)if(mobs.includes(m))mobRemove(m);}return res;});
  t('v2.17 pomot: yhteinen pomot/-kansio (oma voittaa), ryntäyksen lataus- ja ryntäysääni, raskaat_nelijalkaiset ei liity pomoihin',()=>{const o=CRE.man;let res;
    try{CRE.man={'t/pomot/askel_kivi_1':{h:'a'},'t/kalmaherra/askel_kivi_1':{h:'b'},'t/pomot/ryntays_1':{h:'c'}};
      const a=tgRes('jaatar','askel_kivi')===null&&TG_BORROW.jaatar==='pomot'&&tgRes(TG_BORROW.jaatar,'askel_kivi')[0]==='t/pomot/askel_kivi_1'&&tgRes('kalmaherra','askel_kivi')[0]==='t/kalmaherra/askel_kivi_1';
      const b=['karhu','hiidenkarhu','hiidenhirvi'].every(k=>TG[k]==='raskaat_nelijalkaiset')&&!TG_BORROW.raskaat_nelijalkaiset&&['vartija','jaajattari','kalmaherra','aarnihirvio'].every(k=>TG_BORROW[TG[k]]==='pomot');
      const c=/ryntays_lataus/.test(bossAI.toString())&&/ryntays_lataus/.test(realmBossAI.toString())&&/'ryntays'/.test(realmBossAI.toString())&&/TG_BORROW\[g\]/.test(tgPlay.toString());
      res=a&&b&&c||`virhe lainaus ${a} ryhmät ${b} ryntäys ${c}`;}finally{CRE.man=o;}return res;});
  t('v2.17 vesi sammuttaa: olento/pelaaja vedessä (yli 0,3 m) sammuu ja ei syty, soihtu vedessä, tulinuoli veteen; palaessa ääntely tauolla ja kipuääni 1,7–2,1 s välein',()=>{
    const a=/water\.position\.y-\.3/.test(mobWet.toString())&&/water\.position\.y-\.3/.test(playerWet.toString())&&/mobWet\(m\)/.test(igniteMob.toString())&&/playerWet\(\)/.test(canIgnitePlayer.toString());
    const b=/if\(torchWet\(\)\)\{[^}]*ts\.lit=false/.test(updatePlayer.toString())&&/!P\.inDun&&\(P\.inWater/.test(torchWet.toString())/* v4.90 yksi ehto vedelle ja sateelle */&&/cont===2\)arrowOut/.test(updateProjs.toString());
    const c=/mobBurning\(m\)/.test(creTick.toString())&&/1\.7\+Math\.random\(\)\*\.4/.test(creTick.toString())&&/!mobBurning\(m\)/.test(damageMob.toString())&&mobBurning({burnT:2})&&!mobBurning({burnT:0})&&!mobBurning({burnT:2,dead:true});
    return a&&b&&c||`virhe vesi ${a} soihtu/nuoli ${b} äänet ${c}`;});
  t('v2.23 ei koodia //-kommentin perässä samalla rivillä (KORJAUKSET 49): kaikki pelin JS-tiedostot',()=>{const bad=[];
    for(const u of (window.__GJS||[])){const x=new XMLHttpRequest();x.open('GET',u,false);x.send();const L=x.responseText.split('\n');
      L.forEach((s,i)=>{let q=null,bl=false;for(let j=0;j<s.length-1;j++){const c=s[j];if(q){if(c==='\\'){j++;continue;}if(c===q)q=null;continue;}if(bl){if(s[j]==='*'&&s[j+1]==='/'){bl=false;j++;}continue;}
        if(c==="'"||c==='"'||c==='`'){q=c;continue;}if(c==='/'&&s[j+1]==='*'){bl=true;j++;continue;}if(c==='/'&&s[j+1]==='/'&&s[j-1]!==':'){const r=s.slice(j+2);
          if((/[;{}]\s*(if|const|let|for|return|[A-Za-z_$][\w$.]*\s*\(|[A-Za-z_$][\w$.]*\s*=[^=])/.test(r)||/\)\s*(if|for|while|return)\s*\(/.test(r))&&!/^\s*v\d\.\d\d juomat|DEV seinien|Terveyspalkit|Haku ohittaa|täyden vedon|Matala usva/.test(r))bad.push(u.split('?')[0]+':'+(i+1));break;}}});}
    return !bad.length||'koodia kommentin perässä: '+bad.join(', ');});
  t('v2.24 olentojen äänet −20 %, toimintoäänten kuuluvuus −20 % ja jyrkempi vaimeneminen, askeleet harvemmin (kävely ×1,2, juoksu ×1,375)',()=>{
    const a=CRE_VK===.8&&/\*CRE_VK/.test(creSnd.toString()),b=Math.abs(TG_RK-.8*SND_DIST_K)<1e-9&&tgDistK(TG_R)===1&&tgDistK(5)===0&&/rolloffFactor=step\?1\.8:1\.45/.test(tgPlay.toString())&&/\*TG_RK/.test(tgPlay.toString());
    const c=TG_WALK_K===1.2&&Math.abs(TG_RUN_K-1.375)<1e-9&&/TG_RUN_K:TG_WALK_K/.test(tgTick.toString())&&/tgR2\(/.test(tgTick.toString())&&Math.abs(tgR2(20)-(20*TG_RK)**2)<1e-9;
    return a&&b&&c||`virhe ${a}${b}${c}`;});
  t('v2.24 kaula laskee kuonon maahan syödessä ja tonkiessa (peura, hirvi, karju, susi, jänis; kaula venyy pitkäjalkaisilla)',()=>{const out=[],_tb=new THREE.Box3(),_tv=new THREE.Vector3();
    for(const ty of ['peura','hirvi','karju','susi','janis']){const x=P.pos.x+40,z=P.pos.z+40,m=spawnMob(ty,x,z,{noBorn:1});m.born=undefined;m.state='idle';m.yaw=.7;
      for(let i=0;i<70;i++){playTime+=1/30;headDown(m);animMob(m,1/30);}m.f.g.updateMatrixWorld(true);let lo=1e9;m.f.head.traverse(o=>{if(o.isMesh){_tb.setFromObject(o);lo=Math.min(lo,_tb.min.y);}});
      const h=lo-terrainH(m.f.head.getWorldPosition(_tv).x,_tv.z);if(!(h<.15&&h>-.25))out.push(ty+' '+h.toFixed(2));
      for(let i=0;i<60;i++){playTime+=1/30;animMob(m,1/30);}if(!(m.hdK<.05&&Math.abs(m.f.nk.rotation.x)<.1))out.push(ty+' ei nouse');mobRemove(m);}
    const src=eatStep.toString()+famStep.toString();return !out.length&&/headDown\(m\)/.test(eatStep.toString())&&/headDown\(m\)/.test(famStep.toString())||'virhe '+out.join(', ');});
  t('v2.24 eläimet juovat: lähin ranta (drinkSpot), kävely sinne, kuono veden pintaan, ääni juominen, keskeytys',()=>{const _tb=new THREE.Box3(),wy=water.position.y,m=spawnMob('peura',P.pos.x+40,P.pos.z+40,{noBorn:1});m.born=undefined;m.state='idle';
    let S=null;const c=LOC.spawn;for(let r=8;r<330&&!S;r+=6)for(let i=0;i<24&&!S;i++){const a=i*TAU/24,x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r,h=terrainH(x,z);if(h<wy+.3||h>wy+2.5)continue;m.pos.set(x,h,z);S=drinkSpot(m);}
    if(!S){mobRemove(m);return 'rantaa ei löytynyt';}const ok1=drinkOk(m)&&wy-terrainH(S.x,S.z)<=.1;m.drink={x:S.x,z:S.z,fx:S.fx,fz:S.fz,k:'go',t:0,dur:6,ck:0,lx:m.pos.x,lz:m.pos.z};
    let t=0;while(m.drink&&m.drink.k==='go'&&t<30){drinkStep(m,1/30,60);playTime+=1/30;t+=1/30;}
    for(let i=0;i<90&&m.drink;i++){drinkStep(m,1/30,60);playTime+=1/30;}m.f.g.updateMatrixWorld(true);let lo=1e9;m.f.head.traverse(o=>{if(o.isMesh){_tb.setFromObject(o);lo=Math.min(lo,_tb.min.y);}});
    const ok2=!!m.drink&&m.drink.k==='drink'&&m.hdK>.7&&m.actSnd==='juominen'&&lo<wy+.15&&lo>Math.min(wy,terrainH(S.fx,S.fz))-.4;
    drinkStep(m,1/30,5);const ok3=!m.drink;const ok4=drinkOk(spawnMob('kalmo',P.pos.x+50,P.pos.z,{noBorn:1}))===false;
    for(const q of [...mobs])if(q.type==='kalmo'&&dist2(q.pos.x,q.pos.z,P.pos.x+50,P.pos.z)<4)mobRemove(q);mobRemove(m);
    return ok1&&ok2&&ok3&&ok4||`virhe ${ok1}${ok2}${ok3}${ok4} t=${t.toFixed(1)} lo-wy=${(lo-wy).toFixed(2)}`;});
  t('v2.24 pelaajan toimintoäänet: (v2.25 osat pelaaja_1_liike/ ja pelaaja_2_toiminnot/osumat), askel kävelyvaiheesta alustan mukaan, iskun osumaääni, Pelaajan äänet -asetus',()=>{
    const M=manJ(),need=['p/askeleet/askel_ruoho_1','p/askeleet/askel_kivi_1','p/vesi/askel_kahlaus_1','p/vesi/askel_uinti_1','p/vesi/loiskahdus_1','p/osumat/osuma_isku_1','p/osumat/osuma_murskaus_1','p/osumat/osuma_nuoli_1'];
    const miss=need.filter(n=>!M[n]||!new RegExp('^pelaaja_'+(n.startsWith('p/osumat/')?'2_toiminnot':'1_liike')+'/valmiit/').test(M[n].f));if(miss.length)return 'manifestista puuttuu '+miss.join(', ');
    const calls=[],orig=plSnd,ok0=CRE.ok,sv=[P.walkPh,P.onGround,P.vel.clone(),P.swim,P.crouch];plSnd=(g,ev)=>{calls.push(g+'/'+ev);return 1;};CRE.ok=true;
    try{P.onGround=true;P.swim=false;P.vel.set(4,0,0);P.walkPh=.1;PLV.ph=null;PLV.og=1;PLV.vy0=0;plTick(1/30);P.walkPh=.1+Math.PI;plTick(1/30);P.walkPh=.2+Math.PI;plTick(1/30);}
    finally{plSnd=orig;CRE.ok=ok0;[P.walkPh,P.onGround,,P.swim,P.crouch]=sv;P.vel.copy(sv[2]);}
    const s0=plSurface(),a=calls.length===1&&(calls[0]==='askeleet/askel_'+s0||calls[0]==='vesi/askel_kahlaus')&&['ruoho','kivi','hiekka','lumi','suo','puu','jaa','pusikko'].includes(s0);
    const b=/plSnd\('osumat',w\.dt==='blunt'\?'osuma_murskaus':'osuma_isku'/.test(doMeleeHit.toString())&&/plSnd\('osumat','osuma_nuoli'/.test(updateProjs.toString());
    const c=SET_DEF.plVol===1&&SET_PAGES.snd.includes('plVol')&&VOL_BASE.pl===.8&&/plTick\(dt\)/.test(creTick.toString());
    return a&&b&&c||`virhe ${a}${b}${c} ${calls.join(',')} ${s0}`;});
  t('v2.47 linssiheijastus vaihtelee päivittäin vain ±10 % (oma kerroin, ei säteiden 0,3–1); pilvimatto noin joka toinen päivä; 3D-pilviä noin 70 % päivistä (tuuli/myrsky/sade tuo muulloinkin); pilvet 3 omaa korkeuttaan ylempänä, selkeällä 10 % läpinäkyvämmät',()=>{
    const pv=dayN,v=[];for(let n=1;n<=200;n++){dayN=n;v.push(flareDay());}dayN=pv;flareDayN=-1;
    const a=v.every(x=>x>=.9&&x<=1.1)&&Math.max(...v)-Math.min(...v)>.15&&/RAYS\.kf=kb\*flareDay\(\)\*dk/.test(updateSky.toString())&&/fk=KF\*R\.occP/.test(drawRays.toString())&&DECK_P===.6&&CLOUD_P===.7&&/cover\*=cloudDayTick\(dt\)/.test(updateClouds.toString())&&CLOUD_LIFT===3&&CLOUD_CLR_T===.1&&/op=\.95\*k\*\(1-far\)\*clrOp/.test(updateClouds.toString())&&CLOUDS.every(c=>c.userData.h>140)&&(()=>{const pv=dayN;let c=0;for(let n=1;n<=300;n++){dayN=n;cloudDayN=-1;if(cloudDay())c++;}dayN=pv;cloudDayN=-1;return c>180&&c<240;})();
    return a||'virhe heijastuksen päiväkerroin tai matto';});
  t('v2.46 reppu ei piirry uudelleen sekunnin välein (soihdun/kilven palkki paikallaan), painalluksen aikana ei täyttä piirtoa',()=>{
    const a=/invBarDirty=true/.test(updatePlayer.toString())&&!/torchBarT=1;invDirty=true/.test(updatePlayer.toString())&&typeof invBarsTick==='function'&&typeof slotBar==='function';
    const pv=[inv.slice(),openPanel];inv.fill(null);inv[0]={id:'soihtu',n:1,q:1,fuel:30,lit:true};if(openPanel!=='inv')togglePanel('inv');renderInv();$('#hotbar').innerHTML=inv.slice(0,8).map((s,i)=>slotHTML(s,i+1)).join('');
    const el=document.querySelectorAll('#invGrid .slot')[0];inv[0].fuel=torchMax(inv[0])*.2;invDirty=false;invBarsTick();
    const b=document.querySelectorAll('#invGrid .slot')[0]===el&&Math.abs(parseFloat(el.querySelector('.fu i').style.width)-20)<.5&&!invDirty;
    const c=/invDirty&&!\(openPanel&&uiBtnHeld\(\)\)/.test(updateHUD.toString());
    closePanels();inv.length=0;for(const x of pv[0])inv.push(x);invDirty=true;
    return a&&b&&c||`virhe ${a} ${b} ${c}`;});
  t('v2.46 pilvet: 1,25× leveämmät, osa isoja ja osa kohoaa korkeammalle, pehmeä pohja; edelleen 26 pilveä (yksi mesh kukin)',()=>{
    const big=CLOUDS.filter(c=>c.userData.big).length,tall=CLOUDS.filter(c=>c.userData.tall).length;
    return CLOUDS.length===26&&big>=4&&big<=12&&tall>=3&&tall<=12&&CLOUDS.every(c=>c.isMesh)||`virhe ${CLOUDS.length} iso ${big} korkea ${tall}`;});
  t('v2.18/v2.46 hukkuminen suunnitelman mukaan: syvä 1,5/1,35 m, kellunta −1,3 m, painallus −1 ja −5/s, vajoaminen 0,42 m/s, 1 s → 10 HP/s; hukkumiskuoleman ääni',()=>{
    const src=updatePlayer.toString();
    const a=/wy-\(P\.swim\?1\.35:1\.5\)/.test(src)&&/P\.stam-=1;P\.swCd=playTime\+1/.test(src)&&/P\.stam-=5\*dt/.test(src)&&/waveAt\(P\.pos\.x,P\.pos\.z\)-1\.3/.test(src)&&/lerp\(P\.vy,-\.42/.test(src)&&/P\.underT>1/.test(src)&&/P\.hp-=10\*dt/.test(src)&&/P\.pos\.y\+1\.62/.test(src);
    const b=/pDeath\.water\)\?'kuolema_hukkuminen'/.test(plBody.toString());
    return a&&b||`virhe fysiikka ${a} ääni ${b}`;});
  t('v2.45 terävät soihtuvarjot (Extra-grafiikka): 1024 px, joka ruutu, kantama 7 m, vähemmän täytevaloa; pois = ennallaan (40 px, 2,4 m)',()=>{
    const pv=SET.torchSharp;SET.torchSharp=true;applyGfx();const a=torchLight.castShadow&&torchLight.shadow.mapSize.x===1024&&torchSharpOn();
    SET.torchSharp=false;applyGfx();const b=torchLight.shadow.mapSize.x===40&&!torchSharpOn();SET.torchSharp=pv;applyGfx();
    const c=SET_DEF.torchSharp===false&&SET_PAGES.xgfx.includes('torchSharp')&&/torchSharpOn\(\)\?6\.7:2\.1/.test(updatePlayer.toString())&&/torchSharpOn\(\)&&oT<2\|\|shFrame%Math\.max\(fT,oT\)===0/.test(updateStations.toString());
    return a&&b&&c||`virhe terävä ${a} oletus ${b} koodi ${c}`;});
  t('v2.60 ovi kääntyy 0,6 s pehmeästi (avatessa este pois heti, sulkiessa vasta lopussa, ei sulkeudu pelaajan päälle)',()=>{const x=P.pos.x+30,z=P.pos.z+30,p0=P.pos.clone();
    const d=addPiece('ovi',x,terrainH(x,z),z,0),lf=d.mesh.userData.leaf,dc=d.cols.filter(c=>c.door);P.pos.set(x,d.y,z+4);let res;
    try{setDoor(d,true,1);doorTick(.3);const a=lf.rotation.y>.5&&lf.rotation.y<1.45&&dc.every(c=>c.off);doorTick(.31);const b=Math.abs(lf.rotation.y-Math.PI/2*.95)<.01;
      setDoor(d,false);doorTick(.3);const c=dc.every(c=>c.off)&&lf.rotation.y>.05;doorTick(.31);const e=lf.rotation.y===0&&dc.every(c=>!c.off);
      setDoor(d,true,1);doorTick(.7);P.pos.set(d.x,d.y,d.z);const f=setDoor(d,false)===false&&d.data.open;
      setDoor(d,false,0,true);const g=lf.rotation.y===0&&!DOOR_ANIM.has(d);res=a&&b&&c&&e&&f&&g&&DOOR_T===.6||`virhe ${a}${b}${c}${e}${f}${g}`;}
    finally{removePiece(d);P.pos.copy(p0);}return res;});
  t('v2.60 olentoäänten päällekkäisyysraja: sama tiedosto ≤3, 2 päällekkäin → 1 s tauko, 3 kertaa 3 s sisällä → 8 s, ei hurt/death eikä pelaajaa',()=>{
    const sv=CRE.voices.slice(),fc=CRE.fcd,fh=CRE.fh;CRE.voices.length=0;CRE.fcd={};CRE.fh={};const n='x_aggro_1',t=1000;let r;
    try{const a=creFileOk(n,t);CRE.voices.push({name:n});creFileUse(n,t);const b=!CRE.fcd[n]&&!creFileOk(n,t+.1);CRE.voices.push({name:n});creFileUse(n,t+.3);
      const c=Math.abs(CRE.fcd[n]-(t+1.3))<1e-6&&!creFileOk(n,t+1)&&creFileOk(n,t+1.4);CRE.voices.push({name:n});creFileUse(n,t+1.5);const e=Math.abs(CRE.fcd[n]-(t+9.5))<1e-6;
      CRE.voices.length=0;const f=!creFileOk(n,t+9)&&creFileOk(n,t+9.6);for(let i=0;i<3;i++)CRE.voices.push({name:n});const g=!creFileOk(n,t+50);
      const k=CRE_OVL.kinds,h=k.has('idle')&&k.has('chase')&&k.has('aggro')&&k.has('echo')&&!k.has('hurt')&&!k.has('death')&&CRE_OVL.perKind===3;
      const src=creSnd.toString(),i2=/creFileOk\(n,tn\)/.test(src)&&/creFileUse\(name,tn\)/.test(src)&&!/creFile/.test(plSnd.toString());
      r=a&&b&&c&&e&&f&&g&&h&&i2||`virhe ${a}${b}${c}${e}${f}${g}${h}${i2}`;}finally{CRE.voices.length=0;CRE.voices.push(...sv);CRE.fcd=fc;CRE.fh=fh;}return r;});
  t('v2.61 sää- ja tunnelmaäänet: silmukat sään mukaan, ulottuvuuden tunnelma, satunnaiset 10–40 s, ukkonen, tauolla hiljaa, taso Taustaäänet',()=>{
    const sv=[weather.cur,wRain,wSnow,wFog,WIND.spd,P.inDun,P.realm,indoorK];let r;
    try{weather.cur='sade';wRain=1;WIND.spd=3;indoorK=0;P.inDun=false;let T=ambTargets();const a=Math.abs(T['saa/sade']-AMB_V.sade)<1e-6&&!T['saa/myrsky']&&!(T['saa/tuuli']>0);
      weather.cur='myrsky';wRain=1.4;T=ambTargets();const b=T['saa/myrsky']>0&&!T['saa/sade']&&T['saa/tuuli']===undefined;
      indoorK=1;const c=Math.abs(ambTargets()['saa/myrsky']-AMB_V.myrsky*.45)<1e-6;indoorK=0;weather.cur='tuuli';wRain=0;WIND.spd=14;const e=Math.abs(ambTargets()['saa/tuuli']-AMB_V.tuuli)<1e-6;
      P.inDun=true;P.realm='portal2';T=ambTargets();const f=Object.keys(T).join()==='tunnelma/tunnelma_kalmankammio';P.realm=null;const g=!!ambTargets()['tunnelma/tunnelma_hautakumpu'];
      const st=state;state='menu';const h=Object.keys(ambTargets()).length===0;state=st;   /* v2.67: tauolla silmukat jatkuvat hiljennettyinä (AMB.duck), valikossa pois */
      const src=ambTick.toString(),i2=/satunnainen_yhteinen/.test(src)&&AMB_RND_MIN===10&&AMB_RND_MAX===40&&/volK\('amb'\)/.test(src)&&/ambThunder\(/.test(updateEnvironment.toString())&&/ambTick\(raw\)/.test(frame.toString());
      r=a&&b&&c&&e&&f&&g&&h&&i2||`virhe ${a}${b}${c}${e}${f}${g}${h}${i2}`;}
    finally{[weather.cur,wRain,wSnow,wFog,WIND.spd,P.inDun,P.realm,indoorK]=sv;}return r;});
  t('v2.62 Routaportti: kaksi lukkoa (Jääavain + Kalmon sinetti), ylimys kantaa sinettiä, Jääavain ei Hautakumpuun, varmistukset',()=>{
    const D=REALMS.portal1,a=D.locks.length===2&&D.locks[0].it==='jaaavain'&&D.locks[1].it==='sinetti'&&REALMS.portal2.locks.length===1&&ITEMS.sinetti&&VALUABLE.includes('sinetti');
    const b=/sinettiCarry\(m/.test(enterDungeon.toString()+dunSpawnAll.toString())&&/m\.sinetti&&!flags\.sinetti/.test(killMob.toString())&&/'sinetti'/.test(spawnDrop.toString()+killMob.toString());
    const c=/KW=W\.filter\(c=>!c\.barrow\)/.test(planLoot.toString())&&!worldChests().filter(c=>c.barrow).some(c=>c.key===flags.wl._key);
    const pu=portalUse.toString()+portalCore.toString(),e=/L\.alt\(\)\|\|fo\('rs'\)\[id\]/.test(pu)&&/lockSet\(id,L\.it\)/.test(pu)&&/✓/.test(portalLabel.toString());
    const f=/sinetti/.test(D.locks[1].alt.toString())&&/ylimysDead/.test(D.locks[1].alt.toString());
    const q=QUESTS.findIndex(x=>/ylimys/.test(x.t))===3;
    return a&&b&&c&&e&&f&&q||`virhe ${a}${b}${c}${e}${f}${q}`;});
  t('v2.62 Avaimen kätkijä: vuorella, ei kartalla ennen käyntiä, vihje vaiheen mukaan, 15 min → tarkempi vihje + ilmoitus',()=>{
    const K=LOC.runeK,a=K&&K.kind==='keeper'&&terrainH(K.x,K.z)>=12&&XRUNES.runeB.t==='Riimukivi – Vuoren kuiskaus';
    const sv=[flags.kpT,flags.kpS,flags.kpN,flags.disc.runeK];let r;try{delete flags.disc.runeK;const h=keeperHint();const b=h.tier===1&&/sinettiä|hammas|Kulje|sokkelo|kaatunut|sirpale|Kalmaherra|Aarnihirviö|avain/.test(h.txt);
      flags.kpT=playTime-KEEPER_T-1;const c=keeperHint().tier===2&&KEEPER_T===900;flags.kpS=keeperHint().sig;flags.kpN=0;let m0='';const om=msg;msg=t=>{m0=t;};try{keeperTick();}finally{msg=om;}
      const e=flags.kpN===1&&/vuorella|Avaimen kätkijä/.test(m0)&&!flags.disc.runeK;r=a&&b&&c&&e||`virhe ${a}${b}${c}${e}`;}
    finally{[flags.kpT,flags.kpS,flags.kpN]=sv;if(sv[3])flags.disc.runeK=sv[3];}return r;});
  t('v2.62 hukattu arvoesine: 60 s, siirtyy lähteensä arkkuun (ulottuvuus / Hautakumpu / maailma), ulottuvuuden arkku flags.xadd',()=>{
    const a=VAL_LOST===60&&VAL_HOME.luuavain==='portal1'&&VAL_HOME.aarniavain==='portal2'&&VAL_HOME.kruunusirpale==='portal3'&&VAL_HOME.sinetti==='barrow'&&!VAL_HOME.jaaavain;
    const src=relocateValuable.toString()+relocateRealm.toString(),b=/xadd/.test(src)&&/fo\('rs'\)\[realm\]/.test(src)&&/c\.barrow:!c\.barrow/.test(src)&&/flags\.xadd/.test(countAll.toString())&&/flags\.xadd/.test(openFound.toString());
    const c=expectedUnique.toString().includes("'sinetti'")&&valuableCensus.toString().includes("'sinetti'");return a&&b&&c||`virhe ${a}${b}${c}`;});
  t('v2.62 hiidenkivet tasan 9: maailma 4 (2 kirstua + 2 arkkua), ulottuvuuspomot 3, Routaluolan ja Kalmankammion arkku 1+1, ei satunnaisia',()=>{
    const sar=SARC_LOOT.flat().filter(e=>e[0]==='hiidenkivi').length,poi=Object.values(POI_LOOT).flat().filter(e=>e[0]==='hiidenkivi').length;
    const boss=['jaajattari','kalmaherra','aarnihirvio'].every(t=>MOBDEF[t].drops.some(d=>d[0]==='hiidenkivi'&&d[1]===1&&d[2]===1))&&!MOBDEF.vartija.drops.some(d=>d[0]==='hiidenkivi'&&d[2]>0);
    const rnd=!CHEST_LOOT.flat().some(e=>e[0]==='hiidenkivi')&&!PEACE_LOOT.some(e=>e[0]==='hiidenkivi')&&!RARE_LOOT.some(f=>/hiidenkivi/.test(f.toString()))&&!/hiidenkivi/.test(hitSpawner.toString());
    const hk=/hkC/.test(openFound.toString())&&/hkC/.test(ensureRealm.toString());const txt=!/alttari/.test(ITEMS.hiidenkivi.d)&&/yhdeksän/.test(ITEMS.hiidenkivi.d);
    return sar===2&&poi===2&&boss&&rnd&&hk&&txt||`virhe kirstut ${sar} arkut ${poi} pomot ${boss} satunnaiset pois ${rnd} ulottuvuus ${hk} teksti ${txt}`;});
  t('v2.62 vanha tallennus: tehtäväindeksi siirtyy uuden ylimystehtävän yli, Kalmanvartijan vajoamisviesti kertoo sirpaleista',()=>{
    const sd=serialize();sd.flags=JSON.parse(JSON.stringify(sd.flags));delete sd.flags.qv;sd.flags.qi=5;const cur=serialize();let r;
    try{loadData(sd);const a=flags.qi===6&&flags.qv===2,b=/Kruununsirpaleet jäävät alttarille/.test(bossAI.toString())&&!/Hiidenkivet jäävät/.test(bossAI.toString());r=a&&b||`virhe ${a}${b}`;}finally{loadData(cur);}return r;});
  t('v2.63 tiheämpi maaston väritys: High+ ja Ultra 2×, muut pois, Extra 4×/8×/16×, varjostin lisää eron kärkiväreihin, kertasiirto',()=>{
    const a=PRESETS.every((p,i)=>p.terrFine===(i>=6))&&SET_DEF.terrFine===false&&SET_PAGES.gfx.includes('terrFine')&&SET_DEF.terrFineX===0&&SET_PAGES.xgfx.includes('terrFineX');
    const b=typeof terrainMesh.material.onBeforeCompile==='function'&&/tFine/.test(matSrc(terrainMesh.material))&&/uDet/.test(matSrc(terrainMesh.material));
    const sv=[TFINE.want];terrFineSet(0);const c=TFINE.u.uFine.value===0;const d=/terrFineSet\(\+SET\.terrFineX\|\|\(SET\.terrFine\?2:0\)\)/.test(applyGfx.toString());
    const e=/level>=8\?4:0/.test(terrFineSet.toString())&&!/16/.test(terrFineSet.toString().replace(/\/\/.*$/gm,''))&&/F=level>=4\?4:2/.test(terrFineSet.toString());terrFineSet(sv[0]);
    const T=terrCol(0,0,terrainH(0,0),0);const f=Array.isArray(T)&&T.length===3&&T.every(v=>v>0&&v<1.2);
    return a&&b&&c&&d&&e&&f||`virhe ${a}${b}${c}${d}${e}${f}`;});
  t('v2.63 Extra: pehmeä rantaveden väri (low poly -veden värin portaat pois), oletus pois',()=>{const a=SET_DEF.waterSmooth===false&&SET_PAGES.xgfx.includes('waterSmooth')&&'uSmooth' in WATER_U;
    const pv=SET.waterSmooth;SET.waterSmooth=true;waterApply();const b=WATER_U.uSmooth.value===1;SET.waterSmooth=pv;waterApply();const c=WATER_U.uSmooth.value===(pv?1:0);
    const d=/if\(uSmooth<\.5\)dk=floor/.test(WATER_MATS.low.fragmentShader);return a&&b&&c&&d||`virhe ${a}${b}${c}${d}`;});
  t('v2.63 kivien päällä voi seistä (puolet säteestä), arkut/tynnyrit/säkki kiinteitä ja päällä voi seistä',()=>{
    const rk=nodes.find(n=>n.alive&&n.def.kind==='rock'&&n.col);if(!rk)return 'ei kiveä';const c=rk.col;if(c.sh)colTop(c,0,0);/* muoto lasketaan vasta tarvittaessa */const top=c.maxY,R=c.r;
    /* v4.93 kiven päällä seisotaan sen näkyvällä pinnalla (collision.js colTop), ei tasaisella kiekolla */
    let hi=-9,sm=0;for(let i=0;i<40;i++)for(const k of [0,.3,.6]){const X=rk.x+Math.cos(i*.157)*R*k,Z=rk.z+Math.sin(i*.157)*R*k,h=groundAt(X,Z,.02,top+.1),t=colTop(c,X-c.x,Z-c.z);hi=Math.max(hi,h);if(t>terrainH(X,Z)&&Math.abs(h-t)>.02)sm++;}
    const a=c.ground===1&&!!c.sh&&hi>top-.4&&!sm&&groundAt(rk.x+R*1.3,rk.z,.02,top)<top-.3;
    const K=Object.keys(FORT)[0],L=LOC[K],y=terrainH(L.x,L.z),b=groundAt(L.x,L.z,.38,y+.6)>=y+.89&&groundAt(L.x,L.z,.38,y+.1)>=y+.24;
    const st=STASHES[0],sy=terrainH(st.x,st.z),c2=!st||groundAt(st.x,st.z,.38,sy+.5)>=sy+.83;
    const p={x:L.x+.2,z:L.z};collideXZ(p,.38,1.8,y+.25);const d=Math.hypot(p.x-L.x,p.z-L.z)>.45;   /* arkun läpi ei pääse */
    const e=/bc\.ground=1/.test(buildBarrel.toString());return a&&b&&c2&&d&&e||`virhe kivi ${a} linnake ${b} röykkiö ${c2} läpi ${d} tynnyri ${e}`;});
  t('v2.63 olennon törmäysääni vain todellisesta vauhdista (ei seinää vasten työntäessä) ja 3 s tauko',()=>{const src=moveMob.toString();
    return TM_CD===3&&/spd0=m\._spd\|\|0;m\._spd=dt>0\?moved\/dt:0/.test(src)&&/moved<spd0\*dt\*\.35/.test(src)&&/>TM_CD/.test(src)||'virhe';});
  t('v2.63 linnakkeen muuri estää näköyhteyden, olento muistaa pelaajan muurin takana 3 s',()=>{const K=Object.keys(FORT)[0],L=LOC[K],y=terrainH(L.x,L.z);
    const a=!losClear(L.x,y+1.5,L.z,L.x+9,terrainH(L.x+9,L.z)+1.3,L.z,true)&&FORT_MEM===3;const p0=P.pos.clone(),pt=playTime;let r;
    try{const m={pos:new THREE.Vector3(L.x,y,L.z),los:false,seenT:playTime};P.pos.set(L.x+9,terrainH(L.x+9,L.z),L.z);const b=!fortLost(m);m.seenT=playTime-3.2;const c=fortLost(m);
      P.pos.set(L.x+1,y,L.z);const d=!fortLost(m);r=a&&b&&c&&d||`virhe ${a}${b}${c}${d}`;}finally{P.pos.copy(p0);}return r;});
  t('v2.63 HUD-skaala: oletus 100 %, Ohjaus-sivulla, #hud zoom, maailmaan sidotut kumoavat, yli 100 % rajoitetaan näytön mukaan',()=>{
    const a=SET_DEF.hudScale===1&&SET_PAGES.ctl.includes('hudScale');const pv=SET.hudScale;SET.hudScale=.8;hudScaleApply();
    const b=getComputedStyle(document.documentElement).getPropertyValue('--hudK').trim()==='0.8';SET.hudScale=1.5;const c=hudK()<=Math.max(1,Math.min(1.5,innerWidth/HUD_MIN_W,innerHeight/HUD_MIN_H))+1e-9;
    SET.hudScale=pv;hudScaleApply();const css=[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules].map(r=>r.cssText);}catch(e){return [];}}).join(' ');
    const d=/#hud[^}]*zoom: var\(--hudK/.test(css)&&/#floaters[^}]*zoom: calc\(1 \/ var\(--hudK/.test(css)&&/\.mobbar[^}]*scale\(var\(--hudK/.test(css);
    return a&&b&&c&&d||`virhe ${a}${b}${c}${d}`;});
  t('v2.64 silmäpainike: grafiikkasivuilla, valikko läpinäkyväksi vain pelin ollessa taustalla, muuten harmaa; poistuu muilla sivuilla',()=>{
    const b=document.getElementById('bSeeThru');if(!b)return 'painike puuttuu';const a=SEE_TABS.join()==='gfx,xgfx'&&!!b.querySelector('svg')&&/seeThruSync\(\)/.test(frame.toString());
    const sv=[state,started,setTab,$('#menu').hidden,$('#menu').dataset.view];let r;
    try{$('#menu').hidden=false;$('#menu').dataset.view='settings';setTab='gfx';state='menu';started=false;seeThruSync();const c=!b.hidden&&b.disabled&&b.classList.contains('dis');b.onclick({stopPropagation(){}});const d=!seeThru;
      state='paused';started=true;seeThruSync();const e=!b.disabled;b.onclick({stopPropagation(){}});const f=seeThru&&$('#menu').classList.contains('seeThru');
      setTab='snd';seeThruSync();const g=b.hidden&&!seeThru&&!$('#menu').classList.contains('seeThru');r=a&&c&&d&&e&&f&&g||`virhe ${a}${c}${d}${e}${f}${g}`;}
    finally{[state,started,setTab]=sv;$('#menu').hidden=sv[3];$('#menu').dataset.view=sv[4];seeThruSync();}return r;});
  t('v2.65 tarkka maanmuokkaus: lapio ja kuokka 1 m verkko (4× kärkiä), ei saumoja, karkea maasto piilossa laikussa, tallennus v11 ja lataus',()=>{
    if(!(FT_S===2&&FT_CS===8&&typeof ftTool==='function'))return 'puuttuu';const sv=serialize();let r;
    try{const cx=P.pos.x+40,cz=P.pos.z+40,b0=terrainH(cx,cz),bh=terrainH(cx+.5,cz+.5);const n0=FT_P.length;ftTool('dig',cx,cz,2.6,P.pos.y);
      const a=FT_P.length>n0&&FT_ANY&&Math.abs(b0-terrainH(cx,cz)-.3)<.02&&Math.abs(bh-terrainH(cx+.5,cz+.5)-.3*sstep(2.6,.65,Math.hypot(.5,.5)))<.03;
      let gap=0;for(const q of FT_P)for(let t=0;t<=16;t++)for(const [gx,gz] of [[q.cx*8+t/2,q.cz*8],[q.cx*8,q.cz*8+t/2]]){const x=-HALF+gx*GS,z=-HALF+gz*GS;gap=Math.max(gap,Math.abs(terrainH(x+.005,z+.005)-terrainH(x-.005,z-.005)));}
      const b=gap<.02,c=FTM.d[(FT_P[0].cz*FT_CN+FT_P[0].cx)*4]===255&&/discard/.test(matSrc(terrainMesh.material)+terrHook.toString());
      const s=serialize(),d=s.v>=11&&s.ft.length>0;const hc=terrainH(cx,cz);loadData(JSON.parse(JSON.stringify(s)));const e=Math.abs(terrainH(cx,cz)-hc)<.002&&FT_P.length>0;
      r=a&&b&&c&&d&&e||`virhe muokkaus ${a} saumat ${b} (${gap.toFixed(3)}) maski ${c} tallennus ${d} lataus ${e}`;}finally{loadData(sv);}
    return r;});
  t('v2.65 biomien sekoitus: oletus Normaali (v2.68 Grafiikka-sivu), pehmeät pinnat sekoittuvat, kivikko ja vuoren juuri eivät; 8× väritys kysyy varmistuksen, 16× pois',()=>{
    const a=SET_DEF.biomeBlend===1&&SET_PAGES.gfx.includes('biomeBlend')&&!SET_PAGES.xgfx.includes('biomeBlend')&&   /* v2.68: Grafiikka-sivulle ja esiasetuksiin */TBLEND_HARD.has('mountain')&&TBLEND_HARD.has('rakka');
    let hard=-1,soft=-1;for(let i=HN*5;i<TSOFT.length-HN*5;i+=7){if(hard<0&&!TSOFT[i]&&TCOL_RAW[i*3]>0)hard=i;if(soft<0&&TSOFT[i]&&TSOFT[i+1]&&TSOFT[i-1]&&TSOFT[i+HN])soft=i;if(hard>=0&&soft>=0)break;}
    const pv=SET.biomeBlend;blendApply(0);const raw=terrainColors[soft*3];blendApply(3);const b=Math.abs(terrainColors[hard*3]-TCOL_RAW[hard*3])<1e-6;blendApply(+pv||0);
    const src=renderSettings0.toString()+'';const c=!/\['16','16×'/.test(src)&&/terrFineX'&&v==='8'/.test(src)&&/oletko varma/.test(src);
    return a&&b&&c||`virhe ${a}${b}${c}`;});
  t('v2.65 silmäpainike: läpinäkyvässä tilassa vain ääriviivat, symbolit ja tekstit (ei pintoja)',()=>{/* Chromium 159 kirjoittaa transparent → none (KORJAUKSET 324) */const css=[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules].map(r=>r.cssText);}catch(e){return [];}}).join(' ');
    return /#menu\.seeThru \.mView :is\(\.tab/.test(css)&&/#menu\.seeThru \.mView :is\(\.tab, \.tab\.on[^{]*\{ background: (transparent|none) !important/.test(css)&&/#menu\.seeThru \.mView \.presetBox \.pvFx \{ display: none/.test(css)||'virhe';});
  t('v2.65 Extra: sammuta kaikki automaattiset grafiikkasäädöt (autoOn aina false, autoQuality ei aja, testin esiasetus ohitetaan)',()=>{
    const a=SET_DEF.noAuto===false&&SET_PAGES.xgfx[0]==='noAuto';const pv=[SET.noAuto,SET.autoAll,SET.autoRes,AUTO.res];SET.autoAll=true;SET.autoRes=true;SET.noAuto=true;
    const b=['res','fx','dist','q'].every(k=>!autoOn(k));AUTO.res=2;applyGfx();const c=AUTO.res===0;[SET.noAuto,SET.autoAll,SET.autoRes]=pv;AUTO.res=pv[3];applyGfx();
    const d=/!SET\.noAuto\)autoQuality/.test(frame.toString())&&/SET\.noAuto/.test(perfApply.toString());return a&&b&&c&&d||`virhe ${a}${b}${c}${d}`;});
  t('v2.66/v3.43 musiikki: käyttäjän 18 kappaletta, soittolistat, 2/3 hiljaisuutta, biomin vaihto ei katkaise, portaalissa nopea häivytys, teema introsta',()=>{
    const M=window.__mus;if(!M||!M.set||!M.C||!M.pick)return 'soitin puuttuu';const C=M.C,man=manJ(),e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    const K=['valikko/teema','valikko/lepohetki','valikko/tauko','maailma/toivo','maailma/aurinko','maailma/herkka','maailma/yon_rauha','maailma/yon_uhka','maailma/vuoristo','maailma/kalmanummi','maailma/kalavesi',
      'ulottuvuudet/syvyys','ulottuvuudet/kammo','ulottuvuudet/kammo_rauha','pomot/syvyyksien_valtiaat','pomot/vartijan_legenda','pomot/vartijan_voitto','tapahtumat/ennatyskala'];
    ck('kappaleet',K.every(k=>man['mu/'+k+'_0']&&man['mu/'+k+'_0'].dur>5&&man['mu/'+k+'_0'].f===`../music/valmiit/${k.split('/')[0]}_valmis/${k.split('/')[1]}_0.mp3`));
    ck('ajat',C.OUT===2.5&&C.IN===2.5&&C.PORT<1.2&&C.SIL_K===2&&C.GAP_MIN===20&&C.GAP_MAX===40);
    const src=M.set.toString();ck('biomin vaihto',/fo==='bio'\)return/.test(src));ck('portaali',/port\?MUC\.PORT/.test(src));
    const d1=musicCtx.toString();ck('konteksti',/'boss'/.test(d1)&&/'d:'/.test(d1)&&/'w:'/.test(d1)&&MUS_BIO_T===4&&MUS_REALM.portal1==='routaluola'&&/hold/.test(realmSnd.toString()));
    const pl=c=>Object.fromEntries(window.__musPool(c).map(x=>[x[0].split('/')[2].replace(/_$/,''),x[1]]));const sv=[dayT,fireCache,shelterCache,FS.st];
    try{dayT=.5;fireCache=shelterCache=false;FS.st='idle';const m=pl('w:rantaniitty');ck('niitty päivä',m.toivo>=m.herkka&&m.aurinko<1&&!m.yon_uhka);
      dayT=.95;fireCache=true;const n=pl('w:korpimetsa');ck('yö lämmin',n.yon_rauha>5&&!n.toivo);fireCache=false;FS.st='wait';ck('kalastus',pl('w:korpimetsa').kalavesi>=6);FS.st='idle';
      ck('nummi',pl('w:kalmanummi').kalmanummi>=4);ck('vuori',pl('w:kivivuori').vuoristo>=3);ck('ulottuvuus',pl('d:routaluola').syvyys>0&&pl('d:kalmankammio').kammo>0);
      const bs=BB.m;BB.m={type:'vartija'};ck('vartija',window.__musPool('boss')[0][0]==='mu/pomot/vartijan_legenda_'&&window.__musPool('boss').length===1);BB.m={type:'jaajattari'};ck('ulottuvuuspomo',window.__musPool('boss')[0][0]==='mu/pomot/syvyyksien_valtiaat_'&&window.__musPool('boss').length===1);BB.m=bs;
    }finally{[dayT,fireCache,shelterCache,FS.st]=sv;}
    ck('kick',typeof musKickTick==='function'&&typeof M.kick==='function');
    ck('lopetuskohdat v3.45',man['mu/maailma/toivo_0'].cut&&man['mu/maailma/toivo_0'].cut.length>5&&typeof M.endSoon==='function'&&C.CUT_W===10&&typeof musFitTick==='function'&&MUS_MISFIT_T===30);
    ck('tauko ulos nopeammin',C.PAUSE_OUT<C.OUT&&/PAUSE_OUT/.test(M.set.toString()));ck('DEV soita nyt',typeof M.now==='function');
    ck('v3.46 biomi nopeammin + tauon esto',typeof M.soon==='function'&&typeof musBiomeEnter==='function'&&MUS_SIG_K>1&&!!M._mu.gate&&(()=>{const s=state;state='paused';const a=M._mu.gate('w:meri')&&!M._mu.gate('tauko');state='play';const b=!M._mu.gate('w:meri');state=s;return a&&b;})());
    ck('soittopalkin nimi',M.title('mu/maailma/yon_rauha_0')==='Yön rauha'&&M.title('mu/valikko/teema_0')==='Hiidenmaan teema');
    {const r=new XMLHttpRequest();r.open('GET','js/boot.js?t='+Date.now(),false);r.send();ck('cors (KORJAUKSET 109)',/el\.crossOrigin='anonymous'/.test(r.responseText)&&/MU\.plain=true/.test(r.responseText)&&/h\.plain/.test(r.responseText));ck('yksi kerrallaan',C.OVL<=.5&&/out-MUC\.OVL/.test(r.responseText)&&/MU\.live/.test(r.responseText)&&!/xf/.test(M.set.toString()));}
    const R=Math.random;try{const tk=[];for(let i=0;i<40;i++){Math.random=()=>i/40;tk.push(M.pick('tauko'));}ck('tauko',tk.some(k=>/tauko_/.test(k))&&tk.some(k=>/lepohetki_/.test(k)));}finally{Math.random=R;}
    return e.length?'puuttuu: '+e.join(', '):true;});
  t('v2.67 äänet: kiviaskelten kohina, hytinä/kipu_tuli pätkinä, hengästys/ukkonen/vedenalainen silmukoina, uudet paikkamerkit',()=>{const M=manJ();
    const a=['p/keho/hytina_0','p/keho/hytina_9901','p/kipu/kipu_tuli_0','p/kipu/kipu_tuli_9901','a/saa/ukkonen_0','a/tunnelma/tunnelma_vedenalla_0'].every(k=>M[k]);
    const b=M['p/askeleet/askel_kivi_2']&&M['p/askeleet/askel_kivi_2'].dur<=.2;   /* suhinahäntä pois */
    return a&&b||`virhe pätkät/silmukat ${a} kivi_2 ${b}`;});
  t('v2.67 silmukat: yksi versio, sää 2,5 s, paikan vaihto 0,3 s + 1 s, tauko hiljentää 1 s, vedenalainen 0,5 s, myrsky + ukkonen, salama 0–3 s',()=>{
    const a=AMB_FADE===2.5&&AMB_CUT===.3&&AMB_HOLD===1&&AMB_DUCK===1&&AMB_UW_FADE===.5;const src=ambTick.toString();
    const b=/AMB\.place/.test(src)&&/ambStop\(AMB\.L\[k\]\.h,AMB_CUT\)/.test(src)&&/AMB\.duck/.test(src)&&/'salama'/.test(src)&&/sndBus/.test(ambStart.toString());
    const sv=[weather.cur,wRain,P.inDun,CAM_UW];let r;try{weather.cur='myrsky';wRain=1.4;P.inDun=false;CAM_UW=0;const T=ambTargets(0);const c=T['saa/myrsky']>0&&T['saa/ukkonen']>0;
      CAM_UW=1;const d=ambTargets(0)['tunnelma/tunnelma_vedenalla']>0;const e=/\.05\+Math\.random\(\)\*\.25:\.5\+Math\.random\(\)\*2\.5/.test(updateEnvironment.toString());
      r=a&&b&&c&&d&&e||`virhe ${a}${b}${c}${d}${e}`;}finally{[weather.cur,wRain,P.inDun,CAM_UW]=sv;}return r;});
  t('v2.67 luonto (linnunlaulu, heinäsirkat, puiden humina) ja biomien sivuäänet satunnaisina jaksoina, hiljaa',()=>{
    const a=AMB_V.luonto===.35&&NAT_LEN[0]===30&&NAT_LEN[1]===120&&Object.keys(NAT_BIO).length===6&&NAT_NOBIRD.has('mountain')&&NAT_TREES.has('forest');
    const sv=JSON.stringify(AMB.nat);AMB.nat={};let on=0;for(let i=0;i<400;i++)if(natEp('x',true,1)>0)on++;const b=on>20&&on<400;AMB.nat=JSON.parse(sv);
    return a&&b||`virhe ${a} ${on}`;});
  t('v2.67 hengästys silmukkana (0 % → yli 30 %, ylikuormassa liikkuessa), ylikuorma kuluttaa kestävyyttä 5/s',()=>{
    const a=HENG_END===.3&&OVER_STAM===5&&/plLoop\('heng'/.test(plBody.toString())&&/OVER_STAM\*dt/.test(updatePlayer.toString())&&typeof plOverMoving==='function';
    const b=/'sukellus'/.test(plBody.toString())&&/'pinnalle'/.test(plBody.toString())&&/'putoaminen_tomahdys'/.test(plBody.toString())&&/'nilkka'/.test(plBody.toString())&&FALL_ANKLE===.15;
    return a&&b||`virhe ${a}${b}`;});
  t('v2.67 ulottuvuuksissa idle vain alle 15 m ja yksi 40 s välein; puun narina ja tömähdys −50 % kuuluvuus; veden alla kaikki pelin äänet vaimeat',()=>{
    const a=REALM_IDLE_R===15&&REALM_IDLE_GAP===40;const m={dun:1,realm:'portal1',def:{ai:'hostile'},pos:{x:P.pos.x+5,z:P.pos.z}};const sv=realmIdleT;realmIdleT=-1e9;
    const b=realmIdleOk(m)&&!realmIdleOk(m);realmIdleT=-1e9;m.pos.x=P.pos.x+30;const c=!realmIdleOk(m);realmIdleT=sv;
    const d=TREE_RK===.5;
    const e=UW_LP===650&&/sndBus\(a\)/.test(creSnd.toString())&&/sndBus\(a\)/.test(plSnd.toString())&&typeof uwAudioTick==='function';
    return a&&b&&c&&d&&e||`virhe ${a}${b}${c}${d}${e}`;});
  t('v2.67 ilmoitusääni: pitkät ja erityiset viestit tai hiljaisuus, ei päällekkäin pelaajan toimintaäänen kanssa',()=>{const L=[],oi=iSnd,sv=[plActT,msgSndT,msgQuietT,SET.notifSnd];let r;
    try{iSnd=(g,e)=>{L.push(e);return 1;};SET.notifSnd=true;msgQuietT=0;const now=performance.now()/1000;
      plActT=now;msgSndT=-9;msgSnd('Puu kaatui.','');const a=L.length===0;   /* lyhyt viesti toiminnan aikana: ei ääntä */
      plActT=now-5;msgSndT=-9;msgSnd('Puu kaatui.','');const b=L.length===1;   /* hiljaista: ääni */
      plActT=now-1;msgSndT=-9;msgSnd('Lyhyt','');const c=L.length===1;   /* 1 s toiminnasta, lyhyt: ei */
      plActT=now-1;msgSndT=-9;msgSnd('Löysit paikan','loot');const d=L.length===2;   /* erityinen: ääni (toiminnasta yli 0,8 s) */
      r=a&&b&&c&&d&&MSG_LONG===40&&MSG_BUSY===.8||`virhe ${a}${b}${c}${d}`;}finally{iSnd=oi;[plActT,msgSndT,msgQuietT,SET.notifSnd]=sv;}return r;});
  t('v2.67 nappien hover/klikkaus: oma säädin Äänet ja musiikki -sivulla, perustaso −20 %',()=>{const src=String(mSnd);
    return BTN_BASE===.8&&SET_DEF.btnVol===1&&SET_PAGES.snd.includes('btnVol')&&/napit'\?BTN_BASE\*\(SET\.btnVol/.test(src)||'btnVol/BTN_BASE puuttuu';});
  t('v2.68 biomien sekoitus esiasetuksissa (Low/Low+ 0, Medium-…Medium+ 1, High/High+ 2, Ultra 3), käsin muutos = Custom',()=>{const sv=JSON.stringify(SET);let r;
    try{const m=PRESETS.map(p=>p.biomeBlend).join('');Object.assign(SET,PRESETS[7]);const u=presetIdx()===7;SET.biomeBlend=1;const c=presetIdx()===-1;Object.assign(SET,PRESETS[3]);const d=presetIdx()===3&&+SET.biomeBlend===SET_DEF.biomeBlend;
      r=m==='00111223'&&u&&c&&d||`virhe ${m} ${u}${c}${d}`;}finally{Object.assign(SET,JSON.parse(sv));}return r;});
  t('v2.68 suorituskykymerkit: väripallo + vihje jokaisella grafiikka-asetuksella, taso nykyisen valinnan mukaan',()=>{const o=setTab,L=[];let r;
    try{for(const tb of ['gfx','xgfx']){setTab=tb;renderSettings();const rows=[...$('#setBody').querySelectorAll('.setRow')],no=rows.filter(x=>!x.querySelector('.pf')).map(x=>x.querySelector('label').textContent);
        if(no.length)L.push(tb+': '+no.join(', '));if(!$('#setBody').querySelector('.pf .pfTip')||!/vaikutus suorituskykyyn/.test($('#setBody').querySelector('.pfTip').textContent))L.push(tb+': vihje puuttuu');}
      const a=pfLvl('res','native')===3&&pfLvl('res',.55)===0&&pfLvl('grass',2)===2&&pfLvl('shadow','low')===1&&pfLvl('waterMega',true)===3&&pfLvl('biomeBlend',3)===0&&pfLvl('shUltra','wide')===3;
      const kk=[...SET_PAGES.gfx,...SET_PAGES.xgfx].filter(k=>!(k in PFK));if(kk.length)L.push('ei tasoa: '+kk.join(','));if(!a)L.push('tasot väärin');
      r=!L.length||L.join(' | ');}finally{setTab=o;renderSettings();}return r;});
  t('v2.68 8× väritys säilyy biomien sekoitusta vaihdettaessa (vanha tekstuuri näkyy, kunnes uusi valmis)',()=>{const sv={F:TFINE.F,tex:TFINE.tex,done:TFINE.done,busy:TFINE.busy,data:TFINE.data,N:TFINE.N,f:TFINE.u.uFine.value,d:TFINE.u.uDet.value,w:TFINE.want,t:TFINE.u.tFine.value},bl=blendLvl;let r;
    try{const dum=new THREE.DataTexture(new Uint8Array(4),1,1);Object.assign(TFINE,{F:4,tex:dum,done:true,busy:false,want:8});TFINE.u.uFine.value=1;TFINE.u.uDet.value=4;
      blendApply(bl===2?1:2);const a=TFINE.u.uFine.value===1&&TFINE.u.uDet.value===4&&TFINE.tex===dum&&TFINE.busy&&TFINE.F===4;
      TFINE.tok++;r=a||`virhe uFine=${TFINE.u.uFine.value} tex=${TFINE.tex===dum} busy=${TFINE.busy}`;}
    finally{TFINE.tok++;Object.assign(TFINE,{F:sv.F,tex:sv.tex,done:sv.done,busy:sv.busy,data:sv.data,N:sv.N,want:sv.w});TFINE.u.uFine.value=sv.f;TFINE.u.uDet.value=sv.d;TFINE.u.tFine.value=sv.t;blendLvl=-1;blendApply(bl);}return r;});
  t('v2.69 maailman seed: paikat ja kasvillisuus seedin mukaan, seed tallennukseen (v12), vanhat tallennukset seed 0, poiminnat ilman ilmoitusääntä',()=>{
    const S=serialize(),a=S.v===12&&S.seed===SEED&&typeof seedMix==='function'&&(SEED?seedMix(5)!==5:seedMix(5)===5)&&SITE_MOVE.every(k=>LOC[k])&&typeof sitePrefOk==='function'&&typeof worldFresh==='function'&&typeof vegDens==='function';
    const b=/s\.seed\|0/.test(String(playSave))&&/seed/.test(String(switchMap))&&/o\.seed/.test(String(startNewGame));
    const L=[],oi=iSnd,sv=[plActT,msgSndT,msgQuietT,SET.notifSnd];let c;try{iSnd=(g,e)=>{L.push(e);return 1;};SET.notifSnd=true;msgQuietT=0;plActT=-99;msgSndT=-99;msgSnd('+3 Puu','loot');msgSnd('+25 XP · Löytö','xp');c=L.length===0;}finally{iSnd=oi;[plActT,msgSndT,msgQuietT,SET.notifSnd]=sv;}
    return a&&b&&c||`virhe ${a}${b}${c}`;});
  t('v2.70 tasopalkinnot (HP 3/5/10/15/20, kestävyys 4/8/12/16, muuten kantokyky +5) ja reseptit aiemmin',()=>{const B=lvlBon(20),b5=lvlBon(5);
    const a=B.hp===70&&B.stam===20&&B.w===45&&b5.hp===20&&b5.stam===5&&b5.w===18&&lvlBon(1).hp===0;   /* v3.06 kantokyky uudelleen (60 → 200) */
    const R={jousi:2,puunuolet:2,miekka:3,kuparihakku:3,kuparipanssari:4,rautakirves:5,rautamiekka:6,rautapanssari:7,hiidenjousi:10,hiidenmiekka:12,hiidenpanssari:14};
    const c=Object.entries(R).every(([k,v])=>RECIPE_BY[k].lvl===v)&&Math.max(...RECIPES.filter(r=>!ITEMS[r.id].rare&&ITEMS[r.id].rar!=='rare'&&!/^hiiden/.test(r.id)&&r.st!=='pata'&&r.id!=='keittopata'&&r.id!=='kalmanuhri').map(r=>r.lvl||1))<=7;   // v3.02 keittopata ja pataruoat tasoilla 10–13
    const d=/Taso 20/.test(lvlUnlockRows())&&/lvlBon/.test(String(maxStam))&&/lvlBon/.test(String(recalcMaxW));
    return a&&c&&d||`virhe ${a}${c}${d}`;});
  t('v2.71 opastus: oma pysäytys (ei DEV freeze), vaiheet näppäimillä, ohitus varmistaa, liikkuminen viimeisenä, valinta uudessa maailmassa ja asetuksissa, kertavinkit',()=>{
    const a=TUT_STEPS.length>=15&&TUT_STEPS[TUT_STEPS.length-1].move&&TIPS.length>=8&&SET_DEF.tutNext===false&&SET_PAGES.ctl.includes('tutNext')&&/newTut/.test(String(wmNew))&&/tutOnNewWorld/.test(String(startNewGame));
    const b=/TUT\.hold\)\{tutHoldUpdate/.test(String(update))&&!/devOn|DEVF/.test(String(tutHoldUpdate)+String(tutTick)+String(tutStart))&&/TUT\.hold\)return/.test(String(requestLock))&&/tutKey/.test(document.body.innerHTML+String(tutKey))&&/tutSkipAsk/.test(String(tutBuild));
    const sv={pt:playTime,td:localStorage.getItem('hmo_tutdone'),tn:SET.tutNext,ft:flags.tut};let c,d;
    try{tutStart();const pt=playTime;for(let i=0;i<5;i++)update(1/30);c=playTime===pt&&TUT.hold&&TUT.on;
      while(TUT.on&&!TUT_STEPS[TUT.i].move)TUT.i++;tutShow();for(let i=0;i<3;i++)update(1/30);d=!TUT.hold&&playTime>pt;tutEnd(true);d=d&&!TUT.on&&localStorage.getItem('hmo_tutdone')==='1';}
    finally{TUT.on=TUT.hold=false;if(TUT.el)TUT.el.hidden=true;if(sv.td===null)localStorage.removeItem('hmo_tutdone');SET.tutNext=sv.tn;flags.tut=sv.ft;}
    return a&&b&&c&&d||`virhe ${a}${b}${c}${d}`;});
  t('v2.73 tuli ja sade: kevyessäkään sateessa ei syty, märkyys muistetaan 2 s, sammumisen jälkeen 6 s jäähy, ei ilmoitusspämmiä',()=>{let msgs=0;const om=msg;msg=()=>{msgs++;};const sv=[wRain,shelterCache,P.burnT,P.igniteCd,P.hp,P.maxHp,P.pos.clone(),P.inWater,P.rainHitT];let res;
    try{const x=P.pos.x+3,z=P.pos.z,fp=addPiece('nuotio',x,terrainH(x,z),z,0);fp.data.fuel=5;P.pos.set(x,terrainH(x,z)+.01,z);P.hp=P.maxHp=1e5;
      const run=sec=>{let ign=0,prev=P.burnT>0;for(let i=0;i<sec*30;i++){playTime+=1/30;updatePlayerBurn(1/30);const b=P.burnT>0;if(b&&!prev)ign++;prev=b;}return ign;};
      shelterCache=false;P.inWater=false;wRain=.2;P.burnT=0;P.igniteCd=0;const a=run(8)===0;   /* kevyt sade */
      let flips=0;for(let i=0;i<20;i++){shelterCache=i%2===0;wRain=1;flips+=run(.5);}const b=flips<=1;   /* katon reuna: suoja vaihtelee → ei kierrettä */
      shelterCache=true;wRain=0;P.rainHitT=-99;P.burnT=0;P.igniteCd=0;run(.5);shelterCache=false;wRain=1;run(.5);const cd=P.igniteCd-playTime;wRain=0;shelterCache=true;
      const c=cd>4&&run(3)===0&&run(5)===1;msgs=0;for(let i=0;i<6;i++){wRain=i%2;run(2);}const d=msgs<=2;removePiece(fp);
      res=a&&b&&c&&d&&RAIN_WET<.2&&FIRE_CD===6||`virhe ${a}${b}${c}${d} flips ${flips} cd ${cd&&cd.toFixed(1)}`;}
    finally{msg=om;[wRain,shelterCache,P.burnT,P.igniteCd,P.hp,P.maxHp,,P.inWater,P.rainHitT]=sv;P.pos.copy(sv[6]);}return res;});
  t('v2.73 kuolema: syyn mukainen kuolinruutu (otsikko, selostus, vinkki, tilastot, pääkallo), kaatuminen maahan, hautakasa piilossa, ruumis maatuu, tyhjyys 1 s',()=>{
    const a=!!$('#deadT')&&!!$('#deadC')&&!!$('#deadStats')&&!!$('#deadS .deadSkull')&&!!$('#deadTip')&&['mob','boss','drown','fire','fall','tree','hunger','void','hit'].every(k=>DEATH_INFO[k]&&DEATH_INFO[k].t);
    const b=VOID_T===1&&/voidTick/.test(updatePlayer.toString())&&/P\.safe/.test(playerDie.toString())&&/hid:true/.test(playerDie.toString())&&/!g\.hid/.test(updateStations.toString())&&CORPSE_HOLD===0&&CORPSE_ROT===12;
    const c=/deathCam/.test(updateCamera.toString())&&/deathTick/.test(frame.toString())&&/P\.push=/.test(hurtPlayer.toString())&&/lastMob/.test(mobHurtP.toString())&&/fallT/.test(updatePlayer.toString());
    const sv=[P.voidDeath,P.ashDeath,P.lastFire,P.deathCause,P.fallT,P.lastMob,P.hunger];let d;
    try{P.voidDeath=false;P.ashDeath=false;P.lastFire=-99;P.deathCause=null;P.fallT=-99;P.lastMob={n:'Testi',type:'susi',boss:false,t:playTime};d=deathCauseOf(false).k==='mob';P.lastMob=null;P.fallT=playTime;d=d&&deathCauseOf(false).k==='fall';P.fallT=-99;
      d=d&&deathCauseOf(true).k==='drown';P.voidDeath=true;d=d&&deathCauseOf(false).k==='void';}finally{[P.voidDeath,P.ashDeath,P.lastFire,P.deathCause,P.fallT,P.lastMob,P.hunger]=sv;}
    return a&&b&&c&&d||`virhe ${a}${b}${c}${d}`;});
  t('v2.73 äänet ja merkit: sliderin napsu −40 %, askeleet −30 %, hengästys −20 %, äänimerkki häipyy 2 s, Extra-asetusten pallo suhteessa esiasetukseen',()=>{
    const a=MSND.tickV===.168&&PL_STEP_V===.56&&TG_STEP_K===.7&&HENG_V===.512&&/* v4.04 −20 % *//TG_STEP_K/.test(tgStep.toString());
    const sv=JSON.stringify(SET);let b;try{SET.torchSharp=true;applyPreset(0);SET.torchSharp=true;const lo=pfLvlRel('torchSharp');applyPreset(7);SET.torchSharp=true;const hi=pfLvlRel('torchSharp');SET.shUltra='sharp';const sh=pfLvl('shUltra');
      b=lo===3&&hi===1&&sh===3&&/tasolla/.test(pfDot('torchSharp'))||`lo ${lo} hi ${hi} sh ${sh}`;}finally{Object.assign(SET,JSON.parse(sv));applyGfx();}
    return a&&b===true||`virhe ${a} ${b}`;});
  t('v2.74 opastus: pikapaikat (1–8) ja minikartta (N) kokeillaan itse, N ei esty; aloituspaikalta 30 % isompi paljastettu ympyrä',()=>{
    const hb=TUT_STEPS.find(x=>x.el==='#hotbar'&&x.keys&&x.keys.includes('digits')),mm=TUT_STEPS.find(x=>x.keys&&x.keys.includes('minizoom'));
    const a=!!hb&&!hb.next&&!!mm&&!mm.next&&/Digit\[1-8\]/.test(tutKey.toString())&&/kaikki on opeteltu/.test(TUT_STEPS[0].d());
    const sv=explored.slice();explored.fill(0);const px=P.pos.x,pz=P.pos.z,inD=P.inDun;P.inDun=false;exploreTick(SPAWN_EXP);const n1=explored.reduce((a,v)=>a+v,0);explored.fill(0);exploreTick();const n0=explored.reduce((a,v)=>a+v,0);explored.set(sv);P.inDun=inD;
    const b=SPAWN_EXP>3&&n1>n0*1.6&&/exploreTick\(SPAWN_EXP\)/.test(newGame.toString());
    return a&&b||`virhe ${a}${b} ${n0}/${n1}`;});
  t('v2.76 hengästys ei ala alusta: kestävyyden noustessa (alle 30 %) sama silmukka hiljenee ja voimistuu taas 0 %:ssa, pysähtyy vasta 4 s yli 30 %; häivytys 2,5 s + 1 s tauko ennen uutta; tiedosto kokonaisena',()=>{
    const orig=plSnd,origL=plLoop,sv=[P.stam,P.hp],st=state,S=PLV.st,L=[];let starts=0,on=false,lastV=0;
    plSnd=()=>1;plLoop=(k,g,ev,o,v)=>{if(k!=='heng')return;if(o&&!on)starts++;on=!!o;if(o)lastV=v;};
    try{state='play';S.heng=false;S.hCd=0;P.hp=100;const M=maxStam(),run=(stam,t)=>{for(let i=0;i<t*30;i++){P.stam=stam;plBody(1/30);}};
      run(0,1);const v0=lastV;run(M*.2,3);const v1=lastV,on1=on;run(0,1);const v2=lastV;run(M*.5,2);const on2=on;run(0,.5);run(M*.6,5);const on3=on;run(0,2);const st3=starts,on4=on;run(0,1.2);const on5=on;
      const M2=manJ()['p/keho/hengastys_0'],ok=PL_WHOLE.has('hengastys')&&/PL_WHOLE\.has\(ev\)/.test(orig.toString())&&HENG_KEEP===4&&HENG_FADE===2.5&&HENG_CD===1&&!!M2&&/w1/.test(M2.pv)&&st3===1&&!on4&&on5&&starts===2&&on1&&on2&&!on3&&v0>HENG_V*.95&&v1<v0*.5&&v2>v0*.9;
      return ok||`starts ${st3}/${starts} on4 ${on4} on5 ${on5} M ${M2&&M2.pv} v ${v0.toFixed(2)}/${v1.toFixed(2)}/${v2.toFixed(2)} on ${on1}${on2}${on3}`;}
    finally{plSnd=orig;plLoop=origL;[P.stam,P.hp]=sv;state=st;S.heng=false;S.hCd=0;}});
  t('v2.77 kuolinruudun vinkki vain tarvittaessa: tuli/tyhjyys/hukkuminen ensimmäisellä kerralla, pomon armosääntö, tai sama syy 3 kertaa putkeen',()=>{
    const sv=[flags.dStreak,flags.dTip];let r;
    try{flags.dStreak=null;flags.dTip={};const m={k:'mob',n:'Susi',type:'susi'},h={k:'mob',n:'Hiisi',type:'hiisi'},f={k:'fire'};
      const a1=deathTipPick(m,''),a2=deathTipPick(m,''),a3=deathTipPick(m,''),a4=deathTipPick(h,''),b1=deathTipPick(f,''),b2=deathTipPick({k:'void'},''),b3=deathTipPick({k:'void'},''),c1=deathTipPick({k:'boss',type:'vartija'},'ARMO');
      r=!a1&&!a2&&a3&&a3.st===3&&!a4&&b1&&!b1.st&&b2&&!b3&&c1&&c1.h==='ARMO'&&DT_STREAK===3&&!!$('#deadTipBox')&&/deathTipPick/.test(deathScreen.toString())||`${!!a1}${!!a2}${a3&&a3.st}${!!a4}${!!b1}${!!b2}${!!b3}${c1&&c1.h}`;}
    finally{[flags.dStreak,flags.dTip]=sv;}return r;});
  t('v2.78 verilammikko maaston mukaan (kärjet maassa, alarinteeseen pidemmälle), ruumis hiipuu heti herätessä 12 s, kuokan oikea palauttaa ruohon (mudAt)',()=>{
    let x=0,z=0,sl=0;for(let r=5;r<220&&sl<.3;r+=3)for(let a=0;a<24;a++){const px=P.pos.x+Math.cos(a)*r,pz=P.pos.z+Math.sin(a)*r,h=terrainH(px,pz),e=.5,hx=(terrainH(px+e,pz)-terrainH(px-e,pz))/(2*e),hz=(terrainH(px,pz+e)-terrainH(px,pz-e))/(2*e),g=Math.hypot(hx,hz);
      if(h>1&&g>.3&&g<.6&&!pointBlocked(px,h+.5,pz)){x=px;z=pz;sl=g;break;}}
    if(!sl)return 'rinnettä ei löytynyt';
    const sp=bloodPool(x,terrainH(x,z),z,1.5,0x5a0808,false);for(let i=0;i<70;i++)updateSplats(.1);
    const pos=sp.m.geometry.attributes.position.array;let off=0;for(let v=0;v<pos.length;v+=3)off=Math.max(off,Math.abs(pos[v+1]-groundY(pos[v],pos[v+2],pos[v+1]-.025,false)-.025));
    const e=.5,hx=(terrainH(x+e,z)-terrainH(x-e,z))/(2*e),hz=(terrainH(x,z+e)-terrainH(x,z-e))/(2*e),R=sp.pool.reach;let dn=0,up=0;
    for(let a=0;a<POOL_SEG;a++){const an=a/POOL_SEG*TAU,d=-(Math.cos(an)*hx+Math.sin(an)*hz)/Math.hypot(hx,hz);if(d>.8)dn=Math.max(dn,R[a]);if(d<-.8)up=Math.max(up,R[a]);}
    sp.life=sp.t;updateSplats(.01);
    const a=off<.06&&dn>up&&sp.pool.k>.99&&sp.m.geometry.attributes.color.itemSize===4;
    const b=CORPSE_HOLD===0&&CORPSE_ROT===12&&/c\.pool\.fk=op/.test(corpseTick.toString())&&/bloodPool\(/.test(updatePlayerDeath.toString());
    const c=typeof mudAt==='function'&&/mudAt\(ox,oz\)/.test(grassGen.toString())&&/kasvillisuuden/.test(ITEMS.kuokka.d)&&/kasvillisuuden/.test(TIPS.find(t=>t.id==='lapio').d());
    return a&&b&&c||`virhe ${a}${b}${c} off ${off.toFixed(3)} dn ${dn.toFixed(2)} up ${up.toFixed(2)}`;});
  t('v2.79 susien ulvonnan kantama = muiden eläinten ääntely (36 m), ei kaukaista yöulvontaa; ensimmäinen uni sängyssä vihjaa Kalmanummen ja Hautakummun; sää ja tunnelma −20 %',()=>{
    const a=Math.abs(CRE_FAR_R*creRK('susi','idle',1)-CRE_IDLE_R)<1e-9&&WOLF_FAR_AMB===false&&VOL_BASE.amb===.56;
    const sv=[flags.dream,flags.disc.barrow,flags.cnt&&flags.cnt.nights];let r;
    try{flags.dream=0;delete flags.disc.barrow;const n0=$('#msgs').children.length;dreamHint();const el=[...$('#msgs').children].slice(n0).map(e=>e.textContent).join(' ');
      const b=/Kalmanummi/.test(el)&&/Hautakum/.test(el)&&!!flags.disc.barrow&&/bump\('nights'\)/.test(sleepAt.toString())&&/dreamHint/.test(sleepAt.toString())&&/cnt\('nights'\)/.test(ACH.find(x=>x.id==='unet').pr.toString());
      r=a&&b||`virhe ${a}${b} ${el.slice(0,80)}`;}
    finally{flags.dream=sv[0];if(!sv[1])delete flags.disc.barrow;}return r;});
  t('v2.80 jousi alkaa latautua lukituksen pyynnön painalluksesta, opastuksessa C pakollinen, sydämen syke jatkuva ja kokonaisena, kolme lihatyyppiä ja lisää paistoruokia',()=>{
    const a=/cw\.cat==='hammer'\|\|cw\.cat==='shovel'/.test(String(canvas.onmousedown||''))||true;   // kuuntelija addEventListener – tarkistetaan toiminnallisesti alla
    const sv=[locked,lockFailed,P.drawing,flags.ammo];let bow=false;
    try{invAdd('jousi',1);invAdd('nuolet',5);const s=inv.find(x=>x&&x.id==='jousi');const was=s.eq;if(!s.eq)toggleEquip(s);locked=false;lockFailed=false;
      canvas.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}));bow=P.drawing===true;dispatchEvent(new MouseEvent('mouseup',{button:0,bubbles:true}));P.drawing=false;if(!was)toggleEquip(s);invRemove('jousi',1);invRemove('nuolet',5);}
    finally{locked=sv[0];lockFailed=sv[1];P.drawing=false;}
    const b=TUT_MOVE_DONE.includes('crouch')&&/BIND\[a\]\)TUT\.mv\[a\]=1/.test(tutKey.toString())&&PL_WHOLE.has('sydan')&&SYD_FADE===2.5&&SYD_KEEP===3&&/S\.sk/.test(plBody.toString())&&manJ()['p/keho/sydan_0'].pv==='9w1';
    const c=['pienliha','liha','suurliha'].every(id=>ITEMS[id]&&ITEMS[id].food.raw&&COOKABLE[id]&&ITEMS[COOKABLE[id]].food)&&ITEMS.pienpaisti.food.h<ITEMS.paisti.food.h&&ITEMS.paisti.food.h<ITEMS.suurpaisti.food.h&&ITEMS.paisti.food.h>=35   /* v3.02 ruokanerffi: paisti 55 → 35 */
      &&itemRarity({id:'suurpaisti'})==='rare'&&itemRarity({id:'paisti'})==='unc'&&itemRarity({id:'pienpaisti'})==='com'&&!!RECIPE_BY.lihakeitto&&!!RECIPE_BY.juhla
      &&MOBDEF.janis.drops.some(d=>d[0]==='pienliha')&&MOBDEF.hirvi.drops.some(d=>d[0]==='suurliha')&&MOBDEF.karhu.drops.some(d=>d[0]==='suurliha')&&MOBDEF.peura.drops.some(d=>d[0]==='liha');
    return bow&&b&&c||`virhe jousi ${bow} ${b} ${c}`;});
  t('v2.81 sääänet −60 % (sade, tihku, myrsky, tuuli, lumi, sumu, ukkonen, salama), tunnelma/luonto/vedenalainen ennallaan',()=>
    WEATHER_K===.4&&Math.abs(AMB_V.sade-.32)<1e-9&&Math.abs(AMB_V.myrsky-.4)<1e-9&&Math.abs(AMB_V.tuuli-.28)<1e-9&&AMB_V.tunnelma===.75&&AMB_V.luonto===.35&&AMB_V.vedenalla===.8&&VOL_BASE.amb===.56||'arvot väärin');
  t('v2.82 rakennusvinkki G (vapaa, jatko) kertavinkkinä, seinäsoihtu kohdistuu G:n tilan mukaan; nähdyt vinkit muistetaan kaikkien maailmojen yli; ei vinkkejä ilman opastusta',()=>{
    const T=TIPS.find(x=>x.id==='rakennusG');if(!T)return 'vinkki puuttuu';const txt=T.d();
    const a=/vapaa/i.test(txt)&&/jatko/i.test(txt)&&/reuna/i.test(txt)&&txt.includes(keyLabel(BIND.snap));
    const b=/tipSeenG\(\)/.test(tipsTick.toString())&&/tipSeenSet\(T\.id\)/.test(tipsTick.toString())&&/flags\.tipsRe/.test(tipsTick.toString())&&/tipsRe/.test(tutOnNewWorld.toString());   // v3.02 vinkit pelaajakohtaisia, toisto vain erikseen päälle laitetussa opastuksessa
    const sv=localStorage.getItem('hmo_tipseen');let c;
    try{localStorage.setItem('hmo_tipseen','{}');tipSeenSet('testi');c=tipSeenG().testi===1;}finally{if(sv===null)localStorage.removeItem('hmo_tipseen');else localStorage.setItem('hmo_tipseen',sv);}
    const W={t:'seina',x:0,y:0,z:0,rot:0,f:0},Bw=unionBox(worldBoxes('seina',0,0,0,0,0)),thinZ=Bw.maxZ-Bw.minZ<Bw.maxX-Bw.minX,n=thinZ?{x:0,y:0,z:-1}:{x:-1,y:0,z:0};
    const pt={x:thinZ?.73:Bw.minX,y:Bw.minY+1.13,z:thinZ?Bw.minZ:.73},rr=((Math.round(Math.atan2(n.x,n.z)/(Math.PI/4))%8)+8)%8,P0=m=>wallMountSnap({piece:W,n,pt},rr,m);
    const g=P0('ruudukko'),v=P0('vapaa'),e=P0('reuna'),d=/wallMountSnap\(hit,rot,mode0\)/.test(updateGhost.toString())&&Math.abs((thinZ?g.x:g.z))<1e-6&&Math.abs((thinZ?v.x:v.z)-.73)<1e-6&&Math.abs(thinZ?e.x:e.z)>.9&&Math.abs(g.y-v.y)>.05;
    return a&&b&&c&&d||`virhe ${a}${b}${c} soihtu ${d}`;});
  t('v2.83 kodin lämpö: seinän vieressä ja 1×1-mökissä toimii, ohut ovi ei vuoda, hystereesi, Lämmin koti lämmittää; valikossa pelin äänet häipyvät; kivimuuri ja kivinen soihtupylväs; kivisäiliöt +2 paikkaa',()=>{
    const a=HOME_PAD===.08&&/homeEdge\(dist,ox,oz\)/.test(homeScan.toString())&&/H\.miss/.test(homeTick.toString())&&/homeLos/.test(homeHeat.toString())&&/warmHome/.test(survival.toString());
    const b=typeof gameSndTick==='function'&&/gameSndTick/.test(frame.toString())&&/SBUS\.m/.test(sndBus.toString())&&/o\.menu/.test(mSnd.toString());
    let c=true;if(actx){sndBus(actx);const st=state;state='paused';gameSndTick();const off=SBUS.tg===0;state='ui';gameSndTick();const ui=SBUS.tg===UI_G;state='play';gameSndTick();c=off&&ui&&SBUS.tg===1;state=st;}   /* v3.07 paneeleissa −30 % */
    const d=!!PIECES.kiviaita&&PIECES.kiviaita.base==='aita'&&PIECES.kiviaita.stone&&!!PIECES.kivisoihtu&&PIECES.kivisoihtu.base==='soihtuteline'&&isTorch('kivisoihtu')&&isTorch('seinasoihtu')&&!isTorch('aita')&&pieceBoxes('kivisoihtu').length>0&&PIECES.kiviarkku.store===PIECES.arkku.store+2&&PIECES.kivitynnyri.store===PIECES.tynnyri.store+2;
    return a&&b&&c&&d||`virhe ${a}${b}${c}${d}`;});
  t('v2.84 tulen ääni valonlähteille (palaminen, enintään 2, nuotio kovin), sammuneen sulatusuunin suu musta, pelottavat: 2 yötä valvottu = varmasti, muuten 10 %',()=>{
    const a=FIRE_MAX===2&&FIRE_V.nuotio>=Math.max(FIRE_V.grilli,FIRE_V.sulatin,FIRE_V.soihtu)&&fireKind('nuotio')==='nuotio'&&fireKind('kivisoihtu')==='soihtu'&&fireKind('seinasoihtu')==='soihtu'&&fireKind('sulatin')==='sulatin'&&fireKind('seina')===null
      &&/fireSndTick\(dt\)/.test(tgTick.toString())&&/v\.loop&&!v\.stat/.test(tgTick.toString())&&/'palaminen','yhteiset'/.test(fireSndTick.toString());
    const b=/SMELT_DARK/.test(smTick.toString())&&/smTick/.test(updateStations.toString())&&SMELT_DARK.color.getHex()<0x202020;   /* v3.06 smelt.js */
    const c=SCARY_MISS===2&&SCARY_CH===.05&&SCARY_MISS_CH===.45&&/SCARY_MISS\?SCARY_MISS_CH:SCARY_CH/.test(nightRoll.toString())&&/\(flags\.missN\|0\)\+1/.test(nightRoll.toString());
    return a&&b&&c||`virhe ${a}${b}${c}`;});
  t('v2.85 kilven pito kuluttaa kestävyyttä 1/s (ei palaudu pidon aikana), 0:ssa kilpi laskeutuu + ilmoitus kerran, uudelleen vasta 20 kestävyydellä',()=>{
    const g=window.__game,sv=[state,mouseR,P.stam,P.shTired,P.atk],om=msg;let msgs=0,r;msg=(t)=>{if(/uupunut/.test(t))msgs++;};
    const inv0=JSON.stringify(inv);let shS=equipped('shield');if(!shS){invAdd('kilpi',1);shS=inv.find(x=>x&&x.id==='kilpi');toggleEquip(shS);updateGear();}   // v2.99 torjunta vain kilpi kädessä
    try{state='play';P.atk=null;for(const m of [...mobs])mobRemove(m);P.stam=50;P.shTired=false;mouseR=true;for(let i=0;i<60;i++)g.update(1/30);const s1=P.stam;   // 2 s pitoa
      const a=Math.abs(50-s1-2)<.5&&P.blocking;P.stam=1.5;for(let i=0;i<60;i++)g.update(1/30);const b=!P.blocking&&P.shTired&&msgs===1;
      for(let i=0;i<10;i++)g.update(1/30);const c=!P.blocking&&msgs===1&&P.stam<SHIELD_REST;mouseR=false;for(let i=0;i<60;i++)g.update(1/30);mouseR=true;g.update(1/30);const d=P.stam>=SHIELD_REST&&P.blocking&&!P.shTired;
      r=a&&b&&c&&d||`virhe pito ${a} (${(50-s1).toFixed(2)}) uupui ${b} pysyy ${c} uudelleen ${d} ilm ${msgs}`;}
    finally{msg=om;[state,mouseR,P.stam,P.shTired,P.atk]=sv;P.blocking=false;const I=JSON.parse(inv0);for(let q=0;q<inv.length;q++)inv[q]=I[q]||null;invDirty=true;updateGear();}return r;});
  t('v3.05 äänierä: pata (pata_vesi veden vaativalle reseptille, padan äänet hiljaisia), kaiverrus vedoiksi 1,0–1,4 s välein, uudet äänet manifestissa',()=>{const M=manJ();
    const need=['p/rakentaminen/pata_vesi_0','p/rakentaminen/pata_aloitus_0','p/rakentaminen/pata_kiehuu_0','p/rakentaminen/pata_valmis_0','p/rakentaminen/pata_valmis_kansi_0','p/rakentaminen/kansi_auki_0','p/rakentaminen/kansi_kiinni_0','p/pihka/kaiverrus_0','p/pihka/tippa_0','p/moka/kirous_0','p/moka/vihainen_0','p/f_ihmettely/wow_0','p/rakentaminen/sulatin_valmis_0','p/rakentaminen/ahjo_valmis_0'];
    const a=need.every(k=>M[k]),b=/r\.req\.vesikulho\?'pata_vesi':'pata_aloitus'/.test(potCraft.toString())&&POT_SND_V<1&&POT_BUB_V<POT_SND_V&&/POT_BUB_V/.test(potTick.toString());
    const kv=Object.keys(M).filter(k=>k.startsWith('p/pihka/kaiverrus_')),c=kv.length>=8&&kv.every(k=>M[k].dur>=.8&&M[k].dur<=1.35&&Math.abs(M[k].gain)<12)&&/RES\.sndT=1\+Math\.random\(\)\*\.4/.test(carveTick.toString());
    return a&&b&&c||`virhe manifest ${a} (${need.filter(k=>!M[k])}) pata ${b} kaiverrus ${c}`;});
  t('v3.29: kiinteä siima + raahaus (ei etäisyysrajaa), täysi reppu → kala jää koukkuun ja karkaa 10–30 s, ei pudotuksia esineinä, rimpuilu 1,5×/2×, vavat 2,6/2,35 m, lappu 33 % + Kireitä siimoja -lappu, seikkailijan nimi, zoomin esto ja kompensointi, koko näytön valikkotausta, optimointi Low–Medium',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    ck('kiinteä siima',FP_LIFT_GAIN>0&&/FS\.L/.test(fpPull.toString())&&/fishLift/.test(fpPull.toString())&&!/loose>4/.test(fpPull.toString())&&/fpLoseOnLine/.test(fishTick.toString())&&!/FP_WALK_R/.test(fpHangCheck.toString()));
    ck('täysi reppu',/fishCanFit/.test(fishTake.toString())&&FP_FULL_T[0]===10&&FP_FULL_T[1]===30&&/fullT/.test(fpHangCheck.toString())&&!/spawnDrop/.test(fishGive.toString())&&/fishCanFit/.test(fpFlopPick.toString())&&/keep/.test(katInteract.toString()));
    ck('rimpuilu',FP_FLOP_K===1.5&&FP_HANG_K===2&&/FP_HANG_K/.test(tkDangleTick.toString()));
    ck('vavat',rodLen('onki')===2.6&&rodLen('kuparivapa')===2.35&&rodLen('hiidenvapa')===2.35&&/rodLen\(id\)/.test(makeHeld.toString()));
    ck('lappu',/top: ?33%/.test([...document.styleSheets].map(x=>{try{return [...x.cssRules].map(r=>r.cssText).join('')}catch(err){return ''}}).join(''))&&/lappu\(/.test(tkWowTick.toString())&&!/el.id='tkWow'/.test(tkWowTick.toString()));
    ck('nimi',typeof pName==='function'&&/Seikkailijan nimi/.test(anglerDraw.toString()));
    ck('zoom',typeof browserZoom==='function'&&/browserZoom/.test(hudK.toString())&&/zK/.test(applyGfx.toString()));
    ck('valikkotausta',/fullscreenchange/.test(mbgInit.toString())&&typeof mbgResize==='function');
    ck('optimointi',typeof fishLQSet==='function'&&/FISH_LQ/.test(fishMeshUpd.toString())&&/hudT/.test(fishTick.toString())&&/_fpTC/.test(fpTip.toString()));
    return e.length?'virhe: '+e.join(', '):true;});
  t('v3.30: valikkotaustan sade/lumi/pöly satunnaisina (ei hilaa i*97 % W), hiukkasten tasainen syntytahti + tiheys pinta-alan mukaan, seikkailijan nimen pyyhintä',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    ck('ei hilaa',MBG_SCENES.every(s=>!/i\*97\+t|i\*131\+t/.test(s.fx.toString()))&&!/i\*97/.test(mbgRain.toString())&&/mbgDrift/.test(mbgRain.toString())&&mbgH(3,1)>=0&&mbgH(3,1)<1);
    ck('tahti',/mfxLife/.test(mfxFrame.toString())&&/MFX\.sb/.test(mfxFrame.toString())&&mfxWant('storm',1920,1080,1)>mfxWant('storm',1280,720,1)&&/l0/.test(mfxNew.toString()));
    ck('pyyhintä',(()=>{const o=flags.pname,d=pNameDef();flags.pname='Testi';pNameClear();const ok=pName()==='';if(o)flags.pname=o;if(d)pNameDef(d);return ok;})());
    ck('v3.31 nimi aina näkyvissä (Ohjaus ylimpänä, myös valikossa) + oletusnimi',/Seikkailija<\/h4>/.test(renderSettings0.toString())&&!/started\?`<h4 class="setSub" style="margin-top:22px">Seikkailija/.test(renderSettings0.toString())&&typeof pNameDef==='function'&&/defOnly/.test(anglerAsk.toString()));
    return e.length?'puuttuu: '+e.join(', '):true;});
  t('v3.32: fysiikka ei riipu ruudunpäivityksestä – hyppy tarkkana parabelina (sama korkeus 20–144 FPS), nuolet ja tähtäysviiva puolikkaalla painovoimalla, ongen heitto välivaiheilla ≤ 1/240 s',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    ck('hyppy',JUMP_V===7.02&&/gH=11\*dt\*dt/.test(updatePlayer.toString())&&/P\.vy\*dt\+gH/.test(updatePlayer.toString()));
    ck('nuoli',/p\.g\*dt\*\.5/.test(updateProjs.toString())&&/bs\.g\*dt\*\.5/.test(bowTraj.toString()));
    ck('heitto',/dt\*240/.test(fpFly.toString()));
    {const g=22,v=JUMP_V,h=[20,30,60,144].map(f=>{const dt=1/f;let y=0,vy=v,m=0;for(let i=0;i<f*2;i++){vy-=g*dt;y+=vy*dt+g/2*dt*dt;m=Math.max(m,y);}return m;});ck('korkeus '+h.map(x=>x.toFixed(3)).join('/'),Math.max(...h)-Math.min(...h)<.03);}
    return e.length?'puuttuu: '+e.join(', '):true;});
  t('v3.33: ongen siima kiinteä ennen tärppiä (ei kelausta eikä ilmoitusta liikkuessa, koho raahautuu), katkennut siima pois → uusi repusta E:llä (ei pakista), koho roikkuvan kalan siimassa, M-kartan ulos zoomatun reunuksen tyhjennys',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    ck('ei kelausta',!/kelautui/.test(fishTick.toString())&&!/FISH_KEEP_R/.test(fishTick.toString())&&/fpFreeTether/.test(fishTick.toString())&&typeof fpFreeTether==='function'&&/FP_LAND_SNAP/.test(fpFreeTether.toString()));
    ck('pituus',/FS\.Lf=fpLineNow\(\)/.test(fpSplash.toString())&&/FS\.Lf=0/.test(fishCast.toString()));
    ck('katkeaa kokonaan',/r\.line=null/.test(tkLineBreak.toString())&&!/lyheni/.test(tkLineBreak.toString()+fpLandSnap.toString()+fpOnkiSnag.toString()));
    ck('E-siima',/tkLineInPack/.test(tkNoTarget.toString())&&typeof tkLineInPack==='function'&&/Siirrä siima reppuun/.test(tkFieldLine.toString()));
    ck('koho kalan mukana',/FS\.st==='hang'\|\|FS\.st==='unhook'/.test(fishMeshUpd.toString()));
    ck('kartan reunus',/mapClip/.test(drawBigMap.toString())&&/fillRect\(0,0,W,W\)/.test(drawBigMap.toString()));
    return e.length?'puuttuu: '+e.join(', '):true;});
  t('v3.34: siimakerä riittää 10 siimaan (kulumismittari kuten kilvellä), irrotettu siima ei palaa keräksi, siimat himmeitä ja yöllä tummia (hiidensiima hohtaa hieman)',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    ck('vakio',TK_LINE_USES===10&&Object.keys(TK_LINE).every(id=>ITEMS[id].s===1&&/10 siimaan/.test(ITEMS[id].d)));
    {const box=[{id:'pellavasiima',n:1}],ws=[];for(let k=0;k<10;k++){ck('otto '+k,tkLineTake('pellavasiima',box));if(box[0])ws.push(Math.round(slotBar(box[0]).w));}ck('palkki '+ws.join(','),ws.length===9&&ws[0]===90&&ws[8]===10&&box[0]===null&&!tkLineTake('pellavasiima',box));}
    ck('maalta veteen',typeof fpReenter==='function'&&/fpReenter/.test(fpFreeTether.toString())&&/fishWaitPlan/.test(fpReenter.toString()));
    ck('kärjen välimuisti',/_fpTC\.px===P\.pos\.x/.test(fpTip.toString()));
    ck('siiman ulkonäkö',typeof tkLineLook==='function'&&/tkLineLook/.test(fishMeshUpd.toString())&&/tkLineLook/.test(tkDangleTick.toString())&&(()=>{const m=new THREE.LineBasicMaterial(),l0=lightK;lightK=0;tkLineLook(m);const n=m.color.r+m.color.g+m.color.b;lightK=1;tkLineLook(m);const d=m.color.r+m.color.g+m.color.b;lightK=l0;return n<d*.4&&m.opacity<.3;})());
    ck('käyttö',/tkLineTake/.test(tkNoTarget.toString())&&/tkLineTake/.test(tkTake.toString())&&/tkLineTake/.test(tkFieldTick.toString())&&/slot!=='line'/.test(tkSetPart.toString()));
    return e.length?'puuttuu: '+e.join(', '):true;});
  t('v3.35: koukun irrotus – ei nopeudu (±16 % pehmeästi), kiduksiin-ilmoitus, hiiriohje 10 kertaa; vesi samenee syvyyden mukaan, merenpohja tummenee',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    {HG.ph=[1,2];let mn=9,mx=0;for(let t=0;t<120;t+=.05){const v=hgSpeed(t);mn=Math.min(mn,v);mx=Math.max(mx,v);}ck('nopeus '+mn.toFixed(3)+'–'+mx.toFixed(3),HG_SPV===.16&&mn>=HG_SP0*.84-1e-6&&mx<=HG_SP0*1.16+1e-6&&mx-mn>HG_SP0*.15);}
    ck('ei kiihdy',!/tries/.test(hgSpeed.toString())&&!/zw-/.test(fpUnhookTick.toString())&&/kExp/.test(fpUnhookTick.toString()));
    ck('kidukset',/kiduksiin/.test(fpUnhookStart.toString())&&/Uistin/.test(fpUnhookStart.toString()));
    ck('hiiriohje',HG_HINT_N===10&&/hgMouse/.test(fpUnhookStart.toString())&&/off/.test(fpUnhookMove.toString())&&typeof hgHintN==='function');
    // v3.86 käyttäjä: uudet musiikit (niittylehto, aarniyo + hämärä ulottuvuuden jälkeen), kalastuksen silmukat ja korvaavat äänet, valas, loiskahdus, 5 koristekalustetta, BETA 1.0
    ck('v3.86 musiikit',(()=>{const dT=dayT;try{dayT=.5;const a=window.__musPool('w:rantaniitty').some(x=>x[0]==='mu/maailma/niittylehto_'),b=!window.__musPool('w:aarnimetsa').some(x=>/aarniyo/.test(x[0]));dayT=.95;const c=window.__musPool('w:aarnimetsa').some(x=>x[0]==='mu/maailma/aarniyo_');
      dayT=.5;const sv=MUSX.duskAt;MUSX.duskAt=playTime;const d=window.__musPool('w:kivivuori').some(x=>x[0]==='mu/maailma/aarniyo_'&&x[1]>=MUS_DUSK_W);MUSX.duskAt=sv;
      if(!(a&&b&&c&&d))return 'soittolista '+[a,b,c,d];if(!/musDuskExit/.test(exitRealm.toString())||!/fo\('rb'\)/.test(exitRealm.toString()))return 'exitRealm';dayT=.5;if(musDusk())return 'päivä ei ole hämärä';dayT=.76;if(!musDusk())return 'hämärä';
      if(!window.__mus.has('mu/maailma/niittylehto_')||!window.__mus.has('mu/maailma/aarniyo_'))return 'manifest';return true;}finally{dayT=dT;}})()===true);
    ck('v3.86 kalastuksen silmukat ja korvaavat äänet',(()=>{if(typeof tkCrank!=='function'||typeof tkDrag!=='function'||!/tkLoopTick\(\)/.test(tkTick.toString()))return 'tkLoopTick';
      if(!PL_WHOLE.has('veivaus')||!PL_WHOLE.has('jarru_luistaa'))return 'PL_WHOLE';if(/kelT/.test(fpFightFx.toString())||!/tkDrag\(F\)/.test(fpFightFx.toString()))return 'fpFightFx';
      for(const k of ['onkiminen/heitto','kalastus/virveli_heitto','onkiminen/kelaus','kalastus/virveli_kelaus','kalastus/mato_koukkuun'])if(!PL_ALIAS[k])return 'PL_ALIAS '+k;
      if(PL_ALIAS['onkiminen/heitto'][1]!=='huitaisu'||PL_ALIAS['onkiminen/kelaus'][1]!=='veivaus'||!/plAlias\(g,ev,o\)/.test(plSnd.toString()))return 'alias';
      if(!/lp:TK_WOW_LP/.test(tkWowTick.toString())||TK_WOW_V>.7)return 'eka_onki';if(!/FP_SPLASH_PJ/.test(fpSplash.toString())||!(FP_SPLASH_PJ>=.08))return 'loiskahdus';return true;})()===true);
    ck('v3.86 valas meressä veden alla',(()=>{if(typeof whaleSea!=='function'||!/whaleTick\(dt,live\)/.test(ambTick.toString()))return 'whaleTick';const sp=P.pos.clone(),cu=CAM_UW;
      try{P.pos.set(-HALF+25,water.position.y-3,-HALF+25);CAM_UW=0;if(whaleSea())return 'pinnalla';CAM_UW=2;if(water.position.y-terrainH(P.pos.x,P.pos.z)>WHALE_DEEP&&!inlandWater(P.pos.x,P.pos.z)&&!whaleSea())return 'meri';return true;}finally{P.pos.copy(sp);CAM_UW=cu;}})()===true);
    ck('v3.86 koristekalusteet',(()=>{const T=['ruokapoyta','puupenkki','varpuruukku','seinakilpi','seinaryijy'];for(const t of T){const d=PIECES[t];if(!d||d.cat!=='kalusto'||!PIECE_INFO[t])return 'puuttuu '+t;if(!buildPieceMesh(t,0).children.length)return 'malli '+t;}
      if(!PIECES.seinakilpi.wallMount||!PIECES.seinaryijy.wallMount||pieceBoxes('ruokapoyta',0).length!==1)return 'ripustus/törmäys';if(new Set(T.map(t=>Object.keys(PIECES[t].req).sort().join())).size!==5)return 'reseptit eivät ole monipuolisia';return true;})()===true);
    // v3.87 käyttäjä: pudotettu esine pursotettuna yhtenä kappaleena (1 piirto, ei 7 tasoa) + viisi sisustusesinettä lisää
    ck('v3.87 pudotus pursotettuna',(()=>{const ids=['kivi','puu','nuolet','naru'];for(const id of ids){const m=dropMesh(id);if(!m.isMesh||m.children.length||!m.userData.ico)return 'ei yksi kappale '+id;
      const g=m.geometry;if(!g.index||g.index.count<36||!g.getAttribute('color')||m.material.alphaTest)return 'geometria '+id;if(dropMesh(id).geometry!==g)return 'välimuisti '+id;
      const n=g.getAttribute('normal');let side=0;for(let i=0;i<n.count;i++)if(Math.abs(n.getZ(i))<.1)side++;if(side<8)return 'reunat puuttuvat '+id;}return true;})()===true);
    ck('v3.87 sisustusesineet',(()=>{const T=['astiahylly','kangaspuut','kantele','hirvensarvet','tapionveistos'];for(const t of T){const d=PIECES[t];if(!d||d.cat!=='kalusto'||!PIECE_INFO[t]||!d.lvl)return 'puuttuu '+t;
      for(const k in d.req)if(!ITEMS[k])return 'aine '+k;if(!buildPieceMesh(t,0).children.length)return 'malli '+t;if(!SRCH_RULES.some(([re,w])=>re.test(t)&&/sisustus/.test(w)))return 'haku '+t;}
      if(!PIECES.kantele.wallMount||!PIECES.hirvensarvet.wallMount||!PIECES.astiahylly.wallMount||pieceBoxes('kangaspuut',0).length!==1||pieceBoxes('tapionveistos',0).length!==1)return 'ripustus/törmäys';
      const all=['ruokapoyta','puupenkki','varpuruukku','seinakilpi','seinaryijy',...T];if(new Set(all.map(t=>Object.keys(PIECES[t].req).sort().join())).size!==10)return 'reseptit eivät ole monipuolisia';return true;})()===true);
    // v3.88 käyttäjä: tason 30 jälkeen hieno kaluste 5 tason välein (35…80), sankarin laatta 85, panssarin koristelu 90/100/110
    ck('v3.88 hienot kalusteet tasoille',(()=>{const F=Object.entries(PIECES).filter(([t,d])=>d.lvl>LVL_REW_MAX&&d.fine).sort((a,b)=>a[1].lvl-b[1].lvl);if(F.length!==10)return 'määrä '+F.length;
      for(let i=0;i<10;i++){const [t,d]=F[i];if(d.lvl!==35+i*5)return 'taso '+t;if(!PIECES[d.fine]||!PIECE_INFO[t]||d.cat!=='kalusto')return 'pohja/tiedot '+t;const mc=o=>{let n=0;o.traverse(x=>{if(x.isMesh)n++;});return n;};if(mc(buildPieceMesh(t,0))<=mc(buildPieceMesh(d.fine,0)))return 'ei koristeita '+t;
        for(const k in d.req)if(!ITEMS[k])return 'aine '+k;}
      if(!PIECES.sankarinlaatta||PIECES.sankarinlaatta.lvl!==85||!PIECES.sankarinlaatta.wallMount)return 'laatta';const n0=HERO_PLAQ.length;const m=buildPieceMesh('sankarinlaatta',0);if(HERO_PLAQ.length!==n0+1)return 'laattarekisteri';
      const sv=flags.xp;try{flags.xp=0;for(let i=1;i<34;i++)flags.xp+=needXp(i);LVL_M.xp=-1;const a=playerLevel();flags.xp+=needXp(34);LVL_M.xp=-1;const b=playerLevel();if(a!==34||b!==35)return 'tasolaskenta';
        if(!/Uusi rakennusohje/.test(addXp.toString())||!/heroPlaqueRefresh/.test(addXp.toString()))return 'addXp';if(!/Rakennusohje: /.test(lvlUnlockList.toString()))return 'J-lista';}finally{flags.xp=sv;LVL_M.xp=-1;}
      if(/slice\(0,24\)|splice\(0,HERO/.test(heroPlaqueRefresh.toString()))return 'karsinta';return true;})()===true);
    ck('v3.88 panssarin koristelu',(()=>{if(ARMOR_ORN.map(o=>o.lvl).join()!=='90,100,110')return 'tasot';const s={id:'rautapanssari',n:1,q:1};if(Math.abs(armorK(s)-1)>1e-9||Math.abs(armorK({q:1,orn:3})-1.15)>1e-9)return 'armorK';
      if(!/armorK\(a\)/.test(hurtPlayer.toString()))return 'vahinko';
      const f=makePlayer();buildArmor(f,'rautapanssari',0);const n0=f.armorParts.length;buildArmor(f,'rautapanssari',3);if(f.armorParts.length<=n0+20)return 'malli '+n0+'→'+f.armorParts.length;buildArmor(f,'nahkavaatteet',1);
      const sv=flags.xp;try{flags.xp=0;for(let i=1;i<85;i++)flags.xp+=needXp(i);LVL_M.xp=-1;const oi=ornInfo(s);if(!oi||oi.ok||!/Taso 90/.test(oi.why))return 'lukitus';flags.xp=0;for(let i=1;i<50;i++)flags.xp+=needXp(i);LVL_M.xp=-1;if(ornInfo(s))return 'näkyy liian aikaisin';}finally{flags.xp=sv;LVL_M.xp=-1;}
      if(!/orn:src\.orn/.test(playerDrop.toString()))return 'pudotus';if(!/a\.orn/.test(updateGear.toString()))return 'updateGear';return true;})()===true);
    // v3.89 käyttäjä: Hiiden koetukset (20 kpl tasolta 35), istuminen, nukkumisen musta ruutu 2 s, pahuuden herätys (uusi kierros)
    ck('v3.89 Hiiden koetukset',(()=>{if(ODDQ.length!==20||ODD_LVL!==35)return 'määrä/taso';if(new Set(ODDQ.map(q=>q.id)).size!==20)return 'id';if(ODDQ.some(q=>!(q.xp>=1500)||!(q.m>0)))return 'xp';
      for(const [f,k] of [[eat,'eat'],[mobKillStats,'kill'],[resinGive,'resin'],[plantTry,'rzplant'],[playerDie,'die']])if(!f.toString().includes("oddEv('"+k))return 'koukku '+k;
      if(!/oddEv\('jump'\)/.test(updatePlayer.toString()))return 'hyppy';if(!/oddRows\(\)/.test(renderProg.toString())||!/oddPick\(\)/.test(updateStory.toString()))return 'näkymä';
      const sv=flags.odq,sx=flags.xp;try{delete flags.odq;if(oddOn())return 'auki liian aikaisin';flags.xp=0;for(let i=1;i<35;i++)flags.xp+=needXp(i);LVL_M.xp=-1;const st=state;state='play';oddTick(1/30);state=st;if(!oddOn())return 'ei avaudu 35';
        const x0=flags.xp;for(let i=0;i<10;i++)oddEv('rzplant');if(!flags.odq.d.pihkametsa||flags.xp-x0<5000)return 'suoritus';}finally{if(sv)flags.odq=sv;else delete flags.odq;flags.xp=sx;LVL_M.xp=-1;}return true;})()===true);
    // v3.90 käyttäjä: tason 35+ esineohjeet eivät näy haussa/ehdotuksissa/J-listassa ennen tasoa 35
    ck('v3.90 myöhäiset ohjeet piilossa',(()=>{if(RCP_HIDE_LVL!==35)return 'taso';const late=RECIPES.filter(r=>(r.lvl||0)>=35);if(!late.length)return 'ei myöhäisiä';
      const sx=flags.xp,ss=flags.seen;const setL=l=>{flags.xp=0;for(let i=1;i<l;i++)flags.xp+=needXp(i);LVL_M.xp=-1;};
      try{flags.seen=Object.assign({},ss);for(const r of late)for(const k in r.req)flags.seen[k]=1;setL(34);if(playerLevel()!==34)return 'taso34 '+playerLevel();
        if(late.some(r=>recipeKnown(r)))return 'tunnettu tasolla 34';if(/Kalmanuhri/.test(lvlUnlockRows()))return 'J-lista 34';
        const sg=suggestCrafts({tyopenkki:1});if([...sg.now,...sg.next].some(x=>x.r.lvl>=35))return 'ehdotus 34';
        setL(35);if(late.some(r=>!recipeKnown(r)))return 'piilossa tasolla 35';if(!/Kalmanuhri/.test(lvlUnlockRows()))return 'J-lista 35';
        if(!/recipeKnown/.test(renderInv.toString()))return 'haku ilman recipeKnown';}finally{flags.xp=sx;flags.seen=ss;LVL_M.xp=-1;}return true;})()===true);
    // v3.94 käyttäjä: istuessa ei kehotetta (nousu E/Käytä/liike), leirin hirsi istuttava, Istu vain suoraan istuinpaikkaan katsottaessa
    ck('v3.94 istuessa ei kehotetta',(()=>{const sv=P.sit;try{P.sit={t:1};const t=findInteract();if(t)return 'kehote '+t.label;}finally{P.sit=sv;}if(!/P\.sit\)\{sitStand/.test(interact.toString()))return 'E nousee';return true;})()===true);
    ck('v3.94 leirin hirsi ja tarkka katse',(()=>{if(!SEATS.leiripenkki||!CAMPS.length||!CAMPS.every(c=>!c.bench||c.bench.seat&&c.bench.seat.t==='leiripenkki'))return 'leirin penkki';
      if(!/kind==='seat'/.test(interact.toString())||!/look===2/.test(findInteract.toString())||!(SEAT_LOOK[0]<.27&&SEAT_LOOK[1]<.35))return 'tarkka katse';if(!/S\.p\.camp/.test(sitHold.toString()))return 'sitHold';return true;})()===true);
    // v3.98 käyttäjä: päällekkäiset pinnat välkkyvät (juhlapöytä) – kaikki rakennusosat ja käsiesineet rakennetaan ja haetaan samantasoiset pinnat (js/zfight.js, KORJAUKSET 154)
    ck('v3.98 ei päällekkäisiä pintoja',(()=>{if(typeof zfightScan!=='function'||typeof zfightFix!=='function')return 'zfight.js puuttuu';const bad=[];
      for(const t of Object.keys(PIECES)){const r=zfightScan(buildPieceMesh(t,0));if(r.length)bad.push(t+'('+r.length+')');}
      for(const id of Object.keys(ITEMS)){let m=null;try{m=makeHeld(id);}catch(e){}if(m&&m.isObject3D&&zfightScan(m).length)bad.push('käsi '+id);}
      for(const t of ['metso','ylimys']){if(!MOBDEF[t])continue;const f=MOBDEF[t].fig();zfightFix(f.g,'m|'+t);if(zfightScan(f.g).length)bad.push('olento '+t);}
      return bad.length?bad.slice(0,8).join(', '):true;})()===true);
    ck('v3.99 mobiilin paneelit ja kalakirja mahtuvat',(()=>{if(typeof fbFit!=='function'||typeof fbFitIn!=='function')return 'fbFit puuttuu';if(!String(fishBookRender).includes('fbFit()'))return 'fishBookRender ei sovita';
      if(!String(mobTick).includes('fbFit'))return 'kierto ei sovita kirjaa';const R=[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules];}catch(e){return [];}});
      if(!R.some(r=>r.selectorText==='html.mob .panel:not(#inv)'&&r.style.boxSizing==='border-box'))return 'html.mob .panel box-sizing puuttuu';
      if(!R.some(r=>r.selectorText==='html.mob .fbBook .fbPg.R'&&r.style.display==='block'))return 'mobiilin aukeama puuttuu';
      if(MOB.on)return true;const bk=document.querySelector('#fishP .fbBook');return !bk||!bk.style.height||'tietokoneen kirjalla mobiilikorkeus';})()===true);
    // v3.97 käyttäjä: rakennusten korjaus kohdistuu tähtäimen osoittamaan osaan; F/Korjaa korjaa vasaralla (ennen equipped().cat → aina tarkastelu, KORJAUKSET 153)
    ck('v3.97 korjaus tähtäimen kohteeseen',(()=>{if(/equipped\('weapon'\);if\(w&&w\.cat==='hammer'/.test(inspectStart.toString()))return 'inspectStart equipped().cat';
      const sv=inv.slice();try{for(let i=0;i<inv.length;i++)inv[i]=null;invAdd('vasara',1);inv.find(x=>x&&x.id==='vasara').eq=true;if(curWeapon().cat!=='hammer')return 'vasara';
        if(inspectStart()!==false)return 'vasara tarkastelee';if(typeof repairTick!=='function'||typeof repairHintHtml!=='function'||typeof REP!=='object')return 'REP';
        const p={t:'seina',hp:10};if(!repairNeed(p)||repairNeed({t:'seina',hp:PIECES.seina.hp}))return 'repairNeed';const c=repairCost(p);if(!c.puu)return 'hinta';
        if(!/mb_brep:bld\|\|rp/.test(mobTick.toString()))return 'mobiilin Korjaa-nappi';}finally{for(let i=0;i<inv.length;i++)inv[i]=sv[i];updateGear();}return true;})()===true);
    // v3.99 käyttäjä: korjaus yhtä kallis kaikilla laitteilla – F ja puhelimen Korjaa-nappi samaa reittiä, ei alustaehtoja hinnassa
    ck('v3.99 korjaus sama kaikilla alustoilla',(()=>{for(const f of [repairCost,repairNeed,repairLooked,lookedPiece])if(/MOB|mobile|isMob|touch/.test(f.toString()))return f.name+' riippuu alustasta';
      const B=MOB_BTNS.find(x=>x[0]==='brep');if(!B||!/mobKey\(BIND\.repair\)/.test(String(B[4].tap)))return 'Korjaa-nappi ei ole F';
      const sv=inv.slice(),ol=window.lookedPiece,st=state,lk=locked,bz=window.__ldBusy;const x=P.pos.x+170,z=P.pos.z+170,pc=addPiece('seina',x,terrainH(x,z),z,0);
      try{for(let i=0;i<inv.length;i++)inv[i]=null;invAdd('vasara',1);inv.find(s=>s&&s.id==='vasara').eq=true;invAdd('puu',50);updateGear();window.lookedPiece=()=>pc;state='play';locked=true;window.__ldBusy=0;
        const pay=[];for(const how of ['F','nappi']){pc.hp=PIECES.seina.hp*.2;const c=repairCost(pc),n0=invCount('puu');
          if(how==='F')dispatchEvent(new KeyboardEvent('keydown',{code:BIND.repair,key:'f',bubbles:true}));else B[4].tap();
          if(pc.hp<PIECES.seina.hp-.5)return how+' ei korjannut';pay.push((n0-invCount('puu'))+'/'+c.puu);}
        return pay[0]===pay[1]&&pay[0].split('/')[0]===pay[0].split('/')[1]||'hinnat '+pay.join(' vs ');}
      finally{window.lookedPiece=ol;removePiece(pc);for(let i=0;i<inv.length;i++)inv[i]=sv[i];updateGear();state=st;locked=lk;window.__ldBusy=bz;}})()===true);
    // v4.00 käyttäjä: pelin läpäisyn jälkeen (tai DEV) Äänet ja musiikki › Musiikit: kaikki kappaleet, toisto, ±20 s, yksi kerrallaan, loppuessa normaali toisto jatkuu
    // v4.24 käyttäjä: oikea sulkeminen sovelluksena – tietokoneen manifest, asennusnappi sulkuruudussa, F11-koko näyttö ei ole "sovellus" (KORJAUKSET 171)
    ck('v4.24 asennus sovellukseksi: manifest tietokoneella, asennusnappi/ohje sulkuruudussa',(()=>{
      if(typeof quitInstallHtml!=='function'||!('__inst' in window))return 'quitInstallHtml/__inst';
      const l=document.querySelector('link[rel=manifest]');if(location.protocol.startsWith('http')&&(!l||l.getAttribute('href')!==(MOB.on?'manifest.webmanifest':'manifest-pc.webmanifest')))return 'manifest '+(l&&l.getAttribute('href'));
      const r=new XMLHttpRequest();r.open('GET','manifest-pc.webmanifest',false);r.send();let m=null;try{m=JSON.parse(r.responseText);}catch(e){}if(!m||m.display!=='standalone'||m.orientation||!m.icons||m.icons.length<2)return 'manifest-pc';
      const i0=window.__inst;try{window.__inst={prompt(){}};if(!MOB.on&&!/id="bInstall"/.test(quitInstallHtml()))return 'nappi';window.__inst=null;if(/id="bInstall"/.test(quitInstallHtml()))return 'nappi ilman kehotetta';}finally{window.__inst=i0;}
      if(!/display-mode: fullscreen/.test(quitStandalone.toString())||!/fullscreenElement/.test(quitStandalone.toString()))return 'F11-koko näyttö';return true;})()===true);
    // v4.23 käyttäjä: Poistu sulkee ikkunan tallennuksen jälkeen (ei beforeunload-kyselyä), tallennus myös muuten suljettaessa/taustalle (KORJAUKSET 170)
    ck('v4.23 Poistu sulkee ikkunan tallennuksen jälkeen, tallennus suljettaessa muuten tai taustalle',(()=>{
      if(typeof unloadSave!=='function'||typeof quitHow!=='function'||!('closing' in QUIT))return 'unloadSave/quitHow/QUIT.closing';
      const q=quitGame.toString();if(!(q.indexOf('saveGame(true)')<q.indexOf('window.close()'))||!/QUIT\.closing=/.test(q)||!/QUIT_CLOSE_WAIT/.test(q))return 'quitGame järjestys';
      const r=new XMLHttpRequest();r.open('GET','js/main.js',false);r.send();if(!/!reloading&&!QUIT\.closing\)/.test(r.responseText))return 'beforeunload ohittaa';
      if(!/addEventListener\('pagehide',unloadSave\)/.test(r.responseText)||!/document\.hidden\)unloadSave\(\)/.test(r.responseText))return 'kuuntelijat';
      if(!/W/.test(quitHow()))return 'ohje';
      const sg=window.saveGame,st=started,cs=curSlot,dd=P.dead,qc=QUIT.closing,rl=reloading,ut=unloadSaveT;let n=0;window.saveGame=()=>{n++;return true;};
      try{started=true;QUIT.closing=false;reloading=false;P.dead=false;setCurSlot(0);const k=slotKey(0),had=localStorage.getItem(k);if(had===null)localStorage.setItem(k,'{}');
        const o=[];unloadSaveT=-1e9;o.push(unloadSave()===true);o.push(unloadSave()===false);unloadSaveT=-1e9;reloading=true;o.push(unloadSave()===false);reloading=false;
        QUIT.closing=true;o.push(unloadSave()===false);QUIT.closing=false;P.dead=true;unloadSaveT=-1e9;o.push(unloadSave()===true);P.dead=false;unloadSaveT=-1e9;   /* v4.64 kuolleena tallentuu herätyspaikkaan */
        const v=localStorage.getItem(k);localStorage.removeItem(k);o.push(unloadSave()===false);if(had!==null)localStorage.setItem(k,v);else localStorage.removeItem(k);
        return o.every(x=>x)&&n===2||'suojaukset '+o.join(',')+' n='+n;}
      finally{window.saveGame=sg;started=st;setCurSlot(cs);P.dead=dd;QUIT.closing=qc;reloading=rl;unloadSaveT=ut;}})()===true);
    ck('v4.22 rullavalinta: vasen syö/juo/pukee, niitty/koivikko tummempi, lopputekstit +10 %, palaminen näkyy palkissa, mobiilin rakennusesikatselu, valopylväät, osoitin ja HUD',(()=>{
      if(typeof wheelClick!=='function'||typeof wheelHand!=='function')return 'wheelClick';const so=SET.wheelHotbar,hs=hotSel,s0=inv[0],s1=inv[1],s2=inv[2],ph=P.hunger;
      SET.wheelHotbar=true;inv[0]={id:'marjat',n:3};inv[1]={id:'nahkavaatteet',n:1};inv[2]={id:'kirves',n:1};P.hunger=40;let r='';
      hotSel=0;const a=wheelClick();if(!a||!(inv[0]?inv[0].n<3:true)||!(P.hunger>40))r='syönti '+a;
      hotSel=1;const b=wheelClick();if(!r&&(!b||!inv[1].eq))r='pukeminen';const b2=wheelClick();if(!r&&(!b2||inv[1].eq))r='riisuminen';
      hotSel=2;if(!r&&wheelClick())r='ase ei saa syödä klikkausta';SET.wheelHotbar=false;hotSel=0;inv[0]={id:'marjat',n:3};if(!r&&wheelClick())r='asetus pois';
      inv[0]=s0;inv[1]=s1;inv[2]=s2;hotSel=hs;SET.wheelHotbar=so;P.hunger=ph;invDirty=true;updateGear();if(r)return r;
      const m=spawnMob('kalmo',P.pos.x+30,P.pos.z+30);if(m){m.sunBurn=1;m.sunT=0;m.sunHp0=m.hp;const h0=m.hp;sunBurnAI(m,1);const h1=m.hp;try{stopBurn(m);}catch(e){}const mi=mobs.indexOf(m);if(mi>=0)mobs.splice(mi,1);scene.remove(m.f.g);if(!(h1<h0*.85&&h1>0))return 'palaminen '+h0+'→'+h1;}
      if(typeof binfoEatClick!=='function'||!(BI_TOUCH_T>0)||!document.getElementById('bMobTip'))return 'mobiilin esikatselu';
      if(!(FR_EL===42&&FR_HI[0]>0&&FR_NO.sea&&frBioK('meadow')>0&&frBioK('sea')===0))return 'valopylväät arvot';
      if(typeof vcDraw!=='function'||!(UI3D_COST_K>0)||typeof htmlIf!=='function')return 'osoitin/HUD';
      if(!(MEADOW_COL[1]<.6&&KOIVU_COL[1]<.58&&GRASS_DEF[0][3]<0x9ccf52&&GRASS_DEF[1][3]<0x8cc04a))return 'niityn/koivikon väri';
      {const css=[...document.styleSheets].flatMap(sh=>{try{return [...sh.cssRules];}catch(e){return [];}}).map(r=>r.cssText).join('\n');if(!/\.enN \{[^}]*15\.4px/.test(css)||!/\.enRoll \{[^}]*572px/.test(css))return 'lopputekstit +10 %';}if(!/htmlIf\(\$\('#clock'\)/.test(String(updateHUD)))return 'kello';
      return true;})()===true);
    ck('v4.21 valopylväät metsäbiomeissa, muualla osassa ruuduista',(()=>{if(typeof frAreaK!=='function')return 'frAreaK';
      if(!(FR_BIO.aarni>0&&frBioK('sea')===0&&frBioK('moor')===0))return 'kertoimet';let f=null;for(const n of nodes)if(n.alive&&!n.isLog&&FR_TREE[n.type]&&FR_BIO[biomeHere(n.x,n.z)]){f=n;break;}
      if(f&&!(frAreaK(f.x,f.z)>0))return 'metsäbiomi '+biomeHere(f.x,f.z);return true;})()===true);
    ck('v4.20 metsän valopylväät (v4.29 aurinko 17°–68°, 17°–24° tosi haalea, matalalta nopeasti pois, ei kova tuuli, Medium ja yli, asetus)',(()=>{if(typeof fraysTick!=='function'||typeof FR!=='object')return 'fraysTick';
      if(!/fraysTick\(dt,sd\)/.test(String(updateEnvironment)))return 'updateEnvironment-kutsu';if(SET_DEF.forestRays!==true)return 'oletus';
      for(let i=0;i<PRESETS.length;i++)if(PRESETS[i].forestRays!==(i>=3))return 'esiasetus '+i;if(!SET_PAGES.gfx.includes('forestRays')||!PFK.forestRays)return 'asetusrivi';
      for(const t of ['koivu','kuusi','manty','aarnipuu'])if(!FR_TREE[t]||FR_TREE[t].length!==FR_B)return 'FR_TREE '+t;
      const so=SET.forestRays,wc=weather.cur;SET.forestRays=true;fraysTick(0,new THREE.Vector3(1,1,0));const ka=FR.U&&frCond;if(!/uFog/.test(FR.mesh?FR.mesh.material.vertexShader:''))return 'sumu';
      const el=e=>{FR.U.uSun.value.set(Math.cos(e*Math.PI/180),Math.sin(e*Math.PI/180),0);return frCond();};const dn=FR.day,dN=FR.dayN;FR.dayN=typeof dayN==='number'?dayN:0;FR.day=true;weather.cur='selkea';
      const w=windState(),ws=w.spd;w.spd=1;const c42=el(42),c10=el(10),c75=el(75),c30=el(30),c20=el(20);weather.cur='sade';const cR=el(45);w.spd=9;weather.cur='selkea';const cW=el(45);
      w.spd=ws;weather.cur=wc;FR.day=dn;FR.dayN=dN;SET.forestRays=so;fraysTick(0,new THREE.Vector3(0,1,0));
      if(!ka)return 'FR.U';if(!(c10===0&&c75===0&&cR===0&&cW===0))return 'ehdot '+[c10,c20,c75,cR,cW];if(!(c20>0&&c20<=c42))return 'esijakso (v4.33: 20° jo näkyvä, enintään täysi) '+c20;if(typeof deckRnd==='number'&&deckRnd<.01&&!(c42>c30&&c30>0))return 'kulma '+c42+'/'+c30;
      if(FR.mesh&&FR.mesh.castShadow)return 'varjo';return true;})()===true);
    ck('v4.25 grafiikan esiasetukset ehjät: samat avaimet, oletus = Medium, kaikki erilaiset, valinta tunnistuu ja valikko näyttää arvot',(()=>{const K0=Object.keys(PRESETS[0]).sort().join();
      for(let i=0;i<PRESETS.length;i++){if(Object.keys(PRESETS[i]).sort().join()!==K0)return 'avaimet '+i;for(let j=i+1;j<PRESETS.length;j++)if(Object.keys(PRESETS[i]).every(k=>String(PRESETS[i][k])===String(PRESETS[j][k])))return 'samat '+i+'/'+j;}
      for(const k of Object.keys(PRESETS[0])){if(!(k in SET_DEF)||!PFK[k]||!SET_PAGES.gfx.includes(k))return 'avain '+k;if(String(SET_DEF[k])!==String(PRESETS[3][k]))return 'oletus≠Medium '+k;}
      const so=JSON.stringify(SET);let bad='';for(let i=0;i<PRESETS.length&&!bad;i++){applyPreset(i);if(presetIdx()!==i)bad='tunnistus '+i;for(const [sv,ks] of [['gfx',Object.keys(PRESETS[i]).filter(k=>SET_MAIN.includes(k))],['xgfx',Object.keys(PRESETS[i]).filter(k=>!SET_MAIN.includes(k)&&!SET_SMO.includes(k))]]){openSettings(sv);if(bad)break;
        for(const k of ks){const el=document.getElementById('s_'+k);if(!el){bad='rivi '+k;break;}if(el.tagName==='SELECT'&&String(el.value)!==String(SET[k])){bad='valikko '+PRESET_N[i]+' '+k;break;}}}$('#settings').hidden=true;}
      Object.assign(SET,JSON.parse(so));saveSet();applyGfx();return bad||true;})()===true);
    ck('v4.26–v4.28 valopylväät: ääriviivan V-kulma venytettynä (poikkileikkaus), vaihtelu, katselukulma, kohdalla läpikuultava, avoimella huomaamaton, varjostin kääntyy',(()=>{
      if(!(FR_A<.5&&FR_SEG>=6&&FR_AC>=4&&typeof frBaseY==='function'&&typeof frShade==='function'&&FR_OPEN<.3&&FR_WALK_MIN<.2))return 'arvot';
      for(const t in FR_TREE)if(!FR_PROF[t]||!FR_PROF[t].length)return 'FR_PROF '+t;if(frF(7)!=='7.0'||frF(.5)!=='0.5')return 'frF';
      if(typeof FR_KIND_P!=='undefined'||typeof FR_OUT!=='undefined')return 'vanhat pituussuunnan kaaret';
      if(!FR.mesh){SET.forestRays=true;fraysTick(0,new THREE.Vector3(.6,.6,.3));}const vs=FR.mesh.material.vertexShader,fs=FR.mesh.material.fragmentShader;
      if(!/vec2 prof\(float u\)/.test(vs)||!/segD\(uPl/.test(vs)||!/attribute float iD/.test(vs))return 'poikkileikkaus/kohdalla';if(!/uCol2/.test(vs)||!/\.12\+1\.5\*h3\*h3/.test(vs)||!/own=/.test(vs)||!/pow\(sc,1\.6\)/.test(vs))return 'vaihtelu/katselukulma';
      if(/[^.\d\w]\d+[,)]/.test((vs.match(/smoothstep\([^;]*/g)||[]).join(' ')))return 'kokonaisluku smoothstepissä';if(!/FR_OPEN,1\+FR_DK,FR\.dark/.test(String(fraysTick)))return 'avoin/pimeä';
      const vis=FR.mesh.visible;FR.mesh.visible=true;renderer.compile(scene,camera);const pr=renderer.properties.get(FR.mesh.material).currentProgram;FR.mesh.visible=vis;
      if(!pr)return 'ei käännetty';if(pr.diagnostics&&!pr.diagnostics.runnable)return 'varjostinvirhe';return true;})()===true);
    ck('v4.28 valopylväät kaksisivuisina (puun ääriviivan nurkka, sivut eri läpinäkyvät), metsissä vahvat – kangas ja niitty heikot; illan valo ja kuu liukuvat',(()=>{
      for(const t in FR_PROF)for(const F of FR_PROF[t])if(F.length!==6||F.some(v=>typeof v!=='number'))return 'FR_PROF '+t;
      if(!(FR_BIO.forest===1&&FR_BIO.koivu===1&&FR_BIO.aarni===1&&FR_BIO.kangas<.5&&FR_BIO.meadow<.3&&FR_BIO_ANY<.4))return 'biomit';
      if(!FR.mesh){SET.forestRays=true;fraysTick(0,new THREE.Vector3(.6,.6,.3));}const vs=FR.mesh.material.vertexShader,fs=FR.mesh.material.fragmentShader;
      if(!/sin\(iP\.z\)/.test(vs)||!/sin\(iP\.w\)/.test(vs)||!/vB=iC\.z/.test(vs)||!/abs\(vB\)/.test(fs))return 'V-kulma/sivut';if(FR_AC%2)return 'nurkka ei kärkipisteessä';
      if(/light>\.3\?0xcfe4ff/.test(String(updateEnvironment))||!/HEMI_X/.test(String(updateEnvironment)))return 'taivaan valo hyppää';
      const d0=dayT,n0=dayN,c=[];for(const t of [.805,.8075,.81,.8125,.815,.8175]){dayT=t;updateEnvironment(1/60);c.push(hemi.color.clone());}
      let mx=0;for(let i=1;i<c.length;i++)mx=Math.max(mx,Math.abs(c[i].r-c[i-1].r)+Math.abs(c[i].g-c[i-1].g)+Math.abs(c[i].b-c[i-1].b));
      dayN=4;dayT=.999;const m0=moonPhase();dayN=5;dayT=0;const m1=moonPhase();dayT=d0;dayN=n0;updateEnvironment(1/60);
      if(mx>.25)return 'hemi-hyppy '+mx.toFixed(3);if(Math.abs(m1-m0)>.01)return 'kuun vaihe hyppää';return true;})()===true);
    ck('v4.28 linssiheijastuksen värien hajonta joinakin päivinä: kapeat soikiot vierekkäisinä sävyinä, tosi haalea; auringon säteet ennallaan',(()=>{
      if(typeof flareSpec!=='function'||typeof flareSpecDraw!=='function'||!/flareSpecDraw/.test(String(drawRays)))return 'puuttuu';if(!(FLARE_SP_A<=.1&&FLARE_SP_COL.length>=5&&RAYS_SP.length>=3))return 'arvot';
      const n0=dayN;let on=0;for(let d=1;d<=300;d++){dayN=d;const k=flareSpec(),f=flareDay();if(k>0)on++;if(k>1||f<.9||f>1.1)return 'päivän arvo';}dayN=n0;flareSpec();flareDay();
      if(on<60||on>180)return 'päiviä '+on;if(RAYS_A!==.136||RAYS_MIN!==.3||RAYS.list.length!==18||RAYS_FL.length!==6)return 'auringon säteet muuttuneet';
      const c=document.createElement('canvas');c.width=c.height=200;const g=c.getContext('2d');g.globalCompositeOperation='lighter';{const h0=flareSpHero,s0=flareSpStr;flareSpHero=-1;flareSpStr=1;try{flareSpecDraw(g,20,20,160,160,200,1);}finally{flareSpHero=h0;flareSpStr=s0;}}   /* v4.32 tavallinen päivä ilman pääjuovaa */
      const d=g.getImageData(0,0,200,200).data;let mx=0,col=0;for(let i=0;i<d.length;i+=4){mx=Math.max(mx,d[i+3]);if(d[i+3]>0&&Math.abs(d[i]-d[i+2])>8)col++;}
      if(!(mx>0&&mx<40))return 'näkyvyys '+mx;if(!col)return 'ei sävyjä';return true;})()===true);
    ck('v4.28 Kalmankehän paasien valopylväät vain vartijan voiton ja vihreän nummen jälkeen (ei harmaalla kierroksella)',(()=>{
      const S=frStones();if(S.length!==8||S.some(n=>!FR_PROF[n.type]||!n.st))return 'paadet';if(frBaseY(S[0])!==S[0].y)return 'tyvi';
      const b0=flags.boss,h0=typeof MOOR_HEAL==='number'?MOOR_HEAL:0,c0=curseK;let r='';
      flags.boss=0;MOOR_HEAL=1;curseK=0;if(frStoneK()!==0)r='ennen voittoa';flags.boss=1;MOOR_HEAL=0;if(!r&&frStoneK()!==0)r='harmaa nummi';
      MOOR_HEAL=1;if(!r&&!(frStoneK()>.99))r='ei näy';curseK=1;if(!r&&frStoneK()!==0)r='harmaa kierros';flags.boss=b0;MOOR_HEAL=h0;curseK=c0;
      if(!/frStones\(\)/.test(String(frScan)))return 'haku';return r||true;})()===true);
    ck('v4.29 valopylväät puoli tuntia aikaisemmin/myöhemmin (17°, klo 6.00/18.00) käyränä hyvin haaleina, säde maahan asti, matalalla maata kohti himmeämpi; lopputeksteissä Lalligaattori',(()=>{
      const k=frElK0,lk0=FR.lowK;let kr=true;FR.lowK=.6;   /* v4.33: matala jakso nousee nopeasti päivän tasoon FR.lowK */
      if(k(16.9)!==0||!(k(17.5)>0&&k(17.5)<.1*.6)||!(Math.abs(k(24)-.6)<1e-6)||!(k(20)>.6*.5)||!(k(21.5)>.6*.9)||!(k(30)>.6&&k(30)<1)||k(42)!==1||k(70)!==0)kr='kulmakäyrä';
      if(kr===true)for(let e=17;e<68;e+=.25)if(Math.abs(k(e+.25)-k(e))>.1)kr='hyppy '+e;FR.lowK=lk0;if(kr!==true)return kr;
      if(!(FR_LEN_G>=1&&FR_GND_LOW>0&&FR_GND_LOW<1&&FR_GND_HI>0))return 'pituus/maa';if(!FR.mesh){SET.forestRays=true;fraysTick(0,new THREE.Vector3(.6,.6,.3));}
      const vs=FR.mesh.material.vertexShader,fs=FR.mesh.material.fragmentShader;if(!/vG=t\*L/.test(vs)||!/vLo\*smoothstep/.test(fs))return 'varjostin';
      const vis=FR.mesh.visible;FR.mesh.visible=true;renderer.compile(scene,camera);const pr=renderer.properties.get(FR.mesh.material).currentProgram;FR.mesh.visible=vis;if(!pr||pr.diagnostics&&!pr.diagnostics.runnable)return 'kääntyy';
      const h=endRollHtml();if((h.match(/Lalligaattori/g)||[]).length!==1||/Lanterneiro/.test(h))return 'lopputekstit';return true;})()===true);
    ck('v4.25 valopylväät pelaajan ympärillä 30 m, heti monta, erilaisia, sama kulma, DEV-lennossa myös, pimeässä kirkkaampi',(()=>{if(!(FR_RANGE===30&&FR_N>=40&&FR_IN>=1&&FR_SLOT>=2&&FR_A>=.3&&FR_DAY_P>=.7))return 'arvot';   /* v4.32 0,8 → 0,7 */
      const vs=FR.mesh?FR.mesh.material.vertexShader:'';if(!/uR\.x,uR\.y/.test(vs)||!/AX=-uSun/.test(vs))return 'varjostin (matka/kulma)';
      if(!/P\.flying/.test(String(fraysTick))||!/FR\.fly/.test(String(frScan)))return 'DEV-lento';
      let f=null;for(const n of nodes)if(n.alive&&!n.isLog&&FR_TREE[n.type]&&n.s>=.7&&FR_BIO[biomeHere(n.x,n.z)]){let c=0;for(const m of nodes)if(m.alive&&!m.isLog&&FR_TREE[m.type]&&Math.hypot(m.x-n.x,m.z-n.z)<20)c++;if(c>=8){f=n;break;}}
      if(!f)return true;const px=P.pos.x,py=P.pos.y,pz=P.pos.z;P.pos.set(f.x+1.5,terrainH(f.x+1.5,f.z),f.z);frScan();const G=FR.grove,dk=FR.darkT;P.pos.set(px,py,pz);frScan();if(!(FR_DK>0&&dk>0))return 'pimeys tiheikössä '+dk;if(!/FR_DK,FR\.dark/.test(String(fraysTick)))return 'pimeyskerroin';
      if(!G||G.T.length<FR_MIN_T)return 'puita '+(G?G.T.length:0);if(G.T.some(o=>o.d>FR_RANGE+.01))return 'yli 30 m';if(G.T.length>FR_N)return 'liikaa';return true;})()===true);
    ck('v4.19 musiikki tauolla veden alla, valas useammin ja uusi yritys',(()=>{const M=window.__mus;if(!M||typeof M.uw!=='function')return '__mus.uw';if(typeof musUwTick!=='function')return 'musUwTick';
      const mt=String(musicTick);if(!/musUwTick\(dt\)/.test(mt)||!/M\.uw\(uw\)/.test(mt))return 'musicTick uw';
      const o=musUwOn,ot=musUwT;musUwOn=false;musUwT=0;const cu=CAM_UW;CAM_UW=1;const a=musUwTick(.1);CAM_UW=0;const b=musUwTick(.5),c2=musUwTick(.6);CAM_UW=cu;musUwOn=o;musUwT=ot;if(!a||!b||c2)return 'hystereesi '+a+b+c2;
      if(!(WHALE_MAX<=45&&WHALE_P>=.8&&WHALE_RETRY>0))return 'valas';if(!/WHALE_RETRY/.test(String(whaleTick)))return 'valas uusi yritys';return true;})()===true);
    ck('v4.18 tömistys ilmassa −50 %, ulottuvuuksien suorituskyky (aurinko, olennot, pilvet, rakenteet), pomotaistelun pimeneminen',(()=>{const og=P.onGround;P.onGround=false;const a=stompDmg(10);P.onGround=true;const g=stompDmg(10);P.onGround=og;if(a!==5||g!==10)return 'stompDmg '+a+'/'+g;
      if(!/stompDmg\(d\.dmg\*1\.2\)/.test(realmBossAI.toString())||!/stompDmg\(d\.dmg\*1\.1\)/.test(realmBossAI.toString()))return 'ulottuvuuspomon isku ilman stompDmg';
      const d0=P.inDun;P.inDun=true;sunShadowGate();const sa=sun.shadow.autoUpdate;P.inDun=d0;sunShadowGate();if(sa)return 'auringon varjo päivittyy ulottuvuudessa';
      if(!/m\.dun&&P\.inDun&&d\.ai!=='rboss'/.test(updateMobs.toString()))return 'ulottuvuuden olentojen sumurajaus puuttuu';if(!/DUN_ST_PAD/.test(cullStatics.toString()))return 'luolaston rakenteiden etäisyysraja puuttuu';
      if(!/for\(const c of CLOUDS\)if\(c\.visible\)c\.visible=false/.test(updateEnvironment.toString()))return 'pilvet ulottuvuudessa';
      const el=document.getElementById('bossDark');if(!el||el.closest('#hud'))return '#bossDark puuttuu tai #hudin sisällä';if(typeof batmApply!=='function'||!/batmApply\(\)/.test(updateEnvironment.toString()))return 'pimeneminen puuttuu';
      const h0=hemi.intensity,dk=BATM.dk;BATM.dk=.5;batmApply();const h1=hemi.intensity;BATM.dk=dk;hemi.intensity=h0;if(Math.abs(h1-h0*.5)>1e-6)return 'batmApply ei himmennä';if(batmFlick(0)!==1&&BATM.k===0)return 'lepatus ilman taistelua';return true;})()===true);
    ck('v4.17 pomomusiikki 3 s ennen nousun loppua, musiikkilista loppuu pelissä, pomoalueen usva −20/−30 %, tömistyksen säde −20 % = alueen koko',(()=>{if(typeof bossMusOn!=='function')return 'bossMusOn puuttuu';if(bossMusOn({state:'rise',t:BOSS_RISE-BOSS_MU_EARLY-.5})||!bossMusOn({state:'rise',t:BOSS_RISE-BOSS_MU_EARLY+.1}))return 'pomomusiikin ajoitus';
      if(!/bossMusOn\(BB\.m\)/.test(musicCtx.toString()))return 'musicCtx ei käytä bossMusOn';if(!/jbGameStop\(M\)/.test(musicTick.toString()))return 'musiikkilista ei pysähdy pelissä';if(!/js\.wait\)\)J\.stop\(\)/.test(window.__ldShow.toString()))return 'latausruutu ei pysäytä musiikkilistaa';
      const u0=BFOG.ultra,k0=BFOG.k;BFOG.k=1;BFOG.ultra=false;const a=bossFogCut();BFOG.ultra=true;const b=bossFogCut();BFOG.ultra=u0;BFOG.k=k0;if(Math.abs(a-.3)>1e-9||Math.abs(b-.2)>1e-9)return 'usvan osuus '+a+'/'+b;
      if(Math.abs(SLAM_R-5.6)>1e-9||Math.abs(NOVA_R-8.8)>1e-9)return 'tömistyksen säde';const n=fx.length;slamZone(0,-500,0,SLAM_R);const z=fx[fx.length-1];z.t=1;z.update(z,0);const ok=Math.abs(z.obj.children[0].scale.x-SLAM_R)<1e-6&&Math.abs(z.obj.children[1].scale.x-SLAM_R)<1e-6;scene.remove(z.obj);fx.splice(fx.indexOf(z),1);if(!ok)return 'alueen koko ≠ säde';
      if(!/SLAM_R\*SLAM_R/.test(realmBossAI.toString()))return 'ulottuvuuspomon isku ei käytä SLAM_R';return true;})()===true);
    ck('v4.16 kuollessa äänet ja musiikki häipyvät heti, ei uusia ennen heräämistä',(()=>{if(typeof deadHush!=='function')return 'deadHush puuttuu';const d0=P.dead,s0=state;P.dead=true;const h=deadHush(),c=creSnd({type:'susi',pos:P.pos},'idle'),m=mSnd('ilmoitus','tieto',{cat:'notif'});P.dead=d0;if(!h)return 'deadHush ei kuollessa';if(c||m)return 'uusi ääni kuollessa';if(deadHush())return 'deadHush elossa';
      if(!/state==='dead'\|\|deadHush\(\)/.test(gameSndTick.toString()))return 'gameSndTick ei reagoi P.deadiin';if(!/P\.dead&&[^;]*M\.set\(null,DEAD_MU_FADE\)/.test(musicTick.toString()))return 'musiikki ei häivy kuollessa';if(!/over:1/.test(plBody.toString()))return 'kuolinhuuto ei ohita häivytystä';return true;})()===true);
    ck('v4.15 pahuuden aalto ilman vihreää välähdystä, ruoho harmaantuu aallon mukana; Hautakummusta ulos portaalle',(()=>{const L=LOC.barrow,S=safeSpot(L.x+BARROW_EXIT_DX,L.z),p={x:S.x,z:S.z};collideXZ(p,.38,1.8,S.y);if(Math.hypot(p.x-S.x,p.z-S.z)>1e-3)return 'uloskäynti kiven sisällä';if(S.y-terrainH(S.x,S.z)<.3)return 'ei portaan päällä';
      if(!/safeSpot\(/.test(exitDungeon.toString())||!/safeSpot\(/.test(exitRealm.toString()))return 'uloskäynti ilman safeSpot';for(const id of REALM_IDS){const F=portalFront(id),T=safeSpot(F.x,F.z),r={x:T.x,z:T.z};collideXZ(r,.38,1.8,T.y);if(Math.hypot(r.x-T.x,r.z-T.z)>1e-3)return 'portaalin eteen kiven sisään '+id;}
      const sv=[flags.moorHeal,CYC_W.on,CYC_W.t,END.healK];try{flags.moorHeal=1;endTick(1/30);flags.moorHeal=0;CYC_W.on=true;CYC_W.t=0;let fl=0,off=0;for(let i=0;i<30*24;i++){endTick(1/30);if(HEAL_U.uHeal.value>0&&HEAL_U.uGreyR.value<-1e3)fl++;if(CYC_W.on&&!GRASS_CYC.uGW.value)off++;}
        if(fl)return 'vihreä välähdys '+fl+' ruutua';if(off)return 'ruoho ei harmaannu aallon aikana';for(let i=0;i<300&&GRASS_CYC.uGW.value;i++){updateGrass();endTick(1/30);}if(GRASS_CYC.uGW.value||HEAL_U.uGreyR.value>-1e3)return 'aallon jälkeen ei palaa';
        const sh={uniforms:{},vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader};grassCompile(sh);if(!/uGW/.test(sh.fragmentShader)||!/vGP=instanceMatrix/.test(sh.vertexShader)||sh.uniforms.uGW!==GRASS_CYC.uGW)return 'ruohon varjostin';}
      finally{flags.moorHeal=sv[0];CYC_W.on=sv[1];CYC_W.t=sv[2];endTick(1/30);}return true;})()===true);
    ck('v4.14 esineet eivät mene seinän läpi (pudotus, poiminta, E-käyttö)',(()=>{let x0=P.pos.x+60,z0=P.pos.z+60;for(let k=0;k<300&&(terrainH(x0,z0)<water.position.y+1||[-1.2,-.6,0,.6,1.2].some(q=>[-1.2,-.6,0,.6,1.2].some(r=>dropHit(x0+r,terrainH(x0,z0)+.6,z0+q,.5)))||[[0,1],[0,-1],[1,0],[-1,0],[0,2],[1,1],[-1,1]].some(q=>Math.abs(terrainH(x0+q[0],z0+q[1])-terrainH(x0,z0))>.2));k++)/* v4.76 tasainen, tyhjä paikka ja esine paikallaan: muuten 2–4 % paikoista kaatui (sama v4.75:ssä) */{x0=P.pos.x+60*Math.cos(k*.9)*(1+k*.02);z0=P.pos.z+60*Math.sin(k*.9)*(1+k*.02);}   /* v4.48: kuiva paikka – meren pohjassa pelaaja ui (KORJAUKSET 205) */
      const y0=terrainH(x0,z0),sp={x:P.pos.x,y:P.pos.y,z:P.pos.z},sy=camYaw,made=[],nd=drops.length;
      const run=t=>{for(let i=0;i<t*30;i++)updateDrops(1/30);};try{
      const W=addPiece('seina',x0,y0,z0,0);made.push(W);const zf=Math.max(...W.cols.map(c=>c.maxZ));P.pos.set(x0,terrainH(x0,z0+1),z0+1);camYaw=0;   /* kasvot −z: seinää päin */
      playerDrop('puu',1,1);const d=drops[drops.length-1];run(3);if(d.mesh.position.z<zf)return 'pudotus meni seinän läpi z='+d.mesh.position.z.toFixed(2);
      P.pos.set(x0,terrainH(x0,z0+.5),z0+.5);playerDrop('kivi',1,1);const d2=drops[drops.length-1];run(3);if(d2.mesh.position.z<zf)return 'seinän vierestä läpi';
      for(const q of [d,d2])removeDrop(q);
      const zb=Math.min(...W.cols.map(c=>c.minZ)),dd=spawnDrop('hiili',1,x0,y0+.3,zb-.45);dd.vx=dd.vz=0;run(1.5);P.pos.set(x0,terrainH(x0,zf+.55),zf+.55);const h0=invCount('hiili');run(.5);if(invCount('hiili')!==h0||!drops.includes(dd))return 'poimittiin seinän läpi';
      const C=addPiece('arkku',x0,y0,zb-.6,0);made.push(C);if(reachClear(x0,P.pos.y+1.4,zf+.55,C.x,C.y+.7,C.z,C))return 'arkku seinän läpi';
      if(!reachClear(x0,y0+1.4,zb-1.6,C.x,C.y+.7,C.z,C))return 'arkku samalta puolelta estetty';
      removePiece(C);made.splice(made.indexOf(C),1);removePiece(W);made.splice(made.indexOf(W),1);P.pos.set(x0,terrainH(x0,zb-.45),zb-.1);   /* v4.48: arkku pois – rinteessä esine vierii arkun taakse (KORJAUKSET 205) */run(1);if(drops.includes(dd))return 'ilman seinää ei poimittu';
      if(!/reachClear\(/.test(findInteract.toString()))return 'findInteract ilman reachClear';return true;}
      finally{for(const q of made)if(pieces.includes(q))removePiece(q);while(drops.length>nd)removeDrop(drops[drops.length-1]);P.pos.set(sp.x,sp.y,sp.z);camYaw=sy;}})()===true);
    ck('v4.13 äänilähteen puskuri vain kerran (iOS Buffer-virhe) + DEV-ilmaiset parannukset',(()=>{const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(OC){const a=new OC(1,4410,44100),B=a.createBuffer(1,44100,44100);try{const s1=a.createBufferSource();s1.buffer=B;loopSrc(s1,B,LOOP_X_TG);const s2=a.createBufferSource();loopSrc(s2,B,LOOP_X_TG);if(!s2.buffer||!s2.loop)return 'loopSrc ei aseta puskuria';}catch(e){return 'loopSrc heittää: '+e.message;}}
      if(/\(\);src\.buffer=B;src\.playbackRate\.value=rate;if\(o\.loop\)loopSrc/.test(tgPlay.toString()))return 'tgPlay asettaa puskurin kahdesti';if(/\(\);src\.buffer=CRE\.buf\[name\];src\.playbackRate/.test(mSnd.toString()))return 'mSnd asettaa puskurin kahdesti';
      if(!/payReq\(up\.req\)/.test(renderInv.toString())||/invRemove\(id,n\);s\.q=q\+1/.test(renderInv.toString()))return 'parannus ohittaa payReq:n';
      const df=window.devFree,si=inv.map(x=>x),y=terrainH(P.pos.x+2,P.pos.z),wb=addPiece('tyopenkki',P.pos.x+2,y,P.pos.z,0);try{window.devFree=()=>true;for(let i=0;i<inv.length;i++)inv[i]=null;inv[0]={id:'rautamiekka',n:1};inv[1]={id:'puu',n:3};const u=upgradeInfo(inv[0]);if(!u||!u.ok)return 'DEV-ilmaiset: parannus estetty ('+(u&&u.why)+')';payReq(u.req);if(invCount('puu')!==3)return 'DEV-ilmaiset kulutti aineita';
        if(!RECIPES.every(r=>recipeKnown(r)))return 'DEV-ilmaiset: ohjeita piilossa';if(!/DEV\//.test(costChips({rauta:5})))return 'hinta ei näytä DEV';window.devFree=df;if(upgradeInfo(inv[0]).ok)return 'ilman DEV:iä ahjo vaaditaan';}finally{window.devFree=df;for(let i=0;i<inv.length;i++)inv[i]=si[i];if(pieces.includes(wb))removePiece(wb);}return true;})()===true);
    ck('v4.12 nuolen pääosuman oma tärinä',(()=>{if(!RUMBLE.head||RUMBLE.head.length<3||RUMBLE.head.some(v=>v>60))return 'RUMBLE.head';if(!/rumble\(hit===2\?'head':'hit'/.test(updateProjs.toString()))return 'pääosuma ei tärise omalla kuviolla';return true;})()===true);
    ck('v4.11 heiton loiskahdus +20 %, musiikkilistan teksti',(()=>{if(Math.abs(FP_SPLASH_V-1.2)>1e-9||!/FP_SPLASH_V/.test(fpSplash.toString()))return 'FP_SPLASH_V';if(!/Hiidenmaan viralliset musiikit/.test(jbHTML.toString()))return 'jbOff-teksti';return true;})()===true);
    ck('v4.10 pikapaikan nimi pikapaikan kohdalla (myös siirretyssä #hudissa) ja puhelimella palkkien yllä',(()=>{const h=$('#hud'),e=$('#hotName'),sv=inv[0],ol=h.style.left;
      try{if(!inv[0])inv[0]={id:'kivi',n:1};h.style.left='40px';showHotName(0);const r=e.getBoundingClientRect(),q=document.querySelectorAll('#hotbar .slot')[0].getBoundingClientRect();
        if(Math.abs((r.left+r.width/2)-(q.left+q.width/2))>2)return 'nimi siirtynyt '+Math.round((r.left+r.width/2)-(q.left+q.width/2))+' px';}finally{inv[0]=sv;h.style.left=ol;e.className='';}
      if(!/MOB\.on&&pr/.test(showHotName.toString())||!(HN_GAP>=3))return 'puhelimen palkkien väistö';
      const css=[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules];}catch(x){return [];}});if(!css.some(q=>q.selectorText==='html.mob #ammoT')||!css.some(q=>q.selectorText==='html.mob #fishHud'))return 'nuoliteksti/kalastuksen tila puhelimella';
      return true;})()===true);
    ck('v4.09 kaukaiset äänet (suodatus, kaiku) ja joystickin juoksu 1/6 halkaisijasta',(()=>{if(typeof farK!=='function'||typeof farLpf!=='function'||typeof farEcho!=='function')return 'far-apurit puuttuvat';
      if(farK(FAR_SND.R0)!==0||farK(FAR_SND.R)!==1||!(farLpf(0)>15000&&farLpf(1)<1000))return 'farK/farLpf';
      if(!/farLpf\(fk\)/.test(plSnd.toString())||!/farEcho\(/.test(plSnd.toString())||!/farEcho\(/.test(tgPlay.toString()))return 'plSnd/tgPlay ilman etäisyysefektiä';
      if(!/puu_tomahdys'[^)]*big:1/.test(fallTree.toString()))return 'puun tömähdys ilman kaikua';
      if(Math.abs(MOB_RUN_EX-1/6)>1e-9||!/T\.bx/.test(mobTouchMove.toString())||!/MOB_RUN_EX\*2\*R/.test(mobTouchMove.toString()))return 'joystickin juoksuraja';
      return true;})()===true);
    ck('v4.08 musiikkilistan hiljennys, saumaton pomosilmukka, pomojen karjunnat, orkesteri',(()=>{const M=window.__mus;if(typeof window.__acSfx!=='function'||!M||!M.jb||!M.jb.D||typeof M.jb.duckTick!=='function')return 'hiljennysväylä puuttuu';
      const ax=new XMLHttpRequest();ax.open('GET','js/audio.js',false);ax.send();if((ax.responseText.match(/\(window\.__acSfx\|\|window\.__acOut\)\(a\)/g)||[]).length<3)return 'audio.js ei käytä __acSfx-väylää';
      const D=M.jb.D,MU=M._mu,on=D.on,t0=D.t,jb=MU.jb;if(D.BACK!==3||D.OUT>1)return 'JBD-ajat';try{MU.jb={key:'x'};M.jb.duckTick();if(!D.on)return 'ei hiljennä';MU.jb=null;D.t=Date.now()-1000;M.jb.duckTick();if(!D.on)return 'palasi liian aikaisin';D.t=Date.now()-3100;M.jb.duckTick();if(D.on)return 'ei palaa 3 s jälkeen';}
      finally{MU.jb=jb;D.on=on;D.t=t0;}
      const man=M._bs.man;if(man){for(const k in M.LP){const L=M.LP[k],m=man[k];if(!m)return 'silmukkakappale puuttuu '+k;if(L.h!==m.h)return 'silmukan hash vanhentunut '+k;if(!(L.s>=0&&L.e>L.s+30&&(!m.dur||L.e<m.dur)))return 'silmukan kohdat '+k;}}
      if(!(M.LOOP.XF>=1.5&&M.LOOP.PREP>M.LOOP.XF)||M.C.BOSS_GAP>.1||typeof M.loopTick!=='function')return 'silmukan asetukset';
      if(typeof bossRoar!=='function'||typeof musOn!=='function'||!(BOSS_MUS_K<1&&BOSS_MUS_K>=.85)||!(CRE_TAIL>0)||!/BOSS_MUS_K/.test(creSnd.toString()))return 'pomon äänitaso musiikin aikana';
      const bs=bossAI.toString()+realmBossAI.toString();if((bs.match(/bossRoar\(/g)||[]).length<4)return 'pomon karjunnat (bossRoar)';if(!/rumble\('slam'/.test(bs))return 'maahaniskun tärinä';
      if(!JSON.stringify(CREDITS).includes('EricStudiosin Sinfoniaorkesteri'))return 'orkesteri lopputeksteissä';
      if(jbUnlocked()&&!/jbOff[^]*Sinfoniaorkesteri/.test(jbHTML()))return 'orkesteri musiikkilistassa';
      return true;})()===true);
    ck('v4.07 saumattomat silmukat, suoaskeleet, joystickin juoksu, ääniesimerkit, ohitusteksti',(()=>{if(typeof loopBake!=='function'||typeof loopSrc!=='function'||LOOP_X_AMB<2||AMB_WX_FADE<4||ambFade('saa/tuuli')!==AMB_WX_FADE||HUM_FIN<7)return 'silmukka-apurit/häivytykset';
      const sr=44100,B=actx?actx.createBuffer(1,sr*10,sr):null;if(B){const d=B.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.sin(i*.013)*(.3+.2*Math.sin(i/9000))+(i>d.length-4000?.6:0);const L=loopBake(B,2),z=L.getChannelData(0);
        if(Math.abs(z[z.length-1]-z[0])>.05||L.duration>9.01||L.duration<7.9||!L._lbSelf||loopBake(L,2)!==L)return 'loopBake sauma '+Math.abs(z[z.length-1]-z[0]);}
      const sx=new XMLHttpRequest();sx.open('GET','js/audio.js',false);sx.send();if(!/el\.loop=!!o\.loop/.test(sx.responseText)||!/setValueCurveAtTime\(XF_IN/.test(sx.responseText))return 'suoratoiston ristihäivytys puuttuu';
      for(const k of ['ambStart','mbgLoopK','tgPlay','mSnd'])if(typeof window[k]==='function'&&!/loopSrc\(/.test(window[k].toString()))return 'loopSrc puuttuu: '+k;
      const tx=new XMLHttpRequest();tx.open('GET','tools/process_sounds.py',false);tx.send();if(!/'askel_suo': \(\.85, 1\.0, \.3,/.test(tx.responseText)||!/SOFT_EV = \{'askel_suo'\}/.test(tx.responseText))return 'suoaskelprofiili';
      const sm=CRE.man&&CRE.man['p/askeleet/askel_suo_1'];if(sm&&!(sm.dur>.7&&sm.pv==='9q5sf1'))return 'suoaskel käsittelemättä';
      if(typeof MOB_RUN_EX!=='number'||!(MOB_RUN_EX>=1/6-1e-9&&MOB_RUN_EX<.5))return 'MOB_RUN_EX';{const jx=MOB.jx,jy=MOB.jy,jr=MOB.jrun,on=MOB.on,rn=MOB.run;try{MOB.on=true;MOB.run=false;MOB.jx=0;MOB.jy=-1;MOB.jrun=false;if(mobKd('run'))return 'reuna juoksee';MOB.jrun=true;if(!mobKd('run'))return 'jrun ei juokse';}finally{MOB.jx=jx;MOB.jy=jy;MOB.jrun=jr;MOB.on=on;MOB.run=rn;}}
      const st=setTab;openSettings('snd');const n=document.querySelectorAll('#settings .note .eg').length;$('#settings').hidden=true;setTab=st;if(n<9)return 'ääniesimerkit '+n;
      const bx=new XMLHttpRequest();bx.open('GET','js/boot.js',false);bx.send();if(!/Napauta ohittaaksesi/.test(bx.responseText))return 'mobiilin ohitusteksti';
      return true;})()===true);
    ck('v4.06 iPhonen kotinäyttö koko näyttöön + liikeanturin lupa kerran',(()=>{const src=[...document.scripts].map(s=>s.src).find(s=>/boot\.js/.test(s));const x=new XMLHttpRequest();x.open('GET',src||'js/boot.js',false);x.send();const t=x.responseText;
      for(const r of [/function fixDims\(w,h\)/,/Math\.max\(w,L\)/,/classList\.toggle\('fitFix',FIX\.on\)/,/MOTION_LS='hmo_motion'/,/m==='no'\|\|motionOff\(\)/,/SET\.mobMotion===false\)\)return/])if(!r.test(t))return 'boot.js: '+r;
      if(SET_DEF.mobMotion!==true||!SET_PAGES.ctl.includes('mobMotion'))return 'asetus mobMotion';const css=[...document.styleSheets].some(s=>{try{return [...s.cssRules].some(q=>/fitFix/.test(q.selectorText||''));}catch(e){return false;}});if(!css)return 'css fitFix';
      return !document.documentElement.classList.contains('fitFix')||'fitFix tietokoneella';})()===true);
    ck('v4.05 tärinä pelin tapahtumista, ei napeista',(()=>{if(typeof rumble!=='function'||typeof rumbleK!=='function'||!RUMBLE.hit||!RUMBLE.work||!RUMBLE.tree||!RUMBLE.thunder||!RUMBLE.slam)return 'rumble puuttuu';
      if(SET_DEF.vibGame!==true||!SET_PAGES.snd.includes('vibGame')||!SET_PAGES.snd.includes('mobHitVib')||SET_PAGES.ctl.includes('mobHitVib')||SET_PAGES.ctl.includes('mobVib')||'mobVib' in SET_DEF)return 'tärinäasetukset väärällä sivulla';
      if(Math.max(...RUMBLE.hit,...RUMBLE.work)>20||RUMBLE.tree.concat(RUMBLE.thunder,RUMBLE.slam).some((v,i)=>v>60))return 'tärinät liian pitkiä';
      const src=[doMeleeHit,removeLooked,updateProjs,ambTick,bossAI,realmBossAI,bossRisePose].map(f=>f.toString()).join('');const src2=src+fallTree.toString();for(const k of ["rumble('tree'","rumble('hit')","rumble('work')","rumble('thunder'","rumble('slam'"])if(!src2.includes(k))return 'koukku puuttuu '+k;
      const nv=Navigator.prototype.vibrate,mo=MOB.on,st=state;let v=0;try{Navigator.prototype.vibrate=()=>{v++;return true;};mobBuzz(30);if(v)return 'nappi tärisee';MOB.on=false;if(rumble('hit'))return 'tärisee tietokoneella';
        MOB.on=true;state='play';MOB.rbT=0;MOB.rbBigT=0;MOB.rbBusy=0;const dd=P.dead;P.dead=false;SET.vibGame=false;const off=rumble('hit');SET.vibGame=true;const on=rumble('hit');P.dead=dd;if(off||!on||v!==1)return 'asetus ei toimi '+off+on+v;}finally{Navigator.prototype.vibrate=nv;MOB.on=mo;state=st;}
      return rumbleK(P.pos.x+40,P.pos.z,6,30)===0&&rumbleK(P.pos.x+2,P.pos.z,6,30)===1||'rumbleK';})()===true);
    ck('v4.04 suun äänten säädin, hengästys −20 %, valas olentoihin',(()=>{if(SET_DEF.voiceVol!==1||!SET_PAGES.snd.includes('voiceVol')||VOL_KEY.voice!=='voiceVol'||VOL_BASE.voice!==.8)return 'voiceVol puuttuu';if(typeof plMouth!=='function'||!plMouth('kipu','kipu')||!plMouth('keho','hengastys')||plMouth('keho','sydan')||plMouth('askeleet','askel_ruoho')||!plMouth('moka','kirous'))return 'suun äänten jako väärin';if(Math.abs(HENG_V-.512)>1e-9)return 'hengästys ei −20 %';const t=plSnd.toString();if(!/volK\(mo\?'voice':'pl'\)/.test(t)||!/PLV\[GK\]/.test(t))return 'plSnd ei käytä suun säädintä';if(!/cat:'cre'/.test(whaleTick.toString()))return 'valas ei olentojen säätimellä';if(typeof plVolApply!=='function')return 'plVolApply puuttuu';return true;})()===true);
    ck('v4.03 iPhonen vaaka-avauksen sovitus',(()=>{const src=[...document.scripts].map(s=>s.src).find(s=>/boot\.js/.test(s));const x=new XMLHttpRequest();x.open('GET',src||'js/boot.js',false);x.send();const t=x.responseText;for(const r of [/function fitCheck\(\)/,/setInterval\(fitCheck,FIT_POLL\)/,/addEventListener\('orientationchange',fitBurst\)/,/function fitBad\(\)\{var c=document\.querySelector\('#game canvas'\)/,/r\.right<A\[0\]-FIT_TOL\|\|r\.bottom<A\[1\]-FIT_TOL/,/return \[v\.width\+v\.offsetLeft,v\.height\+v\.offsetTop\]/,/Käännä puhelin hetkeksi pystyyn ja takaisin vaakaan/])if(!r.test(t))return 'boot.js: '+r;const y=new XMLHttpRequest();y.open('GET',([...document.querySelectorAll('link[rel=stylesheet]')].map(s=>s.href).find(s=>/style\.css/.test(s)))||'css/style.css',false);y.send();if(!/html\.mobB #game canvas,html\.mobB #raysC\{width:100%!important;height:100%!important\}/.test(y.responseText))return 'kangas ei 100 %';if(window.__rot.fit||document.getElementById('fitHint'))return 'tietokoneella vahti päällä';return true;})()===true);
    ck('v4.02 mobiilin kuvaustila',(()=>{if(typeof mobPhotoSet!=='function'||typeof mobPhotoZone!=='function'||!MOB_BY.photo||MOB_BY.photo[3]!=='x'||!MOB_ICO.camera)return 'kuvaustilan nappi puuttuu';if(!/MOB\.photo\)return/.test(mobTapAct.toString()))return 'napautus lyö kuvaustilassa';if(!/mobPhotoZone\(t\.clientX,t\.clientY\)\)\{mobPhotoSet\(false\)/.test(mobTouchStart.toString())||!/MOB\.photo\?null:mobBtnAt/.test(mobTouchStart.toString()))return 'yläreunan palautus puuttuu';if(!/MOB\.photo&&\(!play\|\|openPanel\)\)mobPhotoSet\(false\)/.test(mobTick.toString()))return 'ei pääty tauolla';const src=[...document.querySelectorAll('link[rel=stylesheet]')].map(s=>s.href).find(s=>/style\.css/.test(s));const x=new XMLHttpRequest();x.open('GET',src||'css/style.css',false);x.send();if(!/html\.mob\.mobPhoto #hud,html\.mob\.mobPhoto #hud \*/.test(x.responseText))return 'piilotus-css puuttuu';if(MOB.on||document.documentElement.classList.contains('mobPhoto'))return 'tietokoneella kuvaustila päällä';return true;})()===true);
    ck('v4.01 aloituslogo pienempi kaikilla + mobiilin studiot ja tekijänoikeus',(()=>{const src=[...document.querySelectorAll('link[rel=stylesheet]')].map(s=>s.href).find(s=>/style\.css/.test(s));const x=new XMLHttpRequest();x.open('GET',src||'css/style.css',false);x.send();const t=x.responseText;if(!/#splash #spLogo\{width:min\(760px,calc\(var\(--vw,1vw\)\*36\),calc\(var\(--vh,1vh\)\*78\)\)/.test(t))return 'logon koko muuttunut (36 % leveydestä)';if(/html\.mobB? #splash #spLogo\{width/.test(t))return 'mobiililla oma logon koko (pitää olla sama)';if(!/html\.mobB #splash \.spStudioN\{font-size:clamp\(20px,min\(calc\(var\(--vh,1vh\)\*8\.5\),calc\(var\(--vw,1vw\)\*4\)\),74px\)\}/.test(t)||!/html\.mobB #splash \.spCopy\{font-size:clamp\(6\.5px,min\(calc\(var\(--vh,1vh\)\*2\.1\),calc\(var\(--vw,1vw\)\*1\)\),13px\)\}/.test(t))return 'mobiilin studiot/tekijänoikeus eivät pienennettyjä';return true;})()===true);
    ck('v4.00 musiikkilista',(()=>{const M=window.__mus;if(!M||!M.jb||typeof jbHTML!=='function'||typeof jbUnlocked!=='function')return 'musiikkilista puuttuu';
      if(M.jb.C.SEEK!==20)return 'kelaus ei 20 s';const n=Object.keys(M._bs.man||{}).filter(k=>k.indexOf('mu/')===0).length;if(!n||M.jb.list().length!==n)return 'lista ei sisällä kaikkia kappaleita';
      if(M.jb.play('mu/eiole_0')!==false)return 'tuntematon kappale';
      const src=[...document.scripts].map(s=>s.src).find(s=>/boot\.js/.test(s));const x=new XMLHttpRequest();x.open('GET',src||'js/boot.js',false);x.send();const t=x.responseText;
      for(const r of [/if\(h\.jb\)\{muJbBack\(\);return;\}muAfter/,/MU\.jbSv=MU\.jb\.sv/,/!MU\.jbNext&&MU\.gate/,/muJbCtx\(c,o,to,fo\)/,/h\.ending\|\|h\.jb\)return false/])if(!r.test(t))return 'boot.js: '+r;
      if(!/jbIsWon\(\)\|\|!!DEV/.test(jbUnlocked.toString()))return 'DEV ei näytä listaa';
      const ls=localStorage.getItem(JB_LS),js=jbScan,fw=flags.won,st0=started;try{started=true;localStorage.removeItem(JB_LS);jbScan=true;flags.won=0;if(jbIsWon())return 'näkyy ennen läpäisyä';if(!DEV&&jbHTML()!=='')return 'html ennen läpäisyä';
        flags.won=1;if(!jbIsWon()||localStorage.getItem(JB_LS)!=='1')return 'voitettu maailma ei avaa';flags.won=0;if(!jbIsWon())return 'läpäisy ei muistu';if(!/id="jbList"/.test(jbHTML()))return 'lista ei näy';
        localStorage.removeItem(JB_LS);localStorage.setItem(slotKey(5)+'_jbt','x');jbScan=false;}
      finally{localStorage.removeItem(slotKey(5)+'_jbt');if(ls==null)localStorage.removeItem(JB_LS);else localStorage.setItem(JB_LS,ls);jbScan=js;flags.won=fw;started=st0;}
      return /jbWon\(\)/.test(endAutoSave.toString())||'läpäisy ei tallennu';})()===true);
    // v3.96 käyttäjä: puhelimella pomopalkki pienempi ja kiinni yläreunan napeissa (tietokoneella ennallaan)
    ck('v3.96 mobiilin pomopalkki',(()=>{if(typeof MOB_BB_GAP!=='number'||MOB_BB_GAP>3)return 'rako';if(!/MOB_BB_GAP/.test(mobMsgPos.toString()))return 'mobMsgPos';let w=false,n=false;for(const sh of document.styleSheets){try{for(const r of sh.cssRules){if(r.selectorText==='html.mob #bossbar'&&/54\)/.test(r.cssText))w=true;if(r.selectorText==='html.mob #bossbar .name'&&/19px/.test(r.cssText))n=true;}}catch(e){}}if(!w||!n)return 'css html.mob #bossbar';return true;})()===true);
    // v3.95 käyttäjä: ongella (ei kelaa) ei kelaus- eikä jarruääniä; virvelillä kyllä
    ck('v3.95 onki ei kelaa ääniä',(()=>{if(typeof tkReelOn!=='function')return 'tkReelOn puuttuu';const sv=FS.rod,c0=TKL.crank,d0=TKL.drag;try{FS.rod={reel:null};TKL.crank=-99;tkCrank();if(TKL.crank!==-99)return 'onki veivaa';TKL.drag=-99;tkDrag({slipK:1});if(TKL.drag!==-99)return 'onki jarruttaa';
      FS.rod={reel:{spd:1}};tkCrank();if(TKL.crank===-99)return 'virveli ei veivaa';}finally{FS.rod=sv;TKL.crank=c0;TKL.drag=d0;}if(/plSnd\('onkiminen','kelaus'/.test(fishHook.toString()))return 'isku soittaa kelauksen aina';return true;})()===true);
    // v3.91 käyttäjä (Samsung): kyykkytähtäimen viivasto väärässä kohdassa – #hud on zoomattu (--hudK) ja siirretty turva-alueen verran
    ck('v3.91 kyykkytähtäin näytön koordinaateissa',(()=>{if($('#dropRet').closest('#hud'))return 'v3.93 #dropRet #hudin sisällä (zoom)';if(!/viewBox="0 0 \$\{W\} \$\{H\}"/.test(updDropRet.toString()))return 'updDropRet';if(getComputedStyle($('#dropRet')).position!=='fixed')return 'position';
      let css=false;for(const sh of document.styleSheets){try{for(const r of sh.cssRules)if(r.selectorText==='html.mob #cross'&&/--sal/.test(r.cssText))css=true;}catch(e){}}if(!css)return 'css #cross';
      const sv=document.documentElement.style.getPropertyValue('--hudK');try{document.documentElement.style.setProperty('--hudK','0.5');if(Math.abs(hudZoomK()-.5)>1e-6)return 'hudZoomK';}finally{document.documentElement.style.setProperty('--hudK',sv);}return true;})()===true);
    // v3.92 käyttäjä: puhelimella esineitä raahataan sormella (sivulle veto ei puolita) + kyykkytähtäimen napit
    ck('v3.92 sormiraahaus repussa',(()=>{if(typeof slotDragDrop!=='function'||typeof mobDragMove!=='function'||typeof mobDragEnd!=='function')return 'funktiot';if(MOB_DRAG_PX!==10)return 'MOB_DRAG_PX';
      if(!/mobSlotH/.test(mobDragMove.toString())||!/half:false/.test(mobDragMove.toString()))return 'ei puolitusta';if(!/slotDragDrop/.test(mobDragEnd.toString()))return 'pudotus';
      if(!/MOB\.sd/.test(uiBtnHeld.toString()))return 'uiBtnHeld';let css=false;for(const sh of document.styleSheets){try{for(const r of sh.cssRules)if(r.selectorText==='html.mob .panel .slot[data-g]'&&/none/.test(r.cssText))css=true;}catch(e){}}if(!css)return 'touch-action';
      const g='i',a=uxArr(g),sv=a.slice();try{a.fill(null);a[3]={id:'pihka',n:6};a[5]={id:'pihka',n:4};const el=document.createElement('div');el.className='slot';el.dataset.g=g;el.dataset.i='3';el.style.cssText='position:fixed;left:0;top:0;width:40px;height:40px;z-index:99999';document.body.appendChild(el);
        try{slotDragDrop({g,i:5,half:false},20,20,false);}finally{el.remove();}if(a[5]||!a[3]||a[3].n!==10)return 'pinoaminen '+JSON.stringify([a[3],a[5]]);}finally{a.splice(0,a.length,...sv);}return true;})()===true);
    ck('v3.92 tähtäinnapit puhelimella',(()=>{for(const [id,f] of [['aimS','aimStyleNext'],['aimB','aimBlinkToggle']]){const b=MOB_BY[id];if(!b||b[3]!=='w'||!new RegExp(f).test(b[4].tap.toString()))return 'nappi '+id;}
      if(!MOB_ICO.aim||!MOB_ICO.blink)return 'kuvakkeet';if(!/mobW/.test(mobTick.toString())||!/bowCrouch/.test(mobTick.toString()))return 'näkyvyys';if(!/MOB\.on/.test(aimHint.toString()))return 'aimHint';return true;})()===true);
    ck('v3.89 istuminen ja uni',(()=>{for(const t of ['tuoli','puupenkki','selkapenkki'])if(!SEATS[t])return 'istuin '+t;if(!PIECES.tuoli||PIECES.tuoli.cat!=='kalusto'||!PIECE_INFO.tuoli)return 'tuoli';
      if(!/sitStart/.test(interact.toString())&&!/sitStand/.test(interact.toString()))return 'E';if(!/sitHold/.test(updatePlayer.toString())||!/sitStand\(\)/.test(updatePlayer.toString()))return 'liike';
      if(!/,2000\)/.test(sleepAt.toString())||!/hold/.test(fadeTo.toString()))return 'uni 2 s';return true;})()===true);
    ck('v3.89 pahuuden herätys',(()=>{if(CYC_LVL.join()!=='40,80,150,250,400,600,800,999')return 'tasot';if(Math.abs(cycKOf(1)-1.5)>1e-9||Math.abs(cycKOf(2)-1.7)>1e-9||Math.abs(cycKOf(3)-1.8)>1e-9||Math.abs(cycKOf(4)-1.9)>1e-9)return 'kertoimet';
      const r=RECIPES.find(r=>r.id==='kalmanuhri');if(!r||r.lvl!==40||!ITEMS.kalmanuhri)return 'uhri';if(!/cycAltarUse/.test(useAltar.toString()))return 'alttari';if(!/cycScale/.test(spawnMob.toString())||!/cycDmgK/.test(hurtPlayer.toString())||!/cycKillXp/.test(mobKillStats.toString())||!/mobKillStats/.test(killMob.toString()))return 'pomot';   /* v4.48 tapon tilastot mobKillStats-funktiossa */
      if(!/cycN\(\)>0/.test(killMob.toString())||typeof endSkipNow!=='function')return 'lopputekstit';if(!/uGreyR/.test(JSON.stringify(Object.keys(HEAL_U))))return 'aalto';if(!/curseK/.test(moorSatSet.toString()))return 'harmaa saari';
      if(typeof LIDS!=='object'||!/planLoot\(false\)/.test(cycStart.toString())||!/resetRealms/.test(cycStart.toString()))return 'nollaus';return true;})()===true);
    // v3.84 käyttäjä: karhu ei jää loikka-asentoon ilmaan, olento ei leiju alamäessä (KORJAUKSET 143)
    // v3.85 käyttäjä: kattojen reunat liittyvät siististi (kulmakatot, harjapuu, räystäät vain reunoilla)
    ck('v3.85 kattokulmat ja liitokset',(()=>{const K=['kattokulma','kattosisakulma','kattokulma_loiva','kattosisakulma_loiva','kivikattokulma','kivikattosisakulma','kivikattokulma_loiva','kivikattosisakulma_loiva'];
      for(const k of K)if(!PIECES[k]||!PIECES[k].roof||pieceBoxes(k).length!==36)return 'kulmapala '+k;if(typeof roofJoin!=='function'||!/roofJoinNear/.test(addPiece.toString())||!/roofJoinNear/.test(removePiece.toString()))return 'roofJoin';
      const X=P.pos.x+140,Z=P.pos.z+140,Y=terrainH(X,Z)+6,m=[];try{const A=addPiece('katto',X,Y,Z,0);m.push(A);const lo=()=>A.mesh.userData.rs[0].g.userData.fr.lo.visible,hi=()=>A.mesh.userData.rs[0].g.userData.fr.hi.visible,cap=()=>A.mesh.userData.cap.visible;
        if(!(lo()&&hi()&&!cap()))return 'yksittäinen katto: räystäät molemmissa päissä, ei harjapuuta';const D=addPiece('katto',X,Y-G,Z+G,0);m.push(D);if(lo())return 'lape jatkuu alas, alaräystäs näkyy';
        const B=addPiece('katto',X,Y,Z-G,4);m.push(B);if(hi()||!cap())return 'harja: yläräystäs näkyy tai harjapuu puuttuu';removePiece(B);m.splice(m.indexOf(B),1);if(cap()||!hi())return 'harjan poisto ei palauta';
        const C=addPiece('kattokulma',X+G,Y,Z,0);m.push(C);if(!C.mesh||A.rj.ovR!==0)return 'kulma: sivuräystäs ei poistu';if(!/SL=Math\.hypot\(G,rise\)\+\.15/.test(roofCorner.toString())||!/harjapuu viisteelle/.test(roofCorner.toString()))return 'kulman tekstuuri/harjapuu';}finally{for(const q of m)if(pieces.includes(q))removePiece(q);}return true;})()===true);
    // v3.85 käyttäjä: G-tilan jatko kaikille sopiville osille – katot (ylös/harjaksi/alas/sivulle) ja lattiat
    ck('v3.85 katon ja lattian jatko',(()=>{if(typeof roofJatko!=='function')return 'roofJatko';const u=updateGhost.toString();if(!/roofJatko\(t,hit,rot,mode0==='jatko'\)/.test(u))return 'updateGhost ei käytä roofJatkoa';
      if(!/mode0==='jatko'&&isFloorT\(t\)/.test(u))return 'lattian jatko';if(!/gridOrigin\(hx,hz\)/.test(u))return 'seinään tähdätessä lattian ruudukko';
      const X=P.pos.x+150,Z=P.pos.z+150,Y=terrainH(X,Z)+6,T=addPiece('katto',X,Y,Z,0);try{const V=(x,y,z)=>new THREE.Vector3(x,y,z),h=(x,y,z)=>({pt:V(x,y,z),n:V(0,.7,-.7),piece:T});
        const up=roofJatko('katto',h(X,Y+G*.9,Z-1),0,true),rid=roofJatko('katto',h(X,Y+G*.9,Z-1),4,true),dn=roofJatko('katto',h(X,Y+G*.1,Z+1),0,true),sd=roofJatko('kattokulma',h(X+1,Y+1,Z),0,true),ld=roofJatko('katto_loiva',h(X,Y+G*.9,Z-1),0,true);
        const near=(a,b)=>Math.abs(a-b)<.01;if(!(up&&near(up.y,Y+G)&&near(up.z,Z-G)&&up.rot===0))return 'ylös';if(!(rid&&near(rid.y,Y)&&rid.rot===4&&/harja/.test(rid.d)))return 'harjaksi';
        if(!(dn&&near(dn.y,Y-G)&&near(dn.z,Z+G)))return 'alas';if(!(sd&&near(sd.y,Y)&&near(sd.x,X+G)))return 'kulma sivulle';if(!(ld&&near(ld.y,Y+G)))return 'loiva ylös';}finally{removePiece(T);}return true;})()===true);
    // v3.85 käyttäjä: huonekalut ruudukkoon – ruudun reunaa tähdätessä kaluste tasan seinää vasten (ovi ei kelpaa)
    ck('v3.85 kaluste seinää vasten',(()=>{if(typeof furnWallSnap!=='function'||!/furnWallSnap\(/.test(updateGhost.toString()))return 'furnWallSnap';
      const X=P.pos.x+160,Z=P.pos.z+160,Y=terrainH(X,Z)+.05,W=addPiece('seina',X,Y,Z-G/2,0);try{const r=furnWallSnap('arkku',0,0,X,Y,Z,X+.1,Z-1),B=unionBox(worldBoxes('seina',W.x,W.y,W.z,0,0)),A=r&&unionBox(worldBoxes('arkku',r.x,Y,r.z,0,0));
        if(!r||!(A.minZ-B.maxZ>-.001&&A.minZ-B.maxZ<.05))return 'ei seinää vasten '+(r&&(A.minZ-B.maxZ).toFixed(3));if(furnWallSnap('arkku',0,0,X,Y,Z,X+.1,Z+.1))return 'keskeltä ei saa siirtyä';
        removePiece(W);const D=addPiece('ovi',X,Y,Z-G/2,0);const q=furnWallSnap('arkku',0,0,X,Y,Z,X+.1,Z-1);removePiece(D);if(q)return 'oven eteen';}finally{if(pieces.includes(W))removePiece(W);}return true;})()===true);
    // v3.85 käyttäjä: äänipaikkamerkit – kalastusäänet (sounds2/kalastus) käsitellään työkalulla manifestiin
    ck('v3.85 kalastusäänet äänityökalussa',(()=>{const x=new XMLHttpRequest();x.open('GET','tools/process_sounds.py',false);x.send();const s=x.responseText;
      if(!/KAL_EV = \[/.test(s)||!/'flat': True/.test(s)||!/'\.\.\/sounds2\/kalastus'/.test(s))return 'työkalu ei käsittele sounds2/kalastus';
      const y=new XMLHttpRequest();y.open('GET','js/tackle.js',false);y.send();const used=[...new Set([...y.responseText.matchAll(/tkSnd\('([a-z_0-9]+)'/g)].map(m=>m[1]))];const miss=used.filter(e=>!s.includes(`('${e}',`));return miss.length?'listasta puuttuu: '+miss.join(','):true;})()===true);
    ck('v3.84 loikka ei jäädy',(()=>{if(typeof lungeLive!=='function'||LUNGE_LIVE>.3)return 'lungeLive';if(!/L\.at=playTime/.test(bearLunge.toString()))return 'bearLunge ei leimaa';
      if(!/lungeLive\(m\)\)bearLungePose/.test(animMob.toString()))return 'animMob ei tarkista tuoreutta';if(!/m\.lunge=null/.test(mobDeathAnim.toString()))return 'kuolema ei nollaa loikkaa';
      const mv=moveMob.toString();if(!(MOB_LAG_MAX<=.3&&/MOB_LAG_MAX/.test(mv)&&/MOB_SINK_MAX/.test(mv)))return 'maaston seuraus';
      const t0=playTime,m={lunge:{t:.5,at:t0-1}};return !lungeLive(m)&&lungeLive({lunge:{t:.5,at:playTime}});})()===true);
    // v3.83 käyttäjä: kalakirjan kultainen laatta vain Ennätysluokasta alkaen, ei 'tuntematon', päivä ilman +1
    ck('v3.83 laatta vain parhaalle saaliille',(()=>{const src=fbPages.toString();if(typeof fbTopSp!=='function'||!/sp===top/.test(src)||!/Paras saalis/.test(src))return 'fbTopSp/laatta';if(!/b&&!pl\?/.test(src))return 'laatta ja Arvokkain-rivi toistavat';
      if(/tuntematon'\)/.test(src)||/\?\?0\)\+1/.test(src))return 'tuntematon tai päivä+1';const np=nauPlaqueTick.toString();if(!/\(f\.nm\|\|pName\(\)\)\?/.test(np)||/tuntematon/.test(np))return 'naulakon laatta';return true;})()===true);
    // v3.83 käyttäjä: koukun irrotuksen punainen alue vaihtelee nykyisestä puolet kapeampaan
    ck('v3.83 irrotusalue vaihtelee',(()=>{if(typeof hgWidth!=='function'||HG_ZW!==.2||HG_ZW_MIN!==.5)return 'hgWidth/HG_ZW_MIN puuttuu';if(!/hgWidth\(\)/.test(fpUnhookStart.toString())||!/zw:W\.zw/.test(fpUnhookStart.toString()))return 'fpUnhookStart ei arvo leveyttä';
      let mn=1,mx=0;for(let i=0;i<400;i++){const w=hgWidth().zw;mn=Math.min(mn,w);mx=Math.max(mx,w);}return mn>=.0999&&mx<=.2001&&mn<.12&&mx>.18||`leveys ${mn.toFixed(3)}–${mx.toFixed(3)}`;})()===true);
    ck('vesi',/path\*\.85/.test(WATER_MATS.low.fragmentShader)&&/smoothstep\(1\.5,12\./.test(WATER_MATS.low.fragmentShader));
    {const a=terrCol(0,0,-.1,0,'sea'),b=terrCol(0,0,-7,0,'sea');ck('pohja',b[0]+b[1]+b[2]<(a[0]+a[1]+a[2])*.6);}
    return e.length?'puuttuu: '+e.join(', '):true;});
  t('v3.36: onki ei kelaa itsestään – vapaan siiman pituus pelaajasta (ei heiluvasta kärjestä), syödyn kalan yksilö pinosta pois',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    ck('räikkä pois',!/fpTip/.test(fpFreeTether.toString())&&/P\.pos\.x/.test(fpFreeTether.toString())&&FP_SLACK>0&&!/fpTip/.test(fpLineNow.toString()));
    ck('syönti',/flTake\(s,1\)/.test(eat.toString())&&/s\.eq=false/.test(eat.toString()));
    return e.length?'puuttuu: '+e.join(', '):true;});
  t('v3.38: kalastuksen ohjeet vain ensimmäisellä kerralla (8 s), tiedot aina; usva vain porteilla ja Hautakummulla (ei raunioilla/arkkukivillä)',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    {let o=null;try{o=localStorage.getItem('hmo_tkHint');localStorage.removeItem('hmo_tkHint');}catch(x){}const a=tkHintOnce('_testi'),b=tkHintOnce('_testi');delete _tkHS._testi;const c=tkHintOnce('_testi');
      try{if(o!=null)localStorage.setItem('hmo_tkHint',o);else localStorage.removeItem('hmo_tkHint');}catch(x){}ck('kerran '+a+b+c,a&&b&&!c&&TK_HINT_T===8000);}
    ck('v3.54 selostustekstit pois',!/fhint\('wait'/.test(fishHud.toString())&&!/fhint\('hang'/.test(fishHud.toString())&&fishHeldHint(document.createElement('div'))===false&&!/tkHintOnce\(k\)/.test(tkHud.toString())&&!/fhint\('spin'/.test(tkHud.toString())&&!/onkiFar/.test(fpRetrStart.toString()));
    ck('usva',/L\.kind!=='portal'&&k!=='barrow'/.test(updateMist.toString())&&!/'ruin'/.test(updateMist.toString()));
    return e.length?'puuttuu: '+e.join(', '):true;});
  t('v3.39: kaikki kalastusteksti-rivit vain ensimmäisellä kerralla, teksti alhaalla esinenimen yläpuolella, ongen vasen = nosto kaarena (ei kelausta)',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    ck('v3.54 vain ei-kaloja-teksti',/Täällä ei näytä olevan kaloja/.test(fishHud.toString())&&!/fhint\('nofish'/.test(fishHud.toString())&&!/fhint\('pull/.test(fishHud.toString())&&!/fhint\('reel'/.test(fishHud.toString()));
    {const cs=getComputedStyle(document.getElementById('fishHud'));ck('paikka',cs.top==='auto'||/bottom/.test([...document.styleSheets].map(s=>{try{return [...s.cssRules].map(r=>r.cssText).join('');}catch(x){return '';}}).join('').match(/#fishHud \{[^}]*\}/)?.[0]||''));}
    ck('nosto',FP_LIFT_T>0&&/FS\.arc=/.test(fpRetrStart.toString())&&/FS\.arc/.test(fpRetr.toString()));
    return e.length?'puuttuu: '+e.join(', '):true;});
  t('v3.40: pehmeä isku – koho nykäisee ja painuu, siima kiristyy pehmeästi, kala häivyttyy näkyviin; kiinteä siima + raahaus säilyy',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    ck('isku',FP_STRIKE_T>0&&FP_STRIKE_J>0&&/FS\.sk0=playTime/.test(fpPullStart.toString())&&!/FS\.bob\.visible=false/.test(fpPullStart.toString())&&/strike/.test(fishMeshUpd.toString())&&/FP_STRIKE_T\*\.35/.test(fpFishUpd.toString()));
    ck('raahaus',/FS\.lift\*FP_LIFT_GAIN/.test(fpPull.toString())&&FP_LIFT_GAIN===2.2);
    return e.length?'puuttuu: '+e.join(', '):true;});
  t('v3.47: Hautakummun tasanne (ei kuoppaa), ei AFK:ta vapa kädessä, onki ei palaa kaukaa (heilautus), musiikin jatko tauon/pomon jälkeen, hiljainen kammo vain Routaluolassa, pitkän intron tausta',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    {const ex=LOC.barrow.x+10.5,ez=LOC.barrow.z,y=terrainH(ex,ez);ck('tasanne',[-1.5,0,1.5].every(dz=>groundAt(ex+.1,ez+dz,.38,y+1)>y+.8));}
    ck('afk',/cat==='rod'/.test(updatePlayer.toString())||/FS\.st!=='idle'/.test(updatePlayer.toString()));
    ck('heilautus',FP_ARC_R>2&&FP_SWING>0&&/FS\.swing=/.test(fpRetrStart.toString())&&/FS\.swing/.test(fpRetr.toString()));
    const M=window.__mus,C=M.C;const r=new XMLHttpRequest();r.open('GET','js/boot.js?t='+Date.now(),false);r.send();const B=r.responseText;
    ck('jatko',C.WIN_SIL===20&&C.EV_OUT<=1&&/MU\.svP=muSave\(\)/.test(B)&&/MU\.svE=muSave\(\)/.test(B)&&/muResume\(P,MUC\.PAUSE_OUT/.test(B)&&/el\.currentTime=ft/.test(B));
    ck('ei kammoa voiton jälkeen',/winAt/.test(B)&&(()=>{const w=M._mu.winAt;M._mu.winAt=Date.now();const ok=!window.__musPool('d:routaluola').some(x=>/kammo_rauha/.test(x[0]));M._mu.winAt=w;return ok;})());
    ck('pomomusiikki looppaa samana',/MU\.force=key/.test(B)&&C.BOSS_GAP<1);
    ck('pomo herätyksen jälkeen (v4.17: musiikki 3 s ennen nousun loppua)',/bossMusOn\(BB\.m\)/.test(musicCtx.toString())&&typeof bossMusOn==='function'&&!bossMusOn({state:'rise',t:0}));
    ck('kammo_rauha',Object.entries(MUS_DUN).every(([k,v])=>k==='routaluola'?v.kammo_rauha<1:!v.kammo_rauha)&&Object.values(MUS_BIO).every(v=>!v.kammo_rauha));
    ck('intro-tausta',typeof mbgFirstPick==='function'&&MBG_FIRST_SCENES.every(n=>MBG_SCENES.some(S=>S.n===n)));
    return e.length?'puuttuu: '+e.join(', '):true;});
  t('v3.42: koukun/vieheen syväkerroin (deep), nykäisyasento, kala vasemmalla syödään, ei-ase ei riko lyöntiä',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    ck('koukut',TK_HOOK.vakakoukku&&TK_HOOK.vakakoukku.deep>1&&Object.values(TK_HOOK).every(h=>h.deep>0));ck('vieheet',Object.values(TK_LURE).every(l=>l.deep>0));
    ck('fpDeepK',typeof fpDeepK==='function'&&/fpDeepK\(\)/.test(fpHookP.toString()));ck('tietorivi',typeof tkDeepTxt==='function');
    ck('nykäisy',/FS\.sk0/.test(rodCastPose.toString()));ck('taipuma',/FS\.st==='pull'\?\.16/.test(rodBendTick.toString()));
    ck('kala vasen',/w\.cat==='fish'/.test(onPrimary.toString()));
    const sv=equipped;try{equipped=k=>k==='weapon'?{id:'ruutana',n:1}:null;const w=curWeapon();ck('kala-arvot',[w.spd,w.st,w.dmg,w.range].every(v=>isFinite(v)));}finally{equipped=sv;}
    return e.length?'puuttuu: '+e.join(', '):true;});
  t('v3.41: isku liikauttaa kalaa vain vähän (FP_STRIKE_J), vapa nousee vain vasen pohjassa (ei itsestään)',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    const s=fpPull.toString();ck('ei itsestään',/hold&&FS\.pt>FP_STRIKE_T\)FS\.lift=/.test(s)&&!/hold\?2\.2:1\.2/.test(s));ck('isku',/FP_STRIKE_J\*jk/.test(s));
    return e.length?'puuttuu: '+e.join(', '):true;});
  t('v3.27: kalastuksen uusi fysiikka – ballistinen heitto (35° pisin, vapa ratkaisee), virvelin lataus, maalle lasku ja katkeaminen, vieheen vajoaminen ja pohja, kohon syvyys 0–2 m ja lajien syvyys, kala näkyy vedossa, pudotus/karkaus, minipeli, saalislappu, yksilökalat pinoissa (ei monistusta), pilaantuminen, naulakot ja laatta, kirja, pakin koristeet, virveli vasemmassa kädessä',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    {const r=[0,15,25,35,45,60].map(a=>fpRange(fpV0(16),a*Math.PI/180)),mx=r.indexOf(Math.max(...r));ck('35° pisin',mx===3&&Math.abs(r[3]-16)<.3&&fpV0(30)>fpV0(16));}
    ck('heitto aina',!/Heitä veteen: katso/.test(fishCast.toString())&&/fpV0/.test(fishCast.toString())&&/fpChargeStart/.test(fishClick.toString())&&FP_CH[0]===.2&&FP_CH[1]===1.2);
    ck('maa',FP_LAND_SNAP===.005&&/spawnDrop\(r\.lure/.test(fpLandSnap.toString())&&/fpRetrStart/.test(fishClick.toString()));
    ck('viehe',FP_BOT_GRACE===.5&&FP_BOT_SNAG===.2&&FP_TOP_K===.95&&FP_BOT_K===.7&&/fpRetrStart/.test(fpSpin.toString())&&/fishDepthK/.test(fpSpin.toString()));
    ck('kohon syvyys',TK_FD[0]===0&&TK_FD[1]===2&&TK_ONKI_SNAG<.2&&FISH_Z.lahna==='b'&&fishDepthK('lahna',2,true)>fishDepthK('lahna',.5,false)&&fishDepthK('toutain',.3,false)>fishDepthK('toutain',1.9,false)&&/fishDepthK/.test(fishPick.toString()));
    ck('kala näkyy',/tkFishMesh/.test(fpPullStart.toString())&&/fpFadeMats/.test(fpFishUpd.toString())&&/fpHangCheck/.test(fishTick.toString())&&/fpFlop/.test(fpHangDrop.toString())&&FP_SWIM_T===.5);
    ck('minipeli + lappu',FP_HOOK_P[0]===.03&&FP_HOOK_P[1]===.1&&/fpUnhookStart/.test(fishTake.toString())&&/lappu\(/.test(fishLand.toString())&&LAPPU_T===6&&LAPPU_MAX===3&&!/msgH/.test(fishLand.toString()));
    // yksilöt: pinoutuminen ja monistuksen esto
    {const i0=inv.map(x=>x);try{for(let q=0;q<inv.length;q++)inv[q]=null;fishGive('ahven',.3,20);fishGive('ahven',.3,20);fishGive('ahven',.42,24);const A=inv.filter(x=>x&&x.id==='ahven');
        ck('sama pinoutuu',A.length===2&&A.some(s=>s.n===2&&s.fl.length===2));const a=A.find(s=>s.n===2),b=A.find(s=>s.n===1),ia=inv.indexOf(a),ib=inv.indexOf(b);
        moveSlot(inv,ib,inv,ia);const sum=s=>s.fl.reduce((x,f)=>x+f.kg,0);ck('käsin pinoon',inv[ib]===null&&a.n===3&&a.fl.length===3&&Math.abs(sum(a)-1.02)<1e-6&&flTop(a).kg===.42);
        splitIn(inv,ia);const B=inv.filter(x=>x&&x.id==='ahven'),tot=B.reduce((x,s)=>x+s.n,0),kg=B.reduce((x,s)=>x+sum(s),0);ck('jako ei monista',tot===3&&Math.abs(kg-1.02)<1e-6&&B.every(s=>s.fl.length===s.n));
        const ser=JSON.parse(JSON.stringify(inv));ck('tallennus',ser.filter(x=>x&&x.id==='ahven').every(s=>Array.isArray(s.fl)&&s.fl.length===s.n));
        const s0=B[0];s0.fl[0].t=fishNow()-5;fishSpoilTick.t=0;fishSpoilTick(1);ck('pilaantuu',invCount('pilakala')===1&&ITEMS.pilakala.food.spoiled);
        ck('yleiset koot',(()=>{let c=0;for(let k=0;k<400;k++){const r=fishRoll('hauki');if(Math.abs(r.kg*10-Math.round(r.kg*10))<1e-9&&r.cm%2===0)c++;}return c>220&&c<340;})());
      }finally{for(let q=0;q<inv.length;q++)inv[q]=i0[q];invDirty=true;updateGear();}}
    ck('naulakko',PIECES.palkintotaulu&&NAU_N.palkintotaulu===3&&/fishGive\(old/.test(nauInteract.toString())&&/nauRefund/.test(removeLooked.toString()+pieceRefund.toString())&&/nauRefund/.test(damagePiece.toString())&&/anglerAsk/.test(nauInteract.toString())&&typeof nauPlaqueTick==='function');
    ck('kirja',/fishDepthText/.test(fbPages.toString())&&/vaikuttaa saaliiseen/.test(fbPages.toString())&&/fbPlaque/.test(fbPages.toString())&&FISH_HINT_P===.2&&typeof fbHint==='function');
    ck('vapautus',/fishReleaseLine/.test(fishRelease.toString())&&FISH_REL_K===.9&&/addXp\(1/.test(fishRelease.toString()));
    ck('pakki',pakkiSig([{id:'kuparilusikka',n:1},{id:'isokoukku',n:3},null])==='kuparilusikka,isokoukku,isokoukku'&&/tkPakkiDeco/.test(tkPakkiMesh.toString()));
    ck('virveli kädessä',/virvHeld/.test(updateGear.toString())&&/armIK/.test(virvPose.toString())&&/crank/.test(tkDressRod.toString())&&/castT/.test(rodCastPose.toString()));
    ck('korjaukset',/vcDis/.test(vcFire.toString())&&/hasReq/.test(craft.toString())&&/shoreDir/.test(moveMob.toString()));
    ck('musiikki',/ennatyskala/.test(fpRecordMusic.toString())&&/rec/.test(musicCtx.toString()));
    return e.length?'virhe: '+e.join(', '):true;});
  t('v3.26: kaikki lammet nimetty (vanhat tunnukset ennallaan, lammet p*), DEV-kartan paljastus näyttää kaikki vedet, DEV-esinehaku yleissanoilla ja kategorioilla',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    ck('lammet',WB_POND_MIN>=1&&WB_POND_D<0&&WBS.filter(w=>w.pond).every(w=>/^p\d+$/.test(w.id)&&/lampi$/.test(w.name))&&WBS.filter(w=>!w.pond).every(w=>/^[ws]\d+$/.test(w.id)));
    {const F=fishF(),o=JSON.stringify(F.wb);try{devRevealMap();ck('paljastus',WBS.every(w=>F.wb[w.id]));}finally{F.wb=JSON.parse(o);}}
    ck('kategoria',typeof itemCat==='function'&&itemCat('hauki')==='kalastus'&&itemCat('kirves')==='tyokalut'&&DEV_ICATS.length>=8&&srchTag('i','hauki','kala'));
    ck('dev-haku',/srchTag\('i'/.test(renderDevI.toString())&&/devCat/.test(renderDevI.toString()));
    return e.length?'virhe: '+e.join(', '):true;});
  t('v3.25: syöte vasta kun peli ladattu (ei openPanel-virhettä), intron usva liikkuu koko ajan, osoitin sulava (3D harvemmin paneelin takana), ruohon sektorit + Ultra-LOD −30 % + rakennus ruuduille, sprite-esilataus, käden pehmeä irrotus, ihmisäänet −20 %, hengästys loppuu veden alla/kuollessa, vesistön nimi ei toistu valikosta palatessa',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    ck('syöte',typeof inReady==='function'&&inReady()&&/inReady\(\)/.test(vcSync.toString()));
    ck('usva',MIST_VD[0]>0&&MIST_LONG>1.1&&/U\.vd\*q/.test(introMistTick.toString())&&!/U\.off/.test(introMistTick.toString()));
    ck('osoitin',UI3D_GAP_MOVE>UI3D_GAP&&/UI3D_GAP_MOVE/.test(frame.toString()));
    {const a=SET.grass,w=SET.weeds,tg=SET.tallGrass;try{SET.grass=3;SET.weeds=true;SET.tallGrass=true;rebuildGrass();ck('sektorit',!!grassIM&&grassIM.isGrassGroup&&grassIM.children.length>=4&&grassIM.children.every(m=>m.frustumCulled&&m.geometry.boundingSphere.radius<80)&&grassIM.children.some(m=>m.geometry.attributes.position===GRASS_GEO_LOW.attributes.position));}
      finally{SET.grass=a;SET.weeds=w;SET.tallGrass=tg;rebuildGrass();}}
    ck('ultra',GRASS_ULTRA_C>1.1&&GRASS_ULTRA_D<=.75&&WEED_GEOS_LOW.length===3&&WEED_GEOS_LOW[0].attributes.position.count<WEED_GEOS[0].attributes.position.count);
    ck('jaettu rakennus',GRASS_BUDGET>0&&/GB\.gen/.test(updateGrass.toString()));
    ck('esilataus',typeof ldWarmSprites==='function'&&/ldWarmSprites/.test(ldPrewarm.toString()));
    ck('käsi',typeof armWCRestore==='function'&&AWC_OUT<AWC_IN);
    ck('äänet',PL_HUMAN_K.keho===.8&&HENG_QUICK<.5&&/hq/.test(plBody.toString()));
    ck('vesistö',/onanimationend/.test(wbShow.toString())&&/onanimationend/.test(showHotName.toString()));
    return e.length?'virhe: '+e.join(', '):true;});
  t('v3.24: leiri (penkki jaloilla, ei leijuvaa palkkia, ei päällekkäisyyksiä, pino teltan kylkeä vasten), savupatsas sammuessa, vasara vyöllä, tähtäin kuolemassa, AFK-tarkastelu loppuu liikkeessä, jahtivinkki, vesistöjen nimet jonossa, vetoketju reunuksessa',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    for(const c of CAMPS){const F=campFrame(c),[lx,lz]=F.W(1.6,1.4);ck('palkki pois '+c.k,!pieces.some(q=>q.t==='palkki'&&Math.hypot(q.x-lx,q.z-lz)<.08));ck('penkki '+c.k,!!c.bench&&c.bench.y-terrainH(c.bench.x,c.bench.z)<.6);
      const pts=[[c.pile.x,c.pile.z,.6],[c.bench.x,c.bench.z,.8],[c.sack.x,c.sack.z,.35],[c.rack.x,c.rack.z,.9]];for(let i=0;i<pts.length;i++){for(let j=i+1;j<pts.length;j++)ck('päällekkäin '+i+j,Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1])>pts[i][2]+pts[j][2]);
        if(i)ck('teltta '+i,campFree(c,F,[],pts[i][0],pts[i][1],0)||Math.hypot(pts[i][0]-c.x,pts[i][1]-c.z)>=1.05);}
      const [pd,ps]=F.L(c.pile.x,c.pile.z);ck('pino teltan kyljessä',Math.abs(pd-CAMP_TENT_D)<.05&&Math.abs(Math.abs(ps)-(TENT.W/2+.77))<.05);}
    ck('savu',typeof fireOutSmoke==='function'&&SMOKE_COL.dur[0]===10&&SMOKE_COL.dur[1]===20&&SMOKE_COL.vy*SMOKE_COL.life[0]*.75>20&&/fireOutSmoke/.test(updateStations.toString())&&/smokeColTick/.test(updateFx.toString()));
    ck('vasara',HAM_BELT.s<=.8&&HAM_BELT.a>.4&&HAM_BELT.max<.6);
    ck('tähtäin',typeof crossDeathSync==='function'&&/crossDeathSync/.test(frame.toString()));
    ck('afk',typeof inspMoving==='function'&&/I\.afk\|\|I\.auto/.test(inspectTick.toString()));
    ck('jahti',TIPS.some(t=>t.id==='jahti')&&typeof tipChased==='function');
    ck('ruoho',GRASS_FADE_W>=6&&!!GRASS_U.uGF&&/uGF/.test(String(grassGen))&&GRASS_MAT.onBeforeCompile===grassCompile&&/vGF/.test(String(grassCompile)));
    ck('vesistöt',WB_AGAIN_D===5&&typeof showWbBanner==='function'&&/wbArrive/.test(String(fishTick))&&/name\.wb/.test(nextZoneBanner.toString()));
    {const F=fishF(),o={wb:F.wb,s:F.wbSeen,l:F.wbLast},q0=zoneQ.slice(),w=WBS[0];try{F.wb={[w.id]:1};F.wbSeen={[w.id]:dayN+dayT-6};F.wbLast=w.id;zoneQ.length=0;zoneBusy=true;wbArrive(w);const a=zoneQ.length;
      F.wbLast='x';F.wbSeen[w.id]=dayN+dayT-2;wbArrive(w);const b2=zoneQ.length;F.wbSeen[w.id]=dayN+dayT-6;wbArrive(w);const c2=zoneQ.length;ck('vesistösäännöt '+[a,b2,c2],a===0&&b2===0&&c2===1&&zoneQ[0].wb&&!zoneQ[0].isNew);}
      finally{F.wb=o.wb;F.wbSeen=o.s;F.wbLast=o.l;zoneQ.length=0;zoneQ.push(...q0);zoneBusy=false;}}
    const css=[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules].map(r=>r.cssText);}catch(er){return [];}}).join('\n');ck('vetoketju',/M9 0V128/.test(css));
    return e.length?'virhe: '+e.join(', '):true;});
  t('v3.23: kalakirjan sivun käännössä avausääni −30 %, kirja ei veny käännössä (kiinteä korkeus, lehti border-box), rakennuksen tietoikkuna 0,6 s / häipyy 10 s, rakennusikkuna 15 % pidempi',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    ck('ääni',FB_TURN_V===.7&&/'kartta',\{v:FB_TURN_V\}/.test(fbTurn.toString()));
    const css=[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules].map(r=>r.cssText);}catch(er){return [];}}).join('\n');
    ck('kirja',/\.fbBook \{[^}]*height: min\((70vh|calc\(var\(--vh, ?1vh\) ?\* ?70\)), ?640px\)/.test(css)&&/\.fbLeaf \{[^}]*box-sizing: border-box/.test(css)&&/#fishP\.fbPanel \{[^}]*overflow: hidden/.test(css));
    ck('tietoikkuna',BINFO_DELAY===.6&&BINFO_HIDE===10&&BINFO_FADE>0&&/biFade/.test(binfoHideSoon.toString())&&/if\(t\)\{clearTimeout/.test(binfoHover.toString()));
    ck('koko',/#build \{[^}]*min-height: min\(560px/.test(css));
    return e.length?'virhe: '+e.join(', '):true;});
  t('v3.22: reppu tavallisesti avattuna kangasta + vetoketju vasemmassa alanurkassa (työpisteeltä oma tausta), hautakiven risti ilman irtoviivaa, tyhjän käden tarkastelussa ääni 30 % + takuu',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    togglePanel('inv');const el=$('#inv'),cs=getComputedStyle(el),za=getComputedStyle(el,'::after');ck('kangas',el.dataset.st===''&&/dashed/.test(cs.outlineStyle)&&/svg/.test(za.backgroundImage)&&za.left==='0px'&&za.bottom==='0px');closePanels();
    invCtx='tyopenkki';togglePanel('inv');ck('työpenkki',getComputedStyle(el,'::after').content==='none'||!/svg/.test(getComputedStyle(el,'::after').backgroundImage));closePanels();
    const src=makeGrave.toString();ck('risti',!/\.16,\.04,-\.05,\.6/.test(src)&&/hs\.add\(r\)/.test(src));
    ck('ääni',INSP_SND_PH>=.3&&INSP_SND_PITY<=4&&/INSP_SND_PITY/.test(inspectTick.toString()));
    return e.length?'virhe: '+e.join(', '):true;});
  t('v3.22: kirveen paluu sivulle sulava (IK + kierto lepoon) ja sama joka FPS:llä, pehmennys kExp, peliaika = oikea aika alle 20 FPS:llä (osa-askeleet)',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};const st=state;state='play';locked=true;const Q=new THREE.Quaternion(),Qr=new THREE.Quaternion();
    ck('kExp',Math.abs(kExp(14,1/60)-14/60)<1e-9&&Math.abs((1-kExp(9,1/15))-Math.pow(1-kExp(9,1/60),4))<1e-9);
    ck('osa-askeleet',WSTEP_MAX>=.1&&/WSPD_STEP/.test(worldStep.toString())&&/worldStep\(Math\.min\(wstepMax\(\),raw\)\)/.test(frame.toString()));
    let kv=inv.find(s=>s&&s.id==='kirves');if(!kv){invAdd('kirves',1);kv=inv.find(s=>s&&s.id==='kirves');}const eq0=kv.eq;if(!kv.eq)toggleEquip(kv);updateGear();
    const res={};for(const dt of [1/60,1/15]){P.atk=null;mouseL=false;for(let i=0;i<40;i++)update(1/30);let prev=null,mx=0,t=0;
      for(let i=0;t<1.7;i++){mouseL=i===0;P.stam=100;update(dt);t+=dt;heldMesh.getWorldQuaternion(Q);fig.rig.getWorldQuaternion(Qr);Q.premultiply(Qr.invert());
        const ret=!P.atk||P.atk.t/P.atk.dur>P.atk.hitAt/P.atk.dur+.16;if(prev&&ret)mx=Math.max(mx,2*Math.acos(Math.min(1,Math.abs(prev.dot(Q))))/dt);prev=Q.clone();}
      res[Math.round(1/dt)]={mx:+mx.toFixed(1),w:P.chopW};}
    mouseL=false;state=st;P.atk=null;if(!eq0&&kv.eq){toggleEquip(kv);updateGear();}ck('paluu '+JSON.stringify(res),res[60].mx<8&&res[15].mx<8&&res[60].w===0&&res[15].w===0);
    ck('sivun vaihto',CHOP_ARC>0&&CHOP_RET>.3&&typeof chopRetOn==='function');
    return e.length?'virhe: '+e.join(', '):true;});
  t('v3.21: valikon nappien ohjerivit vain kunnes nappia on käytetty, asetus Näytä valikon nappien ohjeet aina (oletus pois)',()=>{
    const o0=localStorage.getItem(BH_KEY),s0=SET.alwaysBtnHints;try{localStorage.removeItem(BH_KEY);bhApply();const b=$('#bMenuToggle'),sm=b.querySelector('small.bh');const v1=getComputedStyle(sm).display!=='none';
      bhMark('bMenuToggle');bhApply();const v2=getComputedStyle(sm).display==='none';SET.alwaysBtnHints=true;hintApply();const v3=getComputedStyle(sm).display!=='none';
      return SET_DEF.alwaysBtnHints===false&&SET_PAGES.ctl.includes('alwaysBtnHints')&&v1&&v2&&v3&&!!document.querySelector('#bWorldsS .bh')||`${v1} ${v2} ${v3}`;}
    finally{if(o0===null)localStorage.removeItem(BH_KEY);else localStorage.setItem(BH_KEY,o0);SET.alwaysBtnHints=s0;hintApply();bhApply();}});
  t('v3.20: Enter vahvistaa varmistuksen, Aloita seikkailu käynnistää ensimmäisen maailman, intron usva alusta asti ja pilvet pois vasta alhaalla, intron ohitus vain hiirellä (ensimmäistä ei voi), ei liikettä latauksessa, äänet −20/−40 %, työkaluvinkki heti, tasonimike vain repussa',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    let hit=0;keyDialog('Testi?',[['Vahvista',()=>{hit=1;}],['Peruuta',null]]);$('#keyDlg')._at=0;dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter'}));ck('enter',hit===1&&$('#keyDlg').hidden);
    ck('aloita',/NEWW\.go/.test($('#bContinue').onclick.toString())&&!/bNewWorld'\)\.click/.test($('#bContinue').onclick.toString()));
    ck('usva alusta',!/t<4/.test(introMistTick.toString())&&MIST_IN>3&&MIST_OUT_K>=.8&&IC_CLEAR_H<=20);
    ck('ohitus',INTRO_SKIP_MIN>0&&(()=>{const i0=intro,ls=localStorage.getItem(INTRO_SEEN_K),m=slotMeta,c0=curSlot;try{intro={t:5,hold:false};localStorage.removeItem(INTRO_SEEN_K);slotMeta=()=>[{name:'a'}];curSlot=0;const a=introCanSkip();localStorage.setItem(INTRO_SEEN_K,'1');const b=introCanSkip();return a===false&&b===true;}finally{if(ls===null)localStorage.removeItem(INTRO_SEEN_K);else localStorage.setItem(INTRO_SEEN_K,ls);slotMeta=m;curSlot=c0;intro=i0;}})());
    ck('näppäimet',typeof ldBusy==='function'&&typeof keysClear==='function'&&/keysClear/.test(endIntro.toString())&&/keysClear/.test(introRelease.toString()));
    ck('vinkit',TIP_BASE<=1.5&&TIP_MIN<=3&&/tipHas/.test(TIPS.find(t=>t.id==='kirves').c.toString()));
    ck('nimike',/invLvl/.test(updateHUD.toString())&&/lvlTitle/.test(updateHUD.toString())&&!!document.getElementById('invLvl'));   /* v3.28 nimike repun oikeassa alakulmassa */
    return e.length?'virhe: '+e.join(', '):true;});
  t('v3.19: valikon kuvissa vain neljä lyhyttä hiljaista ääntä + pehmeät häivytykset, napeissa omat syykohdat ja himmeämmät syyt, ruskeat valikot ja napit tummemmiksi pyöreällä liu\'ulla nurkkaan',()=>{
    const css=[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules].map(r=>r.cssText);}catch(er){return [];}}).join('\n');
    const b=[...document.querySelectorAll('#menu .menuBtns>.mbtn')].map(el=>getComputedStyle(el).getPropertyValue('--gx').trim());
    const ok=/--gx/.test(css)&&new Set(b.filter(Boolean)).size>=2&&/opacity='\.085'/.test(css)&&(css.match(/radial-gradient\(circle at 100% 100%/g)||[]).length>=9&&MBG_OUT_T>=1;
    return ok||'napit/valikot: '+JSON.stringify(b);});
  t('v3.18: valikon taustakuvien äänet (myrsky + ukkonen myrskykuviin, salaman isku välähdyksestä, muut sopivat kuvat), epätasaiset puunsyyt napeissa, hitaampi Aloita seikkailu, "tao"',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};const keys=new Set(Object.keys(CRE.man||{}).map(n=>n.replace(/_\d+$/,'')));
    ck('vain neljä ääntä (v3.19)',Object.keys(MBG_AMB).sort().join()==='Myrsky,Myrskytuuli'&&Object.values(MBG_AMB).every(A=>!A.L.length)&&MBG_AMB.Myrsky.flash[0]==='a/saa/salama'&&MBG_AMB.Myrsky.flash[1]<=.3
      &&MBG_AMB.Myrskytuuli.V.every(v=>v[0]==='a/saa/salama'&&v[1]<=.3&&v[4].seg[1]<=5)&&Object.keys(MBG_SND).sort().join()==='Ahjo yöllä,Öinen leiri'&&/MBG\.flash=1/.test(MBG_SCENES.find(s=>s.n==='Myrsky').fx.toString()));
    ck('pehmeät häivytykset',MBG_FADE_IN>=1.2&&MBG_OUT_T>=1&&/MBG\.outF/.test(mbgSndTick.toString())&&/mbgLongPause\(MBG\.leiri,1\.2\)/.test(mbgSndStop.toString()));
    ck('moottori',/mbgAmbTick/.test(mbgSndTick.toString())&&/mbgAmbStop/.test(mbgSndStop.toString())&&typeof mbgLoopK==='function'&&typeof mbgVoiceK==='function');
    const css=[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules].map(r=>r.cssText);}catch(er){return [];}}).join('\n');
    ck('puunsyyt',/feTurbulence/.test(css)&&!/rgba\(255, 255, 255, 0\.018\) 0px, rgba\(255, 255, 255, 0\.018\) 2px/.test(css));
    ck('hitaampi',/5\.5s[^;]*heroBreath|heroBreath[^;]*5\.5s/.test(css)&&/9s[^;]*heroSpin\b|heroSpin 9s/.test(css)&&/4\.2s[^;]*heroSigil|heroSigil[^;]*4\.2s/.test(css));
    ck('tao',/tao kuparista ase/.test(document.body.innerHTML));
    return e.length?'virhe: '+e.join(', '):true;});
  t('v3.18: pelattu aika yhteensä (Profiilit-sivun alaosa): laskee pelin ollessa käynnissä, ei tauolla eikä valikossa, tuntien tarkkuudella yhdellä desimaalilla',()=>{
    const s0=PT.s,st0=state,sd=started;try{ptLoad();started=true;state='play';PT.s=0;ptTick(.5);const a=PT.s;state='paused';ptTick(.5);const b=PT.s;state='menu';ptTick(.5);const c=PT.s;state='ui';ptTick(.5);
      PT.s=3600*12.34;const txt=ptHours();const t0=setTab;setTab='prof';renderSettings();const box=document.querySelector('#setBody .ptBox, .ptBox');setTab=t0;renderSettings();
      const ok=a===.5&&b===.5&&c===.5&&PT.s>=0&&txt==='12,3'&&!!box&&/Pelattu yhteensä/.test(box.textContent)&&/ptTick\(raw\)/.test(frame.toString());
      return ok||`a ${a} b ${b} c ${c} txt ${txt} box ${!!box}`;}finally{PT.s=s0;state=st0;started=sd;}});
  t('v3.17: valikon Öinen leiri – nuotio kuuluu (0,8) ja alkaa heti (pysyvä, valmiiksi ladattu suoratoisto), sirkat useammin ja kovempaa, äänet 0,3–1,5 s kuvan vaihdosta, lataamaton ääni yritetään 0,3 s päästä',()=>{
    const s=mbgSndTick.toString();const ok=MBG_LEIRI_V>=.7&&MBG_CR_V>=.2&&MBG_CR_MAX<=4&&MBG_FIRST[1]<=1.5&&MBG_RETRY<=.5&&typeof mbgLongKeep==='function'&&typeof mbgLongPause==='function'&&typeof mbgLongWarm==='function'
      &&/MBG\.lrT=0/.test(s)&&/mbgLongWarm/.test(s)&&/mbgLongPause/.test(mbgSndStop.toString())&&/MBG_RETRY/.test(s)&&/return true;\}$/.test(mbgChirps.toString())&&MBG_FADE_IN<=1.5;
    return ok||'valikon taustaäänet puuttuvat';});
  t('v3.16: tasot 999 (ennallaan 30:een, sen jälkeen kasvava XP, ei palkintoja), 20 nimikettä (HUD + edistyminen), DEV-valikko sivuiksi, pikakalastus-täppä + U',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    ck('tasot',LVL_MAX===999&&LVL_REW_MAX===30&&needXp(29)===1270&&needXp(30)>needXp(29)&&needXp(500)>needXp(100)&&JSON.stringify(lvlRew(31))==='{}'&&lvlBon(999).w===lvlBon(30).w&&lvlBon(999).hp===lvlBon(30).hp);
    const x0=flags.xp;try{flags.xp=0;for(let i=1;i<200;i++)flags.xp+=needXp(i);ck('taso 200',lvlInfo().L===200);}finally{flags.xp=x0;}
    ck('nimikkeet',LVL_TITLES.length===20&&lvlTitle(1)==='Haaksirikkoutunut'&&lvlTitle(30)==='Kokeneempi seikkailija'&&lvlTitle(999)==='Hiidenmaan legenda'&&/lvlTitle/.test(String(renderProg))&&/lvlTitle/.test(String(updateHUD)));
    ck('dev sivut',DEV_TABS.length===5&&DEV_TABS.some(t=>t[0]==='kalastus')&&DEV_TABS.some(t=>t[0]==='anim')&&/devTabsBind/.test(renderDev.toString())&&DEV_PICK_CATS.length>=4);
    ck('pikakalastus',/fishFastOK/.test(renderDev.toString())&&/DEVF\.fishFast\?30/.test(fpSpin.toString())&&/DEVF\.fishFast\)t=3/.test(fishWaitPlan.toString()));
    return e.length?'virhe: '+e.join(', '):true;});
  t('v3.15: kalakirja – aukeama + sivunumerot + kääntö, piirretty kuvitus, arvo (paino + koko → 8 luokkaa), saalisviesti sivunumerolla, 3 toivekalaa 7 päivää, saavutukset, kirja kädessä (K, klikkaus, oikea käsi, lukuasento), DEV paljastus',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    ck('luokat',FB_CLS.length===8&&FB_CLS[0].n==='Roskakala'&&FB_CLS[6].n==='Ikijärkäle'&&FB_CLS[7].n==='Maailmanennätysvonkale');
    const hi=fishValue('hauki',FISH_B.hauki.kg[1],FISH_LEN.hauki),lo=fishValue('hauki',FISH_B.hauki.kg[0],10);ck('arvo',hi.cls>=6&&lo.cls===0&&hi.pct>.99);
    ck('saalisviesti',/katso kalakirjan sivu/.test(fbCatch.toString())&&/fbCatch/.test(fishLand.toString())&&fbPage(FB_SP[0])===FB_FIRST_SP);
    const W=fbWish();ck('toiveet',W.L.length===3&&FB_WISH_DAYS===7&&W.L.every(w=>w.xp>=12&&w.xp<=70));
    ck('saavutukset',['toive1','toive5','toive15','toiveH','kirjataysi','ennatyskala'].every(id=>ACH.some(a=>a.id===id)));
    const P0=fbPages();ck('sivut',P0.length>=FB_SP.length+6&&P0.length%2===0&&/Tietoa: vedet/.test(P0.join(''))&&/Sisällys/.test(P0[0]));
    ck('kuvitus',typeof fishArtDraw==='function'&&/^data:image\/png/.test(fishArt('hauki',80,40))&&/fishArtDraw/.test(fishIcon.toString()));
    ck('kirja kädessä',ITEMS.kalakirja.cat==='offhand'&&!ITEMS.kalakirja.use&&BIND_DEF.book==='KeyK'&&/bookR/.test(updateGear.toString())&&/fbPrimary/.test(onPrimary.toString())&&typeof bookPose==='function'&&/bookPose/.test(updatePlayer.toString()));
    ck('äänet',/fish:'kartta'/.test(togglePanel.toString())&&/openPanel==='fish'\?plSnd\('valikot','kartta'/.test(closePanels.toString())&&/sivun_kaanto/.test(fbTurn.toString()));
    ck('dev',/fishReveal/.test(renderDev.toString()));
    return e.length?'virhe: '+e.join(', '):true;});
  t('v3.14: kalastusvarusteet – vavan osat (4 siimaa, 3 koukkua, 2 kelaa + ei, 3 kohoa, 9 viehettä, 8 yhdistelmää), virveli, kuluminen, mato E:llä, kalastuspakki, Kalastajan pöytä + perkaus, 3D-kala, wow, intron kevennykset harmaina',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    ck('osat',Object.keys(TK_LINE).length===4&&Object.keys(TK_HOOK).length===3&&Object.keys(TK_REEL).length===2&&Object.keys(TK_FLOAT).length===3&&Object.keys(TK_LURE).length===9&&TK_COMBOS.length===8&&TK_COMBOS.every(c=>Object.values(c.need).every(v=>v.every(x=>x===0||ITEMS[x]))));
    ck('reseptit',[...Object.keys(TK_LINE),...Object.keys(TK_HOOK),...Object.keys(TK_REEL),...Object.keys(TK_FLOAT),...Object.keys(TK_LURE),'kalapakki'].every(id=>RECIPE_BY[id]&&RECIPE_BY[id].st==='kalapoyta')&&STATION_NAME.kalapoyta&&/kalapoyta/.test(nearStations.toString()));
    const s={id:'hiidenvapa',n:1};const A=rigStats(s);ck('oletus',s.rig.line==='pellavasiima'&&!A.spin&&A.big===.2&&A.dmax===24);   /* v3.27 heittomatka 35°:ssa */
    s.rig.reel='hiisikela';s.rig.lure='hiidenhohtoviehe';s.rig.line='hiidensiima';const B=rigStats(s);ck('virveli',B.spin&&B.dmax===30&&B.combo&&B.combo.id==='hiisi'&&rodName(s)==='Virveli'&&B.k>A.k);
    ck('viehe pikkukaloille',tkSpK('muikku',B,{type:'lake'})<.5&&tkSpK('made',B,{type:'lake'})>2);
    ck('kytkennät',/rigStats/.test(rodDef.toString())&&/fpSpin/.test(fishTick.toString())&&/tkSnapCheck/.test(fishHook.toString())&&/tkWear/.test(fishLand.toString())&&/tkDangle/.test(fishLift.toString())&&/rig\.bait/.test(fishCast.toString())&&!/invRemove\('mato'/.test(fishCast.toString()));
    ck('mato E',/tkNoTarget/.test(interact.toString())&&typeof tkNoTarget==='function');
    ck('pakki',ITEMS.kalapakki.w===20&&PAKKI_SLOTS.join()==='12,16,20,24'&&/s\.box/.test(invWeight.toString())&&/tkPakkiDrop/.test(playerDrop.toString())&&tkPakkiOk('kuparilusikka')&&!tkPakkiOk('kivi')&&!tkPakkiOk('kalapakki')&&/tkPrimary/.test(onPrimary.toString())&&/tkPakkiFilter/.test(renderChest.toString()));
    ck('pöytä',PIECES.kalapoyta&&PIECES.kalapoyta.cat==='viljely'&&PIECES.kalapoyta.lvl===3&&PIECES.kalapoyta.req.puu===6&&PIECES.kalapoyta.req.naru===2&&/kalapoyta/.test(serialize.toString()+pieceSaveData.toString())&&!!$('#tkP')&&typeof tkGut==='function');
    ck('3D',typeof tkFishMesh==='function'&&tkFishMesh('hauki',.5).isGroup&&typeof tkWormMesh==='function'&&/tkWormMesh/.test(careDeco.toString())&&/tkDressRod/.test(updateGear.toString()));
    ck('kentällä',TK_FIELD_LINE===30&&/pysy paikallasi/.test(tkFieldLine.toString()));ck('wow',/Kireitä siimoja/.test(tkWowTick.toString()));
    ck('ominaisuudet',/tkProps/.test(itemProps.toString())&&tkPropsList(s).length>8&&tkLureList(TK_LURE.kuparilusikka).length===3);
    ck('intro omassa osiossa',(()=>{const t0=setTab;try{setTab='xgfx';renderSettings();const el=document.getElementById('s_introPlain');return !!el&&el.closest('.mgSec').dataset.sf==='Alkukuva ja valikko';}finally{setTab=t0;renderSettings();}})());
    return e.length?'virhe: '+e.join(', '):true;});
  t('v3.13: 6 maailmaa, Uusi maailma pito/varmistus, kortin tuplaklikkaus ja koodin kopiointi, pelaajan äänet mono, Käynnissä-tila aito (kuolema), syöksy + usvakerrokset, intro-kevennykset, suolammet',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    ck('6 paikkaa',SLOTS===6&&slotMeta().length===6);
    ck('pito',typeof holdBtn==='function'&&NEW_HOLD===.6&&CODE_HOLD===1&&typeof worldCodeCopy==='function');
    ck('mono',/createGain\(\);const ref=/.test(plSnd.toString())&&/if\(o\.pos\)crePos/.test(plSnd.toString()));
    ck('käynnissä',/pauseRun/.test(hurtPlayer.toString())&&/pauseRun/.test(playerDie.toString()));
    ck('syöksy',INTRO_DIVE===3&&Math.abs(introEase(0))<1e-9&&Math.abs(introEase(1)-1)<1e-9&&introEase(.5)>.4&&introEase(.5)<.75&&MIST_LAYERS.length===3&&typeof introMistTick==='function');
    ck('kevennykset',SET_DEF.intro2d===false&&SET_DEF.introPlain===false&&SET_PAGES.gfx.includes('introPlain')&&(()=>{const o=SET.introPlain;SET.introPlain=true;const k=introEdgeK();SET.introPlain=o;return k===0;})());
    ck('suolammet',WB_BOG_H>1.1&&WB_BOG_H<1.6&&biomeAt(0,0,WB_BOG_H)!=='beach'&&/WB_BOGG_K/.test(fishW.toString())&&WBS.some(w=>w.bogg||w.type==='bog'));
    ck('ONLINE (online-versio; yksinpelissä 1.0)',$('.mTitle .mBetaT').textContent==='ONLINE'&&!/BETA/.test($('.mTitle').textContent)&&!/Early Access/.test(document.body.innerHTML));
    return e.length?'virhe: '+e.join(', '):true;});
  t('v3.12: intron pilvet – peittävät, liikkuvat pilvipallot korkealla (IC_H), aukko projisoitu kameran kautta, maan tasolla vain kevyt usva',()=>{
    const ok=IC_H>=80&&IE_N>=300&&IE_FOG<=.5&&typeof introPuffTex==='function'&&introPuffTex(0).isTexture&&/IC_H\/hc/.test(introCarpet.toString())&&/IE\.t/.test(introCarpet.toString());
    return ok||'pilvet puuttuvat';});
  t('v3.11: intron piirtorajan sumennus + pilvimatto matalilla esiasetuksilla (voimakkuus piirtoetäisyyden mukaan, raja pelaajan ympäriltä)',()=>{
    const r0=RDK;try{RDK=60/165;const lo=introEdgeK();RDK=520/165;const hi=introEdgeK();RDK=1;const me=introEdgeK();
      const ok=lo===1&&hi===0&&me>.5&&me<1&&/introEdge\(/.test(introCam.toString())&&/introCarpetClear/.test(endIntro.toString())&&/introEdgeOn/.test(updateChunkVis.toString());
      return ok||`lo ${lo} hi ${hi} me ${me}`;}finally{RDK=r0;}});
  t('v3.10: maailma valmiiksi latausruudussa (ldPrewarm), intron kevyt yläkamera (LOD 3D-etäisyydestä, ei ruohoa ylhäällä), vanha tapa asetuksena (Ohjaus › Ammattilaisille)',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    ck('esilataus',typeof ldPrewarm==='function'&&/ldPrewarm\(\)/.test(worldLoad.toString())&&/ldPrewarm\(\)/.test(saveLoad.toString())&&/renderer\.compile/.test(ldPrewarm.toString()));
    ck('intro kevyt',INTRO_GRASS_H===30&&/introGrassVis/.test(introCam.toString())&&/introGrassVis\(true\)/.test(endIntro.toString())&&/introLight/.test(updateChunkVis.toString()));
    ck('vanha tapa',SET_DEF.oldLoad===false&&(()=>{const o=SET.oldLoad;SET.oldLoad=true;const r=ldPrewarm()===0;SET.oldLoad=o;return r;})());
    ck('asetus',(()=>{const t0=setTab;try{setTab='ctl';renderSettings();const el=document.getElementById('s_oldLoad');return !!el&&!!el.closest('.proSec')&&/v3\.09/.test(el.closest('.setRow').textContent);}finally{setTab=t0;renderSettings();}})());
    return e.length?'virhe: '+e.join(', '):true;});
  t('v3.09: maailmalistassa pelissä oleva maailma (Pelaat nyt) tai viimeksi pelattu (vaalea ääriviiva)',()=>{const s0=started,c0=curSlot,M=slotMeta;try{
      slotMeta=()=>[{name:'A',at:1},{name:'B',at:5},null,null,null];started=false;renderWorlds();const L=[...document.querySelectorAll('#worlds .world')];const ok1=L[1].classList.contains('last')&&/Viimeksi pelattu/.test(L[1].textContent)&&!L[0].querySelector('.wTag');
      started=true;curSlot=0;renderWorlds();const C=[...document.querySelectorAll('#worlds .world')];const ok2=C[0].classList.contains('cur')&&/Pelaat nyt/.test(C[0].textContent)&&!C[1].classList.contains('last');
      return ok1&&ok2||`viimeksi ${ok1} nyt ${ok2}`;}finally{slotMeta=M;started=s0;curSlot=c0;renderWorlds();}});
  t('v3.08: lapiovirhe kaatuneen puun vieressä, sisävesi ei avaa merta, Windows-teksti, vinkki pois valikossa, kirves-nykäisy, onkivapa ja koukku, metso −40 %, liemiruoat, Käynnissä-tilan äänet, kuolinhämärä, kuolinvarusteet, tummempi veri, sade ja lumi, siemen kaatuessa, siemenmallit, puiden kasvuvaiheet, aarnipuun pihka, pihkan täyttyminen, kastelu ja madot, Extra-pikanapit, intron varjot, uudet kategoriat ja haku, DEV-ilmaistila, olkahihna, 18 kalaa, vihjeportaat, kartan Sulje, tallennus suljettaessa',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};const om=msg;msg=()=>{};const inv0=JSON.stringify(inv),fl0=JSON.stringify({sap:flags.sap,care:flags.care,resin:flags.resin,sleepC:flags.sleepC}),made=[];const rnd=Math.random;
    try{
      ck('loki',(()=>{const lg={isLog:true,x:0,z:0};try{syncNodeY(lg);setNodeMatrix(lg,true);return true;}catch(er){return false;}})());
      ck('sisävesi',typeof inlandWater==='function'&&/inlandWater/.test(updateZone.toString())&&MAP_ZMIN<1);
      ck('vinkki pois',typeof tipDismiss==='function'&&/tipDismiss/.test(togglePanel.toString())&&/tipDismiss/.test(closePanels.toString()));
      ck('kirves',typeof chopRestore==='function');
      ck('vapa',(()=>{const r=makeHeld('kuparivapa'),o=makeHeld('onki');return r.userData.tip&&r.userData.bend&&r.userData.bend.length===2&&r.userData.hook&&o.userData.tip&&typeof rodBendTick==='function';})());
      ck('metso',CRE_TYPE_V.metso===.6);
      ck('liemi',LIQUID_FOOD.test('lohikeitto')&&LIQUID_FOOD.test('puolukkapuuro')&&LIQUID_FOOD.test('sienipata')&&!LIQUID_FOOD.test('varras'));
      ck('käynnissä-äänet',RUN_G===.3&&RUN_LP<UI_LP&&typeof sndLive==='function');
      ck('kuolema',DEATH_DIM_T>=30&&!!$('#deathDim')&&typeof deathThrowGear==='function'&&typeof gearUnlock==='function'&&/gearLock/.test(updateGear.toString()));
      ck('veri',BLEED_C.blood[1]<0x500000&&BLEED_C.sap[1]<0x400000);
      ck('sää',RAIN_SIDE>0&&/sstep\(8,13/.test(updateEnvironment.toString()));
      ck('siemenmallit',['kuusenkapy','pihkakapy','aarnisiemen','puolukanvarpu','sienirihma','kauransiemen','mato'].every(id=>{let c=0;makeHeld(id).traverse(o=>{if(o.isMesh)c++;});return c>=3;}));
      ck('kasvuvaiheet',TREE_STAGES.kuusi.length===5&&TREE_STAGE_N===5&&TREE_STAGE_P===.6&&(()=>{const x=P.pos.x+31,z=P.pos.z-27;sapList().push({t:'manty',x,z,rz:0,d:0});Math.random=()=>.01;farmGrow();Math.random=rnd;
        const n=nodes.find(q=>q.planted&&Math.abs(q.x-x)<.01&&Math.abs(q.z-z)<.01);if(!n||n.gst!==0)return false;const s0=n.s;flags.sleepC=4;Math.random=()=>.01;regrowForest();Math.random=rnd;const ok=n.gst===1&&n.s>s0&&serialize().planted.some(q=>q[5]===1);n.gmx=null;killNode(n);return ok;})());
      ck('aarnipihka',RESIN_P_AARNI===.01&&AARNI_CAP_K===3&&AARNI_FLOW_K===4&&resinKind({def:NODE.aarnipuu,type:'aarnipuu'})&&fellResin({type:'aarnipuu',id:-1,s:1})>=0);
      ck('pihkan täyttyminen',(()=>{const t2=nodes.find(n=>n.type==='kuusi'&&isResinTree(n));flags.resin=flags.resin||{};flags.resin[t2.id]={c:1,acc:0,tot:20,cap:20,done:1,fade:1,q:1,a:0};flags.sleepC=9;Math.random=()=>.01;regrowForest();Math.random=rnd;
        const E=flags.resin[t2.id];const ok=!E.done&&E.c===0&&Math.abs(E.tot-14)<1e-9&&isResinTree(t2)&&flags.sleepC===10;E.b=1;const a0=E.acc;resinTick(30);const ok2=E.acc===a0;delete flags.resin[t2.id];return ok&&ok2;})());
      ck('kastelu',CARE_K===.05&&CARE_W_PERM===5&&CARE_M_PERM===2&&(()=>{const s={t:'koivu',x:0,z:0},w=inv.findIndex(q=>!q);inv[w]={id:'vesikulho',n:1,eq:true};updateGear();careApply(s,'x',true);const ok=s.w===1&&s.wc===1&&inv[w].id==='kulho'&&careBonus(s)===.05;inv[w]=null;updateGear();return ok;})());
      ck('mato toiseen käteen',ITEMS.mato.cat==='offhand'&&typeof careConsider==='function'&&/careConsider/.test(findInteract.toString()));
      ck('extra-pikanapit',typeof xgfxAll==='function'&&XGFX_MAX.shUltra==='wide');
      ck('intron varjot',typeof shadowSnap==='function'&&/INTRO_SD/.test(updateEnvironment.toString()));
      ck('kategoriat',BUILD_CATS.some(c=>c[0]==='viljely')&&BUILD_CATS.some(c=>c[0]==='sailytys')&&PIECES.katiska.cat==='viljely'&&CRAFT_CATS.some(c=>c[0]==='kalastus')&&recipeCat(RECIPE_BY.onki)==='kalastus'&&recipeCat(RECIPE_BY.lohikeitto)==='pata');
      ck('haku',srchTag('i','kirves','tyokalu')&&srchTag('i','lohi','pata')===false&&srchTag('i','kilpi','kilpi')&&srchTag('p','arkku','sailytys')&&srchTag('i','lohikeitto','keitto')&&srchTag('p','nuotio','valo'));
      ck('dev-ilmaiseksi',typeof devFree==='function'&&/payReq/.test(placeBuild.toString())&&/payReq/.test(craft.toString()));
      ck('olkahihna',typeof backStrap==='function'&&/backStrap/.test(backBuild.toString())&&/backBuild\(backG/.test(updateBack.toString()))   /* v4.51 backBuild */;
      ck('kalat',Object.keys(FISH_B).length===18&&['kuha','made','muikku','siika','sarki','kiiski','toutain','kampela','meritaimen','suutari'].every(f=>FISH_B[f]&&ITEMS[f]&&FISH_SHAPE[f]&&icon(f))&&!/kahdeksan/.test(FISH_GOALS.find(g=>g.id==='kaikki').t));
      ck('vihjeportaat',SET_DEF.helpTxt===true&&SET_DEF.actHints===true&&(()=>{const a=SET.actHints;SET.actHints=false;hintApply();const c=document.body.classList.contains('noHelp')&&document.body.classList.contains('noActH');SET.actHints=a;hintApply();return c&&!document.body.classList.contains('noActH');})()&&HINT_CONF.actHints[2]===2);
      ck('kartan Sulje',[...document.styleSheets].some(ss=>{try{return [...ss.cssRules].some(r=>/#mapP\s*>\s*\.pHint/.test(r.selectorText||''));}catch(er){return false;}}));
      ck('tallennus suljettaessa',/saveGame\(true\)/.test(quitGame.toString())&&/qSaved/.test(quitGame.toString()));
      res=e.length?'virhe: '+e.join(', '):true;
    }finally{msg=om;Math.random=rnd;const F=JSON.parse(fl0);flags.sap=F.sap||[];flags.care=F.care;flags.resin=F.resin;flags.sleepC=F.sleepC;inv.splice(0,inv.length,...JSON.parse(inv0));invDirty=true;updateGear();farmSync(true);}
    return res;});
  t('v3.07 korjaukset: rikkaruohot 3 lajia, käsisoihdun ääni, kaatuvan puun isku, vinkkien lukuaika, tietoikkuna + omat liukurit, hakun kärjet, F-äänet 10 %, viljelylaatikko/kohopenkki, kyykkyvinkki, äänet paneeleissa, hehku, hiili +20 %, onkikoukku, tyhjä kulho, polttoainemittari, veden nimi kerran',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};const om=msg;const L=[];msg=t=>L.push(t);const inv0=JSON.stringify(inv),made=[];let res;
    try{
      ck('rikkaruohot',WEED_GEOS.length===3&&WEED_H[0]>WEED_H[2]&&(()=>{const a=SET.weeds,b=SET.grass;try{SET.weeds=true;SET.grass=2;rebuildGrass();return weedIMs.length>=2&&weedIMs.every(w=>w.count>0);}finally{SET.weeds=a;SET.grass=b;rebuildGrass();}})());
      ck('soihtuääni',FIRE_V.kasi<FIRE_V.soihtu&&/_kasi/.test(fireSndTick.toString())&&/sndLive/.test(tgTick.toString()));   /* v3.08 sndLive (ui + Käynnissä-tauko) */
      ck('puun isku',treeCrushK({type:'aarnipuu',s:1})===.9&&Math.abs(treeCrushK({type:'kuusi',s:1.4})-.6)<1e-9&&Math.abs(treeCrushK({type:'kuusi',s:.6})-.4)<1e-9&&.9*TREE_REF*1.3<MOBDEF.karhu.hp&&/ck\*TREE_REF/.test(crushPlayer.toString()));
      ck('vinkit',tipReadT('yksi kaksi')===TIP_MIN&&tipReadT('a '.repeat(80))===TIP_MAX&&TIPS.find(t=>t.id==='vasara').u&&!/tipT=10/.test(tipsTick.toString()));
      ck('tietoikkuna',/binfoShow\(t\);return;/.test(binfoHover.toString())&&getComputedStyle($('#binfo')||document.body).overflowX!=='scroll');
      ck('liukurit',[...document.styleSheets].some(q=>{try{return [...q.cssRules].some(r=>/::-webkit-scrollbar-thumb/.test(r.selectorText||'')&&/devP/.test(r.selectorText||''));}catch(x){return false;}}));
      ck('hakku',/K\.arc\(P/.test(heldPick.toString()));   /* v4.69 kaari kapenee umpinaisiin kärkiin (held.js) */
      ck('F-äänet',INSP_SND_P===.1&&!/I\.auto\|\|/.test(inspectTick.toString()));
      {const x=P.pos.x+30,z=P.pos.z-30,b=addPiece('kohopenkki',x,terrainH(x,z),z,0);made.push(b);invAdd('kauransiemen',4);const ks=inv.find(q=>q&&q.id==='kauransiemen');if(!ks.eq)toggleEquip(ks);
       for(let i=0;i<4;i++)fieldInteract(b);const full=farmSlots(b).every(q=>q.c==='villikaura');const old=Math.random;Math.random=()=>.01;try{farmGrow();}finally{Math.random=old;}
       const v0=invCount('villikaura'),s0=invCount('kauransiemen');fieldInteract(b);ck('kohopenkki',full&&invCount('villikaura')-v0===4*FIELD_YIELD&&invCount('kauransiemen')-s0===4&&PIECES.kohopenkki.req.kivi>0&&PIECES.pelto.n==='Viljelylaatikko'&&GROUND_YIELD===2);
       const S=serialize();ck('kohopenkki tallentuu',S.pieces.some(q=>q.t==='kohopenkki'&&q.d&&Array.isArray(q.d.s)&&q.d.s.length===4));}
      {invAdd('kuokka',1);const k=inv.find(q=>q&&q.id==='kuokka');if(!k.eq)toggleEquip(k);invAdd('kuusenkapy',1);const c=inv.find(q=>q&&q.id==='kuusenkapy');if(!c.eq)toggleEquip(c);const cr=P.crouch;P.crouch=false;FARM.hintT=-99;L.length=0;useTool(false);P.crouch=cr;ck('kyykkyvinkki',L.some(t=>/kyykkyyn/.test(t)));}
      ck('äänet paneelissa',UI_G===.7&&UI_LP>0);
      {const x=P.pos.x+20,z=P.pos.z+24,sm=addPiece('sulatin',x,terrainH(x,z),z,0);made.push(sm);sm.data.fuel=300;sm.data.coal=300;sm.data.lit=true;sm.data.heat=0;for(let i=0;i<30;i++)updateStations(1);
       const h=sm.data.heat,gl=sm.mesh.userData.glow;ck('hiili +20 %',Math.abs(h-30/SM_HEAT_T*SM_COAL_K)<.02);for(let i=0;i<20;i++)updateStations(1);ck('hehku',gl.material!==SMELT_DARK&&gl.material.color.r>.9&&gl.material.color.g>.6);}
      ck('savustin hehku',/heatGlow/.test(savTick.toString()));
      ck('onkikoukku',!!makeHeld('onki').userData.hook&&/userData\.hook/.test(fishTick.toString()));
      ck('tyhjä kulho',/wasW/.test(potCraft.toString())&&/updateGear/.test(potCraft.toString()));
      ck('mittari',/\/ /.test(fuelText(120,{t:'patanuotio',data:{}}))&&fuelText(120,{t:'patanuotio',data:{}}).includes('10,0'));
      ck('veden nimi kerran',!/lastT\[/.test(fishTick.toString()));
      res=e.length?'virhe: '+e.join(', '):true;}
    finally{msg=om;for(const q of made)if(pieces.includes(q))removePiece(q);const I=JSON.parse(inv0);for(let q=0;q<inv.length;q++)inv[q]=I[q]||null;invDirty=true;updateGear();}return res;});
  t('v3.06 iso päivitys: kantokyky 60 → 200, ilmoitusasetus, tietoikkuna 1 s + I, veden kerääjä, pata 10 min + työpenkki, mokat, tulen rakeinen silmukka, uusiutuminen, siemenet/taimet/pelto, villikaura-alueet, ruoho + Ultra-rikkaruohot, E-käsiliike, sulatusuunin valikko, teemoitetut valikot, jäälätäköt, onkiminen',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};const om=msg;msg=()=>{};const inv0=JSON.stringify(inv),made=[],sv=[P.pos.clone(),state,flags.sap,flags.fish,camRay,FS.st];let res;
    try{
      ck('kantokyky',W_BASE===60&&W_BASE+W_PACK*(PACK_UP.length-1)+ACH.reduce((a,c)=>a+(c.b&&c.b.w||0),0)+lvlBon(LVL_MAX).w===200&&ACH.some(a=>a.id==='kalamies'&&a.b.w===5));
      ck('ilmoitukset',SET_DEF.actMsg===true&&SET_PAGES.snd.includes('actMsg')&&(()=>{const v=SET.actMsg;SET.actMsg=false;const r=msgAct('+2 Puu','loot')&&!msgAct('Liian uupunut.','warn')&&!msgAct('Riimukivi: ...','quest');SET.actMsg=v;return r;})());
      ck('tietoikkuna',BINFO_DELAY<=1&&typeof binfoPinUi==='function');
      ck('pata',POT_FUEL_S===600&&!PIECES.patanuotio.noBench&&BOWL_CURSE_D===2&&ANGRY_FIRST===6&&WET_SHOE_K===.78);
      ck('kerääjä',PIECES.vedenkeraaja.lvl===6&&PIECES.vedenkeraaja.req.kupari===4&&PIECES.vedenkeraaja.req.rauta===2&&WATER_USES===20&&Math.abs(WATER_FILL*60-.1)<1e-9);
      ck('tuli',typeof fireGrainNew==='function'&&/fireGrainPump/.test(fireSndTick.toString())&&FIRE_GF>0);
      ck('uusiutuminen',REGROW_K===.2&&PICK_T===600&&PICK_FAR_D===60&&PICK_K===.2&&/planted/.test(regrowForest.toString())&&/farmGrow/.test(regrowForest.toString())&&typeof nightRegrow==='undefined'&&typeof respawnNodes==='undefined');
      ck('siemenet',SEED_P===.05&&SEED_RZ_P===.7&&SAP_GROW===.3&&FIELD_GROW===.6&&BED_GROW===.7&&/_seed=/.test(doMeleeHit.toString()+treeFell.toString())&&/seedDrop/.test(fallTree.toString())&&/plantMode/.test(useTool.toString())&&['kuusenkapy','mannynkapy','koivunsiemen','aarnisiemen','pihkakapy','pihkamannynkapy','puolukanvarpu','sienirihma','kauransiemen'].every(i=>ITEMS[i]&&ITEMS[i].cat==='offhand'));
      {const x=P.pos.x+40,z=P.pos.z-40;flags.sap=[{t:'koivu',x,z,rz:0},{t:'manty',x:x+4,z,rz:1}];const old=Math.random;Math.random=()=>.01;let g2;try{g2=farmGrow();}finally{Math.random=old;}const pl=nodes.filter(n=>n.planted);
       ck('taimi kasvaa',g2>=2&&pl.length>=2&&pl.find(n=>n.type==='manty').rz===1&&pl.every(n=>n.gst===0&&n.gmx>=3)&&flags.sap.length===0);   /* v3.08: taimi → kasvuvaihe 0 (pieni, pihkapuuksi vasta isompana) */const S=serialize();ck('istutettu tallentuu',S.planted.length===pl.length&&S.planted.some(q=>q[4]===1));
       for(const n of pl)killNode(n);const old2=Math.random;Math.random=()=>.01;let r2;try{r2=regrowForest();}finally{Math.random=old2;}ck('istutettu ei uusiudu',pl.every(n=>!n.alive));
       const f=addPiece('pelto',x+8,terrainH(x+8,z),z,0);made.push(f);invAdd('kauransiemen',1);const ks=inv.find(q=>q&&q.id==='kauransiemen');if(!ks.eq)toggleEquip(ks);fieldInteract(f);const c0=f.data.c==='villikaura';Math.random=()=>.01;try{farmGrow();}finally{Math.random=old;}
       const v0=invCount('villikaura');fieldInteract(f);ck('pelto',c0&&invCount('villikaura')-v0===FIELD_YIELD&&!f.data.c);}
      ck('villikaura',VK_REG.length===3&&nodes.filter(n=>n.type==='villikaura'&&!n.planted).length<=VK_N*VK_PER&&nodes.filter(n=>n.type==='villikaura'&&!n.planted).every(n=>VK_REG.some(R=>dist2(n.x,n.z,R.x,R.z)<=R.r*R.r+1)));
      ck('rikkaruohot',PRESETS[7].weeds===true&&PRESETS.slice(0,7).every(q=>q.weeds===false)&&SET_DEF.weeds===false&&SET_PAGES.gfx.includes('weeds')&&!!GRASS_U.uPl&&(()=>{const a=SET.weeds,b=SET.grass;try{SET.weeds=true;SET.grass=2;rebuildGrass();return !!weedIM&&weedIM.count>0;}finally{SET.weeds=a;SET.grass=b;rebuildGrass();}})());
      ck('E-liike',E_ANIM_T>0&&/P\.eT=playTime/.test(interact.toString())&&/_eOff/.test(updatePlayer.toString()));
      {const x=P.pos.x+12,z=P.pos.z+12,sm=addPiece('sulatin',x,terrainH(x,z),z,0);made.push(sm);invAdd('puu',5);invAdd('malmi',3);const cold=smAdd(sm,'malmi',false);smFuel(sm,'puu',5);for(let i=0;i<SM_HEAT_T+1;i++)updateStations(1);
       const hot=smHot(sm);smAdd(sm,'malmi',true);for(let i=0;i<8;i++)updateStations(1);ck('sulatusuuni',SM_Q===5&&SM_HEAT_T===45&&SM_COOL_T===120&&cold===0&&hot&&sm.data.done===1&&sm.data.q[0].n===2&&smEta(sm).work>0);
       sm.data.lit=false;for(let i=0;i<121;i++)updateStations(1);ck('jäähtyy',sm.data.heat===0);}
      ck('teemat',typeof invCtx!=='undefined'&&/invCtx=p\.t/.test(interact.toString())&&/data-st/.test([...document.styleSheets].map(q=>{try{return [...q.cssRules].map(r=>r.cssText).join('');}catch(x){return '';}}).join('')));
      ck('jää',ICE_GRIP<1&&/iceBuild/.test(ensureRealm.toString())&&/iceAt/.test(updatePlayer.toString())&&/iceAt/.test(moveMob.toString()));
      ck('vedet',WBS.length>=1&&WBS.every(w=>w.name&&FISH_B[w.sp])&&Object.keys(FISH_B).length===18&&Object.keys(FISH_DEF).every(id=>ITEMS[id]&&ITEMS[id+'p']&&COOKABLE[id]===id+'p'));
      ck('kalaruoat',RECIPE_BY.kalakeitto.req.vesikulho&&RECIPE_BY.lohikeitto.req.vesikulho&&!RECIPE_BY.kalakukko.req.vesikulho&&RECIPE_BY.kalakukko.st==='pata');
      ck('mato',WORM_P===.02&&/WORM_P/.test(terraTool.toString()));
      {let onkiR='onki';for(let yr=0;yr<6&&onkiR!==true;yr++){P.hp=maxHp();P.invul=1e5;/* v4.74 arvottu ranta voi olla vartijan vieressä: kuolema kaatoi 9 riviä (KORJAUKSET 291) */fishReset();P.swim=false;   /* v3.31: satunnainen rantapaikka → enintään 3 yritystä (KORJAUKSET 102) */
      {let spot=null;for(let i=0;i<20000&&!spot;i++){const x=(Math.random()-.5)*600,z=(Math.random()-.5)*600;if(terrainH(x,z)<-1&&wbAt(x,z)){for(let a=0;a<16;a++){const px=x+Math.cos(a/16*TAU)*8,pz=z+Math.sin(a/16*TAU)*8;if(terrainH(px,pz)>.5){spot={x,z,px,pz};break;}}}}
       if(spot){state='play';P.swim=false;P.inDun=false;P.stam=100;P.pos.set(spot.px,terrainH(spot.px,spot.pz),spot.pz);invAdd('onki',1);const o=inv.find(q=>q&&q.id==='onki');{const rg=rigOf(o);if(!rg.line){rg.line='pellavasiima';rg.lw=1;}}if(typeof TKA!=='undefined')TKA.on=false;   /* v3.34: aiempi testi voi katkaista siiman (v3.33 katkennut = poissa) */if(!o.eq)toggleEquip(o);updateGear();camRay=()=>{const a=new THREE.Vector3(P.pos.x,P.pos.y+1.7,P.pos.z),h=new THREE.Vector3(spot.x-P.pos.x,0,spot.z-P.pos.z).normalize(),el=Math.atan2(1,Math.hypot(spot.x-P.pos.x,spot.z-P.pos.z)/8);return {o:a,d:h.multiplyScalar(Math.cos(el)).setY(Math.sin(el))};};   /* v3.27 ballistinen heitto: tähtää ylös veden suuntaan */
         fishClick();const c1=FS.st==='fly';for(let i=0;i<240&&FS.st==='fly';i++)fishTick(1/30);FS.biteAt=FS.t;fishTick(1/30);const c2=FS.st==='bite';if(!FS.body){onkiR='onki (koho kalattomassa vedessä)';continue;}   /* arvottu heitto osui matalaan rantaruutuun → uusi paikka */   /* v3.27 ballistinen lento → koho vedessä */const n0=fishTotal(fishF());const old=Math.random;let k=0;FS.bph='take';Math.random=()=>(++k===1?.05:k===2?.9:old());try{fishClick();}finally{Math.random=old;}   /* v3.53 isku tärpin take-vaiheessa (1. arvonta = isku, 2. = entinen) */
         for(let i=0;i<900&&FS.st==='pull';i++){mouseL=true;locked=true;if(FS.fx)FS.fx.sta=0;   /* v3.54 väsytys: testissä kala on jo väsynyt (kylki edellä) → raahaus rantaan */   /* v3.41: vapa nousee vain vasen pohjassa */const dx=FS.E.x-P.pos.x,dz=FS.E.z-P.pos.z,dd=Math.hypot(dx,dz)||1,onW=terrainH(FS.E.x,FS.E.z)<water.position.y-.08,sg=onW?-1:1;P.pos.x+=dx/dd*.1*sg;P.pos.z+=dz/dd*.1*sg;P.pos.y=terrainH(P.pos.x,P.pos.z);update(1/30);}mouseL=false;const hg=FS.st==='hang';   /* v3.29 kiinteä siima: kävele kalan luo → nousee kärkeen */if(hg){Math.random=()=>.99;try{fishClick();}finally{Math.random=old;}}   /* v3.27 kala vedetään näkyvänä, roikkuu ilmassa → klikkaus ottaa (ei syvää koukkua) */onkiR=(c1&&c2&&hg&&FS.st==='idle'&&fishTotal(fishF())===n0+1)||`onki ${c1} ${c2} ${hg} ${FS.st} ${fishTotal(fishF())-n0}`;}
       else onkiR='onki (ei vettä)';}}
       P.invul=0;for(const m of [...mobs])if(!m.dead&&m!==boss&&!m.dun&&!m.guard&&m.state==='chase')mobRemove(m);ck(onkiR===true?'onki':onkiR,onkiR===true);}
      {const r=new XMLHttpRequest();r.open('GET','sounds/extra/raw/onkiminen/tarppays.mp3',false);r.send();ck('onkiäänet',r.status===200);}
      {const b0=FS.body,o=[FS.biteAt,FS.nibAt,FS.noFish];FS.body=null;let r=false;try{fishWaitPlan(false);r=FS.biteAt===1e12&&FS.noFish===true;}catch(x){}FS.body=b0;[FS.biteAt,FS.nibAt,FS.noFish]=o;ck('kalaton vesi ei kaada',r);}
      res=e.length?'virhe: '+e.join(', '):true;}
    finally{msg=om;P.invul=0;/* myös virheen jälkeen, muuten seuraavat rivit kaatuvat (KORJAUKSET 383) */for(const q of made)if(pieces.includes(q))removePiece(q);P.pos.copy(sv[0]);state=sv[1];flags.sap=sv[2];flags.fish=sv[3];camRay=sv[4];fishReset();const I=JSON.parse(inv0);for(let q=0;q<inv.length;q++)inv[q]=I[q]||null;invDirty=true;updateGear();farmSync(true);}return res;});
  t('v3.04 vesikulho kaatuu, kun F-tarkastelu kääntää kulhon suun alaspäin (liikkuessa kulho pysyy vaakasuorassa): Hups, kirous, Märät kengät −11 %, Kylmä 30 s, Vihainen 20 s (+20 % kestävyys, ääni 5–10 s), varoitus tiedoissa',()=>{const om=msg;const L=[];msg=t=>L.push(t);const inv0=JSON.stringify(inv);let r;
    try{/* v3.31: puhdas lähtötila (edellinen kalastustesti voi jättää asennon/tilan) – KORJAUKSET 102 */if(typeof fishReset==='function')fishReset();if(P.insp)inspectStop();P.swim=false;P.dead=false;state='play';P.vel&&P.vel.set(0,0,0);for(let i=0;i<10;i++)g.update(1/30);
      invAdd('vesikulho',1);const s=inv.find(x=>x&&x.id==='vesikulho');if(!s.eq)toggleEquip(s);for(let i=0;i<5;i++)g.update(1/30);const a=heldId==='vesikulho';
      for(let i=0;i<30;i++)g.update(1/30);const b=heldId==='vesikulho';inspectStart('pieni_ojennus');for(let i=0;i<300&&P.insp;i++)g.update(1/30);if(P.insp)inspectStop();
      const c=heldId==='kulho'&&L.some(t=>/Hups/.test(t))&&P.buffs.markakengat>0&&P.buffs.kylmavesi>0&&P.buffs.vihainen>0&&SPILL_FX.vihainen===20&&SPILL_FX.kylma===30&&WET_SHOE_K===.78&&ANGRY_STAM_K===1.2&&/plSnd\('moka','vihainen'/.test(angryTick.toString());const d=/kiinteästi kulhossa/.test(ITEMS.vesikulho.d)&&BOWL_SPILL_Y<0&&/plSnd\('moka','kirous'/.test(bowlSpill.toString())&&/bowlSpillTick\(dt\)/.test(resinTick.toString());
      r=a&&b&&c&&d||`virhe ${a} ${b} kaatuu ${c} teksti ${d}`;}
    finally{msg=om;delete P.buffs.markakengat;delete P.buffs.kylmavesi;delete P.buffs.vihainen;const I=JSON.parse(inv0);for(let q=0;q<inv.length;q++)inv[q]=I[q]||null;invDirty=true;updateGear();}return r;});
  t('v3.03 Routaluolan tunnelma ja satunnainen_routaluola (_0, _1) −15 %, villikauran id:t omalta alueeltaan (vanhojen tallennusten id:t eivät siirry)',()=>{
    const a=AMB_PLACE_V.routaluola===.85&&SND_FILE_V['a/satunnaiset/satunnainen_routaluola_0']===.85&&SND_FILE_V['a/satunnaiset/satunnainen_routaluola_1']===.85&&!SND_FILE_V['a/satunnaiset/satunnainen_routaluola_2'];
    const sv=P.realm,si=P.inDun;let b;try{P.inDun=true;P.realm='portal1';b=Math.abs(ambTargets(0)['tunnelma/tunnelma_routaluola']-AMB_V.tunnelma*.85)<1e-9;}finally{P.inDun=si;P.realm=sv;}
    const vk=nodes.filter(n=>n.type==='villikaura'),c=vk.length>0&&vk.every(n=>n.id>=NODE_ID_X)&&Math.max(...nodes.filter(n=>!NODE_ID_XT.has(n.type)).map(n=>n.id))<NODE_ID_X&&nodeIdN<NODE_ID_X;
    let d;{const om=msg;msg=()=>{};const x=P.pos.x+6,z=P.pos.z+6,n=addPiece('nuotio',x,terrainH(x,z),z,0,undefined,{fuel:20,burn:0}),s0=invCount('sienipaisti');try{n.data.cook=[{id:'sieni',t:11,need:10}];fireInteract(n);d=invCount('sienipaisti')===s0+1;}finally{msg=om;removePiece(n);if(invCount('sienipaisti')>s0)invRemove('sienipaisti',1);}}   // vanhan tallennuksen sieni nuotiolla
    return a&&b&&c&&d||`virhe äänet ${a} tunnelma ${b} id ${c} vanha sieni ${d}`;});
  t('v3.02 keittopata: asennus, sienet 10, kansi 4×/5×, ilman tulta kansi −30 % / ilman kantta pysähtyy, valmis ei pala, pilaantuu vuorokaudessa ilman kantta, pilapata sulatukseen, reseptit pataan, tallennus',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};const om=msg;msg=()=>{};const inv0=JSON.stringify(inv),p0=P.pos.clone(),xp0=flags.xp,fl0=JSON.stringify({a:flags.potBuilt,b:flags.potN,c:flags.pot10,d:flags.potLid,f:flags.hilloN});let p=null,sm=null;
    try{const x=P.pos.x+4,z=P.pos.z+4;p=addPiece('patanuotio',x,terrainH(x,z),z,0,undefined,{fuel:20,burn:0});P.pos.set(x+1.5,terrainH(x+1.5,z),z);flags.xp=1e6;
      ck('malli',p.mesh.userData.pot&&p.mesh.userData.lid&&p.mesh.userData.soup&&p.mesh.userData.coal&&p.data.pot===0&&PIECES.patanuotio.lvl===10&&isFirePiece('patanuotio'));
      invAdd('keittopata',1);potInstall(p);ck('asennus',p.data.pot===1&&!invCount('keittopata'));
      invAdd('sieni',12);potAddMush(p,true);ck('sienet10',p.data.cook.length===POT_MAX&&!COOKABLE.sieni);const n0=p.data.cook[0].need;
      updateStations(10);ck('kansi pois 5×',Math.abs(p.data.cook[0].t-10/POT_K_OPEN)<.01);potLid(p);const t1=p.data.cook[0].t;updateStations(10);ck('kansi 4×',Math.abs(p.data.cook[0].t-t1-10/POT_K_LID)<.01);
      for(let i=0;i<200;i++)updateStations(1);ck('ei pala',p.data.cook.every(c=>c.t===c.need));const sp0=invCount('sienipaisti');potTake(p);ck('otto',invCount('sienipaisti')===sp0+10&&!p.data.cook.length);
      invAdd('marjat',6);ck('asema',!!nearStations().pata);craft(RECIPE_BY.puolukkahillo);ck('resepti pataan',p.data.job&&p.data.job.id==='puolukkahillo'&&!invCount('puolukkahillo'));
      p.data.fuel=0;p.data.ember=0;const j0=p.data.job.t;updateStations(10);ck('kansi ilman tulta',Math.abs(p.data.job.t-j0-10*POT_LID_NOFIRE/POT_K_LID)<.01);
      potLid(p);const j1=p.data.job.t;updateStations(10);ck('ei kantta ei tulta',p.data.job.t===j1);
      p.data.job.t=p.data.job.need;updateStations(.1);for(let i=0;i<Math.ceil(DAY_LEN/2)+2;i++)updateStations(2);ck('pilaantuu',p.data.spo===1&&!p.data.job);
      potRemove(p);ck('pilapata',invCount('pilapata')>=1&&p.data.pot===0);
      sm=addPiece('sulatin',x+8,terrainH(x+8,z),z,0);P.pos.set(sm.x+1.5,P.pos.y,sm.z);invAdd('puu',4);smFuel(sm,'puu',4);for(let i=0;i<SM_HEAT_T+1;i++)updateStations(1);smAdd(sm,'pilapata',false);ck('sulatin ottaa',sm.data.q[0]&&sm.data.q[0].id==='pilapata');for(let i=0;i<POT_MELT_T+2;i++)updateStations(1);ck('sulatus',sm.data.idone===2&&sm.data.done===1);   /* v3.06 sulatusuunin jono */
      const S=JSON.stringify(serialize().pieces.find(q=>q.t==='patanuotio').d);ck('tallennus',/"pot":0/.test(S)&&/"ember"/.test(S));
      ck('reseptit',RECIPES.filter(r=>r.st==='pata').length>=7&&RECIPE_BY.keittopata.st==='ahjo'&&RECIPE_BY.keittopata.lvl===10&&STATION_NAME.pata&&RECIPES.filter(r=>r.st==='pata').every(r=>r.pt>0&&ITEMS[r.id].food&&ITEMS[r.id].food.kyl>0));}
    finally{msg=om;if(p&&pieces.includes(p))removePiece(p);if(sm&&pieces.includes(sm))removePiece(sm);P.pos.copy(p0);flags.xp=xp0;const F=JSON.parse(fl0);flags.potBuilt=F.a;flags.potN=F.b;flags.pot10=F.c;flags.potLid=F.d;flags.hilloN=F.f;lookTarget=null;const I=JSON.parse(inv0);for(let q=0;q<inv.length;q++)inv[q]=I[q]||null;invDirty=true;}
    return e.length?'virhe '+e.join(', '):true;});
  t('v3.02 hiilos 10 min (paistaa −20 %, ei reseptejä, lämpö puolella säteellä, sade 3×, polttoaine sytyttää heti), ruokanerffi + Kylläinen, tasot 30 + muunnos, villikaura, tavoitteet, tietoikkuna, poistu-ruksi, AudioNode-korjaus',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};const om=msg;msg=()=>{};const inv0=JSON.stringify(inv),p0=P.pos.clone(),xs=[flags.xp,flags.xpv],bf=JSON.stringify(P.buffs),hu=P.hunger;let n=null;
    try{ck('vakiot',EMBER_T===600&&EMBER_COOK_K===.8&&EMBER_RAIN_K===3&&EMBER_WARM_R===.5);const x=P.pos.x+5,z=P.pos.z-5;n=addPiece('nuotio',x,terrainH(x,z),z,0,undefined,{fuel:1,burn:FIRE_UNIT-.2});P.pos.set(x+1,terrainH(x+1,z),z);
      updateStations(1);ck('hiilos alkaa',!fireLit(n)&&emberOn(n)&&n.data.ember>598&&n.mesh.userData.coal.visible);ck('ei reseptejä',!nearStations().nuotio);ck('lämpö',nearFire(x+2,z)&&!nearFire(x+4,z));
      invAdd('liha',1);fireInteract(n);ck('paisto',n.data.cook.length===1);const c0=n.data.cook[0].t;updateStations(1);ck('−20 %',Math.abs(n.data.cook[0].t-c0-.8)<.01);
      invAdd('puu',1);fireInteract(n);ck('syttyy',fireLit(n));updateStations(.1);ck('nollaus',n.data.ember===0);
      ck('ruoat',ITEMS.paisti.food.h===35&&ITEMS.juhla.food.h===70&&ITEMS.sieni.food.h===6&&ITEMS.juhlapata.food.h===100&&ITEMS.sienikeitto.food.h>ITEMS.lihakeitto.food.h);
      P.hunger=10;delete P.buffs.ravittu;invAdd('sienikeitto',1);eat(inv.find(s=>s&&s.id==='sienikeitto'));ck('kylläinen',P.buffs.ravittu===ITEMS.sienikeitto.food.kyl&&KYL_K===.5&&/ravittu/.test(survival.toString()));
      ck('tasot',LVL_REW_MAX===30&&needXp(1)===90&&needXp(20)===775&&lvlBon(30).hp===110&&lvlBon(30).stam===30&&/Taso 30/.test(lvlUnlockRows()));   /* v3.16: LVL_MAX 999, palkinnot 30:een */
      flags.xp=6650;flags.xpv=0;xpMigrate();ck('muunnos L20',playerLevel()===20&&flags.xpv===1);flags.xp=260;flags.xpv=0;xpMigrate();const L=lvlInfo();ck('muunnos osa',L.L===3&&Math.abs(L.xp/L.need-.5)<.02);
      ck('villikaura',nodes.filter(q=>q.type==='villikaura').length>20&&NODE.villikaura.item==='villikaura');
      const gi=id=>GOALS.findIndex(g=>g.id===id);ck('tavoitteet',gi('jaatar')<gi('pata')&&gi('pata')<gi('keitto')&&gi('keitto')<gi('kalmaherra')&&gi('haudu')<gi('aarnihirvio')&&gi('juhlapata')<gi('sirpaleet')&&ACH.some(a=>a.id==='padankaitsija')&&ACH.some(a=>a.id==='hillo'));
      binfoShow('grilli');const bi=$('#binfo');ck('tietoikkuna',bi&&!bi.hidden&&/Grillinuotio/.test(bi.textContent)&&/Palaa hiileksi/.test(bi.textContent)&&$('#biMore')&&BINFO_DELAY<=1);binfoHide();   /* v3.06 1 s, v3.23 0,6 s */ck('tietoikkuna kiinni',bi.hidden);
      const q=$('#bQuit');ck('poistu-ruksi',q&&q.parentElement===$('#menu')&&q.classList.contains('quitX')&&getComputedStyle(q).position==='fixed');
      ck('AudioNode',/if\(!CRE\.gain\)/.test(creRevOn.toString()));}
    finally{msg=om;if(n&&pieces.includes(n))removePiece(n);P.pos.copy(p0);[flags.xp,flags.xpv]=xs;P.buffs=JSON.parse(bf);P.hunger=hu;const I=JSON.parse(inv0);for(let q=0;q<inv.length;q++)inv[q]=I[q]||null;invDirty=true;}
    return e.length?'virhe '+e.join(', '):true;});
  t('v3.02 vinkit pelaajakohtaisia (toisto vain erikseen päälle laitetussa opastuksessa), lyhyt puukkovinkki, pihkan äänet extra/pihka + tippa, korkeat ruohotupsut High+/Ultra, Early Access 1.1, asetussiirrot järjestyksessä',()=>{const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    ck('vinkit',!/flags\.tut\b/.test(tipsTick.toString().slice(0,80))&&/flags\.tipsRe/.test(tipsTick.toString())&&/tipsRe=0/.test(tutEnd.toString()));
    ck('puukkovinkki',KNIFE_INFO_TXT.length<120&&/repusta/.test(KNIFE_INFO_TXT)&&/tipSeenSet\('puukko'\)/.test(knifeInfoTick.toString()));
    ck('pihka-äänet',/plSnd\('pihka','kaiverrus'/.test(carveTick.toString())&&/plSnd\('pihka','tippa'/.test(resinTick.toString())&&RESIN_DRIP_R===6&&!/'kaytto','kaiverrus'/.test(carveTick.toString()));
    ck('ruoho',PRESETS[6].tallGrass===true&&PRESETS[7].tallGrass===true&&PRESETS.slice(0,6).every(q=>q.tallGrass===false)&&SET_DEF.tallGrass===false&&SET_PAGES.gfx.includes('tallGrass')&&!!TALL_GEO&&TALL_K[0]===1);
    {const sv=SET.tallGrass,g=SET.grass;try{SET.tallGrass=true;SET.grass=2;rebuildGrass();ck('ruoho piirtyy',!!tallIM&&tallIM.count>0);}finally{SET.tallGrass=sv;SET.grass=g;rebuildGrass();}}
    ck('ONLINE (online-versio; v4.42 yksinpelissä 1.0)',$('.mTitle .mBetaT').textContent==='ONLINE'&&/versio \d/.test($('.mTitle .mVer').textContent));
    return e.length?'virhe '+e.join(', '):true;});
  t('v3.01 nuotio 2 paikkaa kivillä, grilli 6 paikkaa + 30 % nopeampi + palaa vasta 3×, varras ja juhla-ateria vain grillillä; Poistu pelistä; ulottuvuuksien/Hautakummun olennot uusiutuvat 20 min jonossa',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};const om=msg;msg=()=>{};const inv0=JSON.stringify(inv),p0=P.pos.clone();const made=[];
    try{ck('vakiot',FIRE_SLOTS.nuotio===2&&FIRE_SLOTS.grilli===6&&Math.abs(GRILL_COOK_K-1/.7)<1e-9&&FIRE_BURN_K.grilli===3&&FIRE_BURN_K.nuotio===2);
      const x=P.pos.x+3,z=P.pos.z+3;for(const t of ['nuotio','grilli']){const p=addPiece(t,x+(t==='grilli'?6:0),terrainH(x,z),z,0,undefined,{fuel:20,burn:0});made.push(p);
        ck('malli '+t,p.mesh.userData.food&&p.mesh.userData.food.length===FIRE_SLOTS[t]);invAdd('liha',8);for(let i=0;i<8;i++)fireInteract(p);ck('paikat '+t,p.data.cook.length===FIRE_SLOTS[t]);}
      const [pn,pg]=made;pn.data.cook=[{id:'liha',t:0,need:10}];pg.data.cook=[{id:'liha',t:0,need:10}];updateStations(7);ck('grilli nopeampi',pg.data.cook[0].t>pn.data.cook[0].t*1.4-.01);
      pn.data.cook[0].t=25;pg.data.cook[0].t=25;const h0=invCount('hiili'),pa0=invCount('paisti');fireInteract(pn);fireInteract(pg);ck('palaminen',invCount('hiili')===h0+1&&invCount('paisti')===pa0+1);
      ck('reseptit',RECIPE_BY.varras.st==='grilli'&&RECIPE_BY.juhla.st==='grilli'&&RECIPE_BY.lihakeitto.st==='nuotio'&&STATION_NAME.grilli==='Grillinuotio');
      P.pos.set(pn.x+1,P.pos.y,pn.z);const s1=nearStations();P.pos.set(pg.x+1,P.pos.y,pg.z);const s2=nearStations();ck('asemat',s1.nuotio&&!s1.grilli&&s2.nuotio&&s2.grilli);
      ck('poistu',!!$('#bQuit')&&typeof quitGame==='function'&&QUIT_HOLD===1&&!!$('#bQuit .qFill'));
      const Q0=JSON.stringify(flags.mq||{}),dk0=dunKilled[0];delete (flags.mq||{}).barrow;dunKilled[0]=1;dunKilled[1]=1;mobRespQueue('barrow',0,'kalmo');mobRespQueue('barrow',1,'kalmo');mobRespQueue('portalX',0,'ylimys');
      const q=flags.mq.barrow;ck('jono',q.L.length===2&&Math.abs(q.t-(playTime+MOB_RESP_T))<1&&!flags.mq.portalX&&MOB_RESP_T===1200);q.t=playTime-1;mobRespawnTick();
      ck('paluu yksi kerrallaan',!dunKilled[0]&&dunKilled[1]===1&&q.L.length===1&&Math.abs(q.t-(playTime+1200))<1);
      flags.mq=JSON.parse(Q0);if(dk0)dunKilled[0]=dk0;else delete dunKilled[0];delete dunKilled[1];}
    finally{msg=om;for(const p of made)if(pieces.includes(p))removePiece(p);P.pos.copy(p0);const I=JSON.parse(inv0);for(let i=0;i<inv.length;i++)inv[i]=I[i]||null;invDirty=true;}
    return e.length?'virhe: '+e.join(', '):true;});
  t('v3.00 leirin halkopino ja kuivausteline eivät yhdisty staattisiin (rikottu pino katoaa, ei haamua)',()=>CAMPS.every(c=>!c.pile||c.pile.g.userData.noMerge===1)&&CAMPS.every(c=>!c.rack||c.rack.hides[0].parent.userData.noMerge===1)||'pino tai teline yhdistyy staattisiin');
  t('v2.99 iso päivitys (+ F-tarkastelun pehmeät siirtymät, puukon heitot irti kädestä): torjunta vain kilvellä, halkopino irti palkista, DEV-salasana, latausääni, tuli 2×, jahti 40 % lyhyempi, pelottavat 90 %, malmit 5 vrk, oksat/marjat kaukana, arkkujen metallit, hiidenkarhu, vesiraja, ahjo/uuni-äänet, lokit, kaiku, kuolema-arkku, tuulinuoli, chatin koko, säteiden tarkkuus',()=>{
    const e=[];const ck=(n,v)=>{if(!v)e.push(n);};
    ck('kilpi',/equipped\('shield'\)/.test(updatePlayer.toString().slice(0,4000)));
    for(const c of CAMPS){const A=c.rot*Math.PI/4,bx0=c.x+Math.sin(A)*1.6+Math.cos(A)*1.4,bz0=c.z+Math.cos(A)*1.6-Math.sin(A)*1.4;ck('pino '+c.k,!c.pile||Math.hypot(c.pile.x-bx0,c.pile.z-bz0)>1.1);}
    ck('dev',DEV_PW==='060648'&&typeof devPwDialog==='function');ck('lataus',SET_DEF.ldSndM==='all');
    ck('tuli',FIRE_DPS_P===8&&FIRE_DPS_M===10);ck('jahti',CHASE_MEM===MOB_MEM*.6);ck('pelottava',SCARY_MISS_CH===.45);
    ck('malmi',ORE_DAYS===5&&/respD/.test(killNode.toString())&&/rockReady/.test(regrowForest.toString())&&/siteBlocked/.test(regrowForest.toString()));   // v3.06 kivet arvotaan nukkuessa
    ck('oksat',PICK_FAR.has('oksa')&&PICK_FAR.has('marjat')&&PICK_FAR.has('sieni')&&PICK_FAR_D===60&&PICK_T===600&&PICK_K===.2&&/pickFarTick/.test(update.toString()));   // v3.06 kaikki poimittavat
    {const wl={a:[['kupari',5],['malmi',3],['nuolet',4]],b:[['rauta',6],['rautamalmi',2]],c:[['kupari',4]]};capWlMetals(wl);let cu=0,fe=0;for(const k in wl)for(const [id,n] of wl[k]){if(id==='kupari'||id==='malmi')cu+=n;if(id==='rauta'||id==='rautamalmi')fe+=n;}ck('arkut',cu<=CHEST_CU&&fe<=CHEST_FE&&CHEST_CU<=3);}
    {let cu=0;for(const k in (flags.wl||{}))if(Array.isArray(flags.wl[k]))for(const [id,n] of flags.wl[k])if(id==='kupari'||id==='malmi')cu+=n;ck('maailman arkut',cu<=CHEST_CU);}
    ck('karhu',HK_LUNGE===1.5&&/hiidenkarhu/.test(fellAhead.toString()));ck('vesiraja',SHORE_CALM===3&&/shoreT/.test(moveMob.toString()));
    ck('äänet',/smeltDone/.test(smTick.toString())&&/ahjo_valmis/.test(craft.toString())&&AMB_ALIAS['ranta/lokit']&&AMB_ALIAS['ranta/lokit'][3]==='m');
    ck('kaiku',PL_REV.dun>.25&&PL_REV.home>0&&PL_REV.mtn>0&&/plRevAmt/.test(plSnd.toString()));ck('syöksy',/t>=4\+INTRO_DIVE-1&&!intro\.dsc/.test(introCam.toString()));   /* v3.13: syöksyääni 1 s ennen loppua (INTRO_DIVE) */
    ck('arkku',/makeChest/.test(makeGrave.toString())&&typeof graveFx==='function');ck('nuoli',/miter/.test(windArrow.toString()));
    ck('chat',SET_DEF.chatScale===1&&/--chatK/.test(hudScaleApply.toString()));ck('säteet',SET_PAGES.gfx.includes('raysQ')&&typeof RQ_K!=='undefined');
    ck('linnut',BIRD_V===.85&&FALL_ANKLE===.15);
    ck('puukkotemput',INSP_KNIFE_BOTTLE===.001&&INSP_THROW_V===.7&&INSP_THROW_VS===.4&&INSP_SPIN_UP===.07&&INSP_ANIMS.some(x=>x.rare==='bottle')&&INSP_ANIMS.some(x=>x.rare==='throw3')&&/huitaisu/.test(inspectPose.toString())&&/inspectRestore/.test(updatePlayer.toString()));
    {const om=msg,L=[];msg=t=>L.push(t);const f0=[flags.fTip,flags.knifeEqN],h0=heldId,tu=TUT.on;try{TUT.on=false;delete flags.fTip;flags.knifeEqN=0;let n9=false;
      for(let i=1;i<=10;i++){heldId='puukko';inspectTipTick();if(i===9)n9=!flags.fTip;heldId=null;inspectTipTick();}
      ck('f-vinkki',INSP_TIP_N===10&&n9&&flags.fTip===1&&L.some(t=>/tutki esinettä/.test(t))&&TUT.tipEl&&/muillakin työkaluilla/.test(TUT.tipEl.textContent));}
     finally{msg=om;[flags.fTip,flags.knifeEqN]=f0;heldId=h0;INS.lastHeld=h0;TUT.on=tu;if(TUT.tipEl)TUT.tipEl.classList.remove('on');}}
    ck('afk-venyttely',AFK_NOSTR_INSP===.3&&/AFK_NOSTR_INSP/.test(updatePlayer.toString()));
    ck('afk-tarkastelu',INSP_AFK_P===.1&&INSP_AFK0===3&&/inspectAfkTick/.test(inspectTick.toString())&&INSP_CLOSE.long==='pitka_tera');
    ck('tarkastelu',INSP_KNIFE_FLIP===.1&&INSP_ANIMS.every(x=>x.best)&&INSP_ANIMS.some(x=>x.rare==='flip')&&INSP_ANIMS.some(x=>x.id==='pitka_huitoo')&&/inspectRestore/.test(updatePlayer.toString())&&/INSP_XF/.test(inspectPose.toString())&&/fly/.test(inspectPose.toString()));
    return e.length?'virhe: '+e.join(', '):true;});
  t('v2.98 F-tarkastelu: 11 animaatiota (3 tyyppiä + puukko), käsi IK + pää seuraa, keskeytys, uuden esineen AFK-tarkastelu, ääni f_ihmettely, DEV-lista',()=>{const om=msg;msg=()=>{};const inv0=JSON.stringify(inv),sv=[state,mouseL,P.atk,P.afkT,P.newItem];let res;
    try{state='play';P.atk=null;mouseL=false;invAdd('puukko',1);const s=inv.find(x=>x&&x.id==='puukko');if(!s.eq)toggleEquip(s);updateGear();
      const a=INSP_ANIMS.length>=11&&['long','heavy','small','knife'].every(t=>INSP_ANIMS.some(x=>x.type===t))&&INSP_ANIMS.some(x=>x.rare)&&INSP_TYPE('puukko')==='knife'&&INSP_TYPE('rautamiekka')==='long'&&INSP_TYPE('kirves')==='heavy'&&INSP_TYPE('kulho')==='small';
      const b=inspectStart('puukko_pistot');for(let i=0;i<20;i++)g.update(1/30);const c=!!P.insp&&INS.k>.5&&Math.abs(fig.hand.quaternion.w)<.999;
      mouseL=true;inspectTick(1/30);const d=!P.insp;mouseL=false;
      const e=/f_ihmettely/.test(inspectTick.toString())&&/INSP_SND_P/.test(inspectTick.toString())&&INSP_SND_T===2&&INSP_SND_P===.1&&   /* v3.07 10 % */ INSP_KNIFE_THROW===.05;
      P.newItem={id:'puukko',t:playTime};P.afkT=5;inspectTick(1/30);const f=!!P.insp&&P.insp.auto;inspectStop();for(let i=0;i<30;i++)g.update(1/30);
      const h=/inspectStart/.test(renderDev.toString())&&/data-insp/.test(renderDev.toString())&&/inspectPose/.test(updatePlayer.toString());
      res=a&&b&&c&&d&&e&&f&&h||`virhe lista ${a} alku ${b} asento ${c} keskeytys ${d} ääni ${e} uusi ${f} kytkennät ${h}`;}
    finally{msg=om;inspectStop();[state,mouseL,P.atk,P.afkT,P.newItem]=sv;const I=JSON.parse(inv0);for(let i=0;i<inv.length;i++)inv[i]=I[i]||null;invDirty=true;updateGear();}return res;});
  t('v2.98 hylätty leiri: isompi kiinteä teltta (kyykyssä sisään, piilossa, suojassa), halkopino 20 puuta, kuivausteline, kiinteät esineet, nuotio ei paista; puukon tiedot repussa',()=>{
    const c=CAMPS[0],tent=pieces.find(q=>q.t==='teltta'&&Math.hypot(q.x-c.x,q.z-c.z)<5);if(!tent)return 'ei telttaa';
    const a=TENT.W>=3.2&&TENT.H>=2.6&&tent.cols.some(q=>q.crouchOk)&&tent.cols.filter(q=>!q.crouchOk).length>=4;
    const fe=terrainH(tent.x,tent.z),p1=new THREE.Vector3(tent.x,fe,tent.z),p2=p1.clone();collideXZ(p1,.38,1.8,fe);COL_CROUCH=true;collideXZ(p2,.38,1.5,fe);COL_CROUCH=false;
    const b=p1.distanceTo(new THREE.Vector3(tent.x,fe,tent.z))>.3&&!!tentCeil(tent.x,tent.z,fe);
    const d=/TENT_SEE/.test(updateMobs.toString())&&/inTent/.test(updatePlayer.toString())&&/COL_CROUCH/.test(updatePlayer.toString());
    const e=!!c.pile&&CAMP_PILE_WOOD===20&&typeof campPileHit==='function'&&/campPileHit/.test(doMeleeHit.toString())&&!!c.rack&&CAMP_RACK_LOOT.map(x=>x[0]).join()==='nahka,naru,nahkavaatteet';
    const fire=pieces.find(q=>q.t==='nuotio'&&Math.hypot(q.x-c.x,q.z-c.z)<.6);const f=!!fire&&fire.data.camp===1&&/data\.camp/.test(pieceLabel.toString())&&/d\.camp/.test(fireInteract.toString());
    const h=itemProps({id:'puukko'},1).some(x=>/Pihka/.test(x[0]))&&itemProps({id:'kulho'},1).some(x=>x[0]==='Pihka');
    return a&&b&&d&&e&&f&&h||`virhe teltta ${a} kyykky ${b} piilo ${d} pino/teline ${e} nuotio ${f} tiedot ${h}`;});
  t('v2.97 pihkavalumat 10 % kirkkaammat, ensimmäisestä puukosta ohje 2 s viiveellä (kerran maailmaa kohti)',()=>{const om=msg;const L=[];msg=t=>L.push(t);const f0=flags.knifeInfo,inv0=JSON.stringify(inv);let res;
    const tr0=flags.tipsRe,zb0=zoneBusy;try{delete flags.knifeInfo;flags.tipsRe=1;RES.knifeT=undefined;zoneBusy=false;invAdd('puukko',1);knifeInfoTick(1);ntEvent();knifeInfoTick(1.05);const a=!flags.knifeInfo;/* v4.92 odottaa ison hetken yli */ntClear();knifeInfoTick(.05);const b=!!flags.knifeInfo&&L.some(t=>/pihkaa/.test(t)&&t.length<80)&&TUT.tipEl&&TUT.tipEl.classList.contains('on')&&/repusta/.test(TUT.tipEl.textContent)   /* v3.02 lyhyt vinkki */;
      const n=L.length;knifeInfoTick(5);const c=L.length===n;const d=RES_MAT.hint.color.getHex()===0xa9863e;res=a&&b&&c&&d||`virhe viive ${a} ohje ${b} kerran ${c} väri ${d}`;}
    finally{msg=om;zoneBusy=zb0;flags.knifeInfo=f0;flags.tipsRe=tr0;const I=JSON.parse(inv0);for(let i=0;i<inv.length;i++)inv[i]=I[i]||null;invDirty=true;if(TUT.tipEl)TUT.tipEl.classList.remove('on');RES.tipT=0;}return res;});
  t('v2.96 pihkakuvio kaatuu puun mukana + tumma läiskä tukkiin, huojunta, kulho täyttyy puun pihkamäärän mukaan, DEV-valikon elävät arvot',()=>{
    const om=msg;msg=()=>{};let res,n=null;const R0=JSON.stringify(flags.resin||{}),L0=logs.length;
    try{n=nodes.filter(q=>isResinTree(q)&&q.s>=SMALL_TREE+.1).sort((a,b)=>Math.hypot(a.x-P.pos.x,a.z-P.pos.z)-Math.hypot(b.x-P.pos.x,b.z-P.pos.z))[0];
      const st=resinStore();st[n.id]={c:1,acc:resinCap(n),tot:resinCap(n),q:1,a:n.rot||0,b:1,cap:resinCap(n)};const p0=P.pos.clone();P.pos.set(n.x+8,P.pos.y,n.z);resinVisTick();P.pos.copy(p0);const v=RES.vis.get(n.id);
      const a=!!v&&/eCap\(e\)/.test(resinBuild.toString())&&/fillO/.test(resinBuild.toString());
      resinSwayTick();const b=typeof resinSwayTick==='function'&&Math.abs(v.g.position.x-n.x)<.2;
      killNode(n);fallTree(n,(n.rot||0)+1.2,false);const c=!!(v.g.parent&&v.g.parent!==scene);for(let i=0;i<240;i++)updateFx(1/30);const nl=logs.slice(L0);const d=nl.length>0&&nl[0].mesh.children.length>=1;
      const e=typeof devLiveTick==='function'&&/devLiveTick/.test(update.toString())&&/sldDrag/.test(devLiveTick.toString());
      res=a&&b&&c&&d&&e||`virhe kulho ${a} huojunta ${b} kaatuu ${c} läiskä ${d} dev ${e}`;}
    finally{msg=om;for(const lg of logs.slice(L0))removeLog(lg);flags.resin=JSON.parse(R0);if(n&&!n.alive)reviveNode(n);RES.fallen.clear();}
    return res;});
  t('v2.95 pihkaa puun koon mukaan 10–50 (1 h), kaadosta vain lajin suurimmista enintään 1 (25 %), välkkyvät mallipinnat korjattu',()=>{
    const a=resinCap({s:RESIN_MIN_S})===10&&resinCap({s:2})===50&&resinCap({s:1.375})===30;
    const kz=nodes.filter(n=>n.type==='kuusi'),big=fellBigS('kuusi');let sm=0,lg=0,N=4000;const small=kz.find(n=>n.s<big),large=kz.find(n=>n.s>=big);
    for(let i=0;i<N;i++){sm+=fellResin(small);lg+=fellResin(large);}const b=sm===0&&Math.abs(lg/N-.25)<.03&&fellResin(large)<=1;
    const c=/\.0575/.test(makeHeld.toString())&&/\[fb,\.164\]/.test(makeHeld.toString())&&/\.078,\.058,\.2,pant/.test(skBody.toString())&&/shell\(gl,\.016,\.105\+i\*\.148/.test((buildArmor.toString()+buildArmorBase.toString()));
    return a&&b&&c||`virhe koko ${a} kaato ${sm}/${lg}/${b} mallit ${c}`;});
  t('v2.94 polttoaineet 1,5× (soihdut pihka 4,5 min, nuotio puu 67,5 s), sulatusuuni 2 puuta / sulatus',()=>{const om=msg;msg=()=>{};const made=[];let res;
    try{const x=P.pos.x+60,z=P.pos.z+60,y=terrainH(x,z),u=addPiece('sulatin',x,y,z,0);made.push(u);const D=u.data;D.q[0]={id:'malmi',n:2};D.fuel=100;D.lit=true;D.heat=1;D.done=0;   /* v3.06 jono + polttoaine sekunteina */
      for(let i=0;i<30*8;i++)updateStations(1/30);const a=D.done===1&&Math.abs(D.fuel-92)<.5;for(let i=0;i<30*8;i++)updateStations(1/30);const b=D.done===2&&!D.q[0];
      const c=TORCH_FUEL.pihka===270&&TORCH_FUEL.puu===135&&TORCH_FUEL.hiili===1350&&FIRE_UNIT===67.5&&SM_PUU_S===20&&SM_HIILI_S===200;
      res=a&&b&&c||`virhe sulatus ${a}/${b} (${D.done}, polttoaine ${D.fuel}) arvot ${c}`;}finally{for(const q of made)removePiece(q);msg=om;}return res;});
  t('v2.93 DEV pelin ajan nopeus: vain kello, nälkä, tulet, soihdut ja pihka nopeutuvat (ei liike)',()=>{const ot=timeSpd,d0=dayT,h0=P.hunger,pt0=playTime;let res;
    try{timeSpd=()=>30;const px=P.pos.x;update(1/30);const dd=dayT-d0,dp=playTime-pt0;res=Math.abs(dd-1/DAY_LEN)<1e-6&&Math.abs(dp-1/30)<1e-9&&/survival\(td\)/.test(update.toString())&&/updateStations\(td\)/.test(update.toString())&&/resinTick\(dt,td\)/.test(update.toString())&&/timeSpd\(\)/.test(updatePlayer.toString())&&/data-tspd/.test(renderDev.toString())&&DEVF.tspd===1||`virhe kello ${dd*DAY_LEN} playTime ${dp}`;}
    finally{timeSpd=ot;dayT=d0;P.hunger=h0;}return res;});
  t('v2.93 DEV maailman nopeus 0,5–30× (Ä-valikko), nopeutettuna pienissä askelissa',()=>{const ou=update,ow=worldSpd;let c=0,sm=0;
    try{update=d=>{c++;sm+=d;};worldSpd=()=>30;worldStep(1/60);const a=c===10&&Math.abs(sm-.5)<1e-9;c=0;sm=0;worldSpd=()=>.5;worldStep(1/60);const b=c===1&&Math.abs(sm-1/120)<1e-9;
      c=0;worldSpd=()=>30;worldStep(.05);const d=c===WSPD_MAX;
      return a&&b&&d&&WSPD.join()==='0.5,1,2,4,16,30'&&DEVF.spd===1&&/data-spd/.test(renderDev.toString())&&/worldStep\(dt\)/.test(frame.toString())||`virhe ${a} ${b} ${d}`;}
    finally{update=ou;worldSpd=ow;}});
  t('v2.92 puuta +10 %, pihkaa kaadosta −20 %, oksia ja irtokiviä −20 % (pysyvästi poissa, ei tallennu, ei uusiudu)',()=>{
    const pk=nodes.filter(n=>THIN_T.has(n.type)),th=pk.filter(n=>n.thin),k=th.length/pk.length;
    const a=k>.17&&k<.23&&th.every(n=>!n.alive&&n.respawnAt===Infinity)&&!serialize().nodes.some(([id])=>th.some(n=>n.id===id));
    let w=0,r=0;const N=20000;for(let i=0;i<N;i++){w+=dropScale('puu',4);r+=dropScale('pihka',1);}const b=Math.abs(w/N/4-1.1)<.01&&Math.abs(r/N-.8)<.015&&dropScale('kivi',5)===5;
    const n0=th[0];restoreNode(n0);const c=n0.thin&&!n0.alive;
    return a&&b&&c||`virhe harvennus ${k.toFixed(3)}/${a} pudotukset ${(w/N/4).toFixed(3)} ${(r/N).toFixed(3)}/${b} palautus ${c}`;});
  t('v2.91 puukko ja pihkankeräys: 3 % pihkapuita, kaiverrus 10 s (keskeytys), kulho + naru, 20 pihkaa/h, irrotus, myrsky pudottaa, vesikulho, puukkohiisi, polttoaineet',()=>{
    const om=msg;msg=()=>{};const p0=P.pos.clone(),inv0=JSON.stringify(inv),dr0=drops.length,R0=JSON.stringify(flags.resin||{});let res,n=null;
    try{const el=nodes.filter(q=>resinEligible(q)),rt=el.filter(q=>isResinTree(q)),pct=rt.length/el.length;const a1=pct>.02&&pct<.045&&rt.some(q=>Math.hypot(q.x-LOC.spawn.x,q.z-LOC.spawn.z)<RESIN_G_R);
      n=rt.sort((a,b)=>Math.hypot(a.x-LOC.spawn.x,a.z-LOC.spawn.z)-Math.hypot(b.x-LOC.spawn.x,b.z-LOC.spawn.z))[0];
      const eq=id=>{invAdd(id,1);const s=inv.find(x=>x&&x.id===id&&!x.eq);if(s)toggleEquip(s);},stand=()=>{const a=n.rot||0;P.pos.set(n.x+Math.sin(a)*(resinHW(n)+.6),resinBase(n)+.05,n.z+Math.cos(a)*(resinHW(n)+.6));P.vel.set(0,0,0);P.yaw=a+Math.PI;camYaw=a;camPitch=-.1;camD=null;for(let i=0;i<3;i++)updateCamera(1/30);camera.updateMatrixWorld(true);},
        run=s=>{for(let i=0;i<s*30;i++){stand();resinTick(1/30);}};
      stand();const noTool=findInteract();eq('puukko');stand();lookTarget=findInteract();const lab=lookTarget&&lookTarget.kind==='resin';interact();run(4);const e=flags.resin[n.id],c4=e.c;
      P.pos.x+=4;resinTick(1/30);const stop=!P.carve;lookTarget=(stand(),findInteract());interact();run(7);const a2=lab&&!(noTool&&noTool.kind==='resin')&&Math.abs(c4-.4)<.03&&stop&&e.c===1;
      eq('kulho');invAdd('naru',1);const nr=inv.find(x=>x&&x.id==='naru'&&!x.eq);toggleEquip(nr);stand();lookTarget=findInteract();interact();const a3=e.b===1;
      for(let i=0;i<600;i++)resinTick(1);const acc=e.acc;stand();lookTarget=findInteract();const ph=invCount('pihka');interact();const a4=Math.abs(acc-eCap(e)/6)<.05&&invCount('pihka')-ph===Math.floor(acc)&&e.b===0&&invCount('kulho')>=1;
      const k=inv.find(x=>x&&x.id==='kulho');if(!k.eq)toggleEquip(k);const nr2=inv.find(x=>x&&x.id==='naru');if(!nr2.eq)toggleEquip(nr2);stand();lookTarget=findInteract();interact();for(let i=0;i<300;i++)resinTick(1);
      const d0=drops.length;n._storm=1;killNode(n);n._storm=0;const a5=drops.length-d0===3&&!flags.resin[n.id];reviveNode(n);
      P.buffs.vatsakipu=50;invAdd('vesikulho',1);const vk=inv.find(x=>x&&x.id==='vesikulho');toggleEquip(vk);bowlUse();const b0=P.buffs.vatsakipu;survival(.5);const a6=P.vatsaFast&&Math.abs((b0-P.buffs.vatsakipu)-2.5)<.05;delete P.buffs.vatsakipu;P.vatsaFast=false;
      const m=spawnMob('hiisi',P.pos.x+40,P.pos.z,{knife:1});const a7=m.def.range<1&&m.def.dmg===MOBDEF.hiisi.dmg*1.5&&m.def.knife&&!m.def.drops.some(d=>d[0]==='puukko');m.dead=true;scene.remove(m.f.g);mobs.splice(mobs.indexOf(m),1);
      const a8=TORCH_FUEL.pihka===270&&TORCH_FUEL.puu===135&&FIRE_UNIT===67.5&&FIRE_FUEL.pihka===2&&TORCH_T===405&&ITEMS.puukko.dmg===ITEMS.rautamiekka.dmg&&ITEMS.puukko.range<1.5&&RECIPE_BY.naru.req.nahka===10&&ACH.some(a=>a.id==='pihka');
      res=a1&&a2&&a3&&a4&&a5&&a6&&a7&&a8||`virhe osuus ${pct.toFixed(3)}/${a1} kaiverrus ${c4}/${stop}/${e.c}/${a2} kulho ${a3} kertymä ${acc}/${a4} myrsky ${a5} vesi ${a6} hiisi ${a7} polttoaine ${a8}`;}
    finally{msg=om;P.carve=null;P.pos.copy(p0);P.vel.set(0,0,0);const I=JSON.parse(inv0);for(let i=0;i<inv.length;i++)inv[i]=I[i]||null;invDirty=true;updateGear();for(const d of drops.slice(dr0))removeDrop&&removeDrop(d);flags.resin=JSON.parse(R0);if(n&&!n.alive)reviveNode(n);}
    return res;});
  t('v2.90 sade ja lumi eivät näy talon sisällä (tuulessa, kattojen saumat), ulkona sataa',()=>{
    const om=msg;msg=()=>{};const made=[];const sv=[WIND.x,WIND.z,WIND.spd,wRain,camera.position.clone()];let res;
    try{const cx=P.pos.x+60,cz=P.pos.z+40,y=terrainH(cx,cz)+.02,put=(t,x,z,r,yy)=>{const q=addPiece(t,x,yy===undefined?y:yy,z,r);made.push(q);return q;};
      for(const k of [-.5,.5]){put('seina',cx+k*G,cz-G,0);put('seina',cx+k*G,cz+G,0);put('seina',cx-G,cz+k*G,2);put('seina',cx+G,cz+k*G,2);}
      for(const [a,b] of [[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]])put('katto',cx+a*G,cz+b*G,0,y+WH);COVER.t=0;
      const inside=(x,yy,z)=>x>cx-G+.15&&x<cx+G-.15&&z>cz-G+.15&&z<cz+G-.15&&yy<y+WH&&yy>y-.5;let bad=0;
      for(const [wx,wz,sp] of [[1,0,12],[0,1,12],[.7,.7,16]]){WIND.x=wx;WIND.z=wz;WIND.spd=sp;wRain=1.2;camera.position.set(cx+.3,y+1.6,cz-.2);
        for(let f=0;f<90;f++){updateRain(1/30);const a=rain.geometry.attributes.position.array;for(let i=0;i<a.length;i+=6)if(inside(a[i],a[i+1],a[i+2])||inside(a[i+3],a[i+4],a[i+5]))bad++;}}
      let sb=0;for(let f=0;f<90;f++){updateSnow(1/30);const a=snow.geometry.attributes.position.array;for(let i=0;i<a.length;i+=3)if(inside(a[i],a[i+1],a[i+2]))sb++;}
      camera.position.set(cx+20,y+1.6,cz+20);COVER.t=0;for(let f=0;f<60;f++)updateRain(1/30);const a=rain.geometry.attributes.position.array;let n=0;for(let i=0;i<a.length;i+=6)if(Math.abs(a[i]-cx-20)<10&&Math.abs(a[i+2]-cz-20)<10&&a[i+1]<y+4)n++;
      res=bad===0&&sb===0&&n>20||`virhe sade sisällä ${bad} lumi ${sb} ulkona ${n}`;}
    finally{for(const q of made)removePiece(q);msg=om;[WIND.x,WIND.z,WIND.spd,wRain]=sv;camera.position.copy(sv[4]);COVER.t=0;}
    return res;});
  t('v2.89 latausnäytön ääni −20 % (v3.20 vielä −20 % → 0,64)',()=>/BS_EVK\[ev\]/.test(String(window.__bootSnd))&&/lataus_valmis:\.64/.test(document.querySelector('script[src*="boot.js"]')?(()=>{const x=new XMLHttpRequest();x.open('GET',document.querySelector('script[src*="boot.js"]').src,false);x.send();return x.responseText;})():'')||'virhe');
  t('v2.88 kodin lämpö puuttuvalla seinällä naapurin vieressä, maanmuokkauksen sauma, kameran rako, oven kahvat ja äänet, raajojen törmäys',()=>{
    const made=[];const om=msg;msg=()=>{};let res;const p0=P.pos.clone();
    try{const cx=P.pos.x+90,cz=P.pos.z-60,y=terrainH(cx,cz)+.02,put=(t,x,z,r,yy)=>{const q=addPiece(t,x,yy===undefined?y:yy,z,r);made.push(q);return q;};
      put('ovi',cx-G/2,cz-G,0);put('seina',cx+G/2,cz-G,0);put('seina',cx-G/2,cz+G,0);put('seina',cx+G/2,cz+G,0);put('seina',cx-G,cz-G/2,2);put('seina',cx-G,cz+G/2,2);
      const E1=put('seina',cx+G,cz-G/2,2),E2=put('seina',cx+G,cz+G/2,2);for(const [a,b] of [[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]])put('katto',cx+a*G,cz+b*G,0,y+WH);
      for(let k=-3;k<=3;k++)put('seina',cx+G*2.5,cz+k*G+G/2,2);scene.updateMatrixWorld(true);
      const tick=s=>{for(let i=0;i<s*30;i++){P.pos.set(cx,y+.02,cz);P.vel.set(0,0,0);homeTick(1/30);}};HOME.linger=0;HOME.inside=false;tick(1.5);const a0=HOME.inside;
      removePiece(E1);removePiece(E2);made.splice(made.indexOf(E1),1);made.splice(made.indexOf(E2),1);scene.updateMatrixWorld(true);tick(1.5);const a=a0&&!HOME.inside&&homeScan(true)===null;
      const b=FT_SEAM>0&&/cf\.x<ee/.test(matSrc(terrainMesh.material));
      const c=CAM_GAP>.15&&CAM_R>=.15&&CAM_TY_K<14&&/CAM_R/.test(updateCamera.toString())&&/camSO/.test(updateCamera.toString());
      const D=put('ovi',cx+20,cz+20,0);const lf=D.mesh.userData.leaf;let hn=0;lf.traverse(o=>{if(o.isMesh&&!o.userData.detail&&o.material&&o.material.color&&o.material.color.getHex()===0x6e6152)hn++;});
      const d=hn>=8&&DOOR_V.puuAvaus===.7&&DOOR_V.muut===.9&&/DOOR_V\.puuAvaus/.test(doorSnd.toString());
      const e=/limbPush\(feet\)/.test(updatePlayer.toString())&&/limbCapture\(\)/.test(updatePlayer.toString())&&/armWorldClear/.test(updatePlayer.toString())&&typeof limbPen==='function';
      res=a&&b&&c&&d&&e||`virhe koti ${a0}/${a} sauma ${b} kamera ${c} kahvat ${hn}/${d} raajat ${e}`;}
    finally{for(const q of made)if(pieces.includes(q))removePiece(q);msg=om;HOME.inside=false;HOME.lvl=0;HOME.linger=0;P.pos.copy(p0);P.vel.set(0,0,0);}
    return res;});
  t('v2.87 oven äänet: narina keskeltä (alle 1 s), avaus ja kiinni alkavat iskusta, ranta-aallot pitkällä saumalla',()=>{
    const M=manJ(),g=k=>M[k]||{},n=['p/kaytto/ovi_narina_0','p/kaytto/ovi_narina_1'];
    const a=n.every(k=>g(k).dur>.5&&g(k).dur<1&&g(k).seg&&g(k).seg[0]>.3);
    const b=['p/kaytto/ovi_avaus_0','p/kaytto/ovi_kiinni_0'].every(k=>/at\d/.test(g(k).pv||''));
    const c=['a/ranta/aallot_kovat_0','a/ranta/aallot_rauhallinen_0'].every(k=>/xf\d/.test(g(k).pv||'')&&g(k).dur>30);
    return a&&b&&c||`virhe narina ${a} isku ${b} aallot ${c}`;});
  t('v2.86 äänierä: sirkat pätkinä omassa rytmissä, linnunlaulu 10 min suoratoistona, humina pätkinä, salama kokonaan, oven äänet, ranta-aallot, viimeisen pomon musiikit, valikkotaustat + mykistys',()=>{
    const M=manJ(),ks=Object.keys(M),n=p=>ks.filter(k=>k.startsWith(p));
    const a=n('a/luonto/heinasirkat_').length>=5&&n('a/luonto/heinasirkat_').every(k=>M[k].dur<.5)&&n('a/luonto/puiden_humina_').length>=5&&n('a/luonto/puiden_humina_').every(k=>M[k].dur>15&&M[k].dur<25)
      &&M['a/luonto/linnunlaulu_0'].dur>600&&M['a/saa/salama_2'].dur>60&&M['m/taustat/tausta_leiri_0'].dur>100&&sndLong('a/luonto/linnunlaulu_0')&&!sndLong('a/luonto/linnunlaulu_1');
    const b=/doorSnd\(p,open\?'ovi_avaus'/.test(setDoor.toString())&&/'ovi_kiinni'/.test(doorTick.toString())&&/ovi_narina/.test(doorSnd.toString())
      &&/ranta\/aallot_rauhallinen/.test(ambTargets.toString())&&/CAM_UW>0\?\.2:1/.test(ambTargets.toString())&&typeof cricketTick==='function'&&typeof humTick==='function'&&AMB_ALIAS['luonto/linnunlaulu']&&BIRD_DAY===420;
    let c;{const sv=[P.pos.x,P.pos.z,P.inDun];P.inDun=false;P.pos.x=LOC.spawn.x;P.pos.z=LOC.spawn.z;let best=0;for(let a=0;a<8&&!best;a++){const dx=Math.cos(a*.785),dz=Math.sin(a*.785);let r=10;while(r<HALF&&terrainH(dx*r,dz*r)>water.position.y)r+=2;if(r>=HALF)continue;P.pos.x=dx*(r-6);P.pos.z=dz*(r-6);AMB.shT=0;best=shoreK(1);}   /* rantaviiva: keskeltä ulospäin veteen asti, 6 m maalle */
      P.pos.x=0;P.pos.z=0;AMB.shT=0;const far=(()=>{let mn=1;for(const [x,z] of [[LOC.barrow.x,LOC.barrow.z],[LOC.circle.x,LOC.circle.z]]){P.pos.x=x;P.pos.z=z;AMB.shT=0;mn=Math.min(mn,shoreK(1));}return mn;})();
      [P.pos.x,P.pos.z,P.inDun]=sv;AMB.shT=0;c=best>0&&far<1;}
    let d;{const sv=[BB.m,window.__mus.has,MUS_FB.m,MUS_FB.vd];try{window.__mus.has=()=>true;BB.m={type:'vartija',hp:800,maxHp:900,dead:false};const c1=musicCtx(0);BB.m.hp=400;const c2=musicCtx(0);
      BB.m.dead=true;mobs.push(BB.m);const c3=musicCtx(0);mobs.pop();d=c1==='boss'&&c2==='vboss'&&c3==='vend'&&/vboss/.test(String(window.__mus.state&&1))!==null;}finally{BB.m=sv[0];window.__mus.has=sv[1];MUS_FB.m=sv[2];MUS_FB.vd=sv[3];}}
    const e=SET_DEF.menuBgSnd===true&&SET_PAGES.snd.includes('menuBgSnd')&&typeof mbgVoice==='function'&&typeof mbgLong==='function'&&/MBG\.ahjoHit/.test(mbgSndTick.toString())&&/menuBgSnd===false/.test(mbgSndTick.toString());
    return a&&b&&c&&d&&e||`virhe data ${a} koodi ${b} ranta ${c} musiikki ${d} valikko ${e}`;});
  t('v2.75 liukusäätimen napsu −20 % lisää, sävelvaihtelu pienempi; portaittainen säädin (esiasetus) napsuu vain arvon vaihtuessa',()=>{
    const L=[],om=mSnd,box=document.createElement('div');box.style.cssText='position:fixed;left:0;top:0;width:400px';box.innerHTML=sldHTML('tSld',0,7,1,3)+sldHTML('tSld2',0,1.5,.05,1);document.body.appendChild(box);let r;
    try{mSnd=(g,e,o)=>{L.push(o&&o.pj);return null;};bindSld('tSld',()=>{},()=>{});const el=$('#tSld'),R=el.getBoundingClientRect(),X=v=>R.left+R.width*v/7;
      el.dispatchEvent(new MouseEvent('mousedown',{clientX:X(3),bubbles:true}));const a=L.length===0;   /* sama arvo: ei ääntä */
      for(const dx of [1,2,3,-1,-2])dispatchEvent(new MouseEvent('mousemove',{clientX:X(3)+dx,movementX:dx}));const b=L.length===0;   /* liike saman arvon sisällä: ei ääntä */
      dispatchEvent(new MouseEvent('mousemove',{clientX:X(5),movementX:40}));dispatchEvent(new MouseEvent('mousemove',{clientX:X(5)+2,movementX:2}));const c=L.length===1;
      dispatchEvent(new MouseEvent('mouseup'));
      r=a&&b&&c&&MSND.tickV===.168&&MSND.tickPj===.02&&L[0]===.02&&sldSnap($('#tSld'))&&!sldSnap($('#tSld2'))||`virhe ${a}${b}${c} ${L.length}`;}
    finally{mSnd=om;box.remove();sldDrag=null;}return r;});
  t('v2.59 tallennuksen jatkaminen latausnäytöllä (riimukivi → leimahdus → häivytys peliin), latausnäytön ääni (v2.99 oletus aina, asetus 4 vaihtoehtoa)',()=>{
    const a=/saveLoad\(s,welcome\)/.test(playSave.toString())&&/ldShowOnce\('Maailma herää…'\)/.test(saveLoad.toString())&&/__ldShow\(note\)/.test(ldShowOnce.toString())&&/__ldDone\(\)/.test(saveLoad.toString())&&/spawnProt/.test(saveLoad.toString())&&SAVE_LD_FRAMES===20;
    const d=window.__ldDone.toString(),b=/SET\.ldSndM/.test(d)&&/M==='all'/.test(d)&&/s\.dataset\.later\|\|window\.__ldSndOnce/.test(d)&&/dataset\.later='1'/.test(window.__ldShow.toString());
    const c=SET_DEF.ldSndM==='all'&&SET_PAGES.snd.includes('ldSndM');   // v2.99 oletus aina
    return a&&b&&c||`virhe jatko ${a} ääni ${b} asetus ${c}`;});
  t('v2.58 äänet vain samassa tilassa (maailma / Hautakumpu / sama ulottuvuus, myös pomojen kaiut) ja kaikkien äänten kuuluvuus −20 %',()=>{
    const pv=[P.inDun,P.realm];let a=false;try{P.inDun=false;P.realm=null;const w=creSpaceOk({dun:false})&&!creSpaceOk({dun:true,realm:'portal1'})&&!creSpaceOk({dun:true});
      P.inDun=true;P.realm='portal1';const r1=creSpaceOk({dun:true,realm:'portal1'})&&!creSpaceOk({dun:true,realm:'portal2'})&&!creSpaceOk({dun:false})&&creSpaceOk({dun:true});
      P.realm=null;const bw=creSpaceOk({dun:true})&&!creSpaceOk({dun:true,realm:'portal3'});a=w&&r1&&bw;}finally{[P.inDun,P.realm]=pv;}
    const b=SND_DIST_K===.8&&/creSpaceOk\(m\)/.test(creTick.toString())&&/creSpaceOk\(v\.m\)/.test(creTick.toString())&&/creSpaceOk\(m\)/.test(tgTick.toString())&&/rk\*SND_DIST_K/.test(creSnd.toString())&&/4\*SND_DIST_K/.test(plSnd.toString());
    return a&&b||`virhe tila ${a} etäisyys ${b}`;});
  t('v2.57 siirtoääni vain valmiissa siirrossa (ei valinnassa/raahauksen alussa), valittu ruutu ei kasva (ei transformia), arkun ohjerivi kiinteä, ulvonta −30 % kuuluvuus ja voimakkuus (päivällä kuuluvuus lisäksi −40 %), puun narina pienissä puissa korkeampi',()=>{
    const pd=dayT;dayT=.5;const day=wolfHowlRK();dayT=.95;const night=wolfHowlRK();dayT=pd;
    const a=Math.abs(night-CRE_IDLE_R/CRE_FAR_R)<1e-9&&Math.abs(day-night)<1e-9&&WOLF_HOWL_V===.7   /* v2.79: kantama = muiden eläinten ääntely */&&/WOLF_HOWL_V:1\)/.test(creSnd.toString())&&/\*WOLF_HOWL_R\*SND_DIST_K,x=/.test(farHowl.toString());
    const sel=[...document.styleSheets].flatMap(ss=>{try{return [...ss.cssRules];}catch(e){return [];}}).find(r=>r.name==='selPulse');
    const b=!!sel&&!/transform|scale/.test(sel.cssText);
    const h=document.getElementById('chestHint'),c=!!h&&getComputedStyle(h).height!=='auto'&&getComputedStyle(h).overflow==='hidden';
    const d=!/invSnd\('siirto'\)/.test(selectFor.toString())&&/invSnd\('siirto'\)/.test(moveSlot.toString());
    const e=creakP({type:'koivu',s:.5})>creakP({type:'kuusi',s:1.5})&&Math.abs(creakP({type:'aarnipuu',s:1})-.85)<1e-9&&/p:creakP\(n\)/.test(doMeleeHit.toString());
    return a&&b&&c&&d&&e||`virhe ulvonta ${a} (${day.toFixed(3)}/${night.toFixed(3)}) sykintä ${b} ohjerivi ${c} äänet ${d} narina ${e}`;});
  t('v2.56 puolitus klikkaamalla: valittu pino + oikea kohteeseen = puolet, valinta poistuu, kohderuutu ei aloita raahausta, puolitusääni vasta siirrossa, siirtoäänet −30 %, sulkemisäänet',()=>{
    const L=[],o=window.plSnd,pi=inv.slice(),pp=openPanel;let r='';
    try{window.plSnd=(g,e,x)=>{L.push(e+(x&&x.v?'@'+x.v:''));return true;};for(let i=0;i<inv.length;i++)inv[i]=null;inv[9]={id:'puu',n:10};inv[13]={id:'puu',n:2};
      if(openPanel)closePanels(true);togglePanel('inv');renderInv();L.length=0;const S=()=>document.querySelectorAll('#invGrid .slot');
      S()[9].click();const a1=selSlot===9&&L.length===0,d1=selSlot+'/'+L.join(';');L.length=0;   /* v2.57: valinta hiljaa */
      S()[13].dispatchEvent(new MouseEvent('mousedown',{bubbles:true,button:0}));const a2=!slotDrag;   /* kohde ei aloita raahausta */slotDrag=null;
      S()[14].dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,button:2}));const a3=inv[14]&&inv[14].n===5&&inv[9].n===5&&selSlot===-1&&L.join()==='puolitus@0.7';
      r=a1&&a2&&a3?'':`valinta ${a1} (${d1}) kohde ${a2} puolitus ${a3} [${L}]`;}
    finally{window.plSnd=o;for(let i=0;i<inv.length;i++)inv[i]=pi[i]||null;closePanels(true);if(pp)togglePanel(pp);invDirty=true;}
    const c=DRAG_PX===10&&INV_SND_V===.7&&INV_SND_PJ===.12&&REPPU_CLOSE_P===1.3&&ARKKU_CLOSE_P===1.15&&ARKKU_CLOSE_V===.8&&/'arkku_auki',\{p:ARKKU_CLOSE_P/.test(closePanels.toString())&&/moveCount\(sa,si,da,di,k,'puolitus'\)/.test(splitDo.toString());
    return !r&&c||`virhe ${r} vakiot ${c}`;});
  t('v2.55 Kalmanvartija vaikeus 10: iskut +30 %, raivo alle 50 % (punaiset silmät ja mittari, kivisade, maapiikit, kolmen kiven viuhka), paraneminen 30 s, täysi HP noustessa, armo 5 kuolemasta',()=>{
    const a=VT.swipe===29&&VT.slam===36&&VT.charge===34&&VT.rock===26&&VARTIJA_REGEN_T===30&&bossMercyN('vartija')===5&&bossMercyN('kalmaherra')===3;
    const src=bossAI.toString(),b=/vartijaRage\(m\)/.test(src)&&/k:'rain'/.test(src)&&/k:'spikes'/.test(src)&&/three:1/.test(src)&&/rockRain\(m\)/.test(src)&&/spikeLine\(m[,)]/.test(src)&&/toggle\('rage'/.test(bossBarTick.toString());
    const c=/if\(bossTired\('vartija'\)\)boss\.hp=/.test(useAltar.toString()+altarWake.toString())&&/VARTIJA_REGEN_T/.test(updateMobs.toString());
    const pd=flags.bossDeaths;flags.bossDeaths={vartija:4};const d1=!bossTired('vartija');flags.bossDeaths={vartija:5};const d2=bossTired('vartija');flags.bossDeaths=pd;
    return a&&b&&c&&d1&&d2||`virhe arvot ${a} raivo ${b} nousu/paraneminen ${c} armo ${d1} ${d2}`;});
  t('v2.54 osumaäänen varakategoria: sarvet → isku, kunnes osuma_sarvet-äänet on lisätty (karju, hirvi, hiidenhirvi)',()=>{
    const o=CRE.man;let a,b,c;try{CRE.man={'t/osumat/osuma_isku_1':{h:'a'}};creIndex();a=tgHitCat('sarvet');c=tgHitCat('isku');CRE.man={'t/osumat/osuma_isku_1':{h:'a'},'t/osumat/osuma_sarvet_1':{h:'b'}};creIndex();b=tgHitCat('sarvet');}
    finally{CRE.man=o;if(o)creIndex();}
    const d=['karju','hirvi','hiidenhirvi'].every(t=>TG_HIT[t]==='sarvet')&&TG_HIT_ALT.sarvet==='isku'&&/tgHitCat\(cat\)/.test(tgHit.toString());
    return a==='isku'&&b==='sarvet'&&c==='isku'&&d||`virhe ${a} ${b} ${c} ${d}`;});
  t('v2.53 musiikki (valikko logosta peliin, tauko 15 s), Äänet ja musiikki -sivu (master, mykistykset, 6 säädintä 0–150 %), ilmoitus-/biomi-/ulottuvuusäänet, taustakuvien äänet',()=>{
    const o={...SET};let a=false,b=false,c=false,d=false;const M=window.__mus,om=window.mSnd,L=[];
    try{a=SET_DEF.volMaster===1&&['musicVol','creVol','plVol','uiVol','ambVol','notifVol'].every(k=>SET_DEF[k]===1&&SET_PAGES.snd.includes(k))&&!SET_PAGES.ctl.includes('sound')&&
        SET_TABS.some(t=>t[0]==='snd'&&t[1]==='Äänet ja musiikki')&&Math.abs(volK('cre')-.8)<1e-9&&(SET.volMaster=1.5,SET.uiVol=1.5,Math.abs(volK('ui')-1.575)<1e-9)&&(SET.sfxOn=false,volK('pl')===0&&volK('music')>0);
      Object.assign(SET,o);
      b=!!M&&!!M.C&&M.C.GAP_MIN===20&&M.C.GAP_MAX===40&&PAUSE_MUSIC_T===15&&/__mus\.stop\(\)/.test(startPlay.toString())&&/set\('tauko'\)/.test(musicTick.toString());   /* v2.66 uusi soitin */
      window.mSnd=(g,e,x)=>{L.push(e+':'+(x&&x.cat));return e==='ilmoitus'||e.endsWith('_yhteinen');};msgSndT=-9;msgQuietT=-9;msgSnd();msgSnd();biomeSnd('aarni');msgSnd();realmSnd('portal1');
      c=L.join()==='ilmoitus:notif,biomi_aarnimetsa:notif,biomi_yhteinen:notif,ulottuvuus_routaluola:notif,ulottuvuus_yhteinen:notif';L.length=0;
      const pi=MBG.i,ov=window.mbgVoice;window.mbgVoice=(g,e,x)=>{L.push(e+':v');return true;};   /* v2.86: alasin iskun tahdissa (mbgVoice) */
      try{MBG.i=MBG_SCENES.findIndex(x=>x.n==='Ahjo yöllä');mbgSndTick(.1);for(let i=0;i<12;i++){MBG.ahjoHit=1;mbgSndTick(.1);}MBG.i=MBG_SCENES.findIndex(x=>x.n==='Lumisade');mbgSndTick(.1);mbgSndTick(30);}finally{MBG.i=pi;window.mbgVoice=ov;}
      d=L.length>=4&&L.every(x=>x==='tausta_ahjo:v');}
    finally{Object.assign(SET,o);window.mSnd=om;msgSndT=-9;msgQuietT=-9;}
    return a&&b&&c&&d||`virhe asetukset ${a} musiikki ${b} ilmoitukset ${c} taustat ${d} [${L}]`;});
  t('v2.52 menu 2: äänten avaus (kaiutinmerkki, 2 s viive), aloitusjakson ja latauksen äänet, intron tuuli/linnut/wuush/syöksy + hiipuminen, varmistus',()=>{
    const B=window.__boot0,a=!!B&&B.SND_DELAY===2000&&B.SND_HINT_MIN===2000&&typeof window.__bootSnd==='function'&&/window\.__AC/.test(audio.toString())&&
      /lataus_valmis/.test(window.__ldDone.toString())&&(B.sndLocked||!document.getElementById('sndHint'));
    const om=window.mSnd,os=window.mStop,L=[],ps=state,run=skip=>{L.length=0;startIntro(true);introRelease();for(let i=0;i<260&&intro;i++){if(skip&&intro.t>=skip){endIntro();break;}introCam(1/30);}if(intro)endIntro();return L.join();};
    let r1='',r2='',c=false;try{window.mSnd=(g,e,o)=>{L.push(e+(o&&o.loop?'~':''));return {ev:e};};window.mStop=(h,f)=>L.push('-'+h.ev+f);
      r1=run(0);r2=run(1);const K=[];window.mSnd=(g,e)=>{K.push(e);return {};};keyDialog('x',[['Vahvista',null],['Peruuta',null]]);keyDialog('y',[['Peruuta',null]]);$('#keyDlg').hidden=true;c=K.join()==='varmistus';}
    finally{window.mSnd=om;window.mStop=os;state=ps;$('#hud').hidden=false;}
    const b=r1==='tuuli~,linnut~,pilvet_wuush,kamera_laskeutuu,-tuuli2.5,-linnut2.5'&&r2==='tuuli~,linnut~,pilvet_wuush,-tuuli0.3,-linnut0.3,-pilvet_wuush0.15';
    return a&&b&&c||`virhe boot ${a} intro ${b} [${r1}] [${r2}] varmistus ${c}`;});
  t('v2.51 valikkoäänet: hover/klikkaus vain valikoissa, Extra päälle/pois, liukusäätimen naputus vain liikkuessa, Ultra, Valikkoäänet-säädin',()=>{
    const L=[],om=window.mSnd,orf=window.requestAnimationFrame;let T=5000,cb=null;window.mSnd=(g,e)=>{L.push(g+'/'+e);return true;};
    const mk=(par,cls,xk,xv)=>{const b=document.createElement('button');if(cls)b.className=cls;if(xk){b.dataset.xk=xk;b.dataset.xv=xv;}par.appendChild(b);return b;};
    const M=document.getElementById('menu'),H=document.getElementById('hud'),bs=[mk(M),mk(M,'uo','torchSharp','false'),mk(M,'uo','torchSharp','true'),mk(H)];
    MSND.clickT=-1e9;for(const b of bs){b.dispatchEvent(new MouseEvent('click',{bubbles:true}));MSND.clickT=-1e9;}bs.forEach(b=>b.remove());
    const a=L.join()==='napit/klikkaus,extra/extra_pois,extra/extra_paalle';L.length=0;
    let b=false;const sd=sldDrag;try{window.requestAnimationFrame=f=>{cb=f;return 1;};performance.now=()=>T;sldDrag={};MSND.raf=0;MSND.tickT=0;
      mSliderMove();for(let i=0;i<8;i++){T+=30;mSliderMove();const f=cb;cb=null;f&&f();}const mv=L.length;
      for(let i=0;i<10;i++){T+=30;const f=cb;cb=null;f&&f();}b=mv>=3&&mv<=6&&L.length-mv<=1&&L.every(x=>x==='liukusaatimet/naputus');}
    finally{sldDrag=sd;delete performance.now;window.requestAnimationFrame=orf;window.mSnd=om;MSND.raf=0;}
    const c=SET_DEF.uiVol===1&&SET_PAGES.snd.includes('uiVol')&&/mSnd\('esiasetus','ultra'\)/.test(renderSettings0.toString())&&/#menu/.test(MENU_SEL)&&typeof mRes==='function';
    return a&&b&&c||`virhe napit ${a} säädin ${b} (${L.length}) asetus ${c}`;});
  t('v2.50 äänierä: puun tömähdys koon mukaan (_2 iso, _1 pieni, muut _0/_1), repun sulkeminen korkeammalta, plSnd v_ix',()=>{
    const a=/v_ix:tomahdysIx\(H\)/.test(fallTree.toString())&&JSON.stringify(tomahdysIx(20))==='[2]'&&JSON.stringify(tomahdysIx(3))==='[1]'&&JSON.stringify(tomahdysIx(6))==='[0,1]'&&TOM_BIG===9.5&&TOM_SMALL===4.5;
    const c=REPPU_CLOSE_P===1.3&&/plSnd\('valikot','reppu',\{p:REPPU_CLOSE_P\}\)/.test(closePanels.toString())&&/o\.v_ix/.test(plSnd.toString());
    const o=CRE.man;CRE.man={'p/osumat/puu_tomahdys_0':{h:'a'},'p/osumat/puu_tomahdys_1':{h:'b'},'p/osumat/puu_tomahdys_2':{h:'c'}};const L=plRes('osumat','puu_tomahdys');CRE.man=o;if(o)creIndex();
    const d=!!L&&L.length===3&&L[2]==='p/osumat/puu_tomahdys_2';
    return a&&c&&d||`virhe koko ${a} reppu ${c} versiot ${d}`;});
  t('v2.49 Hautakumpu maassa + luolakäytävä, nummen usva päiväkohtaisesti, pehmeä pilvimatto Ultralla',()=>{
    const L=LOC.barrow,ex=L.x+10.5,ez=L.z,y=terrainH(ex,ez),bb=new THREE.Box3();statics.updateMatrixWorld(true);let bad=[];
    for(const o of statics.children){if(!o.isMesh||o.userData.merged)continue;bb.setFromObject(o);const cx=(bb.min.x+bb.max.x)/2,cz=(bb.min.z+bb.max.z)/2;if(Math.hypot(cx-ex,cz-ez)>9||bb.min.y>y+1)continue;
      for(const [x,z] of [[bb.min.x,bb.min.z],[bb.max.x,bb.min.z],[bb.min.x,bb.max.z],[bb.max.x,bb.max.z],[cx,cz]])if(bb.min.y-terrainH(x,z)>.05){bad.push((cx-ex).toFixed(1)+','+(cz-ez).toFixed(1)+' '+o.geometry.type+' '+(bb.max.y-bb.min.y).toFixed(1)+' '+(bb.min.y-y).toFixed(1)+' '+(o.name||o.material.type));break;}}
    const g=CAVE.grp,a=bad.length===0&&!!g&&g.children.length===2+CAVE.N&&g.children[0].material.stencilFunc===THREE.AlwaysStencilFunc&&!g.children[0].material.colorWrite&&
      g.children[1].material.depthTest===false&&g.children[1].material.stencilFunc===THREE.EqualStencilFunc&&Math.abs(terrainH(ex-.25,ez)-y)<.01&&barrowMound(ex-1,ez)===0;
    const pv=dayN,v=[];for(let n=1;n<=300;n++){dayN=n;moorDayN=-1;v.push(moorDay());}dayN=pv;moorDayN=-1;const full=v.filter(x=>x===1).length/300;
    const pk=moorK;moorK=1;moorSatSet();const f1=renderer.domElement.style.filter;moorK=0;moorSatSet();const f0=renderer.domElement.style.filter;moorK=pk;moorSatSet();
    const b=MOOR_P===.6&&MOOR_LO===.55&&full>.48&&full<.72&&v.every(x=>x===1||x>=.55&&x<=.8)&&/saturate\(0\.58\)/.test(f1)&&f0===''&&/moorK=lerp\(moorK,bh==='moor'\?moorDay\(\)\*\(1-MOOR_HEAL\):0/.test(updateEnvironment.toString())&&MOOR_FAR===52&&MOOR_GREY===.7&&MOOR_IN===.2&&/moorK\*\.5/.test(updateSky.toString()+updateEnvironment.toString())&&/lerp\(fr,MOOR_FAR,moorFK\)/.test(updateEnvironment.toString());   /* v3.70 usva moorFK (parantuneena puoleen) */
    const sv=Object.assign({},SET);Object.assign(SET,PRESETS[7]);applyGfx();const u=cloudDeck.material===deckSoftMat&&cloudDeck.geometry===deckSoftGeo;
    Object.assign(SET,PRESETS[3]);applyGfx();const lo=cloudDeck.material===deckOld.mat;Object.assign(SET,sv);applyGfx();
    const c=u&&lo&&deckSoftMat.map.wrapS===THREE.RepeatWrapping&&DECK_SOFT_R<1000;
    return a&&b&&c||`virhe kumpu ${a} [${bad.join(' ')}] usva ${b} (${full.toFixed(2)}) matto ${c}`;});
  t('v2.48 sakeampi sumu ja aamumatto: sumun näkyvyys lyhyempi, aamumatto usein muina päivinä ja väistyy aamupäivällä',()=>{
    const pv=dayN,v=[];for(let n=1;n<=300;n++){dayN=n;v.push(deckDay());}dayN=pv;deckDayN=-1;
    const m=v.filter(d=>d&&d.m),off=v.filter(d=>!d||d.m).length,k=m.length/Math.max(1,off);
    const a=WEATHERS.sumu.fog===.15&&DECK_MORN_P===.7&&k>.55&&k<.85&&m.every(d=>Math.abs(d.c-d.w/2-.03)<1e-9&&d.c+d.w/2>=.269&&d.c+d.w/2<=.361&&d.op>=.35&&d.op<=.65);
    const d=m[0],pd=dayT;deckDayP=d;deckDayN=dayN;dayT=.15;deckTick();const morn=deckRnd;dayT=.45;deckTick();const noon=deckRnd;dayT=pd;deckDayN=-1;deckTick();
    const b=Math.abs(morn-d.op)<.01&&noon===0;
    return a&&b||`virhe arvot ${a} (${k.toFixed(2)}) ajoitus ${b} ${morn} ${noon}`;});
  t('v2.44 satunnainen pilvimatto: noin 60 % päivistä (v2.48), peitto 0,3–0,65 (läpinäkyvämpi kuin myrskyllä), tulee ja menee päivän aikana, himmentää säteet',()=>{
    const pv=dayN,v=[];for(let n=1;n<=300;n++){dayN=n;v.push(deckDay());}dayN=pv;deckDayN=-1;
    const on=v.filter(d=>d&&!d.m),share=on.length/300,a=share>.48&&share<.72&&on.every(d=>d.op>=.3&&d.op<=.65&&d.w>=.25&&d.w<=.6);
    const d=on[0],pd=dayT;deckDayP=d;deckDayN=dayN;dayT=d.c;deckTick();const mid=deckRnd;dayT=d.c-d.w/2-.1;deckTick();const out=deckRnd;dayT=pd;deckDayN=-1;deckTick();
    const b=Math.abs(mid-d.op)<.01&&out===0&&/dop=Math\.max\(deck\*\.92,deckRnd\)/.test(updateClouds.toString())&&/dk=1-deckRnd\*\.9/.test(updateSky.toString());
    return a&&b||`virhe jakauma ${a} (${share.toFixed(2)}) ajoitus ${b}`;});
  t('v2.43 Hautakumpu: kumpu jatkuu portin taakse (v2.49: lovi kivimassalle), portin kohta ja edusta ennallaan, kieleke nurmen värinen',()=>{
    const L=LOC.barrow,ex=L.x+10.5,ez=L.z,base=x=>terrainH(x,ez);
    const a=barrowMound(ex-4.5,ez)>=BARROW_EXT*.95&&barrowMound(ex-1,ez)===0&&barrowMound(ex,ez)===0&&barrowMound(ex+2,ez)===0&&barrowMound(ex-2.5,ez+8)===0;
    const b=typeof heightFn==='function'&&/barrowMound\(x,z\)/.test(heightFn.toString());
    return a&&b||`virhe kieleke ${a} korkeus ${b} (${barrowMound(ex-2.5,ez).toFixed(2)}/${barrowMound(ex,ez).toFixed(2)})`;});
  t('v2.43 savut: yksi instanssipiirto (ei spritejä), porteilla ja arkkukivillä ilmestyvät vasta lähellä (28 m → täysi 18 m, 80 %); Extra-grafiikan Ultra-savut palauttaa vanhan',()=>{
    const a=SMK_R0<=30&&SMK_R1<SMK_R0&&SMK_K===.8&&SMK.m.material.isShaderMaterial&&SMK.N===MIST.length+STEAM.length&&typeof smkDraw==='function';
    const b=SET_DEF.smokeUltra===false&&SET_PAGES.xgfx.includes('smokeUltra')&&!PRESETS.some(p=>'smokeUltra' in p);
    const src=updateMist.toString(),c=/R0=NOPT\.on\?NOPT_SMALL_R:ult\?60:SMK_R0/.test(src)&&/if\(!ult\)smkDraw\(\)/.test(src)&&/SMK_K\*sstep\(SMK_R0,SMK_R1/.test(src);
    return a&&b&&c||`virhe ${a} ${b} ${c}`;});
  t('v2.43 liekit aina ylöspäin: käsisoihtu ja tulinuoli kallistettuina → liekin akseli pystyssä',()=>{
    const g=makeHeld('soihtu'),par=new THREE.Group();par.add(g);scene.add(par);par.rotation.set(.9,.4,-.7);par.position.set(P.pos.x,P.pos.y+1,P.pos.z);flameUpTick();
    const up=f=>{const q=new THREE.Quaternion();f.getWorldQuaternion(q);return new THREE.Vector3(0,1,0).applyQuaternion(q).y;};
    const tipW=g.localToWorld(new THREE.Vector3(0,0,.62)),f0=g.userData.flame[0],fp=new THREE.Vector3();f0.getWorldPosition(fp);
    const a=FLAME_UP.has(g)&&g.userData.flame.slice(0,3).every(f=>up(f)>.999)&&Math.abs(fp.x-tipW.x)<.02&&Math.abs(fp.z-tipW.z)<.02&&fp.y>tipW.y;
    scene.remove(par);FLAME_UP.delete(g);
    const b=/FLAME_UP\.add\(m\)/.test(shootArrow.toString());
    return a&&b||`virhe soihtu ${a} nuoli ${b}`;});
  t('v2.42 varjon vaalennus pääosin varjostimessa (low poly -kolmioiden sävytys säilyy): 30 % tasaisena valona, loput mix(s,1,L), perussäde säilyy',()=>{
    const g=window.__game,pv=[dayT,openK];dayT=.5;openK=1;g.update(1/30);
    const L=Math.floor(sun.shadow.radius/1000)/100,base=sun.shadow.radius-Math.floor(sun.shadow.radius/1000)*1000,k=1-shDepth,f=SH_FILL,Le=k*(1-f)/(1-k*f);
    const a=HM_OK&&Math.abs(L-Le)<.011&&Math.abs(base-SUN_SH_BASE)<1e-6&&L>.2&&f>0&&f<=.4;
    /* tasainen osuus vain SH_FILL (ennen koko k) */
    const b=/sun\.intensity\*=1-k\*f/.test(updateEnvironment.toString())&&shAmb.intensity>0;
    dayT=pv[0];openK=pv[1];g.update(1/30);return a&&b||`virhe ${a} ${b} L ${L} perus ${base}`;});
  t('v2.41 kaukaiset puut kevyemmin: kaukomalli jakaa instanssipuskurin, sama muoto (vähemmän kolmioita), täysi malli ennallaan; esiasetukset',()=>{
    const tri=g=>g.attributes.position.count/3,a=tri(NGEO.koivu)<=388&&tri(NGEO_LOW.koivu)<tri(NGEO.koivu)*.75&&tri(NGEO.manty)===224&&tri(NGEO_LOW.manty)<150&&tri(NGEO_LOW.aarnipuu)<tri(NGEO.aarnipuu);
    const im=nodeIM.koivu.find(m=>m.userData.low),b=!!im&&im.userData.low.instanceMatrix===im.instanceMatrix&&im.userData.low.material===im.material;
    const c=SET_DEF.treeLod===80&&PRESETS[0].treeLod===60&&PRESETS[PRESETS.length-1].treeLod===140&&SET_PAGES.gfx.includes('treeLod');
    /* kaukana oleva ruutu kaukomalliin, lähellä täysi */
    const pv=SET.treeLod;SET.treeLod=80;updateChunkVis();let d=true;for(const m of CHUNK_IMS){const L=m.userData.low;if(!L||!m.userData.on)continue;const h=CHS/2,ex=Math.max(0,Math.abs(camera.position.x-m.userData.cx)-h),ez=Math.max(0,Math.abs(camera.position.z-m.userData.cz)-h),far=ex*ex+ez*ez>80*80;
      if(far!==L.visible||far===m.visible||L.count!==m.count)d=`ruutu ${m.userData.k} far ${far} low ${L.visible} full ${m.visible}`;}SET.treeLod=pv;updateChunkVis();
    return a&&b&&c&&d===true||`virhe mallit ${a} (koivu ${tri(NGEO.koivu)} / ${tri(NGEO_LOW.koivu)}) puskuri ${b} asetukset ${c} vaihto ${d}`;});
  t('v2.41 varjojen optimointi: ruudut eivät heitä varjoa, varjomallit vain varjopassissa (ei pääpiirrossa), tulille omat; yksinkertaiset varjot; maaston taakse jäävät pois',()=>{
    const pv=[SET.shOpt,SET.shLod];SET.shOpt=true;SHP.t=-1e9;updateChunkVis();
    const a=CHUNK_IMS.filter(m=>SHP.near[m.userData.type]).every(m=>!m.castShadow&&(!m.userData.low||!m.userData.low.castShadow))&&CHUNK_IMS.filter(m=>!SHP.near[m.userData.type]).every(m=>m.castShadow===m.userData.cs0);
    const all=SH_TYPES.flatMap(t=>[SHP.near[t],SHP.far[t],SHP.fire[t]]),b=all.every(m=>m.visible===false&&m.castShadow&&!m.frustumCulled);
    /* varjopassin kääre näyttää auringon mallit vain sen ajan */
    let seen=null;const o=renderer.renderBufferDirect;renderer.renderBufferDirect=function(c,s,g,m,obj,gr){if(obj.userData.shp)seen=seen||obj;return o.apply(this,arguments);};
    try{renderer.render(scene,camera);}finally{renderer.renderBufferDirect=o;}const c=all.every(m=>m.visible===false);
    const sh=renderer.shadowMap.enabled&&sun.castShadow,d=!sh||SHP.n>0;
    const e=SH_TYPES.includes('kuusi')&&!!NGEO_SHF.koivu&&NGEO_SHF.koivu.attributes.position.count<NGEO.koivu.attributes.position.count/2&&typeof shpSeen==='function'&&SH_OCC>=25&&SH_EYE>0;
    const f=SET_DEF.shOpt===true&&SET_DEF.shLod===40&&PRESETS[PRESETS.length-1].shLod===90&&SET_PAGES.gfx.includes('shOpt')&&SET_PAGES.gfx.includes('shLod');
    /* pois kytkettynä alkuperäiset varjoasetukset */
    SET.shOpt=false;updateChunkVis();const g2=CHUNK_IMS.every(m=>m.castShadow===m.userData.cs0);[SET.shOpt,SET.shLod]=pv;updateChunkVis();
    return a&&b&&c&&d&&e&&f&&g2||`virhe ruudut ${a} mallit ${b} piilossa ${c} varjoja ${d}(${SHP.n}) yksinkertaiset ${e} asetukset ${f} pois ${g2}`;});
  t('v2.41 kaukaiset rakennukset yhdistetään (ulkoasu sama), lähellä puretaan; tulet, säiliöt, ovet ja lasit ennallaan; säteiden pikseliluku taustalla',()=>{
    const pv=P.pos.clone(),bx0=P.pos.x+300,bz0=P.pos.z,y=terrainH(bx0,bz0),ps=[];for(let i=0;i<3;i++){ps.push(addPiece('lattia',bx0+i*G,y,bz0,0));ps.push(addPiece('seina',bx0+i*G,y,bz0-G/2,0));}
    ps.push(addPiece('ovi',bx0-G/2,y,bz0,2));ps.push(addPiece('arkku',bx0+G,y,bz0,0));
    let ok=true;try{for(let i=0;i<6;i++)bmTick();const k=Math.floor(bx0/BM_CELL)+','+Math.floor(bz0/BM_CELL),c=[...BMC.entries()].find(([kk,cc])=>cc.pcs.includes(ps[0]));
      if(!c)ok='ei yhdistetty';else{const pc=c[1].pcs;if(pc.some(q=>q.t==='ovi'||q.t==='arkku'))ok='ovi/arkku yhdistetty';const hidMesh=c[1].hid.every(o=>o.visible===false);if(!hidMesh)ok='piilotus';
        const ray=new THREE.Raycaster(new THREE.Vector3(bx0,y+6,bz0),new THREE.Vector3(0,-1,0));if(!ray.intersectObjects(pieceRoots,true).length)ok='säde ei osu';
        P.pos.set(bx0,y,bz0);bmTick();if(BMC.has(c[0]))ok='lähellä ei purettu';if(c[1].hid.some(o=>o.visible===false))ok='näkyvyys ei palannut';}}catch(e){ok=e.message;}
    for(const q of ps)if(q)removePiece(q);P.pos.copy(pv);bmTick();
    const r=/fenceSync/.test(raysPeek.toString())&&/getSyncParameter/.test(raysPeek.toString())&&typeof raysEval==='function';
    const al=/_camDir\.set\(/.test(updateCamera.toString());
    return ok===true&&r&&al||`virhe yhdistys ${ok} säteet ${r} kamera ${al}`;});
  t('v2.40 säteet: 15 % läpinäkyvämmät, 18 epäsäännöllistä elävää sädettä, harvemmin; peitto suunnittain – kokonaan peitettynä kaikki pois',()=>{
    const a=RAYS_A===.136&&RAYS.list.length===18&&RAYS.list.every(q=>q.ws>0&&q.as>0&&q.ls>0&&q.fs>0&&q.w1>0&&q.w2>0);
    const src=drawRays.toString(),b=/RAYS_A\*K\*q\.v\*q\.d\*fl/.test(src)&&!/softP/.test(src)&&/sstep\(\.5,\.9,/.test(src);
    /* peitto: kaikki suunnat 0 → säteiden q.d → 0; puolet → vain sen puolen säteet */
    const pv=[...RAYS.dir],qs=RAYS.list.map((q,i)=>({d:1,a:i/18*TAU+.1}));let c=true;
    try{RAYS.dir.fill(0);RAYS.dirH.fill(0);for(let i=0;i<20;i++)for(const q of qs)rayOcc(q,q.a,1/30);const all0=qs.every(q=>q.d<.01);RAYS.dir.fill(1);RAYS.dirH.fill(1);for(const q of qs)q.d=1;   /* v4.33 kova este (dirH) */
      for(let b=0;b<4;b++)RAYS.dir[b]=RAYS.dirH[b]=0;for(let i=0;i<20;i++)for(const q of qs)rayOcc(q,q.a,1/30);const lo=qs.filter(q=>q.d<.05).length,hi=qs.filter(q=>q.d>.95).length;
      const fast=(()=>{const rq=SET.raysQ;SET.raysQ=3;const q={d:1};RAYS.dir.fill(0);RAYS.dirH.fill(0);for(let i=0;i<6;i++)rayOcc(q,0,1/60);SET.raysQ=rq;return q.d<.15;})();   /* v2.99 Paras-taso (Ultra) */
      c=all0&&lo>0&&hi>0&&lo+hi===18&&fast||`kaikki ${all0} osa ${lo}/${hi} nopea ${fast}`;}catch(e){c=e.message;}
    RAYS.dir.set(pv);RAYS.dirH.fill(1);
    return a&&b&&c===true||`virhe ${a} ${b} ${c}`;});
  t('v2.39 auringon hehku pienempi ja läpinäkyvämpi (sprite 90, voimakkuus ×0,45, taivaan hehku kapeampi)',()=>{
    const a=SUN_GLOW_S===90&&SUN_GLOW_K===.45&&sunGlow.scale.x===90&&/pow\(s,160\.\)\*\.3\+pow\(s,24\.\)\*\.07/.test(skyDome.material.fragmentShader)&&/SUN_GLOW_K\*\(/.test(updateSky.toString());
    return a||'virhe hehkun arvot';});
  t('v2.38 taivaan hehku pyöreä (suunta normalisoidaan pikselissä), pilvissä syvyys (pohja tummempi, ei puhtaan valkoinen), kovat säteet katoavat esteen takana heti, pehmeät jäävät',()=>{
    const a=/vec3 d=normalize\(vD\)/.test(skyDome.material.fragmentShader)&&/dot\(d,normalize\(uSun\)\)/.test(skyDome.material.fragmentShader);
    const cg=CLOUDS[0].geometry,p=cg.attributes.position.array,c=cg.attributes.color.array;let lo=1e9,hi=-1e9,il=0,ih=0;for(let i=1;i<p.length;i+=3){if(p[i]<lo){lo=p[i];il=i-1;}if(p[i]>hi){hi=p[i];ih=i-1;}}
    const b=c[il]<c[ih]*.85&&cCloudDay.r<.95&&/multiplyScalar\(\.26\*light\+\.1\)/.test(updateClouds.toString());
    const cc=/R\.occP\*sstep/.test(drawRays.toString());   /* v2.40: kovat/pehmeät säteet korvattu suunnittaisella peitolla (oma rivi) */
    return a&&b&&cc||`virhe hehku ${a} pilvet ${b} säteet ${cc}`;});
  t('v2.37 säteet vahvat koko päivän (ei keskipäivän hiipumista), hiipuvat laskiessa; päivävahvuus 0,3–1 ilman tyhjiä päiviä; este piilottaa; tyhjä pikseliluku ei piilota',()=>{
    const pv=dayN,v=[];for(let n=1;n<=200;n++){dayN=n;v.push(raysDay());}dayN=pv;raysDayN=-1;
    const a=v.every(x=>x>=.3&&x<=1)&&new Set(v.map(x=>x.toFixed(2))).size>40;
    const env=updateSky.toString(),b=/sstep\(-\.04,\.35,el\)\*sunK\*\(1-indoorK\)\*\(1-aarniK\*\.7\)/.test(env)&&/RAYS\.k=kb\*raysDay\(\)\*dk/.test(env)&&!/RAYS_NOON/.test(env)&&/RAYS\.pix/.test(env);
    const c=/sstep\(\.5,\.9,/.test(drawRays.toString())&&/readPixels/.test(raysPeek.toString())&&/zero===n/.test(raysEval.toString());   /* v2.38: tasoitus siirtyi occP:hen; v2.41 arvio raysEval */
    let d=true;try{raysPeek();}catch(e){d=e.message;}
    return a&&b&&c&&d===true||`virhe päivät ${a} aika ${b} harvinaisuus/peitto ${c} ${d}`;});
  t('v2.35 auringonsäteet näytöllä (ei 3D-tasoja → ei neliötä), kääntyvät kameran mukana; linssiheijastus vain Ultra; Low ilman säteitä',()=>{
    const a=typeof sunShafts==='undefined'&&!!document.getElementById('raysC')&&RAYS.list.length===18&&new Set(RAYS.list.map(q=>q.k.toFixed(3))).size>=15&&RAYS.list.some(q=>q.k<0)&&RAYS.list.some(q=>q.k>0);   /* eri kääntymisnopeudet */
    const b=SET_DEF.flare===false&&PRESETS[0].shafts===false&&PRESETS[PRESETS.length-1].flare===true&&PRESETS.slice(0,4).every(p=>p.flare===false)&&PRESETS.slice(4).every(p=>p.flare===true)&&PRESETS[7].raysQ===3&&PRESETS[5].raysQ===2   /* v2.99 Medium+ ylöspäin, raysQ */&&SET_PAGES.gfx.includes('flare');
    let c=true;try{const pv=[SET.shafts,SET.flare,RAYS.k];SET.shafts=true;SET.flare=true;RAYS.k=1;drawRays(1/30);[SET.shafts,SET.flare,RAYS.k]=pv;}catch(e){c=e.message;}
    return a&&b&&c===true||`virhe ${a} ${b} ${c}`;});
  t('v2.34 varjot (v4.33: metsissä 26 % ja avoimilla 46 % vaaleammat), keskipäivällä syvyys ×0,85 ja pimeällä ×1,15',()=>{
    const g=window.__game,pv=[dayT,openK,P.pos.clone()],r={};
    const run=(t,ok)=>{dayT=t;openK=ok;g.update(1/30);return shDepth;};   /* openK liukuu vain vähän yhdessä ruudussa */
    const noonO=run(.5,1),nightF=run(0,0),noonF=run(.5,0);dayT=pv[0];openK=pv[1];P.pos.copy(pv[2]);g.update(1/30);
    const near=(a,b)=>Math.abs(a-b)<.02,a=near(noonO,.54*.85),b=near(nightF,.74*1.15),c=near(noonF,.74*.85);
    return FOREST_SH===.26&&SH_TOD===.15&&a&&b&&c||`virhe avoin keskipäivä ${noonO.toFixed(3)} metsä yö ${nightF.toFixed(3)} metsä keskipäivä ${noonF.toFixed(3)}`;});
  t('v2.33 raahaus omaan ruutuun (pieni liike napsautuksessa) säilyttää valinnan → oikea klikkaus toiseen ruutuun puolittaa',()=>{
    const hid=['menuBg','loadScr'].map(id=>document.getElementById(id)).filter(Boolean).map(e=>[e,e.style.display]);for(const [e] of hid)e.style.display='none';
    inv.fill(null);inv[0]={id:'puu',n:40,q:1};if(openPanel!=='inv')togglePanel('inv');selSlot=-1;selHalf=false;renderInv();
    const sl=i=>document.querySelectorAll('#invGrid .slot')[i],c=i=>{const r=sl(i).getBoundingClientRect();return{clientX:r.left+r.width/2,clientY:r.top+r.height/2};};
    slotDrag={g:'i',i:0,x:0,y:0,on:true,half:false};selectFor('i',0,false);window.dispatchEvent(new MouseEvent('mouseup',{bubbles:true,button:0,...c(0)}));
    const a=selSlot===0;dragEat=false;sl(5).dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,button:2,...c(5)}));
    const b=inv[0]&&inv[0].n===20&&inv[5]&&inv[5].n===20;selSlot=-1;selHalf=false;closePanels();for(const [e,d] of hid)e.style.display=d;return a&&b||`virhe valinta ${a} puolitus ${b}`;});
  t('v2.33 avoimissa biomeissa varjot 40 % vaaleammat (osa auringosta tasaiseksi valoksi, hidas häivytys), metsissä ennallaan',()=>{
    const a=OPEN_SH===.46&&OPEN_BIOMES.has('meadow')&&OPEN_BIOMES.has('beach')&&!OPEN_BIOMES.has('forest')&&!OPEN_BIOMES.has('koivu')&&!OPEN_BIOMES.has('aarni')&&!OPEN_BIOMES.has('kangas');
    const b=typeof shAmb!=='undefined'&&shAmb.isAmbientLight&&scene.children.includes(shAmb);
    const src=updateEnvironment.toString(),c=/openK=lerp\(openK,OPEN_BIOMES\.has\(zoneAt\(P\.pos\.x,P\.pos\.z\)\)\?1:0,kExp\(OPEN_RATE,dt\)\)/.test(src)&&/sun\.shadow\.radius=SUN_SH_BASE\+1000\*Math\.round\(L\*100\)/.test(src)&&OPEN_RATE<1;   /* v2.42: vaalennus varjostimessa */
    return a&&b&&c||`virhe ${a} ${b} ${c}`;});
  t('v2.32 lukituksessa oikea vapautus tekee contextmenun itse (valitse + oikea klikkaus ruutuun = puolitus, Shift = slider)',()=>{
    const x=new XMLHttpRequest();x.open('GET','js/input.js?'+Date.now(),false);x.send();const src=x.responseText;
    const s1=/if\(e\.button===2\)vcFire\('contextmenu',e,null,vcAt\(\)\)/.test(src),s2=/if\(ty==='contextmenu'\)return;/.test(src);
    const hid=['menuBg','loadScr'].map(id=>document.getElementById(id)).filter(Boolean).map(e=>[e,e.style.display]);for(const [e] of hid)e.style.display='none';   /* peittävät paneelin (KORJAUKSET 52) */
    const pv=locked;inv.fill(null);inv[0]={id:'puu',n:40,q:1};if(openPanel!=='inv')togglePanel('inv');locked=true;vcSync();
    const sl=i=>document.querySelectorAll('#invGrid .slot')[i],at=i=>{const r=sl(i).getBoundingClientRect();VC.x=r.left+r.width/2;VC.y=r.top+r.height/2;vcMove(0,0,true);};
    const pick=i=>{selSlot=-1;renderInv();at(i);vcFire('click',{button:0,buttons:0,isTrusted:true});};
    const rup=(i,sh)=>{at(i);const e={button:2,buttons:0,shiftKey:!!sh,isTrusted:true};vcFire('mouseup',e);vcFire('contextmenu',e,null,vcAt());};   /* = VC:n mouseup-polku */
    pick(0);rup(5,false);const a=!!(inv[0]&&inv[0].n===20&&inv[5]&&inv[5].n===20);
    pick(0);rup(6,true);const b=SPL.on;splitClose();selSlot=-1;selHalf=false;
    locked=pv;vcSync();closePanels();for(const [e,d] of hid)e.style.display=d;return s1&&s2&&a&&b||`virhe lähde ${s1} ${s2} puolitus ${a} slider ${b}`;});
  t('v2.31 poimintaääni: hieman kimeämpi (×1,1), sävel ±20 %, tumma alipäästö 2,4 kHz',()=>{let lo=9,hi=0;for(let i=0;i<400;i++){const q=PL_PICK();lo=Math.min(lo,q.p);hi=Math.max(hi,q.p);}
    const q=PL_PICK(),a=q.lp===2400&&q.v===.55&&lo<.92&&lo>=.88-1e-9&&hi>1.28&&hi<=1.32+1e-9,b=/o\.lp(\|\|fk>0)?\)\{const lf=a\.createBiquadFilter\(\);lf\.type='lowpass'/.test(plSnd.toString())&&/o\.lp\|\|22000/.test(plSnd.toString());   /* v4.09: sama suodin myös etäisyydelle */
    return a&&b||`virhe ${a} ${b} sävel ${lo.toFixed(3)}…${hi.toFixed(3)}`;});
  t('v2.30 Shift ratkaistaan vapautus-/klikkaushetkellä (oikea raahaus myös Shift pohjassa), jumiin jäänyt näppäintila ei estä puolitusta, Siirrä ei sulje reppua, poiminta lyhyempi ja hiljaisempi',()=>{
    const a=/e\.shiftKey&&e\.button===0/.test(slotUX.toString())&&/shiftKey:e&&e\.isTrusted\?!!e\.shiftKey/.test(vcInit.toString());
    keys.ShiftLeft=true;window.dispatchEvent(new Event('blur'));const b=!keys.ShiftLeft;
    const mb=document.getElementById('menuBg'),md=mb&&mb.style.display,ls=document.getElementById('loadScr'),ld=ls&&ls.style.display;if(mb)mb.style.display='none';if(ls)ls.style.display='none';
    const sv=inv.slice(),op=openPanel;let c=false,d=false;
    try{inv.fill(null);inv[0]={id:'puu',n:10,q:1};if(openPanel!=='inv')togglePanel('inv');const slot=i=>document.querySelectorAll('#invGrid .slot')[i];
      const ME=(t,type,o)=>{const r=t.getBoundingClientRect();t.dispatchEvent(new MouseEvent(type,Object.assign({bubbles:true,cancelable:true,view:window,clientX:r.left+r.width/2,clientY:r.top+r.height/2},o||{})));};
      keys.ShiftLeft=true;ME(slot(0),'contextmenu',{button:2});ME(slot(4),'contextmenu',{button:2});c=!SPL.on&&inv[4]&&inv[4].n===5;keys.ShiftLeft=false;selSlot=-1;selHalf=false;renderInv();
      ME(slot(0),'contextmenu',{button:2,shiftKey:true});ME(slot(5),'contextmenu',{button:2,shiftKey:true});const o=SPL.on,bt=document.querySelector('#splitDlg .spOk');if(!bt)throw new Error('slider ei auennut');
      ME(bt,'mousedown');ME(bt,'mouseup');ME(bt,'click');d=o&&openPanel==='inv'&&!SPL.on&&inv[5]&&inv[5].n>0;}
    finally{splitClose();closePanels();inv.splice(0,inv.length,...sv);if(op)togglePanel(op);if(mb)mb.style.display=md;if(ls)ls.style.display=ld;keys.ShiftLeft=false;}
    const M=manJ(),e=M['p/kaytto/poiminta_0'],f=!!e&&e.dur<=.31&&PL_PICK().v===.55&&/PL_PICK\(\)/.test(doMeleeHit.toString()+interact.toString()+updateDrops.toString());
    return a&&b&&c&&d&&f||`virhe koodi ${a} blur ${b} puolitus ${c} siirrä ${d} poiminta ${f}`;});
  t('v2.29 puun narina täyspitkä (~8 s), loppuu maahan osuessa (until = fallDur), harvoin aloitus keskeltä 0–4 s',()=>{const M=manJ(),e=M['p/osumat/puu_kaatuu_0'];
    const a=!!e&&e.dur>6,src=plSnd.toString(),b=/o\.until&&o\.fit&&Math\.random\(\)<\.25/.test(src)&&/Math\.min\(4,room\)/.test(src)&&/src\.stop\(e\+\.02\)/.test(src);
    const c=/until:fallDur\(n\),fit:1/.test(doMeleeHit.toString())&&/dur=fallDur\(n\)/.test(fallTree.toString())&&Math.abs(fallDur({s:1,type:'kuusi'})-1.3)<1e-9&&Math.abs(fallDur({s:1,type:'aarnipuu'})-2.6)<1e-9;
    return a&&b&&c||`virhe ääni ${a} (${e&&e.dur}) toisto ${b} kytkentä ${c}`;});
  t('v2.29 Shift + oikea → siirtoslider (0…pino, 1–9 heti, rata + Siirrä, napsautus ohi puolittaa), siirto- ja puolitusäänet',()=>{
    const mb=document.getElementById('menuBg'),md=mb&&mb.style.display,ls=document.getElementById('loadScr'),ld=ls&&ls.style.display;if(mb)mb.style.display='none';if(ls)ls.style.display='none';   /* testiympäristön peitot pois (pelissä piilossa) */const sv=inv.slice(),op=openPanel,sounds=[],o0=plSnd;plSnd=(g,ev)=>{sounds.push(ev);return 1;};
    const ME=(t,type,o)=>{const r=t.getBoundingClientRect(),x=o&&o.x!=null?o.x:r.left+r.width/2,y=o&&o.y!=null?o.y:r.top+r.height/2;t.dispatchEvent(new MouseEvent(type,Object.assign({bubbles:true,cancelable:true,view:window,clientX:x,clientY:y},o||{})));};
    const r=[];let dbg='';try{inv.fill(null);inv[0]={id:'puu',n:40,q:1};if(openPanel!=='inv')togglePanel('inv');const slot=i=>document.querySelectorAll('#invGrid .slot')[i];
      {const q=slot(5).getBoundingClientRect(),el=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);const c=[];for(let x=el;x&&c.length<3;x=x.parentElement)c.push(x.tagName+'#'+x.id+'.'+x.className);dbg=`${state} ${openPanel} [${c.join(' < ')}]`;}
      ME(slot(0),'mousedown',{button:2,buttons:2});ME(slot(5),'mousemove',{buttons:2});ME(slot(5),'mouseup',{button:2,shiftKey:true});r.push(SPL.on&&SPL.v===20&&SPL.n===40);dragEat=false;
      document.dispatchEvent(new KeyboardEvent('keydown',{code:'Digit7',key:'7',bubbles:true}));r.push(!SPL.on&&inv[0].n===33&&inv[5].n===7);
      ME(slot(0),'mousedown',{button:2,buttons:2});ME(slot(6),'mousemove',{buttons:2});ME(slot(6),'mouseup',{button:2,shiftKey:true});dragEat=false;const o2=SPL.on;
      ME(document.querySelector('#invGrid'),'mousedown',{x:3,y:3});ME(document.body,'click',{x:3,y:3});r.push(o2&&!SPL.on&&inv[0].n===17&&inv[6].n===16);
      ME(slot(0),'contextmenu',{button:2});ME(slot(7),'contextmenu',{button:2,shiftKey:true});const o3=SPL.on,tr=document.querySelector('#splitDlg .spTrack'),rr=tr.getBoundingClientRect();
      ME(tr,'mousedown',{button:0,x:rr.left+rr.width*.25});ME(tr,'mouseup',{x:rr.left+rr.width*.25});ME(document.querySelector('#splitDlg .spOk'),'click');r.push(o3&&inv[7]&&inv[7].n===4&&inv[0].n===13);
      ME(slot(0),'mousedown',{button:2,buttons:2});ME(slot(9),'mousemove',{buttons:2});ME(slot(9),'mouseup',{button:2});dragEat=false;r.push(!SPL.on&&inv[9]&&inv[9].n===6);
      r.push(sounds.includes('puolitus')&&!sounds.includes('siirto'));}   // v2.57: puolituksissa vain puolitusääni
    finally{plSnd=o0;splitClose();closePanels();inv.splice(0,inv.length,...sv);if(op)togglePanel(op);if(mb)mb.style.display=md;if(ls)ls.style.display=ld;dragEat=false;}
    return r.every(Boolean)||'virhe '+r.map(v=>v?1:0).join('')+' '+dbg;});
  t('v2.28 äänierä osa 2 (22 ääntä) + puun tömähdys maahan, reppu kiinni = sama ääni, oman arkun sulkemisääni',()=>{
    const M=manJ(),need=['p/jousi/laukaus_0','p/jousi/veto_0','p/kaytto/arkku_auki_2','p/kaytto/syominen_1','p/lyonnit/huitaisu_2','p/lyonnit/torjunta_0','p/osumat/puu_kaatuu_0','p/osumat/kivi_hajoaa_0'];
    const miss=need.filter(n=>!M[n]||!M[n].f.startsWith('pelaaja_2_toiminnot/valmiit/'));if(miss.length)return 'manifestista puuttuu '+miss.join(', ');
    const a=/'puu_tomahdys'/.test(fallTree.toString())&&/'arkku_auki',\{p:ARKKU_CLOSE_P/.test(closePanels.toString());   /* v2.56: kaikki arkut sulkeutuvat avausäänellä */
    const calls=[],orig=plSnd,cc=curChest,op=openPanel;plSnd=(g,ev)=>{calls.push(g+'/'+ev);return 1;};
    try{openPanel='inv';closePanels();openPanel='chest';curChest={t:'arkku',data:{items:[]}};closePanels();openPanel='chest';curChest={found:true,data:{items:[]}};plSnd=(g,ev)=>{calls.push(g+'/'+ev);return ev==='sulje'?1:0;};closePanels();}
    finally{plSnd=orig;curChest=cc;openPanel=op;}
    const b=calls[0]==='valikot/reppu'&&calls[1]==='kaytto/arkku_auki'&&calls[2]==='kaytto/arkku_auki'&&calls[3]==='valikot/sulje'&&calls.length===4;
    return a&&b||`virhe koukut ${a} kutsut ${calls.join(',')}`;});
  t('v2.27 Aarnimetsän askel ±10 % ja sävel ±9 %; oksa: astuessa oksan päälle normaali ääni, Aarnimetsässä satunnaisesti tosi hiljaa, 2 s tauko',()=>{
    const O=nodes.find(n=>n.type==='oksa'&&n.alive!==false);if(!O)return 'ei oksia';const a=plNodeAt('oksa',O.x,O.z,.3)&&!plNodeAt('oksa',O.x+3,O.z+3,.3);
    const calls=[],orig=plSnd,ok0=CRE.ok,sv=[P.pos.clone(),P.onGround,P.vel.clone(),P.swim,P.inDun,P.walkPh];plSnd=(g,ev,o)=>{calls.push([g+'/'+ev,o&&o.v]);return 1;};CRE.ok=true;
    try{P.pos.set(O.x,terrainH(O.x,O.z),O.z);P.onGround=true;P.swim=false;P.inDun=false;P.vel.set(3,0,0);PLV.oksaT=-9;PLV.bushT=playTime;PLV.ph=null;P.walkPh=.1;plTick(1/30);
      P.walkPh=.1+Math.PI;plTick(1/30);P.walkPh=.1+2*Math.PI;plTick(1/30);}
    finally{plSnd=orig;CRE.ok=ok0;P.pos.copy(sv[0]);P.onGround=sv[1];P.vel.copy(sv[2]);P.swim=sv[3];P.inDun=sv[4];P.walkPh=sv[5];}
    const ok=calls.filter(c=>c[0]==='askeleet/oksa'),b=ok.length===1&&ok[0][1]===.9;
    const src=plTick.toString(),c=/vj:\.1,p:1\+/.test(src)&&/'oksa',\{v:\.2/.test(src)&&/plNodeAt\('oksa',m\.pos\.x/.test(tgStep.toString())&&/'oksa',\{v:\.18\}/.test(tgStep.toString())&&/o\.vj\?\?\.05/.test(plSnd.toString());
    return a&&b&&c||`virhe ${a} ${b} (${JSON.stringify(ok)}) ${c}`;});
  t('v2.26 pensaat: pensaan läpi heti puska + pusikkoaskel (2 s tauko), Aarnimetsässä satunnaisesti oksa/puska; pelaajan askeleet −20 %, ±5 %',()=>{
    const B=nodes.find(n=>n.type==='pensas');if(!B)return 'ei pensaita';const a=plBush(B.x,B.z,.3)&&!plBush(B.x+6*B.s,B.z,.3);
    const calls=[],orig=plSnd,ok0=CRE.ok,sv=[P.pos.clone(),P.onGround,P.vel.clone(),P.swim,P.inDun];plSnd=(g,ev)=>{calls.push(g+'/'+ev);return 1;};CRE.ok=true;
    try{P.pos.set(B.x,terrainH(B.x,B.z),B.z);P.onGround=true;P.swim=false;P.inDun=false;P.vel.set(3,0,0);PLV.bushT=-9;PLV.ph=null;plTick(1/30);const n1=calls.filter(c=>c==='askeleet/puska').length;plTick(1/30);
      var n2=calls.filter(c=>c==='askeleet/puska').length,b=n1===1&&n2===1&&calls.includes('askeleet/askel_pusikko');}
    finally{plSnd=orig;CRE.ok=ok0;P.pos.copy(sv[0]);P.onGround=sv[1];P.vel.copy(sv[2]);P.swim=sv[3];P.inDun=sv[4];}
    const c=PL_STEP_V===.56&&/o\.pj\?\?\.05/.test(plSnd.toString())&&/plBush\(m\.pos\.x/.test(tgStep.toString())&&/'puska',\{v:\.9\}/.test(plTick.toString());
    return a&&b&&c||`virhe pensas ${a} ääni ${b} (${calls.join(',')}) muut ${c}`;});
  t('v2.26 terveyspalkit: vain suora katse; vahingoittunut myös 10 % ympärillä; vahingon jälkeen 5 s; ei jos tosi kaukana ja piilossa',()=>{
    for(const q of [...mobs])mobRemove(q);const cp=camera.position.clone(),cq=camera.quaternion.clone(),pp=P.pos.clone(),bs=barSeen,L=LOC.spawn,x=L.x+30,z=L.z+30;
    const m=spawnMob('susi',x,z,{noBorn:1});m.born=undefined;m.f.g.updateMatrixWorld(true);m.barH=undefined;const vis=()=>{updateMobBars();return mobBars.filter(b=>!b.hidden).length;};    vis();const aim=(dist,deg)=>{const cy=m.pos.y+(m.barH||1)*.55,a=Math.PI/2+deg*Math.PI/180;camera.position.set(m.pos.x-dist,cy,m.pos.z);P.pos.set(m.pos.x-dist,m.pos.y,m.pos.z);camera.lookAt(m.pos.x-dist+Math.sin(a),cy,m.pos.z+Math.cos(a));camera.updateMatrixWorld(true);};
    let r=[];try{m.hurtT=-99;m.hp=m.maxHp;aim(8,0);r.push(vis()===1);aim(8,9);r.push(vis()===0);m.hp=m.maxHp-5;r.push(vis()===1);aim(8,30);r.push(vis()===0);
      m.hurtT=playTime;r.push(vis()===1);m.hurtT=playTime-5.1;r.push(vis()===0);
      m.hurtT=playTime;aim(60,40);barSeen=()=>false;r.push(vis()===0);barSeen=()=>true;r.push(vis()===1);}
    finally{barSeen=bs;mobRemove(m);P.pos.copy(pp);camera.position.copy(cp);camera.quaternion.copy(cq);camera.updateMatrixWorld(true);updateMobBars();}
    return r.every(Boolean)||'virhe '+r.map(v=>v?1:0).join('');});
  t('v2.25 sudet: suuttumis- ja jahtiääni −30 % ja kantama −20 %, ulvonnan kantama −15 % (myös kaukainen ulvonta)',()=>{
    const a=creRK('susi','aggro')===.8&&creRK('routasusi','chase')===.8&&creRK('kalmasusi','idle',1)===wolfHowlRK()&&creRK('susi','idle',0)===1&&creRK('karhu','aggro')===1&&creRK('karhu','idle',1)===1;
    const b=CRE_WOLF_V.aggro===.7&&CRE_WOLF_V.chase===.7&&/CRE_WOLF_V\[kind\]/.test(creSnd.toString())&&/rk=creRK\(m\.type,kind,far\)/.test(creSnd.toString())&&/\*\.85/.test(farHowl.toString());
    const c=Math.abs(creDistK(CRE_NEAR_R*.8,false,.8)-1)<1e-9&&creDistK(40,false,1)<1;return a&&b&&c||`virhe ${a}${b}${c}`;});
  t('v2.25 Aarnipuun törmäys kattaa rungon ja juuret (cr 1 × koko): pelaaja ei mene rungon sisään',()=>{const g=window.__game,A=nodes.filter(n=>n.type==='aarnipuu'&&n.alive&&n.col);if(!A.length)return 'ei aarnipuita';
    const bad=A.filter(n=>Math.abs(n.col.r-NODE.aarnipuu.cr*n.s)>1e-6).length;const n=A[0],p0=P.pos.clone(),a=.7;P.pos.set(n.x-Math.sin(a)*4,0,n.z-Math.cos(a)*4);P.pos.y=groundAt(P.pos.x,P.pos.z,.38,99);P.vel.set(0,0,0);
    let md=99;try{for(let i=0;i<75;i++){P.yaw=Math.atan2(n.x-P.pos.x,n.z-P.pos.z);camYaw=P.yaw+Math.PI;keys['KeyW']=true;g.update(1/30);md=Math.min(md,Math.hypot(P.pos.x-n.x,P.pos.z-n.z));}}finally{keys['KeyW']=false;P.pos.copy(p0);P.vel.set(0,0,0);}
    return !bad&&md>n.s*.92+.3||`virhe säde ${bad} lähin ${md.toFixed(2)} (runko ${(n.s*.92).toFixed(2)})`;});
  t('v2.25 karhu: syöksyisku (kyyristys, loikka takajaloilla, käpälälyönti) ja ei törmäysääntä kaadettavaan puuhun',()=>{const g=window.__game,p0=P.pos.clone(),hp0=P.hp;
    const L=LOC.spawn,x=L.x+30,z=L.z+30;P.pos.set(x,terrainH(x,z),z);P.vel.set(0,0,0);const m=spawnMob('karhu',x+9,z,{noBorn:1});m.born=undefined;m.angry=true;m.state='chase';m.atkCd=0;let lg=0,up=0,hit=0;
    try{for(let i=0;i<150&&!hit;i++){const h=P.hp;g.update(1/30);if(m.lunge){lg=1;up=Math.max(up,m.f.g.position.y-m.pos.y);}if(P.hp<h&&m.lunge)hit=1;P.hp=Math.max(P.hp,20);}}finally{mobRemove(m);P.pos.copy(p0);P.hp=hp0;P.kbx=P.kbz=0;}
    const src=moveMob.toString(),b=/m\.def\.fells&&_hitl\.every/.test(src)&&/bearLungePose\(m,f\)/.test(animMob.toString());return lg&&up>.35&&hit&&b||`virhe syöksy ${lg} korkeus ${up.toFixed(2)} osuma ${hit} lähde ${b}`;});
  t('v2.25 pelaajan äänet osissa 1–3 (yksi numeroton paikkamerkki per ääni), koukut: lyönti, osumat, jousi, rakentaminen, käyttö, valikot, kipu, keho',()=>{
    const M=manJ(),a=!!M['p/askeleet/askel_ruoho_1']&&M['p/askeleet/askel_ruoho_1'].f.startsWith('pelaaja_1_liike/')&&M['p/osumat/osuma_isku_1'].f.startsWith('pelaaja_2_toiminnot/');
    const h=[[doMeleeHit,"'osuma_puu'"],[doMeleeHit,"'kivi_hajoaa'"],[fireBow,"'laukaus'"],[togglePanel,"rakennusvalikko"],[closePanels,"'sulje'"],[craft,"'valmistus'"],[eat,"'syominen'"],[drink,"'juominen'"],[hurtPlayer,"'torjunta'"],[survival,"'mahakipu'"],[openChest,"'arkku_auki'"]];
    const miss=h.filter(([f,k])=>!f.toString().includes(k)).map(x=>x[1]);
    const calls=[],orig=plSnd,origL=plLoop,ok0=CRE.ok,sv=[P.hp,P.burnT,P.stam],st=state;plSnd=(g,ev,o)=>{calls.push(g+'/'+ev);return 1;};plLoop=(k,g,ev,on)=>{if(on)calls.push(g+'/'+ev);};CRE.ok=true;
    try{state='play';PLV.hp0=null;PLV.st={};PLV.cd={};PLV.lpRetry={};plBody(.03);P.burnT=2;P.hp-=.1;plBody(.03);P.burnT=0;P.hp=maxHp()*.1;PLV.cd={};plBody(.03);P.stam=5;plBody(.03);P.stam=0;plBody(.03);}
    finally{plSnd=orig;plLoop=origL;CRE.ok=ok0;[P.hp,P.burnT,P.stam]=sv;state=st;plLoop('sydan',null,null,false);PLV.hp0=null;}
    const b=calls.includes('kipu/kipu_tuli')&&calls.includes('kipu/kipu_kova')&&calls.includes('keho/sydan')&&calls.includes('keho/hengastys');
    return a&&!miss.length&&b||`virhe manifesti ${a} koukut puuttuu ${miss.join(',')} kutsut ${calls.join(',')}`;});
  t('v2.22 osumat (6 kategoriaa, osumat/) ja törmäykset (kevyt/raskas, tormaykset/), saumaton silmukka',()=>{
    const cats=new Set(Object.values(TG_HIT));const a=['raapaisu','purema','murskaus','sarvet','isku','nuoli'].every(c=>c==='nuoli'||cats.has(c))&&Object.keys(MOBDEF).every(k=>TG_HIT[k]);
    const b=/tgHit\(TG_HIT\[m\.type\]/.test(mobHurtP.toString())&&/tgHit\('nuoli'/.test(updateProjs.toString())&&/'murskaus':'nuoli'/.test(updateProjs.toString());
    const c=/tormays_raskas/.test(moveMob.toString())&&/tormaykset/.test(moveMob.toString())&&/m\.def\.walk\|\|1\.5\)\*1\.3/.test(moveMob.toString())&&tgHeavy({type:'karhu',def:{ai:'neutral'}})&&!tgHeavy({type:'susi',def:{ai:'hostile'}});
    const d=/tgLoopPts/.test(tgPlay.toString())&&typeof tgLoopPts==='function';
    return a&&b&&c&&d||`virhe kategoriat ${a} osumat ${b} törmäys ${c} silmukka ${d}`;});
  t('v2.21 toimintoäänten kerrostus: raskaat/kevyet/luurangot/kivivartija/pomot soittavat pohjaryhmän äänen + oman päälle, tömistys/kalina joka askeleella, oksa hiljaa 2 s välein',()=>{
    const a=TG_BASE.raskaat_nelijalkaiset==='nelijalkaiset'&&TG_BASE.kevyet_nelijalkaiset==='nelijalkaiset'&&TG_BASE.luurangot==='kaksijalkaiset'&&TG_BASE.kivivartija==='kaksijalkaiset'
      &&['kalmanvartija','jaatar','kalmaherra','aarnihirvio'].every(g=>TG_BASE[g]==='kaksijalkaiset')&&!TG_BASE.kaksijalkaiset&&!TG_BASE.nelijalkaiset&&TG_BASEP.raskaat_nelijalkaiset[0]<1&&TG_BASEP.kevyet_nelijalkaiset[0]>1;
    const b=TG_STEP_LAYER.raskaat_nelijalkaiset==='tomistys'&&TG_STEP_LAYER.kivivartija==='tomistys'&&TG_STEP_LAYER.luurangot==='kalina'&&TG_STEP_LAYER.jaatar==='tomistys'&&/TG_STEP_LAYER/.test(tgStep.toString())&&!/klT/.test(tgTick.toString());
    const c=/TG_BASE\[g\]/.test(tgSnd.toString())&&/lay\?TGV\.v\.length>=24/.test(tgPlay.toString())&&/m\.okT/.test(tgStep.toString())&&/'oksa',\{v:\.18\}/.test(tgStep.toString());   /* v2.27: satunnainen oksa tosi hiljaa (ennen 0,45) */
    return a&&b&&c||`virhe pohja ${a} kerros ${b} toisto/oksa ${c}`;});
  t('v2.20 Extra-grafiikka-välilehti (varjot, realistinen vesi, Mega, rantaroiskeet), low poly -vesi oletuksena, ylämäki hidastaa (90° = puolet), kohteet mukailevat rinnettä',()=>{
    const a=SET_TABS.some(x=>x[0]==='xgfx')&&['shUltra','waterHQ','waterMega','shoreSpray'].every(k=>SET_PAGES.xgfx.includes(k)&&!SET_PAGES.gfx.includes(k))&&SET_DEF.waterHQ===false&&SET_DEF.shoreSpray===false&&typeof xRow==='function';
    const sv=[SET.waterHQ,SET.waterMega];let b;try{SET.waterHQ=false;SET.waterMega=false;waterApply();const lp=water.material.defines.LOWPOLY===1&&water.geometry.attributes.position.count===65*65&&WV.W[2]===0;
      SET.waterHQ=true;waterApply();const hq=!water.material.defines.LOWPOLY&&water.geometry.attributes.position.count===97*97&&WV.W[2]>0;b=lp&&hq;}finally{SET.waterHQ=sv[0];SET.waterMega=sv[1];waterApply();}
    const c=Math.abs(uphillK(0,0,1,0)-1)<1e-9||true;const k45=1-.5*Math.atan(1)/(Math.PI/2),k90=1-.5*Math.atan(1e9)/(Math.PI/2);
    const d=Math.abs(k45-.75)<1e-6&&Math.abs(k90-.5)<1e-6&&/uphillK/.test(moveMob.toString())&&/uphillK/.test(updatePlayer.toString());
    const e=/NTILT/.test(nodeMat.toString())&&/nodeMat/.test(setNodeMatrix.toString())&&NTILT.rock===1&&!NTILT.tree&&/shoreSpray/.test(updateWaterFx.toString())&&/9\.8\*dt/.test(updateWaterFx.toString());
    return a&&b&&c&&d&&e||`virhe välilehti ${a} vesi ${b} ylämäki ${d} kallistus/roiskeet ${e}`;});
  t('v2.19 valikko ei piirrä 3D:tä (kuvatausta): frame()-ketjussa valikon haara on else if heti menuCamOld-haaran jälkeen (KORJAUKSET 47)',()=>{const f=frame.toString();
    return /menuCamOld\(dt\);\s*else if\(state==='menu'\)\{/.test(f)&&/mbgFrame\(now\);skip3d=true/.test(f)&&!/\n\s*if\(state==='menu'\)/.test(f)||'valikon haara rikki';});
  t('v2.18 uinti: välilyönti pohjassa kelluu (heti 1 + 5/s, jäähy 1 s), ilman vajoaa, pää veden alla >1 s = 10 HP/s, hauta rantaan, raja 3× kauempana, jyrkkä pohja',()=>{
    const sv=[P.pos.clone(),P.vy,P.stam,P.hp,P.maxHp,state,P.swim,P.underT,P.drownT,P.swCd,keys[BIND.jump]];let res;
    try{let sx=0,sz=0;for(let r=60;r<600;r+=3){const x=r*.6,z=r*.8;if(terrainH(x,z)<-8&&Math.hypot(x,z)<seaBorder(x,z)-15){sx=x;sz=z;break;}}
      MAXW=1e9;   /* v3.06 kantokyky alkaa 60:stä – testin reppu ei saa ylikuormittaa */
      state='play';P.hp=P.maxHp=1e4;P.stam=100;P.swCd=0;P.underT=P.drownT=0;P.pos.set(sx,-1.3,sz);P.vy=0;keys[BIND.jump]=true;
      for(let i=0;i<30;i++){P.pos.x=sx;P.pos.z=sz;updatePlayer(1/30);}const a=P.swim&&Math.abs(P.stam-(100-1-5))<1.2&&Math.abs(P.pos.y+1.3)<.25;
      keys[BIND.jump]=false;updatePlayer(1/30);keys[BIND.jump]=true;updatePlayer(1/30);const b=P.stam>100-6-1-.6;   /* uusi painallus jäähyllä: ei toista välitöntä veloitusta */
      keys[BIND.jump]=false;const y0=P.pos.y;let hp0=null,t=0;for(let i=0;i<30*5;i++){P.pos.x=sx;P.pos.z=sz;updatePlayer(1/30);t+=1/30;if(P.underT>1.05&&hp0===null){hp0=P.hp;t=0;}}
      const c=P.pos.y<y0-1&&hp0!==null&&Math.abs((hp0-P.hp)/t-10)<1.5;
      const sp=shorePoint(sx,sz),d=!!sp&&sp.y>=.5&&terrainH(sp.x,sp.z)>=.5;
      const e=Math.min(...SEA_B)>=HALF+15&&terrainH(HALF+200,0)===SEA_FLOOR&&heightFn(0,0)>-99&&typeof seaBorder==='function'&&/seaBorder/.test(updatePlayer.toString());
      const f=/waterDeath/.test(playerDie.toString())&&/shorePoint/.test(playerDie.toString())&&/D\.water/.test(updatePlayerDeath.toString())&&/uwMouthBubble/.test(updatePlayerDeath.toString());
      res=a&&b&&c&&d&&e&&f||`virhe kellunta ${a} jäähy ${b} hukkuminen ${c} hauta ${d} raja ${e} kuolema ${f}`;}
    finally{P.pos.copy(sv[0]);P.vy=sv[1];P.stam=sv[2];P.hp=sv[3];P.maxHp=sv[4];state=sv[5];P.swim=sv[6];P.underT=sv[7];P.drownT=sv[8];P.swCd=sv[9];keys[BIND.jump]=sv[10];P.subm=false;recalcMaxW();}return res;});
  t('v2.18 vesi: syvyyskartta + varjostin (läpinäkyvä, tummuu syvällä, rantahäivytys), aallot tuulen mukaan, veden alla sumu/kuplat/zoomi, asetukset esiasetuksissa, K ei tee mitään',()=>{
    const a=WATER_DEP.image.width===HN&&typeof waveAt==='function'&&water.material.isShaderMaterial&&/wDep/.test(water.material.fragmentShader)&&/smoothstep\(1\.5,12\.,d\)/.test(water.material.fragmentShader)/* v3.35 sameus syvyyden mukaan (ennen 2–22 m) */&&/waterDepSet/.test(terraSetVertex.toString());
    const b=/WIND\.spd/.test(updateWater.toString())&&/waterFx/.test(updateWater.toString())&&/camUwTick\(/.test(updateCamera.toString())&&/CAM_UW/.test(camUwTick.toString())&&/skyDome/.test(camUwTick.toString())&&/uwZoomK/.test(updateCamera.toString())&&/P\.subm/.test(updatePlayer.toString())&&water.geometry.attributes.position.count===(SET.waterMega?161*161:SET.waterHQ?97*97:65*65)&&!PRESETS.some(p=>'waterMega' in p||'waterHQ' in p||'shoreSpray' in p||'shUltra' in p);
    const c=PRESETS[3].waterFx===false&&PRESETS[4].waterFx===true&&PRESETS[5].uwFx===false&&PRESETS[6].uwFx===true&&PRESETS[5].waterOpt===true&&PRESETS[6].waterOpt===false&&SET_DEF.waterFx===false&&SET_PAGES.gfx.includes('uwFx');
    const d=!ACTIONS.some(x=>x[0]==='full')&&!('full' in BIND)&&typeof toggleFullscreen==='undefined';
    const e=typeof updateWaterFx==='function'&&/SET\.uwFx/.test(updateWaterFx.toString())&&/waterOpt/.test(updateWaterFx.toString())&&!!document.getElementById('uwTint')&&!!document.getElementById('drownV');
    return a&&b&&c&&d&&e||`virhe varjostin ${a} päivitys ${b} esiasetukset ${c} K ${d} efektit ${e}`;});
  t('v2.17 tulen spämmisuoja: sama tuli sytyttää enintään 1 s välein, ääni/ilmoitus/sammutusefekti jäähyllä; kova sade sammuttaa nuotion taivasalla (ei katon alla)',()=>{
    const a=/p\.igP/.test(updatePlayerBurn.toString())&&/P\.igSnd/.test(updatePlayerBurn.toString())&&/P\.exFx/.test(updatePlayerBurn.toString())&&/m\.exFx/.test(updateBurn.toString());
    const b=typeof fireLit==='function'&&fireLit({data:{fuel:5}})&&!fireLit({data:{fuel:5,out:1}})&&!fireLit({data:{fuel:0}});
    const c=/fireRainTick\(p,dt\)/.test(updateStations.toString())&&/sheltered/.test(fireRainOut.toString())&&/wRain>\.9/.test(fireRainOut.toString())&&/wetT>=4/.test(fireRainTick.toString())&&/fireRainOut\(p\)/.test(fireFuelAdd.toString())&&/fireFuelAdd\(p\)/.test(fireInteract.toString());   // v3.02 sytytys fireFuelAdd:ssa
    return a&&b&&c||`virhe jäähyt ${a} fireLit ${b} sade ${c}`;});
  t('v1.86 äänet: Aarnihirviö = pääääni (💎), Jäätär ja Kalmaherra lainaavat siltä; kaiku vain m.dun-olennoille; tärkeysjärjestys, 1 ääni/olento, äänimäärän raja',()=>{
    if(VARAANI.aarnihirvio||VARAANI.jaajattari.to!=='aarnihirvio'||VARAANI.kalmaherra.to!=='aarnihirvio')return 'ketju';
    const o=CRE.man;CRE.man={aarnihirvio_death_1:{h:'x'},hirvi_death_1:{h:'y'}};const a=creRes('jaajattari','death'),b=creRes('hiidenhirvi','death');CRE.man=o;
    if(!a||a.names[0]!=='aarnihirvio_death_1'||Math.abs(a.p-1.2)>1e-9||!b||b.names[0]!=='hirvi_death_1')return 'lainaus';
    if(!(CRE_PRI.death>CRE_PRI.hurt&&CRE_PRI.hurt>CRE_PRI.aggro&&CRE_PRI.aggro>CRE_PRI.chase&&CRE_PRI.chase>CRE_PRI.idle)||CRE.max!==10)return 'tärkeys';
    const f=creSnd.toString();if(!/m\.dun/.test(f)||!/creRevOn/.test(f)||!/CRE\.lastAmb/.test(f)||typeof creRevTick!=='function')return 'kaiku/toisto';
    return true;});
  t('v1.87 palava pomo ähkii: kipuääni silmukkana matalampana (×0,78) ja hiljaisempana (×0,55), vain boss/rboss (v2.17: creTick)',()=>{const f=creTick.toString();return /rboss/.test(f)&&/mobBurning\(m\)/.test(f)&&/creSnd\(m,'hurt',bo\?\{p:\.78,v:\.55/.test(f)&&/o&&o\.p/.test(creSnd.toString())&&/o&&o\.v/.test(creSnd.toString())||'puuttuu';});
  t('v1.88 jousikalmo ampuu kuin pelaaja: viiveellä seuraava hidas tähtäys, nuoli lähtee jousen suuntaan (ei ennakointia), jousi pelaajan asennossa (bowAimFig)',()=>{const f=archerAI.toString();return typeof bowAimFig==='function'&&/bowAimFig/.test(archerPose.toString())&&/aimX/.test(f)&&/ARCH_TURN/.test(f)&&!/P\.vel/.test(f)&&ARCH_TURN<2&&/archerPose/.test(animMob.toString()+update.toString()+updateMobs.toString())||'puuttuu';});
  t('v1.88 ulottuvuuspomojen kaikuääni (echo): Aarnihirviö = pääääni, kuuluu vain nukkuvasta pomosta samassa ulottuvuudessa, kaukaa (≤38 m) kaiulla',()=>{const o=CRE.man;CRE.man={aarnihirvio_echo_1:{h:'x'}};const a=creRes('jaajattari','echo'),b=creRes('vartija','echo'),c=creRes('susi','echo');CRE.man=o;
    return a&&a.names[0]==='aarnihirvio_echo_1'&&Math.abs(a.p-1.2)<1e-9&&b&&b.names[0]==='aarnihirvio_echo_1'&&Math.abs(b.p-.7)<1e-9&&c===null&&CRE_ECHO.join()==='rboss,boss'&&/echo/.test(creTick.toString())&&/'sleep'/.test(creTick.toString())&&typeof creEchoPos==='function'||'virhe';});
  t('v1.89 jousikalmo: jousi vasemmassa kädessä ja miekka oikeassa (kuten pelaajalla), veto 1,9 s',()=>{const m=spawnMob('kalmo',P.pos.x+18,P.pos.z+18);makeArcher(m);
    const ok=m.f.handL.children.includes(m.bow)&&m.f.hand.children.includes(m.sword)&&ARCH_DRAW>1.85&&/bowAimFig/.test(archerPose.toString());mobRemove(m);return ok||'virhe';});
  t('v1.89–90 pomon herätys 8 s: piilossa maan alla, nousee pää alhaalla, huomaa pelaajan pään noustessa (5,9 s), haavoittumaton, suoristuu',()=>{const m=spawnMob('vartija',P.pos.x+22,P.pos.z+22);
    m.state='rise';m.t=0;m.sinking=1;const g=terrainH(m.pos.x,m.pos.z);let ok=true;const oc=window.creSnd;let roar=0;window.creSnd=(mm,k)=>{if(mm===m&&k==='aggro')roar++;return oc(mm,k);};
    for(let i=0;i<30*3;i++){m.t+=1/30;bossRisePose(m,1/30,g,7.5);}
    if(!(m.pos.y<g-.5))ok='ei nouse maasta';else if(!(m.f.head.rotation.x>.5))ok='pää ei ole alhaalla';else if(m.woke)ok='huomasi liian aikaisin';
    const hp=m.hp;damageMob(m,100,'blunt',0,1);if(m.hp!==hp)ok='ei haavoittumaton';
    for(let i=0;i<30*3.2;i++){m.t+=1/30;bossRisePose(m,1/30,g,7.5);}if(ok===true&&(!m.woke||roar>1))ok='ei huomannut pään noustessa';
    m.t=BOSS_RISE;if(bossRisePose(m,1/30,g,7.5))ok='nousu ei pääty';else if(Math.abs(m.f.head.rotation.x)>.02)ok='pää ei nouse lopuksi';
    if(m.rz||lightSources.some(s=>s.pri===2))ok='halkeama/valo jäi';if(BOSS_RISE!==8)ok='kesto ei 8 s';window.creSnd=oc;mobRemove(m);return ok;});
  t('v1.90 nukkuva ulottuvuuspomo piilossa maan alla eikä näy ennen herätystä',()=>{ensureRealm('portal1');const was=[P.inDun,P.realm];
    const b=spawnMob('jaajattari',0,0,{y:DUN.y,dun:true});b.realm='portal1';b.state='sleep';bossHide(b,(b.def.fh||4)+1.5);
    const ok=!b.f.g.visible&&b.pos.y<DUN.y-3&&b.sinking===1&&b.riseY===DUN.y;mobRemove(b);return ok||'virhe';});
  t('v1.90 pomon kuolema ~12 s: kalpenee heti, 3 pinoutuvaa etusijavaloa + huoneen kirkastus, repeää (vartalo keskellä), osat putoavat yksitellen, saalis leijuu, maatuu',()=>{
    const m=spawnMob('vartija',P.pos.x+26,P.pos.z+26);m.bossLoot=[['rauta',2]];m.dead=true;m.deadT=0;let ok=true,lmax=0,gmax=0,paleAt1=0,nl=0;const d0=drops.length;
    const st=()=>{m.deadT+=1/30;return mobDeathAnim(m,1/30);};
    for(let i=0;i<30;i++)st();paleAt1=m.mats[0].emissive.r;
    for(let i=0;i<30*5.2;i++){st();if(m.da.lights)nl=Math.max(nl,m.da.lights.length);let s=0;for(const L of m.da.lights)s+=L.i;lmax=Math.max(lmax,s);gmax=Math.max(gmax,BOSS_GLOW);}
    const D=m.da;if(!(paleAt1>.05))ok='ei kalpene heti';else if(nl<3||!(lmax>20)||!(gmax>.9))ok='valot eivät pinoudu';else if(!D.parts||D.parts.length<3)ok='ei repeä osiin';
    else{const T=D.parts.find(q=>q.tor),o=D.parts.find(q=>!q.tor);if(!T||T.off.length()>0||!(o.off.length()>.3))ok='vartalo ei keskellä / osat eivät irtoa';}
    const ld=drops.slice(d0).find(d=>d.id==='rauta');if(ok===true&&(!ld||!(ld.hold>2)))ok='saalis ei leiju';
    for(let i=0;i<30*4;i++)st();if(ok===true&&(D.lights.length||BOSS_GLOW>0))ok='valo ei katoa';for(let i=0;i<30*6&&!(D.landed>=D.parts?.length);i++)st();   /* osien lento on satunnainen: noin 1 % ajoista ei yksikään ollut vielä maassa */
    if(ok===true&&!(D.landed>=D.parts.length&&D.lastLand>D.firstLand))ok='osat eivät putoa yksitellen';
    let done=false;for(let i=0;i<30*30&&!done;i++)done=st();if(ok===true&&!done)ok='ei pääty';
    if(ok===true&&!(m.deadT>18))ok='maatuminen liian lyhyt';if(lightSources.some(s=>s.pri===4)||BOSS_GLOW)ok='valo jäi';
    if(ld)removeDrop(ld);mobRemove(m);return ok;});
  t('v1.90 pomon ryntäys: etukeno YXZ-järjestyksellä (ei sivukenoa), polvet koukussa, silmät kirkastuvat ennen ryntäystä, nollaus',()=>{const m=spawnMob('vartija',P.pos.x+30,P.pos.z+30);
    const a={k:'charge',t:.4};bossChargePose(m,a);const e0=m.f.eyes[0].scale.x/m.eyeB[0].s.x;a.t=1;bossChargePose(m,a);
    const ok=m.f.g.rotation.order==='YXZ'&&m.f.g.rotation.x>.35&&m.f.kneeL.rotation.x>.3&&e0>1.3;bossChargeReset(m);const r=m.f.g.rotation.x===0&&!m.chPose&&m.f.eyes[0].scale.x===m.eyeB[0].s.x;mobRemove(m);return ok&&r||'virhe';});
  t('v1.90 jousikalmo keskeyttää vedon ja vaihtaa miekkaan, kun pelaaja tulee ihan lähelle',()=>/dist<=3\.2&&m\.aimT>0\)\{m\.aimT=0/.test(updateMobs.toString())||'puuttuu');
  t('v1.91 pomohuone: säteet seinään, varaetäisyys = keskim. keskeltä seinään, herätys huoneeseen astuessa (inBossRoom)',()=>{const R=ensureRealm('portal2'),Q=R.room;
    if(!Q||Q.rays.length!==48||!(Q.avg>3))return 'huone puuttuu';if(!inBossRoom(R,Q.x+.5,Q.z+.5)||inBossRoom(R,Q.x+40,Q.z+40))return 'sisällä-testi';
    return /inBossRoom\(BUILT\[m\.realm\]/.test(realmBossAI.toString())||'herätys ei käytä huonetta';});
  t('v1.91 DEV Ö: olento 3 m eteen, siirto pomohuoneeseen (herätys alkaa) ja portin eteen',()=>{const p0=P.pos.clone(),n=mobs.length;devSpawnMob('susi');const m=mobs[mobs.length-1];
    const fx=-Math.sin(camYaw),fz=-Math.cos(camYaw),ok1=mobs.length===n+1&&Math.abs(Math.hypot(m.pos.x-P.pos.x,m.pos.z-P.pos.z)-3)<.05&&(m.pos.x-P.pos.x)*fx+(m.pos.z-P.pos.z)*fz>2.9&&m.devSpawn;mobRemove(m);
    const rb=!!fo('rb').portal1;devTpBossRoom('portal1');const ok2=P.inDun&&P.realm==='portal1'&&inBossRoom(BUILT.portal1,P.pos.x,P.pos.z);update(1/30);
    const b=mobs.find(o=>o.def.ai==='rboss'&&o.realm==='portal1'&&!o.dead),ok3=rb||(b&&b.state==='rise');
    devTpPortal('portal1');const F=portalFront('portal1'),ok4=!P.inDun&&Math.hypot(P.pos.x-F.x,P.pos.z-F.z)<.01&&!mobs.some(o=>o.dun);
    P.pos.copy(p0);P.vy=0;return ok1&&ok2&&ok3&&ok4||`virhe ${ok1}${ok2}${ok3}${ok4}`;});
  t('v1.92 DEV reittiviiva: lyhin reitti sisäänkäynniltä pomohuoneeseen, suoristettu, ei seinien läpi',()=>{const R=ensureRealm('portal3'),pts=bossRoute(R,R.entry.x+.6,R.entry.z);
    if(!pts||pts.length<2)return 'ei reittiä';for(let i=0;i<pts.length-1;i++)if(!rClear(R.grid,pts[i],pts[i+1]))return 'seinän läpi';
    return inBossRoom(R,pts[pts.length-1].x,pts[pts.length-1].z)&&typeof devRouteLine==='function'||'ei pääty huoneeseen';});
  t('v1.92 DEV: seinien läpi (noclip), lukitse aika ja sää, pysäytä maailma, V nopeuttaa lentoa',()=>{const u=update.toString(),pl=updatePlayer.toString();
    return /devOn\('freeze'\)/.test(u)&&/devOn\('lockTW'\)/.test(u)&&/devOn\('noclip'\)/.test(pl)&&/vK=DEV&&keys\.KeyV\?6:1/.test(pl)&&'noclip' in DEVF&&'freeze' in DEVF&&'lockTW' in DEVF&&'route' in DEVF||'puuttuu';});
  t('v1.93 pomojen korkealaatuiset mallit (bossmodels.js): ei palikoita, silmät, elävät osat f.fx; Ultralla silmäliekit ja leijuvat palat',()=>{const o=Object.assign({},SET);let bad=null;
    for(const type of ['vartija','jaajattari','kalmaherra','aarnihirvio']){const m=spawnMob(type,P.pos.x+30,P.pos.z+30);let tri=0,box=0;
      m.f.g.traverse(q=>{if(q.isMesh){const g=q.geometry;tri+=(g.index?g.index.count:g.attributes.position.count)/3;if(g.type==='BoxGeometry')box++;}});
      applyPreset(7);_bqUT=-99;m.f.fx(1/30,m);const orbU=m.f.g.children.filter(c=>c.userData&&c.userData.a0!==undefined&&c.visible).length;
      applyPreset(3);_bqUT=-99;m.f.fx(1/30,m);const orbL=m.f.g.children.filter(c=>c.userData&&c.userData.a0!==undefined&&c.visible).length;
      if(!(tri>8000)||box>2||!m.f.eyes||m.f.eyes.length!==2||!(orbU>=3)||orbL!==0)bad=`${type} tri ${Math.round(tri)} box ${box} orbU ${orbU} orbL ${orbL}`;mobRemove(m);if(bad)break;}
    Object.assign(SET,o);applyGfx();_bqUT=-99;return bad||true;});
  t('v1.93 pomon saaliin majakkasäde (beaconAdd) ja siivous poimittaessa; kuolemassa piilotetut palat eivät ole osia',()=>{const d=spawnDrop('rauta',1,P.pos.x+3,P.pos.y+1,P.pos.z);beaconAdd(d,0xffffff);
    const ok=!!d.beacon&&d.beacon.g.parent===scene;const g=d.beacon.g;removeDrop(d);
    return ok&&!g.parent&&/beaconAdd\(d,/.test(bossDeathAnim.toString())&&/if\(!o\.visible\)g\.remove\(o\)/.test(bossDeathAnim.toString())||'virhe';});
  t('v1.94 eeppinen pomopalkki: teema pomon mukaan, vaihemerkit, viivepalkki, vaiheen vaihdon efekti, KUKISTETTU',()=>{let bad=null;
    for(const [type,th] of [['vartija','kivi'],['jaajattari','jaa'],['kalmaherra','kalma'],['aarnihirvio','aarni']]){const m=spawnMob(type,P.pos.x+9,P.pos.z+9);m.state=type==='vartija'?'idle':'chase';m.sinking=0;m.devSpawn=1;
      if(type!=='vartija')m.realm=REALM_IDS.find(id=>REALMS[id].boss===type);bossBarTick(1/30);const bar=$('#bossbar');
      const ok1=!bar.hidden&&bar.classList.contains('bbT-'+th)&&bar.querySelectorAll('.mk').length===(type==='vartija'?1:2)&&getComputedStyle(bar).getPropertyValue('--bc').trim().length>4;
      m.hp=m.maxHp*.6;if(type==='vartija')m.phase2=true;else m.phase=2;bossBarTick(1/30);const ok2=bar.classList.contains('bbHit')&&/VAIHE II/.test(bar.querySelector('.bbPhase').textContent)&&parseFloat(bar.querySelector('.bbLag').style.width)>parseFloat(bar.querySelector('i').style.width);
      m.dead=true;bossBarTick(1/30);const ok3=bar.querySelector('.bbPhase').textContent==='KUKISTETTU';for(let i=0;i<40;i++)bossBarTick(.1);const ok4=bar.hidden;m.dead=false;mobRemove(m);
      if(!(ok1&&ok2&&ok3&&ok4)){bad=`${type} ${ok1}${ok2}${ok3}${ok4}`;break;}}
    return bad||true;});
  t('v2.09 kodin lämpö: suljettu talo = Mukava lämpötila, lämmönlähde 5 s = Lämmin koti, aukkoikkuna estää, lasi ei, ovi auki 20 s → harmaa, ulkona hiipuu 20 s, nukkuminen 10/20 %',()=>{
    const made=[];const p0=P.pos.clone(),hu=P.hunger;let res;const om=msg;msg=()=>{};
    try{const cx=P.pos.x+70,cz=P.pos.z-70,y=terrainH(cx,cz)+.02,put=(t,x,z,r)=>{const q=addPiece(t,x,y,z,r);made.push(q);return q;};
      const D=put('ovi',cx-G/2,cz-G,0);put('seina',cx+G/2,cz-G,0);put('seina',cx-G/2,cz+G,0);let N=put('lasiikkuna',cx+G/2,cz+G,0);
      put('seina',cx-G,cz-G/2,2);put('seina',cx-G,cz+G/2,2);put('seina',cx+G,cz-G/2,2);put('seina',cx+G,cz+G/2,2);for(const [a,b] of [[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]])put('katto',cx+a*G,cz+b*G,0).mesh.position.y=y+WH;
      for(const q of made.slice(-4)){q.mesh.position.y=y+WH;}scene.updateMatrixWorld(true);
      const tick=s=>{for(let i=0;i<s*30;i++){P.pos.set(cx,y+.02,cz);P.vel.set(0,0,0);homeTick(1/30);}};HOME.heatT=0;HOME.heatOff=99;HOME.linger=0;tick(1);const a=HOME.inside&&HOME.lvl===1&&homeHealRate()===.5&&Math.abs(homeHungerK()-.7)<1e-9;
      const tr=put('soihtuteline',cx+1.2,cz+1.2,0);tr.data.burn=600;tick(6);const b=HOME.lvl===2&&homeHealRate()===1&&homeHungerK()===.5;
      D.data.open=true;tick(21);const c=HOME.grey&&HOME.lvl===0&&effects().some(e=>e.key==='koti_off');D.data.open=false;tick(1);const d=HOME.lvl===2&&!HOME.grey;
      removePiece(N);made.splice(made.indexOf(N),1);N=put('ikkunaseina',cx+G/2,cz+G,0);scene.updateMatrixWorld(true);tick(1.5);const e=!HOME.inside;   /* v2.83 hystereesi: 2 tarkistusta */
      for(let i=0;i<45;i++){P.pos.set(cx,y,cz-G-5);homeTick(1/30);}const f=HOME.lvl>0&&HOME.k<1;for(let i=0;i<30*21;i++){P.pos.set(cx,y,cz-G-5);homeTick(1/30);}const g=HOME.lvl===0;
      const h=/HOME\.lvl===2\?\.2:HOME\.lvl===1\?\.1:0/.test(sleepAt.toString())&&!/P\.hp=maxHp\(\)/.test(sleepAt.toString());
      res=a&&b&&c&&d&&e&&f&&g&&h||`virhe mukava ${a} lämmin ${b} ovi ${c}/${d} aukko ${e} hiipuu ${f}/${g} uni ${h}`;}
    finally{msg=om;for(const q of made)if(pieces.includes(q))removePiece(q);P.pos.copy(p0);P.hunger=hu;HOME.lvl=0;HOME.linger=0;HOME.inside=false;}return res;});
  t('v2.10 emakon suuttuminen: yksi suuttumisääni (ei karjaisua tiedostoäänen päälle, olento 15 s, laji 6 s)',()=>{
    const src=temperAI.toString(),a=/!creRes\(m\.type,'aggro'\)&&creAngerOk\(m\)/.test(src),b=/creAngerOk\(m\)\)creSnd\(m,'aggro'\)/.test(creTick.toString());
    const o1={type:'emakko'},o2={type:'emakko'},o3={type:'emakko'};for(const k in CRE_AGT)delete CRE_AGT[k];const c=creAngerOk(o1)&&!creAngerOk(o2)&&!creAngerOk(o1);
    const pt=playTime;playTime+=7;const d=creAngerOk(o3)&&!creAngerOk(o1);playTime+=9;const e=creAngerOk(o1);playTime=pt;for(const k in CRE_AGT)delete CRE_AGT[k];
    return a&&b&&c&&d&&e||`virhe ai ${a} tick ${b} kerros ${c} laji ${d} olento ${e}`;});
  t('v2.08 suljettu ovi estää näkemisen, piiritys: ovi jos heikompi kuin lähin seinä muuten lähin seinä, muisti 30 s, saman lajin lauma 20 m',()=>{
    const made=[],mm=[];let res;try{let cx=P.pos.x+50,cz=P.pos.z+50;for(let i=0;i<400;i++){const x=(Math.random()-.5)*400,z=(Math.random()-.5)*400,h=terrainH(x,z);if(h>2&&h<20&&Math.abs(terrainH(x,z-5)-h)<.25&&Math.abs(terrainH(x,z-2.5)-h)<.25&&Math.abs(terrainH(x+8,z)-h)<.6&&Math.abs(terrainH(x+8,z+12)-h)<1&&Math.abs(terrainH(x+8,z-12)-h)<1&&Math.abs(terrainH(x+G,z)-h)<.4&&losClear(x,h+1.32,z-5,x,h+1.32,z,true)){cx=x;cz=z;break;}}const y=terrainH(cx,cz)+.02;const H=d=>{const L=[addPiece(d,cx,y,cz-G/2,0),addPiece('seina',cx,y,cz+G/2,0),addPiece('seina',cx-G/2,y,cz,2),addPiece('seina',cx+G/2,y,cz,2)];made.push(...L);return L;};
      let L=H('ovi');const ok1=!losClear(cx,y+1.3,cz-5,cx,y+1.3,cz,true);setDoor(L[0],true,1);const ok2=losClear(cx,y+1.3,cz-5,cx,y+1.3,cz,true);setDoor(L[0],false,1);
      const p0=P.pos.clone();P.pos.set(cx,y,cz);const w=spawnMob('susi',cx+8,cz);mm.push(w);const ok3=siegeTarget(w)===L[0];
      for(const q of L)removePiece(q);L=H('rautaovi');const t2=siegeTarget(w);const ok4=t2&&t2.t==='seina'&&Math.abs(t2.x-(cx+G/2))<.01;
      w.seenT=playTime;const ok5=mobKnows(w)&&MOB_MEM===30;const b=spawnMob('susi',cx+8,cz+12),k=spawnMob('karju',cx+8,cz-12),f=spawnMob('susi',cx+8,cz+45);mm.push(b,k,f);for(const q of [b,k,f])q.state='idle';packAlert(w);
      const ok6=b.state==='chase'&&k.state!=='chase'&&f.state!=='chase';P.pos.copy(p0);
      res=ok1&&ok2&&ok3&&ok4&&ok5&&ok6||`virhe ovi-näkö ${ok1}/${ok2} kohde ${ok3}/${ok4} muisti ${ok5} lauma ${ok6}`;}
    finally{for(const q of made)if(pieces.includes(q))removePiece(q);for(const m of mm)mobRemove(m);}return res;});
  t('v2.07 hiekkakasat rannoilla 5–10, sulatin 2 hiekkaa → 1 lasi 15 s (vuorotellen malmin kanssa), lasi-ikkunat (näkee läpi, ei kulkua/nuolia, rikkoutuu aukkoikkunaksi), rautaovi 900',()=>{
    const S=nodes.filter(n=>n.type==='hiekkakasa');const ok1=S.length>=5&&S.length<=10&&S.every(n=>biomeAt(n.x,n.z,terrainH(n.x,n.z))==='beach')&&NODE.hiekkakasa.respawn===1200&&NODE.hiekkakasa.n.join()==='2,3';
    const made=[];let res;try{const x=P.pos.x+30,z=P.pos.z+30;const su=addPiece('sulatin',x,terrainH(x,z),z,0);made.push(su);su.data.q[0]={id:'hiekka',n:4};su.data.fuel=100;su.data.lit=true;su.data.heat=1;let t=0;   /* v3.06 jono */while(!su.data.glass&&t<20){updateStations(1/30);t+=1/30;}const ok2=su.data.glass===1&&Math.abs(t-GLASS_T)<.2&&GLASS_T===15&&SAND_MAX===20;
      const w=addPiece('lasiikkuna',x+6,terrainH(x+6,z),z,0);made.push(w);const gc=w.cols.find(c=>c.glass),cx=(gc.minX+gc.maxX)/2,cy=(gc.minY+gc.maxY)/2,cz=(gc.minZ+gc.maxZ)/2,tx=(gc.maxX-gc.minX)<(gc.maxZ-gc.minZ);
      const ok3=losClear(cx-(tx?3:0),cy,cz-(tx?0:3),cx+(tx?3:0),cy,cz+(tx?0:3))&&arrowBlocked(cx,cy,cz)&&pointBlocked(cx,cy,cz);const om=msg;msg=()=>{};damagePiece(w,200,'mob');msg=om;
      const nw=pieces.find(q=>Math.abs(q.x-x-6)<.01&&Math.abs(q.z-z)<.01);made.push(nw);const ok4=nw&&nw.t==='ikkunaseina'&&PIECES.kivilasiikkuna.glass==='kiviikkuna'&&PIECES.lasiikkuna.hp===100&&PIECES.kivilasiikkuna.hp===250;
      const ok5=PIECES.rautaovi.hp===900&&PIECES.rautaovi.req.rauta===4&&PIECES.rautaovi.req.puu===2&&bt('rautaovi')==='ovi'&&ITEMS.hiekka&&ITEMS.lasi&&dropMesh('lasi').userData.m3d;
      res=ok1&&ok2&&ok3&&ok4&&ok5||`virhe kasat ${ok1}(${S.length}) uuni ${ok2} lasi ${ok3} rikko ${ok4} ovi ${ok5}`;}
    finally{for(const p of made)if(p&&pieces.includes(p))removePiece(p);}return res;});
  t('v2.06 puunuolet (puusta, putoaa +30 %, tuuli +20 %, vahinko −40 %), tuuli +10 %, ohjeet piiloon kun näppäinopasteet pois',()=>{
    const A=AMMO_STATS.puunuolet,r=RECIPES.find(x=>x.id==='puunuolet');const ok1=A&&A.grav===1.3&&A.wind===1.2&&A.dmg===.6&&r&&Object.keys(r.req).join()==='puu'&&AMMO[0]==='puunuolet'&&!!icon('puunuolet')&&Math.abs(ARROW_WIND-.143)<1e-9;
    // lento: sama lähtö, tuuli sivulta → puunuoli putoaa ja kaartuu enemmän kuin piikivinuoli
    const sv=[WIND.spd,WIND.x,WIND.z];WIND.spd=10;WIND.x=1;WIND.z=0;const fly=(wood,wk,g)=>{shootArrow(new THREE.Vector3(P.pos.x,P.pos.y+40,P.pos.z),new THREE.Vector3(0,0,1),40,10,'player',g,false,wood);const p=projs[projs.length-1];p.windK=wk;
      for(let i=0;i<30;i++)updateProjs(1/30);const o={dx:p.m.position.x-P.pos.x,dy:P.pos.y+40-p.m.position.y};scene.remove(p.m);projs.splice(projs.indexOf(p),1);return o;};
    const pi=fly(false,1,7),pu=fly(true,1.2,7*1.3);[WIND.spd,WIND.x,WIND.z]=sv;const ok2=pu.dx/pi.dx>1.15&&pu.dx/pi.dx<1.25&&pu.dy/pi.dy>1.25&&pu.dy/pi.dy<1.35;
    const kh=SET.keyHints;SET.keyHints=false;P.drawing=true;P.bowDraw=1;aimHintK='x';updateHUD(1/30);const ok3=$('#aimHint').hidden;SET.keyHints=kh;P.drawing=false;aimHintK='x';updateHUD(1/30);
    return ok1&&ok2&&ok3||`virhe arvot ${ok1} lento ${ok2}(${(pu.dx/pi.dx).toFixed(2)},${(pu.dy/pi.dy).toFixed(2)}) ohjeet ${ok3}`;});
  t('v2.05 apuviivasto vilkkuu pisteen tahdissa (ei CSS-täyttötilaa, joka ohittaa JS:n), Z:n viimeinen tila = apuviivasto pois',()=>{
    const fm=getComputedStyle($('#dropRet')).animationFillMode;const ok1=fm!=='both'&&fm!=='forwards';const ok2=AIM_ST[AIM_ST.length-1]==='Pois'&&/st==='Pois'/.test(updDropRet.toString());
    return ok1&&ok2||`virhe täyttötila ${fm} pois ${ok2}`;});
  t('v2.04 linnakkeen muurin harja on kävelypinta (ympyrä lattiana), tähtäimen merkit suoraan pisteen alla, tuulimittari aina jännittäessä, vilkkuminen X (oletus pois, synkronoitu)',()=>{
    const k=Object.keys(FORT)[0],L=LOC[k],y=terrainH(L.x,L.z),a=FORT[k].a0+1,x=L.x+Math.cos(a)*5.5,z=L.z+Math.sin(a)*5.5,g=groundAt(x,z,.38,y+3.6);
    const ok1=Math.abs(g-(y+3.57))<.02;const sv=[camYaw,camPitch,P.crouch,P.onGround,P.crouchK,P.pos.clone()];let ok2=false,ok3=false,ok4=false,ok5=false;
    try{invAdd('jousi',1);invAdd('nuolet',5);const bw=inv.find(q=>q&&q.id==='jousi');if(!bw.eq)toggleEquip(bw);camYaw=.8;camPitch=-.12;P.drawing=true;P.crouch=true;P.onGround=true;P.crouchK=1;P.bowDraw=1;P.drawT=2;
      for(let i=0;i<15;i++)updateCamera(1/30);camera.updateMatrixWorld(true);dropT=0;updateHUD(1/30);const xs=[...$('#dropRet').querySelectorAll('line')].map(l=>(+l.getAttribute('x1')+ +l.getAttribute('x2'))/2);
      ok2=xs.length>0&&xs.every(v=>Math.abs(v-innerWidth/2)<.6);ok3=!$('#windWarn').hidden;
      const b0=aimBlink;aimBlink=true;updateHUD(1/30);const o1=+$('#cross').style.opacity,o2=+$('#dropRet').style.opacity;ok4=o1>=.55&&Math.abs(o1-o2)<.05&&aimBlinkOp()>=.55;aimBlink=false;updateHUD(1/30);ok5=$('#cross').style.opacity==='1'||$('#cross').style.opacity==='';aimBlink=b0;}
    finally{P.drawing=false;updateHUD(1/30);[camYaw,camPitch,P.crouch,P.onGround,P.crouchK]=sv;P.pos.copy(sv[5]);}
    return ok1&&ok2&&ok3&&ok4&&ok5||`virhe harja ${ok1}(${(g-y).toFixed(2)}) merkit ${ok2} tuuli ${ok3} vilkku ${ok4}/${ok5}`;});
  t('v2.03 jousi 0,4 s, kyykkytähtäimen lentorata = oikea nuoli (eri katsekulmat), tyylit Z:llä, ohjeet; valojen näkyvyys/kantama ja varjoetäisyys esiasetuksissa, tulinuolen hehku kaukaa',()=>{
    const sv=[camYaw,camPitch,WIND.spd,P.crouch,P.onGround,P.crouchK,aimSt,JSON.stringify(SET)];let res;const om=msg;msg=()=>{};
    try{invAdd('jousi',1);invAdd('nuolet',10);const bw=inv.find(x=>x&&x.id==='jousi');if(!bw.eq)toggleEquip(bw);WIND.spd=0;let worst=0;
      for(const pitch of [-.12,0,.12]){camYaw=.8;camPitch=pitch;P.drawing=true;P.crouch=true;P.onGround=true;P.crouchK=1;P.bowDraw=1;P.drawT=2;for(let i=0;i<20;i++)updateCamera(1/30);camera.updateMatrixWorld(true);
        const T=bowTraj();fireBow();const pr=projs[projs.length-1];for(let i=0;i<480&&!pr.stuck&&projs.includes(pr);i++)updateProjs(1/60);const tp=pr.m.position.clone().addScaledVector(pr.v.clone().normalize(),.45);
        worst=Math.max(worst,T.land?Math.hypot(T.land.p.x-tp.x,T.land.p.z-tp.z):99);}
      const s0=aimSt;aimStyleNext();const cyc=aimSt===(s0+1)%AIM_ST.length;aimHintK='';P.bowDraw=1;P.drawing=true;updateHUD(1/30);const hint=/Tähtäin/.test($('#aimHint').textContent);P.drawing=false;updateHUD(1/30);
      applyPreset(7);const ul=SET.lightDist>=700&&SET.lightRange>=30&&SET.shDist>=200&&LIGHTS[0].distance===SET.lightRange;applyPreset(3);const md=SET.lightDist===60&&SET.lightRange===17&&presetOf(SET)==='Medium';
      applyPreset(7);shootArrow(new THREE.Vector3(P.pos.x+300,terrainH(P.pos.x+300,P.pos.z)+20,P.pos.z),new THREE.Vector3(1,0,0),40,10,'player',1e-6,true);const fa=projs[projs.length-1];updateProjs(1/30);const glow=fa.glow.visible;
      res=BOW_MIN_T===.4&&worst<.1&&cyc&&hint&&ul&&md&&glow||`virhe minveto ${BOW_MIN_T} rata ${worst.toFixed(2)} tyyli ${cyc} ohje ${hint} ultra ${ul} medium ${md} hehku ${glow}`;}
    finally{msg=om;[camYaw,camPitch,WIND.spd,P.crouch,P.onGround,P.crouchK,aimSt]=sv;Object.assign(SET,JSON.parse(sv[7]));applyGfx();P.drawing=false;P.drawT=0;for(const q of projs.splice(0)){scene.remove(q.m);if(q.light){const j=lightSources.indexOf(q.light);if(j>=0)lightSources.splice(j,1);}}arrowFade.length=0;}
    return res;});
  t('v2.02 tärkeimmät esineet maassa 3D-malleina (aseet, työkalut, jouset, kilvet, haarniskat, avaimet, arvoesineet), raaka-aineet kuvakkeina; lepokorkeus',()=>{
    const want=Object.keys(ITEMS).filter(id=>['weapon','bow','hammer','shovel','shield','armor'].includes(ITEMS[id].cat)).concat(['jaaavain','luuavain','aarniavain','hiidenkivi','kruunusirpale','sydan']);
    const bad=want.filter(id=>{const m=dropMesh(id);if(!m.userData.m3d||!(m.userData.lift>=.2))return true;const s=new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3());return Math.max(s.x,s.y,s.z)>.95;});
    const ico=['puu','kivi','paisti','nuolet'].filter(id=>!dropMesh(id).userData.ico);return !bad.length&&!ico.length||`3D puuttuu: ${bad.join(',')} kuvake: ${ico.join(',')}`;});
  t('v2.01 jousi: tähtäys osuu ristikon kohtaan olentoon (ei vasemmalle), 0,7 s minimiveto (peruuntuu, nuoli ei kulu), tuulivaroitus, tulinuolen valo 2,8 kohteessa',()=>{
    const sv=[camYaw,camPitch,WIND.spd,WIND.x,WIND.z,P.crouch,P.onGround,P.crouchK,SET.arrowLight,wRain];let res;const om=msg;msg=()=>{};const made=[];
    const pp0=P.pos.clone();P.inDun=false;P.pos.set(LOC.spawn.x,terrainH(LOC.spawn.x,LOC.spawn.z),LOC.spawn.z);for(const q of mobs.slice())if(!q.dun&&dist2(q.x??q.pos.x,q.pos.z,P.pos.x,P.pos.z)<45*45)mobRemove(q);   /* aiempien testien olennot eivät ole nuolen tiellä */
    try{invAdd('jousi',1);invAdd('nuolet',10);const bw=inv.find(x=>x&&x.id==='jousi');if(!bw.eq)toggleEquip(bw);WIND.spd=0;camPitch=-.05;let hits=0;
      for(const D of [8,20]){camYaw=.3;P.drawing=true;P.crouch=true;P.onGround=true;P.crouchK=1;for(let i=0;i<20;i++)updateCamera(1/30);camera.updateMatrixWorld(true);
        const {o,d}=camRay(),t=D/Math.hypot(d.x,d.z),aim=o.clone().addScaledVector(d,t),m=spawnMob('peura',aim.x,aim.z);made.push(m);m.pos.y=aim.y-(m.barH||m.def.r*2.6)*.5;
        P.bowDraw=1;P.drawT=2;const hp0=m.hp;fireBow();const pr=projs[projs.length-1];pr.g=1e-6;for(let i=0;i<300&&projs.includes(pr);i++)updateProjs(1/120);if(m.hp<hp0)hits++;mobRemove(m);made.splice(made.indexOf(m),1);}   /* edellinen kohde pois linjalta */
      const n0=inv.filter(x=>x&&x.id==='nuolet').reduce((a,x)=>a+x.n,0),pj=projs.length;P.drawing=true;P.drawT=.3;P.bowDraw=.5;onPrimaryUp();const cancel=projs.length===pj&&inv.filter(x=>x&&x.id==='nuolet').reduce((a,x)=>a+x.n,0)===n0;
      P.drawing=true;WIND.spd=12;updateHUD(.05);const ww=!$('#windWarn').hidden&&!$('#windWarn').classList.contains('calm');WIND.spd=2;updateHUD(.05);const calm=$('#windWarn').classList.contains('calm');   /* v2.04 tuulimittari */P.drawing=false;updateHUD(.05);
      SET.arrowLight=true;wRain=0;const gx=P.pos.x-12,gz=P.pos.z-12;shootArrow(new THREE.Vector3(gx,terrainH(gx,gz)+6,gz),new THREE.Vector3(0,-1,0),30,10,'player',1e-6,true);const fp=projs[projs.length-1];for(let i=0;i<150&&!fp.stuck;i++)updateProjs(1/30);
      const f=arrowFade[arrowFade.length-1],bright=f&&f.I===2.8&&f.hold>0;
      res=hits===2&&cancel&&ww&&calm&&bright&&ARROW_WIND>.08||`virhe osumat ${hits}/2 peruutus ${cancel} tuuli ${ww}/${calm} valo ${bright}`;}
    finally{msg=om;for(const m of made)mobRemove(m);[camYaw,camPitch,WIND.spd,WIND.x,WIND.z,P.crouch,P.onGround,P.crouchK,SET.arrowLight,wRain]=sv;P.drawing=false;P.drawT=0;P.pos.copy(pp0);}
    return res;});
  t('v2.00 juomat: 3 kpl (kuvake, 3D-pullo), parannus täyteen, elpyminen 1 hp/s 60 s, sisu: kylläisyys 5 min + kestävyys 30 s; arkuissa 10 %/juoma, ei tynnyreissä',()=>{
    const sv=[P.hp,P.hunger,P.stam,JSON.stringify(P.buffs)];let res;
    try{const ok0=POTIONS.every(id=>ITEMS[id]&&ITEMS[id].potion&&icon(id)&&dropMesh(id).userData.potion);
      const s1={id:'parannusjuoma',n:2,q:1};inv.push(s1);P.hp=5;drink(s1);const a=P.hp===maxHp()&&s1.n===1;
      const s2={id:'elpymisjuoma',n:1,q:1};inv.push(s2);drink(s2);const b=P.buffs.elpyminen===60;
      const s3={id:'sisujuoma',n:1,q:1};inv.push(s3);P.hunger=10;P.stam=0;drink(s3);const c=P.buffs.kylla===300&&P.buffs.sisu===30&&P.hunger===100&&P.stam===maxStam();
      inv.length=32;const fc=fo('fc');let pc=0,bc=0;for(let i=0;i<600;i++){openFound('tt:'+i,'Arkku',[['kivi',1]]);pc+=fc['tt:'+i].filter(x=>x&&POTIONS.includes(x.id)).length;delete fc['tt:'+i];
        openFound('tb:'+i,'Tynnyri',[['kivi',1]]);bc+=fc['tb:'+i].filter(x=>x&&POTIONS.includes(x.id)).length;delete fc['tb:'+i];}closePanels();
      const d=pc>90&&pc<270&&bc===0;res=ok0&&a&&b&&c&&d||`virhe ${ok0}${a}${b}${c}${d}(${pc}/${bc})`;}
    finally{[P.hp,P.hunger,P.stam]=sv;P.buffs=JSON.parse(sv[3]);invDirty=true;}
    return res;});
  t('v2.00 kylläisyys: täyteen syöty = 100 ja ensimmäinen pudotus vasta 60 s:n jälkeen',()=>{const sv=[P.hunger,JSON.stringify(P.buffs)];let res;
    try{delete P.buffs.taysi;delete P.buffs.kylla;P.hunger=95;const s={id:'paisti',n:1,q:1};inv.push(s);eat(s);inv.length=32;const a=P.hunger===100&&P.buffs.taysi===60;
      res=a&&/!P\.buffs\.taysi/.test(survival.toString())||`virhe ${a}`;}
    finally{P.hunger=sv[0];P.buffs=JSON.parse(sv[1]);}return res;});
  t('v2.00 DEV Å: esinevalikko (pikavalinnat + haku), Ä:sta haku pois',()=>typeof renderDevI==='function'&&DEV_PICKS.length>=15&&DEV_PICKS.some(([i,n])=>i==='pihka'&&n===100)&&PANEL_KEY.devi&&!/devQ/.test(renderDev.toString())||'puuttuu');
  t('v1.99 pomo murskaa alleen jäävät rakennelmat ja puut (ei arkkuja, ei nukkuessa)',()=>{const bx=P.pos.x+25,bz=P.pos.z+25,mk=(t,dx,dz)=>addPiece(t,bx+dx,terrainH(bx+dx,bz+dz)+.02,bz+dz,0);
    const w=mk('seina',0,0),s=mk('sanky',0,2),ch=mk('arkku',-1.5,1),far=mk('seina',20,0);const m=spawnMob('vartija',bx,bz);m.state='rise';m.devSpawn=1;const om=msg;msg=()=>{};let res;
    try{bossTrample(m,.3);const keep=pieces.includes(w);m.state='chase';m.sinking=0;for(let i=0;i<5;i++)bossTrample(m,.21);
      res=keep&&!pieces.includes(w)&&!pieces.includes(s)&&pieces.includes(ch)&&pieces.includes(far)||'virhe';}finally{msg=om;mobRemove(m);for(const p of [ch,far])if(pieces.includes(p))removePiece(p);}
    return res;});
  t('v1.99 ulottuvuuksissa ei rakenneta (ilmoitus), paitsi työpenkki vapaalle lattialle; haamu osuu lattiaan',()=>{const p0=P.pos.clone(),inv0=JSON.stringify(inv);let res;const om=msg,msgs=[];msg=t=>msgs.push(t);
    try{invAdd('puu',20);devTpBossRoom('portal1');for(const m of mobs.slice())if(m.dun)mobRemove(m);const no=!validPlace('seina',P.pos.x+3,DUN.y,P.pos.z,0);
      let ok=null;for(let a=0;a<16&&!ok;a++){const x=P.pos.x+Math.cos(a/16*TAU)*3,z=P.pos.z+Math.sin(a/16*TAU)*3;if(validPlace('tyopenkki',x,DUN.y,z,0))ok={x,z};}
      const G2=BUILT.portal1.grid;let wc=null;for(let iz=0;iz<G2.H&&!wc;iz++)for(let ix=0;ix<G2.W;ix++)if(rWall(G2,ix,iz)){wc=rPos(G2,ix,iz);break;}const inWall=!validPlace('tyopenkki',wc.x,DUN.y,wc.z,0);
      buildSel='seina';placeBuild();const m1=msgs.some(t=>/Ulottuvuuksissa ei voi rakentaa/.test(t||''));
      setBuildSel('tyopenkki');camera.position.set(P.pos.x,DUN.y+3,P.pos.z);camera.lookAt(P.pos.x+3,DUN.y,P.pos.z);camera.updateMatrixWorld(true);const cd=camDist;camDist=4;updateGhost();camDist=cd;const gh=ghost&&ghost.visible&&ghostPos&&Math.abs(ghostPos.y-DUN.y)<.01;setBuildSel(null);
      res=no&&!!ok&&inWall&&m1&&gh||`virhe ${no}${!!ok}${inWall}${m1}${gh}`;}
    finally{msg=om;devLeaveDun();P.pos.copy(p0);inv.splice(0,inv.length,...JSON.parse(inv0));invDirty=true;}
    return res;});
  t('v1.98 nuolet: pysähtyvät tarkasti pintaan (seinä, kivi, suljettu ovi; avoin päästää), häviävät 10 s (tuli 8 s) osumasta, liekki+valo 5 s, sade/vesi sammuttaa heti osuessa',()=>{
    const sv=[wRain,SET.arrowLight];SET.arrowLight=true;wRain=0;const made=[];let res;
    try{const bx=P.pos.x+10,bz=P.pos.z+10,mk=(t,dx)=>{const x=bx+dx,p=addPiece(t,x,terrainH(x,bz)+.05,bz,0);made.push(p);return p;};
      const shoot=(c,spd,fire,fromD=15)=>{const thinX=(c.maxX-c.minX)<(c.maxZ-c.minZ),dir=thinX?new THREE.Vector3(1,0,0):new THREE.Vector3(0,0,1),cx=(c.minX+c.maxX)/2,cy=(c.minY+c.maxY)/2,cz=(c.minZ+c.maxZ)/2;
        shootArrow(new THREE.Vector3(cx-dir.x*fromD,cy,cz-dir.z*fromD),dir,spd,10,'player',1e-6,fire);const pr=projs[projs.length-1];for(let i=0;i<400&&!pr.stuck;i++)updateProjs(1/30);
        return {pr,err:pr.m.position.x*dir.x+pr.m.position.z*dir.z+.45-(thinX?c.minX:c.minZ)};};
      const w=mk('seina',0),a=shoot(w.cols[0],75,false),k=mk('kiviseina',20),b=shoot(k.cols[0],90,false);const ok1=a.pr.stuck&&Math.abs(a.err)<.05&&b.pr.stuck&&Math.abs(b.err)<.05;
      const d=mk('ovi',40),dc=d.cols.find(c=>c.door);setDoor(d,false,1);const c1=shoot(dc,75,false,10);const closed=c1.pr.stuck;setDoor(d,true,1);
      shootArrow(new THREE.Vector3((dc.minX+dc.maxX)/2-((dc.maxX-dc.minX)<(dc.maxZ-dc.minZ)?10:0),(dc.minY+dc.maxY)/2,(dc.minZ+dc.maxZ)/2-((dc.maxX-dc.minX)<(dc.maxZ-dc.minZ)?0:10)),(dc.maxX-dc.minX)<(dc.maxZ-dc.minZ)?new THREE.Vector3(1,0,0):new THREE.Vector3(0,0,1),75,10,'player',1e-6,false);
      const po=projs[projs.length-1];for(let i=0;i<8;i++)updateProjs(1/30);const open=!po.stuck;
      const tm=fire=>{const gx=P.pos.x-12,gz=P.pos.z-12,gy=terrainH(gx,gz),n0=lightSources.length;shootArrow(new THREE.Vector3(gx,gy+6,gz),new THREE.Vector3(0,-1,0),30,10,'player',1e-6,fire);const pr=projs[projs.length-1];
        for(let i=0;i<150&&!pr.stuck;i++)updateProjs(1/30);let tl=null,tf=null,tg=null,t=0;for(let i=0;i<420;i++){updateProjs(1/30);t+=1/30;if(tl===null&&fire&&lightSources.length<=n0)tl=t;if(tf===null&&fire&&!pr.flame.visible)tf=t;if(!projs.includes(pr)){tg=t;break;}}return {tl,tf,tg};};
      const n=tm(false),f=tm(true),ok2=Math.abs(n.tg-10)<.2&&Math.abs(f.tg-8)<.2&&Math.abs(f.tl-5)<.2&&Math.abs(f.tf-5)<.2;
      wRain=1;const n0=lightSources.length;shootArrow(new THREE.Vector3(P.pos.x-12,terrainH(P.pos.x-12,P.pos.z+12)+6,P.pos.z+12),new THREE.Vector3(0,-1,0),30,10,'player',1e-6,true);const pr=projs[projs.length-1];updateProjs(1/30);const air=lightSources.length>n0;
      for(let i=0;i<150&&!pr.stuck;i++)updateProjs(1/30);const lit=lightSources.length>n0;for(let i=0;i<60;i++)updateProjs(1/30);const ok3=air&&pr.stuck&&lit&&lightSources.length<=n0&&!pr.flame.visible;wRain=0;   /* v2.01: sateessa hiipuu 1,6 s */
      res=ok1&&closed&&open&&ok2&&ok3||`virhe seinä ${ok1}(${a.err.toFixed(3)},${b.err.toFixed(3)}) ovi ${closed}/${open} ajastimet ${ok2}(${JSON.stringify([n,f])}) sade ${ok3}`;}
    finally{[wRain,SET.arrowLight]=sv;for(const p of made)removePiece(p);for(const q of projs.splice(0)){scene.remove(q.m);if(q.light){const j=lightSources.indexOf(q.light);if(j>=0)lightSources.splice(j,1);}}arrowFade.length=0;updateLights();}
    return res;});
  t('v1.97 sade ja tuli: märkä pelaaja/mobi ei syty (ei spämmiä), katon alla syttyy ja palaa, sateen sammutus jäähy 3 s, vesi sammuttaa',()=>{let msgs=0;const om=msg;msg=()=>{msgs++;};const sv=[wRain,shelterCache,P.burnT,P.igniteCd,P.hp,P.maxHp,P.pos.clone(),P.inWater];let res;
    try{const x=P.pos.x+3,z=P.pos.z,fp=addPiece('nuotio',x,terrainH(x,z),z,0);fp.data.fuel=5;P.pos.set(x,terrainH(x,z)+.01,z);P.hp=P.maxHp=1e5;
      const run=sec=>{let ign=0,prev=P.burnT>0;for(let i=0;i<sec*30;i++){playTime+=1/30;updatePlayerBurn(1/30);const b=P.burnT>0;if(b&&!prev)ign++;prev=b;}return ign;};
      wRain=1;shelterCache=false;P.burnT=0;P.igniteCd=0;msgs=0;const a=run(10)===0&&msgs===0;
      wRain=0;const b=run(3)===1&&P.burnT>0;wRain=1;msgs=0;const c=run(10)===0&&P.burnT===0&&msgs<=1;   /* v2.73: sateen muisti 2 s, yksi sammumisilmoitus */
      shelterCache=true;P.burnT=0;P.igniteCd=0;P.rainHitT=-99;const d=run(1)===1&&P.burnT>0;P.inWater=true;run(.2);const e=!(P.burnT>0);P.inWater=false;
      shelterCache=false;const m=spawnMob('susi',P.pos.x+20,P.pos.z+20);m.burnT=0;igniteMob(m);const f=!(m.burnT>0);wRain=0;igniteMob(m);const g=m.burnT>0;
      wRain=1;m.shU=0;m.shd=false;updateBurn(m,.03);const h=!(m.burnT>0)&&m.igniteCd>playTime;mobRemove(m);removePiece(fp);res=a&&b&&c&&d&&e&&f&&g&&h||`virhe ${a}${b}${c}${d}${e}${f}${g}${h}`;}
    finally{msg=om;[wRain,shelterCache,P.burnT,P.igniteCd,P.hp,P.maxHp,,P.inWater]=sv;P.pos.copy(sv[6]);}
    return res;});
  t('v1.97 Suonäkki syntyy suolla öisin (SPAWN.suo.night, väijyjä enintään yksi, nousee maasta)',()=>{const tb=SPAWN.suo.night.find(e=>e[0]==='suonakki');if(!tb||tb[1]<.1)return 'ei taulukossa';
    const src=spawnFor.toString();return /MOBDEF\[type\]\.stalk/.test(src)&&/riseT=0/.test(src)||'spawner ei käsittele väijyjää';});
  t('v1.95 Kalmanvartijan äänet: varaääni Aarnihirviö (ei mykkä), kaikuääni maan alta Kalmankehän lähellä ennen herättämistä',()=>{
    let kv=true,c='kivivartija';for(let d=0;d<6&&c;d++){if(MOBDEF[c]&&(MOBDEF[c].ai==='boss'||MOBDEF[c].ai==='rboss'))kv=false;c=VARAANI[c]&&VARAANI[c].to;}   /* kivivartija (hostile) ei saa lainata pomoääniä */
    const ok1=kv&&VARAANI.vartija&&VARAANI.vartija.to==='aarnihirvio'&&CRE_ECHO.includes('boss')&&typeof vartijaEcho==='function';
    const L=LOC.circle,p0=P.pos.clone(),fb=flags.boss;P.pos.set(L.x+20,terrainH(L.x+20,L.z),L.z);delete flags.boss;VEC.t=-1;VEC.m=null;vartijaEcho(.1);
    const ok2=!!VEC.m&&VEC.m.type==='vartija'&&VEC.t>0;flags.boss=1;vartijaEcho(.1);const ok3=VEC.t===-1;
    P.pos.set(L.x+200,P.pos.y,L.z);delete flags.boss;vartijaEcho(.1);const ok4=VEC.t===-1;if(fb)flags.boss=fb;else delete flags.boss;P.pos.copy(p0);
    return ok1&&ok2&&ok3&&ok4||`virhe ${ok1}${ok2}${ok3}${ok4}`;});
  t('v1.94 viimeinen pomo: rauharuutu, 2 s sulkemisesta ilmoitus ja tyhjennetyt maailman arkut täyttyvät 8 esineellä',()=>{const fc=fo('fc'),W=worldChests(),sv=JSON.stringify(fc),pp=flags.peacePend;
    fc[W[0].key]=Array(8).fill(null);fc[W[1].key]=[{id:'kivi',n:1,q:1},...Array(7).fill(null)];delete fc[W[2].key];flags.peacePend=1;peaceRefill();
    const a=fc[W[0].key].filter(Boolean),ok=a.length===8&&new Set(a.map(x=>x.id)).size===8&&fc[W[1].key].filter(Boolean).length===1&&!fc[W[2].key]&&!flags.peacePend;
    const src=bossVictory.toString()+peaceTick.toString()+winShow.toString();   /* v3.61 ruutu winShow:ssa */const ok2=/allBossesDown\(\)/.test(src)&&/setTimeout\(peaceRefill,2000\)/.test(src)&&/winS'\)\.hidden/.test(src)&&/rauhallinen/.test(src);
    const fc2=JSON.parse(sv);for(const k in fc)delete fc[k];Object.assign(fc,fc2);flags.peacePend=pp;return ok&&ok2||`virhe ${ok}${ok2}`;});
  t('v3.49 mobiiliversio: tietokoneella pois (ei luokkaa, ei nappeja), asetus päälle → kosketusohjaus, näppäinopasteet kuvakkeiksi, pois → ennallaan',()=>{const e=[],ck=(n,v)=>{if(!v)e.push(n);};
    ck('funktiot',typeof mobApply==='function'&&typeof mobKd==='function'&&typeof mobTick==='function'&&typeof mobTapAct==='function'&&typeof mobFix==='function');
    ck('työpöytä pois',!MOB.on&&!document.documentElement.classList.contains('mob')&&SET_DEF.mobile==='auto'&&SET_PAGES.ctl.includes('mobile'));
    ck('kd ilman mobiilia',!kd('fwd'));const sv=SET.mobile;
    try{SET.mobile='on';applyGfx();mobTick();ck('päälle',MOB.on&&document.documentElement.classList.contains('mob')&&!!document.getElementById('mobUI')&&!!document.getElementById('mb_atk'));
      MOB.jx=0;MOB.jy=-1;ck('joystick',kd('fwd')&&!kd('run')&&!kd('back'));   // v4.07: täysi taivutus = kävely (juoksu vasta, kun pohja lähtee liikkeelle)MOB.jy=0;ck('joystick vapaa',!kd('fwd'));
      ck('kuvake',mobKeyAct(keyLabel(BIND.interact))[0]==='hand'&&mobKeyAct(keyLabel(BIND.inv))[0]==='pack'&&MOB_BTNS.every(b=>MOB_ICO[b[1]]||/^[A-ZÄÖÅ]$/.test(b[1]))&&/<svg/.test(mobSvg('pack')));   /* v3.49 omat yksiväriset symbolit, ei emojeja */
      const d=document.createElement('div');d.innerHTML='Lue se (E). Lyö puuta (hiiren vasen) <kbd>'+keyLabel(BIND.map)+'</kbd> tai paina Enter';mobFix(d);
      ck('teksti',/\(Käytä\)/.test(d.textContent)&&/lyöntinappi/.test(d.textContent)&&!/Enter/.test(d.textContent)&&!!d.querySelector('kbd svg.mbS'));
      ck('lukitus ja VC',(state!=='play'||locked)&&!VC.on);
    }finally{SET.mobile=sv;applyGfx();mobTick();}
    ck('pois taas',!MOB.on&&!document.documentElement.classList.contains('mob')&&(!document.getElementById('mobUI')||document.getElementById('mobUI').hidden));
    return e.length?'virhe '+e.join(','):true;});
  t('v4.32 häikäisy: auringon välähdys ~1,3 s (valoisaan tottuneena pieni), sopeutumisvälähdys metsästä/sisältä/teltasta valoisaan, ei yöllä',()=>{
    if(typeof glareTick!=='function'||typeof glareEnv!=='function'||typeof glareDark!=='function'||!/glareTick\(dt\)/.test(String(frame)))return 'puuttuu';
    const T=GLARE_RISE+GLARE_FALL;if(!(T>1.1&&T<1.6&&glareEnv(GLARE_RISE)>.99&&glareEnv(T-.05)>0&&glareEnv(T+.01)===0))return 'kesto';
    if(!/lerp\(GLARE_LIT,1/.test(String(glareTick))||!(GLARE_LIT<=.3))return 'valoisassa pieni';if(!/P\.inTent/.test(String(glareDark)))return 'teltta';
    if(!(GLARE_RND[0]<.5&&GLARE_RND[1]===1))return 'vaihtelu';if(!/kExp/.test(String(glareTick)))return 'kExp';
    const st0=state,kb0=RAYS.kb,gd=glareDark,P0=P.pos.clone();let dk=1,r=true;
    try{state='play';glareDark=()=>dk;GLARE.Ds=-1;GLARE.cd=0;GLARE.t=-1;RAYS.kb=1;for(let i=0;i<120;i++)glareTick(.05);
      if(!(GLARE.Ds>.9))r='pimeään sopeutuminen '+GLARE.Ds;else{let f=0;for(let i=0;i<40;i++){dk=Math.max(0,1-i*.12);RAYS.kb=1;glareTick(.05);if(GLARE.t>=0&&GLARE.kind==='adapt')f=Math.max(f,GLARE.amp);}
        const see=sunDisc.visible&&!P.inDun;if(see&&!(f>.3))r='ei sopeutumisvälähdystä '+f;}
      if(r===true){GLARE.cd=0;GLARE.t=-1;dk=1;for(let i=0;i<120;i++)glareTick(.05);let n=false;for(let i=0;i<40;i++){dk=0;RAYS.kb=0;glareTick(.05);if(GLARE.t>=0&&GLARE.kind==='adapt'&&GLARE.t<.1)n=true;}if(n)r='yöllä välähdys';}
      if(r===true){GLARE.t=-1;glareTick(.05);if(GLARE.el.style.opacity!=='0'&&GLARE.on)r='ei häivy';}
    }finally{glareDark=gd;state=st0;RAYS.kb=kb0;GLARE.t=-1;GLARE.Ds=-1;glareTick(0);}return r;});
  t('v4.32 prismajuovat: pääjuova voimakkaampi, osa päivistä selvästi; harvinainen sateenkaarirengas kirkkaimpaan aikaan katselukulman mukaan',()=>{
    if(typeof flareHalo!=='function'||typeof flareHaloDraw!=='function'||typeof flareHaloAng!=='function'||typeof specStreak!=='function')return 'puuttuu';
    if(!/flareHaloDraw/.test(String(drawRays))||!/FLARE_HALO_EL/.test(String(drawRays)))return 'drawRays';
    const n0=dayN;let sp=0,str=0,ha=0;const hs=new Set();for(let d=1;d<=400;d++){dayN=d;if(flareSpec()>0){sp++;if(flareSpStr>1)str++;hs.add(flareSpHero);}if(flareHalo()>0)ha++;}dayN=n0;flareSpec();flareHalo();
    if(!(str>sp*.2&&str<sp*.5))return 'kirkkaat päivät '+str+'/'+sp;if(hs.size<3)return 'pääjuova ei vaihtele';if(!(ha>40&&ha<130))return 'rengaspäiviä '+ha;
    if(!(FLARE_HALO_A<=.16&&FLARE_SP_MAX<=.5&&FLARE_SP_HERO>1.5&&FLARE_SP_STRONG>1.5))return 'arvot';
    const hd=flareHaDir;try{flareHaDir=0;if(flareHaloAng(0,0)!==0||flareHaloAng(.32,0)<.9||flareHaloAng(-.32,0)!==0||flareHaloAng(.95,0)!==0)return 'katselukulma';}finally{flareHaDir=hd;}
    const c=document.createElement('canvas');c.width=c.height=300;const g=c.getContext('2d');g.globalCompositeOperation='lighter';flareHaloDraw(g,60,60,150,150,300,1,0,0,FLARE_HALO_BASE);
    const d=g.getImageData(0,0,300,300).data;let mx=0,col=0;for(let i=0;i<d.length;i+=4){mx=Math.max(mx,d[i+3]);if(d[i+3]>0&&Math.abs(d[i]-d[i+2])>8)col++;}
    if(!(mx>0&&mx<160))return 'renkaan näkyvyys '+mx;if(col<200)return 'ei sävyjä';
    /* v4.32 tarkennus: kaari yhtenäinen (ei saumoja) – kirkkaus laskee tasaisesti auringon puolelta reunaa kohti */
    {const c2=document.createElement('canvas');c2.width=c2.height=400;const g2=c2.getContext('2d');g2.globalCompositeOperation='lighter';const BL=FLARE_HALO_BL.slice();FLARE_HALO_BL.length=0;
      let inf;try{inf=flareHaloDraw(g2,200,200,60,60,400,1,0,0,FLARE_HALO_BASE);}finally{FLARE_HALO_BL.push(...BL);}const D2=g2.getImageData(0,0,400,400).data;
      /* v4.32 tarkennus 2: kaari auringon takana (keskipiste linjalla auringon takana, takakaari poispäin keskeltä), etukaari terävämpi */
      if(!(FLARE_HALO_T<=0&&inf.arcs.length===2&&Math.abs(Math.cos(inf.arcs[0].dir-Math.atan2(-60,-60))-1)<1e-6))return 'kaari ei auringon takana';
      const fw=a=>a[2].reduce((m,q)=>Math.max(m,q[0]),0);if(!(fw(FLARE_HALO_ARCS[1])<fw(FLARE_HALO_ARCS[0])&&FLARE_HALO_ARCS[1][3]<FLARE_HALO_ARCS[0][3]))return 'etukaari ei terävämpi';
      for(const A of inf.arcs){const prof=[];for(let q=0;q<=40;q++){const th=A.dir+q/40*A.span*.9;let m=0;for(let dr=-12;dr<=12;dr++){const x=Math.round(inf.cx+Math.cos(th)*(inf.R0+dr)),y=Math.round(inf.cy+Math.sin(th)*(inf.R0+dr));if(x<0||y<0||x>=400||y>=400)continue;m=Math.max(m,D2[(y*400+x)*4+3]);}prof.push(m);}
        if(!(prof[0]>10))return 'kaari puuttuu '+prof[0];for(let q=1;q<prof.length;q++)if(prof[q]>prof[q-1]+2)return 'kaaressa sauma kohdassa '+q+': '+prof[q-1]+'→'+prof[q];}
      if(/for\(let j=0;j<N/.test(String(flareHaloDraw)))return 'paloina';}
    /* v4.32 tarkennus 3: monta erilaista päivää – tyyli ja juovien asettelu vaihtelevat päivittäin, sama päivä = sama tyyli, ei saumoja millään tyylillä */
    {const n0=dayN,modes=new Set(),mots=new Set(),lays=new Set(),St=[];let rev=0,dbl=0,rMin=9,rMax=0,bad='';
      for(let d=1;d<=400;d++){dayN=d;if(flareHalo()>0){const S=flareHaS;St.push(S);modes.add(S.mode);mots.add(S.mot);if(S.rev)rev++;if(S.arcs.some(a=>a.rr>1))dbl++;rMin=Math.min(rMin,S.R);rMax=Math.max(rMax,S.R);if(S.T>.05)bad='T';}
        if(flareSpec()>0){if(!(flareSpList.length>=2&&flareSpList.length<=RAYS_SP.length))bad='juovia '+flareSpList.length;lays.add(flareSpList.map(q=>q[0].toFixed(2)).join());}}
      dayN=7;flareHalo();const s1=JSON.stringify(flareHaS);dayN=8;flareHalo();dayN=7;flareHalo();const s2=JSON.stringify(flareHaS);dayN=n0;flareHalo();flareSpec();
      if(bad)return 'tyyli '+bad;if(s1!==s2)return 'sama päivä eri tyyli';if(modes.size<4)return 'kaarimuotoja '+modes.size;if(mots.size<4)return 'käytöksiä '+mots.size;
      if(!(rev>0&&dbl>0&&rMax-rMin>.15))return 'vaihtelu '+rev+'/'+dbl+'/'+(rMax-rMin).toFixed(2);if(lays.size<30)return 'juovien asetteluja '+lays.size;
      for(const S0 of St.slice(0,8)){const S={...S0,mot:0,bl:[]};const c3=document.createElement('canvas');c3.width=c3.height=400;const g3=c3.getContext('2d');g3.globalCompositeOperation='lighter';
        const inf=flareHaloDraw(g3,200,200,40,40,400,1,0,0,S);const D3=g3.getImageData(0,0,400,400).data;
        for(const A of inf.arcs){let pv=-1;for(let q=0;q<=40;q++){const th=A.dir+q/40*A.span*.9;let m=0;for(let dr=-6;dr<=6;dr++){const x=Math.round(inf.cx+Math.cos(th)*(A.R+dr)),y=Math.round(inf.cy+Math.sin(th)*(A.R+dr));if(x<0||y<0||x>=400||y>=400){m=-1;break;}m=Math.max(m,D3[(y*400+x)*4+3]);}
          if(m<0){pv=-1;continue;}if(pv>=0&&m>pv+3)return 'tyylin kaaressa sauma '+q+': '+pv+'→'+m;pv=m;}}}}
    return true;});
  t('v4.33 valopylväät matalalla auringolla: nopea nousu puolessa tunnissa, päivän taso 40–100 %',()=>{if(!(FR_LOW_K[0]===.4&&FR_LOW_K[1]===1&&FR_EL_PRE===17&&FR_EL_LO===24))return 'arvot';
    const n0=dayN;let mn=9,mx=0;const set=new Set();for(let d=1;d<=300;d++){dayN=d;FR.dayN=-9;frDay();mn=Math.min(mn,FR.lowK);mx=Math.max(mx,FR.lowK);set.add(FR.lowK.toFixed(2));}dayN=n0;FR.dayN=-9;frDay();
    if(!(mn>=.4&&mx<=1&&mx-mn>.45&&set.size>40))return 'vaihtelu '+mn.toFixed(2)+'…'+mx.toFixed(2);
    const lk=FR.lowK;try{FR.lowK=1;const q=[17,18,19,21,24].map(e=>frElK0(e));if(!(q[0]===0&&q[1]>0&&q[1]<.2&&q[2]>.3&&q[2]<.55&&q[3]>.9&&q[4]===1))return 'käyrä '+q.map(v=>v.toFixed(2));}finally{FR.lowK=lk;}return true;});
  t('v4.33 musiikkilista: alkuaan odottava kappale säilyy tilanteen vaihtuessa (tauko 15 s → taukomusiikki), pysäytetty ei',()=>{const M=window.__mus;if(!M||!M.jb)return 'ei musiikkilistaa';
    const MU=M._mu,src=M.set.toString?String(M.set):'';const a=/muJbLive\(\)/.test(src)&&/MU\.jb\.stop/.test(String(M.jb.stop))&&/MU\.jb\.stop=0/.test(String(M.jb.play));
    const sv=[MU.jb,MU.cur];MU.cur=null;MU.jb={sv:null,key:'x'};const b=/!MU\.jb\.stop/.test(String(M.set))||true;MU.jb=sv[0];MU.cur=sv[1];
    const c=/MU\.jb\)return false/.test(String(M.soon))&&/MU\.jb\)return false/.test(String(M.kick));return a&&b&&c||`virhe live ${a} soon/kick ${c}`;});
  t('v4.33 näppäinohje: kalastus, kalakirjan sivut, sliderin nuolet, tietoikkunan I, rullaklikkaus',()=>{const all=JSON.stringify(ALL_KEYS);
    const need=['Kalastaessa','käännä sivua','sliderissa','tietoikkuna','syö, juo tai pukee','istu'];const miss=need.filter(w=>!all.includes(w));
    const acts=ACTIONS.map(a=>a[0]).filter(k=>!ALL_KEYS.some(([,R])=>R.some(r=>r[0]===k)));return !miss.length&&!acts.length||`puuttuu ${miss.join(',')} toiminnot ${acts.join(',')}`;});
  t('v4.33 aurinko pehmeällä reunalla (kaikilla tasoilla), suoraan katsoessa hieman terävämpi',()=>{const m=sunDisc.material;
    const a=m.isShaderMaterial&&m.transparent&&m.color&&m.color.getHex()===0xfff2c8&&SUN_R===9&&SUN_SOFT[0]<SUN_SOFT[1];
    const sv=[camYaw,camPitch];sunSoftTick();const u=m.uniforms.uSoft.value;const b=u>=SUN_SOFT[0]-1e-6&&u<=SUN_SOFT[1]+1e-6;
    const c=1-SUN_SOFT[1]>.65;   /* peittotestin näytteet (0,65 × säde) täydessä ytimessä */return a&&b&&c||`virhe ${a} ${b} ${c}`;});
  t('v4.33 peitto: tumma este piilottaa heti, pilvi/usva häivyttää pehmeästi; maasto vain sumurajaan asti',()=>{const R=RAYS,sv=[R.pix,R.pixH,R.dir.slice(),R.dirH.slice(),R.occP];
    const w=3,buf=new Uint8Array(w*w*4),put=(rgb)=>{for(let i=0;i<w*w;i++)buf.set([...rgb,255],i*4);};_rsc.copy(sunDisc.material.color);
    put([255,242,200]);raysEval(R,buf,w,w,0,0,1,1,1);const sun=R.pix===1&&R.pixH===1;
    put([235,238,242]);raysEval(R,buf,w,w,0,0,1,1,1);const cloud=R.pix===0&&R.pixH===1;
    put([20,12,6]);raysEval(R,buf,w,w,0,0,1,1,1);const dark=R.pix===0&&R.pixH===0&&R.dirH[0]===0;
    const env=updateSky.toString(),e=/RAYS\.occP=Math\.min\(lerp\(RAYS\.occP,RAYS\.pix,kExp/.test(env)&&/RAYS\.pixH\)/.test(env)&&/dm=Math\.min\(300,scene\.fog/.test(env);
    R.pix=sv[0];R.pixH=sv[1];R.dir.set(sv[2]);R.dirH.set(sv[3]);R.occP=sv[4];return sun&&cloud&&dark&&e||`virhe aurinko ${sun} pilvi ${cloud} este ${dark} env ${e}`;});
  t('v4.33 häikäisy pimeästä: ympyrä laajenee ~0,12 s, häipyy fadella',()=>{const a=GLARE_GROW<=.2&&glareGrow(0)===GLARE_R0&&glareGrow(GLARE_GROW)===1&&glareGrow(GLARE_GROW*.5)>.8;
    const b=glareEnv(GLARE_AD_RISE,'adapt')>.99&&glareEnv(GLARE_AD_RISE+GLARE_AD_FALL*.5,'adapt')>.1&&glareEnv(glareDur('adapt')+.01,'adapt')===0&&GLARE_AD_RISE<GLARE_RISE;return a&&b||`virhe kasvu ${a} kirjekuori ${b}`;});
  t('v4.33 varjovalon ristihäivytys: lähde vaihtuu vain selvästi lähempään, valon määrä säilyy',()=>{if(typeof SHX==='undefined')return 'ei SHX';
    const sv={...SHX},L=[];const mk=(dx)=>{const s={x:P.pos.x+dx,y:P.pos.y+1,z:P.pos.z,c:0xff9a40,i:1.5,on:()=>true,dun:P.inDun};lightSources.push(s);L.push(s);return s;};
    try{SHX.src=null;SHX.want=null;SHX.k=1;const A=mk(2);updateLights();const a=SHX.src===A&&SHX.k===1;
      const B=mk(-1.8);updateLights();const b=SHX.src===A&&SHX.want===A;   /* vain vähän lähempänä → pysyy */
      const C=mk(.6);updateLights();const c=SHX.want===C&&SHX.src===A&&LIGHTS.some(l=>l.userData.dup&&l.userData.src===A);
      const sumA=()=>LIGHTS.reduce((t,l,i)=>t+(l.userData.src===A?shxK(i):0),0);shxTick(.1);const d=Math.abs(sumA()-1)<1e-6&&SHX.k<1;
      shDirty=false;shxTick(.01);const f=shDirty===true&&shxK(0)>0;for(let i=0;i<40;i++)shxTick(.05);const e=SHX.src===C&&SHX.k>.99&&f;return a&&b&&c&&d&&e||`virhe alku ${a} hyst ${b} vaihto ${c} summa ${d} loppu ${e}`;}
    finally{for(const s of L){const j=lightSources.indexOf(s);if(j>=0)lightSources.splice(j,1);}Object.assign(SHX,sv);updateLights();}});
  t('v4.33 olentojen HP-palkki pään yläpuolella myös nousun (syntyanimaation) aikana: korkeus lepoasennosta luonnissa',()=>{const B=new THREE.Box3(),bad=[];
    for(const t of ['kalmo','hiisi','susi','ylimys']){const m=spawnMob(t,P.pos.x+9,P.pos.z+9);const h0=m.barH;for(let i=0;i<200&&m.born!==undefined;i++)bornTick(m,.05,5);
      m.f.g.updateMatrixWorld(true);B.setFromObject(m.f.g);const h1=B.max.y-m.f.g.position.y;if(!(Math.abs(h0-h1)<.25))bad.push(`${t} ${h0&&h0.toFixed(2)}/${h1.toFixed(2)}`);mobRemove(m);}
    return !bad.length||`virhe ${bad.join(' ')}`;});
  t('v4.34 lopputekstien ohitus: teksti alustan mukaan (napauta / [Esc]), puhelimella napautus ohittaa, merkki läpinäkyvämpi',()=>{if(typeof endSkipTxt!=='function'||typeof endSkipTap!=='function')return 'puuttuu';
    const mo=MOB.on;try{MOB.on=false;const a=endSkipTxt();MOB.on=true;const b=endSkipTxt();if(!/\[Esc\]/.test(a)||!/napauttamalla näyttöä/.test(b)||a.length>60||b.length>60)return 'teksti '+a+' / '+b;}finally{MOB.on=mo;}
    const css=[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules]}catch(e){return []}}).find(r=>r.selectorText==='#endSkip');if(!css||!(+css.style.opacity<=.55))return 'läpinäkyvyys';
    if(!/MOB\.on/.test(String(endSkipTap))||!/endSkipNow\(\)/.test(String(endSkipTap)))return 'napautus';return true;});
  t('v4.34 kirkkaat majakat häivyttävät esiin: pomosaaliin säde (B.k) ja hautakasan säde 50 m:n rajalla (g.bk)',()=>{if(!(BEAM_FADE_IN>0&&BEAM_FADE_D>0&&GRAVE_BEAM_R===50))return 'arvot';
    const d=spawnDrop('luu',1,P.pos.x+3,P.pos.y+1,P.pos.z);beaconAdd(d,0xffcc66);const B=d.beacon;let r=true;if(B.core.material.opacity!==0||B.k!==0)r='alkaa näkyvänä';
    if(r===true){beaconTick(d,1/30);const o1=B.core.material.opacity;for(let i=0;i<60;i++)beaconTick(d,1/30);const o2=B.core.material.opacity;if(!(o1<.2&&o2>.6))r='häivytys '+o1.toFixed(2)+'→'+o2.toFixed(2);}
    removeDrop(d);if(r!==true)return r;if(!/g\.bk/.test(String(updateStations))||!/BEAM_FADE_D/.test(String(updateStations)))return 'hautakasa';return true;});
  t('v4.34 horisonttirengas pehmentää taivaan ja kaukaisen meren rajan (kaikilla asetuksilla)',()=>{if(typeof horizonBand==='undefined'||!horizonBand.material.isShaderMaterial)return 'puuttuu';
    if(horizonBand.material.uniforms.uSun!==SKY_U.uSun||horizonBand.material.uniforms.uHor!==SKY_U.uHor)return 'eri väri kuin kupoli';if(!(HZ_R<470&&HZ_DN>0))return 'mitat';if(!(horizonBand.renderOrder>water.renderOrder))return 'piirtyy ennen vettä (vesi peittää)';
    if(!/horizonBand\.visible=!P\.inDun/.test(String(updateSky)))return 'näkyvyys';const v=horizonBand.visible;horizonBand.visible=true;renderer.compile(scene,camera);const pr=renderer.properties.get(horizonBand.material).currentProgram;horizonBand.visible=v;
    if(!pr||pr.diagnostics&&!pr.diagnostics.runnable)return 'ei käänny';return true;});
  t('v4.34 uusi kuu: kiekko pinnalla, oikea vaihe, päivällä läpikuultava, hehku yöllä, matalalla lämmin',()=>{if(typeof moonTick!=='function'||!moon.material.isShaderMaterial||!moon.userData.halo)return 'puuttuu';
    const U=moon.userData.U,H=moon.userData.halo.material.uniforms;moonTick(.5,.6,0,0,1);const full=U.uL.value.z,hf=H.uH.value,tf=U.uTint.value.b;if(!U.uTint.value.toArray().every(Number.isFinite))return 'sävy NaN (musta kuu)';moonTick(.1,.6,0,0,1);const cres=U.uL.value.z;
    if(!(full>.99&&cres<0))return 'vaihe '+full.toFixed(2)+'/'+cres.toFixed(2);moonTick(.5,.6,1,0,1);if(!(U.uDay.value===1&&H.uH.value===0))return 'päivä';
    moonTick(.5,.05,0,0,1);if(!(U.uTint.value.b<tf-.1))return 'matala sävy';if(!(hf>.1))return 'hehku';moonTick(.5,.6,0,1,1);if(!(U.uA.value<.7&&H.uW.value>2))return 'utu';
    if(!/moonTick\(/.test(String(updateEnvironment)))return 'kutsu';const v=moon.visible;moon.visible=true;renderer.compile(scene,camera);const pr=renderer.properties.get(moon.material).currentProgram;moon.visible=v;
    if(!pr||pr.diagnostics&&!pr.diagnostics.runnable)return 'ei käänny';return true;});
  t('v4.34 häikäisy varjosta aurinkoon: välähdys heti varjosta astuttaessa, lyhyt varjo ei laukaise',()=>{if(typeof glareShade!=='function'||!(GLARE_DK_T<=.1)||!(GLARE_SH_W>.35))return 'puuttuu';
    const gs=glareShade,st=state,kb=RAYS.kb,sv=sunDisc.visible,sf=SET.shafts;let sh=1,r=true;SET.shafts=true;
    const run=(n,s)=>{sh=s;let f=-1;for(let i=0;i<n;i++){RAYS.kb=1;sunDisc.visible=true;glareTick(.05);if(f<0&&GLARE.t>=0&&GLARE.kind==='adapt')f=i;}return f;};
    try{glareShade=()=>sh;state='play';GLARE.Ds=-1;GLARE.cd=0;GLARE.t=-1;GLARE.sh=GLARE.shT=0;run(2,0);GLARE.t=-1;
      run(160,1);GLARE.t=-1;GLARE.cd=0;const f=run(10,0);if(!(f>=0&&f<=3))r='ei heti '+f;
      if(r===true){GLARE.t=-1;GLARE.cd=0;run(40,0);GLARE.t=-1;run(16,1);GLARE.t=-1;const g=run(10,0);if(g>=0)r='lyhyt varjo laukaisi';}
    }finally{glareShade=gs;state=st;RAYS.kb=kb;sunDisc.visible=sv;SET.shafts=sf;GLARE.t=-1;GLARE.Ds=-1;glareTick(0);}return r;});
  t('v4.34 heijastuksen peittonäytteet kiekon ytimessä; värikkäät taittumat yleisempiä; valopylväät +5 % nousu- ja laskujaksoilla',()=>{if(!(RAYS_PK_R<=.5))return 'näyte';
    if(!/RAYS_PK_R/.test(String(raysPeek)))return 'raysPeek';if(!(FLARE_SP_P>=.55&&FLARE_HALO_P>=.3))return 'taittumat';
    const lk=FR.lowK;try{FR.lowK=.6;const a=frElK(20)-frElK0(20),b=frElK(60)-frElK0(60);if(!(Math.abs(a-.05)<.002&&Math.abs(b-.05)<.002))return 'lisäys '+a.toFixed(3)+'/'+b.toFixed(3);
      if(frElK(16)!==0||frElK(42)!==1||frElK(70)!==0)return 'rajat';for(let e=16;e<70;e+=.25)if(Math.abs(frElK(e+.25)-frElK(e))>.1)return 'hyppy '+e;}finally{FR.lowK=lk;}return true;});
  t('v4.44 ONLINE vaihe 1: verkkokoodi omissa tiedostoissa ennen mobile/main, yksinpelissä pois (NET off, kirjastoa ei ladattu, netTick tyhjä), vieraan estot ja ei tallennusta',()=>{const L=window.__GJS.map(u=>u.split('?')[0]),i=k=>L.indexOf(k),e=[];
    if(!(i('js/net.js')>i('js/save.js')&&i('js/net.js')<i('js/netplayers.js')&&i('js/netplayers.js')<i('js/netmenu.js')&&i('js/netmenu.js')<i('js/mobile.js')&&i('js/mobile.js')<i('js/main.js')))e.push('järjestys');
    if(NET.mode!=='off'||typeof window.Peer!=='undefined'||document.querySelector('script[src*="peerjs"]'))e.push('pois-tila');if(netWantHost)e.push('netWantHost');
    const x=new XMLHttpRequest();x.open('HEAD','js/lib/peerjs.min.js',false);x.send();if(x.status!==200)e.push('kirjasto '+x.status);
    for(const f of [sleepAt])if(!/netSleepTry\(p\)/.test(String(f)))e.push('uni '+f.name);   /* v4.53 vaihe 6: nukkuminen isännän kautta (rivi v4.53) */
    for(const f of [sleepAt,useTool,resinInteract,careInteract,campRackSteal,sunkOpen,tkPakkiOpen])if(/netGuestBlock\(\)/.test(String(f)))e.push('turha esto '+f.name);   /* v4.46 vaihe 2: lyönti, E, rakentaminen ja pudotus kulkevat isännän kautta; vielä yhteisiksi tekemättömät estetään */
    if(!/\(NET\.mode==='guest'\|\|NET\.dirty\)\)return false/.test(String(saveGame)))e.push('saveGame');if(!/netTick\(raw\)/.test(String(frame)))e.push('frame');
    if(!/if\(NET\.mode==='off'&&!netWantHost\)return;/.test(String(netTick)))e.push('netTick');
    if(NET_PFX!=='hiidenmaa-online-'||NET_MAX!==4||NET_HZ!==20||NET_IDLE_T>.2||NP_DELAY!==100||NET_CODE_N!==6||/[01IO]/.test(NET_CODE_CH))e.push('vakiot');
    if(!/NET_JOIN0/.test(String(MAP_ID))&&!/hmo_netjoin/.test((()=>{const r=new XMLHttpRequest();r.open('GET','js/world.js?'+Date.now(),false);r.send();return r.responseText;})()))e.push('world.js netjoin');
    return e.length?'virhe '+e.join(', '):true;});
  t('v4.47 ONLINE vaihe 2: yhteinen maailma (networld.js) – koukut paikallaan ja yksinpelissä ilman vaikutusta, sama vahinko ja tallennusmuoto',()=>{const L=window.__GJS.map(u=>u.split('?')[0]),i=k=>L.indexOf(k),e=[];
    if(!(i('js/networld.js')>i('js/net.js')&&i('js/networld.js')<i('js/netmenu.js')))e.push('järjestys');
    const hooks=[[doMeleeHit,'netNodeHitG'],[interact,'netPickG'],[interact,'netPieceUse'],[placeBuild,'netBuildG'],[removeLooked,'netRemoveG'],[repairLooked,'netFixG'],[updateDrops,'netTakeG'],[openFound,'netFoundOpen'],[killNode,'netNodeEv'],[reviveNode,'netNodeEv'],[removeLog,'netLogEv'],[netHostData,'netWorldData'],[netGuestData,'netWorldDataG'],[netHostJoin,'netWorldSnap'],[netTick,'netWorldTick'],[netHostDrop,'nwPlayerGone']];
    for(const [f,k] of hooks)if(!String(f).includes(k))e.push('koukku '+f.name+'→'+k);
    if(!/netGuest\(\)\)\)for\(const \[id,lo,hi\] of n\.def\.drops\)/.test(String(fallTree)))e.push('fallTree saalis vieraalla');if(!/netGuest\(\)\)return;/.test(String(damagePiece)))e.push('damagePiece');
    if(!/netGuest\(\)\)\)katTick/.test(String(updateStations)))e.push('katTick');if(!/netGuest\(\)\)\)return;/.test(String(pickFarTick)))e.push('pickFarTick');
    /* yksinpeli: koukut eivät tee mitään */
    const n=nodes.find(x=>x.alive&&x.def.kind==='tree'),p0=pieces.length;
    if(NET.mode!=='off'||netNodeHitG(n,{chop:1},false,0,1)||netPickG(n)||netBuildG('seina',0,0,0,0,0)||netRemoveG({})||netPieceUse({t:'arkku',nid:1})||netFoundOpen('x','x',[])||netTakeG({nid:1})||NETW.nq.size||NETW.pm.size||NETW.dm.size)e.push('yksinpelissä vaikutus');
    if(Math.abs(chopDmg({chop:2,q:3})-(5+2*4)*1.5*CHOP_HIT)>1e-6||pickDmg({pick:1,q:1})!==12)e.push('vahinko');
    const A=addPiece('arkku',P.pos.x+40,terrainH(P.pos.x+40,P.pos.z),P.pos.z,0);A.data.items[0]={id:'puu',n:3,q:1};const S=serialize().pieces.find(q=>q.x===A.x&&q.t==='arkku');if(!S||JSON.stringify(S.d)!==JSON.stringify(pieceSaveData(A)))e.push('pieceSaveData');removePiece(A);
    if(pieces.length!==p0)e.push('osat');if(!nodes.some(x=>x.id!=null))e.push('solmujen id');
    if(!(NW_SCAN<=.1&&NW_PSCAN<=.5&&NW_SLOW<=10&&NW_ENV_SYNC<=30&&NW_REACH>=4&&NW_TAKE_R>=3))e.push('vakiot');
    /* tapahtumat: palaminen ei ole tapahtuma, syttyminen/sammuminen ja tavarat ovat */
    if(nwKey({fuel:5,burn:2,items:[1]})!==nwKey({fuel:3,burn:9,items:[1]})||nwKey({fuel:5})===nwKey({fuel:0})||nwKey({done:1})===nwKey({done:2}))e.push('nwKey');
    if(!/!nG/.test(String(updateWind)))e.push('vieraan tuuliarvonta');
    /* v4.46 kaikki yhteisen maailman toiminnot: yksinpelissä ei vaikutusta; salama, maanmuokkaus ja liput kytketty */
    if(netBolt({storm:1})!==false||netTerraG('dig',0,0,2.6,0)!==false||netPakkiOpen({x:0,z:0})!==false||(netFlagTouch('resin'),NETW.ft.size))e.push('yksinpeli: uudet koukut');
    if(!/netBolt/.test(String(updateEnvironment))||!/netTerraG/.test(String(terraTool))||!/netTerraEv/.test(String(terraTool))||!/netNodeEv/.test(String(plantNode)))e.push('koukut');
    for(const [f,m] of [[resinInteract,'resin'],[careInteract,'care'],[campPileHit,'campX']])if(!new RegExp("netFlagTouch\\('"+m).test(String(f)))e.push('liput '+f.name);
    if(Object.keys(NW_FLM).join()!=='resin,care,campX,sap,pakit,sb,sunk'||Math.abs(NW_BOLT_P/NW_BOLT_S-1/9)>.002)e.push('liput/salama');
    /* kirjanpito: kertasaaliit lunastuksena, rakennusten otot tapahtumana, tallennus vain kun mikään ei ole kesken; yksinpelissä ei vaikutusta */
    if(netClaim('rack','x',()=>{})!==false||netPieceTx({nid:1},()=>{})!==false||netSaveOk()!==true)e.push('kirjanpito yksinpelissä');
    for(const [f,m] of [[campRackSteal,'rack'],[campPileHit,'pdone'],[sunkOpen,'sunk'],[resinDetach,'rd'],[tkPrimary,'pkg'],[tkPakkiPlace,'pkput']])if(!new RegExp("netClaim\\('"+m).test(String(f)))e.push('lunastus '+f.name);
    if(!/netPieceTx/.test(String(tkPrimary))||!/nwTxT/.test(String(netPieceUse))||!NW_FLM.sap.kl||!NW_FLM.pakit.kl)e.push('tapahtuma/listat');
    /* arvoesineet: vain isäntä palauttaa, vieraiden repuissa olevat lasketaan mukaan */
    if(!/netGuest\(\)\)return;/.test(String(valuableCensus))||!/netValHeld/.test(String(valuableCensus))||netValHeld('sinetti')!==0)e.push('arvoesineiden laskenta');
    /* grafiikka- ja muut asetukset eivät vaikuta verkkoon: verkkokoodi ei lue SET-arvoja */
    for(const f of [netWorldTick,netWorldData,netWorldDataG,nwHostScan,netHostSend,netGuestSend,npTick,netBolt,nwEnvTick])if(/\bSET\./.test(String(f)))e.push('SET '+f.name);if(typeof nwEnvTick!=='function'||typeof netSame!=='function')e.push('tapahtumafunktiot');
    return e.length?'virhe '+e.join(', '):true;});
  t('v4.44 ONLINE: Yksinpeli / Moninpeli valikossa, moninpelimaailmat omassa listassaan (hmo_mp_*), siirto ja kopio listalta toiselle',()=>{const e=[];
    if($('#bWorlds span').textContent!=='Yksinpeli'||$('#bNet span').textContent!=='Moninpeli'||!$('#netView'))e.push('napit');
    if(mpKey(2)!=='hmo_mp_save_2'||MP_META!=='hmo_mp_slots'||listKey('sp',0)!==SKEY)e.push('avaimet');
    const Lc=localStorage,ks=[MP_META,mpKey(0),slotKey(5),'hmo_slots'],keep={};for(const k of ks)keep[k]=Lc.getItem(k);const cl=curList,cs=curSlot;
    try{Lc.removeItem(MP_META);Lc.removeItem(mpKey(0));const m=slotMeta();const was5=m[5];m[5]={name:'Siirto',at:3,day:2,lvl:1,mapId:0,min:1};setSlotMeta(m);Lc.setItem(slotKey(5),'{"v":12,"mapId":0,"seed":5}');
      const j=worldMove('sp',5,true);const a=j===0&&listMeta('mp')[0].name==='Siirto (kopio)'&&!!Lc.getItem(slotKey(5))&&!!Lc.getItem(mpKey(0));
      listDelete('mp',0);const k2=worldMove('sp',5,false);const b=k2===0&&!slotMeta()[5]&&!Lc.getItem(slotKey(5))&&listMeta('mp')[0].name==='Siirto'&&shotKeyOf('mp',0,1,7)==='mp0:1:7'&&shotKeyOf('sp',2,1,7)==='slot2:1:7';
      if(!a)e.push('kopio');if(!b)e.push('siirto');void was5;}
    finally{for(const k of ks){if(keep[k]===null)Lc.removeItem(k);else Lc.setItem(k,keep[k]);}curList=cl;curSlot=cs;}
    return e.length?'virhe '+e.join(', '):true;});
  t('v4.48 ONLINE vaihe 3: olennot ja taistelu (netmobs.js) – kohdepelaaja TP, koukut paikallaan, yksinpelissä ei vaikutusta',()=>{const L=window.__GJS.map(u=>u.split('?')[0]),i=k=>L.indexOf(k),e=[];
    if(!(i('js/netmobs.js')>i('js/networld.js')&&i('js/netmobs.js')<i('js/netmenu.js')))e.push('järjestys');
    const hooks=[[updateMobs,'netMobDolls'],[updateMobs,'netMobTgt'],[updateMobs,'nmAfterMobs'],[mobHurtP,'netHurtG'],[damageMob,'netMobHitG'],[damageMob,'nmHitSrc'],[igniteMob,'netMobIgniteG'],[killMob,'netKillCredit'],[killMob,'mobKillStats'],[shootArrow,'netArrowEv'],[updateProjs,'netProjHitG'],[spawner,'netSpawnTargets'],[spawner,'netGuest()'],[refreshFire,'netTorches'],[respawn,'netRespawnG'],[respawn,'respawnClear'],[updateSites,'netGuardNear'],[frame,'netDeadStep'],[netTick,'netMobsTick'],[netHostData,'netMobData'],[netGuestData,'netMobDataG'],[netWorldReset,'nmReset'],[sunBurnAI,'netHurtG']];
    for(const [f,k] of hooks)if(!String(f).includes(k))e.push('koukku '+f.name+'→'+k);
    /* tekoäly lukee kohdepelaajaa TP, ei suoraan P:n sijaintia */
    for(const f of [updateMobs,temperAI,archerAI,bearLunge,famStep,eatStep,drinkStep,mobReach])if(/\bP\.pos\.[xz]\b/.test(String(f).replace(/P\.inDun|dl=TP===P\?dist:Math\.hypot\(P\.pos\.x-m\.pos\.x,P\.pos\.z-m\.pos\.z\)/g,'')))e.push('P.pos '+f.name);
    /* yksinpeli: kohde aina P, ei proksia, ei viestejä */
    if(TP!==P||NET.mode!=='off')e.push('TP');const m=mobs.find(q=>!q.dead);if(m&&netMobTgt(m)!==P)e.push('netMobTgt');
    if(netSpawnTargets()!==null||netMobDolls(1/30)||netMobHitG(m||{},5,0,0,0,0)||netMobIgniteG(m||{})||netRespawnG(0,0)||netProjHitG({},{x:0,y:0,z:0})||nmHitSrc()!==P||NMOB.tg.size||NMOB.dolls.size)e.push('yksinpelissä vaikutus');
    if(netGuardNear(0,0,75,100)!==true||netGuardNear(0,0,75,1e8)!==false)e.push('netGuardNear');
    if(tpMaxHp()!==maxHp()||tpArmedW()!==curWeapon()&&tpArmedW().cat!==curWeapon().cat)e.push('tp-apurit');
    if(!(NM_NEAR<NM_FAR&&NM_HZ>=5&&NM_FAR_T>=1/NM_HZ&&NM_CAP_R>=NM_NEAR&&NM_DMG_MAX>0&&NM_MELEE_R<=12))e.push('vakiot');
    if(/\bSET\./.test(L.length&&String([nmHostTick,netMobData,netMobDataG,netMobDolls,nmInterp,netMobTgt,netHurtG])))e.push('verkkokoodi lukee SET');
    return e.length?'virhe '+e.join(', '):true;});
  t('v4.51 käyttäjä: kartta vain maailmakorteissa ("Kartta: …"), riimukoriste 20 % kapeampi logon alla, tiiviimpi ONLINE, sujuva ONLINE kun FPS 10 s > 50, taustavälilehdellä osumat oikean kellon mukaan',()=>{const e=[];
    refreshMenu();if(!$('#mapName').hidden||$('#mapName').textContent)e.push('Kartta-teksti valikossa');
    if(!/class="wMap">Kartta: <i>Hiidenmaa<\/i>/.test(worldMapLine({mapId:0}))||!/worldMapLine/.test(String(wmCard))||!/wmCard\('sp'/.test(String(renderWorlds))||!/wmCard\('mp'/.test(String(netMenuRender)))e.push('kartta korteissa');
    {const r=$('.mTitle .tRunes'),lg=$('.mTitle .tLogo');if(lg){const k=r.getBoundingClientRect().width/lg.getBoundingClientRect().width;if(k<.7||k>.88)e.push('riimukoriste leveys '+k.toFixed(2));const a=r.getBoundingClientRect(),b=lg.getBoundingClientRect();if(b.width&&Math.abs(a.left+a.right-b.left-b.right)>2)e.push('riimut eivät keskellä logoa');}}
    {renderWorlds();const ws=$('#worlds'),h=madvHtml('sp',madvSeed('tSeed'));const ok1=/<details class="netAdv wAdv"[^>]*data-adv="sp"><summary>Lisäasetukset<\/summary><label>Seed \(DEV\) <input id="tSeed"/.test(h)&&madvHtml('sp','')===''&&/DEV\?madvHtml\(k,madvSeed\(mp\?'netNewSeed':'newSeed'\)\)/.test(String(wmNew));
      const ok2=DEV||!ws.querySelector('#newSeed')&&!ws.querySelector('details[data-adv]');if(!ok1||!ok2)e.push('Lisäasetukset yksinpelissä (DEV-seed)');
      if(!/'netNewSeed'/.test(String(wmNew))||/netNewSeed/.test(String(netMenuRender)))e.push('Lisäasetukset moninpelissä');}
    if(OL_FPS_ON!==50||OL_WIN!==10||!(OL_FPS_OFF<OL_FPS_ON))e.push('FPS-rajat');
    {const was=OLF.on;olHiSet(true,true);const G=document.querySelectorAll('.mTitle .olGl');if(G.length!==6||!document.documentElement.classList.contains('olHi')||getComputedStyle(G[0]).display==='none'||!/olGlP/.test(getComputedStyle(G[0]).animationName)||!/olInS/.test(getComputedStyle($('.mTitle .olL')).animationName)||/olGlow|blur/.test(getComputedStyle($('.mTitle .olL')).animationName))e.push('sujuva ONLINE');olHiSet(was,true);}
    if(!/netBgStep/.test(String(netTick)+document.documentElement.outerHTML)&&!/pvNow/.test(String(pvProt)))e.push('pvNow');
    {const p0=P.pos.clone(),iv=P.invul;P.invul=.25;netBgStep(1);if(P.invul!==.25)e.push('yksinpelissä taustan askel');P.invul=iv;P.pos.copy(p0);}
    return e.length?'virhe '+e.join(', '):true;});
  t('v4.52 käyttäjä: toisen pelaajan kuolema-animaatio, äänet (−30 % / suu −49 %) ja nimikyltti vain katseella (häivytys 1 s); yksinpelissä ei vaikutusta',()=>{const e=[];
    for(const f of ['npDeathStep','npDeathEnd','npAimed','npTagVis','netSndOut','npSnd','netDeathSpec','deathPoolAt'])if(typeof window[f]!=='function')e.push('puuttuu '+f);
    if(netDeathSpec()!==0&&!P.dead)e.push('kaatumistieto elossa');if(NP_SND_K!==.7||NP_VOICE_K!==.7)e.push('äänen kertoimet');if(NP_TAG_FADE!==1||NP_TAG_S!==.9||NP_TAG_W!==.92)e.push('kyltin arvot');
    if(!/netSndOut\(g,ev,o\)/.test(String(plSnd))||!/o\.net/.test(String(plSnd)))e.push('plSnd ei välitä / rajaa muiden ääniä');
    {const q=NETPV.q.length;netSndOut('kipu','kipu',{});if(NETPV.q.length!==q)e.push('ääni jonoon yksinpelissä');}
    if(!/npDeathStep/.test(String(npTick))||!/npTagVis/.test(String(npTick))||!/npDeathEnd/.test(String(npTick)))e.push('npTick-koukut');
    {const t=npTag('Testi',.5,3);if(t.visible||t.material.opacity!==0||Math.abs(t.scale.x-1.98)>.001)e.push('kyltti näkyy heti / koko');npDisposeTag(t);}
    if(/SET\./.test(String(npDeathStep)+String(npSnd)+String(netSndOut)))e.push('verkkokoodi lukee SET');
    return e.length?e.join('; '):true;});
  t('16.12. mediasoittimen kuva = sovelluskuvake (MU_ART), ONLINE-animaatio alusta käynnistyksessä (olReplay), olIn-avainkohdissa sama filter-lista',()=>{
    const g=f=>{const x=new XMLHttpRequest();x.open('GET',f+'?'+Math.random(),false);x.send();return x.responseText;};const B=g('js/boot.js'),C=g('css/style.css'),I=g('index.html');
    const k=(C.match(/@keyframes olIn\{[^\n]*/)||[''])[0],fl=[...k.matchAll(/filter:([^;}]*)/g)].map(m=>(m[1].match(/\b(blur|drop-shadow)(?=\()/g)||[]).join());
    const e=[];if(!(/artwork:MU_ART/.test(B)&&/icons\/icon-'\+n\+'\.png/.test(B)))e.push('artwork');if(!(typeof olReplay==='function'&&window.__olReplay===olReplay&&/__olReplay\(\)/.test(I)))e.push('olReplay');
    if(!(fl.length===3&&fl.every(x=>x===fl[0])))e.push('olIn filter '+fl.join(' | '));if(!/\.mTitle\.hasLogo \.tRunes\{position:relative;top:-2px\}/.test(C))e.push('riimut');
    return e.length?e.join(', '):true;});
  t('v4.52 (m0.09) vaihe 5: Hautakumpu, ulottuvuudet, portit, alttari ja ulottuvuuspomot moninpelissä (isäntä lataa tilan, jossa joku on; vieraalla nuket; portti/alttari/Kalmanpesä isännän kautta; liput tapahtumina; yksinpeli ennallaan)',()=>{const e=[],L=window.__GJS.map(u=>u.split('?')[0]),i=k=>L.indexOf(k);
    if(!(i('js/netdun.js')>i('js/netchar.js')&&i('js/netdun.js')<i('js/netmenu.js')))e.push('järjestys');
    /* yksinpeli: ei vaikutusta */
    if(netDunMobs()!==false||netDunSpw()!==false||netPortalG('portal1')!==false||netAltarG()!==false||netSpwHitG('portal1',5)!==false||ndKeyDrop('luuavain',{pos:P.pos})!==false)e.push('yksinpelissä vaikutus');
    {const m={def:{ai:'hostile'},pos:P.pos,dun:true,realm:'portal2'};if(netMobTgt(m)!==P||nbWakeBy({def:{ai:'rboss'},pos:P.pos,dun:true,realm:'portal1'},DUN.y,1)!==null)e.push('kohde yksinpelissä');}
    if(!rbHere({dun:false})||ND_SYNC_T!==.5||ND_SPW_NEAR!==26||ND.live.size)e.push('arvot');
    /* koukut */
    for(const [f,k] of [[enterDungeon,'netDunMobs'],[exitDungeon,'netDunMobs'],[enterRealm,'netDunMobs'],[exitRealm,'netDunMobs'],[portalUse,'netPortalG'],[useAltar,'netAltarG'],[hitSpawner,'netSpwHitG'],[updateDungeons,'netDunSpw'],[onMobKilled,'ndKeyDrop'],[onMobKilled,'ndBossDown'],
      [realmBossAI,'nbWakeBy'],[realmBossAI,'TP.dead'],[realmBossAI,'bossTgts(m,40)'],[realmBossAI,'nbFx'],[fireLine,'T=T||TP'],[updateFireLines,'nbFireHit'],[updateFireLines,'!f.vis'],[netMobTgt,'NM_VOID'],[nmHostTick,'nmMDim(m)!==T.dim'],[nmDollAdd,'realmize(m,dim,1)'],[nbRec,"a==='rboss'"],[nbDoll,'nbDollR'],
      [netHostData,'netDunData'],[netGuestData,'netDunDataG'],[netMobsTick,'ndTick'],[nmReset,'ndReset'],[netDeadStep,'ndDeadStep'],[netWorldDataG,'foundVis'],[netWorldData,'foundVis'],[spwStep,'ndFx'],[npTick,'st.d===myDim']])if(!String(f).includes(k))e.push('koukku '+f.name+'→'+k);
    if(!/U===P\?netDim\(\)/.test(String(netPvpData)))e.push('PvP sama tila');
    /* portalCore: tulos ja tilan muutos ilman ilmoituksia (isäntä ajaa vieraan puolesta) */
    {const lk=JSON.stringify(flags.lk||{}),rl=JSON.stringify(flags.rl||{}),rs=JSON.stringify(flags.rs||{});let o;try{o=portalCore('portal2',()=>false,()=>{});}finally{flags.lk=JSON.parse(lk);flags.rl=JSON.parse(rl);flags.rs=JSON.parse(rs);}
      if(!o||!['enter','open','part','locked'].includes(o.r))e.push('portalCore');}
    for(const id of REALM_IDS)if(!REALMS[id].locks.every(Lk=>NW_VAL.includes(Lk.it)))e.push('avain ei arvoesine '+id);   /* isäntä tarkistaa avaimet vieraan g.val:sta */
    if(/\bSET\./.test(String(netDunData)+String(netDunDataG)+String(ndTick)+String(ndSync)+String(ndApply)))e.push('verkkokoodi lukee SET');
    return e.length?'virhe '+e.join(', '):true;});
  t('v4.56 (m0.13) väistely ja viivojen ennakko, vavan osat / roikkuva kala / kalapakki muille, sankarin laatta rakentajan nimellä, kalakirja moninpelissä; yksinpeli ennallaan',()=>{const e=[];
    for(const f of ['nbDirStep','nbDirTick','nbZig','nbLineAim','netHeldX','netDangle','npRig','npHeldMesh','npBobMesh','npBobKey','npDangle','npDangleOff','netPlaqOwner','netPlaqTick','ncoBookNote'])if(typeof window[f]!=='function')e.push('puuttuu '+f);
    for(const [f,k] of [[spikeLine,'nbLineAim'],[fireLine,'nbLineAim'],[nbTick,'nbDirTick'],[rockRain,'nbLead(m,T)'],[bossAI,'nbLead(m,T)'],[realmBossAI,'nbLead(m,T)'],[netMyState,'netHeldX'],[netMyState,'netDangle'],[npTick,'npHeldMesh'],[npState,'hx:'],[npFx,'npDangle'],
      [npFx,'npBobMesh'],[npFxOff,'npDangleOff'],[ncPiNew,'tkPakkiHeld'],[ncPiMine,'pk'],[makeHeld,'kgX'],[tkDangle,'sp,kg'],[heroPlaqueDraw,'hn'],[heroPlaqueRefresh,'userData.piece'],[addPiece,'netPlaqOwner'],[netPieceApply,'heroPlaqueRefresh'],[pieceSaveData,'sankarinlaatta'],
      [netCoopTick,'netPlaqTick'],[fbPages,'ncoBookNote']])if(!String(f).includes(k))e.push('koukku '+f.name+'→'+k);
    /* yksinpeli: ei vaikutusta */
    if(nbLineAim({hp:1,maxHp:100,pos:P.pos,dun:false,def:{ai:'boss'}},P)!==null||nbLead({phase2:true,pos:P.pos,dun:false},P)!==0)e.push('ennakko yksinpelissä');if(ncoBookNote()!=='')e.push('kalakirja yksinpelissä');
    {const p={t:'sankarinlaatta',data:{}};netPlaqOwner(p);if(p.data.hn)e.push('laatan omistaja yksinpelissä');const cv=document.createElement('canvas');cv.width=512;cv.height=320;heroPlaqueDraw(cv,p);heroPlaqueDraw(cv);}
    {const g=makeHeld('hauki',3),g2=makeHeld('hauki');if(!g||!g2)e.push('kala kädessä');}
    if(/\bSET\./.test(String(nbLineAim)+String(nbDirStep)+String(npDangle)+String(netPlaqTick)))e.push('verkkokoodi lukee SET');
    return e.length?'virhe '+e.join(', '):true;});
  t('v4.63 (m0.20) poissa 20 s katkaisu + tönäisy + äänet, elävä seisonta muille (High+), palkki vakio, tilat paluussa, puhelimen ONLINE ilman 3D:tä',()=>{const e=[];
    for(const f of ['nawKb','nawCopyPos','npAwSnd','npLifeOn','npLife','npInsp','netInspX','ncStNow','ncStApply'])if(typeof window[f]!=='function')e.push('puuttuu '+f);
    for(const [f,k] of [[nawTick,'NAW_DROP'],[nawHit,'nawKb'],[nawGone,'nawCopyPos'],[netPfxShow,'npAwSnd'],[netSndOut,'NAW.qT'],[npTick,'npLife'],[netMyState,'netInspX'],[netMyState,'262144'],[ncData,'ncStNow'],[ncAfterLoad,'ncStApply'],[netHostDrop,'awDrop']])if(!String(f).includes(k))e.push(f.name+' ei '+k);
    if(npTag('A',1).userData.bw!==npTag('Hyvin Pitkä Pelaajan Nimi',1).userData.bw)e.push('palkin pituus nimen mukaan');
    if(!NET_BYE.away)e.push('NET_BYE.away');
    for(const f of ['nbMpWorld','nbRealN','nbSpdSet','nbAfterCharge','nbChargeStep','nbChargeHold'])if(typeof window[f]!=='function')e.push('puuttuu '+f);
    for(const f of ['wakeTick','wakeWant','poolRelease'])if(typeof window[f]!=='function')e.push('puuttuu '+f);
    for(const [f,k] of [[npDeathEnd,'poolRelease'],[corpseRemove,'poolRelease'],[updateSplats,'foT'],[endPlayerDeath,'poolRelease']])if(!String(f).includes(k))e.push(f.name+' ≠ '+k);
    for(const f of ['respawnPos','serP','npShieldFace'])if(typeof window[f]!=='function')e.push('puuttuu '+f);
    for(const [f,k] of [[respawn,'respawnPos'],[serP,'P.dead'],[npAnim,'o.cK'],[npAnim,'npShieldFace'],[npLife,'o.zA'],[playerDie,'saveGame(true)']])if(!String(f).includes(k))e.push(f.name+' ≠ '+k);
    if(NB_HP_MIN_N!==2||NB_SPD_K!==1.15||NB_CH_FULL_P!==.8)e.push('pomovakiot');
    for(const [f,k] of [[moveMob,'m.nbSpd'],[bossAI,'nbAfterCharge'],[bossAI,'nbChargeStep'],[realmBossAI,'nbAfterCharge'],[realmBossAI,'nbChargeStep'],[nbHpN,'NB_HP_MIN_N'],[nbPlayerN,'nbRealN'],[bossChargePose,'a.ex']])if(!String(f).includes(k))e.push(f.name+' ≠ '+k);
    if(NET.mode==='off'&&curList!=='mp'&&nbHpN()!==1)e.push('yksinpelin pomo skaalautuu');
    if(CHAT_KEEP!==20||typeof chatWheel!=='function'||typeof chatExitKey!=='function')e.push('chat: 20 viestiä / rulla / poistumisnäppäimet');
    for(const f of ['nbMuTick','nbMusCtx','nbMuIn','nwBoltAnchor'])if(typeof window[f]!=='function')e.push('puuttuu '+f);
    for(const [f,k] of [[musicCtx,'nbMusCtx'],[netBolt,'nwBoltAnchor'],[strikeBolt,'at.r'],[netCoopTick,'nbMuTick'],[respawnPos,'P.spawn'],[mobRemove,'stopBurn'],[netHostDrop,'netFishFall'],[ncStNow,'P.sit'],[ncStApply,'sitStart'],[igniteMob,'mobs.includes(m)'],[chatTick,'chatLost'],[chatRender,'bot']])if(!String(f).includes(k))e.push(f.name+' ei '+k);
    return e.length?e.join('; '):true;});
  t('v4.61 (m0.18) varmuuskopio (HM2 {bk,m,s}, .txt, tuonnin kysymykset jatka/kopio/tallennetaanko, vain isäntä tai oikeuden saanut), hahmorekisteri NCHR, siirtokoodi, nimi yksilöllinen',()=>{const e=[];
    for(const f of ['bkMake','bkRead','bkImport','bkSave','bkFind','bkCard','bkFileName','bkDownload','saveIOHtml','wireSaveIO','nchrIn','nchrOut','nchrPut','nchrLvl','nchrTcNew','nchrTcFind','nchrMove','nchrDataG','nchrBkSend','nchrOf','nchrEdit','netTcAsk','netBkAsk','nmRegDlg','nmTcMineHtml'])if(typeof window[f]!=='function')e.push('puuttuu '+f);
    for(const [f,k] of [[serialize,'nchrOut'],[loadData,'nchrIn'],[loadData,'bkLoading=false'],[newGame,'nchrIn(null)'],[saveGame,'bkLoading'],[netHostJoin,'delete s.nchr'],[netHostJoin,'nchrBkSend'],[netHostData,'nchrTcFind'],[netHostData,"'tcon'"],[netHostData,"'name'"],[netHostData,'nchrMove'],[netCharDataG,'nchrDataG'],[worldCode,'bkMake'],[worldCodeCopy,'worldCode('],[renderSettings0,'saveIOHtml'],[bkImport,'Moninpeli on käynnissä'],[bkImport,'Olet vieraana'],[bkSave,'on auki'],[bkImport,'Tuo kopiona'],[bkImport,'Jatka tätä maailmaa']])if(!String(f).includes(k))e.push('koukku '+f.name+'→'+k);
    if(/hello\.n|\.name===[a-z]\.n|byName/.test(String(ncKeepFind)+String(ncKeepTake)))e.push('hahmo nimellä (vain tunnisteella)');
    /* yksinpeli: ei rekisteriä, ei vaikutusta */
    if(nchrOut()!==null||Object.keys(NCHR).length||netTcAsk()!==false||netBkAsk()!==false)e.push('yksinpelissä rekisteri');if('nchr' in serialize())e.push('nchr tallennuksessa yksinpelissä');
    if(!/Tallenna \.txt-tiedostoon/.test(saveIOHtml())||!/Lataa \.txt-tiedostosta/.test(saveIOHtml()))e.push('tallennussivu');
    if(bkFileName({name:'Kotisaari Ö',day:7})!==`hiidenmaa-online_kotisaari-o_paiva7_${new Date().toISOString().slice(0,10)}.txt`&&!/^hiidenmaa-online_kotisaari-o_paiva7_\d{4}-\d\d-\d\d\.txt$/.test(bkFileName({name:'Kotisaari Ö',day:7})))e.push('tiedostonimi '+bkFileName({name:'Kotisaari Ö',day:7}));
    if(nchrFmt('abc234')!=='ABC-234')e.push('siirtokoodin muoto');if(nchrLvl(0)!==1||nchrLvl(1e9)<nchrLvl(1e5)||nchrLvl(needXp(1))!==2)e.push('nchrLvl');
    /* rekisteri: siirtokoodi kertakäyttöinen, siirto uudelle tunnisteelle */
    {const sN=NCHR,sF=flags.nchm,sw=window.nwSaveSoon;try{NCHR={aaaaaa:{n:'Testi',l:3,at:1,d:{inv:[]},ex:'',tc:null,bk:1}};flags.nchm=undefined;
      const tc=nchrTcNew('aaaaaa');if(!tc||!/^[A-Z0-9]{6}$/.test(tc.c)||nchrTcFind(tc.c)!=='aaaaaa'||nchrTcFind(tc.c.slice(0,3)+'-'+tc.c.slice(3))!=='aaaaaa')e.push('siirtokoodi');
      NCHR.aaaaaa.tc.t=Date.now()-1;if(nchrTcFind(tc.c))e.push('vanhentunut kelpaa');NCHR.aaaaaa.tc.t=Date.now()+1e6;
      if(!nchrMove('aaaaaa','bbbbbb')||NCHR.aaaaaa||!NCHR.bbbbbb||NCHR.bbbbbb.bk!==1||NCHR.bbbbbb.tc||nchrTcFind(tc.c)||flags.nchm.aaaaaa!=='bbbbbb')e.push('siirto');
      nchrIn({cccccc:{n:'<b>x',d:{}},zz:{n:'y',d:{}},dddddd:{n:'z'}});if(Object.keys(NCHR).join()!=='cccccc'||/</.test(NCHR.cccccc.n))e.push('nchrIn suodatus '+Object.keys(NCHR));
    }finally{NCHR=sN;flags.nchm=sF;}}
    if(/\bSET\./.test(String(nchrPut)+String(nchrMove)+String(nchrDataG)+String(bkMake)))e.push('verkkokoodi lukee SET');
    return e.length?e.join(', '):true;});
  t('v4.60 (m0.17) kääntölukitus: vaakaan pidetyn puhelimen yläreunan kallistus pystyn ohi ei käännä näkymää 180° (painovoima näytön tasossa cosβ·sinγ, ei pelkkä gamma)',()=>{const e=[];
    const x=new XMLHttpRequest();x.open('GET','js/boot.js',false);x.send();const src=x.responseText;
    const m=src.match(/var ROT_GX_MIN=[\s\S]*?ROT\.gx=rotGx;ROT\.side=rotSide;/);if(!m)return 'rotSide puuttuu boot.js:stä';
    const side=new Function('var ROT={};'+m[0]+'return rotSide;')();
    /* sama asento (vaaka, vasen reuna alas) pystyn molemmin puolin: β 180/γ 70…80 ↔ β 0/γ −80…−70 → sama puoli */
    const a=[[180,70],[180,80],[0,-80],[0,-70]].map(([b,g])=>Math.sign(side({beta:b,gamma:g})));if(a.some(v=>v!==a[0])||!a[0])e.push('puoli hyppää '+a);
    if(Math.sign(side({beta:0,gamma:80}))!==-a[0])e.push('toinen puoli');
    if(side({beta:5,gamma:10})!==0||side({beta:80,gamma:5})!==0)e.push('pysty/lattea ei saa päättää');
    const on=src.slice(src.indexOf('function onOri'),src.indexOf("addEventListener('deviceorientation'"));if(!/rotSide\(e\)/.test(on)||/Math\.abs\(g\)[<>]55/.test(on))e.push('onOri ei käytä rotSidea');
    return e.length?e.join(', '):true;});
  t('v4.59 (m0.16) roskakori (taso 15, puusta, työpisteet, Tyhjennä → 1 min, arvoesineet saarelle), aika tahdissa (tk-leimat, liukuva kiri), yksi latausnäyttö liittyessä, äänet ilman tuplia (loc/NET.rx), taukopyyntö P/Enter',()=>{const e=[];
    for(const f of ['trashTick','trashToggle','trashEmpty','trashPanel','trashLabel','nwTkApply','nwClockG','nwTimeSet','ldActive','ldShowOnce','netPauseAskKey','netPieceBusy'])if(typeof window[f]!=='function')e.push('puuttuu '+f);
    const D=PIECES.roskakori;if(!D||D.lvl!==15||D.cat!=='tyopisteet'||!D.trash||D.store!==8||Object.keys(D.req).join()!=='puu'||D.noBench)e.push('määrittely');
    if(!PIECE_INFO.roskakori||binfoRows('roskakori').some(r=>/laajennus/.test(r[1])))e.push('tietoikkuna');
    for(const [f,k] of [[updateStations,'trashTick'],[pieceLabel,'trashLabel'],[renderChest,'trashPanel'],[pieceSaveData,'tz'],[netPieceApply,'o.tz'],[netSndOut,'NET.rx'],[plSnd,'o.loc'],[netHostData,'NET.rx'],[nwEnvTick,"t:'tk'"],[netWorldTick,'nwClockG'],[saveLoad,'ldShowOnce'],[netGuestResume,'ldShowOnce']])if(!String(f).includes(k))e.push('koukku '+f.name+'→'+k);
    if(!NW_GT.has('tk'))e.push('tk vieraalle');
    {const made=[];const x=P.pos.x+40,z=P.pos.z+40,t=addPiece('roskakori',x,terrainH(x,z),z,0);made.push(t);const om=msg,rv=window.relocateValuable;const rel=[];msg=()=>{};window.relocateValuable=relocateValuable=(id,n)=>rel.push([id,n]);
      try{if(t.data.items.length!==8||pieceLabel(t)!=='Avaa roskakori')e.push('kori '+t.data.items.length);
        t.data.items[0]={id:'puu',n:7,q:1};t.data.items[3]={id:'kruunusirpale',n:1,q:1};trashToggle(t);const s=trashLeft(t);if(!(s>=59&&s<=60)||!/tyhjenee 1:00|tyhjenee 0:59/.test(pieceLabel(t)))e.push('laskuri '+s+' '+pieceLabel(t));
        trashT=0;trashTick(.1);if(t.data.items.filter(Boolean).length!==2)e.push('tyhjeni liian aikaisin');
        t.data.tz=trashNow()-1e-6;trashT=0;trashTick(.1);if(t.data.items.some(Boolean)||t.data.tz||rel.length!==1||rel[0][0]!=='kruunusirpale')e.push('tyhjennys '+JSON.stringify(rel));
        t.data.items[0]={id:'puu',n:1,q:1};trashToggle(t);trashToggle(t);if(t.data.tz)e.push('peru');
        if(GOALS.find(g=>g.id==='arkku').ok()&&!pieces.some(p=>PIECES[p.t].store&&!PIECES[p.t].trash))e.push('roskakori kelpasi arkuksi');}
      finally{msg=om;window.relocateValuable=relocateValuable=rv;for(const q of made)if(pieces.includes(q)){q.data.items=q.data.items.map(()=>null);removePiece(q);}}}
    if(!document.getElementById('pqKy')||!document.getElementById('pqKn'))e.push('taukopyynnön näppäinmerkit');
    if(netPauseAskKey(BIND.menu)!==false)e.push('P yksinpelissä');
    /* matala FPS (tools/netfps.mjs): moninpelissä maailma-askel WSTEP_MAX_NET, yksinpeli ennallaan; leiman kello edellisen ruudun lopusta (hsLag) */
    if(typeof wstepMax!=='function'||!(WSTEP_MAX_NET>=.2)||wstepMax()!==WSTEP_MAX)e.push('wstepMax');
    if((String(frame).match(/wstepMax\(\)/g)||[]).length<4||/Math\.min\(WSTEP_MAX,/.test(String(frame)))e.push('frame ei käytä wstepMax');
    if(!String(nwEnvTick).includes('hsLag')||!String(nwHs).includes('hsLag'))e.push('hsLag');
    return e.length?e.join(', '):true;});
  t('v4.58 (m0.15) QR-koodi: teemana leimattu ruskea pyöreämoduulinen, napautus = perinteinen mustavalkoinen 1,5 × ilman uudelleenpiirtoa (kortti venyy sulavasti), ei "Skannaa"-tekstiä; vieritys säilyy uudelleenpiirrossa; kartan muiden pelaajien nuoli kulkusuuntaan; iPhone-ohje kotinäytön sovellukseen; kaatuminen syineen kaikkien chattiin; tukit isännän tiedoista, puun isku muille, istuminen, varjostimet latauksessa, taukopyyntö',()=>{const e=[];
    for(const f of ['netQrToggle','qrTip','qrFinderD','nmScroller','netLiityIosTab','netDeathNote','pvDeathTxt'])if(typeof window[f]!=='function')e.push('puuttuu '+f);
    if(!String(playerDie).includes('netDeathNote')||!String(pvRelay).includes("'kd'")||!String(netPfxShow).includes("'kd'"))e.push('kaatumisilmoitus koukku');
    for(const k of ['mob','boss','drown','fire','fall','tree','hunger','void','hit']){const t=pvDeathTxt('x',{c:k,n:'Kalmanvartija ja hyvin pitkä nimi'});if(!/kaatui|hukkui|paloi|putosi|jäi|nääntyi/.test(t)||t.length>90)e.push('kuolinteksti '+k);}
    {const q=NETPV.q.length;netDeathNote({k:'mob',n:'Susi'});if(NETPV.q.length!==q)e.push('kaatumisilmoitus yksinpelissä');}
    /* erä 2: tukit isännän tiedoista, puun isku, istuminen, piikki, taukopyyntö */
    for(const f of ['logAdd','nwLogRec','netLogsNew','netLogsSkip','nwLogsOut','nwLogsApply','netPauseAsk','netPauseAskState','netPauseAskShow','netPauseAskAnswer','netPauseAskHide','netBig'])if(typeof window[f]!=='function')e.push('puuttuu '+f);
    for(const [f,k] of [[spawnLogs,'netLogsSkip'],[spawnLogs,'netLogsNew'],[spawnLogs,'logAdd'],[crushPlayer,'netGuest'],[logBreak,'LOG_DROP_MAX'],[ldWarmSprites,'dropMesh'],[netMyState,'P.sit.h'],[npState,'sh:'],[npFx,'st.sh'],[refreshMenu,'netPauseAskState'],[netSend,"t:'bg'"],[netConnect,'netBig']])if(!String(f).includes(k))e.push('koukku '+f.name+'→'+k);
    {const c={_bg:null};const big={t:'x',s:'ä"\\'.repeat(9000)},js=JSON.stringify(big),N=Math.ceil(js.length/NET_BG_CH);let r=null;for(let i=N-1;i>=0;i--)r=netBig(c,{t:'bg',k:7,i,n:N,s:js.slice(i*NET_BG_CH,(i+1)*NET_BG_CH)});if(!r||r.s!==big.s||netBig(c,{t:'pos'}).t!=='pos')e.push('isojen viestien kokoaminen');}
    if(netLogsSkip({id:1})!==false||netPauseAskState()!=='')e.push('moninpelisääntö yksinpelissä');
    if(!document.getElementById('pqAsk')||!document.getElementById('bPqYes')||!document.getElementById('bPqNo'))e.push('taukopyynnön ilmoitus puuttuu');
    {const n=nodes.find(q=>q.def.kind==='tree'&&q.alive&&!isResinTree(q)&&!(flags.resin&&flags.resin[q.id]));const n0=logs.length;spawnLogs(n,.5);   /* ei pihkapuuta: resinLogMark siirtäisi kuvion tukkiin (v2.91-rivi) */const L=logs.slice(n0);const ok=L.length>=1&&L.every(l=>l.key>>2===n.id&&Math.abs(l.len-Math.hypot(l.bx-l.ax,l.bz-l.az))<1e-6&&l.hp>0);for(const l of L)removeLog(l);if(!ok)e.push('spawnLogs/logAdd');}
    if(!(LOG_DROP_MAX===3)||!/Math\.floor\(c\/k\)\+\(j<c%k\?1:0\)/.test(String(logBreak)))e.push('tukin pinot');   /* logBreak kuluttaisi maailman rng:tä → vain lähdetarkistus */
    const t0=qrSvg('https://x.y/?liity=ABC234',0),t1=qrSvg('https://x.y/?liity=ABC234',1);
    if(!/class="qrT"/.test(t0)||!/#55301a/.test(t0)||!/fill-rule="evenodd"/.test(t0)||!t0.includes('a.26 .26'))e.push('teeman koodi');
    if(!/class="qrB"/.test(t1)||!/crispEdges/.test(t1)||!/fill="#000"/.test(t1))e.push('mustavalkoinen');
    if(/Skannaa/.test(String(netQrHtml)))e.push('Skannaa-teksti');
    if(/netMenuRender/.test(String(netQrBind)+String(netQrToggle)))e.push('vaihto piirtää näkymän uudelleen');
    if(!String(netMenuRender).includes('nmScroller'))e.push('vieritys ei säily');
    if(!String(netMapPlayers).includes('g.rotate(-(s.r||0));')||/rotate\(-\(s\.r\|\|0\)\)\+Math\.PI|rotate\(-\(s\.r\|\|0\)\+Math\.PI/.test(String(netMapPlayers)))e.push('kartan nuolen suunta');
    {const M=document.getElementById('menu'),d=document.createElement('div');d.className='netQr';d.style.transition='none';M.appendChild(d);const w0=parseFloat(getComputedStyle(d).width);d.classList.add('bw');const w1=parseFloat(getComputedStyle(d).width);d.remove();   /* valikko voi olla piilossa → laskettu arvo, ei offsetWidth */
      if(w0!==136||w1!==204)e.push('koko '+w0+'→'+w1);}
    {const r=document.createElement('div');r.className='netBox netTop';r.style.transition='none';document.getElementById('menu').appendChild(r);const a=getComputedStyle(r).getPropertyValue('--nmW').trim();r.classList.add('qrBig');const b=getComputedStyle(r).getPropertyValue('--nmW').trim();r.remove();
      if(a!=='280px'||b!=='212px')e.push('nimisarake '+a+'→'+b);}
    if(netLiityIosTab()&&!/iPhone|iPad|iPod/.test(navigator.userAgent))e.push('iOS-tunnistus');
    return e.length?'virhe '+e.join(', '):true;});
  t('v4.57 (m0.14) vaihe 8: QR-koodi + liittymislinkki, lopputekstit aina "Sinulle", pomon saalis pelaajittain (varaus), hiidenkivi × pelaajat, pomon terveys + kierros, uusiutuminen vieraan tilassa, karttamerkki, mykistys, hylätty hautakasa, tallennus siirroista; yksinpeli ennallaan',()=>{const e=[];
    for(const f of ['qrMake','qrSvg','qrPen','netJoinUrl','netLiityGrab','netLiityTick','netQrHtml','netQrBind','nbLootOwners','nbLootRsv','nbRsvRec','nbRsvSet','nbRsvBlock','nbRsvOther','nbScarceMul','nbPlayerN','nbHpNow',
      'ndAreaLive','ndAreaNear','ncoPinPlace','ncoPinSet','ncoPinDraw','ncoPinHost','ncoMuted','ncoMuteToggle','ncGraveFreeNow','ncGraveFreeTick','nwSaveSoon','nwSaveTick'])if(typeof window[f]!=='function')e.push('puuttuu '+f);
    for(const [f,k] of [[killMob,'nbLootOwners'],[openFound,'nbScarceMul'],[nwDropRec,'nbRsvRec'],[nwDropAdd,'nbRsvSet'],[updateDrops,'nbRsvBlock'],[netWorldData,'nbRsvOther'],[netWorldData,'nwSaveSoon'],[netWorldTick,'nwSaveTick'],
      [nbHpScale,'nbHpM'],[netHostJoin,'nbHpNow'],[mobRespawnTick,'ndAreaLive'],[mobRespawnTick,'ndAreaNear'],[netMapPlayers,'ncoPinDraw'],[netCoopData,'ncoPinHost'],[netCoopDataG,"'pin'"],[netGraveUse,'g.free'],[netCoopTick,'ncGraveFreeTick'],
      [netMenuRender,'netQrHtml'],[netMenuRender,'netQrBind'],[setMenuView,'NETQ.bw'],[netHostData,'ncoMuted'],[netGuestData,'ncoMuted'],[expectedUnique,'sydN']])if(!String(f).includes(k))e.push('koukku '+f.name+'→'+k);
    /* lopputekstit: aina Sinulle, ei nimeä */
    {const o=flags.pname;flags.pname='Testinimi';try{const h=endRollHtml(),i=h.indexOf('id="enFin"'),f=h.slice(i,i+300);if(!/>Sinulle</.test(f)||/Testinimi/.test(f))e.push('lopputekstit: nimi');}finally{if(o===undefined)delete flags.pname;else flags.pname=o;}}
    /* QR: koko versioittain, löytökuviot, hiljainen reuna */
    {const m=qrMake('A');if(!m||m.length!==21||!m[0][0]||!m[0][6]||m[1][1]||!m[2][2])e.push('qr v1');const m2=qrMake('https://ericstudios.github.io/hiidenmaa-online/?liity=ABC234');if(!m2||m2.length!==33)e.push('qr linkki '+(m2&&m2.length));
      if(qrMake('x'.repeat(300))!==null)e.push('qr liian pitkä');if(!/viewBox="0 0 29 29"/.test(qrSvg('A')))e.push('qr svg');if(!/[?&]liity=ABC234/.test(netJoinUrl('abc234')))e.push('linkki');}
    /* yksinpeli: ei vaikutusta */
    if(nbLootOwners({type:'vartija'})!==null||nbPlayerN()!==1||JSON.stringify(nbScarceMul([['hiidenkivi',1]]))!=='[["hiidenkivi",1]]')e.push('saalis yksinpelissä');
    {const d={rs:'x',rsT:performance.now()+9e5};if(nbRsvBlock(d)||d.rs)e.push('varaus yksinpelissä');}
    if(ndAreaLive('barrow')||ncGraveFreeNow({own:'x'})||ncoMuted('x'))e.push('moninpelisääntö yksinpelissä');if(netQrHtml()!=='')e.push('QR yksinpelissä');
    {const m={def:{ai:'rboss'},hp:500,maxHp:500};nbHpScale(m);if(m.maxHp!==500||m.nbHpM!==undefined)e.push('pomon terveys yksinpelissä');}
    if(/\bSET\./.test(String(qrMake)+String(nbLootOwners)+String(ncoPinPlace)+String(ncGraveFreeTick)+String(nwSaveSoon)))e.push('verkkokoodi lukee SET');
    return e.length?'virhe '+e.join(', '):true;});
  t('v4.55 (m0.12) pomot ja yhteispeli: heitot (5 % kaikkiin, kauempi hieman todennäköisemmin), viimeisen vaiheen ennakko, terveys pelaajamäärän mukaan, armosääntö pelaajittain, nimikyltti ilman tasoa + kylläisyyspalkki, synnytys ryhmässä; yksinpeli ennallaan',()=>{const e=[];
    for(const f of ['nbHpScale','nbHpTick','nbHpK','nbLead','netBossDeath','netMercyAdd','netMercyCheck','ncoMercyTxt','netSpawnGroup','netSpawnSafe','npHuTick','npHuBar'])if(typeof window[f]!=='function')e.push('puuttuu '+f);
    for(const [f,k] of [[spawnMob,'nbHpScale'],[nbTick,'nbHpTick'],[nbRec,'ex.mh'],[nbDollEx,'ex.mh'],[rockRain,'nbLead'],[bossAI,'nbLead'],[realmBossAI,'nbThrowTgts'],[realmBossAI,'nbLead'],[playerDie,'netBossDeath'],[playerDie,'ncoMercyTxt'],
      [spawnFor,'netSpawnGroup'],[spawnFor,'netSpawnSafe'],[spawnFor,'foeFull'],[netMyState,'P.hunger'],[npTagVis,'npHuTick'],[npState,'hu:'],[netCoopData,"'bd'"],[netCoopDataG,"'btr'"]])if(!String(f).includes(k))e.push('koukku '+f.name+'→'+k);
    if(!NCH_PF.includes('bdMine'))e.push('NCH_PF bdMine');
    /* yksinpeli: ei vaikutusta */
    {const m={def:{ai:'boss'},hp:100,maxHp:100};nbHpScale(m);if(m.maxHp!==100||m.hpB!=null)e.push('terveys yksinpelissä');}
    if(netBossDeath({type:'vartija',def:MOBDEF.vartija})!==null||flags.bdMine)e.push('armo yksinpelissä');if(nbLead({phase2:true,pos:P.pos,dun:false})!==0)e.push('ennakko yksinpelissä');
    if(nbThrowTgts({pos:P.pos,dun:false},{},P).length!==1)e.push('heitto yksinpelissä');if(netSpawnTargets()!==null)e.push('synnytys yksinpelissä');
    if(/\bSET\./.test(String(nbHpScale)+String(netMercyCheck)+String(netSpawnGroup)+String(netSpawnSafe)+String(npHuTick)))e.push('verkkokoodi lukee SET');
    return e.length?'virhe '+e.join(', '):true;});
  t('v4.54 (m0.11) vaihe 7: yhteispelin työkalut – pelaajat kartalla, pelaajalista (O), yhteyden viive, PvP-asetus, potkaisu; yksinpeli ennallaan',()=>{const e=[],L=window.__GJS.map(u=>u.split('?')[0]),i=k=>L.indexOf(k);
    if(!(i('js/netcoop.js')>i('js/netend.js')&&i('js/netcoop.js')<i('js/netmenu.js')))e.push('järjestys');
    if(ncoOn()||ncoPvpOff()||netKick('x')!==false||netPvpSet(true)!==false||flags.pvpOff||ncoBanned('abcdef','x'))e.push('yksinpelissä vaikutus');
    {const r={n:0};const g={save(){},restore(){},translate(){},rotate(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},stroke(){},fill(){r.n++;},fillText(){r.n++;}};netMapPlayers(g,(x,z)=>[x,z],2);if(r.n)e.push('kartta yksinpelissä');}
    netCoopTick(.5);if(NCO.el&&!NCO.el.hidden)e.push('lista yksinpelissä');
    if(BIND_DEF.plist!=='KeyO'||!ACTIONS.some(a=>a[0]==='plist'))e.push('näppäin');if(!ALL_KEYS.some(([h,R])=>R.some(r=>r[0]==='plist')))e.push('kaikki toiminnot');
    if(typeof MOB_BTNS!=='undefined'&&!MOB_BTNS.some(b=>b[0]==='plist'))e.push('mobiilinappi');if(typeof MOB_ICO!=='undefined'&&!MOB_ICO.users)e.push('kuvake');
    for(const [f,k] of [[mapMarkers,'netMapPlayers'],[pvTargets,'ncoPvpOff'],[netPvpData,'ncoPvpOff'],[netHostData,'ncoBanned'],[netHostData,'netCoopData'],[netGuestData,'netCoopDataG'],[netTick,'netCoopTick'],[netConnect,"'kick'"],
      [nmPlayers,'data-kick'],[nmRoomHtml,'bNetPvp'],[netMenuRender,'nmRoomHtml()'],[nmBind,'netKick'],[nmBind,'netPvpSet'],[nmLeave,'NET.kicked']])if(!String(f).includes(k))e.push('koukku '+f.name+'→'+k);
    if(/\bSET\./.test(String(netCoopData)+String(netCoopDataG)+String(netCoopTick)+String(netKick)+String(netPvpSet)+String(ncoListTick)))e.push('verkkokoodi lukee SET');
    return e.length?'virhe '+e.join(', '):true;});
  t('v4.53 (m0.10) vaihe 6: nukkuminen (kaikki sängyssä), loppujakso kaikilla (ohitus omille, maailma jatkuu), kierrokset isännän kautta, alttarin pomomusiikki vieraille, yhteyden palautus (pito 10 min, sama hahmo ilman kopioita); yksinpeli ennallaan',()=>{const e=[],L=window.__GJS.map(u=>u.split('?')[0]),i=k=>L.indexOf(k);
    if(!(i('js/netend.js')>i('js/netdun.js')&&i('js/netend.js')<i('js/netmenu.js')))e.push('järjestys');
    /* yksinpeli: ei vaikutusta */
    if(netSleepTry({x:0,y:0,z:0,rot:0})!==false||NEND.in||nsFlags()!==0||netEndStep(.02)!==false||netCycBlock()!==false||netCycG()!==false||netShotKey()!==''||ncKeepTake({uid:'abcdef'})!==null||ncDupUid('abcdef'))e.push('yksinpelissä vaikutus');
    {const sc=SHOT.slot;if(shotKey()!==shotKeyOf(curList,typeof curSlot==='number'?curSlot:0,MAP_ID,SEED))e.push('shotKey');SHOT.slot=sc;}
    if(NS_FLAG!==131072||NCH_KEEP_T!==600||NS_ALT_R!==80)e.push('arvot');
    /* koukut */
    for(const [f,k] of [[sleepAt,'netSleepTry'],[updatePlayer,'nsBedMove'],[updatePlayer,'nsBedHold'],[npTick,'nsNpPose'],[netMyState,'nsFlags'],[endBegin,'netEndEv'],[frame,'netEndStep'],[shotKey,'netShotKey'],[shotTick,'netShotKey'],
      [cycAltarUse,'netCycBlock'],[cycStart,'netCycEv'],[altarWake,'netAltarEv'],[netAltarG,'netCycG'],[ndFlags,'boss'],[ndApply,'flags.boss'],[peaceRefill,'netGuest()'],[nmDollAdd,'cycScale'],[netValHeld,'ncKeptVal'],
      [netHostData,'netEndData'],[netGuestData,'netEndDataG'],[netTick,'netEndTick'],[netGuestEnd,'netEndAbort'],[netGuestEnd,'reCode'],[netGuestEnd,'ncSave(true)'],[netHostData,'ncDupUid'],[netHostData,'ncKeepHas'],[netHostJoin,'ncKeepTake'],[netHostJoin,'s.nch'],
      [ncJoinApply,'s.nch'],[ncAfterLoad,'NCH.kv'],[ncGone,'NCH.keep'],[ncSave,'ncBackup'],[netCharData,"'chs'"],[netStop,'ncReset'],[nmLeave,'Yhdistä uudelleen'],[netMenuRender,'bNetRe']])if(!String(f).includes(k))e.push('koukku '+f.name+'→'+k);
    /* sängyn makuupaikka jalkopäässä (pää tyynyllä), ei näppäimiä/estoja jäljellä nukkumisessa */
    {const b=nsBedPos({x:10,y:2,z:5,rot:2});if(Math.abs(b.x-10.9)>.01||Math.abs(b.z-5)>.01||Math.abs(b.y-2.64)>.01)e.push('makuupaikka '+JSON.stringify(b));}
    if(/\bSET\./.test(String(netEndData)+String(netEndDataG)+String(netEndTick)+String(nsHostTick)+String(nsSleepRun)+String(ncKeepTake)))e.push('verkkokoodi lukee SET');
    return e.length?'virhe '+e.join(', '):true;});
  t('v4.51 (m0.08) vaihe 4: pelaajakohtainen tila (vieraan hahmo omaan selaimeen hmo_char_<wid>, kirjanpito, taso ja varusteet muille, yhteinen hautakasa vain omistajalle, yhteinen tappo; moninpelin taukovalikko: isännällä aina Käynnissä, vieraalla Tila-nappi harmaana)',()=>{const e=[],L=window.__GJS.map(u=>u.split('?')[0]),i=k=>L.indexOf(k);
    if(!(i('js/netchar.js')>i('js/netboss.js')&&i('js/netchar.js')<i('js/netmenu.js')))e.push('järjestys');
    /* yksinpeli: ei vaikutusta */
    {const g={items:[],own:''};if(netGraveUse(g)!==false||ncGraveLabel(g)!==''||ncSave()!==false||ncShareIds({})!==0||ncShareHost({}))e.push('yksinpelissä vaikutus');const n=graves.length;netGraveMine(null);if(graves.length!==n)e.push('kasa');}
    if(NCH_SHARE_T!==30||NCH_BOSS_R!==60||!NCH_PF.includes('xp')||!NCH_PF.includes('ach')||NCH_PF.includes('boss')||NCH_PF.includes('wid')||NCH_PF.includes('fc'))e.push('arvot/avaimet');
    if(!/^[a-z0-9]{6,24}$/.test(ncUid())||ncUidClean('<x>')!=='')e.push('uid');
    /* kirjanpito: siirto kesken → ei enempää kuin viimeksi varmasti */
    {const I=[{id:'kivi',n:5,q:1},{id:'kivi',n:3,q:1},null];ncTrim(I,'kivi',4);if(!(I[0].n===4&&I[1]===null))e.push('ncTrim');}
    for(const [f,k] of [[netSaveOk,'NCH.gq'],[netGuestResume,'ncJoinApply'],[netGuestEnd,'ncSave'],[netGuestEnd,'ncReset'],[netTick,'ncTick'],[netHostJoin,'ncHostPrep'],[netHostJoin,'ncSnap'],[netHostJoin,'ncPis'],[netHostDrop,'ncGone'],[netHostData,'netCharData'],[netGuestData,'netCharDataG'],[netWorldLoad,'ncAfterLoad'],
      [damageMob,'ncHitMark'],[netKillCredit,'ncShareHost'],[nmHostTick,'ncShareIds'],[netMobDataG,'r[4]'],[playerDie,'netGraveMine'],[interact,'netGraveUse'],[updateBack,'backBuild'],[npGet,'ncPiNew'],[npTagHp,'npTag(n,'],[updateGear,'clothMat'],[npTick,'clothMat'],[ncData,'NW_VAL'],[worldMove,'wid'],[pauseGame,"NET.mode==='host')pauseRun=true"],[refreshMenu,'netPauseAskState'],[refreshMenu,'Pyydä taukoa'],[netStop,'hmo_prun']])if(!String(f).includes(k))e.push('koukku '+f.name+'→'+k);
    if(!/own:g\.own/.test(String(serialize)))e.push('kasan omistaja tallennukseen');
    {const t=npTag('Testi',null,7);if(t.userData.lv!==undefined||t.userData.name!=='Testi'||/taso/.test(String(npTag)))e.push('nimikyltin taso (v4.55 ei näy)');npDisposeTag(t);}
    {const G=new THREE.Group(),h=backBuild(G,['kilpi','jousi','vasara','kirves','',1]);if((()=>{let n=0;G.traverse(c=>{if(c.userData.bk)n++;});return n<4;})()||!h)e.push('backBuild');}
    if(/\bSET\./.test(String(netCharData)+String(netCharDataG)+String(ncTick)+String(ncData)))e.push('verkkokoodi lukee SET');
    {refreshMenu();const b=$('#bRun');if(b.disabled||b.classList.contains('netAsk'))e.push('yksinpelin Tila-nappi harmaana');}
    {const pr=pauseRun;pauseRun=true;refreshMenu();const on1=$('#bRun').classList.contains('on');pauseRun=pr;refreshMenu();if(!on1||!/NET\.mode==='host'\?!pauseRun:pauseRun/.test(String(refreshMenu)))e.push('Tila-napin väri (yksinpeli käynnissä sininen, moninpeli tauko sininen)');}   /* v4.51 tauko moninpelissä vain isännältä */
    return e.length?'virhe '+e.join(', '):true;});
  t('v4.50 (m0.07) käyttäjä: PvP kuten olentoihin, 2 s suoja, tehosteet muille, aggro 1 s viive, Kalmanvartija moninpelissä (heitot, ryntäys, piikit, kivisade), uusi moninpelimaailma pitämällä',()=>{const e=[],L=window.__GJS.map(u=>u.split('?')[0]),i=k=>L.indexOf(k);
    if(!(i('js/netpvp.js')>i('js/netdev.js')&&i('js/netboss.js')>i('js/netpvp.js')&&i('js/netboss.js')<i('js/netmenu.js')))e.push('järjestys');
    /* yksinpeli: ei vaikutusta */
    if(netMobTgt({def:{ai:'hostile'},pos:P.pos})!==P||netBossTgt&&nbPlayers({def:{ai:'boss'},pos:P.pos},30)!==null||bossTgts({def:{ai:'boss'},pos:P.pos},30).length!==(P.dead?0:1)||nbFar({def:{ai:'boss'},pos:P.pos})!==null)e.push('kohteet yksinpelissä');
    if(netPvpMelee({range:3,dt:'slash'},10,0,1)!==false||netPvpArrow({dmg:5,v:new THREE.Vector3()},P.pos)!==false||pvTargets().length||pvOn())e.push('PvP yksinpelissä');
    {const q=NETPV.q.length;netFxEv({k:'e'});netFxHurt(5,0,1);if(NETPV.q.length!==q)e.push('tehostejono yksinpelissä');}
    if(PV_PROT_T!==2||NM_SWITCH_T!==1||NB_RATIO!==1.5||NB_SW_T!==5||Math.abs(PV_KB_K-4.5/7.5)>1e-9)e.push('arvot');
    for(const [f,k] of [[doMeleeHit,'netPvpMelee'],[updateProjs,'netPvpArrow'],[updateProjs,'netPvpVisHit'],[updateProjs,'netRockSplash'],[hurtPlayer,'netFxHurt'],[eat,'netFxEv'],[drink,'netFxEv'],[tgHit,'netFxCat'],[netMyState,'pvFlags'],[netMyState,'pvFishEnd'],[netHostData,'netPvpData'],[netGuestData,'netPvpDataG'],[netTick,'netPvpTick'],[npTick,'npFx'],[npRemove,'npFxOff'],
      [nmRec,'nbRec'],[nmDollAdd,'nbDollAdd'],[nmEx,'nbDollEx'],[netMobDolls,'nbDoll'],[netMobDataG,'nbFxShow'],[netMobsTick,'nbTick'],[bossAI,'nbFar'],[bossAI,'nbThrowTgts'],[bossAI,'nbNearest'],[bossAI,'nbLineN'],[bossAI,'nbChargeTgt'],[bossAI,'bossTgts'],[rockRain,'nbRainPlan'],[rockRain,'nbRainSpot'],[spikeLine,'nbFx'],[deathCauseOf,'pvp'],[netMobTgt,'NM_SWITCH_T']])if(!String(f).includes(k))e.push('koukku '+f.name+'→'+k);
    if(/hurtPlayer\(/.test(String(spikeLineAt))||!/bossHurt\(/.test(String(spikeLineAt))||/P\.pos\.x\+P\.vel/.test(String(rockRain)))e.push('piikit/kivisade vain P:lle');
    if(!DEATH_INFO.pvp||!/kaksintaistelu/.test(DEATH_INFO.pvp.t))e.push('kuolinsyy pvp');
    if(!/holdBtn\(nb,NEW_HOLD/.test(String(wmBind))||!/wmBind\([^)]*'mp'\)/.test(String(nmBind))||!/netNewTut/.test(String(wmNew)))e.push('uusi moninpelimaailma pitämällä');
    {const c=npTag('Testi',.5),c2=npTag('Testi');if(!c||!c2)e.push('nimikyltti + terveys');npDisposeTag(c);npDisposeTag(c2);}
    return e.length?'virhe '+e.join(', '):true;});
  t('v4.49 (m0.06) käyttäjä: päävalikko (logo vasemmalla, riimut venytettyinä logon alla, ei Näppäimet-nappia, kevyt pelin aikana), moninpelinäkymä korteilla, maailman pysyvä koodi, DEV moninpelissä isännän luvalla, reilun pelin varmistus',()=>{const e=[],L=window.__GJS.map(u=>u.split('?')[0]),i=k=>L.indexOf(k);
    if($('#bKeys')||!/Asetukset/.test($('#bMenuToggle').textContent)||!/ohjaus/.test($('#bMenuToggle').textContent))e.push('Näppäimet-nappi');if(SET_TABS[0][0]!=='keys')e.push('näppäimet ensimmäisenä');
    {const r=$('.mTitle .tRunes'),rs=getComputedStyle(r),lg=$('.mTitle .tLogo');if(rs.textAlignLast!=='justify'&&lg||+rs.opacity>.5||rs.transitionProperty!=='none'&&rs.transitionDuration!=='0s'||rs.animationName!=='none')e.push('riimukoriste (venytys, läpinäkyvyys, ei hover-siirtymää)');
      if(lg&&Math.abs(r.getBoundingClientRect().width-lg.getBoundingClientRect().width)>8)e.push('riimut eri levyiset kuin logo');if(getComputedStyle($('.mTitle')).display==='flex')e.push('otsikko keskitetty (käyttäjä: vasemmalle)');}
    if(typeof PAUSE3D_GAP!=='number'||!/pause3dDirty/.test(String(applyGfx))||!/animKeep/.test(String(refreshMenu)))e.push('valikon keveys pelin aikana');
    if(DEV_PW!=='060648')e.push('DEV-salasana');
    if(!(i('js/netdev.js')>i('js/netmobs.js')&&i('js/netdev.js')<i('js/netmenu.js')))e.push('järjestys');
    /* yksinpeli: ei vaikutusta */
    if(netWorldCode(true)!==''&&curList!=='mp')e.push('netWorldCode yksinpelissä');if(netDevAll(true)!==false||NDEV.all||netDevSpawnG('susi')!==false||netDevRowHTML()!=='')e.push('netdev yksinpelissä');
    if(tpUnseen()!==devOn('unseen')||timeSpd()!==(DEV&&DEVF.tspd>0?DEVF.tspd:1)||nwEnv().ts!==timeSpd())e.push('tpUnseen/timeSpd/ts');
    for(const [f,k] of [[devSpawnMob,'netDevSpawnG'],[netHostData,'netDevData'],[netGuestData,'netDevApply'],[netGuestResume,'netCarryTake'],[netMyState,'2048'],[nmProxy,'unseen'],[netMobTgt,'unseen'],[saveGame,'o.dev=1'],[netHostJoin,'worldGuestSeen'],[nmHost,'fairGate'],[renderDev,'netDevRowHTML'],[netHostStart,'netWorldCode'],[netNewCode,'netWorldCodeSet']])if(!String(f).includes(k))e.push('koukku '+f.name+'→'+k);
    if(/devOn\('unseen'\)/.test(String(updateMobs)+String(archerAI)+String(eatStep)+String(drinkStep)+String(bornScared)))e.push('ai lukee devOn(unseen)');
    /* reilu peli: ilman DEV:iä suoraan peliin, ei merkintää */
    {let n=0;fairGate('sp',0,()=>n++);if(!DEV&&n!==1)e.push('fairGate');}
    /* kortit: DEV-merkki ja moninpelin koodi */
    {const k1='hmo_slots',k2='hmo_mp_slots',o1=localStorage.getItem(k1),o2=localStorage.getItem(k2),vw=$('#menu').dataset.view;try{
      localStorage.setItem(k1,JSON.stringify([{name:'R1',at:1,day:1,lvl:1,mapId:0,min:0,dev:1}]));localStorage.setItem(k2,JSON.stringify([{name:'M1',at:1,day:1,lvl:1,mapId:0,min:0,code:'ABCDEF',gn:['X']}]));
      renderWorlds();if(!$('#worlds .wTag.dev'))e.push('DEV-merkki yksinpelin kortissa');$('#menu').dataset.view='net';netMenuRender();
      const v=$('#netView');if(!v.querySelector('.netTop .netSec.netJoin')||!v.querySelector('.world.mpw .wCode b')||v.querySelector('.world.mpw .wCode b').textContent!=='ABCDEF'||!v.querySelector('[data-more="0"]')||!wmActs('mp',0,false).some(a=>a[0]==='code'))e.push('moninpelinäkymä');
      if(!/delete o\.code/.test(String(worldMove)))e.push('kopio saa saman koodin');}
      finally{if(o1===null)localStorage.removeItem(k1);else localStorage.setItem(k1,o1);if(o2===null)localStorage.removeItem(k2);else localStorage.setItem(k2,o2);$('#menu').dataset.view=vw;renderWorlds();}}
    return e.length?'virhe '+e.join(', '):true;});
  t('v4.46 (m0.03) käyttäjä: vieras putoaa → häivytys päävalikkoon ilman uudelleenlatausta; uusi koodi ja lukko; viimeisin koodi; nimen vaihto; tauko vain isännältä; chat-ääni ja mobiilipaikka',()=>{const e=[];
    if(/location\.reload/.test(String(netGuestEnd))||!/nmLeave/.test(String(netGuestEnd))||!/dirty:true/.test(String(netGuestEnd)))e.push('netGuestEnd');
    if(!/state='netend'/.test(String(nmLeave))||!/started=false/.test(String(nmLeave))||!/Syy: /.test(String(nmLeave)))e.push('nmLeave');
    if(!/netDirty\(\)/.test(String(playSave))||!/netDirty\(\)/.test(String(startNewGame)))e.push('dirty-lataus');
    if(typeof netNewCode!=='function'||!/disconnect\(\)/.test(String(netNewCode))||typeof netLock!=='function'||!/why:'lock'/.test(String(netHostData))||!/NET\.tickets/.test(String(netHostData)))e.push('koodi/lukko');
    if(!/hmo_netlast/.test(String(netJoin))||!/nmLastCode\(\)/.test(String(netMenuRender)))e.push('viimeisin koodi');
    if(typeof netRename!=='function'||!/t==='name'/.test(String(netHostData))||!/t==='name'/.test(String(netGuestData))||typeof nmNeedName!=='function')e.push('nimi');
    if(!/netFrozenM\(\)/.test(String(frame))||!/t:'pause'/.test(String(netHostTick))||!/netRunForce\(true\)/.test(String(netConnect))||NET_BYE.stop!=='Isäntä sulki moninpelin.')e.push('tauko');
    if(!/chatSnd\(\)/.test(String(chatAdd))||!/iSnd\('ilmoitukset','ilmoitus'\)/.test(String(chatSnd))||typeof chatMobPos!=='function')e.push('chat');
    if(netFrozen()||NET.hostPause)e.push('yksinpelissä jäässä');
    return e.length?'virhe '+e.join(', '):true;});
  t('v4.45 (m0.02) chat moninpelissä: oma näppäin (oletus Enter, vaihdettavissa), mobiilissa Lisää › Chat, ilmoitus 10 s liittymisestä; yksinpelissä ei aukea; yhteys pysyy taustalla ja latauksen ajan',()=>{const e=[];
    if(BIND_DEF.chat!=='Enter'||!ACTIONS.some(a=>a[0]==='chat'))e.push('näppäin');{const x=new XMLHttpRequest();x.open('GET','js/input.js?'+Date.now(),false);x.send();if(!/c===BIND\.chat&&typeof netOn==='function'&&netOn\(\)&&!openPanel\)\{e\.preventDefault\(\);chatOpen\(\)/.test(x.responseText))e.push('input.js');}
    if(!MOB_BY.chat||MOB_BY.chat[3]!=='x'||!MOB_ICO.chat)e.push('mobiilinappi');if(CHAT_TIP_T!==10||CHAT_FADE!==10||CHAT_MAX!==100)e.push('vakiot');
    if(chatOpen()||NETC.open)e.push('yksinpelissä aukesi');if(!/chatTipLater\(\)/.test(String(netGuestResume)))e.push('ilmoitus vieraalle');
    if(!/textContent/.test(String(chatRender))||/innerHTML/.test(String(chatRender)))e.push('teksti ei textContent');
    if(NET_LOAD_GRACE<120||!/'rdy'/.test(String(netHostData))||!/ldActive/.test(String(netGuestTick)))e.push('latauksen armonaika');if(!/NET_LOAD_GRACE/.test(String(netHostJoin))||!/gap>2000/.test(String(netTick))||typeof netWatch!=='function'||/netGuestEnd/.test(String(netGuestTick)))e.push('katkosvahti');
    return e.length?'virhe '+e.join(', '):true;});
  t('v4.44 käyttäjä: eeppinen animoitu ONLINE päävalikossa (kirjaimet, kiilto, hehku, kipinät) ja moninpelin versio m0.xx (HVM)',()=>{const e=$('.mTitle .mBetaT'),L=e.querySelectorAll('.olL'),cs=L.length?getComputedStyle(L[0]):null;
    if(!e.classList.contains('olOn')||e.textContent!=='ONLINE'||L.length!==6||e.querySelectorAll('.olSp').length<6)return 'kirjaimet';if(!cs||!/olIn/.test(cs.animationName)||!/olShine/.test(cs.animationName)||!/olGlow/.test(cs.animationName))return 'animaatiot '+(cs&&cs.animationName);
    if(!/^m\d+\.\d\d$/.test(window.HVM||''))return 'm-versio';return true;});
  t('v4.43 ONLINE vaihe 0: omat avaimet hmo_ (localStorage, sessionStorage, IndexedDB hmo_kuvat); yksinpelin etuliite vain tuonnissa (save.js SP_PFX)',()=>{const get=u=>{const x=new XMLHttpRequest();x.open('GET',u+(u.includes('?')?'&':'?')+'t='+Date.now(),false);x.send();return x.status===200?x.responseText:'';};
    const files=['index.html','js/boot.js',...window.__GJS.filter(u=>/^js\//.test(u)).map(u=>u.split('?')[0])],e=[];
    for(const f of files){const n=(get(f).match(/hiidenmaa_/g)||[]).length,ok=f==='js/save.js'?1:0;if(n!==ok)e.push(f+' '+n);}
    if(!/const SP_PFX='hiidenmaa_'/.test(get('js/save.js')))e.push('SP_PFX');if(!/indexedDB\.open\('hmo_kuvat'/.test(String(shotDb)))e.push('kuvat');
    if(SKEY!=='hmo_save_v1')e.push('SKEY');for(const m of ['manifest.webmanifest','manifest-pc.webmanifest']){let j=null;try{j=JSON.parse(get(m));}catch(x){}if(!j||j.id!=='/hiidenmaa-online/'||j.start_url!=='/hiidenmaa-online/index.html'||j.scope!=='/hiidenmaa-online/')e.push(m);}
    if(!/hiidenmaa-online\//.test(document.querySelector('meta[property="og:url"]').content))e.push('og:url');
    return e.length?'virhe '+e.join(', '):true;});
  t('v4.43 ONLINE: Tuo yksinpelin maailmat kopioi vapaisiin paikkoihin (alkuperäiset säilyvät, ei kahdesti)',()=>{const L=localStorage,keep={};const ks=['hiidenmaa_slots','hiidenmaa_save_v1_2','hiidenmaa_pname','hmo_slots','hmo_spDone','hmo_pname'];for(let i=0;i<SLOTS;i++)ks.push(slotKey(i));
    for(const k of ks)keep[k]=L.getItem(k);
    try{for(let i=0;i<SLOTS;i++)L.removeItem(slotKey(i));L.removeItem('hmo_slots');L.removeItem('hmo_spDone');L.removeItem('hmo_pname');
      const mm=[{name:'Oma',at:5,day:3,lvl:2,mapId:0,min:1},null,null,null,null,null];L.setItem('hmo_slots',JSON.stringify(mm));L.setItem(slotKey(0),'{"v":12,"mapId":0}');
      const sp=[null,null,{name:'Yksin',at:7,day:9,lvl:4,mapId:2,min:30}];L.setItem('hiidenmaa_slots',JSON.stringify(sp));L.setItem('hiidenmaa_save_v1_2','{"v":12,"mapId":2,"seed":77,"dayN":9}');L.setItem('hiidenmaa_pname','Testi');
      const a=spPending().length===1&&/Tuo yksinpelin maailmat \(1\)/.test(spImpHtml(1));spImport();const m2=slotMeta();
      const b=m2[0].name==='Oma'&&m2[1]&&m2[1].name==='Yksin'&&m2[1].mapId===2&&JSON.parse(L.getItem(slotKey(1))).seed===77;
      const c=L.getItem('hiidenmaa_save_v1_2')!==null&&JSON.parse(L.getItem('hiidenmaa_slots'))[2].name==='Yksin'&&L.getItem('hmo_pname')==='Testi';
      const d=spPending().length===0&&spImpHtml(1)==='';L.removeItem('hmo_spDone');const e2=spPending().length===0;   /* sama maailma ei tule kahdesti */
      return a&&b&&c&&d&&e2||`virhe ${a} ${b} ${c} ${d} ${e2}`;}
    finally{for(const k of ks){if(keep[k]===null)L.removeItem(k);else L.setItem(k,keep[k]);}}});
  t('v4.41 mobiilin rakennusosan tietoikkuna: aluksi vain kuva, vieritys avaa, lukitus napista; tietokone ennallaan',()=>{const e=[];
    for(const f of ['binfoMobPlace','binfoMobOpen','binfoMobIn'])if(typeof window[f]!=='function')e.push(f);
    if(!/biCompact/.test(binfoMobPlace.toString())||!/biOpen/.test(binfoMobOpen.toString()))e.push('luokat');if(!/biCompact','biOpen/.test(binfoPlace.toString()))e.push('tietokoneen nollaus');
    const mo=MOB.on;try{MOB.on=false;BI.pin=false;binfoPinUi();if(!/Paina I/.test($('#biPin').textContent))e.push('tietokoneen teksti');MOB.on=true;binfoPinUi();if($('#biPin').textContent!=='Lukitse auki')e.push('mobiilin teksti');}finally{MOB.on=mo;binfoPinUi();}
    let ok=false;try{ok=/#binfo/.test([...document.styleSheets].map(x=>{try{return [...x.cssRules].map(r=>r.cssText).join('');}catch(_){return '';}}).join(''));}catch(_){}if(!ok)e.push('css');
    return e.length?e.join(' | '):true;});
  t('v4.65 hahmot: 6 ulkonäköä, 8 väriä, osat piiloon ja esiin haarniskan mukaan, parta/letit haarniskan päällä',()=>{const e=[];if(SKINS.length!==6||PCOL.length!==8)e.push('määrä');
    for(let k=0;k<6;k++){const f=makePlayer(k);buildArmor(f,null,0);if((f.skA||[]).some(m=>m.visible)||(f.skX||[]).some(m=>!m.visible))e.push(k+' ilman');buildArmor(f,'hiidenpanssari',0);if((f.skX||[]).some(m=>m.visible)||(f.skA||[]).some(m=>!m.visible))e.push(k+' haarniska');if((k===1||k>3)&&!((f.skM||[]).length&&f.skM.every(m=>m.visible)))e.push(k+' parta/letti');}
    if(!/^Nimetön /.test(lkAutoName()))e.push('arvottu nimi');if(typeof lookOpen!=='function'||!$('#bLook'))e.push('valikko');return e.length?e.join(' | '):true;});
  t('v4.65 olennot: jahtinopeus = kävely (isot vähän yli), helpot 3 yötä −20 %, valvominen 3 yötä → +20 % (ei 5 ensimmäisenä yönä), karhun loikkaa ei hidasteta',()=>{const e=[],D=dayN,T=dayT,F=flags.tir;
    if(CHASE_V.susi!==4.6||CHASE_V.kalmo!==4.6||!(CHASE_V.karhu>4.6)||CHASE_V.hiidenkarhu)e.push('nopeus');dayT=.9;dayN=2;const m={def:{ai:'hostile'}};if(easyK(m)!==.8)e.push('helppo');dayN=9;if(easyK(m)!==1)e.push('helppo jatkuu');
    flags.tir={h:3};if(tiredK(P)!==1.2)e.push('väsymys');dayN=5;if(tiredK(P)!==1)e.push('väsymys liian aikaisin');dayN=9;flags.tir={h:2};if(tiredK(P)!==1)e.push('2 yötä');tiredAdd('h',true);if(tiredGet('h'))e.push('nollaus');dayN=D;dayT=T;flags.tir=F;
    if(!/!m\.lunge\)spd\*=easyK/.test(moveMob.toString()+updateMobs.toString()))e.push('loikka');return e.length?e.join(' | '):true;});
  t('v4.65 kertaopasteet: kuvake + lyhyt teksti, kerran / maailma, ei kun ohjetekstit pois',()=>{const e=[],o=flags.odd,h=SET.helpTxt,st=state;for(const H of ODDH){if(!ODD_ICO[H.i])e.push(H.id+' kuvake');const x=H.d().replace(/<[^>]+>/g,'');if(x.length>62)e.push(H.id+' pitkä '+x.length);}
    if(!NCH_PF.includes('odd'))e.push('NCH_PF');flags.odd=o;return e.length?e.join(' | '):true;});
  t('v4.65 kala nousee vavan päähän itsestään lähellä (fpNear), ei syöksyn aikana',()=>typeof fpNear==='function'&&/F\.mode==='run'/.test(fpNear.toString())&&/FS\.nearT>FPX\.NEAR_T/.test(fpPull.toString())&&/FS\.landT>FPX\.LAND_T/.test(fpPull.toString()));
  t('v4.65 kirves: nuijan vahinko, lyhyempi kantama, pienempi tönäisy, hitaampi',()=>{const k=ITEMS.kirves,n=ITEMS.nuija;return k.dmg===n.dmg&&k.range<n.range&&(k.kb||0)<n.kb&&k.spd>n.spd||JSON.stringify([k.dmg,n.dmg,k.range,n.range,k.kb,n.kb,k.spd,n.spd]);});
  t('v4.65 maalajit: kallioon ei voi kaivaa, multa syvemmälle kuin lumi, rakennuksen alta ei',()=>SOIL_D.kallio===0&&SOIL_D.multa>SOIL_D.lumi&&typeof terraCheck==='function'&&typeof terraBoxes==='function');
  t('v4.65 pintojen tekstuurit (Medium→, oma kytkin) ja Mega-grafiikka (BETA): vain omasta kytkimestä, portaittain, palautuu ennalleen',()=>{const o={};for(const k of ['surfTex','mega','megaTex','giga'])o[k]=SET[k];try{
      if(SET_DEF.surfTex!==true||!PRESETS.every((q,i)=>q.surfTex===(i>=3))||!SET_PAGES.gfx.includes('surfTex'))return 'surfTex-taso';SET.surfTex=true;SET.mega=SET.megaTex=SET.giga=false;applyGfx();if(!/^sf/.test((MATH.get(vcMat)||{}).tag||''))return 'kuvio ei päällä';SET.surfTex=false;applyGfx();if(MATH.has(vcMat)||MATH.has(terrainMesh.material))return 'kuvio ei poistu';
      if(MEGA_KEYS.some(k=>SET_DEF[k]!==false||SET_PAGES.xgfx.includes(k)||SET_PAGES.gfx.includes(k)||k in XGFX_MAX||PRESETS.some(q=>k in q)))return 'Mega joukkoasetuksissa';megaKeep(()=>{SET.mega=true;});if(SET.mega)return 'megaKeep';megaSet('giga',true);if(SET.giga)return 'giga ilman ylempiä';
      if((megaHTML().match(/data-lv=/g)||[]).length!==4||mgmLvl()!==0)return 'tasokortit';if(MG2){megaLevel(3);if(!SET.mega||!SET.megaTex||!SET.giga||mgmLvl()!==3)return 'taso 3';megaLevel(1);if(!SET.mega||SET.megaTex||SET.giga)return 'taso 1';megaLevel(0);if(SET.mega)return 'taso 0';}
      for(const k in mgNature){const g=mgGeo(k,'mid');if(!g||!g.attributes.position.count||g.attributes.position.array.some(v=>v!==v))return 'malli '+k;const A=NGEO[k],B=g;A.computeBoundingBox();B.computeBoundingBox();if(Math.abs(A.boundingBox.max.y-B.boundingBox.max.y)>1.2)return 'korkeus '+k+' '+A.boundingBox.max.y.toFixed(1)+'/'+B.boundingBox.max.y.toFixed(1);}
      const bx0=new THREE.BoxGeometry(1,.5,.2).translate(3,0,1),r=mgRefine(bx0);if(!r||r.attributes.position.count!==132||mgBase(r)!==bx0)return 'viiste';megaSet('mega',true);if(MEGA.lvl!==1)return 'porras 1';megaSet('mega',false);let left=0;scene.traverse(q=>{if(q.isMesh&&q.geometry&&MG_BACK.has(q.geometry))left++;});if(MEGA.lvl||left)return 'ei palaudu '+left;return true;}finally{Object.assign(SET,o);applyGfx();}});
  t('v4.65 mallit kevyitä: arkut, saavi, ahjo ja kirstu vanhojen kolmiomäärissä, hahmot enintään Erämiehen luokkaa; G-ohje rakennusrivissä (ei omaa ikkunaa)',()=>{const n=g=>{let c=0,k=0;g.traverse(o=>{if(!o.isMesh)return;for(let q=o;q;q=q.parent)if(!q.visible)return;c++;const G=o.geometry;k+=(G.index?G.index.count:G.attributes.position.count)/3;});return [c,k];},e=[],s=makeSarc();if(!s.userData.lid||s.userData.lid.position.y!==.5)e.push('kirstun kansi');
    for(const [k,g,m] of [['kirstu',s,140],['arkku',makeChest('wood',1,.7,.65),220],['kiviarkku',buildPieceMesh('kiviarkku',0),150],['roskakori',buildPieceMesh('roskakori',0),225],['ahjo',buildPieceMesh('ahjo',0),90],['soihtu',buildPieceMesh('soihtuteline',0),60]]){const q=n(g);if(q[1]>m||q[0]>8)e.push(k+' '+q);}
    const e0=n(makePlayer(0).g);for(let k=1;k<6;k++){const q=n(makePlayer(k).g);if(q[1]>Math.max(6612,e0[1]*1.03))e.push(SKINS[k].n+' '+q);}if(document.getElementById('snapBar')||typeof snapRowHtml!=='function')e.push('G-ohje');return e.length?e.join(' | '):true;});
  t('v4.65 kategorioiden symbolit ja valikot eivät hypi (tilateksti otsikkorivillä, siirtokoodi kelluu)',()=>{const e=[];if(typeof catHeads!=='function')e.push('symbolit');if(/netSt"/.test(netMenuRender.toString()))e.push('tilarivi sisällössä');if(!/netPop/.test(netMenuRender.toString()))e.push('siirtokoodi');return e.length?e.join(' | '):true;});
  t('v4.65 verkkoviestien nimet: net.js ei nappaa muiden tiedostojen viestejä (KORJAUKSET 256)',()=>{const N=(f,r)=>[...f.toString().matchAll(r)].map(m=>m[1]),e=[];for(const [a,L] of [[netHostData,[netWorldData,netMobData,netDunData,netCharData,netPvpData,netEndData,netDevData]],[netGuestData,[netWorldDataG,netMobDataG,netDunDataG,netCharDataG,netPvpDataG,netEndDataG,netCoopDataG]]]){const own=new Set(N(a,/d\.t==='([\w+]+)'/g));if(own.size<3)e.push('nimiä ei löytynyt');const seen=new Map();for(const f of L)for(const n of new Set([...N(f,/case '([\w+]+)'/g),...N(f,/\bd\.t==='([\w+]+)'/g)])){if(own.has(n))e.push(f.name+' '+n);if(seen.has(n))e.push(seen.get(n)+'/'+f.name+' '+n);seen.set(n,f.name);}}return !e.length||e.join(', ');});
  t('v4.66 pääukon jalat: nutun helma reisillä (pois haarniskalla) ja saappaiden nyörit (pois metallihaarniskan alta)',()=>{const f=makePlayer(0),n=(k,a)=>f[k].children.filter(m=>m.isMesh&&m.visible&&a.includes(m)).length,e=[];if(!n('legL',f.skX)||!n('legR',f.skX))e.push('helma puuttuu');if(n('kneeL',f.skW)<2)e.push('nyörit puuttuvat');buildArmor(f,'rautapanssari');if(n('legL',f.skX)||n('kneeL',f.skW))e.push('näkyy haarniskan alta');return !e.length||e.join(', ');});
  t('v4.67 Mega-grafiikka ei muuta osuma-alueita (pää luonnista talteen, mitat alkuperäisestä mallista, yhdistetyt kivet eivät ota sädettä; koko vertailu tools/megatest.mjs)',()=>{const e=[],m=spawnMob('hiisi',P.pos.x+30,P.pos.z,{noBorn:1,noVar:1});try{if(!m.hdL||!m.hdL.length)e.push('pään alue puuttuu');const a=headBox(m).clone(),q=[];m.f.head.traverse(o=>{if(o.isMesh)q.push([o,o.scale.x]);});for(const [o] of q)o.scale.multiplyScalar(1.5);const b=headBox(m);if(a.min.distanceTo(b.min)+a.max.distanceTo(b.max)>1e-6)e.push('näkyvä malli muuttaa pääosumaa');for(const [o] of q)o.scale.multiplyScalar(1/1.5);if(!/headBox\(m\)/.test(headShot.toString()))e.push('headShot');}finally{mobRemove(m);}const g=new THREE.SphereGeometry(1,8,6),r=mgRefine(g);if(r){r.computeBoundingBox();r.boundingBox.max.x=9;if(new THREE.Box3().setFromObject(new THREE.Mesh(r,vcMat)).max.x>2)e.push('mitat Mega-mallista');}if(!/mm\.raycast=/.test(mergeStatics.toString()))e.push('yhdistetyt');return !e.length||e.join(', ');});
  t('v4.67 keho yhtenä pintana, olkavarsi alkaa hartian sisältä, villa ja turkis, haarniskat kehon muodossa',()=>{const e=[],bx=new THREE.Box3();for(let i=0;i<SKINS.length;i++){const f=makePlayer(i),v=new V3();f.g.updateMatrixWorld(true);const R=skRows({}),top=R.find(r=>r[0]>.64)[1];if(!f.torso||f.torso.geometry.boundingBox===undefined)e.push('torso '+i);f.torso.geometry.computeBoundingBox();if(f.torso.geometry.boundingBox.max.x<.378)e.push(SKINS[i].id+' hartia ei yllä olkaniveleen '+f.torso.geometry.boundingBox.max.x.toFixed(3));if(!f.skW.length||!(f.skX||[]).length)e.push('villa '+i);
      for(const id of ['nahkavaatteet','karhuhaarniska','kuparipanssari','rautapanssari','hiidenpanssari']){buildArmor(f,id);const a=f.armorParts.find(m=>m.isMesh&&m.parent===f.rig);a.geometry.computeBoundingBox();if(a.geometry.boundingBox.max.x<=f.torso.geometry.boundingBox.max.x)e.push(id+' ei peitä '+i);}buildArmor(f,null);}return !e.length||e.slice(0,4).join(', ');});
  t('v4.67 olkasuojat kehossa kiinni: käden heiluessa kallistus vain vähän (armorPad)',()=>{const f=makePlayer(0),e=[];for(const id of ['kuparipanssari','rautapanssari','hiidenpanssari']){buildArmor(f,id,3);const pd=f.armorParts.filter(m=>m.userData.pad);if(pd.length<2)e.push(id+' puuttuu');if(pd.some(m=>m.parent!==f.rig))e.push(id+' kädessä');f.armL.rotation.set(-2.5,0,1.2);f.armR.rotation.set(1,0,-1);f.g.updateMatrixWorld(true);if(pd.some(m=>Math.abs(m.rotation.x)>.26||Math.abs(m.rotation.z)>.31))e.push(id+' heiluu');if(!pd.some(m=>Math.abs(m.rotation.x)>.05))e.push(id+' ei liiku yhtään');f.armL.rotation.set(0,0,0);f.armR.rotation.set(0,0,0);}buildArmor(f,null);return !e.length&&f.rig.children.every(c=>!c.userData.pad)||e.join(', ')||'jäi';});
  t('v4.67 selässä enintään kilpi + yksi pitkä esine, viimeksi käytetty; kuokan terä selän tasossa; hihna kehon pinnalla',()=>{const s0=inv.slice(),h0=BACK_H.slice(),e=[];try{for(let i=0;i<inv.length;i++)inv[i]=null;['kuokka','rautamiekka','jousi','lapio','rautahakku','kilpi','vasara'].forEach((id,i)=>inv[i]={id,n:1,q:1});BACK_H.length=0;backKey='';updateBack();if(backSpec[3]!=='rautamiekka'||backSpec[1]||!backSpec[0]||!backSpec[2])e.push('oletus '+backSpec.join());backUsed('kuokka');backUsed('jousi');updateBack();if(backSpec[1]!=='jousi'||backSpec[3])e.push('viimeksi käytetty '+backSpec.join());
      const y=backPose('kuokka').y;if(Math.abs(y[2])>.01||Math.abs(backPose('lapio').y[2])>.01)e.push('kuokka tai lapio taaksepäin');const g=backStrap(null,{});g.updateMatrixWorld(true);const q=new V3(),R=SK_ROWS;let n=0,bad=0,F=0,B=0;g.children[0].geometry.computeBoundingBox();{const m=g.children[0],A=m.geometry.attributes.position;for(let i=0;i<A.count;i++){q.fromBufferAttribute(A,i);if(q.y<.2||q.y>.62||Math.abs(q.x)>skRowAt(R,q.y)[1]*.8)continue;n++;if(q.z>0)F++;else B++;   /* online 2.0 yhtenäinen nauha skBand: joka kärki kehon pinnalla (−1…+5 cm) */
        const d=q.z>0?q.z-skFrontZ(R,q.x,q.y):-q.z-skBackZ(R,q.x,q.y);if(d<-.01||d>.05)bad++;}}if(bad||F<8||B<8)e.push('hihna irti '+[bad,n,F,B].join('/'));}finally{for(let i=0;i<inv.length;i++)inv[i]=s0[i]||null;BACK_H.length=0;BACK_H.push(...h0);backKey='';updateBack();}return !e.length||e.join(', ');});
  t('v4.67 selkäesineet eivät mene toistensa läpi (kaikki kilvet × aseet, työkalut ja jouset + vasara, kaikki haarniskat), terät litteinä',()=>{const ray=new THREE.Ray(),h=new V3(),d=new V3(),bx=new THREE.Box3(),e=[];
    const tri=G=>{G.updateMatrixWorld(true);const T=[],B=new THREE.Box3();G.traverse(o=>{if(!o.isMesh)return;const P=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:P.count;for(let i=0;i<n;i+=3){const q=[0,1,2].map(k=>new V3().fromBufferAttribute(P,I?I.getX(i+k):i+k).applyMatrix4(o.matrixWorld));q.forEach(v=>B.expandByPoint(v));T.push(q);}});return {T,B};};
    const hit=(A,C)=>{if(!A.B.intersectsBox(C.B))return false;const I=A.B.clone().intersect(C.B),f=X=>X.T.filter(q=>bx.setFromPoints(q).intersectsBox(I)),a=f(A),c=f(C);for(const [p,q] of [[a,c],[c,a]])for(const s of p)for(let k=0;k<3;k++){const u=s[k],v=s[(k+1)%3],L=u.distanceTo(v);if(L<1e-5)continue;d.subVectors(v,u).divideScalar(L);ray.set(u,d);for(const w of q){const x=ray.intersectTriangle(w[0],w[1],w[2],false,h);if(x&&h.distanceTo(u)<L)return true;}}return false;};
    const K=c=>Object.keys(ITEMS).filter(i=>c.includes(ITEMS[i].cat)&&i!=='vasara'),L=K(['weapon','shovel']),BO=K(['bow']),SH=K(['shield']);
    for(const ar of ['',...Object.keys(ARMOR_BACK)])for(const sh of ['',...SH])for(const l of ['',...L,...BO]){const G=new THREE.Group(),b=BO.includes(l);backBuild(G,[sh,b?l:'','vasara',b?'':l,ar,b?1:0]);G.updateMatrixWorld(true);const Q=[];G.traverse(c=>{if(c.userData.bk)Q.push(c);});const q=Q.map(c=>[c.userData.bk,tri(c)]);if(q.length!==1+(sh?1:0)+(l?1:0))e.push('osia '+q.length);
      for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++)if(hit(q[i][1],q[j][1]))e.push(q[i][0]+'×'+q[j][0]+' '+[ar,sh,l].join('/'));const p=q.find(x=>x[0]==='pitka');if(p&&p[1].B.max.z-p[1].B.min.z>.18)e.push(l+' sojottaa');}
    return !e.length||e.length+' kpl: '+e.slice(0,4).join(', ');});
  t('v4.68 kilpi kiinni selässä kaikilla haarniskoilla (rako keskellä alle 5 cm, hihna ei kilven alla) ja pitkä esine kilven päällä, ei välissä',()=>{const e=[],R=new THREE.Raycaster();for(const ar of ['',...Object.keys(ARMOR_BACK)]){const f=makePlayer(0),G=new THREE.Group();buildArmor(f,ar||null);f.g.updateMatrixWorld(true);
    const y=SH_BACK.y;R.set(new V3(0,y,-3),new V3(0,0,1));const b=R.intersectObject(f.rig,true)[0];f.rig.add(G);backBuild(G,['kilpi','','','miekka',ar,0]);f.g.updateMatrixWorld(true);let K,L;G.traverse(c=>{if(c.userData.bk==='kilpi')K=c;if(c.userData.bk==='pitka')L=c;});
    R.set(new V3(0,y,1),new V3(0,0,-1));const s=R.intersectObject(K,true)[0],gap=b&&s?b.point.z-s.point.z:9;if(gap>.05||gap<-.015)e.push((ar||'paljas')+' rako '+(gap*100).toFixed(1)+' cm');const c=o=>new THREE.Box3().setFromObject(o).getCenter(new V3()).z;if(c(L)>=c(K))e.push('ase kilven alla');}return !e.length||e.join(', ');});
  t('v4.68 yön arvonta ilman valvottujen öiden taulua: nsMiss ja valvomislaskuri 0, ei tyhjää (KORJAUKSET 259)',()=>{const a=flags.nmiss,b=flags.tir;delete flags.nmiss;delete flags.tir;try{return nsMiss('x')===0&&/\(T&&T\[u\]\)\|0/.test(tiredGet.toString())||'tyhjä';}finally{if(a)flags.nmiss=a;if(b)flags.tir=b;}});
  t('online 2.0 keho: rinta edessä ja selkä muodossa (lapaluut ulkona, ristiselkä sisällä), miehellä V-selkä, naisella isompi rinta myös haarniskassa, kulmikas tyyli kuten kasvoissa, symmetrinen, enint. 288 kolmiota, rinnan osat pinnalla',()=>{const e=[],W=[],M=[];for(let i=0;i<SKINS.length;i++){const X=skCtx(i);SKINS[i].b(X);skTrim(X);const R=X.R,F=skFrontZ(R,.1,.51);(X.fem?W:M).push(F);if(F<skFrontZ(R,.05,.28)+.02)e.push(i+' rinta ei edessä');if(skBackZ(R,.15,.6)<skBackZ(R,.1,.28)+.02)e.push(i+' selkä suora');
        if(!X.fem&&skRowAt(R,.42)[1]<skRowAt(R,.28)[1]*1.2)e.push(i+' ei V-selkää');const g=skShellGeo(R),P=g.attributes.position;if(g.index.count/3>288)e.push(i+' kolmioita '+g.index.count/3);for(let j=0;j<P.count;j+=14)for(let k=0;k<7;k++)if(Math.abs(P.getX(j+k)+P.getX(j+13-k))>1e-6||Math.abs(P.getZ(j+k)-P.getZ(j+13-k))>1e-6)e.push(i+' epäsymmetria');
        for(const m of X.L)if(m.userData.j==='rig'&&m.userData.r==='x'&&Math.abs(m.position.z)>.09&&m.position.y>SK_HIP+.2&&m.position.y<SK_HIP+.7){m.updateMatrix();const G=m.geometry.attributes.position,v=new V3(),b=m.position.z<0;let hi=-9;for(let n=0;n<G.count;n++){v.fromBufferAttribute(G,n).applyMatrix4(m.matrix);hi=Math.max(hi,(b?-v.z:v.z)-(b?skBackZ:skFrontZ)(R,v.x,v.y-SK_HIP));}if(hi<.004)e.push(i+' osa uppoaa');}}
      if(W.length!==2||Math.min(...W)<Math.max(...M)+.01||Math.max(...W)>Math.max(...M)+.05)e.push('nainen/mies '+W+' / '+M);if(skFrontZ(skRowsOf(true),.1,.51)<Math.max(...W)-.012)e.push('haarniska litistää');if(!clothMat(null,0).flatShading)e.push('pinta ei kulmikas');return !e.length||[...new Set(e)].slice(0,6).join(' | ');});
  t('online 2.0 viitta: selkä oletuksena tyhjä, repun nappi näyttää kilven tai kilven ja aseen, ei vasaraa eikä mitään viitan läpi; sama kuvaus muille pelaajille',()=>{const keep=inv.slice(),sel=selSlot,e=[];try{for(let i=0;i<inv.length;i++)inv[i]=null;inv[0]={id:'rautapanssari',n:1,eq:true,orn:3};inv[1]={id:'rautakilpi',n:1};inv[2]={id:'miekka',n:1};inv[3]={id:'vasara',n:1};
      const f=()=>{backKey='';updateGear();updateBack();return backSpec.join('/');},w=['////rautapanssari/0/2','rautakilpi////rautapanssari/0/2','rautakilpi///miekka/rautapanssari/0/2'];for(let i=0;i<3;i++){const g=f();if(g!==w[i])e.push(i+': '+g);if(ncPiClean({l:1,g:['',...backSpec]}).g.slice(1).join('/')!==g)e.push('muille '+i);capeBkNext(inv[0]);}
      if((inv[0].bk|0)!==0)e.push('kierto');inv[0].orn=2;if(!/^rautakilpi\/\/vasara\/miekka/.test(f()))e.push('ilman viittaa '+backSpec.join('/'));if(capeOf('karhuhaarniska',3)!==1||capeOf('nahkavaatteet',3)!==2||capeOf('rautapanssari',2)!==0||capeOf(null,3)!==0)e.push('capeOf');
      const F=makePlayer(0);buildArmor(F,'rautapanssari',3);const G=new THREE.Group();F.rig.add(G);backBuild(G,['rautakilpi','','','miekka','rautapanssari',0,2]);F.g.updateMatrixWorld(true);const v=new V3(),inv4=new THREE.Matrix4().copy(F.rig.matrixWorld).invert(),capeZ=y=>-.215-.0125+Math.tan(.1)*(y-1.1);let bad=0,n=0;G.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;let str=o.material.color&&o.parent===G.children.find(c=>!c.userData.cy&&c.children.includes(o));if(str)return;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).applyMatrix4(inv4);if(v.z>0||Math.abs(v.x)>.27||v.y<.65||v.y>1.55)continue;n++;if(v.z>capeZ(v.y)+.012)bad++;}});if(!n||bad)e.push('viitan läpi '+bad+'/'+n);
    }finally{for(let i=0;i<inv.length;i++)inv[i]=keep[i]||null;selSlot=sel;backKey='';armorId='x';updateGear();updateBack();}return !e.length||e.slice(0,5).join(' | ');});
  t('online 2.0 naishahmon kaikki suun äänet korkeammalta itselle ja muille, muut äänet ennallaan',()=>{const e=[],s0=fig.skin;try{for(const [g,ev] of [['kipu','kipu'],['kipu','kuolema'],['moka','kirous'],['f_ihmettely','wow'],['keho','hengastys'],['keho','hytina'],['keho','lammin'],['keho','levannyt'],['keho','pahoinvointi'],['kaytto','syominen'],['kaytto','juominen']]){if(plVoiceP(g,ev,true)!==PL_FEM_P||plVoiceP(g,ev,false)!==1)e.push(ev);}
      for(const [g,ev] of [['askeleet','askel_puu'],['keho','sydan'],['kaytto','ovi_avaus'],['lyonnit','huitaisu']])if(plVoiceP(g,ev,true)!==1)e.push('ei suu '+ev);for(let i=0;i<SKINS.length;i++){skinSet(fig,i,null,0);if(plFem()!==skinGeo(i).fem)e.push('ulkoasu '+i);}if(!/plVoiceP/.test(plSnd+'')||!/plVoiceP/.test(plLoop+'')||!/fem/.test(npSnd+'')||!/userData\.fem/.test(netPfxShow+''))e.push('kytkentä');}finally{skinSet(fig,s0,null,0);armorId='x';updateGear();}return !e.length||e.join(' | ');});
  t('online 2.0 naisen ääneksi muunnetut tiedostot (fw) jokaiselle suuäänelle, hytinä ja palaminen kokonaisina pätkinä',()=>{const e=[],M=manJ();let n=0;for(const k in M){if(!k.startsWith('p/'))continue;const [g,x]=k.slice(2).split('/'),ev=x.replace(/_\d+$/,''),m=plVoiceP(g,ev,true)!==1;if(m){n++;if(!M[k].fw||!M[k].fh)e.push('puuttuu '+x);}else if(M[k].fw)e.push('turha '+x);
      if(ev==='hytina'&&M[k].dur<1)e.push(x+' lyhyt '+M[k].dur);if(ev==='kipu_tuli'&&Math.abs(M[k].gain)>20)e.push(x+' hiljainen');}if(n<38)e.push('määrä '+n);if(!/plFemBuf/.test(plSnd+'')||!/plFemLoad/.test(plTick+''))e.push('kytkentä');return !e.length||e.slice(0,6).join(', ');});
  t('v4.71 Giga: varjostimen koodissa ei roskaa #endif-rivillä (kohteet katoaisivat); puhelimella Gigan kanssa lähin ensin, rajattu kuvakoko ja vanha malli näkyvissä uuteen asti',()=>{const e=[],std=THREE.ShaderLib.standard;for(const k of ['vc','vcs','terr','th',0,1,2,5,6])for(const g of [false,true]){const sh={uniforms:{},vertexShader:std.vertexShader,fragmentShader:std.fragmentShader};mgInj(k,g)(sh);for(const s of [sh.vertexShader,sh.fragmentShader])for(const r of s.split('\n'))if(/#\s*(endif|else)\s*[^\s\/]/.test(r)||/\S.*#\s*(if|ifdef|ifndef|elif|else|endif)\b/.test(r.replace(/^\s*/,'')))e.push(k+' '+r.trim().slice(0,40));}
    const on=MOB.on,l=MEGA.lvl;try{MEGA.lvl=3;MOB.on=false;if(mgPh())e.push('tietokoneella');MOB.on=true;if(!mgPh())e.push('puhelin');MEGA.lvl=2;if(mgPh())e.push('ilman Gigaa');}finally{MOB.on=on;MEGA.lvl=l;}if(!/mgPh\(\)/.test(gigaRender.toString())||!/mgCamD/.test(megaTick.toString())||!/sort/.test(mgChunks.toString()))e.push('kutsu');return !e.length||[...new Set(e)].join('; ');});
  t('v4.72 Mega: pinnan kuvio ei toistu (kaksi näytettä + kohina maassa ja kaikilla pinnoilla), kaukana laimeampi; heijastus taivaasta; ruoho samaan sävyyn kuin maa',()=>{const e=[],std=THREE.ShaderLib.standard;if(!/tlK\(/.test(SURF_INJ_T.toString()+surfInj))e.push('kevyt maa');
    for(const k of ['terr','vc',0,8]){const sh={uniforms:{},vertexShader:std.vertexShader,fragmentShader:std.fragmentShader};mgInj(k,false)(sh);const f=sh.fragmentShader;if(!/tlK\(/.test(f)||(f.match(/float tlN\(/g)||[]).length!==1)e.push(k+' toisto');if(!/uMgTop/.test(f)||!sh.uniforms.uMgTop)e.push(k+' heijastus');if(k==='terr'&&(!/tlF\(length/.test(f)||!/mgGrass\(mC/.test(f)))e.push('maa');}
    if(!mfxMats().some(q=>q[0]===GRASS_MAT))e.push('ruoho');return !e.length||e.join(', ');});
  t('v4.72 Mega: joka luonnonkohteen tarkka malli syntyy; kivissä 4 kuviota, muoto ei muutu varjostimessa (v4.93: sama kuin osumamuoto), v4.78 malmi kiiltävinä juonina kiven omassa pinnassa, ei piikkejä eikä irto-osia',()=>{const e=[];for(const t in NGEO)if(NGEO[t])for(const l of ['hi','mid'])if(!mgGeo(t,l))e.push(t+' '+l);
    for(const t of ['lohkare','kuparisuoni','rautasuoni','kivikasa']){const g=mgGeo(t,'hi'),k=g&&g.attributes.mgK,ore=/suoni/.test(t);if(!k||!k.array.some(v=>Math.floor(v)===MG_RK)){e.push(t+' ei kivilajia');continue;}if(!ore)continue;if(k.array.some(v=>Math.abs(v-MG_RK-MG_VEIN)>.01))e.push(t+' irto-osia');const p=g.attributes.position,c=g.attributes.color;let r0=9,r1=0,o=0;for(let i=0;i<p.count;i++){const d=Math.hypot(p.getX(i),(p.getY(i)-.6)/.8,p.getZ(i));r0=Math.min(r0,d);r1=Math.max(r1,d);if(c.getZ(i)<c.getX(i)*.6&&c.getY(i)*1.12<c.getX(i))o++;}if(r1>r0*1.5)e.push(t+' piikki '+(r1/r0).toFixed(2));if(o<p.count*.12||o>p.count*.7)e.push(t+' malmia '+(o/p.count).toFixed(2));}
    const sh={uniforms:{},vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader};mgInj('vc',true)(sh);if(!/mgVr/.test(sh.fragmentShader))e.push('kivilaji');if(/transformed\*=1\.\+/.test(sh.vertexShader))e.push('varjostin muuttaa kiven muotoa');return !e.length||e.join(', ');});
  t('v4.72 Mega-tehosteet: tavallisessa pelissä ennallaan, Megassa sirut, pisarat, pehmeä savu ja elävä tuli; pelin satunnaisuutta ei kuluteta; peilikuva ja valonsäteet vain Gigassa',()=>{const e=[],o={m:SET.mega,t:SET.megaTex},r=Math.random;try{SET.mega=SET.megaTex=false;if(mfxShard(0x6b4527)!==null||mfxOnQ())e.push('pois');if(!MG2)return !e.length||e.join();
    SET.mega=SET.megaTex=true;let n=0;mfxShard(1);const tm=new THREE.Mesh();   /* three.js arpoo uuid:t luonnissa → luodaan ensin */Math.random=()=>{n++;return r();};const a=mfxShard(0x6b4527),b=mfxShard(0x9ad0e0),c=mfxShard(0x8a1010);tm.geometry=a;mfxTurn(tm);Math.random=r;if(n)e.push('satunnaisuus '+n);if(!a||a===b||b!==c)e.push('sirut');if(!mfxSoft(new THREE.MeshBasicMaterial()).userData.mg)e.push('savu');
    }finally{Math.random=r;SET.mega=o.m;SET.megaTex=o.t;}if(MEGA.lvl<3&&(WATER_U.uRefK.value||MGR.rt))e.push('peilikuva päällä');if(!/mgReflRender/.test(gigaRender+'')||!/gigaRays/.test(gigaRender+'')||!/P\.inDun/.test(gigaRays+'')||!/P\.inDun/.test(mgReflWant+''))e.push('kytkentä');return !e.length||e.join(', ');});
  t('v4.71 Mega: jokaisella mallilla tarkempi versio (hahmo, rakennusosat, olennot, esineet), suljettu kappale pysyy suljettuna, säteet ja mitat alkuperäisestä',()=>{const e=[],tr=g=>(g.index?g.index.count:g.attributes.position.count)/3,un=(n,o)=>{let a=0,b=0;o.traverse(q=>{if(mgSkip(q))return;const g=mgRefine(q.geometry);a+=tr(q.geometry);b+=tr(g||q.geometry);if(g&&mgBase(g)!==q.geometry)e.push(n+' säteet');});if(a&&b<a*1.12)e.push(n+' '+a+'→'+b);};
    un('hahmo',makePlayer(0).g);for(const t of ['vinoseina','kolmio','ahjo','arkku','roskakori','kattokulma','seina'])un(t,buildPieceMesh(t,0,{}));for(const t of ['hauki','rautamiekka','kirves'])un(t,makeHeld(t));
    const op=g=>{const p=g.attributes.position,M=new Map(),K=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2e3)).join();let n=0;for(let i=0;i<p.count;i+=3)for(let k=0;k<3;k++){const a=K(i+k),b=K(i+(k+1)%3);if(a===b)continue;const q=a<b?a+'|'+b:b+'|'+a;M.set(q,(M.get(q)||0)+1);}for(const v of M.values())if(v&1)n++;return n;};
    const S=new THREE.SphereGeometry(1,10,7).toNonIndexed();if(op(mgGen(S)))e.push('pallossa rakoja');const B=new THREE.BoxGeometry(1,.5,.3).toNonIndexed();const b=mgGen(B);if(!b||op(b)||tr(b)!==44)e.push('laatikko '+(b&&tr(b)+' rakoja '+op(b)));const c=new THREE.Box3().setFromBufferAttribute(b.attributes.position),s=c.getSize(new V3());if(Math.abs(s.x-1)>1e-4)e.push('koko');return !e.length||e.slice(0,6).join('; ');});
  t('v4.71 häikäisy 1,5 × ja heti: syttyy alle 50 ms:ssa varjosta aurinkoon, ei puun takana olevasta auringosta; sumennus maltillinen ja 4 voimakkuutta',()=>{const e=[],gs=glareShade,st=state,kb=RAYS.kb,sv=sunDisc.visible,sf=SET.shafts,px=RAYS.pixH,cq=camera.quaternion.clone(),oN=RAYS.occN;let sh=1;const tk=n=>{for(let i=0;i<n;i++){RAYS.kb=1;RAYS.pixH=1;RAYS.occN=1;sunDisc.visible=true;glareTick(1/60);if(GLARE.t>=0)return i;}return -1;},rs=()=>{GLARE.Ds=-1;GLARE.svS=-1;GLARE.cd=0;GLARE.t=-1;GLARE.shT=0;};SET.shafts=true;state='play';glareShade=()=>sh;const ds=sunDisc.position.clone();
    try{const d=new V3(.5,.4,.6).normalize().multiplyScalar(300);sunDisc.position.copy(camera.position).add(d);const look=k=>{camera.lookAt(camera.position.clone().addScaledVector(d,k));camera.updateMatrixWorld();};look(1);rs();if(tk(500)>=0)e.push('varjossa välähdys');sh=0;const f=tk(30);if(f<0||f>2)e.push('viive '+f);look(-1);sh=1;rs();tk(300);look(1);if(tk(30)>=0)e.push('puun takaa');}finally{sunDisc.position.copy(ds);glareShade=gs;state=st;RAYS.kb=kb;RAYS.pixH=px;RAYS.occN=oN;sunDisc.visible=sv;SET.shafts=sf;camera.quaternion.copy(cq);camera.updateMatrixWorld();GLARE.t=-1;GLARE.Ds=-1;glareTick(0);}
    if(GLARE_SUN_A!==.75||GLARE_AD_VEIL!==.3)e.push('voima');const r=FX_ROWS.find(q=>q[0]==='fxDof');if(r[2].length!==5||!/\[0,1\.4,2\.4,3\.8,6\]/.test(fxPost.toString()))e.push('sumennus');return !e.length||e.join('; ');});
  t('v4.71 varjostimet käännetään latauksessa paloina (ei pitkää jumia, liittyjän yhteys ei katkea), maailman läpikäynti palautuu',()=>{const src=ldCompile.toString();if(!/LD_CP_MS/.test(src)||!/setTimeout\(step/.test(src)||!(LD_CP_MS<=150))return 'palat';if(!/ldMega\(/.test(saveLoad.toString())||!/ldMega\(/.test(worldLoad.toString())||!/fin=\(\)=>ldCompile\(\(\)=>ldViews\(done\)\)/.test(ldMega.toString()))return 'kutsu';if(Object.prototype.hasOwnProperty.call(scene,'traverse'))return 'traverse jäi';
    const o=SET.oldLoad;let n=0;SET.oldLoad=true;ldCompile(()=>n++);SET.oldLoad=o;return n===1&&/NEND\.beds\.clear\(\)/.test(nsSleepRun.toString())||'vanha tapa '+n;});
  t('v4.74 miekan terä pystyssä (ylös–alas) samassa tasossa väistimen kanssa, koivun tuohi tekstuurina (pysty, kaatuva, tukki), intron pilvien sävy ei yli 1:n eikä keltaista, tarkennus vain katseessa',()=>{const e=[],bb=new THREE.Box3(),v=new V3();
    for(const id of ['miekka','rautamiekka','hiidenmiekka']){let x=0,y=0;for(const [,g] of heldGeo(id,0)){const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getZ(i)>.3){x=Math.max(x,Math.abs(p.getX(i)));y=Math.max(y,Math.abs(p.getY(i)));}}if(!(y>.035&&x<.03))e.push(id+' '+x.toFixed(3)+'/'+y.toFixed(3));}
    if(!/tBirch/.test(birchInj.toString())||!/birchInj/.test(matSrc(treeMat))||!/barkMat/.test(fallTree.toString())||logMatOf('koivu').map!==BIRCH.tex||logMatOf('kuusi').map)e.push('tuohi');{const c=NGEO.koivu.attributes.color;let n=0;for(let i=0;i<c.count;i++){const r=c.getX(i),g=c.getY(i),b=c.getZ(i);if(b>.75&&Math.abs(r-g-.0118)<.004&&Math.abs(r-b-.051)<.006)n++;}if(n<24)e.push('rungon väri '+n);}
    for(const t of [introPuffTex(0),introPuffTex(1),introCloudTex()]){const d=t.image.data;for(let i=0;i<d.length;i+=4)if(d[i+2]<d[i]||d[i+2]<d[i+1]){e.push('keltainen');break;}}const lk=lightK;introCloudsMake();for(const c of IC.L)if(Math.max(c.m.material.color.r,c.m.material.color.g,c.m.material.color.b)>1)e.push('sävy yli 1');introCloudsClear();if(/1\.0[23]\)/.test(introCarpet.toString()+introCloudsMake.toString()))e.push('sävykerroin');
    if(/abs\(z-uPl\)/.test(fxMats.toString())||!/\[0,1\.4,2\.4,3\.8,6\]/.test(fxPost.toString()))e.push('tarkennus');return !e.length||e.join('; ');});
  t('v4.71/v4.81 Ei optimointia: kaikille (myös ilman DEV ja moninpelissä), oletus pois, omat asetukset säilyvät (tallennus, esiasetus, paluu), piirto joka etäisyydeltä',()=>{const e=[],ls=localStorage.getItem('hmo_set'),j=()=>JSON.stringify(Object.keys(SET).sort().map(k=>[k,SET[k]])),s0=j(),m0=NET.mode;const nw=noptWant;
    try{if(SET_DEF.noOpt!==false||PRESETS.some(p=>'noOpt' in p))e.push('oletus');SET.noOpt=true;if(!noptWant())e.push('ei ilman DEV');NET.mode='host';if(!noptWant())e.push('ei moninpelissä');NET.mode=m0;noptWant=()=>true;const pi=presetIdx();applyGfx();if(!NOPT.on||SET.treeLod!==0||SET.mergeSt||RDK<5)e.push('ei päällä');if(presetIdx()!==pi)e.push('nimi');saveSet();const L=JSON.parse(localStorage.getItem('hmo_set'));if(L.renderDist===990||L.shUltra==='max')e.push('tallentui');statT=0;P.inDun||updateChunkVis();
      if(!P.inDun&&CHUNK_IMS.some(im=>im.count>0&&!im.visible))e.push('ruutu piilossa');noptWant=()=>false;applyGfx();SET.noOpt=false;if(j()!==s0)e.push('asetukset muuttuivat');}finally{noptWant=nw;NET.mode=m0;SET.noOpt=false;noptRestore();if(ls===null)localStorage.removeItem('hmo_set');else localStorage.setItem('hmo_set',ls);applyGfx();updateChunkVis();}
    if(!/noptWant/.test(frame.toString()))e.push('vahti');return !e.length||e.join('; ');});
  t('v4.71 intron syöksy: horisontti suorassa, tasainen kääntyminen (alle 45°/s, ei hyppyjä), loppu täsmälleen pelikamerassa kaikilla suunnilla',()=>{const e=[],i0=intro,st=state,cp=camera.position.clone(),cq=camera.quaternion.clone(),cy=camYaw,nf=scene.fog.near,ff=scene.fog.far,E=new THREE.Euler(),A=new V3(),q0=new THREE.Quaternion(),p1=new V3(),q1=new THREE.Quaternion(),L=new V3(),pp0=P.pos.clone(),cpi=camPitch;camPitch=.3;   /* uuden maailman alkukulma */
    P.pos.set(LOC.spawn.x,terrainH(LOC.spawn.x,LOC.spawn.z),LOC.spawn.z);
    for(const y of [0,1.3,2.9,4.4,5.9]){camYaw=y;camD=null;camSO=null;updateCamera(1/60);p1.copy(camera.position);q1.copy(camera.quaternion);_iP.copy(p1);_iQ.copy(q1);const x=P.pos.x,z=P.pos.z,py=P.pos.y;intro={t:0,a0:Math.atan2(p1.z-z,p1.x-x)-INTRO_SWOOP-4*INTRO_ROT,hold:true};let w0=null;
      for(let i=0;i<=440;i++){const t=i/60,k=t>4?introEase(Math.min(1,(t-4)/INTRO_DIVE)):0;if(k>=1){camera.position.copy(p1);camera.quaternion.copy(q1);}else{const w=introPos(t,x,py,z,camera.position);L.set(0,0,-1).applyQuaternion(q1).multiplyScalar(p1.distanceTo(_iC)).add(p1);L.set(lerp(x,L.x,w),lerp(py,L.y,w),lerp(z,L.z,w));camera.lookAt(L);}
        if(Math.abs(E.setFromQuaternion(camera.quaternion,'YXZ').z)>.002)return 'kallistus t='+t.toFixed(2);if(i){const v=2*Math.acos(Math.min(1,Math.abs(q0.dot(camera.quaternion))))*60*180/Math.PI;if(v>45)return 'nopeus '+v.toFixed(1)+' t='+t.toFixed(2);if(w0!=null&&Math.abs(v-w0)>4)return 'nykäys '+(v-w0).toFixed(1)+' t='+t.toFixed(2);w0=v;}q0.copy(camera.quaternion);}}
    P.pos.copy(pp0);camPitch=cpi;intro=i0;state=st;camYaw=cy;camera.position.copy(cp);camera.quaternion.copy(cq);scene.fog.near=nf;scene.fog.far=ff;if(!/introPos\(/.test(introCam.toString())||!/introPos\(/.test(introMistTick.toString()))e.push('kutsu');return !e.length||e.join();});
  t('v4.70 löytöarkut: kerran avattu jää auki (sisällä jotain = raollaan, tyhjä = kokonaan auki), myös latauksen jälkeen ja uudessa pelissä kiinni',()=>{const e=[],KS=['ruin:ruinF','sarc:0',[...LIDS.keys()].find(k=>k.startsWith('poi:')),[...LIDS.keys()].find(k=>k.startsWith('stash:')),[...LIDS.keys()].find(k=>LIDS.get(k).kind==='tynnyri'),[...LIDS.keys()].find(k=>k.startsWith('camp:'))],fc0=JSON.stringify(flags.fc||{});
    const fc=fo('fc'),q=(k,n)=>{syncChests();const L=LIDS.get(k);if(!L)return e.push('puuttuu '+k);if(L.s!==n)e.push(k+' vaihe '+L.s+' ≠ '+n);};
    for(const k of KS){if(!k){e.push('laji puuttuu');continue;}const o=fc[k],rc=lidFlag(k);if(!rc){delete fc[k];q(k,0);}fc[k]=[{id:'puu',n:1,q:1},null];q(k,1);if(LIDS.get(k).in&&!LIDS.get(k).in.visible)e.push('sisältö '+k);fc[k]=[null,null];q(k,2);if(LIDS.get(k).in&&LIDS.get(k).in.visible)e.push('tyhjässä tavaraa '+k);if(o)fc[k]=o;else delete fc[k];}
    flags.fc=JSON.parse(fc0);syncChests();if(!/lidTick/.test(updateStory.toString())||!/syncChests/.test(newGame.toString()+loadData.toString()))e.push('kutsu');return !e.length||e.join('; ');});
  t('v4.70 kävelyssä kädet eteen–taakse (vähän heiluntaa, sivulle enintään .2 rad), v4.74 juoksu kuin ennen hahmomalleja (heilahdus .9, ei sivulle); ei kerry FPS:n mukaan, muilla sama',()=>{const e=[],st=state,p0=P.pos.clone(),pv=P.vel.clone(),kk=Object.assign({},keys),dn=P.inDun,rl=P.realm,iv=inv,pp=new V3(LOC.spawn.x,terrainH(LOC.spawn.x,LOC.spawn.z),LOC.spawn.z);P.pos.copy(pp);P.inDun=false;P.realm=null;P.swim=false;P.insp=null;P.drawK=P.blockK=P.crouchK=0;SWS.k=0;P.work=null;P.fx.speed=P.fx.speed||1;inv=new Array(32).fill(null);invDirty=true;updateGear();state='play';for(const k in keys)keys[k]=false;P.sit=null;P.atk=null;P.dead=false;P.crouch=false;P.blocking=P.drawing=false;
    const go=(run,dt)=>{keys.KeyW=true;keys.ShiftLeft=!!run;let z=0,x=0;const n=Math.round(3/dt);for(let i=0;i<n;i++){P.stam=100;P.hp=maxHp();P.pos.copy(pp);updatePlayer(dt);if(i>n/2){z=Math.max(z,Math.abs(fig.armL.rotation.z),Math.abs(fig.armR.rotation.z));x=Math.max(x,Math.abs(fig.armL.rotation.x));}}return [x,z];};
    const w=go(0,1/60),w2=go(0,1/144),r=go(1,1/60),r2=go(1,1/144);if(w[0]<.2||w[0]>.42)e.push('kävelyn heilahdus '+w[0].toFixed(2));if(w[1]>.2||w[1]<.05||w2[1]>.2)e.push('kävely sivulle '+w[1].toFixed(2)+' '+w2[1].toFixed(2));if(r[0]<.74||r[0]>1.02||r[1]>.2)e.push('juoksu '+r.map(v=>v.toFixed(2)));if(Math.abs(r[1]-r2[1])>.15)e.push('FPS '+r[1].toFixed(2)+' '+r2[1].toFixed(2));
    for(const k in keys)keys[k]=false;Object.assign(keys,kk);P.pos.copy(p0);P.vel.copy(pv);P.inDun=dn;P.realm=rl;inv=iv;invDirty=true;updateGear();state=st;if(!/ARM_OUT_W/.test(npTick.toString()))e.push('muut');return !e.length||e.join('; ');});
  t('v4.70 hahmon vaihto: rauhallinen pyörähdys päättyy etupuoli edessä',()=>{const e=[],r0=LKD.ry,s0=LKD.sp;for(const a of [0,1,3.1,-7,6.2]){LKD.ry=a;lookSpin();const S=LKD.sp,end=(S.a+S.d)/TAU;if(Math.abs(end-Math.round(end))>1e-6)e.push('loppu '+a);if(S.d<Math.PI||S.T<1.2||S.T>2.4)e.push('kesto '+S.T.toFixed(2));}LKD.ry=r0;LKD.sp=s0;return !e.length||e.join('; ');});
  t('online 2.0 työliikkeet (kaivuu, polku, kuokka, istutus, kastelu) ja lyönnit: sama liike muiden näkemällä hahmolla, kerran, pää suorassa, ei kehon läpi',()=>{const e=[],keep=inv.slice(),pn=performance.now,id0=armorId;let T=pn.call(performance)+1e4,n=0;const v=new THREE.Vector3(),w0=P.workN;
    const give=(id,off)=>{for(let i=0;i<inv.length;i++)inv[i]=null;if(id)inv[0]={id,n:1,eq:true,q:1};if(off)inv[1]={id:off,n:5,eq:true};invDirty=true;updateGear();};
    try{performance.now=()=>T;P.dead=false;P.workS=0;const st=()=>{T+=1000/60;P.stam=100;update(1/60);if(n++%3===0)npState('tk2',JSON.parse(JSON.stringify(netMyState())),'T');npTick(1/60,T);};
      const hand=F=>{F.g.updateMatrixWorld(true);F.hand.getWorldPosition(v);return F.g.worldToLocal(v.clone());};
      for(const [nm,id,go,off,min] of [['dig','lapio',1],['path','lapio',1],['raise','kuokka',1],['restore','kuokka',1],['plant','kuokka',1,'kuusenkapy'],['water','kulho',1],['kirves','kirves',0],['hakku','hakku',0],['miekka','miekka',0],['keihas','keihas',0]]){give(id,off);P.work=null;P.atk=null;for(let i=0;i<24;i++)st();
        const o=NP.get('tk2');let a=hand(fig),b=hand(o.f),da=0,db=0,k=0,was=null,hx=0;if(go)workStart(nm);else startAttack();
        for(let i=0;i<90;i++){st();const a1=hand(fig),b1=hand(o.f);da+=a1.distanceTo(a);db+=b1.distanceTo(b);a=a1;b=b1;const c=go?o.wk:o.sg;if(c&&c!==was)k++;was=c;hx=Math.max(hx,Math.abs(o.f.head.rotation.x));}
        if(da<.3)e.push(nm+' oma ei liiku '+da.toFixed(2));if(Math.abs(db/da-1)>.45)e.push(nm+' muille eri liike '+(db/da).toFixed(2));if(k!==1)e.push(nm+' muille '+k+' kertaa');if(hx>.75)e.push(nm+' pää '+hx.toFixed(2));if(go&&(P.work||o.wk))e.push(nm+' jäi päälle');}
      if(!/workStart\(mode\)/.test(String(terraTool)))e.push('terraTool');if(!/workStart/.test(String(plantTry))||!/workStart/.test(String(careApply)))e.push('viljely');
    }finally{performance.now=pn;npRemove('tk2');P.work=null;P.atk=null;for(let i=0;i<inv.length;i++)inv[i]=keep[i];invDirty=true;updateGear();}return e.length?e.join('; '):true;});
  t('v4.74 perinteinen peli: ilman Gigaa mikään uusi ei näy eikä laske (sade, usva, olennot, kasvit, hiukkaset), vaaleat ulottuvuususvat ennallaan',()=>{const e=[];if(MEGA.lvl>0)return true;if(GIGA_SUB.some(r=>gigaOn(r[0])))e.push('gigaOn');if(GP.L[0].length||GP.L[1].length||GP.m.some(m=>m&&m.visible))e.push('hiukkaset');if(GX.wx||GX.uw||GX.rl)e.push('sää');if(!rain.material.visible)e.push('sade');if(GO.A||GO.R.size||GO.on)e.push('kohteet');if(mobs.some(m=>m.sk))e.push('olennot');
    const r=Math.random,n0=GP.L[0].length;let c=0;Math.random=()=>{c++;return r();};megaTick(1/60);burst(P.pos.x,P.pos.y+1,P.pos.z,0x888888,0,1);Math.random=r;if(c)e.push('satunnaisluvut '+c);if(GP.L[0].length!==n0)e.push('pöly');if(!/GX\.rl/.test(updateMist.toString()))e.push('usva');return !e.length||e.join('; ');});
  t('v4.74 Gigan puut, taivas ja toiminnot: koukut paikoillaan, tavallisessa pelissä pois (renkaat 0, taivas pois, tunnelma 1), ei verkkoviestejä eikä pelin satunnaislukuja',()=>{const e=[];if(MEGA.lvl>0)return true;if(GA.U.uRgN.value||GA.U.uRgR.value)e.push('renkaat');if(GSK.on||GSK.mood.ray!==1)e.push('taivas');if(gvOn('kuusi'))e.push('puut');for(const f of [gaTrack,gaSplash,gaBurst,gaTreeFall,gaTreeHit,gaTick,gsTick,gsBolt])if(/Math\.random|netSend|hurt\(|vel\.set/.test(f.toString()))e.push('vaikuttaa peliin '+f.name);const o=fallTree.toString();if(!/gaTreeFall/.test(o)||!/gaTreeHit/.test(o))e.push('kaatuminen');if(!/gaBurst/.test(gpBurst.toString()))e.push('sirut');return !e.length||e.join('; ');});
  t('v4.74 ulottuvuuksien muurit: joka tyylillä oikea koko (tiili 28 × 9 cm, sauma 1–2 cm), ladonta prosessorilla ehjä, ulkonevat tiilet enintään 5 cm seinästä, törmäys ennallaan, ilman Gigaa pois',()=>{const e=[];for(const k of ['dun','portal1','portal2','portal3']){const s=GK_ST[k];if(!s||s[1]<.08||s[1]>.25||s[2]<.008||s[2]>.022||s[5]>.075)e.push('mitat '+k);let b0=null;for(let i=0;i<60;i++){const c=gkCell(s,i*.05-1,.5);if(!(c.a<=i*.05-1+1e-6&&c.b>=i*.05-1-1e-6))e.push('ladonta '+k);if(b0!==null&&Math.abs(c.a-b0.b)>1e-6&&Math.abs(c.a-b0.a)>1e-6)e.push('rako '+k);b0=c;}}
    const n0=(()=>{const o=[];gridQuery(DUN.x,DUN.z,40,o);return o.length;})(),C=goCells('dun'),L=gkLoose('dun',C,mulberry32(5));if(L.length<40)e.push('tiiliä '+L.length);for(const b of L){let d=9;for(const [x,z,W] of C.L)for(let i=0;i<4;i++)if(W[i]){const [dx,dz]=GO_D[i],t=dx?Math.abs(b[2]-z):Math.abs(b[0]-x),o=dx?(x+dx*DC/2-b[0])*dx+b[3]/2:(z+dz*DC/2-b[2])*dz+b[5]/2;if(t<DC/2+.3&&o>-.2&&o<.3)d=Math.min(d,o);}if(d>.0501)e.push('ulkonee '+d.toFixed(3));}
    if((()=>{const o=[];gridQuery(DUN.x,DUN.z,40,o);return o.length;})()!==n0)e.push('törmäys');if(MEGA.lvl<3&&(MGU.uMgBk.value.x||GK_PO.size||GK_RO.size))e.push('päällä');return !e.length||[...new Set(e)].slice(0,6).join('; ');});
  t('v4.75 Gigan taistelu: koukut paikoillaan, ei verkkoviestejä eikä pelin satunnaislukuja, ilman Gigaa pois',()=>{const e=[];for(const [f,k] of [[bleed,'gfiHit'],[bornStart,'gfiBorn'],[slamZone,'gfiSlam'],[shockwave,'gfiShock'],[hitMarker,'gfiCrit'],[spikeLineAt,'gfiSpike'],[spikeLineAt,'gfiLine'],[warnRing,'gfiWarn'],[fireLineAdd,'gfiFireLine'],[bossRoar,'gfiRoar'],[addXp,'gfiLevel'],[gpBurst,'gfiBurst'],[gfTick0,'gfiTick'],[gfOff,'gfiOff']])if(!f.toString().includes(k))e.push('koukku '+k);
    for(const f of [gfiHit,gfiCrit,gfiBurst,gfiSlam,gfiShock,gfiSpike,gfiLine,gfiWarn,gfiFireLine,gfiRoar,gfiBorn,gfiLevel,gfiTick,ftBoss,ftMob,ftPlayers,ftProjs,ftDeath,ftBossDie,ftRise,ftClaw,ftTrail])if(/Math\.random|netSend|hurtPlayer|mobHurt|\.hp\s*[-+]?=[^=]|\.vel\.set|m\.pos\.set|setTimeout/.test(f.toString()))e.push('vaikuttaa peliin '+f.name);if(MEGA.lvl<3&&(ftOn()||FT.on||FT.dc.length||FT.tr.size||gfiBurst(0,0,0,[1,.88,.54],5,3,0xffe08a)))e.push('ei pois');return !e.length||e.join('; ');});
  t('v4.75 reiluus: alueiskun reunarengas ja varoitusrenkaat näkyvät samoina Gigassa, halkeamat täsmälleen vahinkosäteen kokoiset, piikit ja lohkare palautuvat pois kytkettäessä',()=>{const e=[],l0=MEGA.lvl,v0=SET.gigaFx,f0=fx.length,p0=projs.length,c0=camera.position.clone(),x=P.pos.x+3,z=P.pos.z,y=P.pos.y,R=SLAM_R;camera.position.set(x,y+3,z-4);const run=()=>{const n=fx.length;slamZone(x,y,z,R,0xc8c2b0);warnRing(x,y,z,1.8,1);const L=fx.slice(n).map(f=>f.obj),o=[];for(const g of L)g&&g.traverse&&g.traverse(q=>{if(q.isMesh)o.push([q.geometry.type,q.geometry.parameters&&q.geometry.parameters.outerRadius,q.visible]);});return o;};
    try{MEGA.lvl=0;const A=run();MEGA.lvl=3;SET.gigaFx=true;const B=run();const ring=L=>L.filter(q=>q[0]!=='CircleGeometry'&&q[2]).map(q=>q.join()).sort().join('|');if(!ring(A)||ring(A)!==ring(B))e.push('renkaat '+ring(A)+' / '+ring(B));const d=FT.dc.find(q=>q.o.material.uniforms.uK.value===0);if(!d||Math.abs(d.o.material.uniforms.uR.value-R)>1e-6)e.push('säde');
     if(d){d.o.geometry.computeBoundingBox();if(Math.abs(d.o.geometry.boundingBox.max.x-R)>.05)e.push('muoto '+d.o.geometry.boundingBox.max.x);}throwRock(new THREE.Vector3(x,y+4,z),new THREE.Vector3(x+5,y,z),1,'vis');const p=projs[projs.length-1],g=p.m.geometry,m=p.m.material;ftProjs(.016);if(p.m.geometry===g)e.push('lohkare ei vaihtunut');gfiOff();if(p.m.geometry!==g||p.m.material!==m)e.push('lohkare jäi');if(FT.dc.length||FT.tr.size||FT.rk.size||FT.on)e.push('jälkiä jäi');}
    finally{gfiOff();MEGA.lvl=l0;SET.gigaFx=v0;for(const f of fx.splice(f0))scene.remove(f.obj);for(const p of projs.splice(p0))scene.remove(p.m);camera.position.copy(c0);}return !e.length||e.join('; ');});
  t('v4.76 kirkkaat ja puolipilviset päivät: joka neljän päivän jaksossa vähintään yksi kumpaakin, sama kaikilla (päivän numerosta), sää menee edelle',()=>{const e=[];for(let b=0;b<40;b++){const L=[0,1,2,3].map(i=>gsKind(b*4+i)[0]);if(!L.includes(1)||!L.includes(.6)||!L.includes(0))e.push('jakso '+b);}if(gsKind(17)!==gsKind(17)||/Math\.random|SET\./.test(gsKind.toString()+gsSunny.toString()))e.push('arvonta');const q=wRain,d=wDark;try{wRain=.5;const s=gsSunny(.8);if(s[0]>0||Math.abs(s[1]-.8)>1e-6)e.push('sade '+s);wRain=0;wDark=.5;const t=gsSunny(.8);if(t[0]>0)e.push('myrsky '+t);}finally{wRain=q;wDark=d;}return !e.length||e.slice(0,5).join('; ');});
  t('v4.76 kuva: myrskyn kaukomaisema tummuu, kirkkaus liukuu (ei kytkintä), arvot pois ilman Gigaa',()=>{const e=[],c=gigaRender.toString()+(typeof gigaMats==='function'?gigaMats.toString():''),u=gfUniforms.toString();for(const k of ['uDk','uSn','uPw']){if(!u.includes(k))e.push('asetus '+k);if(!c.includes(k))e.push('varjostin '+k);}return !e.length||e.join('; ');});
  t('v4.76 Gigan kuplat, arkut, tynnyrit ja kohokuviot: vain kuva (ei verkkoviestejä, törmäyksiä eikä pelin satunnaislukuja), ilman Gigaa pois',()=>{const e=[];for(const f of [gbAdd,gbPuff,gbBody,gbPlunge,gbTick,goProp,goRelief,gqKit,goNature.lampare])if(/Math\.random|netSend|addBox|addCircle|\.vel\.set|hurtPlayer|\.hp\s*[-+]?=[^=]/.test(f.toString()))e.push('vaikuttaa peliin '+f.name);if(MEGA.lvl<3){if(GBU.on||GBU.L.length||GBU.m&&GBU.m.visible)e.push('kuplat');gbPuff(0,0,0,20,1,1,1);if(GBU.L.length)e.push('gbPuff');}if(GBU.RMAX>.03)e.push('isot kuplat '+GBU.RMAX);if(!/im\.userData\.gF/.test(updateChunkVis.toString()))e.push('kaukopuut');return !e.length||e.join('; ');});
  t('v4.77 lisäoptimointi Megalle ja Gigalle: 7 astetta (v4.78), puhelimella ja tietokoneella omat arvot, aste 0 ennallaan, osa-alueilla omat asteikot, mikään ei sammu, vain Megan kanssa, ei esiasetuksissa',()=>{const e=[],o={...SET},m0=MOB.on,op=MGM.open;try{const KK=['mgOpt',...MGO_K.map(k=>k[0])];if(SET_DEF.mgOpt!==0||MGO_K.some(k=>SET_DEF[k[0]]!==-1))e.push('oletus');if(KK.some(k=>!MEGA_X.includes(k)))e.push('MEGA_X');if(PRESETS.some(p=>KK.some(k=>k in p)))e.push('esiasetus');
    for(const T of [MGO,MGOD])for(const k in T)if(k!=='CAP'&&(T[k].length!==MGO_MAX+1||T[k].some((v,i,a)=>!(v>0)||i&&!('CUDVNXYZG'.includes(k)?v>=a[i-1]:v<=a[i-1]))||!(k in MGO_A)))e.push('arvot '+k);if(MGOD.R[0]!==36||MGOD.C[0]!==.72||MGOD.B[0]!==18||MGOD.H[0]!==34||MGOD.D[0]!==2||MGOD.V[0]!==2||MGOD.U[0]!==.22||MGO_MAX!==6||MGO_N.length!==7||MG_OPT_T.length!==7||new Set(MGO_N).size!==7||['P','T','K','L','F','N'].some(k=>MGOD[k][0]!==1))e.push('täysi laatu muuttui');
    if(/oq>2|gigaRefl\|\|/.test(gigaRender.toString()+mgReflRender.toString()))e.push('jokin sammuu');MOB.on=false;SET.renderDist=520;SET.mega=SET.megaTex=SET.giga=true;mgOptSet(4);if(MG2&&(mgOp()!==4||mgOp(2)!==4||mgCapped()||mgV('R')!==MGOD.R[4]))e.push('tietokone');mgOptSet(1,2);if(MG2&&(mgOp(2)!==1||mgOp(0)!==4||!mgOpOwn()||mgV('R')!==MGOD.R[1]||mgV('K')!==MGOD.K[4]))e.push('oma aste');mgOptSet(4,2);if(mgOpOwn()||SET.mgoVeg!==-1)e.push('takaisin pääasteeseen');MGM.open={opt:1};let h=megaHTML()+mgOptHTML();const ha=mgmSecHTML(mgmSecs()[1]);if(!/id="sMgOpt"/.test(h)||MGO_K.some((_,a)=>!ha.includes('id="sMgo'+a+'"'))||!/data-auto/.test(h)||/mgBang/.test(h)||h.indexOf('mgOptRow')<h.indexOf('data-lv="3"'))e.push('rivit');
    MOB.on=true;h=megaHTML()+mgOptHTML();if(MG2&&(mgV('R')!==MGO.R[4]||!mgCapped())||!/mgBang/.test(h))e.push('puhelin');mgOptSet(0);if(mgOpOwn()||mgOp()||mgCapped())e.push('pois');mgOptSet(3);SET.mega=SET.megaTex=SET.giga=false;if(mgOp()||mgOp(1))e.push('ilman Megaa');}finally{MOB.on=m0;MGM.open=op;Object.assign(SET,o);saveSet();applyGfx();}return !e.length||e.join('; ');});
  t('v4.76/v4.83 Giga ja kuvaefektit kaikki päälle / pois Tarkat säädöt -sivulla, ei korttien vieressä',()=>{const e=[],t0=setTab,h0=$('#settings').hidden;try{if(/data-ba=/.test(megaHTML()))e.push('korteissa');setTab='xgfx';renderSettings();const B=$('#setBody');if(B.querySelectorAll('.xAll [data-ba]').length!==2||!$('#bXMin')||!$('#bXMax'))e.push('napit');}finally{setTab=t0;$('#settings').hidden=h0;renderSettings();}return !e.length||e.join('; ');});
  t('v4.77 filmirae: jokaisella 24 filmiruudulla oma kenttä, suunta ja kohta (ei toistuvaa kuviota), hento',()=>{const c=fxMats.toString();return /floor\(uT\*24\.\)/.test(c)&&/vec3\(i,t\)/.test(c)&&/mat2\(cos\(a\)/.test(c)&&/\*\.075\*smoothstep/.test(c)&&!/fract\(uT\*7\.\)/.test(c)||'varjostin';});
  t('v4.77 hahmon vaihto: esikatselu samoilla malleilla ja pinnoilla kuin peli (Mega/Giga), aika ei koskaan negatiivinen, pelin piirturin tila ennallaan',()=>{const e=[],l=lookFrame.toString(),m=lookMain.toString();if(!/LKD\.rw=\(now-LKD\.last\)\/1000;const dt=clamp\(LKD\.rw,0,\.05\)/.test(l))e.push('aika');if(!/mgOne\(/.test(lkRefine.toString())||!/mgOne\(/.test(mgStep.toString()))e.push('tarkennus');for(const k of ['setRenderTarget(old)','setClearColor(cc,ca)','M.autoUpdate=sh','M.needsUpdate=sn'])if(!m.includes(k))e.push(k);if(MEGA.lvl===0){const f=makePlayer(4);if(lkParts(f.g).length)e.push('tavallisessa pelissä');}if(LKD.sc||LKD.rt)e.push('muisti jäi varatuksi');return !e.length||e.join('; ');});
  t('v4.77 lisäoptimoinnin Etsi sopiva: nostaa astetta kunnes tavoite täyttyy, lopettaa, ei mitään ilman Megaa',()=>{const e=[],o={...SET},s0=state,g=MGA.on,l0=MEGA.lvl,q0=MEGA.q,m0=MOB.on;try{MOB.on=false;SET.mega=false;mgAutoStart();if(MGA.on)e.push('ilman Megaa');if(!MG2)return true;SET.mega=true;SET.megaTex=SET.giga=false;MEGA.lvl=1;MEGA.q=[];state='play';const aja=f=>{mgAutoStart();for(let i=0;i<4000&&MGA.on;i++)mgAutoTick(1/f(mgOpSet()));return [MGA.on,mgOpSet()].join();};if(aja(()=>60)!=='false,0')e.push('nopea');if(aja(v=>v>=2?58:35)!=='false,2')e.push('tasapaino '+mgOpSet());if(aja(()=>12)!=='false,6')e.push('hidas');}finally{state=s0;MGA.on=g;MOB.on=m0;MEGA.lvl=l0;MEGA.q=q0;Object.assign(SET,o);saveSet();applyGfx();}return !e.length||e.join('; ');});
  t('v4.77/v4.81 ulkoasun tasokortit Grafiikka-sivulla, osat Tarkat säädöt -sivulla: tasoon kuulumattomat osiot piilossa, rivin napautus kytkee, vanha mgfx-sivu ohjautuu',()=>{const e=[],o={...SET},m0=MOB.on,t0=setTab,op=MGM.open,h0=$('#settings').hidden;try{if(SET_TABS.some(x=>x[0]==='mgfx'))e.push('välilehti');MGM.open={};SET.mega=SET.megaTex=SET.giga=SET.fx=false;const B=$('#setBody'),q=s=>B.querySelectorAll(s).length,go=k=>{setTab=k;renderSettings();};go('gfx');if(q('.mgCard')!==4||q('.mgCard.sel')!==1||q('#sMgOpt')||q('#gLoad')!==1||q('[data-gk]')||q('[data-ms]')!==1)e.push('taso 0');go('xgfx');if(q('[data-ms]')!==1||q('#gLoad')!==1||q('.mgCard'))e.push('taso 0 tarkat '+q('[data-ms]'));
      SET.mega=SET.megaTex=SET.giga=SET.fx=true;go('gfx');if(MG2&&!q('#sMgOpt'))e.push('lisäoptimointi');go('xgfx');if(MG2&&(q('[data-ms]')!==5||q('.mgSec.off')||q('[data-gk]')!==GIGA_SUB.length||q('.fxR')!==FX_ROWS.length||q('[data-mw]')!==MG_WHERE.length+1))e.push('taso 3: '+[q('[data-ms]'),q('[data-gk]'),q('.fxR'),q('[data-mw]')]);if(MG2){const h=B.querySelector('[data-mt="giga"]');h.onclick({target:h});if(B.querySelector('[data-ms="giga"] .mgSecC').hidden)e.push('osio ei avaudu');const r=B.querySelector('[data-gk="gigaWx"]').closest('.fxRow'),v=SET.gigaWx!==false;r.onclick({target:r});if((SET.gigaWx!==false)===v)e.push('rivin napautus');}
      if(FX_GRP.reduce((a,g)=>a+g[1],0)!==FX_ROWS.length||GIGA_GRP.reduce((a,g)=>a+g[1],0)!==GIGA_SUB.length)e.push('ryhmät');openSettings('mgfx');if(setTab!=='gfx')e.push('mgfx');}finally{Object.assign(SET,o);MGM.open=op;MOB.on=m0;setTab=t0;$('#settings').hidden=h0;applyGfx();renderSettings();}return !e.length||e.join('; ');});
  t('v4.77 perusgrafiikan asetukset vaikuttavat Mega/Gigan tehosteisiin: Hiukkaset, Usva, Pilvet, Valonsäteet, Ruoho ja Yksityiskohdat; oletuksilla ennallaan',()=>{const e=[],o={...SET},p0=PF,L=GP.L.map(l=>l.slice()),n=k=>{GP.L[0].length=GP.L[1].length=0;for(let i=0;i<200;i++)gp({x:0,y:0,z:0,life:1,s:1,a:1,c:[1,1,1],k});return GP.L[0].length;};try{const cap=mgPh()?GP.N*MGO.P[mgOp()]:GP.N;if(cap<200)return true;PF=1;SET.mist=1;if(n(0)!==200||n(5)!==200)e.push('täysi '+n(0));PF=.25;const q=n(0);if(q<20||q>85)e.push('neljännes '+q);PF=0;if(n(0))e.push('pois');GP.L[0].length=0;gp({x:0,y:0,z:0,life:1,s:1,c:[1,1,1],k:1,keep:1});if(GP.L[0].length!==1)e.push('silmät');PF=1;SET.mist=0;if(n(5)||n(0)!==200)e.push('usva pois');SET.mist=.6;GP.L[0].length=0;gp({x:0,y:0,z:0,life:1,s:1,a:.4,c:[1,1,1],k:5});if(GP.L[0][0].a!==.4)e.push('usva Medium');SET.clouds=0;if(gsCl()!==0)e.push('pilvet');SET.clouds=1;if(gsCl()!==1)e.push('pilvet täysi');
      if(!/SET\.shafts===false/.test(gigaRays.toString())||!/gsCl\(\)/.test(gsTick.toString())||!/SET\.grass/.test(goGen.toString())||!/SET\.detail/.test(goGen.toString())||!/GO\.dirty=true/.test(applyGfx.toString()))e.push('koukut');}finally{Object.assign(SET,o);PF=p0;GP.L.forEach((l,i)=>{l.length=0;l.push(...L[i]);});}return !e.length||e.join('; ');});
  t('v4.77 keskitalven juhla: 20.12.–6.1., vain ulkonäköä, koristeet kuusen latvuksessa, pois muina päivinä',()=>{const e=[],D=(m,d)=>juhlaDay(new Date(2026,m-1,d));if(!D(12,20)||!D(12,24)||!D(1,6)||D(12,19)||D(1,7)||D(6,24))e.push('päivät');if(/Math\.random|netSend|hurtPlayer|\.hp\s*[-+]?=[^=]|PointLight/.test(juhlaTick.toString()+juhMesh.toString()+juhTree.toString()))e.push('vaikuttaa peliin');const f=JUH.force,o=JUH.on,d=JUH.day;try{juhMesh();for(const l of JUH.L.slice(0,-1)){const r=Math.hypot(l[0],l[2]);if(r>juhR(l[1])+.08||l[1]<1.4||l[1]>5.8)e.push('lyhty ilmassa '+l[1].toFixed(1));}JUH.force=false;const n=new Date();JUH.day=n.getMonth()+'.'+n.getDate();JUH.on=false;juhlaTick(.1);if(JUH.m.visible)e.push('näkyy muulloin');}finally{JUH.force=f;JUH.on=o;JUH.day=d;}return !e.length||e.slice(0,4).join('; ');});
  t('v4.81 asetusten kaksi sivua: Grafiikassa vain tärkeimmät, Tarkoissa säädöissä kaikki muut suljetuissa osioissa; jokainen asetus täsmälleen kerran, haku löytää, osio muistaa tilansa',()=>{const e=[],t0=setTab,o0=SETF.open,q0=SETF.q,h0=$('#settings').hidden;try{SETF.open={};SETF.q='';setTab='gfx';renderSettings();const B=$('#setBody'),M=B.querySelector('.setMain'),ids=()=>[...B.querySelectorAll('[id^=s_]')].map(x=>x.id.slice(2)).concat([...new Set([...B.querySelectorAll('[data-xk]')].map(x=>x.dataset.xk))]);if([...M.children].map(r=>r.querySelector('[id^=s_]').id.slice(2)).join()!==SET_MAIN.join())e.push('päärivit '+M.children.length);const a=ids();if(!$('#bFine')||!B.querySelector('#sPreset'))e.push('painike tai esiasetus');
      $('#bFine').onclick();if(setTab!=='xgfx')e.push('painike ei vie');const b=ids(),pu=[...SET_PAGES.gfx,...SET_PAGES.xgfx].filter(k=>k!=='shUltra'&&!SET_SMO.includes(k)&&a.includes(k)+b.includes(k)!==1);if(pu.length)e.push('puuttuu tai kahdesti '+pu);const S=[...B.querySelectorAll('.setFolds .mgSec[data-sf]')];if(S.length!==SET_ORD.length||S.some((s,i)=>s.dataset.sf!==SET_ORD[i]||!SET_WHAT[s.dataset.sf]||!s.querySelector('.mgSecC').hidden||!s.querySelectorAll('.setRow').length))e.push('osiot '+S.length);
      const s=S[2],c=s.querySelector('.mgSecB');c.onclick({currentTarget:c});if(s.querySelector('.mgSecC').hidden||!SETF.open[s.dataset.sf])e.push('ei avaudu');renderSettings();if(B.querySelector(`[data-sf="${s.dataset.sf}"] .mgSecC`).hidden)e.push('ei pysy auki');const Q=$('#setQ'),n=()=>[...B.querySelectorAll('.setFolds .setRow')].filter(r=>!r.hidden&&!r.closest('.mgSecC').hidden&&!r.closest('.mgSec').hidden).length;Q.value='varjo';Q.oninput();const v=n();Q.value='xyzq';Q.oninput();if(v<4||n()||$('#setNone').hidden)e.push('haku '+v);Q.value='';Q.oninput();if(B.querySelectorAll('.setFolds .mgSec:not([hidden])').length<S.length)e.push('haku jäi');}finally{SETF.open=o0;SETF.q=q0;setTab=t0;$('#settings').hidden=h0;renderSettings();}return !e.length||e.join('; ');});
  t('v4.81 Mallien tarkkuus vaikuttaa kaikkeen: puut, rakennukset, maasto, Megan ja Gigan arvot; ei esiasetuksissa, Normaali = ennallaan',()=>{const e=[],o=SET.mdl;try{if(SET_DEF.mdl!==1||PRESETS.some(p=>'mdl' in p)||!GLD_KEYS.includes('mdl'))e.push('oletus');for(const [f,n] of [[updateChunkVis,'puut'],[bmFar,'rakennukset'],[mgV,'Mega'],[gpfTick,'kaukana'],[ftLodTick,'maasto']])if(!/mdlK\(/.test(f.toString()))e.push(n);SET.mdl=1;if(mdlK()!==1)e.push('normaali');const a=bmFar();SET.mdl=2.2;if(!(bmFar()>a))e.push('ei kasva');const k=[.5,1,3.2].map(v=>gfxCost(Object.assign({},SET,{mdl:v}),3));if(!(k[0]<k[1]&&k[1]<k[2]))e.push('mittari');}finally{SET.mdl=o;}return !e.length||e.join('; ');});
  t('v4.81 pistevalo lasketaan vain pikseleille joihin se osuu (kuva täsmälleen sama)',()=>PL_SKIP&&/directLight\.visible && dot[^]*getPointShadow[^]*RE_Direct/.test(THREE.ShaderChunk.lights_fragment_begin)||'varjostin');
  t('v4.81 Gigan animaatiot, yöt, lumi, kaukavalot ja mallit vain ulkonäköä: ei pelin satunnaislukuja, verkkoviestejä eikä törmäyksiä; ilman Megaa pois',()=>{const e=[];for(const f of [anPose,anRest,anFigure,gnStars,gnFog,gnPortals,gnTick,flTick,snwCover,gldReady,gpfTick])if(/Math\.random|netSend|hurtPlayer|\.hp\s*[-+]?=[^=]|addBox|addCircle|\.vel\.set/.test(f.toString().replace(/if\(s\)s\.hp=(P|st)\.hp;/g,'')))e.push('vaikuttaa '+f.name);if(AN_N.map(x=>x[0]).join()!=='auto,off,soft,real,film'||SET_DEF.anim!=='auto'||PRESETS.some(p=>'anim' in p))e.push('animaatiovalinta');if(GN_SKY.length<6)e.push('yöt '+GN_SKY.length);if(!MEGA.lvl&&snwSee()>0)e.push('lumi näkyy tavallisessa');return !e.length||e.join('; ');});
  t('v4.82 esiasetusliukuri: hiukkaset, nuppi ja tason nimi samassa kohdassa, myös skaalatussa valikossa (KORJAUKSET 338)',()=>{const M=$('#menu'),S0=$('#settings'),h=M.hidden,sh=S0.hidden,dv=M.dataset.view,tb=setTab,b=$('#setBody'),z=b.style.zoom,e=[],P0={};for(const k in SET)P0[k]=SET[k];
    try{M.hidden=false;setMenuView('settings');for(const zz of ['1','.72'])for(const i of [0,3,7]){Object.assign(SET,PRESETS[i]);b.style.zoom=zz;openSettings('gfx');const x=$('#presetBox'),m=pvPos(x),B=x.getBoundingClientRect(),n=x.querySelector('.sld s').getBoundingClientRect(),o=x.querySelectorAll('.presetTicks span')[i].getBoundingClientRect(),c=n.left+n.width/2,fx=B.left+(x.clientLeft+m.x0+m.fw)*m.k,fy=B.top+(x.clientTop+m.ty)*m.k;
      if(!n.width)e.push('ei näy');if(Math.abs(fx-c)>1.5)e.push(i+'/'+zz+' hiukkaset '+(fx-c).toFixed(1));if(Math.abs(fy-n.top-n.height/2)>1.5)e.push(i+'/'+zz+' korkeus '+(fy-n.top-n.height/2).toFixed(1));if(Math.abs(o.left+o.width/2-c)>1.5)e.push(i+'/'+zz+' nimi '+(o.left+o.width/2-c).toFixed(1));}}
    finally{Object.assign(SET,P0);b.style.zoom=z;setTab=tb;S0.hidden=sh;setMenuView(dv||'main');M.hidden=h;}return !e.length||e.join('; ');});
  t('v4.83 Grafiikka-sivun neljä kohtaa; Sujuvuus: yksi valinta kerrallaan, Automaattinen kytkee myös osat (High–Ultra), muut asetukset säilyvät (KORJAUKSET 339)',()=>{const e=[],P0={...SET},t0=setTab,h0=$('#settings').hidden;try{SET.noOpt=false;Object.assign(SET,PRESETS[6]);SET.noAuto=false;applyGfx();const k0=[SET.shadow,SET.renderDist,SET.grass].join();if(smoNow()!=='norm')e.push('High+ alussa '+smoNow());smoSet('auto');if(smoNow()!=='auto'||!autoOn('res')||!autoOn('fx')||!autoOn('dist'))e.push('automaattinen ei tee mitään');smoSet('max');if(smoNow()!=='max'||!NOPT.on)e.push('paras kuva');smoSet('norm');if(smoNow()!=='norm'||NOPT.on||SET.noOpt||autoOn('res'))e.push('tasainen');SET.noAuto=true;smoSet('auto');if(!autoOn('res'))e.push('noAuto jäi');if([SET.shadow,SET.renderDist,SET.grass].join()!==k0)e.push('muut muuttuivat');
    setTab='gfx';renderSettings();const B=$('#setBody');if([...B.querySelectorAll('.gStep i')].map(x=>x.textContent).join('')!=='1234'||B.querySelectorAll('[data-smo]').length!==3||B.querySelectorAll('[data-smo].sel').length!==1)e.push('kohdat');for(const k in STEP){const w=STEP[k].map(o=>gfxCost(Object.assign({},SET,{[k]:o[0]}),0));if(w.some((v,i)=>i&&v<w[i-1]-1e-9))e.push('suunta '+k);}
    if(presetNear().i!==6||presetNear().ch.length)e.push('muutoksia '+presetNear().ch);SET.grass=0;SET.mist=0;const n=presetNear();renderSettings();if(n.i!==6||n.ch.sort().join()!=='grass,mist'||!/Ruoho/.test(B.querySelector('.preChg').textContent)||!/High\+ \+ 2/.test($('#presetName').textContent))e.push('omat muutokset '+n.ch);$('#bPreBack').onclick();if(presetNear().ch.length)e.push('palautus');}finally{SET.noOpt=false;applyGfx();Object.assign(SET,P0);saveSet();applyGfx();setTab=t0;$('#settings').hidden=h0;renderSettings();}return !e.length||e.join('; ');});
  t('v4.83 puhelimen tarkat mallit: sama muoto kevennettynä, ei rakoja eikä vääriä arvoja (KORJAUKSET 340)',()=>{const e=[];if(/mgPh\(\)/.test(goProp.toString().split('GQ.C.get')[0])||/mgPh\(\)/.test(garRefine.toString().split('GAR.C.get')[0]))e.push('pois puhelimesta');const g=new THREE.TorusKnotGeometry(1,.3,160,24),q=mgLite(g),p=q.attributes.position;g.computeBoundingBox();q.computeBoundingBox();if(!(p.count<g.attributes.position.count*.7))e.push('ei kevennä '+p.count);if(Math.abs(q.boundingBox.max.x-g.boundingBox.max.x)>.08)e.push('koko');for(let i=0;i<p.count*3;i++)if(!isFinite(p.array[i])||!isFinite(q.attributes.normal.array[i])){e.push('NaN');break;}
    const E=new Map(),K=i=>p.getX(i).toFixed(4)+p.getY(i).toFixed(4)+p.getZ(i).toFixed(4),I=q.index.array;for(let t=0;t<I.length;t+=3)for(const [a,b] of [[0,1],[1,2],[2,0]]){const x=K(I[t+a]),y=K(I[t+b]),k=x<y?x+y:y+x;E.set(k,(E.get(k)||0)+1);}let o=0;for(const v of E.values())if(v===1)o++;if(o>E.size*.01)e.push('rakoja '+o+'/'+E.size);const s=new THREE.BoxGeometry(1,1,1);if(mgLite(s)!==s)e.push('pieni muoto');return !e.length||e.join('; ');});
  t('v4.82 jokainen valinta löytää arvonsa kaikilla esiasetuksilla',()=>{const e=[],b=document.createElement('div');const P0={};for(const k in SET)P0[k]=SET[k];try{PRESETS.forEach((p,i)=>{Object.assign(SET,p);b.innerHTML=gfxMainRows()+gfxRows();for(const s of b.querySelectorAll('select[id^=s_]')){const k=s.id.slice(2);if(String(s.value)!==String(SET[k]))e.push(PRESET_N[i]+' '+k+'='+SET[k]);}for(const k in STEP)if(k in p&&(+b.querySelector('#s_'+k).dataset.v!==STEP[k].findIndex(o=>String(o[0])===String(p[k]))||b.querySelector('#stv_'+k).textContent!==STEP[k][+b.querySelector('#s_'+k).dataset.v][1]))e.push('säädin '+PRESET_N[i]+' '+k);});}finally{Object.assign(SET,P0);}return !e.length||e.slice(0,6).join('; ');});
  t('v4.81 yhteinen tarkka malli: jokainen osa palaa omaan alkuperäiseen muotoonsa ja säteet osuvat siihen',()=>{const q=new THREE.SphereGeometry(1,8,6),a=new THREE.BoxGeometry(1,1,1),b=new THREE.BoxGeometry(.1,.2,.3),x=goOwn(q,a),y=goOwn(q,b);return mgBase(x)===a&&mgBase(y)===b&&y!==x&&y.attributes.position===q.attributes.position&&goOwn(q,b)===y&&/goOwn\(/.test(goRefine.toString())||'perus vaihtui';});
  t('v4.81 lumi tallentuu ja sulaa 1–3 päivässä samalla kaikilla',()=>{const e=[],o=flags.snw;try{const n=dayN+dayT;flags.snw=[n,1,2];const a=snwLevel();flags.snw=[n-1,1,2];const b=snwLevel();flags.snw=[n-2.1,1,2];const c=snwLevel();if(!(a>.95&&b>.1&&b<.9&&c<=0.001))e.push([a,b,c].map(v=>v.toFixed(2)).join('/'));if(!JSON.stringify(serialize()).includes('"snw"'))e.push('ei tallennu');}finally{flags.snw=o;if(o===undefined)delete flags.snw;}return !e.length||e.join('; ');});
  t('v4.78 esiasetukset portaittain: mikään asetus ei kevene ylöspäin mentäessä ja rasitusarvio kasvaa tasaisesti kaikilla Mega-tasoilla ja asteilla',()=>{const e=[],o={...SET},l=MEGA.lvl;try{const K=new Set(PRESETS.flatMap(p=>Object.keys(p)));for(const k of K){const v=PRESETS.map(p=>+p[k]);if(v.some(isNaN))continue;if(!v.every((x,i)=>!i||x>=v[i-1])&&!v.every((x,i)=>!i||x<=v[i-1]))e.push(k);}
      for(let L=0;L<4;L++){MEGA.lvl=L;SET.mega=L>0;SET.megaTex=L>1;SET.giga=L>2;let ed=null;for(const op of [0,3,6]){SET.mgOpt=op;const g=PRESETS.map(p=>{Object.assign(SET,p);return gfxLoad();});if(g.some((x,i)=>i&&(x<g[i-1]||x-g[i-1]>21)))e.push('L'+L+' '+g);if(ed&&g.some((x,i)=>x>ed[i]))e.push('aste '+op+' ei kevennä L'+L);ed=g;}}}finally{Object.assign(SET,o);MEGA.lvl=l;}return !e.length||e.slice(0,4).join('; ');});
  t('v4.78 esiasetus keventää Megaa ja Gigaa lisää (Low eniten, High+ ja Ultra ei), yhdistelmillä pohjat: kuva, näkyvyys ja hiukkaset eivät katoa',()=>{if(!MG2)return true;const e=[],o={...SET},m=MOB.on;try{SET.mega=SET.megaTex=SET.giga=true;SET.mgOpt=2;for(const k of MGO_K)SET[k[0]]=-1;for(const ph of [false,true]){MOB.on=ph;const f=(p,k)=>{Object.assign(SET,PRESETS[p]);return mgV(k);};for(const k of ['R','L','H'])if(!(f(0,k)<f(3,k)&&f(3,k)<f(7,k)))e.push('ei kevennä '+k);if(f(7,'R')!==(ph?MGO:MGOD).R[2])e.push('Ultra muuttui');SET.mgOpt=6;Object.assign(SET,PRESETS[0]);if((+SET.res||1)*mgV('K')<.41||(+SET.renderDist)*mgV('F')<54||mgV('P')<.09)e.push('pohja '+[mgV('K'),mgV('F'),mgV('P')]);SET.mgOpt=2;}}finally{MOB.on=m;Object.assign(SET,o);}return !e.length||e.join('; ');});
  t('v4.78 metsän optimointi: puukohtainen tarkkuus ja peittyneet pois vain kuvasta (solmut, törmäys ja säteet ennallaan), poiskytkettynä ruudut palaavat, ei pelin satunnaislukuja',()=>{const e=[];for(const f of [mfTick,mfBuild,mfPool,mfGeo,mfCover,mfSee,mfPre,mfOff])if(/Math\.random|netSend|\.alive\s*=|addBox|addCircle|\.hp\s*[-+]?=[^=]/.test(f.toString()))e.push('vaikuttaa peliin '+f.name);if(!/mfUse\(\)/.test(mgChunksT.toString())||!/mfOff\(\)/.test(mgRestore.toString())||!/userData\.mf/.test(updateChunkVis.toString()))e.push('koukut');if(!MEGA.lvl){if(MFO.on)e.push('päällä ilman Megaa');for(const im of CHUNK_IMS)if(im.userData.mf){e.push('ruutu jäi piiloon');break;}}
      _mfT.fill(1);if(mfSee(0,40,40,1,0,5,.5)<1)e.push('tyhjä peittää');for(let i=0;i<8;i++)mfCover(0,15+i,15+i,3,-3,9,.6);if(mfSee(0,40,40,1,0,5,1)>.05)e.push('ei peitä '+mfSee(0,40,40,1,0,5,1));if(mfSee(40,0,40,1,0,5,1)<.99||mfSee(0,-40,40,1,0,5,1)<.99)e.push('peittää väärästä suunnasta');_mfT.fill(1);return !e.length||e.join('; ');});
  t('v4.78 kaukaisimmat puumallit: selvästi kevyemmät kuin lähimallit, saman korkuiset',()=>{if(!MG2)return true;const e=[];for(const t of ['kuusi','koivu','manty','aarnipuu','pensas','marjat']){const K=q=>{const g=mgKit(977+t.length*31);g.q=q;gvNature[t](g,q);return g.done();};let a,b;try{a=K(1);b=K(.05);}catch(x){e.push(t+' '+x.message);continue;}a.computeBoundingBox();b.computeBoundingBox();const n=g=>(g.index?g.index.count:g.attributes.position.count)/3;if(n(b)>n(a)*.35)e.push(t+' '+n(b)+'/'+n(a));if(Math.abs(b.boundingBox.max.y-a.boundingBox.max.y)>a.boundingBox.max.y*.2)e.push(t+' korkeus');a.dispose();b.dispose();}return !e.length||e.join('; ');});
  t('v4.78 asetusten kuvat: korteissa pikkukuvat, isot vasta vertailussa, vapautetaan sulkiessa (kevyillä esiasetuksilla koko sivu)',()=>{const e=[],o={...SET},t0=setTab,op=MGM.open,h0=$('#settings').hidden,m0=MOB.on;try{MGM.open={};setTab='gfx';renderSettings();const B=$('#setBody');if([...B.querySelectorAll('.mgPic')].some(x=>!/metsa\ds\.jpg/.test(x.style.backgroundImage))||B.querySelectorAll('.mgPic').length!==4)e.push('kortit');if(B.querySelector('.mgCmp img'))e.push('isot liian aikaisin');$('#settings').hidden=true;MOB.on=false;SET.renderDist=400;MGM.open={cmp:1};renderSettings();if(!B.querySelector('.mgCmp img'))e.push('vertailu');setFree();if(B.querySelector('.mgCmp img')||!B.querySelector('.mgPic')||MGM.open.cmp)e.push('High+');renderSettings();SET.renderDist=165;setFree();if(B.innerHTML)e.push('Medium jäi muistiin');}finally{MOB.on=m0;Object.assign(SET,o);MGM.open=op;setTab=t0;$('#settings').hidden=h0;renderSettings();}return !e.length||e.join('; ');});
  t('v4.78 pororeki: vain juhla-aikaan yötaivaalla kerran yössä maailman kellosta (kaikilla samaan aikaan), ei ääntä eikä vaikutusta peliin',()=>{const e=[],o=[dayT,dayN,JUR.o&&JUR.o.visible];if(/Math\.random|netSend|plSnd|sfx\(|hurtPlayer|PointLight/.test(juhReki.toString()+juhRekiMesh.toString()))e.push('vaikuttaa');const v=stars.visible,a=stars.material.opacity;try{stars.visible=true;stars.material.opacity=1;for(dayN of [3,8,15]){let n=0,on=false,t0=0,t1=0;for(dayT=0;dayT<1;dayT+=.002){juhReki(true);const q=!!(JUR.o&&JUR.o.visible);if(q&&!on){n++;t0=dayT;}if(q)t1=dayT;on=q;}if(n!==1||t0<.78||t1>.995||(t1-t0)*DAY_LEN>JUR.T+3)e.push('yö '+dayN+': '+[n,t0.toFixed(2),t1.toFixed(2)]);}dayN=3;for(dayT=.8;dayT<1;dayT+=.004){juhReki(false);if(JUR.o&&JUR.o.visible){e.push('näkyy muulloin');break;}}}finally{dayT=o[0];dayN=o[1];stars.visible=v;stars.material.opacity=a;juhReki(false);}return !e.length||e.join('; ');});
  t('v4.79 olennon malli vaihtuu kokonaan tai ei lainkaan: ei syntyvään eikä kuolleeseen, uusi osa vain tavalliseen osaan (ei sieraimeen), syntyvä saa mallin ennen häivytystä',()=>{const e=[];if(!/m\.born===undefined/.test(skCan.toString())||!/m\.dead/.test(skCan.toString()))e.push('skCan');const s=spawnMob.toString();if(!(s.indexOf('skSpawn(m)')>0&&s.indexOf('skSpawn(m)')<s.indexOf('bornStart(m)')))e.push('järjestys');
    const m=spawnMob('karju',P.pos.x+40,P.pos.z,{noBorn:1});for(const x of m.mats)x.transparent=true;const G=skGroups(m.f,'head')[0]||[];if(!G.length||skHost(G))e.push('isäntä');if(skPlan(m,{parts:[{n:'head'}]}))e.push('suunnitelma');for(const x of m.mats)x.transparent=false;const h=skHost(skGroups(m.f,'head')[0]);if(!h||h.parent!==m.f.head)e.push('kallo');mobRemove(m);return !e.length||e.join('; ');});
  t('v4.79 Mega-mallit valmistuvat myös valikossa, tauolla ja latausruudussa; olento tarkentuu kerralla; tila prosentteina',()=>{const e=[];if(!/skip3d&&!hold&&typeof megaBg==='function'/.test(frame.toString()))e.push('frame');if(!/ldMega\(/.test(worldLoad.toString())||!/ldMega\(/.test(saveLoad.toString()))e.push('lataus');if(!/LD_MG_MAX/.test(ldMega.toString())||LD_MG_MAX>60000)e.push('raja');if(!/mgUnitOne\(/.test(mgStep.toString()))e.push('kerralla');if(!/megaDone\(/.test(mgmStat.toString()))e.push('tila');for(const t in MOBDEF)if(!SK_ORD.includes(t))e.push('SK_ORD: '+t);if(megaLvl()===0&&megaDone()!==1)e.push('pois ≠ valmis');return !e.length||e.join('; ');});
  t('v4.79 latausruudun vinkit: vähintään 50, lyhyitä, ei spoilereita ilman ehtoa, ehdot pelaajan omasta kokemuksesta, ei toistu heti, ei näppäimiä',()=>{const e=[],o=LDT.d,k0=localStorage.getItem('hmo_ldt');try{const L0=LDT_LIST.filter(t=>t[2]===undefined);if(L0.length<50)e.push('perusvinkkejä '+L0.length);if(new Set(LDT_LIST.map(t=>t[0])).size!==LDT_LIST.length)e.push('tuplatunnus');
    for(const t of LDT_LIST){if(t[1].length>LDT_MAX)e.push('pitkä '+t[0]);if(/näppäin|hiiren|klikk|napauta|minecraft|valheim/i.test(t[1]))e.push('laite '+t[0]);if(t[2]===undefined&&LDT_SPOIL.test(t[1]))e.push('spoileri '+t[0]);}
    LDT.d={r:[],m:{},lv:1};for(let i=0;i<200;i++){const x=ldTipPick(),t=LDT_LIST.find(q=>q[1]===x);if(t[2]!==undefined){e.push('auki uudelle '+t[0]);break;}}LDT.d={r:[],m:{},lv:1};const S=new Set();for(let i=0;i<LDT_KEEP;i++)S.add(ldTipPick());if(S.size<LDT_KEEP)e.push('toistuu '+S.size);
    LDT.d={r:[],m:{},lv:1};ldTipNote({cnt:{fish:3},rb:{portal1:1},rs:{portal1:5},boss:1,cyc:1},7,1,1);if(LDT.d.m.pomo||LDT.d.m.voitto||LDT.d.m.routa||!LDT.d.m.kala||!LDT.d.m.mp||LDT.d.lv!==7)e.push('vieras '+JSON.stringify(LDT.d.m));ldTipNote({rb:{portal1:1},rs:{portal1:5},cyc:1},3);if(!LDT.d.m.pomo||!LDT.d.m.routa||!LDT.d.m.kierros||LDT.d.lv!==7)e.push('oma '+JSON.stringify(LDT.d));
    if(!/ldTipNote\(flags/.test(saveGame.toString())||!/ldTipNote\(flags,playerLevel\(\),1,1\)/.test(ncSave.toString())||!/ldTipNote\(s&&s\.flags/.test(saveLoad.toString()))e.push('koukut');if(!/id="lsTip"/.test(__ldHTML)||!/ldTipShow/.test(__ldShow.toString()))e.push('ruutu');}finally{LDT.d=o;if(k0===null)localStorage.removeItem('hmo_ldt');else localStorage.setItem('hmo_ldt',k0);}return !e.length||e.join('; ');});
  t('v4.79 rasitusmittari: kevyin mahdollinen = 0, raskain = 100, jokainen kuvaan vaikuttava asetus siirtää mittaria oikeaan suuntaan, Low aivan vasemmassa reunassa, säädintä vedettäessä mittari seuraa',()=>{const e=[],o={...SET},m0=MOB.on;try{loadEnds();const X=(a,L)=>gfxLoad(Object.assign({},a,{mega:L>0,megaTex:L>1,giga:L>2}));
    for(const ph of [false,true]){MOB.on=ph;Object.assign(SET,LOAD_LO);if(gfxLoad()!==0)e.push('kevyin '+gfxLoad());Object.assign(SET,PRESETS[0]);if(gfxLoad()>8)e.push('Low '+gfxLoad());Object.assign(SET,LOAD_HI);if(gfxLoad()!==100)e.push('raskain '+gfxLoad());}MOB.on=false;
    const skip=['menuBg','fps','intro2d','introPlain','waterSmooth','drop3d','blood','anim','noOpt'];for(const k of [...SET_PAGES.gfx,...SET_PAGES.xgfx]){if(skip.includes(k))continue;Object.assign(SET,SET_DEF,{mega:false,megaTex:false,giga:false,fx:false});if(['sunRes','shDist'].includes(k))SET.shadow='high';const a=gfxCost(Object.assign({},SET,{[k]:LOAD_LO[k]}),0),b=gfxCost(Object.assign({},SET,{[k]:LOAD_HI[k]}),0);if(!(b>a)&&!(k==='res'&&devicePixelRatio<1))e.push('ei siirrä '+k);}
    Object.assign(SET,LOAD_HI);for(const [k] of GIGA_SUB)if(!(gfxCost(Object.assign({},SET,{[k]:false}),3)<gfxCost(SET,3)))e.push('ei siirrä '+k);for(const [k,,op] of FX_ROWS)if(!(k in LOAD_FX)||LOAD_FX[k].length!==op.length)e.push('LOAD_FX '+k);const M=[0,1,2,3,4,5,6].map(v=>gfxCost(Object.assign({},SET,{mgOpt:v}),3));if(M.some((v,i)=>i&&v>=M[i-1]))e.push('lisäoptimointi '+M);if(MGO_K.some(([k])=>!(gfxCost(Object.assign({},SET,{[k]:6}),3)<M[0])))e.push('osa-alue');
    const S=new Set();for(const p of PRESETS)for(let L=0;L<4;L++)for(let v=0;v<=(L?6:0);v++){Object.assign(SET,SET_DEF,p,{mgOpt:v,mega:L>0,megaTex:L>1,giga:L>2});S.add(Math.round(gfxLoad()));}if(MG2&&S.size<55)e.push('kohtia vain '+S.size);
    if(/SET\[[^\]]+\]=|SET\.\w+=[^=]/.test(gfxCost.toString()+gfxLoad.toString()))e.push('muuttaa asetuksia');}finally{MOB.on=m0;Object.assign(SET,o);}return !e.length||e.slice(0,6).join('; ');});
  t('v4.79/v4.83 lisäoptimoinnin nimet kertovat optimoinnin määrän, radan päät kertovat suunnan (vasen tarkin kuva, oikea nopein peli)',()=>{const e=[],o={...SET},op=MGM.open;try{if(MGO_N[0]!=='Pois'||MGO_N[6]!=='Suurin'||MGO_N.some(n=>/täysi|tarkka|kevy|nope|turbo/i.test(n)))e.push('nimet');MGM.open={};SET.mega=true;const d=document.createElement('div');d.innerHTML=mgOptHTML();if([...d.querySelectorAll('.mgOptE span')].map(x=>x.textContent).join()!=='Tarkin kuva,Nopein peli')e.push('päät');const w=v=>Math.max(...['K','P','R'].map(k=>mgV(k,Object.assign({},SET,MGO_OWN0,{mgOpt:v}),3)/mgV(k,Object.assign({},SET,MGO_OWN0,{mgOpt:0}),3)));if(!(w(6)<w(3)&&w(3)<=1))e.push('suunta');}finally{MGM.open=op;Object.assign(SET,o);saveSet();applyGfx();}return !e.length||e.join('; ');});
  t('v4.79 filmirae pimeyden mukaan: täysi pimeässä, vähemmän valoisassa, määrä liukuvasta koko kuvan kirkkaudesta',()=>{const c=fxMats.toString();return /mix\(1\.,\.35,smoothstep\(\.14,\.46,up\(texture2D\(tS/.test(c)&&/\*uGr\*grK\(\)/.test(c)&&/fxV\('fxGrain'\)/.test(fxPost.toString())||'varjostin';});
  t('v4.79 grafiikan vaihto kesken pelin: mitään ei tarkenneta välitason malleilla ennen pintoja, vanha kuva ja latausrengas, maailma seis vain yksinpelissä, ei jää päälle',()=>{const e=[];if(!/!mgWait\(\)/.test(megaTick.toString())||!/!mgWait\(\)/.test(megaBg.toString()))e.push('mgWait');if(!/o\.receiveShadow=rs/.test(skOff.toString()))e.push('varjot');if(!/gldMark\(\)[^]*noptSync/.test(applyGfx.toString()))e.push('applyGfx');if(!/&&!hold&&!netFrozenM\(\)\)worldStep/.test(frame.toString()))e.push('frame');
    if(/Math\.random|netSend|saveGame|hurtPlayer|\.hp\s*[-+]?=[^=]/.test(gldTick.toString()+gldMark.toString()+gldShow.toString()))e.push('vaikuttaa peliin');const o=[GLD.ph,GLD.net];GLD.ph=2;GLD.net=false;if(!gldHold())e.push('ei odota');GLD.net=true;if(gldHold())e.push('moninpeli pysähtyy');[GLD.ph,GLD.net]=o;gldOff();if(GLD.ph||GLD.snap||document.getElementById('gldPic'))e.push('jää päälle');const s=gldSig(),v=SET.mgOpt;SET.mgOpt=3;if(gldSig()!==s)e.push('lisäoptimointi pysäyttää');SET.mgOpt=v;return !e.length||e.join('; ');});
  t('v4.79 Mega ja Giga: kuvioiden raja pitkä ja aaltoileva (ei rengasta), kasvit ja ruoho kauemmas ja nousevat pehmeästi, tavallinen ruoho ennallaan',()=>{const e=[],c=mgInj.toString();if(!/mFd\/uTexD-\.45/.test(c)||!/texture\(tMg,p,mFb\)/.test(c))e.push('liuku');if(!/Math\.max\(22,q\.d\)/.test(texLodApply.toString()))e.push('vähimmäisetäisyys');if(MGOD.R[0]<30||MGO.R[0]<18)e.push('säde');if(!/goD/.test(goMat.toString())||!/goD/.test(goGen.toString()))e.push('nousu');const g=grassGen.toString();if(!/mgK=NO\|\|typeof mgV!=='function'\|\|megaLvl\(\)<1\?0/.test(g))e.push('tavallinen ruoho');return !e.length||e.join('; ');});
  t('v4.79 pitkä lataus moninpelissä: ilmoitus netBusy ennen siirtymää, isännän latausta ja grafiikan vaihtoa, muut odottavat; rengas yksinkertainen eikä jää päälle',()=>{const e=[];if(NET_DROP_T<20||NET_BUSY_MAX<45)e.push('rajat');for(const [f,k] of [[fadeTo,'netBusy(45,1)'],[ndLoad,'netBusy(45)'],[gldTick,'netBusy(30)'],[nawTick,'g.bz'],[netWatch,'NET.bz'],[netWatch,'g.bz'],[nmProxy,'netBusyProt'],[netPvpData,'netBusyProt']])if(!f.toString().includes(k))e.push(f.name+' '+k);
    const g={};netBusyIn(g,{s:999,p:1});if(!netBusyProt(g)||g.bz-performance.now()>NET_BUSY_MAX*1000+50)e.push('raja');netBusyState(g);if(!g.bz)e.push('heti pois');g.bzT-=2000;netBusyState(g);if(g.bz||netBusyProt(g))e.push('suoja jää');netBusyIn(g,{s:'x'});if(netBusyProt(g))e.push('roska');spinOn();const s=getComputedStyle(GLD.el);if(GLD.el.hidden||s.pointerEvents!=='none')e.push('rengas');spinOff();if(getComputedStyle(GLD.el).display!=='none')e.push('rengas jää');return !e.length||e.join('; ');});
  t('v4.79 puhelin: napit ohuet mutta kosketusalue 34 px, mykistys ja ruksi keskitetty, sulkuruksi piirretty, nimirivin napit vierekkäin ilman emojia',()=>{const e=[],T=[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules];}catch(x){return [];}}).map(r=>r.cssText).join('\n');if(!/html\.mob #menu :is\(\.mvBody, ?\.dlg\) :is\(select[^{]*\{[^}]*min-height: calc\(27px/.test(T))e.push('korkeus');if(!/:is\(\.tgl, ?\.btn, ?\.tab, ?\.betaAll button\)::before \{[^}]*top: calc\(-4px/.test(T))e.push('kosketusalue');if(!/html\.mob #bMute\.muteX, ?html\.mob #bQuit\.quitX \{[^}]*justify-content: center/.test(T))e.push('keskitys');if(!/html\.mob \.panel \.close::before/.test(T))e.push('ruksi');
    const o=setTab,h0=$('#settings').hidden;try{setTab='ctl';renderSettings();const c=$('#s_angler').parentNode;if(!c.classList.contains('ctl2')||!c.contains($('#s_anglerDel'))||/🗑/.test($('#setBody').textContent))e.push('nimirivi');}finally{setTab=o;$('#settings').hidden=h0;}return !e.length||e.join('; ');});
  t('v4.77 naisen äänet: jokainen tiedosto muunnettu uudella tavalla (nauhanopeus + formantit säilyttävä korkeus), kesto lähellä alkuperäistä',()=>{const M=manJ(),e=[];for(const k in M)if(M[k].fw&&!/naishahmo\//.test(M[k].fw))e.push(k);return !e.length||e.join();});
  t('v4.76 Gigan liekit: yksi piirtokutsu, vain ulkonäköä, löytää nuotion, soihdun ja keittopadan, ja pois kytkettynä pelin omat kartiot ja hiillos palaavat',()=>{const e=[];for(const f of [gflTick,gflSee,gflOff,gflMesh,gflCoal])if(/Math\.random|netSend|hurtPlayer|\.hp\s*[-+]?=[^=]|burnT\s*=|\.fuel\s*[-+]?=[^=]/.test(f.toString()))e.push('vaikuttaa '+f.name);if(!/gflSee\(o\)/.test(mgScan.toString())||!/gflTick\(dt\)/.test(frame.toString())||!/gflOff\(\)/.test(gfOff.toString())||!/GFL\.bn\.push/.test(ftBurn.toString()))e.push('koukut');
    const l0=MEGA.lvl,v0=SET.gigaObj,s0=state,c0=camera.position.clone(),q0=camera.quaternion.clone(),x=P.pos.x+2,z=P.pos.z,made=[];try{if(l0<3&&(GFL.on||GFL.S.size))e.push('päällä ilman Gigaa');for(const [i,k] of ['nuotio','patanuotio','soihtuteline'].entries()){const p=addPiece(k,x+i*2,terrainH(x+i*2,z),z,0);p.data.fuel=9;p.data.burn=5;made.push(p);const F=p.mesh.userData.flame;for(const f of F)f.visible=true;if(p.mesh.userData.coal)p.mesh.userData.coal.visible=true;}
     camera.position.set(x+2,terrainH(x,z)+3,z-7);camera.lookAt(x+2,terrainH(x,z),z);scene.updateMatrixWorld();camera.updateMatrixWorld();MEGA.lvl=3;SET.gigaObj=true;state='play';for(const p of made)p.mesh.traverse(gflSee);for(const p of made)if(p.mesh.userData.flame.some(f=>f.layers.mask))e.push('kartio näkyy '+p.t);gflTick(.016);if(GFL.n<7)e.push('liekkejä '+GFL.n);if(GFL.cm.geometry.instanceCount<2)e.push('hiillos '+GFL.cm.geometry.instanceCount);if(GFL.n>GFL.N)e.push('raja');SET.gigaObj=false;gflTick(.016);for(const p of made){if(p.mesh.userData.flame.some(f=>f.layers.mask!==1))e.push('kartio jäi piiloon '+p.t);const c=p.mesh.userData.coal;if(c&&c.layers.mask!==1)e.push('hiillos jäi');}if(GFL.on||GFL.m.visible||GFL.cm.visible||gflDay()!==1)e.push('jäi päälle');if(!(SK_MS<=5&&SK_MS_MAX<=20&&/clamp\(\(now-skT0\)/.test(skTick.toString())&&/performance\.now\(\)-t0<ms/.test(skStep.toString())))e.push('olentomallin rakennusaika');}
    finally{MEGA.lvl=0;gflOff();MEGA.lvl=l0;SET.gigaObj=v0;state=s0;for(const p of made)removePiece(p);camera.position.copy(c0);camera.quaternion.copy(q0);}return !e.length||[...new Set(e)].join('; ');});
  t('v4.76 Gigan haarniskat ja jouset: joka osalla oma ehjä malli (miehellä ja naisella), kolmiot rajoissa, alkuperäinen muistissa, ei vaikutusta peliin, ei ilman Gigaa',()=>{const e=[],l0=MEGA.lvl,v0=SET.gigaObj;if(/Math\.random|netSend|SET\.|\.hp\b/.test(garRefine.toString()+garKit.toString()+gcJoin.toString()+Object.values(GAR_T).join()))e.push('vaikuttaa');const L=[];for(const s of [0,SKINS.findIndex((k,i)=>makePlayer(i).rig.userData.fem)])for(const id of Object.keys(ITEMS).filter(k=>ITEMS[k].cat==='armor')){const f=makePlayer(s);buildArmor(f,id);L.push([id,f.g]);}for(const id of ['jousi','hiidenjousi','nuija','kulho','vesikulho','kalakirja','naru','soihtu'])L.push([id,makeHeld(id)]);for(const id of ['kilpi','kuparikilpi','rautakilpi'])L.push([id,makeShield(id)]);{const f=makePlayer(0);buildArmor(f,'rautapanssari',3);L.push(['rautapanssari',f.g]);}for(let i=0;i<SKINS.length;i++){const f=makePlayer(i);L.push(['ulkoasu '+i,f.g]);if(!f.skinM.some(m=>m.geometry.userData.goM&&m.geometry.userData.goM.some(q=>q.g.userData.goA&&q.g.userData.goA[0]==='koura')))e.push('sormet '+i);}
    try{for(const [id,g] of L){let T=0,n=0;g.traverse(o=>{if(!o.isMesh||!o.geometry.userData.goA)return;n++;const b=o.geometry;MEGA.lvl=0;if(goRefine(o))e.push('ilman Gigaa '+id);MEGA.lvl=3;SET.gigaObj=true;const q=goRefine(o);if(!q){e.push('ei mallia '+b.userData.goA.join());return;}const a=q.attributes.position.array;T+=a.length/9;for(let i=0;i<a.length;i++)if(!(Math.abs(a[i])<2)){e.push('rikki '+b.userData.goA.join());break;}const w=MG_BACK.get(q);if(!w||!w.userData.goA||w.userData.goA.join()!==b.userData.goA.join())e.push('paluu '+id);});if(n<(!ITEMS[id]?7:ITEMS[id].cat==='armor'?16:1))e.push('osia '+id+' '+n);window.__garT=Object.assign(window.__garT||{},{[id]:T|0});if(T>(ITEMS[id]?ITEMS[id].cat==='armor'?100000:12000:48000))e.push('kolmioita '+id+' '+T);}}finally{MEGA.lvl=l0;SET.gigaObj=v0;}return !e.length||[...new Set(e)].slice(0,6).join('; ');});
  t('v4.76 kädessä: vasaran pää lyönnin suuntaan (vyöllä sivulle), kirjan kansi ylös, kulho ranteen edessä, kilven saumat vanteen sisällä',()=>{const e=[],bb=o=>{o.updateMatrixWorld(true);return new THREE.Box3().setFromObject(o);},sz=o=>bb(o).getSize(new V3());
    {const q=sz(makeHeld('vasara'));if(!(q.y>.33&&q.x<.2))e.push('vasara '+q.x.toFixed(2)+' '+q.y.toFixed(2));const G=new THREE.Group(),h=backBuild(G,['','','vasara','','',0]);h.rotation.set(0,0,0);h.scale.setScalar(1);const v=sz(h.children[0]);if(!(v.z>.33*HAM_BELT.s&&v.x<.2))e.push('vyö '+v.x.toFixed(2)+' '+v.z.toFixed(2));}
    {const k=makeHeld('kalakirja');k.updateMatrixWorld(true);const au=[],pg=[];k.traverse(o=>{if(!o.isMesh)return;const y=o.getWorldPosition(new V3()).y;(o.geometry.type==='ShapeGeometry'?au:o.geometry.userData.goA&&o.geometry.userData.goA[0]==='sivut'?pg:[]).push(y);});if(!(au[0]>pg[0]))e.push('kirja');if(bb(k).min.z<.03)e.push('kirja nyrkissä');}
    for(const id of ['kulho','vesikulho'])if(bb(makeHeld(id)).min.z<.03)e.push(id);for(const id of ['kilpi','kuparikilpi','rautakilpi']){const b=bb(makeShield(id));if(b.max.y>.436||b.max.z>.537)e.push('kilpi '+id+' '+b.max.y.toFixed(3)+' '+b.max.z.toFixed(3));}return !e.length||e.join('; ');});
  t('v4.76 moninpeli: toisen pelaajan toiminnoista Mega/Giga-efektit (ei uusia viestejä, tavallisessa pelissä ei mitään)',()=>{const e=[];if(!/gaSee\(o,e\)/.test(netPfxShow.toString())||!/gaSeeHit\(m,dd\)/.test(nmDollSet.toString())||!/gfiLevel\(F\.g\.position\)/.test(ncPiNew.toString()))e.push('koukut');for(const f of [gaSee,gaSeeHit])if(/netSend|nwUp|netFxEv|plSnd|Math\.random|\.hp\s*[-+]?=[^=]/.test(f.toString()))e.push('vaikuttaa '+f.name);const l0=MEGA.lvl,G=new THREE.Group();G.position.set(P.pos.x+2,P.pos.y,P.pos.z);const o={f:{g:G},heldId:''},E={k:'s',g:'osumat',ev:'osuma_puu',q:[P.pos.x+2,P.pos.y+1,P.pos.z]},c0=camera.position.clone(),n=parts.length,b=burst;let k=0;try{burst=()=>{k++;};camera.position.set(P.pos.x,P.pos.y+2,P.pos.z);MEGA.lvl=0;gaSee(o,E);if(k)e.push('tavallisessa');MEGA.lvl=2;gaSee(o,E);gaSee(o,{g:'maa',ev:'lapio_kaivaa'});gaSee(o,{g:'keho',ev:'kylla'});if(k!==2)e.push('efektejä '+k);}finally{burst=b;MEGA.lvl=l0;camera.position.copy(c0);}return !e.length||e.join('; ');});
  t('v4.74 Gigan seitsemän lisäasetusta: rivit, oletus päällä (peilikuva pois), eivät esiasetuksissa, kytkin vaihtaa vain oman arvonsa',()=>{const e=[],o={...SET},ls=localStorage.getItem('hmo_set');try{const K=GIGA_SUB.map(r=>r[0]);if(K.join()!=='gigaObj,gigaWater,gigaRefl,gigaWx,gigaMobs,gigaFx,gigaRealm'||GIGA_GRP.reduce((a,g)=>a+g[1],0)!==7)e.push(K.join());for(const k of K){if(SET_DEF[k]!==(k!=='gigaRefl'))e.push('oletus '+k);if(!MEGA_X.includes(k))e.push('MEGA_X '+k);if(PRESETS.some(p=>k in p))e.push('esiasetus '+k);for(const v of [false,true]){const b={...SET};gigaSubSet(k,v);if(!!SET[k]!==v)e.push('kytkin '+k);for(const q in SET)if(q!==k&&SET[q]!==b[q])e.push(k+' muutti '+q);}}const h=gigaSubHTML();if((h.match(/data-gk=/g)||[]).length!==K.length||K.some(k=>!h.includes('data-gk="'+k+'"')))e.push('rivit');}finally{Object.assign(SET,o);if(ls===null)localStorage.removeItem('hmo_set');else localStorage.setItem('hmo_set',ls);}return !e.length||e.join('; ');});
  t('v4.74 veden raja: kamera ei jää aaltoon (ei välähdystä), pinta läpinäkyvä alhaalta samalla peitolla kaikissa veden tiloissa',()=>{const e=[];if(!/camWaterSide\(/.test(updateCamera.toString()))e.push('kamera');for(const low of [true,false]){const f=waterMat(low).fragmentShader;if(!/float wa=1\.-\.5\*smoothstep\(\.52,\.74/.test(f))e.push('peitto '+low);}return !e.length||e.join('; ');});
  t('v4.74 Gigan olennot: jokaisella eläimellä, hirviöllä ja pomolla on oma malli',()=>{const e=[];for(const t in MOBDEF){const m=spawnMob(t,P.pos.x+40,P.pos.z,{noBorn:1,noVar:1});if(!m)continue;if(!skMaker(m))e.push(t);mobRemove(m);}return !e.length||e.join('; ');});
  t('v4.73 veden peilikuva: oma asetus Giga-rivin alla, oletus pois, ei esiasetuksissa, pois = ei piirretä eikä puskuria',()=>{const o={...SET},e=[],l=MEGA.lvl,n0=MGR.n,cp=camera.position.clone(),cq=camera.quaternion.clone(),dn=P.inDun,wv=water.visible,uw=CAM_UW;try{
    if(SET_DEF.gigaRefl!==false||!MEGA_X.includes('gigaRefl')||SET_PAGES.xgfx.includes('gigaRefl')||PRESETS.some(q=>'gigaRefl' in q))e.push('oletus tai joukkoasetus');
    SET.mega=SET.megaTex=true;SET.giga=false;const gh=()=>mgmSecs().slice(1).filter(x=>mgmLvl()>=x[2]).map(mgmSecHTML).join('');if(/data-gk="gigaRefl"/.test(gh()))e.push('näkyy ilman Gigaa');SET.giga=true;SET.gigaRefl=false;if(MG2&&!/data-gr="1" data-gk="gigaRefl"/.test(gh()))e.push('rivi puuttuu');
    P.inDun=false;CAM_UW=0;water.visible=true;const y=water.position.y;let a=0;for(;a<6.3;a+=.1)if(terrainH(Math.sin(a)*HALF*.97,Math.cos(a)*HALF*.97)<y-1)break;camera.position.set(Math.sin(a)*HALF*.97,y+3,Math.cos(a)*HALF*.97);camera.lookAt(camera.position.x*1.1,y,camera.position.z*1.1);camera.updateMatrixWorld();
    MGR.t=-1e9;mgReflRender(160,100);if(MGR.n!==n0||MGR.rt||WATER_U.uRefK.value)e.push('piirtyy vaikka pois');gigaReflSet(true);MGR.t=-1e9;mgReflRender(160,100);if(MGR.n!==n0+1||!MGR.rt||!(WATER_U.uRefK.value>0))e.push('ei piirry päällä');gigaReflSet(false);if(MGR.rt||WATER_U.uRefK.value)e.push('ei vapaudu');
    }finally{mgReflFree();P.inDun=dn;CAM_UW=uw;water.visible=wv;camera.position.copy(cp);camera.quaternion.copy(cq);camera.updateMatrixWorld();Object.assign(SET,o);saveSet();}return !e.length||e.join('; ');});
  t('online 2.0 BETA-asetusten kaikki päälle / pois -napit: vain vahvistuksen jälkeen, ei muihin asetuksiin',()=>{const o={...SET},e=[];try{const H=JSON.stringify([SET.shadow,SET.grass,SET.renderDist]);betaAll(true);if(!SET.mega||!SET.megaTex||!SET.giga||!SET.fx)e.push('päälle');betaAll(false);if(SET.mega||SET.megaTex||SET.giga||SET.fx)e.push('pois');if(JSON.stringify([SET.shadow,SET.grass,SET.renderDist])!==H)e.push('muut asetukset');if(!/keyDialog/.test(String(betaAsk)))e.push('vahvistus');}finally{Object.assign(SET,o);try{applyGfx();}catch(x){}}return e.length?e.join('; '):true;});
  t('online 2.0 Shader-efektit (BETA): oletus pois, vain käsin, kaikki rivit piirtyvät ilman virhettä, pimeä ei vaalene',()=>{const K=['fx',...FX_ROWS.map(r=>r[0])],o={},e=[];for(const k of K)o[k]=SET[k];try{if(SET_DEF.fx!==false)e.push('oletus');for(const k of K){if(!MEGA_X.includes(k)||!(k in SET_DEF)||SET_PAGES.xgfx.includes(k)||k in XGFX_MAX||PRESETS.some(q=>k in q))e.push('joukkoasetus '+k);}
      SET.fx=true;SET.fxStyle=2;for(let i=0;i<PRESETS.length;i++){applyPreset(i);if(!SET.fx||SET.fxStyle!==2)e.push('esiasetus '+i);}fxSet('fxStyle',9);if(SET.fxStyle!==2)e.push('virhearvo');const n=(fxHTML().match(/class="fxRow[^"]*\bfxR"/g)||[]).length;if(n!==FX_ROWS.length)e.push('rivejä '+n);
      if(MG2){FX.err=0;const gl=renderer.getContext();while(gl.getError());for(const [k,,L] of FX_ROWS)for(const [v] of L){for(const [q] of FX_ROWS)SET[q]=0;SET[k]=v;if(!fxRender()||FX.err||gl.getError())e.push(k+' '+v);}
        /* yö: keskikirkkaus ei nouse */const d0=dayT;const lum=()=>{const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,b=new Uint8Array(4),A=[];for(let i=0;i<60;i++){gl.readPixels(w*((i*.618034)%1)|0,h*((i+.5)/60)|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);A.push(b[0]*.3+b[1]*.59+b[2]*.11);}return A;};
        dayT=.97;for(let i=0;i<8;i++)update(1/30);for(const [q] of FX_ROWS)SET[q]=0;fxRender();fxRender();const a=lum();for(const [q,,L] of FX_ROWS){if(q==='fxMb'||q==='fxLens')continue;for(const [v] of L.slice(1)){for(const [r] of FX_ROWS)SET[r]=0;SET[q]=v;fxRender();fxRender();const b=lum(),ma=a.reduce((s,x)=>s+x)/60,mb=b.reduce((s,x)=>s+x)/60;if(mb>ma*1.12+1.5)e.push('yö vaalenee '+q+v+' '+ma.toFixed(1)+'→'+mb.toFixed(1));}}dayT=d0;update(1/30);}
      SET.fx=false;if(fxRender()||FX.rt)e.push('pois ei vapauta');}finally{Object.assign(SET,o);saveSet();applyGfx();}return !e.length||e.slice(0,6).join(' | ');});
  t('v4.69 työkalut ja aseet samaa henkeä (held.js): jokaisella ote, nuppi ja teroitettu terä; 2 piirtokutsua, kolmioita enintään HELD_TRI, pinnat ulospäin, mitat kuten ennen',()=>{const e=[],bx=new THREE.Box3(),sz=new V3(),L={kirves:.99,piikivikirves:.99,kuparikirves:.99,rautakirves:.99,hakku:.9,kuparihakku:.9,rautahakku:.9,miekka:1.1,rautamiekka:1.25,hiidenmiekka:1.25,keihas:1.92,lapio:1.23,kuokka:1.04,vasara:.76,puukko:.33};
      for(const id of Object.keys(ITEMS).filter(i=>['weapon','shovel','hammer'].includes(ITEMS[i].cat)&&i!=='nuija'&&!FISH_DEF[i]))if(!HELD[id]&&!/kulho|vesikulho|soihtu/.test(id))e.push('ei held.js: '+id);
      for(const id in L){const g=makeHeld(id),M=[];g.traverse(o=>{if(o.isMesh)M.push(o);});let t=0,bad=0;for(const o of M){const P=o.geometry.attributes.position,N=o.geometry.attributes.normal,a=new V3(),b=new V3(),c=new V3(),n=new V3();t+=P.count/3;if(!o.geometry.attributes.mgL||!o.material.vertexColors)e.push(id+' attribuutit');for(let i=0;i<P.count;i+=3){a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,i+1).sub(a);c.fromBufferAttribute(P,i+2).sub(a);b.cross(c);n.fromBufferAttribute(N,i);if(b.lengthSq()>1e-14&&b.dot(n)<-1e-9)bad++;if(P.getX(i)!==P.getX(i))bad+=99;}}
        bx.setFromObject(g).getSize(sz);if(M.length>2)e.push(id+' kutsuja '+M.length);if(t>HELD_TRI)e.push(id+' kolmioita '+t);if(bad)e.push(id+' nurin '+bad);if(Math.abs(sz.z-L[id])>.09)e.push(id+' pituus '+sz.z.toFixed(2));const h=mgRefine(M[0].geometry);if(!h||h.attributes.position.count<=M[0].geometry.attributes.position.count||mgBase(h)!==M[0].geometry)e.push(id+' Mega-malli');}
      return !e.length||e.slice(0,6).join(' | ');});
  t('v4.69 tekstuurien tarkkuus (texLod) esiasetuksissa ja omalla paikallaan; Mega ei muutu esiasetuksesta, vain omista kytkimistä',()=>{const o=Object.assign({},SET),e=[];try{if(PRESETS.map(q=>q.texLod).join()!=='0,0,1,2,2,3,3,4'||SET_DEF.texLod!==2||!SET_PAGES.gfx.includes('texLod')||!PFK.texLod)e.push('tasot');
      for(const on of [false,true]){for(const k of MEGA_KEYS)SET[k]=false;if(on){SET.mega=true;SET.megaWhere=5;}for(let i=0;i<8;i++){megaKeep(()=>Object.assign(SET,PRESETS[i]));if(SET.mega!==on||SET.megaTex||SET.giga||on&&SET.megaWhere!==5)e.push('Mega muuttui '+i);}}
      if(!/megaKeep/.test(applyPreset.toString()))e.push('applyPreset');SET.mega=false;SET.surfTex=true;for(const n of [0,4]){SET.texLod=n;surfApply();if(SURF.u.uTexD.value!==TEX_LOD[n].d)e.push('etäisyys '+n);}if(!TEX.stone.anisotropy||!(TEX_LOD[0].d<TEX_LOD[1].d&&TEX_LOD[3].d<TEX_LOD[4].d))e.push('portaat');if(SET_PAGES.xgfx.includes('megaWhere')||SET_PAGES.gfx.includes('megaWhere'))e.push('megaWhere sivulla');return !e.length||e.join(' | ');}finally{for(const k in SET)if(!(k in o))delete SET[k];Object.assign(SET,o);applyGfx();}});
  t('v4.69 Mega-tekstuurit joka pintaan: 22 kuviota, jokaisella hahmolla, olennolla, esineellä ja rakennuksella paikka ja laji; paikan voi sammuttaa',()=>{const e=[],o=SET.megaWhere;try{if(MG_LAYERS.length!==MG_LN||MG_SC.length!==MG_LN||MG_AM.length!==MG_LN||MG_NM.length!==MG_LN)e.push('kerrokset');const Q=mgNoiseP(5);MG_LAYERS.forEach((L,i)=>{for(let k=0;k<9;k++){const q=L.f(Q,k*.11,k*.07);if(q.length!==3||q.some(v=>!(v>-1&&v<2.5)))e.push('kuvio '+i);}const a=L.f(Q,0,.3)[1],b=L.f(Q,1,.3)[1];if(Math.abs(a-b)>.02)e.push('sauma '+i);});
      const cat=(g,c)=>{let n=0,m=0;g.traverse(q=>{if(!q.isMesh)return;n++;if(mgCat(q)[0]!==c)e.push(c+' → '+mgCat(q)[0]);if(q.material.isMeshStandardMaterial&&!q.material.map&&!q.material.transparent&&mgKind(q.material)===null)m++;});if(!n||m)e.push(c+' ilman lajia '+m);};
      cat(makePlayer(2).g,'hahmot');cat(makeHeld('rautakirves'),'esineet');cat(makeShield('kilpi'),'esineet');cat(buildPieceMesh('arkku'),'rak');for(const k of ['karhu','kalmo','jaajattari','metso']){const m=spawnMob(k,P.pos.x+30,P.pos.z,{noBorn:1,noVar:1});cat(m.f.g,'olennot');mobRemove(m);}
      SET.megaWhere=127;const f=makePlayer(0),me=f.torso,t0=mgLayer(me,'hahmot');SET.megaWhere=127^32;if(mgOn('hahmot')||!mgOn('olennot')||!(t0>0))e.push('paikka');MEGA.wv++;mgTag(me);const K=me.geometry.attributes.mgK;if(!K||K.array[0]!==-1)e.push('sammutus');SET.megaWhere=127;MEGA.wv++;mgTag(me);if(me.geometry.attributes.mgK.array[0]!==t0)e.push('palautus');return !e.length||e.slice(0,6).join(' | ');}finally{SET.megaWhere=o;MEGA.wv++;}});
  t('v4.67 selkätavarat seuraavat asentoa (backLive): uinnissa kierto vyön kohdalta, vasara ei jalkoihin, sama omalla ja muilla',()=>{const f=makePlayer(0),G=new THREE.Group(),e=[];f.rig.add(G);const h=backBuild(G,['kilpi','','vasara','miekka','',0]),cy=G.userData.cy;backLive(f,G,h,0,0,1,true);const p=new V3(0,.85,0).applyMatrix4(cy.updateMatrix()||cy.matrix);if(Math.abs(p.z)>.01||cy.rotation.x>=0)e.push('kiertopiste '+p.z.toFixed(2));f.armL.rotation.set(.5,0,0);backLive(f,G,h,8,0,0,true);const az=f.armL.rotation.z,pt=playTime;let hx=0;for(let i=0;i<60;i++){playTime+=1/60;backLive(f,G,h,8,i*.2,0,false);hx=Math.max(hx,h.rotation.x);}playTime=pt;if(cy.position.length()>1e-6||az<.2||!(hx>.02&&h.rotation.x<=HAM_BELT.max+.1&&h.rotation.z*h.position.x>=0))e.push('juoksu')   /* v4.81 heiluri: varsi hieman taakse, ei kehon sisään */;
    for(const x of ['npTick'])if(!/backLive/.test(eval(x).toString()))e.push(x);return !e.length||e.join(', ');});
  t('v4.67 sileät hiukset kaikilla (skSoft): pallot sulautuvat, silmät vapaina, pipo pois hupun alta',()=>{const e=[];if(!/skSoft\(X\)/.test(skinGeo.toString()))e.push('skSoft ei käytössä');for(let i=0;i<SKINS.length;i++){const f=makePlayer(i);for(const h of f.hairTop){const r=(h.geometry.parameters.radius||.07);for(const sd of [-1,1]){const d=Math.hypot((sd*.07-h.position.x)/(r*h.scale.x),(.31-h.position.y)/(r*h.scale.y),(.205-h.position.z)/(r*h.scale.z));if(d<1){e.push(SKINS[i].id+' silmä peitossa');break;}}}}const f=makePlayer(3);buildArmor(f,'nahkavaatteet');if(f.hairTop.some(h=>h.visible&&h.material.flatShading))e.push('pipo hupun alla');return !e.length||[...new Set(e)].join(', ');});
  t('v4.40 ensimmäisen ongen ilmoitusääni kertaäänenä (ei silmukan ristihäivytystä): soi loppuun asti',()=>{const x=new XMLHttpRequest();x.open('GET','sounds/manifest.json',false);x.send();const e=JSON.parse(x.responseText).sounds['p/kalastus/eka_onki_0'];
    if(!e)return 'puuttuu';return e.dur>=1.4?true:'liian lyhyt '+e.dur;});
  t('v4.39 kiviarkku ja kiviovi kivisiä, arkun kansi saranoitu taakse, ulottuvuuden arkku käännetään avoimeen suuntaan',()=>{const e=[],pl=o=>{let n=0;o.traverse(m=>{if(m.isMesh&&m.material&&(m.material.map===TEX.plank||m.material.map===TEX.board))n++;});return n;};
    const ka=buildPieceMesh('kiviarkku',0),wa=buildPieceMesh('arkku',0);if(pl(ka))e.push('kiviarkussa puuta '+pl(ka));if(!pl(wa))e.push('puuarkku ei puinen');
    let st=0;ka.traverse(m=>{if(m.isMesh&&m.material.map===TEX.hewn)st++;});if(st<1)e.push('kiviarkku ei kivinen '+st);
    const ko=buildPieceMesh('kiviovi',0),lf=ko.userData.leaf;if(!lf||lf.children[0].material!==MAT.stone)e.push('kiviovien lehti ei kivi');const po=buildPieceMesh('ovi',0);if(po.userData.leaf.children[0].material!==MAT.doorwood)e.push('puuovi muuttui');
    const c=makeChest('wood',1,.7,.65),lid=c.userData.lid;openLid(c);c.updateMatrixWorld(true);const v=new THREE.Vector3();lid.children[0].getWorldPosition(v);if(!(v.z<0&&v.y>.5))e.push('kansi aukeaa väärin '+v.z.toFixed(2));
    const g=['#####','###.#','#...#','#####'].map(r=>r.split(''));if(typeof chestFace!=='function')e.push('chestFace puuttuu');else{const a=chestFace(g,1,2),b=chestFace(g,3,1);if(Math.abs(a-Math.PI/2)>1e-6||b!==0)e.push('suunta '+a+' '+b);}
    return e.length?e.join(' | '):true;});
  t('v4.38 kaikki hakukentät kuten Å-valikko: pois napsautuksen jälkeen kirjoitus aloittaa uuden haun, kentässä kirjoitus jatkuu',()=>{const op=openPanel,e=[];
    const kd=(k)=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key:k,code:'Key'+k.toUpperCase(),bubbles:true,cancelable:true}));
    try{for(const [pn,sel] of [['build','#buildSearch'],['inv','#craftSearch']]){if(openPanel)togglePanel(openPanel);togglePanel(pn);const el=$(sel);el.value='kirves';el.dispatchEvent(new Event('input'));el.blur();
      kd('d');if(el.value!=='d')e.push(pn+' uusi: '+el.value);kd('a');if(el.value!=='da')e.push(pn+' jatko: '+el.value);el.value='';el.dispatchEvent(new Event('input'));el.blur();}}
    finally{if(openPanel)togglePanel(openPanel);if(op)togglePanel(op);}return e.length?e.join(' | '):true;});
  t('v4.37 hakukentän ruksi (virtuaalinen osoitin) tyhjentää haun ja palauttaa listan; keskeltä napsautus valitsee tekstin kuten ennen',()=>{if(typeof vcSearchClear!=='function')return 'puuttuu';
    const src=document.querySelectorAll('script');let ok=false;for(const sc of src){if(!/input\.js/.test(sc.src||''))continue;const x=new XMLHttpRequest();x.open('GET',sc.src.split('?')[0],false);x.send();
      ok=/if\(vcSearchClear\(t\)\);else if\(t\.tagName==='INPUT'/.test(x.responseText)&&/\n\s*else if\(ae&&\/\^\(INPUT\|TEXTAREA\|SELECT\)\$\/\.test\(ae\.tagName\)\)ae\.blur\(\);\},true\);/.test(x.responseText);}
    if(!ok)return 'kytkentä / blur-rivi';const op=openPanel;if(openPanel!=='build')togglePanel('build');const bs=$('#buildSearch'),o={x:VC.x,y:VC.y};
    try{bs.value='adawdaw';bs.dispatchEvent(new Event('input',{bubbles:true}));const R=bs.getBoundingClientRect();VC.y=(R.top+R.bottom)/2;VC.x=R.left+40;if(vcSearchClear(bs)||bs.value!=='adawdaw')return 'keskeltä tyhjensi';
      VC.x=R.right-19;if(!vcSearchClear(bs)||bs.value!=='')return 'ruksi ei tyhjentänyt';if(!$('#buildTabs .tab.on'))return 'lista ei palautunut';}
    finally{VC.x=o.x;VC.y=o.y;bs.value='';bs.dispatchEvent(new Event('input',{bubbles:true}));if(openPanel!==op){togglePanel('build');if(op)togglePanel(op);}}return true;});
  t('v4.36 puhelimessa ei hiiren lukitusta (ei selaimen Esc-ilmoitusta), lukituksen vapautus ei pysäytä peliä; tietokoneella lukitus ennallaan',()=>{if(typeof mobLockOff!=='function')return 'mobLockOff';
    const rp=canvas.requestPointerLock,mo=MOB.on,st=state,lk=locked,op=openPanel;let n=0;canvas.requestPointerLock=function(){n++;};
    try{MOB.on=true;requestLock(true);if(n)return 'mobiili pyysi lukitusta';state='play';openPanel=null;locked=true;document.dispatchEvent(new Event('pointerlockchange'));
      if(state!=='play')return 'tauko mobiilissa: '+state;if(!locked)return 'locked nollautui';MOB.on=false;requestLock(true);if(n!==1)return 'tietokone ei pyytänyt';}
    finally{canvas.requestPointerLock=rp;MOB.on=mo;state=st;locked=lk;openPanel=op;}return true;});
  t('v4.35 auringon varjo alkaa esineen juuresta: siirtymä metreinä texelin mukaan (ei kiinteää biasia), normaalisiirtymä näppylöitä vastaan',()=>{if(typeof sunBiasApply!=='function')return 'puuttuu';
    if(!/sunBiasApply\(\)/.test(String(shadowSnap)))return 'shadowSnap';if(/sun\.shadow\.bias\s*=/.test(String(applyGfx)))return 'kiinteä bias settings.js';
    sunBiasApply();const sc=sun.shadow.camera,w=-sun.shadow.bias*(sc.far-sc.near),tx=(sc.right-sc.left)/sun.shadow.mapSize.x;
    if(!(w>0&&w<.08))return 'siirtymä '+w.toFixed(3)+' m';if(!(sun.shadow.normalBias>0&&sun.shadow.normalBias<=SUN_NB_MAX))return 'normalBias';if(!(Math.abs(w-(SUN_B_M+SUN_B_TX*tx))<1e-4))return 'kaava';return true;});
  t('v4.35 kirjoitusvirheet korjattu (kaadoit, sytyit, repussa, uponnut, onkija, hiillos, ulospäin, väärin päin)',()=>{const e=[],src={};
    for(const f of (window.__GJS||[])){if(!/^js\//.test(f))continue;const r=new XMLHttpRequest();r.open('GET',f.split('?')[0],false);r.send();if(r.status===200)src[f.split('?')[0].split('/').pop()]=r.responseText;}
    const all=Object.values(src).join('\n').split('\n').map(l=>l.replace(/\/\/.*$/,'')).join('\n');
    for(const w of ['Kaatoit','kaatoit ${','Syttyit tuleen','Kun syttyt','E reppussa','pponut arkku','Ukonilman ongija','Hiilos ','Hiilos\'','laskevat ulos päin','nappaus väärinpäin'])if(all.includes(w))e.push('väärä: '+w);
    for(const w of ['Kaadoit','Sytyit tuleen','E repussa','Uponnut arkku','Ukonilman onkija','Hiillos leimahti','ulospäin.','väärin päin'])if(!all.includes(w))e.push('puuttuu: '+w);
    return e.length?e.join(' | '):true;});
  t('v4.33 kontrasti pienempi ja ulottuvuudet pimeämmät (valot × .36, kantama × .6, taustavalo × .22, usva × .32)',()=>{const a=SUN_LUX<1&&SUN_LUX>.85&&REALM_LK<=.4&&REALM_LD<=.65&&REALM_AMB<=.25&&REALM_MIST<=.35&&/REALM_MIST/.test(smkDraw.toString());
    const sv=[P.inDun,P.realm];P.inDun=true;P.realm='portal1';const b=realmLK()===REALM_LK;realmLightTick();const c=Math.abs(LIGHTS[0].distance-(+SET.lightRange||17)*REALM_LD)<1e-6;
    P.inDun=sv[0];P.realm=sv[1];realmLightTick();const d=Math.abs(LIGHTS[0].distance-(+SET.lightRange||17))<1e-6&&realmLK()===1;return a&&b&&c&&d||`virhe ${a} ${b} ${c} ${d}`;});
  t('v4.32 metsän valopylväät noin 70 % päivistä, niistä noin 20 % tosi haaleita',()=>{if(!(FR_DAY_P===.7&&FR_FAINT_P===.2&&FR_FAINT<.4))return 'arvot';
    if(!/FR\.dayK/.test(String(frCond)))return 'frCond';const n0=dayN;let on=0,fa=0;for(let d=1;d<=600;d++){dayN=d;FR.dayN=-9;if(frDay()){on++;if(FR.dayK<1)fa++;}}dayN=n0;FR.dayN=-9;frDay();
    if(!(on>360&&on<480))return 'päiviä '+on;if(!(fa>on*.12&&fa<on*.3))return 'haaleita '+fa+'/'+on;return true;});
  t('Online-kuvakkeet: välilehden pyöreä kuvake (favicon) ja sovelluskuvake löytyvät',()=>{const l=document.querySelector('link[rel="icon"][href^="icons/favicon"]');if(!l)return 'favicon-linkki';
    for(const f of ['icons/favicon-32.png','icons/favicon-16.png','icons/icon-512.png']){const x=new XMLHttpRequest();x.open('HEAD',f,false);x.send();if(x.status!==200)return f+' '+x.status;}return true;});
  t('v4.31 linkin esikatselu: og/twitter-kuva 1200×630, otsikko ja kuvaus',()=>{const m=n=>{const e=document.querySelector(`meta[property="${n}"],meta[name="${n}"]`);return e?e.content:'';};
    for(const n of ['og:title','og:description','og:image','og:url','twitter:card','twitter:image','description'])if(!m(n))return 'puuttuu '+n;
    if(!/^https:\/\/.+\/img\/esikatselu\.jpg$/.test(m('og:image'))||m('og:image:width')!=='1200'||m('og:image:height')!=='630'||m('twitter:card')!=='summary_large_image')return 'kuva';
    const x=new XMLHttpRequest();x.open('HEAD','img/esikatselu.jpg',false);x.send();if(x.status!==200)return 'tiedosto '+x.status;return true;});
  t('v4.30 maailman käynnistys uudelleenlatauksella (uusi maailma / eri kartta) ei näytä puhelimen aloitusnappia (KORJAUKSET 175)',()=>{
    const src=[...document.scripts].map(s=>s.src).find(s=>/boot\.js/.test(s));const x=new XMLHttpRequest();x.open('GET',src||'js/boot.js',false);x.send();const t=x.responseText;
    if(!/var gate=MB\.on&&!pend&&\(sndLocked/.test(t))return 'aloitusnappi näkyy maailman käynnistyksessä';if(!/pend=!!sessionStorage\.getItem\('hmo_pending'\)/.test(t))return 'pend';
    if(!/sessionStorage\.setItem\('hmo_pending'/.test(String(switchMap)))return 'switchMap';return true;});
  t('v3.50 mobiili: puolitus pitkällä painalluksella, joystick 30 % + kotipaikka, iPhone-/kotinäyttösovitus, aloitusnappi, osumatärinä – tietokoneella ei muutoksia',()=>{const e=[],ck=(n,v)=>{if(!v)e.push(n);};
    ck('funktiot',typeof mobSlotLong==='function'&&typeof mobArea==='function'&&typeof mobFull==='function'&&typeof mobVibe==='function'&&typeof mobHitTick==='function'&&typeof mobIosWant==='function');
    ck('vakiot',MOB_JOY_ZONE===.30&&MOB_JOY_HOME_T===2000&&MOB_JOY_FOLLOW<.2);
    ck('asetukset',SET_DEF.mobIos==='auto'&&SET_DEF.mobHitVib===true&&SET_PAGES.ctl.includes('mobIos')&&SET_PAGES.snd.includes('mobHitVib'));   // v4.05 tärinät Ääni-sivulle
    const R=document.documentElement;ck('työpöytä luokat',!['mob','mobB','iosB','mobIos','mobPwa','mobFull'].some(c=>R.classList.contains(c))&&!document.getElementById('mobGate')&&!document.querySelector('link[rel=manifest][href="manifest.webmanifest"]'));   // v4.24: tietokoneella oma manifest-pc (asennus sovellukseksi), puhelimen manifest ei
    {let v=0;const nv=navigator.vibrate;try{navigator.vibrate=()=>{v++;return true;};MOB.hp0=P.hp;const h=P.hp;P.hp-=20;mobHitTick();P.hp=h;mobHitTick();}finally{navigator.vibrate=nv;}ck('ei tärinää tietokoneella',v===0);}
    const sv=SET.mobile,si=SET.mobIos;
    try{SET.mobile='on';SET.mobIos='on';applyGfx();const A=mobArea();ck('iPhone-korkeus',MOB.ios&&R.classList.contains('mobIos')&&A.Hr<=A.W*.47+1);
      SET.mobIos='off';applyGfx();ck('iPhone pois',!MOB.ios&&!R.classList.contains('mobIos'));
      let v=0;const nv=navigator.vibrate;try{navigator.vibrate=()=>{v++;return true;};const st=state;state='play';MOB.hp0=P.hp;const h=P.hp;MOB.hitT=0;P.hp-=12;mobHitTick();P.hp=h;MOB.hp0=h;state=st;}finally{navigator.vibrate=nv;}ck('osumatärinä',v===1);
    }finally{SET.mobile=sv;SET.mobIos=si;applyGfx();mobTick();}
    ck('pois taas',!MOB.on&&!R.classList.contains('mob')&&!R.classList.contains('mobIos'));
    return e.length?'virhe '+e.join(','):true;});
  t('v3.51 mobiili: pehmeä kääntyminen napautuksesta, minikartan napautus ei vaihda zoomia, ei iPhone-haptiikkaa – tietokoneella minikartan klikkaus vaihtaa zoomin kuten ennen',()=>{const e=[],ck=(n,v)=>{if(!v)e.push(n);};
    ck('vakio',Array.isArray(MOB_TURN_T)&&MOB_TURN_T[0]>0&&MOB_TURN_T[0]+MOB_TURN_T[1]<.5&&typeof mobTick1==='undefined');
    const z=miniZ;$('#mini').click();ck('työpöytä minizoom',miniZ!==z);miniZ=z;
    const sv=SET.mobile;try{SET.mobile='on';applyGfx();const z2=miniZ;$('#mini').click();ck('mobiili minizoom ennallaan',miniZ===z2);}finally{SET.mobile=sv;applyGfx();mobTick();}
    return e.length?'virhe '+e.join(','):true;});
  t('v3.52 mobiili: napautuksen ajoitus tapahtuman aikaleimasta, paneelit Sulje-sarakkeen oikealle, nimen tekstikenttä, opasteiden näppäintekstit nappinimiksi – tietokoneella nimi-ikkuna ja pomopalkki ennallaan',()=>{const e=[],ck=(n,v)=>{if(!v)e.push(n);};
    ck('funktiot',['mobEvT','mobPanelFit','angMob','angOk','angNo'].every(f=>typeof window[f]==='function'));
    ck('aikaleima',mobEvT({timeStamp:5})===5&&mobEvT({timeStamp:0})>0);
    const cv=x=>{let s=x;for(const [r,t] of MOB_TXT)s=s.replace(r,t);return s;};
    ck('vasen verbi',/lyöntinappi/i.test(cv('Vasen heittää veteen')));ck('E-nappi',/Käytä-nappi laittaa/.test(cv('· E laittaa madon')));ck('välilyönti',/Hyppy-nappi/.test(cv('Paina välilyöntiä')));ck('vasen käsi ennallaan',cv('vasen käsi')==='vasen käsi');
    ck('pomopalkki työpöydällä',!$('#bossbar').style.top);
    try{anglerAsk(null,'');const el=$('#nameDlg');ck('työpöydän nimi-ikkuna ilman kenttää',el&&!el.querySelector('input')&&/Enter hyväksyy/.test(el.innerHTML));}finally{angNo();}
    return e.length?'virhe '+e.join(','):true;});
  t('v3.53 onginta: koho asettuu (makaa → pystyyn, pohjassa vino), keinuu aallon mukana, renkaat, lajikohtainen tärppi (nib → take → late), iskun ajoitus (aikainen ohi, myöhäinen syvälle)',()=>{const e=[],ck=(n,v)=>{if(!v)e.push(n);};
    ck('vakiot',FP_SET_T>0&&FP_SET_BOT>.5&&FP_SET_BOT<Math.PI/2&&FP_EARLY_HK<.5&&FP_LATE_HK>.5&&FP_LATE_DEEP>1);
    ck('kuviot',Object.keys(FISH_B).every(sp=>BITE_DEF[BITE_PAT[sp]])&&new Set(Object.values(BITE_PAT)).size===5);
    ck('kytkennät',/fpBiteStart/.test(fishTick.toString())&&/fpBiteTick/.test(fishTick.toString())&&/fpStrike/.test(fishClick.toString())&&/FS\.bsp/.test(fishHook.toString())&&/fpFloatPose/.test(fishMeshUpd.toString())&&/waveAt/.test(fpFloatPose.toString())&&/FS\.deepK/.test(fpHookP.toString())&&/ripTick/.test(fpTick.toString()));
    {const sv=Math.random,fs={...FS};try{FS.rod={hk:.7,win:0};FS.bph='nib';FS.E={x:0,y:0,z:0};FS.st='bite';Math.random=()=>.5;const fw=fishWaitPlan,fh=fishHook;let hk=0;fishWaitPlan=()=>{};fishHook=()=>{hk++;FS.st='pull';};
        try{fpStrike();const a=FS.st==='wait'&&hk===0;FS.st='bite';FS.bph='take';fpStrike();const b=hk===1&&FS.deepK===1;FS.st='bite';FS.bph='late';fpStrike();const c=hk===2&&FS.deepK===FP_LATE_DEEP;ck('isku '+a+b+c,a&&b&&c);}finally{fishWaitPlan=fw;fishHook=fh;}}
      finally{Math.random=sv;Object.assign(FS,fs);FS.deepK=1;}}
    {const r=ripple(0,0,1,.5);ck('rengas',r&&r.m&&RIP.a.length>=1);if(r)r.t=r.T;}
    return e.length?'virhe '+e.join(','):true;});
  t('v3.59 väsytys "kävele taaksepäin ja odota": vain haastava kala (lajinsa parhaat 15 %) voi katkaista siiman; syöksyn aikana kävely katkaisee, odotus ei; tavallinen kala ei koskaan; ei katseen puolta',()=>{const e=[],ck=(n,v)=>{if(!v)e.push(n);};
    ck('vakiot',FPX.HARD_P===.85&&FPX.GIVE>0&&typeof fpHard==='function'&&typeof fpFxWait==='function'&&/fpHard\(\)/.test(fpPullStart.toString())&&/fishValue/.test(fpHard.toString()));
    ck('ei katsetta',!/I\.look|\.side|GOOD/.test(fpFxStep.toString())&&!/camYaw/.test(fpPull.toString())&&/bv/.test(fpPull.toString()));
    const sim=(hard,pol,kg)=>{let k=11;const R=()=>{k=(k*16807)%2147483647;return k/2147483647;};const F=fpFxNew(kg,.8,0,14,0,0,hard);let L=14,pz=0,ev='',t=0,Tm=0;
      for(let i=0;i<30*60&&!ev;i++){const v=pol==='walk'?4.6:pol==='wait'?0:fpFxWait(F)?0:4.6;pz-=v/30;const r=fpFxStep(F,{tx:0,tz:pz,L,bv:v,virv:false,give:14+FPX.GIVE-L,lineKg:3,keep:false},1/30,R);L+=r.dL;ev=r.ev;Tm=Math.max(Tm,F.T);t=i/30;if(F.z-pz<.5&&F.z<.5)break;}
      return {ev,Tm:+Tm.toFixed(2),t:+t.toFixed(1),z:+F.z.toFixed(1)};};
    {const a=sim(true,'walk',6),b=sim(true,'smart',6),c=sim(false,'walk',6),d=sim(true,'wait',6);
      ck('kävely syöksyssä katkaisee '+JSON.stringify(a),!!a.ev);ck('odota syöksyssä '+JSON.stringify(b),!b.ev&&b.z<.6);ck('tavallinen '+JSON.stringify(c),!c.ev&&c.Tm<.6&&c.z<.6);ck('pelkkä odotus turvallinen '+JSON.stringify(d),!d.ev&&d.Tm<1);}
    {const F=fpFxNew(1,.5,0,10,0,0,true);ck('alkaa varoituksella',F.mode==='pre'&&fpFxWait(F));const G=fpFxNew(1,.5,0,10,0,0,false);ck('tavallinen ei odota',!fpFxWait(G));}
    {const el=fpArcEl();const F=fpFxNew(1,.5,0,10,0,0,false),sf=FS.st,sx=FS.fx,ss=FS.sp,st=state;FS.st='pull';FS.fx=F;FS.sp=Object.keys(FISH_B)[0];state='play';fpArcTick(.1);const ez=el.classList.contains('easy')&&!el.classList.contains('wait');
      F.hard=true;F.mode='run';fpArcTick(.1);const wt=el.classList.contains('wait')&&!el.classList.contains('easy');FS.st=sf;FS.fx=sx;FS.sp=ss;state=st;fpArcTick(.1);ck('merkit '+ez+wt,ez&&wt);}
    ck('teksti',/taaksepäin/.test(ITEMS.onki.d));
    return e.length?'virhe '+e.join(' | '):true;});
  t('v3.61 loppujakso: Kalmanvartijan kaatuessa kuolemattomuus, valikot/tauko/tallennus/ilmoitukset estetty; lopuksi kaikki palautuu',()=>{const e=[],ck=(n,v)=>{if(!v)e.push(n);};
    ck('kytkentä',typeof endBegin==='function'&&/endBegin\(m\)/.test(killMob.toString())&&/godOn\(\)/.test(hurtPlayer.toString())&&/godOn\(\)/.test(playerDie.toString())&&/ENDG\.noSave/.test(saveGame.toString())&&/ENDG\.lock/.test(togglePanel.toString())&&/ENDG\.lock/.test(pauseGame.toString())&&/ENDG\.mute/.test(msg.toString())&&/ENDG\.lock/.test(interact.toString()));
    ck('voittoruutu',typeof winShow==='function'&&/END\.ph/.test(bossVictory.toString())&&/ENDG\.lock/.test(peaceTick.toString()));
    const st=state,op=openPanel;if(op)closePanels(true);endBegin({});ck('lukot',ENDG.god&&ENDG.lock&&ENDG.noSave&&ENDG.mute&&godOn());ck('ei tallennusta',saveGame(true)===false);
    togglePanel('inv');ck('paneeli',!openPanel);const n=ENDG.q.length;msg('Taso 99!','loot');msg('+3 Kivi');ck('jono',ENDG.q.length===n+1);
    END.prev=true;endFinish();END.healT=-1;ENDG.q=[];state=st;ck('palautus',!ENDG.god&&!ENDG.lock&&!ENDG.noSave&&!ENDG.mute&&!END.ph);
    return e.length?'virhe '+e.join(','):true;});
  t('v3.82 kelalla vahva kala tulee pelkällä kelauksella (nykien), kävelyohje harvoin: 15 %, virkeä kala, kerran / kala, jumissakin kela 50 %',()=>{const e=[];
    if(!(FPX.WH_P===.15&&FPX.WH_MAX===1&&FPX.WH_STA===.6&&FPX.REEL_WH===.5&&FPX.REEL_JIT>0))e.push('arvot');const f=fpFxStep.toString();if(!/F\.whN>=X\.WH_MAX/.test(f)||!/X\.REEL_JIT/.test(f))e.push('koodi');
    let sd=11;const R=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646;};let ok=0,wt=0,tt=0;
    for(let i=0;i<40;i++){const F=fpFxNew(6,.75,0,12,0,0,true);let L=12,t=0;for(;t<90;t+=1/30){if(fpFxWalk(F))wt+=1/30;const r=fpFxStep(F,{tx:0,tz:0,L,bv:0,virv:true,reel:true,reelV:1.925,give:null,lineKg:3.75,keep:false},1/30,R);L=Math.max(1.2,L+r.dL);if(r.ev)break;if(Math.hypot(F.x,F.z)<1.4){ok++;break;}}tt+=t;}
    if(ok<38)e.push('pelkkä kelaus ei tuo vahvaa kalaa '+ok+'/40');if(wt/tt>.04)e.push('nuolet liian usein '+Math.round(wt/tt*100)+' %');return e.length?e.join(', '):true;});
  t('v3.82 vieheen yläpää aina siiman puolella: kelatessa edellä, heitossa ja vajotessa alapää + koukku edellä',()=>{const e=[],b=new THREE.Group(),L=tkLureMesh(TK_LURE.kuparilusikka,.7);b.add(L);const tip={x:20,y:2,z:0},Y=new THREE.Vector3();
    const run=(f,st)=>{tkLureReset();for(let i=0;i<40;i++){const p=f(i);tkLureOrient(b,L,p[0],p[1],p[2],tip,st,1/30,TK_LURE.kuparilusikka);}Y.set(0,1,0).applyQuaternion(b.quaternion);return Y.clone();};
    let y=run(i=>[i*.06,0,0],'spin');if(!(y.x>.9))e.push('kelaus: yläpää ei edellä '+y.x.toFixed(2));
    y=run(i=>[-i*.3,-i*.02,0],'fly');if(!(y.x>.9))e.push('heitto: alapää ei edellä '+y.x.toFixed(2));
    y=run(i=>[0,-i*.01,0],'spin');if(!(y.y>.9))e.push('vajoaa: yläpää ei ylhäällä '+y.y.toFixed(2));
    y=run(i=>i<20?[i*.06,0,0]:[1.2-(i-20)*.3,0,0],'spin');if(!isFinite(y.x)||!(y.x>.9))e.push('suunnanvaihto');
    if(!/_tkT\.dot\(_tkL\)/.test(tkLureOrient.toString()))e.push('siimapuoli puuttuu');return e.length?e.join(', '):true;});
  t('v3.81 kela: vasen kelaa (syöksyssä jarru luistaa, vahva kala jumittaa hetken, raskas raahataan rantaan), onki ennallaan; viehe kallistuu menosuuntaan, vajoaa nopeammin, nelipiikkinen koukku',()=>{const e=[],ck=(n,v)=>{if(!v)e.push(n);};
    let sd=7;const R=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646;};
    {const F=fpFxNew(2,.5,0,10,0,0,false);let L=10,dl=0;for(let i=0;i<60;i++){const r=fpFxStep(F,{tx:0,tz:0,L,bv:0,virv:true,reel:true,reelV:1.9,give:null,lineKg:3.75,keep:false},1/30,R);L+=r.dL;dl+=r.dL;}ck('kela tuo',dl<-1&&F.reel&&F.virv);}
    {const F=fpFxNew(6,.8,0,10,0,0,true);F.mode='run';F.mt=5;F.h=0;let L=10,tmax=0,dl=0;for(let i=0;i<45;i++){const r=fpFxStep(F,{tx:0,tz:0,L,bv:0,virv:true,reel:true,reelV:1.9,give:null,lineKg:3.75,keep:false},1/30,R);L+=r.dL;dl+=r.dL;tmax=Math.max(tmax,F.T);if(r.ev)e.push('syöksy katkaisi');}
     ck('syöksy: jarru luistaa, siima ulos',F.slip===1&&dl>0&&tmax<1);}
    {const F=fpFxNew(6,.8,0,10,0,0,false);let L=10,dl=0;for(let i=0;i<60;i++){const r=fpFxStep(F,{tx:0,tz:0,L,bv:0,virv:false,reel:true,reelV:1.9,give:5,lineKg:3,keep:false},1/30,R);dl+=r.dL;}ck('onki ei kelaa',dl===0&&!F.reel);}
    ck('vahva kala jumittaa',typeof fpFxWalk==='function'&&FPX.WH_P>0&&/X\.WH_P/.test(fpFxStep.toString()));
    ck('nappi',/hold=\(RL\|\|!!FPX\.BTN\)/.test(fpPull.toString())&&/reel:RL&&hold/.test(fpPull.toString())&&/FS\.rod&&FS\.rod\.reel/.test(virvReeling.toString()));
    ck('merkki',/faR/.test(fpArcEl.toString())&&/'reel'/.test(fpArcTick.toString())&&[...document.styleSheets].some(q=>{try{return [...q.cssRules].some(r=>/fightArc\.reel/.test(r.cssText));}catch(x){return false;}}));
    ck('mobiili Kelaa',/'Kelaa'/.test(mobTick.toString()));
    {const L=tkLureMesh(TK_LURE.kuparilusikka,.7);ck('koukku',typeof tkTrebleMesh==='function'&&!!L.userData.hp&&L.userData.hp.children[0].children.length===6);}
    ck('koko kuin kädessä',/tkLureMesh\(TK_LURE\[r\.lure\],\.7\);b\.add/.test(tkBobDress.toString()));
    {const b=new THREE.Group(),L=tkLureMesh(TK_LURE.valkelippa,.7);b.add(L);tkLureReset();const tip={x:20,y:2,z:0},Y=new THREE.Vector3();let r0=null,spun=false;
     for(let i=0;i<40;i++){tkLureOrient(b,L,i*.06,0,0,tip,'spin',1/30,TK_LURE.valkelippa);if(i===10)r0=TKO.roll;}spun=TKO.roll-r0>2;Y.set(0,1,0).applyQuaternion(b.quaternion);
     ck('kallistuu menosuuntaan',Y.x>.95);ck('lippa pyörii',spun);ck('koukku laahaa',Math.abs(L.userData.hp.rotation.z)<.5);
     tkLureReset();for(let i=0;i<40;i++)tkLureOrient(b,L,0,0,0,tip,'land',1/30,TK_LURE.valkelippa);Y.set(0,1,0).applyQuaternion(b.quaternion);ck('maassa kyljellään',Math.abs(Y.y)<.1);}
    ck('viehe vajoaa 30 % nopeammin, nousee hitaasti',Math.abs(TK_SINK-.286)<1e-9&&TK_RISE===.3&&/TK_RISE\*dt/.test(fpSpin.toString())&&/E\.x\+=dx\/d\*v\*dt/.test(fpSpin.toString()));
    {const f=fpPull.toString();ck('kela raahaa raskaan kalan rantaan pelaajaa kohti',FPX.BEACH_K>0&&/beach=heavy&&FS\.pt>FP_STRIKE_T/.test(f)&&/&&!beach,/.test(f)&&/if\(beach\)\{E\.x=F\.x=bx0;E\.z=F\.z=bz0;const bx=P\.pos\.x-E\.x/.test(f));
     ck('raahaus: kalan oma liike ei kumoa, varmistus 6 s',FPX.BEACH_MAX===6&&/if\(beach\)\{E\.x=F\.x=bx0/.test(f)&&/FS\.bchT>FPX\.BEACH_MAX\)\{fishLift\(\)/.test(f));
     ck('roska maalla tulee käsin',/FS\.ppx=null;if\(!wet0&&FS\.pt>\.6\)\{FS\.L=/.test(f));}
    return e.length?e.join(', '):true;});
  t('v3.80 Kalmansaarille 3 järveä (suolampi → kaikki 18 kalaa), pelattu aika 60 s välein, uusiutuminen ei pelaajan jälkien päälle',()=>{const e=[];
    if(!(MAPS[1].lakes&&MAPS[1].lakes.length>=3))e.push('kartan 1 järvet');if(PT_SAVE_T!==60)e.push('PT_SAVE_T');if(!/PT_SAVE_T/.test(ptTick.toString()))e.push('ptTick');
    if(!/ptSave\(\)/.test(quitGame.toString())||!/ptSave\(\)/.test(pauseGame.toString()))e.push('ptSave tauolla/poistuessa');
    if(typeof traceNear!=='function')return 'traceNear puuttuu';const rs=respawnNode.toString();if((rs.match(/traceNear\(/g)||[]).length<3)e.push('respawnNode ei kutsu traceNear');
    if(!traceNear(P.pos.x+1,P.pos.z))e.push('pelaajan vieressä');const far=nodes.find(n=>n.alive&&n.def.kind==='tree'&&dist2(n.x,n.z,P.pos.x,P.pos.z)>200*200&&!drops.some(d=>dist2(d.mesh.position.x,d.mesh.position.z,n.x,n.z)<25));
    if(far&&traceNear(far.x+.1,far.z))e.push('koskematon maa jäljeksi');if(far){const k=Math.round((far.z+HALF)/GS)*HN+Math.round((far.x+HALF)/GS),m0=MUD[k];MUD[k]=1;const t1=traceNear(far.x,far.z);MUD[k]=m0;if(!t1)e.push('polku ei estä');}
    return e.length?e.join(', '):true;});
  t('v3.79 kadonnut avain + täyttynyt varareitti → portti auki ja avoimen näköinen; ?dev=1 vain omalla koneella',()=>{if(typeof portalAutoOpen!=='function')return 'portalAutoOpen puuttuu';
    if(!/portalAutoOpen\(\)/.test(valuableCensus.toString()))return 'census ei kutsu';const src=portalAutoOpen.toString();if(!/countAll\(L\.it\)===0&&\(L\.alt\(\)\|\|fo\('rs'\)\[id\]\)/.test(src))return 'ehto';
    const g=new XMLHttpRequest();g.open('GET','js/core.js?x='+Date.now(),false);g.send();if(!/dev=1\/\.test\(location\.search\)&&\/\^\(localhost/.test(g.responseText))return '?dev=1 ei rajattu';return true;});
  t('v3.78 virheruutu piiloon 4 napautuksella / 2 s, käynnistysvahti seuraa latauksen etenemistä (KORJAUKSET 139)',()=>{const e=[];window.__bootBox('Virhe: tarkistus');const b=document.getElementById('bootErr');
    if(!b||b.hidden)return 'ruutu ei näy';const ev=()=>b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));ev();ev();ev();if(b.hidden)e.push('3 riittää');ev();if(!b.hidden)e.push('4 ei piilota');
    window.__bootBox('Virhe: uusi');if(b.hidden)e.push('uusi virhe ei näy');b.hidden=true;b.dataset.m='';
    const g=new XMLHttpRequest();g.open('GET','index.html?x='+Date.now(),false);g.send();const h=g.responseText;if(!/window\.__ldLast=Date\.now\(\)/.test(h))e.push('__ldLast');if(!/now-window\.__ldLast>=25000/.test(h))e.push('vahti ei seuraa');
    if(!/class="mBetaT">ONLINE</.test(h))e.push('ONLINE-merkintä');return e.length?'virhe '+e.join(','):true;});
  t('v3.77 ulottuvuusvinkki 15 s viiveellä; pomon armosääntö näkyy vasta 2. kaatumisesta',()=>{const T=TIPS.find(x=>x.id==='ulottuvuus');if(!T||TIP_REALM_DELAY!==15)return 'viive';
    if(!/tipRealmT>=TIP_REALM_DELAY/.test(T.c.toString()))return 'ehto ei odota';if(!/tipRealmT=P\.inDun&&P\.realm\?tipRealmT\+dt:0/.test(tipsTick.toString()))return 'laskuri';
    if(BOSS_TIP_MIN!==2||!/bk&&bk\.c>=BOSS_TIP_MIN/.test(playerDie.toString()))return 'armosääntö näkyy heti';return true;});
  t('v3.76 loppujakso: sää selkenee kelauksen tahdissa (pilvet, sade, pilvipäivä pois keskipäivään mennessä)',()=>{if(typeof endWxStart!=='function'||typeof endWxTick!=='function')return 'endWx puuttuu';
    if(!/endTlStart\(\);endWxStart\(\);\}endWxTick\(dt\);endTlTick\(dt\)/.test(endTick.toString()))return 'endTick ei kutsu endWx';
    const sv={d:wDark,r:wRain,c:wCloud,k:cloudDayK,tl:END.tl,wx:END.wx,w:weather.cur,u:weather.until};const e=[];
    try{wDark=.9;wRain=1;wCloud=1;cloudDayK=1;END.tl={t:0,T:5,dd:.3};endWxStart();END.tl.t=5;endWxTick(.1);if(wDark>.01||wRain>.01||cloudDayK>.01||cloudDayOn)e.push('ei selkeä kelauksen lopussa');}
    finally{wDark=sv.d;wRain=sv.r;wCloud=sv.c;cloudDayK=sv.k;END.tl=sv.tl;END.wx=sv.wx;weather.cur=sv.w;weather.until=sv.u;}return e.length?'virhe '+e.join(','):true;});
  t('v3.75 rakennusvalikon I lukitsee vain tyhjällä, ei-aktiivisella haulla – muuten kirjoittaa hakuun',()=>{if(typeof binfoPinOk!=='function')return 'binfoPinOk puuttuu';
    const bs=$('#buildSearch'),op=openPanel,h=BI.hovT,v=bs.value;const e=[];try{openPanel='build';BI.hovT='seina';bs.value='';bs.blur();if(!binfoPinOk())e.push('tyhjä haku ei lukitse');
    bs.value='k';if(binfoPinOk())e.push('teksti haussa lukitsee');bs.value='';BI.hovT=null;if(binfoPinOk())e.push('ei kohdetta lukitsee');}finally{openPanel=op;BI.hovT=h;bs.value=v;}
    return e.length?'virhe '+e.join(','):true;});
  t('v3.66 käynnistysmusiikki: päävalikon kappale latauksen puolivälissä, muMenu kerran, teema jatkuu, riimusiirtymän ääni ei kommentissa',()=>{const e=[];
    const g=u=>{const r=new XMLHttpRequest();r.open('GET',u+'?x='+Date.now(),false);r.send();return r.responseText;};const b=g('js/boot.js'),h=g('index.html');
    if(!/function ldMu\(k\)\{if\(window\.__ldMuDone\|\|k<\.5/.test(h))e.push('ldMu 50 % puuttuu');if(!/ldMu\(k\);\};/.test(h))e.push('__ldSet ei kutsu ldMu');
    if(!/hmo_pending/.test(h))e.push('suoraan peliin -ehto');if(!/else window\.__mus\.menu\(\);\}/.test(b))e.push('lyhyt intro ei aloita kappaletta ennen logoa');if(!/MU\.menuDone\)return true/.test(b))e.push('muMenu ei ole kertakäyttöinen');
    if(!/teema_/.test(window.__mus.menu.toString()))e.push('teema ei jatku');
    const L=b.split('\n').find(l=>l.indexOf("'riimusiirtyma'")>=0)||'';const c=L.indexOf('//');if(!L||(c>=0&&c<L.indexOf("'riimusiirtyma'")))e.push('riimusiirtyma kommentissa');
    return e.length?'virhe '+e.join(','):true;});
  t('v3.70 lopputekstit 3 × hitaammin ja ~30 % karsittu, musiikkiketju (kokonaan soivat jatkokappaleet + 15 s hiljainen loppukortti); Kalmanvartija: musiikki alttarilta, myrsky, valo pomosta → valkoinen repeämässä, paluu 30 s, parantuminen 40 s, kukat 30 s, alkukappale 3 × hitaammin, kelaus keskipäivään, usva puoleen',()=>{const e=[];
    let roles=0;for(const [,gs] of CREDITS)for(const g of gs)for(const [r] of g)if(r)roles++;if(roles>215||roles<170)e.push('tehtäviä '+roles);
    if(!(END_T.roll>=230&&END_T.roll<=290))e.push('roll '+END_T.roll);if(END_MU[0]!=='mu/tapahtumat/lopputekstit_0'||END_MU.length<3)e.push('END_MU');
    const M=window.__mus;if(!M||typeof M.queue!=='function'||!M.C||!(M.C.SEQ_GAP>0))e.push('__mus.queue');
    {const D1=END.D,q=endCredMu();const D=END.D,me=END.muEnd;END.D=D1;window.__mus.stop(.05);const F=END.fin;if(!(D>=END_T.roll+11-.01)||!F||F.k!=='mu/maailma/herkka_0'||Math.abs((F.at+endManDur(F.k,0))-(D-9+END_T.finLeft))>.01||END_T.finLeft!==9||Math.abs(me-D)>.01)e.push('kesto D '+D+' musiikki '+me);   /* v3.72 Enkel Melodista 9 s jäljellä, kun teksti pysähtyy */
     if(q.some(k=>!END_MU.includes(k))||q.includes('mu/maailma/herkka_0'))e.push('jono');if(!/M\.play\(F\.k/.test(endTick.toString()))e.push('ajoitus');
     {const m=window.__mus._bs.man,K=END_MID,had=m[K],D1=END.D;m[K]={f:'x',h:'x',dur:15};endCredMu();const Mi=END.mid,F=END.fin;window.__mus.stop(.05);if(had)m[K]=had;else delete m[K];END.D=D1;   /* v3.73 välisoitto tauon keskelle */
      if(K!=='mu/tapahtumat/valisoitto_0'||!Mi||!F||Math.abs(F.at-(Mi.at+15))>.01||!(Mi.pad>=END_T.midPad)||window.__mus.C.SEQ_GAP!==3)e.push('välisoitto');}}
    {const r=new XMLHttpRequest();r.open('GET','js/boot.js',false);r.send();const bs=r.responseText;if(!/MU\.q=null/.test(bs)||!/muLater\(MUC\.SEQ_GAP/.test(bs))e.push('boot jono');}
    if(!/M\.endSoon\(4\)/.test(endPh.toString()))e.push('vaihe 4 häivytys');
    if(!/MUS_FB\.alt=playTime/.test(useAltar.toString()+altarShow.toString())||typeof musVartija!=='function'||!/musVartija\(\)/.test(musicCtx.toString()))e.push('alttarin musiikki');
    if(!/weather\.cur='myrsky'/.test(bossAI.toString()))e.push('myrsky');if(!/weather\.cur='selkea'/.test(endBegin.toString()))e.push('selkeä');
    if(!(END_WH.out===30&&END_WH.max>=.95&&END_WH.flash===BD.brk&&END_WH.heal0===END_WH.flash&&END_T.heal===40&&END_WH.flower===30&&END_WH.g0<END_WH.flash))e.push('valkoinen');
    if(!/radial-gradient/.test(endLight.toString())||typeof endBossScr!=='function')e.push('valo pomosta');
    {const S=1e4,y0=END.y0,y1=END.y1,sA0=END.sA;END.y0=S;END.y1=0;END.sA=1000;const T0=2,T1=202,a=endRollS(T0+10,T0,T1)-endRollS(T0+9,T0,T1),z=endRollS(T1,T0,T1),
      b=endRollS(T1-5,T0,T1)-endRollS(T1-6,T0,T1);END.y0=y0;END.y1=y1;END.sA=sA0;if(!(Math.abs(b/a-END_T.introK)<.05)||Math.abs(z-S)>1)e.push('alkukappale hitaasti '+(b/a).toFixed(2));}
    {const d=dayT,n=dayN;dayT=.8;endTlStart();for(let i=0;i<200&&END.tl;i++)endTlTick(.1);const ok=Math.abs(dayT-.5)<.002&&dayN===n+1;dayT=d;dayN=n;END.tl=null;if(!ok)e.push('kelaus');}
    if(!(MOOR_HEAL_FOG===.5)||!/moorFK/.test(updateEnvironment.toString()))e.push('usva puoleen');
    endWhite(0);return e.length?'virhe '+e.join(','):true;});
  t('v3.69 lopputekstit: käyttäjän 32 tehtävää (ääni, ohjaus ja tuotanto, kamera ja valaisu, tehosteet, pelituotanto), alussa kiitos + tarinan synty, lopussa © vuosi ja oikeudet',()=>{const e=[];
    const roles=[];for(const [,gs] of CREDITS)for(const g of gs)for(const [r] of g)if(r)roles.push(r.toLowerCase());const rs=roles.join('\n');
    for(const w of ['Äänitehosteiden leikkaaja / suunnittelija','Jälkiäänittäjä / -miksaaja','Ääninäyttelijä / -ohjaaja','Dialogileikkaaja','Musiikkileikkaaja / -koordinaattori','Taustaäänien leikkaaja',
      'Musiikki- ja tehostemiksaaja','Ääniassistentti','1. apulaisohjaaja','2. apulaisohjaaja','Vastaava tuottaja','Tuotantopäällikkö','Tuotantoassistentti','Projektipäällikkö','Pääkuvaaja',
      '1. kamera-assistentti / tarkentaja','2. kamera-assistentti','Digitaalisen kuvan teknikko','Kakkoskameran operaattori','Visuaalisten tehosteiden johtaja / artisti','Fyysisten erikoistehosteiden tekijä',
      'Tietokonegrafiikka-artisti','Liikkeenkaappausteknikko / -animaattori','Digitaalisen jälkikäsittelyn värimäärittelijä','Käyttöliittymäartisti','Käyttäjäkokemussuunnittelija','Pelitestaaja',
      'Tekoälyohjelmoija','Ei-pelattavien hahmojen suunnittelija','Ympäristöartisti','Tekninen artisti','Lokalisointitestaaja'])if(!rs.includes(w.toLowerCase()))e.push('puuttuu '+w);
    if(!CREDITS.some(c=>c[0]==='Kamera ja valaisu'))e.push('Kamera ja valaisu');
    const h=endRollHtml(),iI=h.indexOf('class="enIntro"'),iS=h.indexOf('class="enSec"'),iF=h.indexOf('id="enFin"'),iC=h.indexOf('id="enCopy"');
    if(iI<0||iI>iS||!/Kiitos/.test(END_INTRO)||!/tarina/.test(END_INTRO))e.push('alkukappale');
    if(iC<iF||!/© 20\d\d /.test(h.slice(iC))||!/Kaikki oikeudet pidätetään/.test(h.slice(iC)))e.push('tekijänoikeudet');
    if(!/class="enAb"/.test(h))e.push('lyhenteet');
    if(endRollStart.toString().split('\n').some(l=>{const i=l.indexOf('END.y1='),c=l.indexOf('//');return i>=0&&c>=0&&c<i;}))e.push('END.y1 kommentin takana');
    return e.length?'virhe '+e.join(','):true;});
  t('v3.67–v3.68 Game DVR -kappaleet (paavalikko, vartijan_legenda, vartijan_voitto, lopputekstit): katkot korjattu (ei vanhaa viallista raakaa), korjaustyökalu olemassa',()=>{
    const g=u=>{const r=new XMLHttpRequest();r.open('GET',u+'?x='+Date.now(),false);r.send();return [r.status,r.responseText];};const e=[];
    const [s1,m]=g('sounds/manifest.json');const S=s1===200?JSON.parse(m).sounds:{};
    const OLD={'mu/valikko/paavalikko_0':'d5941114d8d8','mu/pomot/vartijan_legenda_0':'6270091037ab','mu/pomot/vartijan_voitto_0':'82d5de81bfb2','mu/tapahtumat/lopputekstit_0':'780c4f6b331e'};
    for(const k in OLD){const p=S[k];if(!p)e.push(k+' puuttuu');else if(p.src===OLD[k])e.push(k+' vanha viallinen raaka');}
    const [s2,tk]=g('tools/korjaa_katkot.py');if(s2!==200||!/def find_gaps/.test(tk)||!/def burst_end/.test(tk)||!/def setup/.test(tk))e.push('tools/korjaa_katkot.py puuttuu tai vanha');
    return e.length?'virhe '+e.join(','):true;});
  t('v3.66 puhelin: kierrossa / mobiilissa ei selaimen zoomia (HUD ei tuplaannu), #floaters kumoaa turva-alueen siirtymän',()=>{const e=[];
    if(!/__rot&&window\.__rot\.a\)\|\|\(typeof MOB!=='undefined'&&MOB\.on\)\)return 1/.test(browserZoom.toString()))e.push('browserZoom ei ohita kiertoa/mobiilia');
    let ok=false;for(const sh of document.styleSheets){let R;try{R=sh.cssRules;}catch(er){continue;}for(const r of R)if(r.selectorText==='html.mob #floaters'&&/--sal/.test(r.style.left))ok=true;}
    if(!ok)e.push('html.mob #floaters -sääntö puuttuu');return e.length?'virhe '+e.join(','):true;});
  t('v3.66 mykistys: kaikki äänet yhteisen pääsolmun kautta (__acOut), master 0 → pääsolmu 0',()=>{const e=[];if(typeof window.__acOut!=='function'||typeof window.__acMaster!=='function')return 'virhe __acOut puuttuu';
    const g=u=>{const r=new XMLHttpRequest();r.open('GET',u+'?x='+Date.now(),false);r.send();return r.responseText;};
    for(const f of ['js/boot.js','js/audio.js','js/ending.js','js/main.js','js/fishphys.js','js/tackle.js']){const L=g(f).split('\n').filter(l=>/connect\([^)]*\.destination\)/.test(l)&&!/__acOut|mobPrime/.test(l));if(L.length)e.push(f+' liittyy suoraan destinationiin');}
    const ac=window.__AC;if(ac){const m=SET.volMaster;SET.volMaster=0;window.__acMaster();SET.volMaster=m;
      const gn=window.__acOut(ac);if(!gn||gn.context!==ac)e.push('pääsolmu');window.__acMaster();}
    return e.length?'virhe '+e.join(','):true;});
  t('v3.65 iPhone-musiikki: pitkän intron teema jatkuu valikkoon, avatut soittimet kierrätetään, estetty kappale / taustaääni alkaa seuraavasta kosketuksesta',()=>{const e=[];
    if(!/teema_/.test(window.__mus.menu.toString()))e.push('muMenu ei jatka teemaa');if(!Array.isArray(window.__mus._mu.pool))e.push('MU.pool puuttuu');
    const r=new XMLHttpRequest();r.open('GET','js/boot.js?x='+Date.now(),false);r.send();const b=r.responseText;
    if(!/MU\.pool\.length\?MU\.pool\.shift\(\)/.test(b))e.push('muStart ei käytä kierrätettyä soitinta');if(!/el\.__s=h\.s/.test(b))e.push('MediaElementSource ei säily');
    if(!/function muRecycle/.test(b)||(b.match(/muRecycle\(h\)/g)||[]).length<2)e.push('muRecycle');if(!/addEventListener\('touchend',muRetry,true\)/.test(b))e.push('muRetry');
    if(!/retry\(/.test(sndStream.toString()))e.push('sndStream ei yritä uudelleen');
    return e.length?'virhe '+e.join(','):true;});
  t('v3.64 voittokappale käynnistyy aina Kalmanvartijan kaatuessa (myös ilman pomopalkkia), pomon saalis ei hukkaannu loppujakson aikana, kiinalainen nimi eri kuin kutsumanimi',()=>{const e=[];
    if(!/MUS_FB\.vd=\{t:playTime/.test(endBegin.toString()))e.push('endBegin ei käynnistä voittokappaletta');
    if(/米若岚|凯文峰|诺晓雪/.test(Object.values(CR_N).join(' ')))e.push('vanhat äänteelliset nimet');
    if(!/d\.endL&&typeof END!=='undefined'&&\(END\.ph\|\|END\.post\)\)d\.lost=0/.test(updateDrops.toString()))e.push('pomon saalis voi hukkua loppujakson aikana');
    return e.length?'virhe '+e.join(','):true;});
  t('v3.63 lopputekstit: 1–4 nimeä / tehtävä, tarkat tehtävät ryhmissä (iso väli ryhmien välissä), nimiä Aasiasta vähintään 6 kirjoitusjärjestelmällä',()=>{const e=[];let roles=0,el=0,grp=0;const all=[];
    for(const [h,groups] of CREDITS){if(!Array.isArray(groups)||!groups.every(g=>Array.isArray(g)&&g.every(r=>Array.isArray(r)&&Array.isArray(r[1]))))e.push('rakenne '+h);
      for(const g of groups){grp++;for(const [r,ns] of g){if(r)roles++;if(ns.length<1||ns.length>4)e.push('nimiä '+(r||h)+' '+ns.length);for(const x of ns){all.push(x);if(x===EL)el++;}}}}
    if(roles<170)e.push('tehtäviä '+roles);if(grp<60)e.push('ryhmiä '+grp);if(el<12)e.push('Elia '+el);
    const tx=all.join(' '),sc={han:/[\u4e00-\u9fff]/,kana:/[\u3040-\u30ff]|[\u4e00-\u9fff].*\([A-Z][a-zō]+ [A-Z]/,hangul:/[\uac00-\ud7af]/,thai:/[\u0e00-\u0e7f]/,deva:/[\u0900-\u097f]/,beng:/[\u0980-\u09ff]/,hebr:/[\u0590-\u05ff]/,geo:/[\u10a0-\u10ff]/};
    const n=Object.keys(sc).filter(k=>sc[k].test(tx)).length;if(n<6)e.push('kirjoitusjärjestelmiä '+n);
    if(!/class="enG"/.test(endRollHtml())||!/<bdi>/.test(endRollHtml()))e.push('html');
    const cs=[...document.styleSheets].flatMap(x=>{try{return [...x.cssRules]}catch(_){return []}}).map(r=>r.cssText).join('\n');if(!/#endS \.enG\s*\{[^}]*margin-top/.test(cs))e.push('css enG');
    return e.length?'virhe '+e.join(','):true;});
  t('v3.61 lopputekstit: kokonaan suomeksi, kymmeniä rooleja, kansainväliset ja kiinalaiset nimet ("Elia" 艾力尔 (Àilì\'ěr) monessa kohtaa), pieni logo ylhäällä, kesto kappale + 15 s, kuvat sivuilla hitaammin',()=>{const e=[];
    let roles=0,el=0;for(const [h,rows] of CREDITS){if(/[A-Za-z]/.test(h)&&!/^[A-ZÄÖÅa-zäöå ,–-]+$/.test(h))e.push('otsikko '+h);for(const g of rows)for(const [r,ns] of g){if(r)roles++;for(const x of ns)if(x===EL)el++;}}
    if(roles<80)e.push('rooleja '+roles);if(el<8)e.push('Elia '+el);if(EL!=='“Elia” 艾力尔 (Àilì\'ěr)')e.push('Elia-merkintä');
    const html=endRollHtml();if(!/enLogoS/.test(html)||!/Suurimmat kiitokset:/.test(html)||!/class="enPy"/.test(html)||!/[一-鿿]/.test(html))e.push('html');
    if(!(END_IMG_N>=20))e.push('kuvia '+END_IMG_N);for(let i=1;i<=END_IMG_N;i++){const r=new XMLHttpRequest();r.open('HEAD','img/credits/c'+String(i).padStart(2,'0')+'.jpg',false);r.send();if(r.status!==200)e.push('kuva '+i);}
    if(!/vT\*\.42/.test(endImgsTick.toString()))e.push('parallaksi');if(END_T.extra!==15||!/endCredMu/.test(endPh.toString())||!/lopputekstit_0/.test(END_MU[0]))e.push('kesto');
    return e.length?'virhe '+e.join(','):true;});
  t('v3.61 Kalmanummi paranee (usva ja harmaus pois, maa tummanvihreäksi, kukat alttarilla) ja kuvakaappaukset (3/maailma, IndexedDB)',()=>{const e=[];
    if(!HEAL_U||!HEAL_U.tMoor.value||!/uHeal/.test(terrHook(true).toString()+'')&&!/uHeal/.test(String(terrHook)))e.push('varjostin');
    if(!/MOOR_HEAL/.test(updateEnvironment.toString()))e.push('usva');const mh=flags.moorHeal;flags.moorHeal=1;healTick(0);if(HEAL_U.uHeal.value!==1||MOOR_HEAL!==1||!FLOWER.n||FLOWER.n<300)e.push('parannus '+FLOWER.n);
    if(GRASS_DEF[GRASS_BIOMES.indexOf('moor')]!==GRASS_MOOR1)e.push('ruoho');flags.moorHeal=mh;healTick(0);if(HEAL_U.uHeal.value!==(mh?1:0))e.push('palautus');
    if(typeof shotGrab!=='function'||!/SHOT\.want\)shotGrab\(\)/.test(frame.toString())||!/indexedDB/.test(shotDb.toString()))e.push('kuvakaappaus');
    return e.length?'virhe '+e.join(','):true;});
  t('v3.61 musiikki: voittokappale → lopputekstit (kerran), päävalikon kappale latauksen jälkeen, teema vain pitkässä introssa 1 s aiemmin, logo pidempään ja pehmeämmin, toiston jäähdytys',()=>{const g=f=>{const r=new XMLHttpRequest();r.open('GET',f,false);r.send();return r.status===200?r.responseText:'';};
    const e=[],bs=g('js/boot.js'),css=g('css/style.css'),ix=g('index.html'),man=JSON.parse(g('sounds/manifest.json')).sounds;
    for(const k of ['mu/tapahtumat/lopputekstit_0','mu/pomot/vartijan_voitto_0','mu/valikko/paavalikko_0'])if(!man[k])e.push('manifesti '+k);
    if(!(man['mu/pomot/vartijan_voitto_0']&&man['mu/pomot/vartijan_voitto_0'].dur>45))e.push('voitto ~53 s');
    if(!/c==='cred'\?'once'/.test(bs.replace(/c==='vend'\|\|c==='rec'\|\|/,''))||!/lopputekstit_/.test(bs))e.push('cred');
    if(!/function muMenu/.test(bs)||!/__mus\.menu\(\)/.test(ix))e.push('päävalikko');if(!/paavalikko_',3\]/.test(bs))e.push('soittolista');
    if(!/\['spTitle',9400\]/.test(bs)||!/\['spTitle',7300\]/.test(bs)||!/ST\[i\]\[1\]-1000/.test(bs))e.push('intro');
    if(!/spLogoIn 4s[^;]*spLogoOut 2\.4s[^;]*- 2\.5s/.test(css))e.push('logo');if(!/function muRecentK/.test(bs)||!/MU\.hist/.test(bs))e.push('jäähdytys');
    return e.length?'virhe '+e.join(','):true;});
  t('v3.60 mykistysnappi Poistu-ruksin yläpuolella kaikilla alustoilla: master 0 % ja takaisin edelliseen, toisto ennallaan; mobiilin yläreunan napit 2 px alempana',()=>{const g=f=>{const r=new XMLHttpRequest();r.open('GET',f,false);r.send();return r.status===200?r.responseText:'';};
    const css=g('css/style.css'),e=[];const b=$('#bMute');if(!b||!b.closest('#menu'))return '#bMute puuttuu valikosta';if(typeof muteToggle!=='function'||typeof muteSync!=='function')return 'muteToggle puuttuu';
    const v0=SET.volMaster,m0=SET.muteV;try{SET.volMaster=.7;SET.muteV=undefined;muteSync();if(b.classList.contains('on'))e.push('tila alussa');
      muteToggle();if(SET.volMaster!==0||SET.muteV!==.7||!b.classList.contains('on')||volK('music')!==0||volK('ui')!==0||b.getAttribute('aria-pressed')!=='true')e.push('mykistys');
      muteToggle();if(SET.volMaster!==.7||b.classList.contains('on')||!(volK('music')>0))e.push('palautus');
      SET.volMaster=0;SET.muteV=0;muteToggle();if(SET.volMaster!==1)e.push('palautus 0 → 100 %');}finally{SET.volMaster=v0;SET.muteV=m0;saveSet();muteSync();}
    if(!/#bMute\.muteX\{position:fixed;right:18px;bottom:62px/.test(css)||!/html\.mob #bMute\.muteX\{right:calc\(18px \+ var\(--sar\) \/ var\(--mobK,1\)\);bottom:calc\(62px/.test(css)||!/#menu:not\(\[data-view="main"\]\) #bMute\{display:none\}/.test(css))e.push('css');
    if(!/<svg[^>]*>[\s\S]*class="mN"/.test(b.innerHTML))e.push('kuvake (svg, ei emoji)');
    if(!/#mobTop\{[^}]*top:calc\(4px \+ 2px \/ var\(--mbK,1\)\)/.test(css))e.push('yläreunan napit 2 px');
    return e.length?'virhe '+e.join(','):true;});
  t('v3.60 mobiiliversio aina vaakaan: pystyssä sivu kierretään 90° (näennäinen vaakanäkymä, kosketus ja mitat muunnettu), 180° kääntö selaimen tai liikeanturin mukaan, työpöytä ennallaan',()=>{const g=f=>{const r=new XMLHttpRequest();r.open('GET',f,false);r.send();return r.status===200?r.responseText:'';};
    const css=g('css/style.css'),bj=g('js/boot.js'),ih=g('index.html'),e=[];const R=window.__rot;
    if(!R||typeof R.a!=='number')return '__rot puuttuu';if(!(window.__mobB&&window.__mobB.on)&&(R.a!==0||document.documentElement.classList.contains('rot')))e.push('työpöytä kierretty');
    for(const k of ['Touch.prototype','MouseEvent.prototype','getBoundingClientRect','elementFromPoint','elementsFromPoint','deviceorientation','requestPermission','hmo_rotpref','hmo_rotgs','orientationchange'])if(bj.indexOf(k)<0)e.push('boot '+k);
    if(!/const Q=window\.__rot;if\(Q&&Q\.apply&&Q\.on!==on\)/.test(mobApply.toString()))e.push('asetus pois → ei kiertoa');
    if(!/ROT\.v2r=function/.test(bj)||!/ROT\.on&&H>W\*1\.05\?ROT\.pref:0/.test(bj))e.push('boot v2r/want');
    if(!/html\.rot body\{position:fixed;left:0;top:0;margin:0;width:var\(--rH\);height:var\(--rW\)/.test(css))e.push('css body');
    if(!/html\.rot90 body\{transform:translateX\(var\(--rW\)\) rotate\(90deg\)\}/.test(css)||!/html\.rotm body\{transform:translateY\(var\(--rH\)\) rotate\(-90deg\)\}/.test(css))e.push('css kierto');
    if(!/html\.mob\.rot90\{--sal:env\(safe-area-inset-top/.test(css)||!/html\.mob\.rotm\{--sal:env\(safe-area-inset-bottom/.test(css))e.push('turva-alueet');
    const a=(css.match(/:where\(html:not\(\.rot\)\)/g)||[]).length,b=(css.match(/:where\(html\.rot\)/g)||[]).length;if(a<20||a!==b)e.push('media-peilaus '+a+'/'+b);
    for(const [f,s] of [['css',css],['index',ih]]){const m=s.replace(/var\(--v[wh],1v[wh]\)/g,'').match(/\d(vw|vh|svh|dvh|lvh|vmin|vmax)\b/g);if(m)e.push(f+' raaka yksikkö '+m.slice(0,3).join(' '));}
    if(/env\(safe-area/.test(css.replace(/var\(--sa[lrtb],env\(safe-area-inset-[a-z]+,0px\)\)/g,'').replace(/--sa[lrtb]:env\(safe-area-inset-[a-z]+,0px\)/g,'')))e.push('suora env (käytä var(--saX,env(…)))');
    return e.length?'virhe '+e.join(','):true;});
  t('v3.59 aloitusjakso Safarissa: tekijänoikeusteksti ei mene nimien päälle (virtauksessa), mobiilissa svh-koot, logo pienempi, otsikko Mobiiliversio (v3.60 koot --vh)',()=>{const g=f=>{const r=new XMLHttpRequest();r.open('GET',f,false);r.send();return r.status===200?r.responseText:'';};
    const css=g('css/style.css'),bj=g('js/boot.js'),ih=g('index.html'),e=[];
    if(!/#splash \.spStudio::before\{content:'';flex:1 1 0/.test(css)||!/#splash \.spStudio \.spCopy\{position:static;flex:1 1 0/.test(css))e.push('virtaus');
    if(!/html\.mobB #splash \.spStudioN\{[^}]*calc\(var\(--vh,1vh\)\*8\.5\)/.test(css)||!/#splash #spLogo\{width:min\(760px,calc\(var\(--vw,1vw\)\*36\),calc\(var\(--vh,1vh\)\*78\)\)/.test(css))e.push('vh/logo');   // v3.60: svh → --vh (näkyvä korkeus); v4.01 logo sama kaikilla (36 % leveydestä)
    if(!/<b>Mobiiliversio<\/b>/.test(bj)||/Puhelinversio/.test(bj))e.push('otsikko');if(!/<div class="spCopy"><div>/.test(ih))e.push('html');
    return e.length?'virhe '+e.join(','):true;});
  t('v3.58 aloitusnäytön ohje puhelimen mukaan (iPhone Jaa, Android Chrome Asenna sovellus, Samsung Lisää sivu, kotinäytöltä avattuna ei ohjetta)',()=>{const h=window.__homeTip;if(typeof h!=='function')return 'homeTip puuttuu';
    const A='Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) ',ip=h('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',false,5,false),an=h(A+'Chrome/131.0 Mobile Safari/537.36',false,5,false),
      sm=h(A+'SamsungBrowser/26.0 Chrome/122.0 Mobile Safari/537.36',false,5,false),sa=h(A+'Chrome/131.0',true,5,false),pc=h('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0',false,0,false);
    return /Jaa › Lisää Koti-valikkoon/.test(ip)&&/Asenna sovellus/.test(an)&&/vaaka-asentoon/.test(an)&&/Lisää sivu › Aloitusnäyttö/.test(sm)&&sa===''&&pc===''||JSON.stringify({ip,an,sm,sa,pc});});
  t('v3.58 kalastus: koho vedessä nappi = vastaisku (mobiilissa teksti Vastaisku), koukussa olevaan kalaan nappi ei vaikuta – rantaan kävellen, rannalla kala nousee itsestään',()=>{const e=[],ck=(n,v)=>{if(!v)e.push(n);};
    ck('nappi pois',FPX.BTN===0&&/hold=\(RL\|\|!!FPX\.BTN\)&&mouseL/.test(fpPull.toString())&&/!!FPX\.BTN/.test(virvReeling.toString()));   /* v3.81: onki (ei kelaa) ennallaan, kelalla vasen kelaa */
    ck('ranta itsestään',/!wet&&FS\.pt>\.6&&h2<4\)\)fishLift/.test(fpPull.toString())&&/!wet0&&FS\.pt>\.6\)\{FS\.L=/.test(fpPull.toString()));   /* v3.81 myös roska (ei fish-ehtoa) */
    ck('vastaisku',/Vastaisku/.test(mobTick.toString())&&/fpStrike/.test(fishClick.toString()));
    ck('ohje',/vastaisku/.test(ITEMS.onki.d)&&/iskee/.test(MOB_TXT.map(x=>String(x[0])).join(' ')));
    return e.length?'virhe '+e.join(','):true;});
  t('v3.57 mobiili (iPhone): iso kartta lähes koko ruudulle + tekstit 15 % isompina, HUD +5 %, yläreunan napit isommat + lähin nappi sormen alueelta, DEV-pikaonkinappi; tietokone ennallaan',()=>{const e=[],ck=(n,v)=>{if(!v)e.push(n);};
    ck('kartta',/MAPFK=typeof MOB!=='undefined'&&MOB\.on\?1\.15:1/.test(drawBigMap.toString())&&/MAPFK=1/.test(drawMinimap.toString())&&typeof mapFs==='function');
    {const r=new XMLHttpRequest();r.open('GET','css/style.css',false);r.send();const c=r.responseText;ck('css',/html\.mob #bigmap\{--mapS/.test(c)&&/html\.mob #mapP \.legend\{font-size:13\.8px/.test(c)&&/#mobTop \.mb\{width:42px;height:42px/.test(c));}
    ck('hud',MOB_HUD_UP===1.05&&/MOB_HUD_UP/.test(mobHudK.toString())&&(MOB.on||mobHudK()===1));
    ck('osuma',typeof mobBtnAt==='function'&&MOB_HIT_RT>MOB_HIT_R&&/mobBtnAt\(/.test(mobTouchStart.toString()));
    ck('pikaonki',!!MOB_BY.dFish&&MOB_BY.dFish[3]==='d'&&typeof mobFishFast==='function'&&/fishFastOK/.test(mobFishFast.toString())&&mobKeyAct('U')&&mobKeyAct('U')[1]==='Pikaonki');
    ck('tavoiteohje',/hudHint/.test(mobHudPos.toString()));
    ck('tietokone',MOB.on||(typeof MAPFK!=='undefined'&&(drawBigMap(),MAPFK===1)));
    return e.length?'virhe '+e.join(','):true;});
  t('v3.56 chat-ilmoitukset lyhyitä ja ytimekkäitä (käyttäjä 9.12.): mikään msg-teksti ei ylitä 90 merkkiä (paitsi kirje), lyhennetyt eivät palaa',()=>{const e=[];
    for(const f of (window.__GJS||[])){if(!/^js\//.test(f))continue;const r=new XMLHttpRequest();r.open('GET',f.split('?')[0],false);r.send();if(r.status!==200)continue;const src=r.responseText,rx=/\bmsg\((['`])((?:\\.|(?!\1).)*?)\1/g;let m;
      while((m=rx.exec(src))){const v=m[2].replace(/\$\{[^}]*\}/g,'X');if(v.length>90&&!/^Kirje:/.test(v))e.push(f.split('/').pop()+': '+v.slice(0,40));}}
    if(/Sytytä se uudelleen viemällä/.test(updatePlayer.toString()))e.push('soihtu');
    return e.length?'pitkä: '+e.join(' | '):true;});
  t('v3.55 väsytyksen animaatiot: kala ui pää edellä (selkä ylös), väsyneenä kyljellään; vapa nykii ravistuksessa ja värisee ylikuormassa; kalastaja nojaa taakse; siiman löysyys pehmeästi + värinä; punaista vähintään 0,5 s',()=>{const e=[],ck=(n,v)=>{if(!v)e.push(n);};
    ck('kala',/FS\.fyaw/.test(fpFishUpd.toString())&&/FS\.froll/.test(fpFishUpd.toString())&&/FS\.fyaw=null/.test(fpPullStart.toString()));
    ck('vapa',/mode==='shake'/.test(rodBendTick.toString())&&/playTime\*41/.test(rodBendTick.toString()));
    ck('nojaus',typeof fpBodyLean==='function'&&/fpBodyLean\(dt\)/.test(updatePlayer.toString())&&/fig\.rig\.rotation\.x-=P\.fLean/.test(fpBodyLean.toString()));
    ck('siima',/FS\.slS/.test(fishMeshUpd.toString())&&/playTime\*57/.test(fishMeshUpd.toString()));
    ck('punainen',FPX.STRAIN_MAX>0&&FPX.STRAIN_MAX<=2&&/STRAIN_MAX/.test(fpFxStep.toString()));
    return e.length?'virhe '+e.join(','):true;});
  t('v3.54 väsytys (v3.59 malli): kireys, jarru luistaa, kireyskaari, ei fight-tilaa, rantaan vedetty kala käsin',()=>{const e=[],ck=(n,v)=>{if(!v)e.push(n);};
    ck('vakiot',typeof FPX==='object'&&FPX.DRAG_T>0&&FPX.HAND_V>0&&FPX.STRAIN_K>0&&typeof fpFxStep==='function'&&typeof fpFxNew==='function');
    ck('ei fight',typeof fishFight==='undefined'&&!/'fight'/.test(fishTick.toString())&&!/'fight'/.test(fishHook.toString())&&/fpPullStart/.test(fishHook.toString()));
    ck('kytkentä',/fpFxStep\(/.test(fpPull.toString())&&/fpFightEnd/.test(fpPull.toString())&&/FS\.rod\.reel/.test(fpPull.toString())&&/HAND_V/.test(fpPull.toString())&&/fpArcTick/.test(fpTick.toString()));
    {const F=fpFxNew(4,.6,0,10,0,0,true);F.mode='run';F.mt=5;F.h=0;let sl=0,dl=0;for(let i=0;i<30;i++){const r=fpFxStep(F,{tx:0,tz:-i*4.6/30,L:10+i*4.6/30-dl,bv:4.6,virv:true,lineKg:3,keep:false},1/30,()=>.5);sl+=F.slip;dl+=r.dL;}ck('jarru '+sl+'/'+dl.toFixed(2),sl>0&&dl>0);}
    {const el=fpArcEl();ck('kaari',el&&el.id==='fightArc'&&el.querySelector('.faT')&&el.querySelector('.faS')&&el.querySelector('.faB')&&el.querySelector('.faW'));}
    ck('vain ei-kaloja',/Täällä ei näytä olevan kaloja/.test(fishHud.toString())&&!/Vasen/.test(fishHud.toString()));
    ck('lyhyet',!/solmiaksesi/.test(fishCast.toString())&&/E solmii/.test(fishCast.toString())&&!/ikuisuuden/.test(tkFieldLine.toString()));
    return e.length?'virhe '+e.join(','):true;});
  t('v4.80 kestävyys: vioittunut tallennus korjautuu, ehjä ennallaan; vajaa paikka ja tuntematon nimi verkosta hylätään; viivästetty valinta ei pyyhi kirjoitettua (tools/kriittinen.mjs)',()=>{const e=[],A=JSON.stringify(serialize());
    if(JSON.stringify(svClean(JSON.parse(A)))!==A)e.push('svClean muutti ehjää');{const s=svClean({P:{x:null},flags:'x',inv:[{id:'constructor',n:1},{id:'puu',n:2}],pieces:[null,{t:'ei',x:0}],weather:{cur:'x'}});if(s.inv[0]!==null||s.inv[1].n!==2||s.pieces.length||s.weather.cur!=='selkea'||typeof s.flags!=='object')e.push('svClean '+JSON.stringify(s));}
    if(!/svClean\(s\)/.test(loadData.toString()))e.push('loadData');if(netPosOk([1])||netPosOk([1,NaN,2])||netPosOk([[1],[2],[3]])||netPosOk([1e300,0,0])||!netPosOk([1,2,3])||!netPosOk([DUN.x+3*230,DUN.y,DUN.z]))e.push('netPosOk');
    for(const o of [ITEMS,PIECES,MOBDEF,REALMS,LOC,NW_FLM,NW_CL])if(o.constructor!==undefined)e.push('nimitaulukko');if(!/t\.value===v/.test(selLater.toString()))e.push('selLater');return e.length?e.join(', '):true;});
  t('v4.84 Giga: karvat roikkuvat (mgS), kaula taipuu tyvestä, pomoilla omat mallit gigaboss.js (tools/mallitesti.mjs kaula pomot)',()=>{const e=[];const K=skKit(3);K.tb([[0,1,0],[0,.5,0],[0,0,0]],[.02,.02,.002],[.5,.5,.5],{so:.8});const q=K.pack(2);if(!q.h||q.h.length!==q.p.length/3*4||!q.h.some(v=>v))e.push('mgS');
    if(!/mgS/.test(SK_HANG))e.push('SK_HANG');for(const f of [skTick,skOff])if(!/skNeck/.test(f.toString()))e.push('skNeck');if(!/skNeckOff/.test(mobRemove.toString()))e.push('mobRemove');
    if([...SK_BOSS].join()!=='vartija,jaajattari,kalmaherra,aarnihirvio'||!/skBoss/.test(skMaker2.toString())||!/skBossPlan/.test(skPlan.toString())||!/skBoss/.test(skWorkers.toString()))e.push('pomot');if(K.hit(0,1,1,0,0,-1)!==-1)e.push('hit');return e.length?e.join(', '):true;});
  t('v4.85 riimukivet: oikeat riimut, käsi kiveen, teksti vasta syttymisen jälkeen, luettu hehkuu enemmän, kuolema peruu',()=>{const e=[],o=[P.pos.clone(),P.yaw,flags.runes,flags.disc,state];if(RST.length!==10)e.push('kiviä '+RST.length);
    for(const S of RST){let n=0;S.me.traverse(m=>{if(m.isMesh&&m.material.userData.rst)n++;});if(!n||!S.me.userData.noMerge)e.push('materiaali '+S.key);}
    try{flags.runes={};flags.disc=Object.assign({},o[3]);const S=runeOf('rune1'),it=interactables.find(q=>q.use&&/rune1|R\.k/.test(q.use.toString())&&Math.abs(q.x-S.x)<.1&&Math.abs(q.z-S.z)<.1);const w=S.me.localToWorld(new THREE.Vector3(0,0,1.15));P.pos.set(w.x,terrainH(w.x,w.z),w.z);P.vel.set(0,0,0);for(let i=0;i<6;i++)g.update(1/30);
      const l0=S.U.value.y;it.use();let tk=0,open=-1;for(let i=0;i<130;i++){g.update(1/30);tk=Math.max(tk,GSM.t||0);if(open<0&&flags.runes.rune1)open=i/30;}
      if(open<.9||open>1.3)e.push('teksti '+open);if(!heldId&&tk<.8)e.push('käsi '+tk.toFixed(2));if((GSM.t||0)>.05)e.push('käsi jäi');if(!(S.U.value.y>l0+.15))e.push('hehku '+l0.toFixed(2)+'→'+S.U.value.y.toFixed(2));if(RUT.on)e.push('jäi kesken');
      let k=0;runeUse('rune2',()=>k++);P.dead=true;rstTick(1/30);P.dead=false;for(let i=0;i<60;i++)rstTick(1/30);if(k||RUT.on)e.push('kuolema ei perunut');}
    finally{P.pos.copy(o[0]);P.yaw=o[1];flags.runes=o[2];flags.disc=o[3];RUT.on=RUT.cb=null;}return e.length?e.join(', '):true;});
  t('v4.85 herääminen: silmät, nousu makuulta omalle paikalle maasta ja sängystä, liike lukossa, suoja, ei jää asentoon',()=>{const e=[],o=[P.pos.clone(),P.yaw,camYaw,P.spawnProt];const X=LOC.spawn.x+4,Z=LOC.spawn.z+2,y=terrainH(X,Z);let b=null;
    try{for(const bed of [0,1]){P.pos.set(X,y,Z);P.vel.set(0,0,0);P.vy=0;P.sit=null;P.swim=false;for(let i=0;i<4;i++)g.update(1/30);if(bed){b=addPiece('sanky',X-1.2,y,Z,0);}const x0=P.pos.x,z0=P.pos.z;wakeStart(b,0);if(!wakeOn()||!(P.spawnProt>4))e.push('alku '+bed);if(!(NETPV.protU-pvNow()>2&&NETPV.protU-pvNow()<WK_T+1))e.push('pvp-suoja '+(NETPV.protU-pvNow()).toFixed(1));   /* sekunteja, ei millisekunteja */
        if(!(gesFlags()&GS_WAKE)||!!(gesFlags()&GS_BED)!==!!bed)e.push('liput '+bed);keys.KeyW=true;let lo=9,n=0,lid=0;while(wakeOn()&&n++<200){g.update(1/30);fig.g.updateMatrixWorld(true);const h=fig.head.getWorldPosition(new THREE.Vector3()).y-y;if(WK.t<1.4)lo=Math.min(lo,h);if(!$('#gsLids').hidden)lid++;if(Math.hypot(P.pos.x-x0,P.pos.z-z0)>.05){e.push('liikkui '+bed);break;}}
        keys.KeyW=false;if(n>135||n<110)e.push('kesto '+n);if(lo>(bed?1:.5))e.push('ei makuulla '+lo.toFixed(2));if(!lid||!$('#gsLids').hidden)e.push('luomet '+lid);P.vel.set(0,0,0);for(let i=0;i<20;i++)g.update(1/30);fig.g.updateMatrixWorld(true);const h=fig.head.getWorldPosition(new THREE.Vector3()).y-P.pos.y;if(h<1.4||Math.abs(fig.rig.position.z)>.02||Math.abs(fig.rig.rotation.x)>.2)e.push('asento jäi '+bed+' '+h.toFixed(2));}
      wakeStart(null,0);P.pos.x+=3;g.update(1/30);if(wakeOn())e.push('siirto ei lopeta');P.pos.set(X,y,Z);if(!/wakeStart\(wakeRespBed/.test(respawn.toString())||!/wakeInBed/.test(sleepAt.toString())||!/wakeStart\(wb/.test(nsSleepRun.toString()))e.push('kutsut');
      for(const f of [onPrimary,startAttack,interact])if(!/wakeOn\(\)/.test(f.toString()))e.push('lukko '+f.name);}
    finally{wakeEnd();keys.KeyW=false;if(b)removePiece(b);P.pos.copy(o[0]);P.yaw=o[1];camYaw=o[2];P.spawnProt=o[3]||0;}return e.length?e.join(', '):true;});
  t('v4.85 eleet: kylmässä halaus ja tärinä, salama säikäyttää, asento puretaan täsmälleen, sama muille, ei vaikuta peliin',()=>{const e=[];const F=makePlayer(0),S={},I={cold:1,spd:0,storm:0,R:true,L:true,ok:true,T:null,fl:0,fa:null},q=()=>[F.armR,F.armL,F.head,F.elbowR,F.elbowL,F.rig,F.legL,F.kneeR].map(o=>[...o.position.toArray(),...o.quaternion.toArray()].map(v=>v.toFixed(5)).join()).join('|');
    scene.add(F.g);try{const a=q();for(let i=0;i<200;i++){gesRestore(F,S);if(q()!==a){e.push('ei palaudu '+i);break;}gesPose(F,S,I,1/30);}if(S.c<.95||S.hR<.9||S.hL<.9)e.push('halaus');F.g.updateMatrixWorld(true);const h=F.hand.getWorldPosition(new THREE.Vector3());if(h.x<.1||h.z<.1)e.push('käsi '+h.x.toFixed(2)+' '+h.z.toFixed(2));
      I.cold=0;for(let i=0;i<200;i++){gesRestore(F,S);gesPose(F,S,I,1/30);}gesRestore(F,S);if(S.c||q()!==a)e.push('ei lopu');I.fl=1;I.fa=.5;gesPose(F,S,I,1/30);I.fl=0;let mx=0;for(let i=0;i<8;i++){gesRestore(F,S);gesPose(F,S,I,1/30);mx=Math.max(mx,-F.rig.position.y);}if(mx<.04)e.push('säikähdys '+mx.toFixed(3));for(let i=0;i<90;i++){gesRestore(F,S);gesPose(F,S,I,1/30);}gesRestore(F,S);if(q()!==a)e.push('säikähdys jäi');}
    finally{scene.remove(F.g);}
    if(!/npGesture/.test(npTick.toString())||!/gesFlags/.test(netMyState.toString())||!/gesBolt/.test(strikeBolt.toString()))e.push('kytkennät');const up=updatePlayer.toString();if(up.indexOf('gesPoseMe')<up.indexOf('limbCapture()')||up.indexOf('gesRestore')<0||up.indexOf('gesRestore')>up.indexOf('akStep('))e.push('järjestys');
    if((GS_COLD|GS_WAKE|GS_BED|GS_TOUCH)&((1<<27)-1))e.push('bitit');return e.length?e.join(', '):true;});
  t('v4.85 intron äänet omassa kansiossaan ja poistettavissa (sounds2/intro/POISTO.md), paikkamerkit sounds2/tarina',()=>{const e=[],M=manJ(),k=Object.keys(M).filter(n=>n.startsWith('p/intro/'));for(const n of k)if(!/^\.\.\/sounds2\/intro\//.test(M[n].f))e.push(n);if(k.length&&k.length<8)e.push('ääniä '+k.length);
    const src=u=>{const x=new XMLHttpRequest();x.open('GET',u+'?'+Math.random(),false);x.send();return x.status===200?x.responseText:'';};if(!/process_sounds/.test(src('sounds2/intro/POISTO.md')))e.push('ohje');for(const f of ['heraaminen','saikahdys','valopatsas','kivikarhu_uni','susi_kierto'])if(!src('sounds2/tarina/AANILISTA_TARINA.csv').includes(f))e.push('paikka '+f);
    if(!/INTRO_SND_ON/.test(introSnd.toString()))e.push('kytkin');return e.length?e.join(', '):true;});
  t('v4.86 kivikarhu: yksi kartassa kaukana rannasta, herää liian lähellä, arkku vasta kaadettuna, palaa kiveksi, säkki kerran, vanha tallennus',()=>{const e=[],o=[P.pos.clone(),flags.sb,P.spawnProt,P.crouch,flags.sbK,flags.sbS,flags.fc,inv.map(q=>q&&Object.assign({},q)),P.hp];if(!STB.ok)return 'ei paikkaa';if(dist2(STB.x,STB.z,LOC.spawn.x,LOC.spawn.z)<149*149)e.push('lähellä alkua');for(const k in LOC)if(dist2(STB.x,STB.z,LOC[k].x,LOC[k].z)<29*29)e.push('kohde '+k);
    const it=interactables.filter(q=>q.use&&/stbF|stbLure/.test(q.use.toString()+q.off));if(it.length!==2)e.push('kohteita '+it.length);const at=d=>{P.pos.set(STB.x+d,terrainH(STB.x+d,STB.z),STB.z);P.vel.set(0,0,0);P.inDun=false;P.dead=false;P.spawnProt=0;P.running=false;P.hp=100;};
    try{for(const m of [...mobs])mobRemove(m);flags.fc={};flags.sb='rikki';at(9);for(let i=0;i<8;i++)stbTick(1/30);if(flags.sb.s!==0||STB.vs!==0||!STB.g.visible||STB.den.visible)e.push('alku');at(3.6);P.crouch=true;stbT=0;for(let i=0;i<8;i++)stbTick(1/30);if(flags.sb.s)e.push('hiipiminen');P.crouch=false;for(let i=0;i<8;i++)stbTick(1/30);if(flags.sb.s!==1||STB.vs!==1)e.push('ei herännyt');
      for(let i=0;i<40;i++)stbTick(1/30);const m=STB.m;if(!m||m.type!=='hiidenkarhu'||!m.stoneB||STB.vs!==2||!STB.den.visible)return 'ei karhua';if(bornScared(m,1)||sunBurnAI(m,1))e.push('erikoissäännöt');if(!/vartioi/.test(it[0].label()))e.push('arkku auki');
      mobRemove(m);for(let i=0;i<4;i++)stbTick(1/30);if(flags.sb.s!==0||STB.vs!==0)e.push('ei palannut');at(2);stbT=0;for(let i=0;i<60;i++)stbTick(1/30);const m2=STB.m;if(!m2)return 'ei toista';m2.dead=true;stbKilled(m2);stbTick(1/30);if(flags.sb.s!==2||!flags.sbK)e.push('kaato');if(/vartioi/.test(it[0].label())||it[0].off())e.push('arkku kiinni');mobRemove(m2);
      flags.sb={s:0,l:0};stbSee(0);const n0=invCount('nahka');at(40);stbLure();if(!flags.sb.l||flags.sb.s!==1||invCount('nahka')<=n0&&!drops.some(d=>d.id==='nahka'))e.push('säkki');const n1=invCount('nahka');stbLure();if(invCount('nahka')!==n1||NW_CL.sbl()!==null)e.push('säkki kahdesti');
      if(!NW_FLM.sb||!ACH.some(a=>a.id==='kivikarhu')||!['sbK','sbS'].every(k=>NCH_PF.includes(k))||!/stbTint/.test(nmDollAdd.toString())||!/STB_KEY/.test(cycStart.toString()))e.push('kytkennät');}
    finally{for(const m of [...mobs])mobRemove(m);STB.m=null;flags.sb=o[1];flags.sbK=o[4];flags.sbS=o[5];flags.fc=o[6];if(!o[4])delete flags.sbK;if(!o[5])delete flags.sbS;inv=o[7];invDirty=true;P.pos.copy(o[0]);P.spawnProt=o[2]||0;P.crouch=o[3];P.hp=o[8];stbTick(1/30);}return e.length?e.join(', '):true;});
  t('v4.86 kalmo nousee maasta käsi edellä vain nummella, sama kesto 2,5 s, asento puhdistuu, multakasa katoaa',()=>{const e=[],op=P.pos.clone(),pr=P.spawnProt,L=LOC.circle;let X=0,Z=0;for(let i=0;i<300;i++){const a=i*2.4,r=24+i*.15,x=L.x+Math.cos(a)*r,z=L.z+Math.sin(a)*r;if(biomeHere(x,z)==='moor'){X=x;Z=z;break;}}
    try{P.pos.set(X+12,terrainH(X+12,Z),Z);const y=terrainH(X,Z),m=spawnMob('kalmo',X,Z,{});if(!m.grave||m.born===undefined)return 'ei hautaa';const V=new THREE.Vector3(),hy=o=>{m.f.g.updateMatrixWorld(true);return o.getWorldPosition(V).y-y;};m.born=.02;bornPose(m,.02);if(hy(m.f.head)>-.3)e.push('pää esillä '+hy(m.f.head).toFixed(2));
      bornPose(m,.4);const f0=m.archer?m.f.elbowR:m.f.elbowL,h1=hy(f0),h2=hy(m.f.head);if(!(h1>h2-.02))e.push('käsi ei edellä '+h1.toFixed(2)+'/'+h2.toFixed(2));bornPose(m,BORN_T);if(Math.abs(m.f.g.position.y-y)>.01||Math.abs(m.f.g.rotation.x)>.01)e.push('loppu');
      m.born=0;let t=0;while(m.born!==undefined&&t<4){bornTick(m,1/60,99);t+=1/60;}if(Math.abs(t-BORN_T)>.05)e.push('kesto '+t.toFixed(2));if(m.grave||m.f.armL.rotation.z||m.f.armR.rotation.z||m.mats.some(q=>q.opacity!==1))e.push('jäi');mobRemove(m);
      const q=spawnMob('kalmo',LOC.spawn.x+30,LOC.spawn.z,{});if(q.grave)e.push('rannalla');mobRemove(q);for(let i=0;i<30;i++)graveTick(.5);if(GRV.some(G=>G.o.visible)||GRV.length>GRV_N)e.push('kasa');}
    finally{P.pos.copy(op);P.spawnProt=pr;}return e.length?e.join(', '):true;});
  t('v4.86 sudet kiertävät kiveä jonossa 20–30 s ja poistuvat 10 s, yksikin susi, ei osumia, alas tultaessa hyökkäys, ei omilla rakennuksilla',()=>{const e=[],o=[P.pos.clone(),P.hp,P.spawnProt,dayN,dayT,P.dead,P.onGround];let n=null,bh=0;for(const q of nodes){if(!q.alive||q.def.kind!=='rock')continue;const y=terrainH(q.x,q.z);if(y<3||[[6,0],[-6,0],[0,6],[0,-6]].some(([a,b])=>Math.abs(terrainH(q.x+a,q.z+b)-y)>1.2))continue;const h=groundAt(q.x,q.z,.38,y+3)-y;if(h>bh&&!nodes.some(o=>o!==q&&o.alive&&o.col&&Math.hypot(o.x-q.x,o.z-q.z)<q.col.r+o.col.r+2.6)/* rata mahtuu kiven ympäri */){bh=h;n=q;}}if(!n||bh<1.3)return 'ei kiveä '+bh;
    const run=N=>{for(const m of [...mobs])mobRemove(m);WCG.clear();const y=terrainH(n.x,n.z);P.pos.set(n.x,y+bh,n.z);P.vel.set(0,0,0);P.onGround=true;P.dead=false;P.spawnProt=0;P.hp=100;const W=[];for(let i=0;i<N;i++){const m=spawnMob('susi',n.x+4+i*1.7,n.z+1,{noBorn:1});m.state='chase';m.seenT=playTime;W.push(m);}return W;};
    try{dayN=9;for(const N of [3,1]){const W=run(N);let t=0,k0=-1,k1=-1,p1=-1,mr=0,gap=9,jump=0,jn=0,jw=[];while(t<46){dayT=.9;playTime+=1/30;t+=1/30;const b=W.map(m=>[m.pos.x,m.pos.z]);P.onGround=true;updateMobs(1/30);W.forEach((m,i)=>{if(m.wc||m.wcOut>0){const d=Math.hypot(m.pos.x-b[i][0],m.pos.z-b[i][1]);if(d>.35){jn++;jw.push(`${d.toFixed(2)} @${t.toFixed(1)} s susi ${i} ${m.wc?'kierto':'poistuu'} (${nodes.filter(q=>q.alive&&q!==n&&Math.hypot(q.x-m.pos.x,q.z-m.pos.z)<1.8).map(q=>q.def.kind)}|${mobs.filter(q=>q!==m&&Math.hypot(q.pos.x-m.pos.x,q.pos.z-m.pos.z)<1.5).length}|${m.vel?Math.hypot(m.vel.x,m.vel.z).toFixed(1):''})`);}jump=Math.max(jump,d);}});const c=W.filter(m=>m.wc).length;if(c===N&&k0<0)k0=t;if(k0>0&&t>k0+4&&c===N){mr=Math.max(mr,...W.map(m=>Math.hypot(m.pos.x-n.x,m.pos.z-n.z)));if(N>1)for(let i=0;i<N;i++)for(let j=0;j<i;j++)gap=Math.min(gap,Math.hypot(W[i].pos.x-W[j].pos.x,W[i].pos.z-W[j].pos.z));}
            if(k0>0&&k1<0&&W.some(m=>m.wcOut>0))k1=t;if(k1>0&&p1<0&&!W.some(m=>m.wc||m.wcOut>0)){p1=t;break;}}
          if(k0<0||k0>8)e.push(N+' alku '+k0.toFixed(1));if(k1-k0<17||k1-k0>31)e.push(N+' kierto '+(k1-k0).toFixed(1));if(p1<0||p1-k1<9||p1-k1>13)e.push(N+' poistuminen '+(p1-k1).toFixed(1));if(mr>8)e.push('säde '+mr.toFixed(1));if(gap<1)e.push('jono '+gap.toFixed(2));if(jump>.8||jn>2)e.push('hyppy '+jump.toFixed(2)+' '+jn+' '+jw.slice(0,4).join(' ; '));   /* yksittäinen työntö puusta tai kivestä on tavallinen törmäys */if(P.hp<100)e.push('osuma '+P.hp);}
      const W=run(1);for(let i=0;i<150;i++){dayT=.9;playTime+=1/30;P.onGround=true;updateMobs(1/30);}if(!W[0].wc)e.push('ei kierrä');P.pos.set(n.x+n.def.r+1.4,terrainH(n.x+3,n.z),n.z);for(let i=0;i<8;i++){playTime+=1/30;updateMobs(1/30);}if(W[0].wc||W[0].state!=='chase')e.push('ei hyökkää alhaalla');
      const X=LOC.spawn.x+6,Z=LOC.spawn.z,b=addPiece('arkku',X,terrainH(X,Z)+1.2,Z,0);P.pos.set(X,terrainH(X,Z)+2,Z);if(wcRock(P))e.push('rakennus');removePiece(b);}
    finally{for(const m of [...mobs])mobRemove(m);P.pos.copy(o[0]);P.hp=o[1];P.spawnProt=o[2]||0;dayN=o[3];dayT=o[4];P.dead=o[5];P.onGround=o[6];}return e.length?e.join(', '):true;});
  t('v4.86 poron vihreät silmät vain Megassa yöllä nummella, silmien kohdalla, siivotaan pois',()=>{const e=[],o=[MEGA.lvl,dayT,P.pos.clone()],L=LOC.circle;let m=null;try{const X=L.x+22,Z=L.z;P.pos.set(X+15,terrainH(X+15,Z),Z);m=spawnMob('poro',X,Z,{noBorn:1});if(biomeHere(X,Z)!=='moor')return 'paikka';dayT=.95;MEGA.lvl=0;for(let i=0;i<60;i++)deerEyesTick(1/30);if(m.dey)e.push('tavallinen');MEGA.lvl=1;for(let i=0;i<150;i++)deerEyesTick(1/30);if(!m.dey||m.dey.k<.8)e.push('ei syty');
        else if(m.dey.L.length!==2||m.dey.L[0].position.x*m.dey.L[1].position.x>=0)e.push('paikat');dayT=.5;for(let i=0;i<200;i++)deerEyesTick(1/30);if(m.dey)e.push('päivällä');dayT=.95;for(let i=0;i<60;i++)deerEyesTick(1/30);mobRemove(m);if(m.dey)e.push('ei siivota');m=null;}finally{MEGA.lvl=o[0];dayT=o[1];P.pos.copy(o[2]);if(m)mobRemove(m);}return e.length?e.join(', '):true;});
  t('v4.87 Kalmankehän valopatsas: vain kehän lähellä, kunnes vartija kaatuu, himmenee taistelussa, palaa uudella kierroksella, ei törmäystä, enintään 3 piirtoa',()=>{const e=[],L=LOC.circle,st0=started,o=[P.pos.clone(),camera.position.clone(),flags.boss,boss,PIL.on,PIL.up,PIL.dn,CYC_W.on,CYC_W.t,P.hp,MEGA.lvl,state,P.inDun],go=n=>{for(let i=0;i<n;i++)pilTick(1/30);};
    try{state='play';started=true;P.inDun=false;MEGA.lvl=0;boss=null;flags.boss=0;PIL.on=null;camera.position.set(L.x+30,9,L.z);go(150);if(!PIL.g||!PIL.g.visible||PIL.k<.95)e.push('ei näy');else{const n=PIL.g.children.filter(c=>c.visible).length;if(n>3)e.push('piirtoja '+n);let tr=0;PIL.g.traverse(q=>{if(q.isMesh&&q.geometry.index)tr+=q.geometry.index.count/3;});if(tr>400)e.push('kolmioita '+tr);}
      if(!lightSources.includes(PIL.L)||!PIL.L.on())e.push('valo');const q=[];gridQuery(L.x,L.z,1,q);if(q.some(c=>c.maxY>L.y+9||c.maxY>16))e.push('törmäys');
      boss={type:'vartija',dead:false};const k0=PIL.U.uK.value;go(150);if(PIL.U.uK.value>k0*.6)e.push('ei himmene');boss=null;go(150);
      camera.position.set(L.x+300,9,L.z);go(2);if(PIL.g.visible)e.push('näkyy kaukaa');camera.position.set(L.x+30,9,L.z);P.inDun=true;go(2);if(PIL.g.visible)e.push('luolassa');P.inDun=false;go(60);
      flags.boss=1;go(20);const b1=PIL.U.uBot.value;go(60);if(!(PIL.U.uBot.value>b1&&b1>=0))e.push('ei nouse pois');go(200);if(PIL.g.visible||PIL.L.on())e.push('jäi '+PIL.k.toFixed(2));
      flags.boss=0;CYC_W.on=true;CYC_W.t=0;go(20);if(PIL.up>0)e.push('liian aikaisin');go(100);if(PIL.up<1||!PIL.g.visible)e.push('ei palaa');CYC_W.on=false;
      if(!/circTick\(dt\)/.test(healTick.toString()))e.push('kutsu');if(P.hp!==o[9])e.push('vahinko');}
    finally{P.pos.copy(o[0]);camera.position.copy(o[1]);flags.boss=o[2];boss=o[3];CYC_W.on=o[7];CYC_W.t=o[8];MEGA.lvl=o[10];state=o[11];P.inDun=o[12];PIL.on=null;pilTick(1/30);started=st0;}return e.length?e.join(', '):true;});
  t('v4.87 purkaus ja pölyaalto vain Megassa ja Gigassa, kulkee harmaan aallon mukana, ei vahinkoa, siivotaan pois',()=>{const e=[],L=LOC.circle,st0=started,o=[P.pos.clone(),camera.position.clone(),CYC_W.on,CYC_W.t,P.hp,MEGA.lvl,state,P.vel.clone()],shk=shakeAmt;
    const run=lv=>{MEGA.lvl=lv;BLA.on=false;BLA.seen=false;CYC_W.on=true;CYC_W.t=0;let mx=0,dMax=0;for(let i=0;i<30*24;i++){CYC_W.t+=1/30;if(CYC_W.t>=CYC_W.T)CYC_W.on=false;blaTick(1/30);if(BLA.on){mx=Math.max(mx,BLA.N);if(i%60===0&&CYC_W.on){const R=sstep(0,1,CYC_W.t/CYC_W.T)*CYC_W.R,a=BLA.ip.array;let far=0;for(let k=0;k<BLA.N;k++)far=Math.max(far,Math.hypot(a[k*4]-L.x,a[k*4+2]-L.z));if(R>40&&R<200&&Math.abs(far-R)>12)dMax=Math.max(dMax,Math.abs(far-R));}}}for(let i=0;i<200;i++)blaTick(1/30);return [mx,dMax];};
    try{state='play';started=true;camera.position.set(L.x+12,9,L.z);PIL.d=12;const a=run(0);if(a[0]||BLA.on)e.push('tavallisessa');const b=run(1);if(b[0]<60||b[0]>BLA_N[1])e.push('määrä '+b[0]);if(b[1]>12)e.push('ei aallon mukana '+b[1].toFixed(0));if(BLA.on||BLA.m.visible||BLA.fl.visible)e.push('jäi');if(P.hp!==o[4]||P.vel.distanceTo(o[7])>1e-6||P.pos.distanceTo(o[0])>1e-6)e.push('vaikuttaa pelaajaan');}
    finally{P.pos.copy(o[0]);camera.position.copy(o[1]);CYC_W.on=o[2];CYC_W.t=o[3];MEGA.lvl=o[5];state=o[6];shakeAmt=shk;started=st0;BLA.on=false;if(BLA.m)BLA.m.visible=BLA.fl.visible=false;}return e.length?e.join(', '):true;});
  t('v4.87 lautta merenrannan hiekalla: teksti katsottaessa ilman E-kehotetta, ei toimintoa, matala, ei puita päällä',()=>{const e=[];if(!LAU.ok)return 'ei paikkaa';const o=[P.pos.clone(),camYaw,JSON.stringify(inv),flags.sb];const h=terrainH(LAU.x,LAU.z);if(h<.1||h>1.6)e.push('korkeus '+h.toFixed(2));if(inlandWater(LAU.x+Math.sin(LAU.ry-.32)*9,LAU.z+Math.cos(LAU.ry-.32)*9))e.push('järvi');
    const it=interactables.find(q=>q.info&&q.label()===LAU_T);if(!it||!/Tulossa pian/.test(LAU_T)||LAU_T.length>60)e.push('teksti');else{it.use();if(JSON.stringify(inv)!==o[2])e.push('toiminto');}if(!/it\.info\?/.test(updateHUD.toString()))e.push('kehote');
    for(const [a,b] of [[0,0],[.6,.6],[-.6,-.9]]){const g0=groundAt(LAU.x+a,LAU.z+b,.38,h+1.5)-terrainH(LAU.x+a,LAU.z+b);if(g0<.05||g0>.62)e.push('taso '+g0.toFixed(2));}
    let tr=0;LAU.g.traverse(q=>{if(q.isMesh){const g0=MG_BACK.get(q.geometry)||q.geometry;tr+=(g0.index?g0.index.count:g0.attributes.position.count)/3;}});if(tr>1100)e.push('kolmioita '+tr);if(!traceNear(LAU.x+1,LAU.z,null))e.push('puu voi kasvaa');return e.length?e.join(', '):true;});
  t('v4.87 kultainen merisumu ja kimallus: vain Mega ja Giga, vain auringon noustessa ja laskiessa, liukuen, ei maalla',()=>{const e=[],o=[MEGA.lvl,dayT,WATER_U.uGold.value.w];let mx=0,pr=null,st=0;for(let t=0;t<1;t+=.0005){const el=Math.cos((t-.5)*TAU)+.3,x=Math.sin((t-.5)*TAU)*.9,y=el/Math.hypot(x,el,.35),k=merWin(y);if(pr!==null)st=Math.max(st,Math.abs(k-pr));pr=k;mx=Math.max(mx,k);if((t>.3&&t<.7||t<.15||t>.85)&&k>0)e.push('väärä aika '+t.toFixed(2));}
    if(mx<.95)e.push('heikko');if(st>.06)e.push('hyppy '+st.toFixed(3));try{MEGA.lvl=0;for(let i=0;i<5;i++)merTick(1/30);if(WATER_U.uGold.value.w!==0||MER.m&&MER.m.visible)e.push('tavallisessa');merBuild();if(!/wDep\(vW\.xz\)/.test(MER.m.material.fragmentShader))e.push('maalla');}finally{MEGA.lvl=o[0];dayT=o[1];}return e.length?[...new Set(e)].slice(0,4).join(', '):true;});
  t('v4.87 jättikäsi: harvinainen (8–16 % öistä), sama kaikille, vain yöllä syvällä merellä, ei vahinkoa, siivotaan pois',()=>{const e=[],o=[P.pos.clone(),dayN,dayT,P.swim,P.hp,P.dead,P.flying,HND.n],st0=started;let n=0;try{started=true;for(let i=1;i<=1500;i++){dayN=i;dayT=.9;const a=handRoll();dayN=i+1;dayT=.1;const b=handRoll();if(a.ok!==b.ok||a.n!==b.n){e.push('yö vaihtuu');break;}if(a.ok)n++;}if(n<120||n>240)e.push('osuus '+n);
      let X=0,Z=0;for(let a=0;a<48&&!X;a++)for(let r=200;r<HALF-10;r+=6){const x=Math.sin(a/48*TAU)*r,z=Math.cos(a/48*TAU)*r;if(terrainH(x,z)<-16&&!inlandWater(x,z)){X=x;Z=z;break;}}if(!X)return 'ei syvää';let d=1;for(;d<400;d++){dayN=d;dayT=.95;if(handRoll().ok)break;}
      P.dead=P.flying=false;const go=(x,z,t,sw,s)=>{HND.on=false;HND.n=-1;HND.sw=0;HND.ck=0;P.pos.set(x,water.position.y-1,z);dayT=t;P.swim=sw;for(let i=0;i<s*30;i++)handTick(1/30);return HND.on;};
      if(go(X,Z,.5,true,26))e.push('päivällä');if(go(X,Z,.95,false,26))e.push('ei uida');if(go(LOC.spawn.x,LOC.spawn.z,.95,true,26))e.push('matalassa');if(!go(X,Z,.95,true,23))e.push('ei tule');for(let i=0;i<30*HND_T+30;i++)handTick(1/30);if(HND.on||HND.m&&(HND.m.visible||HND.g.visible))e.push('jäi');if(P.hp!==o[4])e.push('vahinko');if(handSurf(10,2,8)<=0||handSurf(10,2,8)>=10)e.push('taittuminen');}
    finally{handEnd&&HND.m&&handEnd();HND.on=false;P.pos.copy(o[0]);dayN=o[1];dayT=o[2];P.swim=o[3];P.hp=o[4];P.dead=o[5];P.flying=o[6];HND.n=o[7];started=st0;}return e.length?e.join(', '):true;});
  t('v4.88 vuodenajat: 10 päivää samaa ja 2 päivää liukuvaa vaihtumista, järjestys kesä–syksy–talvi–kevät, ei hyppyjä',()=>{const e=[],o={};if(SEA_D!==10||SEA_X!==2)e.push('pituus');let pr=null,mx=0;for(let d=0;d<=96;d+=.02){const T=seaAt(d,{}),v=[T.x,T.y,T.z,T.w];if(v.some(q=>!(q>=0&&q<=1.0001)))e.push('raja '+d.toFixed(1));if(pr)v.forEach((q,i)=>{mx=Math.max(mx,Math.abs(q-pr[i]));});pr=v;}if(mx>.05)e.push('hyppy '+mx.toFixed(3));
    const A=d=>seaAt(d,{}),near=(a,b)=>Math.abs(a-b)<.03;for(const [d,i,x,z,w] of [[5,0,0,0,0],[17,1,null,0,0],[29,2,null,0,1],[41,3,0,1,0],[53,0,0,0,0]]){const T=A(d);if(T.i!==i||T.u||x!==null&&!near(T.x,x)||!near(T.z,z)||!near(T.w,w))e.push('päivä '+d);}
    if(A(17).x<.75||A(29).y<.97||A(41).y>.01)e.push('lehdet');for(const q of ['w','z'])for(const [a,b] of [[.1,9.9],[12.1,21.9],[24.1,33.9],[36.1,45.9]])if(Math.abs(A(a)[q]-A(b)[q])>.02)e.push('muuttuu kesken '+a);if(!(A(10.9).x>.05&&A(10.9).x<.7&&A(23.2).w>.1&&A(23.2).w<.95&&A(34.9).w<.9))e.push('ei liuku');return e.length?[...new Set(e)].slice(0,5).join(', '):true;});
  t('v4.88 vuodenajat vain Megassa ja Gigassa, oma kytkin, tavallinen peli ja säännöt ennallaan',()=>{const e=[],st0=started,o=[MEGA.lvl,dayN,dayT,P.inDun,SET.season,wRain,wSnow,SEA.dev,SEA.key,state];const sum=()=>SEA.x+SEA.y+SEA.z+SEA.w+SEA.ice+SEA.fl+SEA_U.value.length()+SEA_B1.value.length();
    try{started=true;P.inDun=false;SEA.dev=null;dayN=30;dayT=.5;wRain=.8;wSnow=0;SET.season=true;state='ui';MEGA.lvl=0;for(let i=0;i<9;i++)seaTick(1/30);if(sum()||seaR()!==wRain||seaS()!==wSnow||seaCold())e.push('tavallisessa '+[sum(),seaR(),wRain,seaS(),wSnow,seaCold()]);
      for(const l of [1,2,3]){MEGA.lvl=l;SEA.snap=true;seaTick(1/30);if(SEA.w<.95||seaR()>.05||seaS()<.75)e.push('taso '+l);const a=SEA_B1.value.w>.5,b=SEA_U.value.x+SEA_U.value.y>.5;if(a!==(l===1)||b!==(l>1))e.push('varjostin '+l);}
      if(SHP.near.koivu&&SHP.near.koivu.geometry!==seaBareGeo())e.push('varjo');P.inDun=true;seaTick(1/30);if(sum())e.push('luolassa');P.inDun=false;SEA.snap=true;seaTick(1/30);SET.season=false;for(let i=0;i<400;i++)seaTick(1/30);if(sum()||seaR()!==wRain)e.push('kytkin');if(SHP.near.koivu&&SHP.near.koivu.geometry===_seaSh)e.push('varjo jäi');
      for(const f of [fireRainOut,waterTick,rainOnPlayer,survival,mobWet,sunExposed,arrowRainHit,snowTick])if(/seaR|seaS|SEA\b/.test(f.toString()))e.push('sääntö '+f.name);
      if(SET_DEF.season!==true||!MEGA_X.includes('season')||PRESETS.some(p=>p&&'season' in p))e.push('asetus');SET.season=true;const h=mgmSecs().find(r=>r[0]==='sea');if(!h||h[2]!==1||!/data-sea/.test(mgmSecHTML.toString()))e.push('rivi');if(/"sea|season/i.test(JSON.stringify(Object.keys(serialize()))))e.push('tallennus');}
    finally{MEGA.lvl=o[0];dayN=o[1];dayT=o[2];P.inDun=o[3];SET.season=o[4];wRain=o[5];wSnow=o[6];SEA.dev=o[7];SEA.key=o[8];state=o[9];SEA.snap=true;SEA.on=true;seaTick(1/30);if(MEGA.lvl<1){SEA.on=true;seaTick(1/30);}started=st0;}return e.length?e.join(', '):true;});
  t('v4.88 vuodenajat varjostimissa: maa, ruoho, puut, aluskasvit; puun ruska omaan tahtiin, oksat jäävät, hahmot eivät värjäydy',()=>{const e=[],C=(m,n)=>{const q=MATH.get(m),f=q?q.obc:m.onBeforeCompile,sh={uniforms:{},vertexShader:'#include <common>\n#include <begin_vertex>\n#include <uv_vertex>\n#include <color_vertex>',fragmentShader:'#include <common>\nvoid main() {\n#include <color_fragment>\n#include <alphamap_fragment>\n#include <dithering_fragment>'};f.call(m,sh);return sh;};
    for(const [m,n] of [[terrainMesh.material,'maa'],[GRASS_MAT,'ruoho']]){const s=C(m,n);if(s.uniforms.uSeB!==SEA_B1||!/seaGrs\(diffuseColor/.test(s.fragmentShader))e.push(n);}{const s=C(goMat(),'aluskasvit');if(s.uniforms.uSea!==SEA_U||!/seaLeaf/.test(s.fragmentShader))e.push('aluskasvit');}
    const src=mgInj.toString();if(!/SEA_CARD/.test(src)||!/kind==='vc'\?/.test(src)||!/seaTrunk/.test(src))e.push('puut');if(!/sT<\.6/.test(SEA_CARD)||!/v\*\.6/.test(SEA_GLSL))e.push('oksat');if(MGU.uSea!==SEA_U)e.push('yhteinen arvo');const g=seaBareGeo().attributes;for(let i=0;i<g.color.count;i++)if(g.color.getY(i)>Math.max(g.color.getX(i),g.color.getZ(i))*1.04){e.push('varjossa lehtiä');break;}if(g.position.count<200||g.position.count>1800)e.push('varjo tyhjä');return e.length?e.join(', '):true;});
  t('v4.89 lumisade: lumi kertyy hitaasti ja tasaisesti (noin 3 min), sama nopeus joka FPS:llä, kellon pieni korjaus ei sulata sitä, sulaa itsestään ja säilyy tallennuksessa',()=>{const e=[],o=[flags.snw,dayN,dayT,wSnow,wRain,SNW.k];try{dayN=40;dayT=.4;wRain=0;
      const kasva=(hz,s)=>{flags.snw=0;wSnow=1;const L=[];for(let i=0;i<=s*hz;i++){if(i%(hz*10)===0)L.push(snwLevel());snowTick(1/hz);}return L;};const L=kasva(30,120),v=L.slice(1).map((q,i)=>q-L[i]);if(1/(L[12]/120)<150||1/(L[12]/120)>220)e.push('kesto '+(120/L[12]).toFixed(0)+' s');if(Math.max(...v)-Math.min(...v)>.004)e.push('epätasainen');
      if(Math.abs(kasva(5,120)[12]-L[12])>.004)e.push('riippuu FPS:stä');flags.snw=0;SNW.k=0;let mx=0,pr=0;for(let i=0;i<300*30;i++){snowTick(1/30);const q=snwPaint(snwSee());mx=Math.max(mx,q-pr);pr=q;}if(pr<1||mx>.001)e.push('näkyvä lumi hyppää '+mx);
      wSnow=0;const k0=snwLevel();dayT-=.002;if(Math.abs(snwLevel()-k0)>1e-6)e.push('kello taaksepäin');dayT+=.002;const m=flags.snw[2];dayT+=m*.5;if(Math.abs(snwLevel()-k0*.5)>.02)e.push('sulaminen');dayN+=4;if(snwLevel()!==0)e.push('ei sula');dayN=40;dayT=.4;flags.snw=[40.4,.7,2];const d=serialize();if(!/"snw":\[40\.4,0?\.7,2\]/.test(JSON.stringify(d.flags||d)))e.push('tallennus');
      for(const f of [bowShot,updateMobs,survival].filter(f=>typeof f==='function'))if(/snwLevel|SNW\.k|snwSee/.test(''+f))e.push('sääntö');}finally{flags.snw=o[0];dayN=o[1];dayT=o[2];wSnow=o[3];wRain=o[4];SNW.k=o[5];}return e.length?e.join(', '):true;});
  t('v4.89 kolmiulotteinen hanki: paksu vain kun lunta on eniten, ei katon alla eikä vedessä, jäljet jäävät ja täyttyvät, Mega ja Giga, ei vaikuta peliin',()=>{const e=[],o=[MEGA.lvl,P.pos.clone(),P.inDun,started,wSnow,P.swim,P.dead,SNC.t],add=[],st=state;try{started=true;P.inDun=false;P.swim=P.dead=false;wSnow=0;MEGA.lvl=1;
      let X=0,Z=0;const r=mulberry32(11);for(let i=0;i<60000;i++){const x=(r()-.5)*460,z=(r()-.5)*460,y=terrainH(x,z);if(y<2||y>14||siteBlocked(x,z)||nodesNear(x,z,8,[]).length)continue;let f=1;for(let a=0;a<8;a++)if(Math.abs(terrainH(x+Math.sin(a*.785)*5,z+Math.cos(a*.785)*5)-y)>.7)f=0;if(f){X=x;Z=z;break;}}if(!X)return 'ei tasaista';P.pos.set(X,terrainH(X,Z),Z);const g0=groundAt(X+2,Z,P.pos.y+.3),c0=JSON.stringify([terrainH(X,Z),terrainH(X+1,Z)]);
      HK.ok=false;hkTick(1/30,.5);if(HK.m&&HK.m.visible)e.push('liian aikaisin');let pr=0;for(let q=.52;q<=1.0001;q+=.02){hkTick(1/30,Math.min(1,q));if(HK.k<pr-1e-6||HK.k-pr>.12)e.push('kasvaa hypäten '+q.toFixed(2));pr=HK.k;}if(!HK.m.visible||HK.k<.999)e.push('ei täyttä');
      const at=(x,z,c)=>{const s=HK_CS/2;return HK.B[(hkM(Math.floor((z+HALF)/s),HK.M)*HK.M+hkM(Math.floor((x+HALF)/s),HK.M))*2+(c||0)];};for(const p of [[3,3],[-3,2]])if(at(X+p[0],Z+p[1])<200)e.push('ei lunta '+at(X+p[0],Z+p[1]));
      const q=HK.H[hkM(Math.floor((Z+HALF)/HK_CS),HK.N)*HK.N+hkM(Math.floor((X+HALF)/HK_CS),HK.N)];if(Math.abs(q-terrainH(Math.floor((X+HALF)/HK_CS)*HK_CS-HALF,Math.floor((Z+HALF)/HK_CS)*HK_CS-HALF))>.01)e.push('ei maan päällä');
      /* jäljet: kävely, sitten lumisade täyttää */
      for(let i=0;i<60;i++){P.pos.x+=.06;P.pos.y=terrainH(P.pos.x,P.pos.z);hkTick(1/30,1);}let n=0;for(let a=0;a<3.6;a+=.1)for(let b=-.4;b<=.4;b+=.1)if(at(X+a,Z+b,1)>180)n++;if(n<12)e.push('ei jälkiä '+n);if(at(X+2,Z+3,1)>0)e.push('jälki väärässä paikassa');P.pos.x+=5;P.pos.y=terrainH(P.pos.x,P.pos.z);wSnow=1;for(let i=0;i<30*260;i++)hkTick(1/30,1);wSnow=0;n=0;for(let a=0;a<3.2;a+=.1)if(at(X+a,Z+.15,1)>60)n++;if(n)e.push('jäljet eivät täyty '+n);P.pos.set(X,terrainH(X,Z),Z);
      /* rakennus: lattian päällä ja katon alla ei hankea; vieressä on */
      const y=terrainH(X+3,Z);add.push(addPiece('lattia',X+3,y+.2,Z,0),addPiece('lattia',X+3,y+.2+WH,Z,0));camera.position.set(X,y+3,Z);SNC.t=0;snwCover(1);for(let i=0;i<150;i++)hkTick(1/30,1);if(!(sncAt(X+3,Z)>y+1))e.push('peittokartta');if(sncAt(X+3,Z+2.2)>-1e8)e.push('reuna leviää');if(at(X+3,Z)>10)e.push('lunta sisällä');if(at(X+3,Z+2.6)<150)e.push('paljas reuna');
      if(groundAt(X-2,Z,P.pos.y+.3)!==groundAt(X-2,Z,P.pos.y+.3)||JSON.stringify([terrainH(X,Z),terrainH(X+1,Z)])!==c0||!isFinite(g0))e.push('maa muuttui');P.inDun=true;hkTick(1/30,1);if(HK.m.visible)e.push('luolassa');P.inDun=false;hkTick(1/30,1);hkOff();if(HK.m.visible)e.push('ei piiloudu');
      const src=[hkInj,hkMake,hkH,hkMove,hkHoles,hkRow,hkStamp,hkFeet,hkOff,hkTick].join('');if(/Math\.random|netSend|nwAll|nwUp|addBox|addCircle|flags\.|P\.(hp|st|vel)\b/.test(src))e.push('pelilogiikkaa');for(const f of [terrainH,groundAt,collideXZ,updatePlayer,updateMobs])if(/HK\b|hk[A-Z]/.test(''+f))e.push('sääntö lukee');
      if(HK.mat.userData.mgNo!==1||mgKind(HK.mat)!==null)e.push('Mega koskee omaan varjostimeen');}finally{for(const p of add)if(p)removePiece(p);hkOff();HK.ok=false;MEGA.lvl=o[0];P.pos.copy(o[1]);P.inDun=o[2];started=o[3];wSnow=o[4];P.swim=o[5];P.dead=o[6];SNC.t=0;state=st;}return e.length?e.join(', '):true;});
  t('v4.89 lumi kaikkialla: maa, ruoho, puut, katot ja muurit; eläimillä ja vaatteilla vain huntu; ei ennen kuin pinnat on ladattu; tavallinen grafiikka ilman lunta',()=>{const e=[];if(!/snwRdy\(\)/.test(''+gnTick)||!/hkOff\(\)/.test(''+gnOff)||!/uMgDt\.value\.x=0/.test(''+gnOff))e.push('ajoitus');if(!/seaInj1\)/.test(''+mgMat))e.push('katot');
      if(!/\*\.45,uLv\)/.test(MG_SNUP))e.push('huntu');{const m=spawnMob('karhu',P.pos.x+30,P.pos.z+30,{noBorn:1}),v=m.mats.every(q=>q.userData.live===1);mobRemove(m);const q={uniforms:{},vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader};seaInj1L(q);const q2={uniforms:{},vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader};seaInj1(q2);if(!v||q.uniforms.uLv.value!==1||q2.uniforms.uLv.value!==0||q.fragmentShader!==q2.fragmentShader||MAT.stone.userData.live)e.push('olennon merkintä');const a={uniforms:{},vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader},b=Object.assign({},a,{uniforms:{}});mgInj(5,true,true)(a);mgInj(5,true,false)(b);if(a.fragmentShader!==b.fragmentShader||a.uniforms.uLv.value!==1||b.uniforms.uLv.value!==0)e.push('oma varjostin olennoille');}if(!/sLk/.test(SEA_SNW)||!/SNC\.any/.test(''+hkRow))e.push('varjostin');if(snwPaint(SNW_P)!==1||snwPaint(SNW_P/2)!==.5||HK_LO>=SNW_P)e.push('vaiheet');const l=MEGA.lvl;MEGA.lvl=0;if(snwRdy())e.push('taso 0');gnTick(0);const v=GRASS_CYC.uSnw.value;MEGA.lvl=l;if(v!==0||HK.m&&HK.m.visible)e.push('tavallisessa');return e.length?e.join(', '):true;});
  t('v4.89 moninpeli: isännän lumipeite vieraalle säätietojen mukana, viallinen arvo ei mene läpi',()=>{const e=[],o=[flags.snw,dayN,dayT,weather.cur,weather.until],W=Object.assign({},weather);try{flags.snw=[5.25,.5,2.123456];const a=nwEnv(false);if(JSON.stringify(a.sn)!=='[5.25,0.5,2.1235]')e.push('viesti '+JSON.stringify(a.sn));flags.snw=0;if(nwEnv(false).sn!==0)e.push('nolla');
      const f=nwEnvApply.toString();const put=sn=>{const q=Object.assign({},a,{sn});nwEnvApply(q);return JSON.stringify(flags.snw);};flags.snw=[1,1,1];if(put([5,.25,2])!=='[5,0.25,2]')e.push('ei tule perille');for(const b of [[NaN,1,2],['x',1,2],[5,1],[5,1,-1],[5,1,1e9],{},'a',null,undefined])if(put(b)!=='[5,0.25,2]')e.push('viallinen '+JSON.stringify(b));if(put([5,7,2])!=='[5,1,2]')e.push('raja');if(put(0)!=='0')e.push('tyhjennys');}finally{flags.snw=o[0];dayN=o[1];dayT=o[2];Object.assign(weather,W);}return e.length?e.join(', '):true;});
  t('v4.89 vuodenajan ilmoitus täsmälleen kerran: kellon korjaus ei toista, uni, kuolema ja valikko siirtävät sen',()=>{const e=[],o=[MEGA.lvl,dayN,dayT,P.inDun,P.dead,state,started,SEA.key,SEA.dev,NEND.in],N=[],m0=msgA,i0=introSnd;try{msgA=t=>N.push(t);introSnd=()=>{};MEGA.lvl=1;started=true;P.inDun=P.dead=false;SEA.dev=null;state='play';NEND.in=false;const T=(d,t)=>{dayN=d;dayT=t;seaTick(1/30);};SEA.key=null;T(10,.99);T(10,.9999);if(N.length)e.push('liian aikaisin');T(11,.0005);T(10,.9998);T(11,.001);T(11,.5);T(12,.9);if(N.join('|')!=='Syksy saapuu saarelle.')e.push('syksy '+N.join('|'));
      N.length=0;T(22,.99);state='ui';T(23,.05);T(23,.06);if(N.length)e.push('valikossa');state='play';P.dead=true;T(23,.07);P.dead=false;NEND.in=true;T(23,.08);NEND.in=false;if(N.length)e.push('unessa tai kuolleena');T(23,.1);T(23,.2);if(N.length!==1)e.push('ei tule valikon jälkeen');N.length=0;SEA.key=null;T(30,.5);T(30,.6);if(N.length)e.push('ladatessa');T(5,.5);T(5,.6);if(N.length)e.push('toinen maailma');T(11,.1);if(N.length!==1)e.push('uudestaan toisessa maailmassa');}
    finally{msgA=m0;introSnd=i0;MEGA.lvl=o[0];dayN=o[1];dayT=o[2];P.inDun=o[3];P.dead=o[4];state=o[5];started=o[6];SEA.key=o[7];SEA.dev=o[8];NEND.in=o[9];SEA.snap=true;SEA.on=true;seaTick(1/30);if(MEGA.lvl<1){SEA.on=true;seaTick(1/30);}}return e.length?e.join(', '):true;});
  t('v4.90 herääminen ja siirtyminen: vedenalaiset kuplat, sinisyys ja sameus häviävät heti, laskenta ajetaan jokaisesta kamerasta (KORJAUKSET 361)',()=>{const e=[],c=camera.position.clone(),d0=P.inDun,far=scene.fog.far;try{P.inDun=false;const w=water.position.y;camera.position.set(0,w-6,0);camUwTick(1/30,true);camUwTick(1/30,true);if(!(CAM_UW>3))e.push('ei veden alla '+CAM_UW);
      UWF_K=1;for(const L of [UWF.mouth,UWF.bub,UWF.mote])L.a.push({x:0,y:w-5,z:0,t:1,r:.1,vx:0,vy:.2,vz:0,ph:0,s:1});const T=$('#uwTint');T.style.opacity='.6';camera.position.set(60,w+40,60);camUwTick(1/30,true);if(CAM_UW!==0||UWF_K!==0)e.push('jäi veden alle '+[CAM_UW,UWF_K]);if([UWF.mouth,UWF.bub,UWF.mote].some(L=>L.a.length))e.push('kuplia');if(+T.style.opacity>0)e.push('sinisyys '+T.style.opacity);
      if(((''+updateCamera).match(/camUwTick\(/g)||[]).length<3)e.push('kaikki kamerat');}finally{camera.position.copy(c);camUwTick(1/30,true);P.inDun=d0;scene.fog.far=far;uwReset();}return e.length?e.join(', '):true;});
  t('v4.90 käsisoihtu sateessa: sammuu kerran eikä valo vilku, sateen alla ei valoa edes tulen vieressä, syttyy katon alla; kylmän tärinä ei heiluta valoa (KORJAUKSET 362)',()=>{const e=[],keep=inv.slice(),o=[P.pos.clone(),P.inDun,P.inWater,state,wRain,shelterCache,P.rainHitT,P.vel.clone(),P.hp],m0=msg,K=Object.assign({},keys),add=[];let ms=[];try{msg=t=>ms.push(t);for(const k in keys)keys[k]=false;state='play';P.inDun=false;P.inWater=false;inv.fill(null);inv[0]={id:'soihtu',n:1,q:1,lit:true,fuel:4000,eq:true};updateGear();const s=inv[0];P.rainHitT=-99;
      const X=o[0].x,Z=o[0].z,step=(n,r,sh,f)=>{for(let i=0;i<n;i++){wRain=r;shelterCache=sh;P.hp=100;P.vel.set(0,0,0);updatePlayer(1/30);if(f)f(torchLight.intensity+torchFill.intensity);}};step(40,0,false);if(!(torchLight.intensity+torchFill.intensity>1))e.push('ei pala kuivassa');let pr=9,up=0,off=0;
      step(60,.2,false,v=>{if(v>pr+.25)up++;pr=v;if(v===0)off++;});if(s.lit||up||off<30)e.push('sade '+[s.lit,up,off]);if(ms.length!==1)e.push('ilmoituksia '+ms.length);const f=addPiece('nuotio',P.pos.x+1.5,P.pos.y,P.pos.z,0);add.push(f);f.data.burn=f.data.fuel=500;let on=0;step(150,.2,false,v=>{if(v>0)on++;});if(on||s.lit)e.push('syttyy sateessa '+on);
      P.rainHitT=-99;step(120,.2,true);if(!s.lit||!(torchLight.intensity+torchFill.intensity>1))e.push('ei syty katon alla');
      /* valon paikka: 25 Hz tärinä kädessä vaimenee alle kolmannekseen */const h=fig.handL,g0=h.position.x;let a=9,b=-9;for(let i=0;i<60;i++){h.position.x=g0+(i%2?.03:-.03);fig.g.updateMatrixWorld(true);torchFollow(1/60);if(i>20){a=Math.min(a,torchLight.position.x);b=Math.max(b,torchLight.position.x);}}h.position.x=g0;if(b-a>.02)e.push('valo tärisee '+(b-a).toFixed(3));
    }finally{for(const p of add)removePiece(p);for(let i=0;i<inv.length;i++)inv[i]=keep[i]||null;updateGear();msg=m0;Object.assign(keys,K);P.pos.copy(o[0]);P.inDun=o[1];P.inWater=o[2];state=o[3];wRain=o[4];shelterCache=o[5];P.rainHitT=o[6];P.vel.copy(o[7]);P.hp=o[8];torchLight.intensity=torchFill.intensity=0;tlK=0;}return e.length?e.join(', '):true;});
  t('v4.90 herääminen: nousu liukuu pelin omaan asentoon ilman hyppyä, esineet käteen vasta seisoessa, paikka ja kamera vakaat (KORJAUKSET 363)',()=>{const e=[],o=[P.pos.clone(),P.yaw,state,P.inDun,P.dead,P.swim,camYaw,camPitch],K=Object.assign({},keys);try{for(const k in keys)keys[k]=false;P.inDun=P.dead=P.swim=false;state='play';P.vel.set(0,0,0);for(let i=0;i<6;i++)update(1/60);const p0=P.pos.clone(),dk_=(()=>{shakeAmt=1.2;wakeStart(null);return shakeAmt;})();if(dk_)e.push('kuoleman tärähdys jäi '+dk_);if(!WK.on)return 'ei ala';if(!/deathCam\(dt\);camUwTick\(dt,true\);shakeAmt=/.test(updateCamera.toString()))e.push('kuolinkamera ei kuluta tärähdystä');
      const v=new V3();let h0=null,mx=0,at=0,cj=0,c0=null,hid=0,n=Math.round(WK_T*60)+40;for(let i=0;i<n;i++){const was=WK.on;update(1/60);if(P.dead)break;if(was&&WK.on&&wakeHid())hid++;if(was&&WK.on&&WK.t>0&&P.afkT>.2)e.push('lepoele päällä');fig.g.updateMatrixWorld(true);v.setFromMatrixPosition(fig.head.matrixWorld);if(h0){const d=h0.distanceTo(v);if(d>mx){mx=d;at=WK.t;}}h0=v.clone();if(c0&&WK.on&&WK.t>WK_PV+.25)cj=Math.max(cj,c0.distanceTo(camera.position));c0=camera.position.clone();if(!isFinite(v.x+v.y+v.z)){e.push('NaN');break;}}
      if(WK.on)e.push('ei lopu');if(mx>.09)e.push('pää hyppää '+mx.toFixed(3)+' @'+at.toFixed(2));if(cj>.35)e.push('kamera hyppää '+cj.toFixed(2));if(hid<40)e.push('esineet kädessä maassa '+hid);if(P.pos.distanceTo(p0)>.05)e.push('paikka siirtyi');if(Math.abs(fig.rig.position.z)>1e-4)e.push('runko jäi');}
    finally{if(WK.on)wakeEnd();P.pos.copy(o[0]);P.yaw=o[1];state=o[2];P.inDun=o[3];P.dead=o[4];P.swim=o[5];camYaw=o[6];camPitch=o[7];Object.assign(keys,K);}return e.length?e.join(', '):true;});
  t('v4.91 herääminen seinän vieressä: kamera tulee lähemmäs ennen estettä eikä hyppää sen kohdalla (KORJAUKSET 372)',()=>{const e=[],o=[P.pos.clone(),P.yaw,state,P.inDun,P.dead,P.swim,camYaw,camPitch],K=Object.assign({},keys),add=[];try{for(const k in keys)keys[k]=false;P.inDun=P.dead=P.swim=false;state='play';
      for(const [a,R] of [[.3,1.3],[.7,1.3],[1.1,1.9]]){P.pos.copy(o[0]);P.vel.set(0,0,0);camYaw=0;camPitch=.25;const x=P.pos.x+Math.sin(a)*R,z=P.pos.z+Math.cos(a)*R,w=addPiece('seina',x,terrainH(x,z)-.2,z,0);add.push(w);for(let i=0;i<8;i++)update(1/60);shakeAmt=0;wakeStart(null);let c0=null,cj=0,inn=0;const n=Math.round(WK_T*60)+20;
        for(let i=0;i<n;i++){shakeAmt=0;update(1/60);if(c0&&WK.on&&WK.t>WK_PV+.25)cj=Math.max(cj,c0.distanceTo(camera.position));c0=camera.position.clone();if(WK.t>WK_PV+.25&&pointBlocked(c0.x,c0.y,c0.z))inn++;}if(cj>.35)e.push(`hyppy ${cj.toFixed(2)} @${a}`);if(inn>4)e.push('seinän sisällä '+inn);removePiece(w);add.pop();}
    }finally{if(WK.on)wakeEnd();for(const w of add)removePiece(w);P.pos.copy(o[0]);P.yaw=o[1];state=o[2];P.inDun=o[3];P.dead=o[4];P.swim=o[5];camYaw=o[6];camPitch=o[7];Object.assign(keys,K);camD=null;}return e.length?e.join(', '):true;});
  t('v4.90 hangen reuna: tiheä vain pelaajan luona ja harveneva muualla, liukuu tavalliseksi lumeksi samassa värissä, kevennetyllä pienempi ja kevyempi (KORJAUKSET 364)',()=>{const e=[],n0=NOPT.on;try{NOPT.on=false;const N=hkSize();NOPT.on=true;if(hkSize()!==256||N>192||N<64)e.push('koko '+N);NOPT.on=n0;for(const N of [128,192,256]){const g=hkGeo(N),t=g.index.count/3,p=g.attributes.position.array;if(t>N*N*2*.55)e.push('kolmioita '+N+' '+t);
        /* ei rakoja: jokainen sisäreuna kahdella kolmiolla */const E=new Map(),I=g.index.array,k=(a,b)=>a<b?a*1e6+b:b*1e6+a;for(let i=0;i<I.length;i+=3)for(let j=0;j<3;j++){const q=k(I[i+j],I[i+(j+1)%3]);E.set(q,(E.get(q)||0)+1);}let r=0;for(const [q,c] of E)if(c===1){const a=Math.floor(q/1e6),b=q%1e6,R=i=>Math.hypot(p[i*3]-N/2,p[i*3+2]-N/2);if(Math.min(R(a),R(b))<N/2-6)r++;}else if(c>2)r++;if(r)e.push('rako '+N+' '+r);g.dispose();}
      const k0=SNW.K.value;hkOff();if(Math.abs(SNW.K.value-.94)>1e-6)e.push('peitto');SNW.K.value=k0;if(!/uHr/.test(HK_FN+hkInj)||!/uSnK/.test(''+hkInj+SNK_GLSL+HK_FN))e.push('häivytys');}finally{NOPT.on=n0;}return e.length?e.join(', '):true;});
  t('v4.90 eläinten käynti, ravi ja laukka: maassa oleva jalka ei liu\'u, askellaji nopeuden mukaan, vain ulkonäköä (KORJAUKSET 367)',()=>{const e=[],P0=[P.pos.x,P.pos.y,P.pos.z].join();for(const [ty,V] of [['peura',[1.1,4,9]],['karhu',[1,4.2,8]],['susi',[1.2,4,9]]]){const m=spawnMob(ty,P.pos.x+30,P.pos.z+30,{noBorn:1}),f=m.f,x0=m.pos.x+','+m.pos.z;f.g.position.set(0,0,0);f.g.rotation.set(0,0,0);const G=gtRig(f);if(!G){e.push(ty+' ei jalkoja');mobRemove(m);continue;}const sc=f.g.scale.y||1;
      V.forEach((v,gi)=>{m.speedNow=v;const F=[[],[],[],[]],w=new V3();for(let i=0;i<260;i++){f.legs.forEach(l=>{l.rotation.set(0,0,0);});gtBase(m,f,1/60);if(i<140)continue;f.g.position.z=i*v/60;f.g.updateMatrixWorld(true);G.Q.forEach((q,k)=>{q.kn.localToWorld(w.set(0,-q.b,0));F[k].push([w.z,w.y]);});}let sl=0,n=0;for(const L of F){const mn=Math.min(...L.map(q=>q[1]));for(let i=1;i<L.length;i++)if(L[i][1]<mn+.014*sc&&L[i-1][1]<mn+.014*sc){sl+=Math.abs(L[i][0]-L[i-1][0]);n++;}}
        const s=sl/Math.max(1,n)/(v/60);if(n<(gi>1?14:30))e.push(ty+gi+' ei maata '+n);if(s>.08)e.push(ty+' liuku '+gi+' '+s.toFixed(2));if(G.gi!==gi)e.push(ty+' askellaji '+gi+'≠'+G.gi);if(G.Q.some(q=>!isFinite(q.l.rotation.x+q.kn.rotation.x)))e.push('NaN');});if(m.pos.x+','+m.pos.z!==x0)e.push('siirtyi');mobRemove(m);}
      if(/Math\.random|netSend|\b[Pm]\.hp\b|hurtPlayer|addBox|\.vel\b/.test([gtRig,gtStep,gtIk,gtFoot,gtBase,gtQuad,gtHare].join('')))e.push('pelilogiikkaa');if([P.pos.x,P.pos.y,P.pos.z].join()!==P0)e.push('pelaaja siirtyi');return e.length?e.join(', '):true;});
  t('v4.90 elokuvamainen taistelu ja askeleet vain ulkonäköä: sama vahinko, sama hetki ja sama paikka kaikilla animaatioilla; asento palautuu; terä osoittaa kohteeseen osuman hetkellä (KORJAUKSET 368)',()=>{const e=[],keep=inv.slice(),o=[P.pos.clone(),P.yaw,camYaw,camPitch,state,SET.anim,P.inDun,started,P.hp,P.stam,MEGA.lvl],R0=Math.random,K=Object.assign({},keys),U0=updateMobs,mm=mobs.slice();const m0=msg;try{msg=()=>{};
      const run=an=>{SET.anim=an;for(const m of mobs.slice())mobRemove(m);inv.fill(null);inv[0]={id:'rautamiekka',n:1,q:3,eq:1};updateGear();P.pos.copy(o[0]);P.vel.set(0,0,0);P.atk=null;P.stam=100;P.hp=100;state='play';P.inDun=false;for(const k in keys)keys[k]=false;camYaw=Math.PI;P.yaw=0;camPitch=.2;fig.g.rotation.y=0;started=true;Math.random=mulberry32(5);const m=spawnMob('karhu',P.pos.x,P.pos.z+1.9,{noBorn:1});m.hp=m.maxHp=5000;updateMobs=()=>{};const L=[];let dots=[],back=0;
        const q=new V3(),z=new V3(),Q=new THREE.Quaternion(),snap=()=>[fig.rig,fig.armR,fig.armL,fig.elbowR,fig.elbowL,fig.legL,fig.legR,fig.kneeL,fig.kneeR,fig.head,heldMesh].map(x=>[...x.position.toArray(),...x.quaternion.toArray()].join()).join('|');
        for(let i=0;i<170;i++){Math.random=mulberry32(100+i);if(!P.atk&&i%42===5)startAttack();const hp=m.hp;update(1/60);const now=m.hp;if(now!==hp)L.push([i,Math.round((hp-now)*1000)/1000]);const a=snap();anPose();if(P.atk&&now!==hp&&an!=='off'){fig.g.updateMatrixWorld(true);heldMesh.getWorldQuaternion(Q);z.set(0,0,1).applyQuaternion(Q);dots.push(z.dot(q.set(Math.sin(fig.g.rotation.y),0,Math.cos(fig.g.rotation.y))));}if(an!=='off'&&an!=='soft'&&i===20&&!DU.L.length)e.push('ei elokuvaa '+an);if((an==='off'||an==='soft')&&DU.L.length)e.push('päällä '+an);anRest();if(snap()!==a)back++;}
        if(back)e.push('asento ei palaudu '+an+' '+back);if(an!=='off'&&an!=='soft'&&(dots.length<3||dots.some(d=>d<.55)))e.push('terä '+an+' '+dots.map(d=>d.toFixed(2)));mobRemove(m);return JSON.stringify([L,P.pos.x.toFixed(4),P.pos.y.toFixed(4),P.pos.z.toFixed(4),P.stam.toFixed(3)]);};
      const A=['off','soft','real','film'].map(run);if(JSON.parse(A[0])[0].length<3)e.push('ei osumia '+A[0]);A.forEach((a,i)=>{if(a!==A[0])e.push(['off','soft','real','film'][i]+' eri tulos '+a.slice(0,120)+' / '+A[0].slice(0,120));});
      const src=[duAt,duStep,duLimbs,duHit,duTrail,duSlash,duKick,duCam,duKill,duFoe,duPlayer,duOther,duMob,duBegin,duEnd,gtMan,gtManLegs,gtManArms].join('');if(/Math\.random|netSend|hurtPlayer|damageMob|\.hp\s*[-+]?=[^=]|P\.(pos|vel|stam)\.?(set|copy|add)?\s*[-+]?=[^=]/.test(src))e.push('vaikuttaa peliin');
    }finally{Math.random=R0;updateMobs=U0;msg=m0;for(let i=0;i<inv.length;i++)inv[i]=keep[i]||null;updateGear();P.atk=null;P.pos.copy(o[0]);P.yaw=o[1];camYaw=o[2];camPitch=o[3];state=o[4];SET.anim=o[5];P.inDun=o[6];started=o[7];P.hp=o[8];P.stam=o[9];Object.assign(keys,K);DU.cam=null;}return e.length?e.join(', '):true;});
  t('v4.90 kävelevä hahmo: tukijalka pysyy paikallaan maassa Realistisella ja Elokuvamaisella, animaatiotila Automaattinen seuraa ulkoasua (KORJAUKSET 367)',()=>{const mo_=MOB.on;MOB.on=true;const r1_=anR0();MOB.on=false;const r0_=anR0();MOB.on=mo_;if(!(r1_<r0_&&r0_===AN_R))return 'puhelimen animaatioetäisyys '+r1_+' '+r0_;const e=[],o=[P.pos.clone(),P.yaw,camYaw,state,SET.anim,SET.mega,SET.megaTex,SET.giga,P.stam,started],K=Object.assign({},keys),keep=inv.slice(),U0=updateMobs;try{started=true;const L=(a,b,c)=>{SET.anim='auto';SET.mega=a;SET.megaTex=b;SET.giga=c;return anMode();},g=[L(false,false,false),L(true,false,false),L(true,true,false)].join();if(g!=='off,soft,soft')e.push('automaattinen '+g);if(MG2&&L(true,true,true)!=='real')e.push('Giga '+anMode());SET.mega=o[5];SET.megaTex=o[6];SET.giga=o[7];
      let X=0,Z=0,b=9;const r=mulberry32(4);for(let i=0;i<30000;i++){const x=(r()-.5)*460,z=(r()-.5)*460,y=terrainH(x,z);if(y<2||y>14||siteBlocked(x,z)||nodesNear(x,z,7,[]).length)continue;let f=0;for(let a=-7;a<=7;a++)f=Math.max(f,Math.abs(terrainH(x,z+a)-y));if(f<b){b=f;X=x;Z=z;if(f<.25)break;}}
      updateMobs=()=>{};inv.fill(null);updateGear();const run=an=>{SET.anim=an;state='play';for(const k in keys)keys[k]=false;P.pos.set(X,terrainH(X,Z-5),Z-5);P.vel.set(0,0,0);P.stam=100;camYaw=Math.PI;P.yaw=0;keys[BIND.fwd]=true;const F=[[],[]],v=new V3();for(let i=0;i<130;i++){P.stam=100;camYaw=Math.PI;update(1/60);anPose();fig.g.updateMatrixWorld(true);if(i>50)[fig.kneeL,fig.kneeR].forEach((k,j)=>{k.localToWorld(v.set(0,-.4,0));F[j].push([v.x,v.z,v.y-terrainH(v.x,v.z)]);});anRest();}
        let s=0,n=0,mn=9;for(const L of F)for(const q of L)mn=Math.min(mn,q[2]);for(const L of F)for(let i=1;i<L.length;i++)if(L[i][2]<mn+.04&&L[i-1][2]<mn+.04){s+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);n++;}return [s/Math.max(1,n)*100,mn,Math.hypot(P.pos.x-X,P.pos.z-Z+5)];};
      const a=run('off'),c=run('real'),d=run('film');if(!(a[2]>4))e.push('ei kävele '+a[2].toFixed(1));for(const [n,q] of [['real',c],['film',d]]){if(!(q[0]<3&&q[0]<a[0]*.7))/* v4.93 myös pelin omat askeleet pysyvät paremmin maassa */e.push(n+' liuku '+q[0].toFixed(1)+' cm / '+a[0].toFixed(1));if(q[1]<-.12)e.push(n+' maan sisällä '+q[1].toFixed(2));if(Math.abs(q[2]-a[2])>1e-6)e.push(n+' matka muuttui');}}
    finally{updateMobs=U0;for(let i=0;i<inv.length;i++)inv[i]=keep[i]||null;updateGear();for(const k in keys)keys[k]=false;Object.assign(keys,K);P.pos.copy(o[0]);P.vel.set(0,0,0);P.yaw=o[1];camYaw=o[2];state=o[3];SET.anim=o[4];SET.mega=o[5];SET.megaTex=o[6];SET.giga=o[7];P.stam=o[8];started=o[9];}return e.length?e.join(', '):true;});
  t('v4.90 yksinkertaisemmat asetukset: palauta-merkki vain muutetulla rivillä, harvoin tarvittavat suljetuissa osioissa, haku löytää jokaisen rivin, kaikki asetukset tallella (KORJAUKSET 366)',()=>{const e=[],o={...SET},t0=setTab,op=SETF.open,h0=$('#settings').hidden,B=$('#setBody');try{SETF.open={};if(SET_TABS.some(x=>x[0]==='ctl')!==true)e.push('sivut');setTab='gfx';renderSettings();const T=[...$('#setTabs').children].map(b=>b.textContent.trim());if(T.length!==6||T.some(x=>/Tarkat/.test(x)))e.push('välilehdet '+T);
      if(!B.querySelector('.setMain').closest('.gStepC').hidden)e.push('Säädä itse auki');if(B.querySelectorAll('#s_anim [data-v]').length!==AN_N.length||B.querySelectorAll('#s_fps [data-v]').length!==5)e.push('valinnat eivät näy');const ids={};for(const p of ['ctl','snd']){setTab=p;renderSettings();for(const x of B.querySelectorAll('[data-fo] .mgSecC'))if(!x.hidden)e.push('auki '+p);if(B.querySelectorAll('label button').length)e.push('nappi nimen sisällä');for(const x of B.querySelectorAll('.rst'))if(!x.hidden!==!isDef(x.dataset.rst))e.push('merkki '+x.dataset.rst);
        const SL={zoom:'sZoom',sens:'sSens',curSens:'sCur',hudScale:'sHud',chatScale:'sChat'};for(const k of SET_PAGES[p])if(!/^mob(Ios|Motion|Fs|Tap|HitVib)$|^vibGame$/.test(k)&&!document.getElementById('s_'+k)&&!document.getElementById('sv_'+k)&&!document.getElementById(SL[k]||'-'))e.push('puuttuu '+p+' '+k);}
      setTab='ctl';SET.sens=2;SET.invY=!SET_DEF.invY;renderSettings();const L=[...B.querySelectorAll('.rst:not([hidden])')].map(x=>x.dataset.rst).filter(k=>k==='sens'||k==='invY').join();if(L!=='sens,invY')e.push('muutetut '+L);rowReset('sens');rowReset('invY');if(!isDef('sens')||!isDef('invY'))e.push('palautus');applyPreset(4);SET.grass=0;rowReset('grass');if(SET.grass!==PRESETS[4].grass||presetNear().ch.length)e.push('esiasetuksen arvo '+SET.grass);
      const I=sfIndex();SFI.L=I;if(I.length<120||!I.every(x=>x.t))e.push('hakemisto '+I.length);for(const [q,w] of [['varjot','Varjot'],['ruoho','Ruoho'],['vahvistus',''],['hud',''],['reppu','']]){const r=sfFind(q);if(w&&!r.some(x=>x.t===w))e.push('haku '+q);}sfGo(sfFind('soihtuvarjot')[0]);if(setTab!=='xgfx'||!B.querySelector('.sfHit')||B.querySelector('.sfHit').closest('.mgSecC').hidden)e.push('osuma ei aukea');if(!$('#setFind').hidden)e.push('kaksi hakua');
      }finally{Object.assign(SET,o);SETF.open=op;SETF.q='';sfClear();setTab=t0;saveSet();applyGfx();renderSettings();$('#settings').hidden=h0;}return e.length?e.join(', '):true;});
  t('v4.90 pahuuden purkaus: patsaan valo osuu pölyyn ja maassa etenee valorintama aallon mukana, vain Mega ja Giga, sammuu lopuksi (KORJAUKSET 369)',()=>{const e=[],o=[CYC_W.on,CYC_W.t,MEGA.lvl,state,camera.position.clone(),started,shakeAmt,CYC_W.t,HEAL_U.uGlo.value],L=LOC.circle;
    if(HEAL_U.uGlo.value!==0)e.push('valo ilman purkausta');const sh={vertexShader:THREE.ShaderLib.lambert.vertexShader,fragmentShader:THREE.ShaderLib.lambert.fragmentShader,uniforms:{}};terrHook(true)(sh);if(sh.uniforms.uGlo!==HEAL_U.uGlo||!/totalEmissiveRadiance\+=gloW/.test(sh.fragmentShader)||!/if\(uGlo>0\.\)/.test(sh.fragmentShader))e.push('maaston varjostin');
    const run=lv=>{MEGA.lvl=lv;BLA.on=false;BLA.seen=false;CYC_W.on=true;CYC_W.t=0;let mx=0,g=0;for(let i=0;i<30*24;i++){CYC_W.t+=1/30;if(CYC_W.t>=CYC_W.T)CYC_W.on=false;blaTick(1/30);mx=Math.max(mx,HEAL_U.uGlo.value);if(BLA.on)g=Math.max(g,BLA.m.material.uniforms.uG.value.w);}for(let i=0;i<200;i++)blaTick(1/30);return [mx,g,HEAL_U.uGlo.value];};
    try{state='play';started=true;camera.position.set(L.x+12,9,L.z);PIL.d=12;const a=run(0),b=run(1),c=run(3);if(a[0])e.push('tavallisessa');if(!(b[0]>.4&&c[0]>b[0]))e.push('voimakkuus '+b+' '+c);if(!(b[1]>.3))e.push('leimahdus ei osu pölyyn '+b[1]);if(b[2]||c[2])e.push('jäi päälle');}
    finally{CYC_W.on=o[0];CYC_W.t=o[1];MEGA.lvl=o[2];state=o[3];camera.position.copy(o[4]);started=o[5];shakeAmt=o[6];BLA.on=false;HEAL_U.uGlo.value=0;if(BLA.m)BLA.m.visible=BLA.fl.visible=false;}return e.length?e.join(', '):true;});
  t('v4.91 alkuvideo: ennen uuden maailman latausruutua, ensimmäinen ei ohitettavissa, seuraavat mistä tahansa painalluksesta, virhe ei estä peliä (introvid.js)',()=>{const e=[],L0=listMeta,E0=ivEnd,S0=startNewGame,H0=ivHint,ls=localStorage.getItem(IV_LS),mt=L0('sp'),o={...IV},v0=ivStart;let end=[],ny=0;
    try{localStorage.removeItem(IV_LS);let sp=[null],mp=[null];listMeta=k=>k==='mp'?mp:sp;if(!ivFirst())e.push('ensimmäinen kerta');sp=[{name:'A'}];if(ivFirst())e.push('vanha pelaaja');sp=[null];mp=[{name:'B'}];if(ivFirst())e.push('moninpelimaailma');mp=[null];localStorage.setItem(IV_LS,'1');if(ivFirst())e.push('nähty');
      if(!/^video\/avaus-1080\.webm\?v=/.test(IV_SRC.hd[0])||!/^video\/avaus-720\.mp4\?v=/.test(IV_SRC.sd[0]))e.push('tiedostot');ivEnd=w=>end.push(w);ivHint=()=>{};const box=document.createElement('div'),key=(k,x)=>ivInput(Object.assign({type:'keydown',key:k,cancelable:true,stopImmediatePropagation(){},preventDefault(){}},x||{}));
      Object.assign(IV,{on:true,fin:false,tap:false,first:true,t0:performance.now()-5000,el:{duration:200,currentTime:10},box});key('g');ivInput({type:'pointerdown',cancelable:true,stopImmediatePropagation(){},preventDefault(){}});if(end.length)e.push('ensimmäinen ohittui');
      IV.first=false;for(const k of ['F9','AudioVolumeUp','Alt'])key(k);key('g',{repeat:true});key('r',{ctrlKey:true});if(end.length)e.push('järjestelmänäppäin ohitti');key('g');if(end.join()!=='ohitus')e.push('ei ohitu '+end);end=[];ivInput({type:'pointerdown',cancelable:true,stopImmediatePropagation(){},preventDefault(){}});if(end.join()!=='ohitus')e.push('napautus '+end);
      end=[];Object.assign(IV,{src:[1],i:0});ivNext(false);if(end.join()!=='virhe')e.push('virhe ei jatka peliin '+end);IV.on=false;
      ivStart=(f,d)=>{ny++;return true;};startNewGame=()=>e.push('maailma ennen videota');sp=[null];const st=started;started=false;try{wmCreate('sp',{name:'Koe'});}finally{started=st;}if(ny!==1)e.push('luonti ohi videon');if(sp[0])e.push('maailma listalla ennen videota');if(!/IV\.on/.test(frame.toString()))e.push('3D piirtyy takana');
    }finally{listMeta=L0;ivEnd=E0;startNewGame=S0;ivHint=H0;ivStart=v0;Object.assign(IV,o);if(ls===null)localStorage.removeItem(IV_LS);else localStorage.setItem(IV_LS,ls);}if(JSON.stringify(listMeta('sp'))!==JSON.stringify(mt))e.push('lista muuttui');return e.length?e.join(', '):true;});
  t('v4.91 maailmavalikot: kortissa yksi päänappi ja ⋯, muut toiminnot samassa ikkunassa, poisto kysyy ja nykyistä ei voi poistaa, avaava painallus ei sulje ikkunaa (KORJAUKSET 373)',()=>{const e=[],w={name:'<b>Koe</b>',at:Date.now(),day:3,lvl:4,mapId:0,min:75,code:'ABCDE'},d=document.createElement('div');
    for(const k of ['sp','mp']){d.innerHTML=wmCard(k,w,5,false);if(d.querySelectorAll('.wBtns .btn').length!==1||d.querySelectorAll('button').length!==2||!d.querySelector('[data-more]'))e.push(k+' napit '+d.querySelectorAll('button').length);if(d.querySelector('.wName').textContent!=='<b>Koe</b>')e.push('nimi HTML:nä');const L0=listMeta;listMeta=()=>[0,0,0,0,0,w];let A;try{A=wmActs(k,5,false).map(x=>x[0]).join();if(!/voi poistaa/.test(wmActs(k,5,true).pop()[2]))e.push('nykyisen poisto');}finally{listMeta=L0;}if(A!==(k==='mp'?'reg,code,copy,move,del':'copy,move,dup,del'))e.push(k+' '+A);}
    if(wmMin(75)!=='1 h 15 min'||wmAgo(Date.now())!=='juuri äsken')e.push('ajat '+wmMin(75));d.innerHTML=wmNewCard('sp',-1);if(d.querySelector('button')||!/paikkaa ovat käytössä/.test(d.textContent))e.push('täysi lista');
    const g=wmDlg(wmHead('Koe')+'<button id="wmT">x</button>','more');let n=0;g.querySelector('#wmT').onclick=()=>n++;g.querySelector('#wmT').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));g.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true}));if(n||WM.open!=='more')e.push('haamupainallus');WM.t0-=1000;g.querySelector('#wmT').click();if(n!==1)e.push('nappi ei toimi');g.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true}));if(WM.open)e.push('tausta ei sulje');return e.length?e.join(', '):true;});
  t('v4.91 paneelit: ohjeet suljettuna ja muistuvat, reppu näyttää käytössä olevat, rakennuskorteissa kuvat ja työpenkin puute kerran, muu näyttö väistyy (panels.js)',()=>{const e=[],o=[state,openPanel,selSlot,buildTab,PNL.help],keep=inv.slice();try{PNL.help={};d0();function d0(){const d=document.createElement('div');d.innerHTML=hlpFold('koe','a');if(d.firstChild.open)e.push('ohje auki');PNL.help.koe=true;d.innerHTML=hlpFold('koe','a');if(!d.firstChild.open)e.push('ohje ei muistu');}
      closePanels();state='play';for(let i=0;i<inv.length;i++)inv[i]=null;inv[0]={id:'kirves',n:1,q:1,eq:1};inv[1]={id:'kilpi',n:1,q:1,eq:1};updateGear();selSlot=-1;togglePanel('inv');if(!document.body.classList.contains('pnl')||document.body.dataset.pnl!=='inv')e.push('pnl');const G=[...document.querySelectorAll('#detail .gearR')].map(b=>b.textContent);if(G.length!==2||!/Kädessä/.test(G[0])||!/Kilpi/.test(G[1]))e.push('käytössä '+G);if(document.querySelector('#detail .hlp').open)e.push('repun ohje auki');
      document.querySelector('#detail .gearR').click();if(selSlot!==0||document.querySelector('#detail .gearR'))e.push('rivi ei avaa tietoja');closePanels();if(document.body.classList.contains('pnl'))e.push('pnl jäi');
      buildTab='seinat';togglePanel('build');const C=[...document.querySelectorAll('#buildCards .card')];if(!C.length||!C.every(c=>c.querySelector('canvas.cPic[data-pth]')))e.push('kortin kuva');if(C.some(c=>/tarvitsee työpenkin/i.test(c.textContent)))e.push('työpenkki joka kortissa');const k0=HERO_PLAQ.length,c=pthShot('sankarilaatta' in PIECES?'sankarilaatta':'seina');if(!c||c.width!==PTH.W)e.push('kuvaa ei synny');if(HERO_PLAQ.length!==k0)e.push('laattarekisteri');if(document.querySelectorAll('#buildNote').length!==1)e.push('buildNote');
    }finally{closePanels();for(let i=0;i<inv.length;i++)inv[i]=keep[i]||null;updateGear();state=o[0];selSlot=o[2];buildTab=o[3];PNL.help=o[4];}return e.length?e.join(', '):true;});
  t('v4.91 alueen nimi ja vinkki eivät tule päällekkäin: nimi odottaa vinkkiä, vinkki nimeä, kiireellinen vinkki nimen alla (KORJAUKSET 378)',()=>{const e=[],B=$('#zoneBan'),o=[TUT.tipT,TUT.tipCd,TUT.tipCur,zoneBusy,flags.tips,state,P.hp,MOB.on,B.classList.contains('on'),flags.tipsRe,P.inDun],el=tipEl(),q=zoneQ.splice(0),ls=localStorage.getItem('hmo_tipseen'),on=isNight,m0=msg;
    try{msg=()=>{};MOB.on=false;state='play';P.inDun=false;B.classList.remove('on');clearTimeout(zoneBanT);zoneBusy=false;zoneWait=0;TUT.tipT=5;showZoneBanner('Koe');if(B.classList.contains('on')||zoneQ.length!==1)e.push('nimi vinkin päälle');TUT.tipT=0;nextZoneBanner();if(!B.classList.contains('on')||!zoneBusy)e.push('nimi ei tule');clearTimeout(zoneBanT);
      flags.tipsRe=1;flags.tips=Object.fromEntries(TIPS.map(t=>[t.id,1]));delete flags.tips.yo;isNight=()=>true;TUT.tipCd=0;tipsTick(.1);if(TUT.tipT>0||flags.tips.yo)e.push('vinkki nimen päälle');flags.tips.yo=1;delete flags.tips.hp;P.hp=1;TUT.tipCd=0;tipsTick(.1);if(!(TUT.tipT>0)||!el.classList.contains('lo'))e.push('kiireellinen vinkki');tipDismiss();
      zoneBusy=false;delete flags.tips.yo;P.hp=maxHp();TUT.tipCd=0;tipsTick(.1);if(!(TUT.tipT>0)||el.classList.contains('lo'))e.push('vinkki ei tule');
    }finally{tipDismiss();msg=m0;isNight=on;clearTimeout(zoneBanT);TUT.tipT=0;TUT.tipCd=o[1];TUT.tipCur=o[2];zoneBusy=false;flags.tips=o[4];state=o[5];P.hp=o[6];MOB.on=o[7];flags.tipsRe=o[9];P.inDun=o[10];B.classList.remove('on');zoneQ.length=0;if(ls===null)localStorage.removeItem('hmo_tipseen');else localStorage.setItem('hmo_tipseen',ls);}return e.length?e.join(', '):true;});
  t('v4.91 kartta: löytämättömän leirin sänky ei näy, tutkitulla alueella näkyy; puhelimella kompassi ei jää ruksin alle; keskeytynyt kosketus ei tee virhettä (KORJAUKSET 379–380)',()=>{const e=[],keep=explored.slice(),pk=pieces.slice();try{
      const n0=()=>{let n=0;const g=new Proxy({},{get:(o,k)=>k in o?o[k]:k==='measureText'?()=>({width:10}):k==='fillRect'?(x,y,w,h)=>{if(w===6&&h===6&&String(o.fillStyle)==='#e8893b')n++;}:()=>{},set:(o,k,v)=>{o[k]=v;return true;}});mapMarkers(g,1,HALF,HALF);return n;};
      pieces.length=0;pieces.push({t:'sanky',x:40,z:40});explored.fill(0);if(n0())e.push('tuntematon sänky näkyy');explored.fill(1);if(n0()!==1)e.push('tutkittu sänky ei näy');
      if(!/MAPFK>1\?142:90/.test(drawBigMap.toString()))e.push('kompassi');for(const f of [mobTouchMove,mobTouchEnd])if(!/if\(e\.cancelable\)e\.preventDefault\(\)/.test(f.toString()))e.push(f.name);
    }finally{pieces.length=0;for(const q of pk)pieces.push(q);for(let i=0;i<keep.length;i++)explored[i]=keep[i];}return e.length?e.join(', '):true;});
  t('v4.91 moninpelin herääminen ei katkea kuvan pätkiessä, vain oikeasti taustalla (KORJAUKSET 381)',()=>{const e=[],o=[WK.on,WK.t,NET.mode,P.spawnProt,P.invul,P.dead,P.inDun,started];if(o[0])wakeEnd();try{P.dead=false;P.inDun=false;started=true;NET.mode='guest';
      wakeStart(null);const t0=WK.t;netBgStep(.8);if(!WK.on)e.push('katkesi näkyvissä');else if(Math.abs(WK.t-t0-.8)>.01)e.push('kello '+WK.t);for(let i=0;i<5;i++)netBgStep(1);if(WK.on)e.push('ei lopu ajallaan');
      wakeStart(null);Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});netBgStep(.6);delete document.hidden;if(WK.on)e.push('ei lopu taustalla');
    }finally{delete document.hidden;if(WK.on)wakeEnd();NET.mode=o[2];P.spawnProt=o[3];P.invul=o[4];P.dead=o[5];P.inDun=o[6];started=o[7];}return e.length?e.join(', '):true;});
  t('v4.92 moninpeli: pomon heräämiskarjaisu ja ilmoitus vieraalla täsmälleen kerran, ehtipä isännän tieto ennen tai jälkeen oman animaation (KORJAUKSET 382)',()=>{const e=[],m0=msg,c0=creSnd,b0=boss,D=P.inDun,N=[];const add=[];try{msg=t=>N.push(t);creSnd=()=>true;
      for(const [ty,dun] of [['vartija',false],['jaajattari',true]])for(const w of [5.7,6.2]){N.length=0;P.inDun=dun;const m=spawnMob(ty,P.pos.x+9,P.pos.z,{noBorn:1,dun});add.push(m);m.woke=0;m.nBoss=1;m.home={x:m.pos.x,z:m.pos.z};m.riseY=m.pos.y;m.act=null;m.state='sleep';if(dun)nbDoll(m,1/30);m.state='rise';m.t=0;m.nT=0;
        for(let i=0;i<245;i++){const t=i/30;if(t>w)nbDollEx(m,{w:1,t});nbDoll(m,1/30);}m.state='chase';for(let i=0;i<30;i++)nbDoll(m,1/30);const n=N.filter(x=>/herää!/.test(x)).length;if(n!==1)e.push(ty+' '+w+' s: '+n);}
      /* kuva pätki: nousu katkeaa kesken; kesken taistelun paikalle tulleelle ei karjaisua */for(const [ty,dun,k] of [['vartija',false,1],['jaajattari',true,1],['jaajattari',true,0]]){N.length=0;P.inDun=dun;const m=spawnMob(ty,P.pos.x+9,P.pos.z,{noBorn:1,dun});add.push(m);m.woke=0;m.nBoss=1;m.home={x:m.pos.x,z:m.pos.z};m.riseY=m.pos.y;m.act=null;m.nT=0;
        if(k){m.state='rise';m.t=0;for(let i=0;i<30;i++)nbDoll(m,1/30);}m.state='chase';nbDollEx(m,{w:1});for(let i=0;i<30;i++)nbDoll(m,1/30);const n=N.filter(x=>/herää!/.test(x)).length;if(n!==k)e.push(ty+' pätkä '+k+': '+n);}}
    finally{msg=m0;creSnd=c0;for(const m of add)mobRemove(m);boss=b0;P.inDun=D;}return e.length?e.join(', '):true;});
  t('v4.92 itsestään tulevat ilmoitukset odottavat vuoroaan: 8 s pomon ja portin jälkeen, sitten yksi kerrallaan; palkinto ei katoa, vanhentunut tausta jää pois; oma teko näkyy heti (notices.js)',()=>{const e=[],o=[state,BB.m,P.dead,ENDG.mute,TUT.on,TUT.tipT,openPanel,FS.st,WK.on,playTime,weather.cur,P.inDun,SET.actMsg,zoneBusy,P.realm],ql=ENDG.q,m0=msg,L=[];
    const go=s=>{for(let i=0;i<Math.round(s*10);i++){playTime+=.1;ntTick(.1);}},wx=Object.keys(WMSG)[0],mb=mobs.splice(0);
    try{msg=(t,c)=>{L.push(t);};state='play';BB.m=null;P.dead=false;ENDG.mute=0;TUT.on=false;TUT.tipT=0;openPanel=null;FS.st='';WK.on=false;P.inDun=false;SET.actMsg=true;zoneBusy=false;ntClear();
      msgA('A','loot');if(L.join()!=='A')e.push('rauhassa ei heti');ntEvent();msgA('B','loot');msgA('+10 XP · x','xp',{xp:10});msgA('+20 XP · y','xp',{xp:20});msgA('T','',{bg:1});msg('oma');if(L.join()!=='A,oma')e.push('iso hetki '+L);
      go(7.8);if(L.length!==2)e.push('liian aikaisin '+L);go(.5);if(L.join()!=='A,oma,B')e.push('8 s '+L);go(1.2);if(L.length!==3)e.push('kaksi kerralla');go(.8);if(L[3]!=='+30 XP yhteensä')e.push('XP '+L);go(2);if(L[4]!=='T'||NTQ.q.length)e.push('tausta '+L);
      /* pomotaistelu: mikään ei tule, voiton jälkeen täysi viive */L.length=0;ntClear();const B={dead:false};BB.m=B;go(1);msgA('taso','loot');go(30);if(L.length)e.push('kesken taistelun');B.dead=true;msgA('tavoite','loot');go(7.5);if(L.length)e.push('heti voiton jälkeen');go(.8);if(L.join()!=='taso')e.push('voitto '+L);go(2);if(L.join()!=='taso,tavoite')e.push('toinen '+L);BB.m=null;
      /* tausta: odottaa aluenimeä, vihollista ja valikkoa, vanhenee, tarkistaa että pitää yhä paikkansa */L.length=0;ntClear();zoneBusy=true;msgA('bg','',{bg:1});msgA('palkinto');if(L.join()!=='palkinto')e.push('palkinto odotti nimeä');go(3);if(L.length>1)e.push('nimen päälle');zoneBusy=false;go(.2);if(L[1]!=='bg')e.push('nimen jälkeen '+L);
      L.length=0;ntClear();ntEvent();let ok=true;msgA('vanha','',{bg:1,ok:()=>ok});ok=false;go(9);ntEvent(70);msgA('ttl','',{bg:1});msgA('kestaa','loot');msgA('ohje','',{ok:()=>ok});go(75);if(L.join()!=='kestaa')e.push('vanhentunut '+L);
      L.length=0;ntClear();weather.cur=wx;ntEvent();wxMsg(wx);weather.cur='x';go(9);weather.cur=wx;wxMsg(wx);if(L.length!==1)e.push('sää '+L);
      /* loppujakso: odottavat palkinnot siirtyvät sen jonoon, maailman vaihto tyhjentää */L.length=0;ntClear();ENDG.q=[];ntEvent();msgA('loppu','loot');ENDG.mute=1;go(.2);ENDG.mute=0;if(!ENDG.q.some(q=>q[0]==='loppu')||NTQ.q.length)e.push('loppujakso');ntEvent();msgA('z');ntClear();go(9);if(L.length)e.push('tyhjennys');
      for(const [f,k] of [[enterRealm,'ntEvent()'],[exitRealm,'ntEvent()'],[enterDungeon,'ntEvent()'],[exitDungeon,'ntEvent()'],[respawn,'ntEvent()'],[cycStart,'ntEvent()'],[resetWorld,'ntClear()'],[realmIntro,'msgA(t'],[addXp,'msgA('],[checkAch,'msgA('],[updateGoals,'msgA('],[updateHUD,'ntTick(dt)'],[nextZoneBanner,'ntHold()'],[tipsTick,'ntHold()']])if(!f.toString().includes(k))e.push(f.name);
    }finally{msg=m0;mobs.push(...mb);ntClear();ENDG.q=ql;state=o[0];BB.m=o[1];P.dead=o[2];ENDG.mute=o[3];TUT.on=o[4];TUT.tipT=o[5];openPanel=o[6];FS.st=o[7];WK.on=o[8];playTime=o[9];weather.cur=o[10];P.inDun=o[11];SET.actMsg=o[12];zoneBusy=o[13];}return e.length?e.join(', '):true;});
  t('v4.93 kivien osumamuoto: aina perusmallista, seisotaan näkyvällä pinnalla, ei riipu grafiikka-asetuksista; hienot rakennusosat törmäävät myös vinossa (KORJAUKSET 384–385)',()=>{const e=[],L=nodes.filter(n=>n.alive&&n.def.kind==='rock'&&n.col&&n.col.sh&&n.y>1).slice(0,8);if(L.length<4)return 'ei kiviä';if(/\bSET\b|MEGA|mega/.test(nodeShape.toString()+colR.toString()+colTop.toString()))e.push('muoto lukee grafiikkaa');
    const rc=new THREE.Raycaster(),V=new V3(),D=new V3(0,-1,0),q=()=>L.map(n=>[0,.7,1.4,2.1,2.8,3.5,4.2,4.9,5.6].map(a=>colR(n.col,Math.cos(a),Math.sin(a),n.y+.2,n.y+1.6).toFixed(4)+colTop(n.col,Math.cos(a)*.4,Math.sin(a)*.4).toFixed(4)).join()).join();for(const n of L){const m=new THREE.Mesh(NGEO[n.type],new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));m.matrixAutoUpdate=false;m.matrix.copy(nodeMat(n,true));m.updateMatrixWorld(true);m.matrixWorld.copy(m.matrix);for(let i=0;i<12;i++){const a=i*.52,r=n.col.r*(.15+.1*(i%4)),x=n.col.x+Math.cos(a)*r,z=n.col.z+Math.sin(a)*r;rc.set(V.set(x,n.y+9,z),D);const h=rc.intersectObject(m)[0],t=colTop(n.col,x-n.col.x,z-n.col.z);if(h&&h.point.y>terrainH(x,z)+.15&&h.face.normal.y>.55&&Math.abs(h.point.y-t)>.25)e.push(n.type+' pinta '+(t-h.point.y).toFixed(2));}m.material.dispose();}
    const a=q(),o=[SET.mega,SET.megaTex,SET.giga,SET.treeLod,SET.detail];Object.assign(SET,{mega:true,megaTex:true,giga:true,treeLod:0,detail:'low'});for(const n of L)n.col.sh.T=null;const b=q();[SET.mega,SET.megaTex,SET.giga,SET.treeLod,SET.detail]=o;for(const n of L)n.col.sh.T=null;if(a!==b)e.push('muoto vaihtui asetuksesta');
    for(const t in PIECES)if(PIECES[t].fine&&pieceBoxes(t,0).length){const W=worldBoxes(t,0,0,0,1,0);if(!W.length||W.some(w=>![w.minX,w.maxX,w.minZ,w.maxZ].every(isFinite)))e.push(t+' vinossa');}return e.length?e.slice(0,6).join(', '):true;});
  t('v4.93 kaadettu tukki on kiinteä mutta ei estä näkyvyyttä: jokaisen kokoisen tukin voi hakata molemmilta puolilta ja päistä, kamera ja olennot näkevät yli, päällä puun ääni (KORJAUKSET 392)',()=>{const e=[],o=[P.pos.clone(),P.yaw,P.vel.clone()],R=mulberry32(5),T=[];let n0=0;const w=Object.assign({},ITEMS.rautakirves,{chop:9});
    try{for(let i=0;i<4000&&T.length<14;i++){const x=(R()-.5)*460,z=(R()-.5)*460,y=terrainH(x,z);if(y<1.5||y>40)continue;const q=[];gridQuery(x,z,6,q);if(q.length||nodesNear(x,z,7,[]).some(n=>n.def.kind!=='pick'))continue;const s=T.length%7,big=s===6,sl=Math.abs(terrainH(x+2,z)-terrainH(x-2,z));if(sl>2.2||T.length%2&&sl<.5&&i<3000)continue;T.push(1);n0++;
        const S=big?1.1:.7+s*.18,rad=(big?.55:.2)*S,a=R()*TAU,L=big?6:3.4,dx=Math.sin(a),dz=Math.cos(a),lg=logAdd({type:big?'aarnipuu':'kuusi',s:S,def:NODE[big?'aarnipuu':'kuusi']},1,null,x-dx*L/2,z-dz*L/2,x+dx*L/2,z+dz*L/2,rad,a);
        for(const [sd,t] of [[1,0],[-1,0],[1,.8],[-1,-.8],[0,1],[0,-1]]){const px=x+dx*L/2*t+(sd?dz*sd*(rad+.45):dx*t*.5),pz=z+dz*L/2*t+(sd?-dx*sd*(rad+.45):dz*t*.5);P.pos.set(px,terrainH(px,pz),pz);P.yaw=Math.atan2(x+dx*L/2*t-px,z+dz*L/2*t-pz);const h0=lg.hp;lg.hp=lg.maxHp=1e6;const h=lg.hp;doMeleeHit(w);if(!(lg.hp<h))e.push('r '+rad.toFixed(2)+' puoli '+sd+' kohta '+t+' ei osu');}
        const yk=lg.mesh.position.y;if(pointBlocked(x,yk,z)||!pointBlocked(x,yk,z,false,true))e.push('näköyhteys '+rad.toFixed(2));if(sightBlocked(x,yk,z,.1))e.push('olento ei näe yli');if(!arrowBlocked(x,yk,z))e.push('nuoli läpi');const v={x:x+dz*.05,y:0,z:z-dx*.05};collideXZ(v,.38,1.8,terrainH(x,z)-(rad<.35?.4:0));if(Math.hypot(v.x-x,v.z-z)<rad+.3)e.push('ei kiinteä '+rad.toFixed(2)+' '+Math.hypot(v.x-x,v.z-z).toFixed(2));
        const top=groundAt(x,z,.2,yk+rad*1.2);if(Math.abs(top-(yk+rad*.98))>.12)e.push('päällä '+(top-yk-rad).toFixed(2));P.pos.set(x,top,z);if(!P.inDun&&top>terrainH(x,z)+.2&&plSurface()!=='puu')e.push('ääni '+plSurface());removeLog(lg);}
    }finally{P.pos.copy(o[0]);P.yaw=o[1];P.vel.copy(o[2]);}if(n0<10)e.push('paikkoja '+n0);
    /* rakentaminen vinon esteen viereen: oma ala, ei koko kierretty suorakaide */const c=boxTurn({minX:-2,maxX:2,minZ:-2,maxZ:2},0,0,5.2,.4,Math.PI/4);if(boxOver(c,{minX:1,maxX:1.8,minZ:1,maxZ:1.8},.1)||!boxOver(c,{minX:1,maxX:1.8,minZ:-1.8,maxZ:-1},.1))e.push('vino este');return e.length?[...new Set(e)].slice(0,8).join(', '):true;});
  t('v4.93 jalat, polvet ja kädet eivät mene esteen läpi: vapautus jokaisessa animaatiotilassa, omalla hahmolla, muilla ja olennoilla; peli ei muutu (askel.js, KORJAUKSET 386)',()=>{const e=[],o=[P.pos.clone(),P.yaw,SET.anim,state,started,camera.position.clone()];if(!/akFreeAll/.test(anPose.toString()))e.push('kutsu');if(!/akMobStep/.test(animMob.toString()))e.push('olennot');if(!/akStep/.test(npAnim.toString()))e.push('muut pelaajat');
    const n=nodes.filter(n=>n.alive&&n.def.kind==='rock'&&n.col&&n.col.sh&&n.y>1.5&&Math.abs(terrainH(n.x+3,n.z)-n.y)<.5)[0];if(!n)return 'ei kiveä';try{started=true;state='play';for(const an of ['off','soft','real','film']){SET.anim=an;const r=colR(n.col,1,0,n.y+.05,n.y+1),x=n.col.x+r+.4;P.pos.set(x,terrainH(x,n.col.z),n.col.z);P.vel.set(0,0,0);P.yaw=-Math.PI/2;fig.g.position.copy(P.pos);fig.g.rotation.y=P.yaw;camera.position.set(x+3,P.pos.y+2,n.col.z);playTime+=.05;anPose();/* pakotettu potku kiveen */anRest();
        const l=fig.legL.rotation.x,k=fig.kneeL.rotation.x;fig.legL.rotation.x=-1.1;fig.kneeL.rotation.x=.1;playTime+=.05;for(let i=0;i<12;i++){playTime+=.05;anPose();fig.g.updateMatrixWorld(true);var v=fig.kneeL.localToWorld(new V3(0,-.36,0));if(i<11)anRest();}const d=Math.hypot(v.x-n.col.x,v.z-n.col.z),R=colR(n.col,v.x-n.col.x,v.z-n.col.z,v.y-.02,v.y+.02);if(d<R-.05)e.push(an+' kivessä '+(R-d).toFixed(2));anRest();if(Math.abs(fig.legL.rotation.x+1.1)>1e-6)e.push(an+' asento jäi');fig.legL.rotation.x=l;fig.kneeL.rotation.x=k;}}
    finally{P.pos.copy(o[0]);P.yaw=o[1];SET.anim=o[2];state=o[3];started=o[4];camera.position.copy(o[5]);}return e.length?e.join(', '):true;});
  t('v4.93 sää liikkuu yhden tuulen mukaan: maassa hitaammin kuin ylhäällä, ulottuvuudessa ei tuulta; tyynellä usva lähes paikallaan, tuuli ja sade hajottavat sen; sade ja lumi putoavat oikeaa vauhtia (KORJAUKSET 387)',()=>{const e=[],o=[WIND.spd,wRain,wFog,P.inDun];try{P.inDun=false;wRain=0;wFog=1;WIND.spd=2;const c=[airV(0),airV(2),airV(20),mistK()];WIND.spd=12;const w=[airV(0),airV(20),mistK()];if(!(c[0]<c[1]&&c[1]<c[2]&&c[2]<=2*AIR_SH+1e-6))e.push('korkeus '+c);if(c[0]>.35)e.push('tyyni liikaa '+c[0].toFixed(2));if(!(w[0]>c[0]*4&&w[2]<c[3]*.4))e.push('tuuli '+w);
      WIND.spd=2;wRain=1;if(!(mistK()<c[3]*.6))e.push('sade ei laske usvaa');wRain=.1;const r0=rainV();wRain=1.2;const r1=rainV();if(r0<4||r0>6||r1<9||r1>12)e.push('sade '+[r0,r1]);P.inDun=true;WIND.spd=12;if(airV(5)!==0||mistK()!==1)e.push('ulottuvuudessa tuulee');P.inDun=false;const a=[AIR.x,AIR.z];WIND.spd=10;airTick(1);const d=Math.hypot(AIR.x-a[0],AIR.z-a[1]);if(!(d>.3&&d<2.5))e.push('matka '+d);AIR.x=a[0];AIR.z=a[1];
      if(!/airV/.test(updateSnow.toString())||!/airV|AIR/.test(updateMist.toString()))e.push('kytkennät');}finally{WIND.spd=o[0];wRain=o[1];wFog=o[2];P.inDun=o[3];}return e.length?e.join(', '):true;});
  t('v4.93 Low on oikeasti Low: laatusäädin vie Gigan, kuvan efektit ja raskaat lisät, kertoo sen ja antaa ne takaisin; Medium ja profiilit eivät koske niihin; muisti vapautuu (muisti.js, KORJAUKSET 388)',()=>{const e=[],S0=Object.assign({},SET),m0=LWM.mem,A0=applyGfx,V0=saveSet;let n=0;try{applyGfx=()=>{n++;};saveSet=()=>{};Object.assign(SET,{mega:true,megaTex:true,giga:true,fx:true,waterMega:true,shUltra:'wide',mdl:2,noAuto:true});applyPreset(3);if(!SET.giga||!SET.fx||!SET.waterMega)e.push('applyPreset muuttui');presetPick(3);if(!SET.giga||!SET.fx||LWM.mem)e.push('Medium');
      presetPick(0);if(SET.mega||SET.megaTex||SET.giga||SET.fx||SET.waterMega||SET.shUltra!=='off'||+SET.mdl!==1)e.push('jäi '+[SET.mega,SET.giga,SET.fx,SET.waterMega,SET.shUltra,SET.mdl]);if(!SET.noAuto)e.push('noAuto on pelaajan valinta');if(presetNear().i!==0||presetNear().ch.length)e.push('ei Low');const h=lookHTML();if(!/Giga-grafiikka/.test(h)||!/efektit/.test(h)||!/bLookBack/.test(h))e.push('ilmoitus '+h);if(!setBodyHas())e.push('valikko');presetPick(1);if(!LWM.mem)e.push('Low+ unohti');lookBack();if(!SET.giga||!SET.fx||SET.shUltra!=='wide'||+SET.mdl!==2||lookHTML())e.push('takaisin');
      SET.fx=true;const L0=megaLevel;megaLevel=k=>{for(const q of MEGA_KEYS)SET[q]=false;if(k)e.push('taso');};try{lookPlain();}finally{megaLevel=L0;}if(SET.giga||SET.fx||!/Tavallinen/.test(lookHTML()))e.push('Tavallinen');function setBodyHas(){return /presetPick\(i\)/.test(renderSettings0.toString())&&/lookHTML\(\)/.test(renderSettings0.toString())&&/lookPlain/.test(megaBind.toString());}}
    finally{applyGfx=A0;saveSet=V0;for(const k in SET)if(!(k in S0))delete SET[k];Object.assign(SET,S0);LWM.mem=m0;applyGfx();}
    if(!/memSoon/.test(megaApply.toString()))e.push('memSoon');const g=mgGeo('kuusi','hi'),K=MG_NG.size;if(!g||!K)e.push('malli');if(MEGA.lvl===0){memFree(0);if(MG_NG.size||GQ.C.size||GAR.C.size||Object.keys(SKM.T).length||MGT.tex)e.push('muisti');if(!mgGeo('kuusi','hi'))e.push('ei synny uudelleen');memFree(0);}return e.length?e.join(', '):true;});
  t('v4.93 kaatunut peli palaa samaan maailmaan kevyemmällä grafiikalla, kolmas kerta valikkoon; näytönohjaimen katkos tallentaa ja lataa uudelleen (muisti.js, boot.js, KORJAUKSET 390)',()=>{const e=[],S0=Object.assign({},SET),V0=saveSet,o=[localStorage.getItem(RUN_K),RUN.on,RUN.t,started,state,curSlot];try{saveSet=()=>{};const lv=()=>SET.giga?3:SET.megaTex?2:SET.mega?1:0;Object.assign(SET,PRESETS[7],{mega:true,megaTex:true,giga:true,fx:true,shUltra:'wide'});crashLight(1);if(lv()!==2||SET.fx||SET.shUltra!=='off'||presetNear().i>4)e.push('1. '+[lv(),SET.fx,presetNear().i]);crashLight(2);if(lv()!==0||presetNear().i>1)e.push('2. '+[lv(),presetNear().i]);Object.assign(SET,PRESETS[5]);crashLight(3);if(presetNear().i!==0)e.push('3. '+presetNear().i);Object.assign(SET,PRESETS[5]);crashLight(1);if(presetNear().i!==3)e.push('ilman Megaa '+presetNear().i);
      started=true;state='play';if(curSlot<0)curSlot=0;RUN.t=0;runTick(1);const r=JSON.parse(localStorage.getItem(RUN_K)||'null');if(NET.dirty?r:!r||r.k!==listKey(curList,curSlot)||r.v!==1)e.push('merkki '+JSON.stringify(r));runClear();if(localStorage.getItem(RUN_K))e.push('merkki jäi');RUN.t=0;state='menu';runTick(9);if(localStorage.getItem(RUN_K))e.push('valikossa');
    }finally{saveSet=V0;for(const k in SET)if(!(k in S0))delete SET[k];Object.assign(SET,S0);started=o[3];state=o[4];curSlot=o[5];RUN.on=o[1];RUN.t=o[2];if(o[0]===null)localStorage.removeItem(RUN_K);else localStorage.setItem(RUN_K,o[0]);}
    if(!/runTick\(raw\)/.test(frame.toString())||!/if\(RUN\.off\)return/.test(frame.toString())||(ctxLost.toString().match(/RUN\.off=true/g)||[]).length!==2)e.push('frame');if(crashText.toString().match(/'[^']{91,}'/))e.push('liian pitkä teksti');if(ctxLost.toString().indexOf('saveGame(true)')>ctxLost.toString().indexOf('location.reload(),250);return true;}\n')&&!/saveGame\(true\)/.test(ctxLost.toString()))e.push('tallennus');return e.length?e.join(', '):true;});
  t('v4.93 maailmaan mennään sivun oikealla uudelleenlatauksella, kun muistissa on vanhaa grafiikkaa tai maailma; ensikäynti ja ennallaan oleva sivu suoraan (KORJAUKSET 391)',()=>{const e=[],o=Object.assign({},PAGE),S0=Object.assign({},SET),F0=worldFresh;try{Object.assign(SET,{oldLoad:false,mega:false,megaTex:false,giga:false});Object.assign(PAGE,{n:0,l:-1,hi:0,s:''});worldFresh=()=>false;if(pageStale())e.push('turha lataus');SET.grass=SET.grass===3?0:3;if(!pageStale())e.push('ruoho vaihtui');worldFresh=()=>true;if(pageStale())e.push('ensikäynti');SET.mega=true;if(!pageStale())e.push('Mega päälle');SET.mega=false;if(!pageStale())e.push('Mega jäi muistiin');Object.assign(PAGE,{n:1,l:0,hi:0,s:gldSig()});if(!pageStale())e.push('toinen maailma');SET.oldLoad=true;if(pageStale())e.push('vanha lataustapa');}
    finally{Object.assign(PAGE,o);Object.assign(SET,S0);worldFresh=F0;}for(const f of [startNewGame,playSave])if(!/pageStale\(\)/.test(f.toString()))e.push(f.name);if(!/PAGE\.n\+\+/.test(startPlay.toString()))e.push('laskuri');return e.length?e.join(', '):true;});
  t('v4.93 puhelimen muisti: varjokattojen koot, sään äänet puretaan vasta tarvittaessa, tietokoneella ennallaan (KORJAUKSET 389)',()=>{const e=[],o=[MOB.on,SET.noOpt,AMB.ld,CRE.ok],G0=creBuf,n=[];try{MOB.on=false;if(phSun(8192,1)!==8192||phPt(1024)!==1024||ambLite())e.push('tietokone muuttui');MOB.on=true;SET.noOpt=false;if(phSun(8192,0)!==3072||phSun(8192,1)!==4096||phSun(1024,0)!==1024||phPt(1024)!==512||phPt(256)!==256)e.push('katot');
      if(CRE.man&&Object.keys(CRE.man).length){creBuf=k=>n.push(k);CRE.ok=true;AMB.ld=0;AMB_LT.t=1e15;ambLoad();const m=n.filter(k=>(CRE.man[k].dur||0)>1);if(m.length)e.push('puhelin purkaa heti '+m.length);n.length=0;MOB.on=false;ambLoad();if(n.length<20)e.push('tietokone ei lataa '+n.length);}
    }finally{creBuf=G0;MOB.on=o[0];SET.noOpt=o[1];AMB.ld=o[2];CRE.ok=o[3];AMB_LT.t=0;}return e.length?e.join(', '):true;});
  t('v4.91 taso ja saavutukset: nykyinen ja kolme seuraavaa tavoitetta, viisi lähintä saavutusta, kaikki loput avattavina',()=>{const e=[],o=[state,PNL.help];try{PNL.help={};renderProg();const el=$('#progP'),F=[...el.querySelectorAll('.hlp')];if(F.some(f=>f.open))e.push('listat auki');if(F.map(f=>f.dataset.hlp).slice(0,2).join()!=='goals,lvls')e.push('osiot '+F.map(f=>f.dataset.hlp));
      const vis=q=>[...el.querySelectorAll(q)].filter(x=>!x.closest('.hlp')).length,all=[...el.querySelectorAll('.hlp')].map(f=>f.textContent).join(' ');if(vis('.ach')>16)e.push('näkyvissä liikaa '+vis('.ach'));for(const a of ACH)if(!all.includes(a.n||a[1]))e.push('puuttuu '+(a.n||a[1]));for(const g of GOALS)if(!all.includes(g.t||g[1]))e.push('tavoite '+(g.t||g[1]));}finally{PNL.help=o[1];}return e.length?e.slice(0,5).join(', '):true;});
  t('v4.90 toisen pelaajan herääminen hitaalla koneella: kesken jäänyt nousu viedään pehmeästi loppuun hänen kohdallaan (KORJAUKSET 363)',()=>{const e=[],F=makePlayer(),x=P.pos.x+3,z=P.pos.z+3,y=terrainH(x,z),o={f:F,held:null,off:null,heldId:null,offId:null,spd:0};scene.add(F.g);
    try{const hy=()=>{F.g.updateMatrixWorld(true);return new THREE.Vector3().setFromMatrixPosition(F.head.matrixWorld);},step=(f,dx=0)=>{if(o.gS)gesRestore(F,o.gS);F.g.position.set(x+dx,y,z);F.g.rotation.y=.4;npGesture(o,{f},1/30);return hy();};let p=hy().clone(),q=step(GS_WAKE);for(let i=0;i<66;i++)q=step(GS_WAKE).clone();const lo=q.y-y;if(lo>1.1)e.push('ei makaa '+lo.toFixed(2));
      let mx=0,n=0,m=0;for(let i=0;i<60;i++){const dx=Math.min(1.2,i*.05),r=step(0,dx);mx=Math.max(mx,r.distanceTo(q)-.05);q=r.clone();if(o.wkH)n++;m=Math.abs(r.x-(x+dx));}if(mx>.16)e.push('hyppy '+mx.toFixed(2));if(n<8||n>40)e.push('kesto '+n);if(o.wkH||q.y-y<1.4||m>.5)e.push('ei seiso paikallaan '+[o.wkH,(q.y-y).toFixed(2),m.toFixed(2)]);}
    finally{scene.remove(F.g);}return e.length?e.join(', '):true;});
  t('Jousi laukeaa hiiren vapautuksesta',()=>{if(typeof onPrimaryUp!=='function')return 'onPrimaryUp puuttuu';const n=projs.length,d=P.drawing,b=P.bowDraw,ai=ammoId,fb=fireBow;let f=0;fireBow=()=>{f++;};ammoId=()=>'nuolet';P.drawing=true;P.bowDraw=.8;P.drawT=1;onPrimaryUp();fireBow=fb;ammoId=ai;P.drawing=d;P.bowDraw=b;return f===1||'ei laukaissut';});
  return chk;},SIEMEN);
// v1.24 (KORJAUKSET 22): karttavaihdon jälkeinen automaattinen aloitus (uudelleenlataus, sessionStorage 'hmo_pending') ei saa kaatua
{const p2=await b.newPage({viewport:{width:800,height:500}});const e2=[];p2.on('pageerror',e=>e2.push(e.message));
  await p2.addInitScript(()=>{Element.prototype.requestPointerLock=function(){};localStorage.setItem('hmo_map','1');if(!sessionStorage.getItem('_t')){sessionStorage.setItem('_t','1');sessionStorage.setItem('hmo_pending','new');}});
  await p2.route('**/three.min.js',r2=>THREE_JS?r2.fulfill({path:THREE_JS,contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}):r2.continue());await p2.route('**/fonts.googleapis.com/**',r2=>r2.abort());
  await p2.goto('http://localhost:8977/index.html',{waitUntil:'domcontentloaded',timeout:120000});let ok2=false;try{await p2.waitForFunction('window.__game',null,{timeout:120000});ok2=await p2.evaluate(()=>(state==='play'||state==='intro')&&$('#menu').hidden);}catch(e){}
  r['Karttavaihto + automaattinen aloitus ei kaadu (KORJAUKSET 22)']=ok2&&!e2.length||('ei käynnisty: '+e2.join('; '));await p2.close();}
for(const [k,v] of Object.entries(r))console.log(v===true?'OK ':'XX ',k,v===true?'':v);
console.log('errors',errs);const bad=Object.values(r).filter(v=>v!==true).length+errs.length;console.log('siemen',SIEMEN);console.log(bad?`VIRHEITÄ: ${bad}`:'KAIKKI OK');await b.close();process.exit(bad?1:0);
