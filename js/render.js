/* Hiidenmaa – render.js
   three.js-perusta: renderöijä, valot, tekstuurit, materiaalit, maastoverkko, vesi, taivas, sade */
'use strict';

/* ---------------- THREE SETUP ---------------- */
/* v1.28 (KORJAUKSET 24): 3D-piirturin luonti varmistettuna. Jos selain ei anna WebGL-yhteyttä (esim. Chrome on estänyt WebGL:n sivulta
   näytönohjaimen kaatumisen jälkeen, laitteistokiihdytys pois, liikaa 3D-välilehtiä), yritetään kevyemmillä asetuksilla; jos mikään ei
   onnistu, näytetään ohje (ennen kaikki skriptit kaatuivat → "Cannot access '_e' before initialization", musta valikko). */
const renderer=(function(){const tries=[{antialias:true,powerPreference:'high-performance'},{antialias:false,powerPreference:'default'},
    {antialias:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:false,precision:'mediump'}];
  for(const o of tries){try{const r=new THREE.WebGLRenderer(o);if(r.getContext())return r;}catch(e){console.warn('WebGL-yritys epäonnistui',o,e&&e.message);}}
  webglFail();throw new Error('WebGL ei käytettävissä');})();
function webglFail(lost){const d=document.createElement('div');d.id='webglErr';d.style.cssText='position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;background:rgba(10,8,6,.94);color:#eee5d3;font:16px/1.5 sans-serif;padding:20px';
  d.innerHTML=`<div style="max-width:620px"><h2 style="margin:0 0 10px;color:#e8a44a">${lost?'3D-grafiikka katkesi':'Selain ei salli 3D-grafiikkaa (WebGL)'}</h2>
  <p>${lost?'Selaimen näytönohjainyhteys katkesi kesken pelin.':'Hiidenmaa tarvitsee WebGL-yhteyden, mutta selain kieltäytyi antamasta sitä tälle sivulle.'} Kokeile järjestyksessä:</p>
  <ol><li><b>Sulje koko selain</b> (kaikki ikkunat) ja avaa uudelleen – Chrome estää WebGL:n sivulta näytönohjaimen kaatumisen jälkeen, ja esto poistuu vasta uudelleenkäynnistyksellä.</li>
  <li>Sulje muut 3D-pelejä tai -videoita sisältävät välilehdet.</li>
  <li>Chromen asetukset → Järjestelmä → <b>Käytä grafiikkakiihdytystä, kun se on mahdollista</b> päälle, ja käynnistä selain uudelleen.</li>
  <li>Tarkista osoitteesta <b>chrome://gpu</b>, että WebGL on "Hardware accelerated".</li></ol>
  <p style="opacity:.7;font-size:13px">Tallennuksesi ovat tallessa selaimen muistissa. (Hiidenmaa versio ${window.HV||'?'})</p><button onclick="location.reload()" style="margin-top:8px;padding:8px 16px;font:inherit;cursor:pointer">Yritä uudelleen</button></div>`;
  (document.body||document.documentElement).appendChild(d);}
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
/* v2.42 VARJON VAALENNUS VARJOSTIMESSA (low poly -sävytys säilyy): auringon valoa ei enää siirretä tasaiseksi yleisvaloksi (se latisti
   kolmioiden kirkkauserot, joista esim. illalla vuorten muodot erottuvat). Sen sijaan varjoa vaalennetaan suoraan: varjon arvo s → mix(s, 1, L).
   Valaistut pinnat saavat täyden kolmiokohtaisen sävytyksen kuten ennen, ja varjossakin muodot erottuvat (1 − L) × aurinko. Kolmessa r128 ei ole
   varjon voimakkuutta, joten L koodataan auringon varjon säteeseen: radius = perussäde + 1000 · round(L · 100) (environment.js SUN_SH_BASE).
   Purku: hmRad = perussäde (pehmeä PCF-tila käyttää sitä), hmLift = L. Koskee vain suuntavaloa (aurinko/kuu). */
THREE.ShaderChunk.shadowmap_pars_fragment=THREE.ShaderChunk.shadowmap_pars_fragment.replace('#ifdef USE_SHADOWMAP','#ifdef USE_SHADOWMAP\n\tfloat hmRad( float r ) { return r - floor( r / 1000.0 ) * 1000.0; }\n\tfloat hmLift( float s, float r ) { return mix( s, 1.0, floor( r / 1000.0 ) / 100.0 ); }');
THREE.ShaderChunk.lights_fragment_begin=THREE.ShaderChunk.lights_fragment_begin.replace('? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;','? hmLift( getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, hmRad( directionalLightShadow.shadowRadius ), vDirectionalShadowCoord[ i ] ), directionalLightShadow.shadowRadius ) : 1.0;');
/* v4.81 HUOMAAMATON OPTIMOINTI: pistevalo lasketaan vain pikseleille, joihin se osuu. Ennen kaikki 8 pistevaloa (myös sammuneet ja kantaman ulkopuoliset) laskettiin varjoineen jokaiselle pikselille ja tulos oli nolla.
   Kuva on täsmälleen sama (tarkistusrivi v4.81); säästö kaikilla tasoilla ja puhelimissa. KORJAUKSET 335. */
THREE.ShaderChunk.lights_fragment_begin=THREE.ShaderChunk.lights_fragment_begin.replace(/(getPointDirectLightIrradiance\( pointLight, geometry, directLight \);)([\s\S]*?RE_Direct\( directLight, geometry, material, reflectedLight \);)/,'$1\n\t\tif ( directLight.visible && dot( geometry.normal, directLight.direction ) > 0.0 ) {$2\n\t\t}');
const PL_SKIP=/directLight\.visible && dot/.test(THREE.ShaderChunk.lights_fragment_begin);
THREE.ShaderChunk.shadowmask_pars_fragment=THREE.ShaderChunk.shadowmask_pars_fragment.replace('? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;','? hmLift( getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, hmRad( directionalLight.shadowRadius ), vDirectionalShadowCoord[ i ] ), directionalLight.shadowRadius ) : 1.0;');
let SUN_SH_BASE=1;   // auringon varjon perussäde (settings.js applyGfx; pehmeä tila 3,5)
const HM_OK=/hmLift\( getShadow/.test(THREE.ShaderChunk.lights_fragment_begin)&&/hmLift\( getShadow/.test(THREE.ShaderChunk.shadowmask_pars_fragment)&&/float hmLift/.test(THREE.ShaderChunk.shadowmap_pars_fragment);   // tarkistus
$('#game').appendChild(renderer.domElement);
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(typeof ctxLost==='function'&&ctxLost())return;   /* v4.93 tallennus ja sama maailma uudelleen (muisti.js) */if(!document.getElementById('webglErr'))webglFail(true);});   // v1.28
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x8fbfe0);
scene.fog=new THREE.Fog(0x8fbfe0,60,220);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,1000);
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();});
const hemi=new THREE.HemisphereLight(0xcfe4ff,0x4a3f2a,.55); scene.add(hemi);
const amb=new THREE.AmbientLight(0xffffff,.1); scene.add(amb);
const shAmb=new THREE.AmbientLight(0xffffff,0); scene.add(shAmb);   // v2.33: avoimissa biomeissa osa auringosta tasaisena valona → vaaleammat varjot (environment.js OPEN_SH)
const sun=new THREE.DirectionalLight(0xfff1d6,1); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048); const sc=sun.shadow.camera; sc.left=-55;sc.right=55;sc.top=55;sc.bottom=-55;sc.near=1;sc.far=260; sun.shadow.bias=-.0006; sun.shadow.normalBias=.04;
/* v4.35 käyttäjä (kuva: "varjot ei lähde juuresta vaan pieni rako objektin ja varjon välissä"): bias −0,0006 kerrottiin varjokameran
   syvyysalueella (far 260–420 m) → ~15 cm siirtymä valon suuntaan = rako pystysuorien esineiden juuressa (näkyy matalalla auringolla).
   Nyt siirtymä metreinä kartan tarkkuuden mukaan (SUN_B_M + SUN_B_TX × texel) ja näppylöiden esto normaalisiirtymällä (SUN_NB_TX × texel,
   enintään SUN_NB_MAX): normaalisuunnan siirto ei jätä rakoa pystysuoran esineen juureen. sunBiasApply joka ruutu (shadowSnap). KORJAUKSET 188. */
const SUN_B_M=.012,SUN_B_TX=.25,SUN_NB_TX=1.5,SUN_NB_MAX=.16;
function sunBiasApply(){const sc=sun.shadow.camera,t=(sc.right-sc.left)/sun.shadow.mapSize.x,R=sc.far-sc.near;if(!(t>0&&R>0))return;
  sun.shadow.bias=-(SUN_B_M+SUN_B_TX*t)/R;sun.shadow.normalBias=Math.min(SUN_NB_MAX,SUN_NB_TX*t);}
sunBiasApply();
scene.add(sun); scene.add(sun.target);
const LIGHTS=[]; for(let i=0;i<6;i++){const l=new THREE.PointLight(0xff9a40,0,17,1.5);scene.add(l);LIGHTS.push(l);}
const torchLight=new THREE.PointLight(0xffa04a,0,18,1.4); scene.add(torchLight);
// Käsisoihdun täytevalo: ei varjoa, samassa paikassa → soihdun varjot jäävät himmeiksi (varjoalueet saavat täytevalon osuuden)
const torchFill=new THREE.PointLight(0xffa04a,0,18,1.4); scene.add(torchFill);
// Pimeällä lähin tuli ja käsisoihtu heittävät varjoja (pistevalon varjokartta 512 px). Varjokartta päivitetään vain pimeällä (`updateLightShadows`).
for(const l of [LIGHTS[0],torchLight]){l.castShadow=true;l.shadow.mapSize.set(384,384);l.shadow.radius=2;l.shadow.camera.near=.3;l.shadow.camera.far=15;l.shadow.bias=-.006;l.shadow.autoUpdate=false;l.shadow.needsUpdate=true;}
// Mukautuva laatu: jos kehysaika on pitkään liian korkea, laatua lasketaan (1: harvemmat pistevalovarjot, 2: aurinkovarjokartta 1024 px, 3: pistevalovarjot pois). Palautuu kun peli sujuu.
// Käsisoihdun varjo: pieni (kantama 3.2 m), matalaresoluutioinen (64 px) ja pehmeä läntti, päivittyy joka kehys (halpa, koska kamera näkee vain lähimmät esineet).
torchLight.shadow.mapSize.set(40,40);torchLight.shadow.camera.far=3.2;torchLight.shadow.camera.near=.25;torchLight.shadow.radius=3;torchLight.shadow.bias=-.01;
// Kiinteiden valojen varjokartta päivitetään harvoin; ympäristön muuttuessa (rakennus lisätty/purettu/rikottu, ovi liikkuu, puu kaatuu) lippu nostetaan ja päivitys tehdään heti.
let shDirty=true,bldDirty=true,bmDirty=true;const markShadowDirty=()=>{shDirty=true;bldDirty=true;bmDirty=true;};   // v2.41 bmDirty: kaukaisten rakennusten yhdistäminen tarkistetaan
const QUAL={lvl:0,pointShadow:true,sunSize:2048,max:3};
// Kun tulien/soihdun varjot kytketään pois (laatutaso 3 tai asetus), myös valojen castShadow pois: muuten vanha varjokartta jää
// käyttöön eikä enää päivity (varjot "jähmettyivät"). Takaisin kytkettäessä kartta päivitetään heti. Ks. docs/KORJAUKSET.md.
/* v2.45 TERÄVÄT SOIHTUVARJOT (Extra-grafiikka, SET.torchSharp): käsisoihdun varjo 1024 px kuutiokartta (oletus 40 px), päivitys joka ruutu,
   kantama 7 m (oletus 2,4 m; player.js) – laatu heikkenee luonnostaan matkan kasvaessa (kuutiokartan pikseli levenee etäisyyden mukaan),
   pienempi täytevalo (TORCH_FILL) → varjo erottuu. Päällä myös, vaikka tulien varjot olisivat pois (ei, jos varjot kokonaan pois). */
const TORCH_SH={def:{size:40,radius:3,bias:-.01},sharp:{size:1024,radius:1,bias:-.0035}};
function torchSharpOn(){return !!SET.torchSharp&&SET.shadow!=='off';}
function torchShadowApply(){const c=torchSharpOn()?TORCH_SH.sharp:TORCH_SH.def,sh=torchLight.shadow;if(sh.mapSize.x!==c.size){sh.mapSize.set(c.size,c.size);if(sh.map){sh.map.dispose();sh.map=null;}}sh.radius=c.radius;sh.bias=c.bias;sh.needsUpdate=true;}
function setQuality(l){QUAL.lvl=l;const ps=l<3&&SET.shadow==='high'&&SET.ptShadow!==false,ts=ps||torchSharpOn();
  if(ps!==QUAL.pointShadow||LIGHTS[0].castShadow!==ps||torchLight.castShadow!==ts){LIGHTS[0].castShadow=ps;if(ps)LIGHTS[0].shadow.needsUpdate=true;torchLight.castShadow=ts;if(ts)torchLight.shadow.needsUpdate=true;}
  torchShadowApply();
  QUAL.pointShadow=ps;const uh=SET.shUltra&&SET.shUltra!=='off',base=uh?Math.min(8192,renderer.capabilities.maxTextureSize||4096):(+SET.sunRes||2048),ss=Math.min(typeof phSun==='function'?phSun(8192,uh):8192,typeof mgOp==='function'&&mgOp(4)?mgV('S'):8192,!uh&&(l>=2||SET.shadow==='low')?Math.max(512,base/2):base);/* v1.76 shUltra: aina 8192 (tai suurin tuettu) */if(ss!==QUAL.sunSize){QUAL.sunSize=ss;sun.shadow.mapSize.set(ss,ss);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}}

function canvasTex(fn,size=64){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');fn(g,size);const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
const texR=mulberry32(77);
const TEX={
  plank:canvasTex((g,s)=>{g.fillStyle='#8a5a32';g.fillRect(0,0,s,s);for(let y=0;y<s;y+=16){g.fillStyle='#5e3b1f';g.fillRect(0,y,s,2);for(let i=0;i<40;i++){g.fillStyle=texR()<.5?'#97653b':'#7b4f2b';g.fillRect(texR()*s|0,y+2+(texR()*13|0),4+texR()*10|0,1);} g.fillStyle='#5e3b1f';g.fillRect(((y/16)%2)*30+10,y,2,16);}}),
  stone:canvasTex((g,s)=>{g.fillStyle='#4d4b47';g.fillRect(0,0,s,s);for(let y=0;y<s;y+=16){const off=(y/16)%2*16;for(let x=-16;x<s;x+=32){const v=110+texR()*30|0;g.fillStyle=`rgb(${v},${v-2},${v-6})`;g.fillRect(x+off+1,y+1,30,14);}}}),
  thatch:canvasTex((g,s)=>{g.fillStyle='#a8873f';g.fillRect(0,0,s,s);for(let i=0;i<260;i++){g.fillStyle=texR()<.5?'#c3a252':'#8a6b2c';g.fillRect(texR()*s|0,texR()*s|0,1,3+texR()*6|0);}}),
  // Olkikaton karhea reuna: alapuoli kiinteää olkea, yläpuolella eripituisia olkia (läpinäkyvä tausta).
  thatchFringe:canvasTex((g,s)=>{g.fillStyle='#a8873f';g.fillRect(0,s/2,s,s/2);for(let x=0;x<s;x+=2){const len=6+texR()*(s/2-6)|0;g.fillStyle=texR()<.5?'#c3a252':'#8a6b2c';g.fillRect(x,s/2-len,2,len+2);}for(let i=0;i<70;i++){g.fillStyle=texR()<.5?'#c3a252':'#8a6b2c';g.fillRect(texR()*s|0,s/2+texR()*s/2|0,1,3+texR()*6|0);}}),
};
TEX.thatchFringe.repeat.set(5,1);
/* v4.65 (käyttäjä: "parempi tekstuuri roskakoriin ja arkkuihin hautakummussa"): board = vaakalaudat ilman tiilimäisiä saumoja (4 lautaa), hewn = hakattu kivi
   (pilkkuja, halkeamia, sammalta – ei tiilikuviota). Oma satunnaissiemen, joten vanhat tekstuurit eivät muutu. */
{const q=mulberry32(4651);
TEX.board=canvasTex((g,s)=>{const C=['#80532f','#8a5a33','#764b2a','#84562f'];for(let k=0;k<4;k++){const y=k*16;g.fillStyle=C[k];g.fillRect(0,y,s,16);
    for(let i=0;i<26;i++){g.fillStyle=q()<.5?'rgba(168,114,66,.55)':'rgba(66,40,20,.42)';g.fillRect(q()*s-20|0,y+2+(q()*13|0),14+q()*40|0,1);}
    const kx=8+q()*48|0,ky=y+5+q()*6|0;g.fillStyle='#4e2f18';g.fillRect(kx,ky,3,2);g.fillStyle='rgba(60,36,18,.6)';g.fillRect(kx-2,ky-1,7,1);g.fillRect(kx-2,ky+2,7,1);
    g.fillStyle='#4a2d17';g.fillRect(0,y,s,1);g.fillStyle='rgba(190,136,84,.5)';g.fillRect(0,y+1,s,1);}});
TEX.hewn=canvasTex((g,s)=>{g.fillStyle='#807e79';g.fillRect(0,0,s,s);for(let i=0;i<420;i++){const v=104+q()*48|0;g.fillStyle=`rgba(${v},${v-2},${v-5},.4)`;g.fillRect(q()*s|0,q()*s|0,1+q()*4|0,1+q()*2|0);}
    for(let c=0;c<3;c++){let x=q()*s,y=q()*s;g.fillStyle='rgba(62,60,56,.7)';for(let i=0;i<14;i++){g.fillRect(x|0,y|0,2,2);x+=q()*2.4-.6;y+=1+q()*.8;}}
    for(let i=0;i<26;i++){g.fillStyle='rgba(96,104,78,.3)';g.fillRect(q()*s|0,q()*s|0,2+q()*3|0,1);}});}
const matCache={};
function mat(c,o){const k=c+JSON.stringify(o||{});if(!o&&matCache[k])return matCache[k];const m=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.92,metalness:0,flatShading:true},o||{}));if(!o)matCache[k]=m;return m;}
const MAT={
  wood:new THREE.MeshStandardMaterial({map:TEX.plank,roughness:.9}),
  stone:new THREE.MeshStandardMaterial({map:TEX.stone,roughness:1}),
  thatch:new THREE.MeshStandardMaterial({map:TEX.thatch,roughness:1}),
  doorwood:new THREE.MeshStandardMaterial({map:TEX.plank,color:0xa58468,roughness:.9}),
  tarwood:new THREE.MeshStandardMaterial({map:TEX.plank,color:0x6a5444,roughness:.85}),
  thatchFringe:new THREE.MeshStandardMaterial({map:TEX.thatchFringe,roughness:1,alphaTest:.5,side:THREE.DoubleSide}),
  flame:new THREE.MeshBasicMaterial({color:0xffa53a}),
  flame2:new THREE.MeshBasicMaterial({color:0xffe08a}),
  glow:new THREE.MeshBasicMaterial({color:0x8fffee}),
  ghostOk:new THREE.MeshBasicMaterial({color:0x7fe07a,transparent:true,opacity:.42,depthWrite:false}),
  ghostBad:new THREE.MeshBasicMaterial({color:0xe05a4a,transparent:true,opacity:.42,depthWrite:false}),
};
/* v4.65 low poly -liekki soihtuihin ja tulimaljoihin: viisikulmainen kartio kuten nuotiossa (ennen kuutio). Keskipiste ja mitat kuten bx:ssä. */
const FLG=new Map();
function flameM(w,h,m,x=0,y=0,z=0){const k=w+'|'+h;let g=FLG.get(k);if(!g){g=new THREE.ConeGeometry(w*.62,h*1.25,5);FLG.set(k,g);}const o=new THREE.Mesh(g,m);o.position.set(x,y,z);return o;}
/* v4.65 osien pakkaus: rakenna ryhmä pienistä osista kerran ja yhdistä samaa materiaalia olevat (välimuistissa avaimella) → muutama piirtokutsu / esine */
const PKG=new Map();
function packG(key,build){let L=PKG.get(key);if(!L){const G=build();if(typeof zfightFix==='function')zfightFix(G,'pk|'+key);G.updateMatrixWorld(true);const M=new Map(),v=new THREE.Vector3(),n3=new THREE.Matrix3();
    G.traverse(o=>{if(!o.isMesh)return;let e=M.get(o.material);if(!e)M.set(o.material,e={P:[],N:[],U:[]});const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,p=g.attributes.position,q=g.attributes.normal,u=g.attributes.uv;n3.getNormalMatrix(o.matrixWorld);
      for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);e.P.push(v.x,v.y,v.z);v.fromBufferAttribute(q,i).applyMatrix3(n3).normalize();e.N.push(v.x,v.y,v.z);e.U.push(u?u.getX(i):0,u?u.getY(i):0);}});
    L=[...M].map(([m,e])=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(e.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(e.N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(e.U,2));g.userData.pk=key;return [m,g];});PKG.set(key,L);}
  const R=new THREE.Group();for(const [m,g] of L){const o=new THREE.Mesh(g,m);o.castShadow=!m.isMeshBasicMaterial;o.receiveShadow=true;R.add(o);}return R;}
function bx(w,h,d,m,x=0,y=0,z=0,shadow=true){const me=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);me.position.set(x,y,z);me.castShadow=shadow;me.receiveShadow=true;return me;}

// Laatikko, jonka tekstuuri-UV skaalataan mittoihin: lankkukuvio on kaikissa puuosissa yhtä harva kuin seinässä
// (u = pituus / G, v = korkeus / WH). Sivut: px,nx (u=syvyys,v=korkeus), py,ny (u=leveys,v=syvyys), pz,nz (u=leveys,v=korkeus).
function bxw(w,h,d,m,x=0,y=0,z=0,shadow=true){const geo=new THREE.BoxGeometry(w,h,d),uv=geo.attributes.uv,dim=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];
  for(let f=0;f<6;f++)for(let i=0;i<4;i++){const k=f*4+i;uv.setXY(k,uv.getX(k)*dim[f][0]/G,uv.getY(k)*dim[f][1]/(f===2||f===3?G:WH));}
  const me=new THREE.Mesh(geo,m);me.position.set(x,y,z);me.castShadow=shadow;me.receiveShadow=true;return me;}

/* merge helper for instanced scenery */
const _m4=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_s=new V3(),_p=new V3();
function part(g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){_e.set(rx,ry,rz);_q.setFromEuler(_e);return{g,c:new THREE.Color(color),m:new THREE.Matrix4().compose(new V3(x,y,z),_q.clone(),new V3(sx,sy,sz))};}
function mergeParts(parts){
  const pos=[],nor=[],col=[];
  for(const p of parts){let g=p.g.index?p.g.toNonIndexed():p.g.clone();g.applyMatrix4(p.m);const pa=g.attributes.position.array,na=g.attributes.normal.array;
    for(let i=0;i<pa.length;i++){pos.push(pa[i]);nor.push(na[i]);}
    const n=pa.length/3;for(let i=0;i<n;i++){const j=hash2(i,pos.length)*.12-.06;col.push(clamp(p.c.r+j,0,1),clamp(p.c.g+j,0,1),clamp(p.c.b+j,0,1));}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeBoundingSphere();if(parts.length<400)g.userData.mgP=parts;   /* v4.65 Mega-mallit (mega.js) parantavat osat yksitellen */return g;
}
const vcMat=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1});

/* ---------------- TERRAIN MESH ---------------- */
const terrainColors=new Float32Array(HN*HN*3);
// v1.00 maaston kärkien biomi ruohoa varten (indeksi GRASS_BIOMES-listaan, 255 = ei biomia)
const GRASS_BIOMES=['meadow','koivu','forest','suo','kangas','aarni','moor','tunturi','rakka','mountain','beach'],TBIOME=new Uint8Array(HN*HN).fill(255);
// v2.65 BIOMIEN SEKOITUS: pehmeät pinnat (maa, hiekka, niitty, metsänpohja, suo …) sekoittuvat keskenään; kivikot, vuoret, lumi (yli 33 m),
// jyrkät rinteet ja meri eivät (vuoren juuri pysyy terävänä). TSOFT = kärjen pehmeys 0/1.
const TSOFT=new Uint8Array(HN*HN),TBLEND_HARD=new Set(['mountain','rakka','peak','sea']);
const terrSoft=(b,h,sl)=>TBLEND_HARD.has(b)||h>33||sl>.75?0:1;
// v2.63 maaston väri pisteessä (sama kaava kärjille ja tiheämmälle väritykselle TFINE)
/* v4.22 käyttäjä: niityn ja koivikon (kartan vaaleimmat vihreät) maa noin 13 % tummempi (kaksi pyyntöä); heinänkärjet samoin (GRASS_DEF resources.js) */
const MEADOW_COL=[.33,.53,.20],KOIVU_COL=[.31,.515,.21];   // 3. vihreämpi sävy, sama kirkkaus (2.: .37/.52/.21 ja .35/.505/.22; 1.: .40/.56/.225 ja .375/.54/.235)
function terrCol(x,z,h,slope,b){b=b||biomeAt(x,z,h);let c;
    const n=(vnoise(x*.35,z*.35)-.5)*.1+(vnoise(x*.05,z*.05)-.5)*.08;
    if(b==='sea')c=[.42,.38,.28];
    else if(b==='beach')c=[.78,.7,.5];
    else if(b==='meadow')c=[MEADOW_COL[0]+n,MEADOW_COL[1]+n,MEADOW_COL[2]];   // v4.22 käyttäjä: vaaleimmat vihreät hieman tummemmiksi (ennen .43/.6/.24)
    else if(b==='forest')c=[.25+n,.42+n,.17];
    else if(b==='aarni')c=[.15+n*.6,.25+n*.6,.12];
    else if(b==='moor')c=[.36+n,.32+n,.3+n*.5];
    else if(b==='koivu')c=[KOIVU_COL[0]+n,KOIVU_COL[1]+n,KOIVU_COL[2]];   // v4.22 (ennen .4/.58/.25)                                            // v0.82 uudet biomit
    else if(b==='suo'){const w=vnoise(x*.22+5,z*.22-3);c=w>.6?[.17+n*.5,.2+n*.5,.13]:[.29+n,.33+n,.16];}  // mättäät + märät painanteet
    else if(b==='kangas')c=[.5+n,.53+n,.41+n*.5];                                        // vaalea jäkälä
    else if(b==='tunturi')c=[.44+n,.42+n,.27+n*.5];                                     // ruskehtava varvikko
    else if(b==='rakka')c=[.44+n,.44+n,.43+n];
    else c=[.48+n,.47+n,.44+n];
    if(h>33){const t=sstep(33,38,h);c=[lerp(c[0],.92,t),lerp(c[1],.94,t),lerp(c[2],.96,t)];}
    if(slope>.75&&b!=='sea'&&b!=='beach'){const t=sstep(.75,1.3,slope);c=[lerp(c[0],.45,t),lerp(c[1],.44,t),lerp(c[2],.41,t)];}
    if(h<0){const k=sstep(0,7,-h)*.7;c=[lerp(c[0],.09,k),lerp(c[1],.12,k),lerp(c[2],.14,k)];}   // v3.35 käyttäjä: merenpohja tummenee syvyyden mukaan (ei vaaleaa hiekkaa syvällä)
    if(Math.hypot(x-LOC.circle.x,z-LOC.circle.z)<13){c=[c[0]*.75,c[1]*.75,c[2]*.8];}
    if(Math.hypot(x-LOC.barrow.x,z-LOC.barrow.z)<10.5||barrowMound(x,z)>.2){c=[.33+n,.36+n,.22];}   // v2.43: myös kieleke portin takana
    return c;}
const terrainMesh=(function buildTerrain(){
  const pos=new Float32Array(HN*HN*3);
  for(let iz=0;iz<HN;iz++)for(let ix=0;ix<HN;ix++){
    const i=iz*HN+ix,x=-HALF+ix*GS,z=-HALF+iz*GS,h=HGT[i];
    pos[i*3]=x;pos[i*3+1]=h;pos[i*3+2]=z;
    const hx=HGT[iz*HN+Math.min(ix+1,GN)]-HGT[iz*HN+Math.max(ix-1,0)],hz=HGT[Math.min(iz+1,GN)*HN+ix]-HGT[Math.max(iz-1,0)*HN+ix];
    const slope=Math.hypot(hx,hz)/(GS*2);
    const b=biomeAt(x,z,h);{const bi=GRASS_BIOMES.indexOf(b);if(bi>=0&&!(b==='mountain'&&h>33))TBIOME[i]=bi;}
    const c=terrCol(x,z,h,slope,b);TSOFT[i]=terrSoft(b,h,slope);
    terrainColors[i*3]=c[0];terrainColors[i*3+1]=c[1];terrainColors[i*3+2]=c[2];
  }
  const idx=new Uint32Array(GN*GN*6);let k=0;
  for(let iz=0;iz<GN;iz++)for(let ix=0;ix<GN;ix++){const a=iz*HN+ix,b=a+HN,c=a+1,d=b+1;idx[k++]=a;idx[k++]=b;idx[k++]=c;idx[k++]=c;idx[k++]=b;idx[k++]=d;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(terrainColors,3));g.setIndex(new THREE.BufferAttribute(idx,1));g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1}));m.receiveShadow=true;scene.add(m);return m;
})();
/* v2.63 TIHEÄMPI MAASTON VÄRITYS: väri lasketaan F× tiheämmin (F = 2: 1 m välein, 701 × 701; F = 4: 0,5 m, 1401 × 1401) ja varjostin lisää
   kärkiväreihin eron (tarkka väri − kolmion kärkien interpolointi) tekstuurista lineaarisesti → värineliöt ja kolmiot eivät erotu. Verkko ja
   low poly -muoto ennallaan; muta ja kaivaminen muokkaavat kärkivärejä kuten ennen (ero lisätään päälle). Laskenta taustalla ~12 ms paloissa.
   Taso: esiasetus High+ ja Ultra = 2× (SET.terrFine); Extra-grafiikka (SET.terrFineX) 4× / 8×: 8× = 4×-tekstuuri + varjostimen
   hieno värivaihtelu 0,25 m välein (koko saaren 8×-tekstuuri veisi ~125 Mt muistia). 16× poistettu v2.65 (käyttäjä); 8× kysyy varmistuksen. */
/* v2.65 biomien sekoitus (SET.biomeBlend 0–3): kärkivärien sumennus peitteellä (vain pehmeät naapurit, TSOFT), säde BLEND_R kärkeä (2 m välein).
   Raakavärit TCOL_RAW talteen; tulos kärkiväreihin (muta säilyy: resources.js TCOL0 + mudSet), tiheämmän värityksen pohja TFINE.base ja ero
   heikennetään pehmeillä pinnoilla BLEND_FK (muuten tarkka väri toisi terävät rajat takaisin). */
const TCOL_RAW=terrainColors.slice(),BLEND_R=[0,1,2,4],BLEND_FK=[0,.35,.6,.85];let blendLvl=-1;
function blendApply(lv){lv=clamp(lv|0,0,3);if(lv===blendLvl)return;blendLvl=lv;const r=BLEND_R[lv],N=HN,out=TCOL_RAW.slice();
  if(r>0){const tmp=new Float32Array(out.length);
    for(let pass=0;pass<2;pass++){const src=pass?tmp:TCOL_RAW,dst=pass?out:tmp;
      for(let z=0;z<N;z++)for(let x=0;x<N;x++){const i=z*N+x;if(!TSOFT[i]){for(let k=0;k<3;k++)dst[i*3+k]=src[i*3+k];continue;}let s0=0,s1=0,s2=0,n=0;
        for(let d=-r;d<=r;d++){const xx=pass?x:x+d,zz=pass?z+d:z;if(xx<0||zz<0||xx>=N||zz>=N)continue;const j=zz*N+xx;if(!TSOFT[j])continue;const w=r+1-Math.abs(d);s0+=src[j*3]*w;s1+=src[j*3+1]*w;s2+=src[j*3+2]*w;n+=w;}
        dst[i*3]=s0/n;dst[i*3+1]=s1/n;dst[i*3+2]=s2/n;}}}
  terrainColors.set(out);TFINE.base=out.slice();
  if(typeof TCOL0!=='undefined'){TCOL0.set(out);for(let i=0;i<MUD.length;i++)if(MUD[i]>0)mudSet(i,MUD[i]);if(FT_P.length)ftRecolor();}
  terrainMesh.geometry.attributes.color.needsUpdate=true;if(typeof grassDirty!=='undefined')grassDirty=true;
  if(TFINE.F&&(TFINE.done||TFINE.busy)){TFINE.re=true;terrFineBuild(TFINE.F);}}   /* v2.68: uudelleenlaskenta, vanha väritys näkyy kunnes uusi valmis */
const TFINE={F:0,want:0,N:0,tex:null,data:null,row:0,done:false,busy:false,base:terrainColors.slice(),
  u:{tFine:{value:null},uFine:{value:0},uFN:{value:1},uFS:{value:1},uDet:{value:0}}};
// v2.65 tarkan maanmuokkauksen maski: karkeaa maastoa ei piirretä lohkoissa, joilla on oma tarkka laikku (FT_IDX); laikkujen materiaali ilman maskia
/* v2.88 FT_SEAM: laikkuryhmän ulkoreunalla karkea maasto jää piirtoon FT_SEAM m:n kaistalta (päällekkäin laikun reunan kanssa, sama korkeus) –
   ennen kahden verkon yhteiseen reunaan jäi pikselin aukkoja, joista taivas/sumu näkyi kellertävänä pisteviivana muokatun alueen ympärillä. */
const FT_SEAM=.04,FT_SEAM_PX=1.6;   /* v4.65: kaista vähintään FT_SEAM_PX pikseliä kaikilla etäisyyksillä. Ennen reunapikseli poistui kokonaan, vaikka vain osa siitä oli laikun puolella → taivas näkyi läpi (sinertävä katkoviiva, KORJAUKSET 250) */
const FTM=(function(){const d=new Uint8Array(FT_CN*FT_CN*4),t=new THREE.DataTexture(d,FT_CN,FT_CN,THREE.RGBAFormat,THREE.UnsignedByteType);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return {d,t,u:{value:t}};})();
/* v3.61 KALMANUMMEN PARANTUMINEN (ending.js moorHealSet): nummen maski tMoor (kärkiruudukko HN × HN, reuna sumennettu 2 × säde 3) ja uHeal 0–1 →
   nummen maa vaalenee ja muuttuu tummanvihreäksi varjostimessa (kärkivärit ja tallennus ennallaan; flags.moorHeal pysyvä). */
/* v4.90 purkauksen valorintama: kirkas reuna aallon kärjessä, perässä hiipuvat juovat (d = matka aallon reunasta, vihreä sama kuin valopatsaassa) */
const GLO_GLSL='vec3 gloW(vec2 w,float d){float e=d>0.?exp(-d*1.5):exp(d*.2);if(e<.01)return vec3(0.);float n=tfN(w*1.15),v=1.-abs(n*2.-1.);v=smoothstep(.72,.98,v)*.9+smoothstep(.35,.9,tfN(w*.32+9.))*.35;return vec3(.09,.74,.4)*uGlo*(exp(-abs(d)*1.1)*(.45+.7*n)+e*v*.8);}';
const HEAL_U=(function(){const N=HN,mi=GRASS_BIOMES.indexOf('moor');let a=new Float32Array(N*N),b=new Float32Array(N*N);for(let i=0;i<N*N;i++)a[i]=TBIOME[i]===mi&&HGT[i]>.2?1:0;
  for(let pass=0;pass<4;pass++){const hz=pass%2===0;for(let z=0;z<N;z++)for(let x=0;x<N;x++){let s=0,n=0;for(let d=-3;d<=3;d++){const xx=hz?x+d:x,zz=hz?z:z+d;if(xx<0||zz<0||xx>=N||zz>=N)continue;s+=a[zz*N+xx];n++;}b[z*N+x]=s/n;}const t=a;a=b;b=t;}
  const d=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){d[i*4]=Math.round(clamp(a[i]*1.4-.2,0,1)*255);d[i*4+3]=255;}
  const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat,THREE.UnsignedByteType);t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;
  return {uHeal:{value:0},tMoor:{value:t},uGreyR:{value:-1e4},uAltar:{value:new THREE.Vector2(LOC.circle.x,LOC.circle.z)},uGlo:{value:0}};})();   // v4.90 uGlo: purkauksen valorintama maassa (circlefx.js, vain Mega ja Giga; muuten 0)  v3.89 uGreyR: harmaa aalto alttarilta (cycle.js)
function terrHook(mask){return sh=>{Object.assign(sh.uniforms,TFINE.u,HEAL_U,{uSeB:SEA_B1,uSnK:SNW.K,tSnC:SNW.T,uSnC:SNW.U,tFtMask:FTM.u,uFtOn:{value:mask?1:0}});
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vTW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvTW=position.xz;');
  sh.fragmentShader=sh.fragmentShader.replace('void main() {',`void main() {\n  if(uFtOn>.5){vec2 cc=(vTW+vec2(${HALF.toFixed(1)}))/${(GS*FT_CS).toFixed(4)},ci=floor(cc),cf=cc-ci;vec2 fw=fwidth(cc)*${FT_SEAM_PX.toFixed(1)};float ee=clamp(max(fw.x,fw.y),${(FT_SEAM/(GS*FT_CS)).toFixed(5)},.12);if(texture2D(tFtMask,(ci+.5)/${FT_CN.toFixed(1)}).r>.5){bool kp=false;
    if(cf.x<ee&&texture2D(tFtMask,(ci+vec2(-.5,.5))/${FT_CN.toFixed(1)}).r<.5)kp=true;if(cf.x>1.-ee&&texture2D(tFtMask,(ci+vec2(1.5,.5))/${FT_CN.toFixed(1)}).r<.5)kp=true;
    if(cf.y<ee&&texture2D(tFtMask,(ci+vec2(.5,-.5))/${FT_CN.toFixed(1)}).r<.5)kp=true;if(cf.y>1.-ee&&texture2D(tFtMask,(ci+vec2(.5,1.5))/${FT_CN.toFixed(1)}).r<.5)kp=true;if(!kp)discard;}}`).replace('#include <common>','#include <common>\nuniform vec4 uSeB;'+SNK_GLSL+SEA_GLSL+SNW_GLSL+'\nuniform sampler2D tFine,tFtMask,tMoor;uniform float uFine,uFN,uFS,uDet,uFtOn,uHeal,uGreyR,uGlo;uniform vec2 uAltar;varying vec2 vTW;\nfloat tfH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\nfloat tfN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(tfH(i),tfH(i+vec2(1,0)),f.x),mix(tfH(i+vec2(0,1)),tfH(i+vec2(1,1)),f.x),f.y);}\n'+GLO_GLSL)
    .replace('#include <color_fragment>',`#ifdef USE_COLOR
  vec3 tcol=vColor;if(uFine>.5){vec2 fu=((vTW+vec2(${HALF.toFixed(1)}))/uFS+.5)/uFN;tcol+=(texture2D(tFine,fu).rgb-.5)*.5;
    if(uDet>0.)tcol*=1.+(tfN(vTW*uDet)-.5)*.09+(tfN(vTW*uDet*2.3+17.)-.5)*.05;}
  if(uHeal>0.){float hw=texture2D(tMoor,((vTW+vec2(${HALF.toFixed(1)}))/${GS.toFixed(4)}+.5)/${HN.toFixed(1)}).r*uHeal*clamp((distance(vTW,uAltar)-uGreyR)/14.,0.,1.);if(hw>0.){float hL=dot(tcol,vec3(.3333));
    tcol=mix(tcol,vec3(.22,.37,.15)*(.82+hL*.55)*(.9+.2*tfN(vTW*.31)+.08*tfN(vTW*1.7+5.)),hw);}}   /* v3.61 parantunut nummi */
  diffuseColor.rgb*=tcol;
#endif
${SEA_TERR}
if(uGlo>0.)totalEmissiveRadiance+=gloW(vTW,distance(vTW,uAltar)-uGreyR);`);};};
terrainMesh.material.onBeforeCompile=terrHook(true);
terrainMesh.material.customProgramCacheKey=()=>'terrFine';
function terrFineRows(ms){const F=TFINE.F,N=TFINE.N,D=TFINE.data,B=TFINE.base,hs=GS/F,H=(x,z)=>terrainH(x,z),v=(ix,iz,k)=>B[(Math.min(iz,GN)*HN+Math.min(ix,GN))*3+k],t0=performance.now();
  while(TFINE.row<N&&performance.now()-t0<ms){const jz=TFINE.row++,iz=Math.floor(jz/F),fz=(jz%F)/F,z=-HALF+jz*hs;
    for(let jx=0;jx<N;jx++){const ix=Math.floor(jx/F),fx=(jx%F)/F,x=-HALF+jx*hs,o=(jz*N+jx)*4;
      if(!fx&&!fz){D[o]=D[o+1]=D[o+2]=128;D[o+3]=255;continue;}
      const h=H(x,z),sl=Math.hypot(H(x+GS,z)-H(x-GS,z),H(x,z+GS)-H(x,z-GS))/(GS*2),bb=biomeAt(x,z,h),c=terrCol(x,z,h,sl,bb),lo=fx+fz<=1,dk=1-(terrSoft(bb,h,sl)?BLEND_FK[Math.max(0,blendLvl)]:0);
      for(let k=0;k<3;k++){const c0=lo?v(ix,iz,k)+fx*(v(ix+1,iz,k)-v(ix,iz,k))+fz*(v(ix,iz+1,k)-v(ix,iz,k))   /* kolmio a,b,c (lävistäjä b–c) */
          :v(ix+1,iz+1,k)+(1-fx)*(v(ix,iz+1,k)-v(ix+1,iz+1,k))+(1-fz)*(v(ix+1,iz,k)-v(ix+1,iz+1,k));
        D[o+k]=Math.round(clamp((c[k]-c0)*dk*2+.5,0,1)*255);}D[o+3]=255;}}   /* v2.65 dk: sekoitus heikentää eroa pehmeillä pinnoilla */
  return TFINE.row>=N;}
/* v2.68 kaksoispuskuri: biomien sekoituksen vaihto (TFINE.re) laskee saman tason uudelleen niin, että vanha tekstuuri (myös 8×:n hieno vaihtelu uDet)
   pysyy näkyvissä, kunnes uusi on valmis – ennen väritys katosi koko laskennan ajaksi (4×/8×: useita sekunteja). */
function terrFineBuild(F){const re=TFINE.re;TFINE.re=false;if(!re&&TFINE.F===F&&(TFINE.done||TFINE.busy))return;const keep=re&&TFINE.F===F&&!!TFINE.tex;
  TFINE.F=F;TFINE.N=GN*F+1;TFINE.row=0;TFINE.done=false;if(!keep){TFINE.u.uFine.value=0;if(TFINE.tex){TFINE.tex.dispose();TFINE.tex=null;}}TFINE.data=new Uint8Array(TFINE.N*TFINE.N*4);const tok=TFINE.tok=(TFINE.tok|0)+1;TFINE.busy=true;
  const step=()=>{if(tok!==TFINE.tok)return;if(terrFineRows(12)){const N=TFINE.N,old=TFINE.tex,t=TFINE.tex=new THREE.DataTexture(TFINE.data,N,N,THREE.RGBAFormat,THREE.UnsignedByteType);
      t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;
      TFINE.u.tFine.value=t;if(old&&old!==t)old.dispose();TFINE.u.uFN.value=N;TFINE.u.uFS.value=GS/F;TFINE.done=true;TFINE.busy=false;terrFineSet(TFINE.want);return;}setTimeout(step,0);};step();}
// level: 0 = pois, 2, 4, 8 (8 käyttää 4×-tekstuuria + hienoa vaihtelua; 16× poistettu v2.65)
function terrFineSet(level){level=+level||0;TFINE.want=level;if(!level){TFINE.u.uFine.value=0;return;}const F=level>=4?4:2;
  if(TFINE.F!==F||!(TFINE.done||TFINE.busy)){terrFineBuild(F);return;}if(!TFINE.done)return;
  TFINE.u.uDet.value=level>=8?4:0;TFINE.u.uFine.value=1;}   // v2.65: 16× poistettu (käyttäjä)
/* ---------------- VESI (v2.18) ----------------
   Vedenpinta on oma varjostin: syvyys luetaan maaston korkeuskartasta (WATER_DEP, 1 tekseli / maaston kärki), joten vesi on matalassa
   läpinäkyvä ja sinertävä, tummuu yli 2 m syvyydessä ja häipyy rantaviivalla (ei välkkyvää leikkausviivaa maaston kanssa). Pinta heijastaa
   taivaan (Fresnel) ja auringon. Aallot: 3 siniaaltoa (WV), korkeus tuulen mukaan (tyyni ~7 cm, myrsky ~1,3 m), vaimenevat matalassa ja
   kaukana. Samat aallot JS:ssä (waveAt) pelaajan kellumiseen. Verkko seuraa kameraa (tiheä keskellä, harva reunoilla). Vaahto: rantamaininki
   ja myrskyn vaahtopäät vain asetuksella SET.waterFx (Medium+). */
const WATER_DEP=(function(){const d=new Uint8Array(HN*HN*4);const t=new THREE.DataTexture(d,HN,HN,THREE.RGBAFormat,THREE.UnsignedByteType);
  t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.flipY=false;return t;})();
function waterDepSet(i){const dep=clamp(-HGT[i]+1,0,64);WATER_DEP.image.data[i*4]=Math.round(Math.sqrt(dep/64)*255);}
for(let i=0;i<HN*HN;i++)waterDepSet(i);WATER_DEP.needsUpdate=true;
const WV={a:.07,K:[.2856,.4833,.8976],S:[1.674,2.177,2.967],D:[[.8,.6],[-.45,.89],[.96,-.28]],W:[.62,.38,0],ph:[0,0,0]};
// Aallon korkeus pisteessä (m, suhteessa vedenpintaan). Vaimenee rannan matalikossa kuten varjostimessa.
function waveAt(x,z){const dep=water.position.y-terrainH(x,z),a=WV.a*sstep(.2,7,dep);if(a<.001)return 0;let h=0;
  for(let i=0;i<3;i++){const D=WV.D[i];h+=WV.W[i]*Math.sin((D[0]*x+D[1]*z)*WV.K[i]+WV.ph[i]);}return a*h;}
const WATER_U=Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{uDep:{value:WATER_DEP},uPh:{value:new THREE.Vector3()},uAmp:{value:.07},uFar:{value:260},
  uSun:{value:new THREE.Vector3(0,1,0)},uSunC:{value:new THREE.Color(1,1,1)},uAmbC:{value:new THREE.Color(.5,.5,.5)},uRef:{value:null},uRefM:{value:new THREE.Matrix4()},uRefK:{value:0},uGold:{value:new THREE.Vector4(1,.7,.4,0)},   /* v4.72 Giga: peilikuva vedessä (megafx.js); v4.87 uGold = auringon kimallus (shore.js), 0 = ei mitään */uSkyTop:{value:new THREE.Color(0x3d6fa8)},uSkyHor:{value:new THREE.Color(0x8fbfe0)},
  uShal:{value:new THREE.Color(0x2f8f8c)},uDeep:{value:new THREE.Color(0x06222e)},uFoam:{value:0},uCap:{value:0},uT:{value:0},uSmooth:{value:0},uW:{value:new THREE.Vector3(.62,.38,0)}});
const WATER_GLSL=`uniform sampler2D uDep;uniform vec3 uPh,uW;uniform float uAmp;
  const float WH=${HALF.toFixed(1)},WGS=${GS.toFixed(4)},WHN=${HN.toFixed(1)};
  float wDep(vec2 p){vec2 uv=((p+WH)/WGS+.5)/WHN;float e=texture2D(uDep,uv).r;return e*e*64.-1.;}
  vec3 wWave(vec2 p,float a){vec2 D1=vec2(.8,.6),D2=vec2(-.45,.89),D3=vec2(.96,-.28);
    float f1=dot(D1,p)*${WV.K[0]}+uPh.x,f2=dot(D2,p)*${WV.K[1]}+uPh.y,f3=dot(D3,p)*${WV.K[2]}+uPh.z;
    float h=a*(uW.x*sin(f1)+uW.y*sin(f2)+uW.z*sin(f3));vec2 g=a*(uW.x*${WV.K[0]}*cos(f1)*D1+uW.y*${WV.K[1]}*cos(f2)*D2+uW.z*${WV.K[2]}*cos(f3)*D3);return vec3(h,g);}`;
/* Kameraa seuraava ruudukko (±1300 m), tiheä keskellä ja harva reunoilla. Tilat (v2.20): 'low' = low poly -vesi (oletus, 64×64, solu 2,8 m,
   ~4 200 kärkeä), 'hq' = realistinen vesi (96×96, 1,25 m, ~9 400), 'mega' = Mega-aallot (160×160, 1,125 m, ~26 000). Realistinen vesi ja Mega
   ovat Extra-grafiikassa (eivät kuulu esiasetuksiin). Askel userData.st = keskisolun koko (kameran seuranta). */
function waterGeo(mode){const mega=mode==='mega',N=mega?160:mode==='hq'?96:64,A=mega||mode==='low'?90:60,R=1300,v=[],idx=[],f=u=>Math.sign(u)*(A*Math.abs(u)+(R-A)*Math.abs(u)**4);
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)v.push(f(i/N*2-1),0,f(j/N*2-1));
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;idx.push(a,b,a+1,a+1,b,b+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(idx);g.userData.st=2*A/N;g.userData.mode=mode;g.userData.mega=mega;return g;}
function waterMat(low){return new THREE.ShaderMaterial({uniforms:WATER_U,transparent:true,fog:true,side:THREE.DoubleSide,defines:low?{LOWPOLY:1}:{},extensions:{derivatives:true},
    vertexShader:WATER_GLSL+`uniform float uFar;varying vec3 vW;varying vec2 vG;varying float vH;
      #include <fog_pars_vertex>
      void main(){vec4 w=modelMatrix*vec4(position,1.);float d=wDep(w.xz);float dist=length(w.xz-cameraPosition.xz);
        float a=uAmp*smoothstep(.2,7.,d)*(1.-smoothstep(uFar*.45,uFar,dist));vec3 wv=wWave(w.xz,a);w.y+=wv.x;vW=w.xyz;vG=wv.yz;vH=wv.x/max(uAmp,.02);
        vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:WATER_GLSL+`uniform vec3 uSun,uSunC,uAmbC,uSkyTop,uSkyHor,uShal,uDeep;uniform float uFoam,uCap,uT,uSmooth,uRefK,uRgN,uRgR;uniform vec4 uRg[14],uGold;uniform sampler2D uRef;uniform mat4 uRefM;varying vec3 vW;varying vec2 vG;varying float vH;
      #include <fog_pars_fragment>
      float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
      void main(){float d=wDep(vW.xz);vec3 V=normalize(cameraPosition-vW);float cd=length(cameraPosition-vW);
        vec2 g=vG;
        #ifndef LOWPOLY
        float rk=(1.-smoothstep(25.,120.,cd))*(.05+uAmp*.08);
        vec2 rp=vW.xz*.55+vec2(uT*.35,uT*.22),rq=vW.xz*.9-vec2(uT*.28,-uT*.31);
        vec2 rg=vec2(vn(rp+vec2(.5,0.))-vn(rp-vec2(.5,0.)),vn(rp+vec2(0.,.5))-vn(rp-vec2(0.,.5)))+.6*vec2(vn(rq+vec2(.5,0.))-vn(rq-vec2(.5,0.)),vn(rq+vec2(0.,.5))-vn(rq-vec2(0.,.5)));
        g+=rg*rk;
        #endif
        vec3 N=normalize(vec3(-g.x,1.,-g.y));
        #ifdef LOWPOLY
        N=normalize(cross(dFdx(vW),dFdy(vW)));if(N.y<0.)N=-N;   /* tasaiset tahkot */
        #endif
        /* v4.74 Giga (gigaact.js): renkaat liikkujista ja läiskähdyksistä sekä sadepisaroista; tavallisesti 0 = ei mitään */
        if(uRgN+uRgR>0.){vec2 rn=vec2(0.);if(uRgN>0.)for(int i=0;i<14;i++){vec4 R0=uRg[i];if(R0.z>3.4)continue;vec2 q=vW.xz-R0.xy;float l=length(q),f=R0.z*1.25+.12,w=.16+R0.z*.12,e=(l-f)/w;if(abs(e)>4.)continue;rn+=q/max(l,.02)*sin((l-f)*mix(26.,11.,clamp(R0.z*.4,0.,1.)))*exp(-e*e*.45)*R0.w*(1.-R0.z/3.4)*.62;}
          if(uRgR>0.&&cd<34.)for(int i=0;i<3;i++){vec2 q=vW.xz*(1.15+float(i)*.62)+float(i)*5.3,c0=floor(q);float t0=uT*1.25+hs(c0+float(i)*9.1),k0=floor(t0),a0=t0-k0;vec2 f0=fract(q)-.5-(vec2(hs(c0+k0*3.3),hs(c0+k0*7.7))-.5)*.55;float l=length(f0),b0=l-a0*.42;rn+=normalize(f0+1e-3)*sin(b0*58.)*(1.-smoothstep(0.,.08,abs(b0)))*(1.-a0)*(1.-a0)*min(uRgR,1.)*.55*(1.-cd/34.);}
          N=normalize(N+vec3(-rn.x,0.,-rn.y));}
        float shore=smoothstep(0.,.35,d);
        if(!gl_FrontFacing){vec3 up=mix(uShal*1.7,uSkyHor,.25)*(uAmbC+uSunC*.35);float ct=clamp(dot(-V,N),0.,1.),w=smoothstep(.52,.74,ct);   /* v4.74: ylhäällä (ikkuna w) pinnan läpi näkee – sama peitto kaikilla grafiikoilla */
          #ifndef LOWPOLY
          /* v4.74 pinta alta: taivas näkyy vain ylhäällä (kokonaisheijastus), viistosti pinta heijastaa tummaa vettä; aallot välkkyvät reunalla */
          {float sh=pow(clamp(vn(vW.xz*1.3+uT*.5)*vn(vW.xz*2.1-uT*.4)*2.2,0.,1.),2.);vec3 L=uAmbC+uSunC*.35;
           vec3 tir=mix(uShal,uDeep,.42)*L*(.95+sh*.5),win=mix(uShal*1.25,mix(uSkyHor,uSkyTop,ct*ct),.55)*L*(1.+sh*.35);up=mix(tir,win,w)+uSunC*pow(max(dot(-V,normalize(uSun)),0.),60.)*w*.5;}
          #endif
          float wa=1.-.5*smoothstep(.52,.74,clamp(-V.y,0.,1.));
          gl_FragColor=vec4(max((up-fogColor*(1.-wa))/wa,vec3(0.)),wa);   /* tyhjän taivaan kohdalla sävy ennallaan, pinnan takana olevat kohteet näkyvät läpi */
          #include <fog_fragment>
          return;}
        float nv=max(dot(N,V),0.),fres=.02+.98*pow(1.-nv,5.);
        float vy=max(V.y,.1),path=max(d,0.)/vy;
        float alpha=1.-exp(-path*.85);   /* v3.35 käyttäjä: vesi samenee syvyyden mukaan – pohja ja sen terävät varjot häipyvät jo 2–3 m:ssä (ennen .5) */
        float dk=smoothstep(1.5,12.,d);   /* syvän veden väri ja peitto jo ~12 m:ssä (ennen 22 m) */
        #ifdef LOWPOLY
        if(uSmooth<.5)dk=floor(dk*5.+.5)/5.;   /* väri portaittain; v2.63 Extra: pehmeä rantavärin vaihtuminen (uSmooth) */
        #endif
        vec3 lit=uAmbC+uSunC*max(uSun.y,0.)*.55;
        vec3 body=mix(uShal,uDeep,clamp(dk+(1.-exp(-path*.08))*.35,0.,1.))*lit;
        alpha=clamp(mix(alpha,.995,dk),0.,.995);
        vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 sky=mix(uSkyHor,uSkyTop,pow(clamp(R.y,0.,1.),.55));
        if(uRefK>0.){vec4 rq=uRefM*vec4(vW.x,0.,vW.z,1.);vec2 ru=rq.xy/rq.w*.5+.5+N.xz*vec2(.35,.5)*(.25+.75*nv);vec2 re=min(ru,1.-ru);sky=mix(sky,texture2D(uRef,clamp(ru,.002,.998)).rgb,uRefK*smoothstep(-.02,.04,min(re.x,re.y)));fres=mix(fres,.05+.95*pow(1.-nv,3.6),uRefK);}
        float sr=max(dot(R,normalize(uSun)),0.);vec3 spec=uSunC*(pow(sr,260.)*2.5+pow(sr,40.)*.18)*step(0.,uSun.y);
        #ifdef LOWPOLY
        body*=.82+.3*max(dot(N,normalize(uSun)),0.)*step(0.,uSun.y);spec*=.35;fres*=.6;
        #endif
        vec3 col=mix(body,sky,fres*.85)+spec;
        /* v4.87 kultainen kimallus: tie aurinkoa kohti, lähellä leveä, kaukana kapea; välkkyy aaltojen tahdissa */
        if(uGold.w>0.){vec2 gd=normalize(vW.xz-cameraPosition.xz);float ga=max(dot(gd,normalize(uSun.xz)),0.),gw=mix(16.,130.,smoothstep(2.,150.,cd)),gz=pow(ga,gw),gc=9./(5.+cd*.28);
          vec2 gp=vW.xz*gc;float gs=vn(gp*1.9+vec2(uT*1.3,uT*.6))*vn(gp*4.3-vec2(uT*1.9,-uT*1.1)),gt=smoothstep(.3,.62,gs);col+=uGold.rgb*uGold.w*gz*(gt*1.55+.13+.12*smoothstep(60.,240.,cd))*smoothstep(.2,1.4,d);}
        alpha=max(alpha,fres*.8);
        float n1=vn(vW.xz*.12);
        float foam=0.;
        float edge=(1.-smoothstep(.04,.3,d))*smoothstep(-.02,.06,d);
        foam+=edge*(.25+.25*sin(uT*1.3+n1*9.))*(.4+uFoam*.6);
        if(uFoam>0.){float sh=1.-smoothstep(.15,1.6,d);float come=smoothstep(.35,.75,sin(uT*.42+n1*5.)*.5+.5);
          float ln=smoothstep(.72,.97,sin(d*4.2-uT*1.7+n1*6.)*.5+.5)*sh*smoothstep(.03,.2,d)*come;
          foam+=ln*.65*uFoam;
          if(uCap>0.)foam+=uCap*smoothstep(.45,.9,vH)*smoothstep(.45,.85,vn(vW.xz*.35+uT*.15))*smoothstep(3.,8.,d);}
        foam=clamp(foam,0.,1.);col=mix(col,vec3(.92,.95,.96)*(lit*.8+.2),foam);alpha=max(alpha,foam*.9);
        alpha*=shore;
        gl_FragColor=vec4(col,alpha);
        #include <fog_fragment>
      }`});}
const WATER_MATS={low:null,hq:null};
const water=(function(){WATER_MATS.low=waterMat(true);const w=new THREE.Mesh(waterGeo('low'),WATER_MATS.low);w.frustumCulled=false;w.renderOrder=-1;scene.add(w);return w;})();
/* v2.20: veden tila asetuksista (applyGfx): low poly (oletus) / realistinen (SET.waterHQ) ja Mega-verkko (SET.waterMega). Low poly -tilassa
   lyhyin aalto (λ 7 m) pois, koska harva verkko ei toista sitä (WV.W ja uW samat → waveAt vastaa pintaa). */
function waterApply(){const hq=!!SET.waterHQ,mode=SET.waterMega?'mega':hq?'hq':'low';
  if(water.geometry.userData.mode!==mode){const og=water.geometry;water.geometry=waterGeo(mode);og.dispose();}
  const k=hq||typeof megaLvl==='function'&&megaLvl()>=2?'hq':'low';   /* v4.72 Mega: realistinen pinta, aallot (waveAt) ennallaan */if(!WATER_MATS[k])WATER_MATS[k]=waterMat(k==='low');if(water.material!==WATER_MATS[k])water.material=WATER_MATS[k];
  WV.W=hq?[.55,.3,.15]:[.62,.38,0];WATER_U.uW.value.set(WV.W[0],WV.W[1],WV.W[2]);WATER_U.uSmooth.value=SET.waterSmooth?1:0;}   // v2.63
/* Merenpohja maastoverkon ulkopuolella (maailman raja on nyt kauempana kuin maasto ±HALF). */
const seaFloor=new THREE.Mesh(new THREE.PlaneGeometry(2800,2800).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:0x4a5048}));seaFloor.position.y=SEA_FLOOR-2;scene.add(seaFloor);
const stars=(function(){const g=new THREE.BufferGeometry(),p=[];const r=mulberry32(5);for(let i=0;i<700;i++){const u=r()*TAU,v=r()*.9+.05;p.push(Math.cos(u)*Math.sin(Math.acos(1-v))*400,(1-v)*400,Math.sin(u)*Math.sin(Math.acos(1-v))*400);}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xdde8ff,size:1.6,sizeAttenuation:false,transparent:true,opacity:0,fog:false}));scene.add(m);return m;})();
/* v4.34 käyttäjä ("kuu on kauhean näköinen, tee uudelleen ja sen ulkonäkö eri tilanteissa"): ennen harmaa pallo satunnaisilla läiskillä,
   vaihe vain himmensi. Nyt kameraan päin kääntyvä kiekko (varjostin):
   - pinta MOON_TEX: meret (fbm, tummat laajat alueet), kraatterit (tumma pohja + valoisa reuna) ja muutama sädekraatteri, reunan tummuminen;
   - vaihe = oikea valaistu osa (moonTick: 8 päivän kierto kuten moonPhase), pehmeä varjoraja, pimeällä puolella haalea maanheijaste MOON_EARTH;
   - esikerrottu sekoitus: valaistu osa peittää taivaan, pimeä puoli vain lisää maanheijasteen (yöllä) – ei tummaa kiekkoa hämärän
     taivaalla; päivällä valaistu osa hieman läpikuultava (uDay);
   - matalalla lämmin sävy ja himmeämpi (ilmakehä), korkealla viileän valkoinen; selkeänä yönä pehmeä hehku (lapsi moon.userData.halo,
     additiivinen), utuisella säällä hehku laajempi ja kuu himmeämpi. Kaksi neliötä = ei suorituskykyvaikutusta → kaikilla esiasetuksilla. */
const MOON_R=12,MOON_Q=1.12,MOON_EARTH=.075,MOON_HALO_S=7,MOON_HALO_A=.32;
const MOON_TEX=(function(){const S=256,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),im=g.createImageData(S,S),D=im.data,A=new Float32Array(S*S);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S,v=y/S;const m=sstep(.5,.62,fbm(u*3.1+11,v*3.1+4,5)),f=fbm(u*22,v*22,3);A[y*S+x]=.94-.3*m-.08*(f-.5)*2;}
  const r=mulberry32(7331);
  for(let i=0;i<46;i++){const cx=r()*S,cy=r()*S,cr=2+Math.pow(r(),2.2)*15;for(let y=Math.max(0,cy-cr*1.4|0);y<Math.min(S,cy+cr*1.4+1);y++)for(let x=Math.max(0,cx-cr*1.4|0);x<Math.min(S,cx+cr*1.4+1);x++){
      const d=Math.hypot(x-cx,y-cy)/cr;if(d>1.4)continue;const k=y*S+x,side=((x-cx)-(y-cy))/cr;
      if(d<.85)A[k]-=.1*(1-d/.85)+.04*side;else if(d<1.15)A[k]+=.09*(1-Math.abs(d-1)/.15)*(.6-.4*side);}}
  for(let i=0;i<3;i++){const cx=r()*S,cy=r()*S,n=9+(r()*6|0);for(let j=0;j<n;j++){const a=r()*TAU,L=20+r()*45;for(let t=3;t<L;t+=.7){const x=cx+Math.cos(a)*t|0,y=cy+Math.sin(a)*t|0;if(x>=0&&y>=0&&x<S&&y<S)A[y*S+x]+=.07*(1-t/L);}}
    for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){const X=cx+x|0,Y=cy+y|0;if(X>=0&&Y>=0&&X<S&&Y<S&&x*x+y*y<=9)A[Y*S+X]+=.12;}}
  for(let k=0;k<S*S;k++){const v=Math.round(clamp(A[k],0,1)*255);D[k*4]=D[k*4+1]=D[k*4+2]=v;D[k*4+3]=255;}g.putImageData(im,0,0);
  const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;return t;})();
const moon=(function(){const U={uTex:{value:MOON_TEX},uL:{value:new THREE.Vector3(0,0,1)},uTint:{value:new THREE.Color(1,.99,.95)},uDay:{value:0},uA:{value:1},uEarth:{value:MOON_EARTH}};
  const m=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:true,fog:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,   /* esikerrottu: valaistu osa peittää, pimeä puoli vain lisää maanheijasteen (ei tummenna taivasta) */
    vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform sampler2D uTex;uniform vec3 uL,uTint;uniform float uDay,uA,uEarth;varying vec2 vU;void main(){vec2 p=(vU-.5)*2.*'+MOON_Q.toFixed(3)+';float r=length(p);float e=1.-smoothstep(.975,1.025,r);if(e<.004)discard;'+
      'vec3 N=vec3(p,sqrt(max(0.,1.-r*r)));float alb=mix(texture2D(uTex,p*.47+.5).r,.9,.45*uDay);float limb=mix(.72,1.,pow(N.z,.45));float lit=smoothstep(-.05,.16,dot(N,normalize(uL)));'+
      'vec3 cl=uTint*alb*limb*mix(1.06,1.22,uDay);vec3 ce=uTint*alb*uEarth*(1.-uDay);float A=e*uA*lit*mix(1.,.8,uDay);vec3 col=cl*A+ce*e*uA*(1.-lit);gl_FragColor=vec4(col,A);}'});
  m.color=U.uTint.value;   /* yhteensopivuus: vanha koodi asetti material.color */
  const d=new THREE.Mesh(new THREE.PlaneGeometry(MOON_R*MOON_Q*2,MOON_R*MOON_Q*2),m);d.renderOrder=-6;d.frustumCulled=false;
  const hm=new THREE.ShaderMaterial({uniforms:{uTint:U.uTint,uH:{value:0},uW:{value:1}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,
    vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform vec3 uTint;uniform float uH,uW;varying vec2 vU;void main(){float r=length(vU-.5)*2.*'+MOON_HALO_S.toFixed(1)+'/uW;float g=(exp(-r*1.9)*.55+exp(-r*5.)*.45)*(1.-smoothstep(1.,'+MOON_HALO_S.toFixed(1)+',r))*uH;if(g<.002)discard;gl_FragColor=vec4(uTint*vec3(.82,.88,1.)*g,1.);}'});
  const h=new THREE.Mesh(new THREE.PlaneGeometry(MOON_R*MOON_HALO_S*2,MOON_R*MOON_HALO_S*2),hm);h.renderOrder=-5;h.frustumCulled=false;h.position.z=-.5;d.add(h);d.userData.halo=h;d.userData.U=U;
  scene.add(d);return d;})();
const _mnV=new THREE.Color(),_mnC=new THREE.Color();   /* hämärässä meret vaaleammat (alb → .9, ei 'reikiä' taivaaseen) */ // _mnV Color (Vector3 → lerp NaN → musta kuu, KORJAUKSET 185)
/* environment.js: kuun ulkonäkö. ph = kierron kohta 0…1 (0,5 täysikuu), elm = kuun korkeus (sin), day = taivaan valoisuus 0…1, haze = utu 0…1 */
function moonTick(ph,elm,day,haze,vis){const U=moon.userData.U,H=moon.userData.halo.material.uniforms;moon.quaternion.copy(camera.quaternion);
  const th=clamp((ph-.5)*TAU,-.84*Math.PI,.84*Math.PI),tilt=.35+.45*(1-clamp(elm,0,1));   /* kasvava: valo oikealta, vähenevä: vasemmalta; kallistus matalalla */
  U.uL.value.set(-Math.sin(th)*Math.cos(tilt),Math.abs(Math.sin(th))*Math.sin(tilt)*.6,Math.cos(th)).normalize();
  const low=1-sstep(.02,.35,elm);_mnC.setRGB(.97,.985,1).lerp(_mnV.setRGB(1,.84,.66),low*.85);U.uTint.value.copy(_mnC);
  U.uDay.value=day;U.uA.value=vis*sstep(-.08,.06,elm)*(1-.18*low)*(1-.45*haze);
  const full=.35+.65*Math.cos(th*.5)**2;H.uH.value=MOON_HALO_A*vis*(1-day)*full*(1-.3*low)*(1+.6*haze)*sstep(-.05,.1,elm);H.uW.value=1+1.4*haze;}
const snow=(function(){const N=700,g=new THREE.BufferGeometry(),p=new Float32Array(N*3),r=mulberry32(13);for(let i=0;i<N;i++)p.set([(r()-.5)*50,r()*26,(r()-.5)*50],i*3);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(N*3).fill(1),3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.14,transparent:true,opacity:.9,vertexColors:true}));m.frustumCulled=false;m.visible=false;scene.add(m);return m;})();
/* v4.33 käyttäjä ("auringon reunoja pehmentää, ettei oo niin terävä; blurraus jo alhaisella presetillä; jos aurinkoa katsoo suoraan kohti,
   blurraus vähenee ihan pikkusen"): aurinko = kameraan päin kääntyvä neliö, jonka varjostin piirtää pyöreän kiekon pehmeällä reunalla
   (ennen terävä pallo). Kiekon säde SUN_R (puolet näkyvyydestä reunalla, kuten ennen pallon säde), täysin peittävä ydin 1 − uSoft:iin,
   reuna häipyy 1 + uSoft × SUN_SOFT_OUT:iin. Pehmeys SUN_SOFT[0] (keskellä ruutua) … SUN_SOFT[1] (sivussa), sunSoftTick (environment.js).
   Yksi neliö = ei suorituskykyvaikutusta → kaikilla esiasetuksilla. Peittotesti (raysPeek, 0,65 × säde) osuu yhä täyteen ytimeen. */
const SUN_R=9,SUN_Q=1.8,SUN_SOFT=[.24,.3],SUN_SOFT_OUT=1.7;
const sunDisc=(function(){const col=new THREE.Color(0xfff2c8),m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,
    uniforms:{uCol:{value:col},uSoft:{value:SUN_SOFT[1]},uQ:{value:SUN_Q},uOut:{value:SUN_SOFT_OUT}},
    vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform vec3 uCol;uniform float uSoft,uQ,uOut;varying vec2 vU;void main(){float d=length(vU-0.5)*2.0*uQ;float a=1.0-smoothstep(1.0-uSoft,1.0+uSoft*uOut,d);if(a<0.004)discard;gl_FragColor=vec4(uCol,a);}'});
  m.color=col;   /* peittotesti lukee sävyn (raysPeek) */
  const d=new THREE.Mesh(new THREE.PlaneGeometry(SUN_R*SUN_Q*2,SUN_R*SUN_Q*2),m);d.renderOrder=-6;d.frustumCulled=false;scene.add(d);return d;})();
function sunSoftTick(){const v=_sunSV.copy(sunDisc.position).project(camera),e=v.z<1?Math.hypot(v.x,v.y):2;sunDisc.material.uniforms.uSoft.value=lerp(SUN_SOFT[0],SUN_SOFT[1],sstep(.05,.6,e));sunDisc.quaternion.copy(camera.quaternion);}
const _sunSV=new THREE.Vector3();
/* ---------------- TAIVAS, PILVET JA SALAMAT ---------------- */
// Taivaskupoli: liukuväri horisontista (= sumun väri) zeniittiin + auringon hehku. Seuraa kameraa, piirretään ensimmäisenä.
const SKY_U={uTop:{value:new THREE.Color(0x3d6fa8)},uHor:{value:new THREE.Color(0x8fbfe0)},uSun:{value:new THREE.Vector3(0,1,0)},uSunC:{value:new THREE.Color(0xfff1d6)},uGlow:{value:1}};
const skyDome=new THREE.Mesh(new THREE.SphereGeometry(470,24,14),new THREE.ShaderMaterial({uniforms:SKY_U,side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 uTop,uHor,uSunC,uSun;uniform float uGlow;varying vec3 vD;void main(){vec3 d=normalize(vD);float h=max(d.y,0.);vec3 c=mix(uHor,uTop,pow(smoothstep(0.,1.,h),.55));float s=max(dot(d,normalize(uSun)),0.);c+=uSunC*(pow(s,160.)*.3+pow(s,24.)*.07+pow(s,4.)*.03)*uGlow;gl_FragColor=vec4(c,1.);}'}));
/* v2.38: suunta normalisoidaan pikselissä – interpoloitu vD on kolmion sisällä lyhyempi, jolloin jyrkkä hehku (pow 90) seurasi kupolin
   nelikulmioita ja auringon ympärille piirtyi suorakulmio (KORJAUKSET 54) */
skyDome.renderOrder=-10;skyDome.frustumCulled=false;scene.add(skyDome);
/* v4.34 käyttäjä ("horisontin rajaa pehmeämmäksi, Low-asetuksista ylöspäin"): taivaan hehku (auringon suunnassa) piirtyy vain kupoliin, mutta
   kaukainen sumuinen meri/maa saa pelkän sumun värin → horisonttiin jäi terävä raja. Horisonttirengas: kameraa seuraava avoin sylinteri
   (säde HZ_R < kupolin 470), joka piirtää kupolin oman värin (sama kaava ja SKY_U) läpinäkyvyydellä, joka on 1 horisontissa ja häipyy
   alas (veden reunan kulmasta uE0 HZ_DN:n matkalla, horizonTick); horisontin yläpuolella 0 (kupoli on jo sama väri). Syvyystesti: HZ_R m lähempänä olevaan maastoon ei vaikuta; kauempana oleva meri sulautuu taivaaseen.
   Yksi 48-kulmainen rengas = ei suorituskykyvaikutusta → kaikilla esiasetuksilla. Piirtyy veden (renderOrder -1) jälkeen, muuten vesi peittää sen (KORJAUKSET 182). */
const HZ_R=450,HZ_DN=.06,HZ_EDGE=900,HZ_H=Math.tan(.3)*HZ_R*2;
/* täysi peitto alas kaukaisen meren reunan kulmaan asti (kameran korkeus / HZ_EDGE m), sitten häivytys HZ_DN – raja ei jää näkyviin korkealtakaan */
function horizonTick(){const U=horizonBand.material.uniforms;U.uE0.value=clamp(Math.max(0,camera.position.y)/HZ_EDGE,.004,.22);}
const horizonBand=(function(){const m=new THREE.ShaderMaterial({uniforms:Object.assign({uHzK:{value:1},uDn:{value:HZ_DN},uE0:{value:.01}},SKY_U),transparent:true,depthWrite:false,fog:false,side:THREE.BackSide,
    vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 uTop,uHor,uSunC,uSun;uniform float uGlow,uHzK,uDn,uE0;varying vec3 vD;void main(){vec3 d=normalize(vD);float h=max(d.y,0.);vec3 c=mix(uHor,uTop,pow(smoothstep(0.,1.,h),.55));float s=max(dot(d,normalize(uSun)),0.);c+=uSunC*(pow(s,160.)*.3+pow(s,24.)*.07+pow(s,4.)*.03)*uGlow;float a=d.y>0.?0.:1.-smoothstep(uE0,uE0+uDn,-d.y);a*=uHzK;if(a<.003)discard;gl_FragColor=vec4(c,a);}'});
  const b=new THREE.Mesh(new THREE.CylinderGeometry(HZ_R,HZ_R,HZ_H,48,1,true),m);b.renderOrder=-.5;b.frustumCulled=false;scene.add(b);return b;})();   /* v4.34 veden (-1) JÄLKEEN, muuten vesi peittää nauhan; vain horisontin alle → aurinko/kuu/pilvet eivät himmene */
// Pilvet: isoja, leveitä ja litteäpohjaisia pilvilauttoja (70–170 m), jotka levittäytyvät taivaalle. Peitto (cover) riippuu säästä: pilvet
// ilmestyvät järjestyksessä (kynnys th) ja kasvavat peiton mukana. Kaukana pilvet häipyvät horisontin väriin ja katoavat (ei piirretä R:n takana).
// Pilvet ovat aurinkoa ja kuuta lähempänä, joten ne peittävät ne luonnollisesti.
const CLOUD_R=420,CLOUDS=[],CLOUD_LIFT=3;   // v2.47: pilvet ylemmäs (× oma korkeus); pilvikansi pysyy 128 m:ssä (piirtyy pilvien alle → myrskyllä pilvet kannen alla)
/* v2.38: pilviin syvyyttä – kärkivärit tummuvat alaspäin (pohja ×0,72, yläosa ×1) ja sisäänpäin kääntyvät pinnat hieman (varjoisa sisus) */
function cloudShade(geo){const p=geo.attributes.position.array,c=geo.attributes.color.array,n=geo.attributes.normal.array;let lo=1e9,hi=-1e9;
  for(let i=1;i<p.length;i+=3){lo=Math.min(lo,p[i]);hi=Math.max(hi,p[i]);}const H=Math.max(1,hi-lo);
  for(let i=0;i<p.length;i+=3){const t=(p[i+1]-lo)/H,up=n[i+1],k=(.72+.28*Math.pow(t,.7))*(.92+.08*Math.max(0,up));c[i]*=k;c[i+1]*=k;c[i+2]*=k*1.02;}
  geo.attributes.color.needsUpdate=true;}
(function(){const r=mulberry32(77),sg=new THREE.SphereGeometry(1,10,7);
  /* v2.46: pilvet 1,25× leveämpiä/pidempiä; noin 30 % isoja (× 1,4–1,75 lisää, + 8 palloa), noin 25 % kohoaa korkeammalle (pystykasvu × 1,5–2,1,
     korkeus + 10–30 m). Pohjakerros pehmeä: vähemmän litteä (0,42 × säde, ennen 0,22) ja pallojen alla (1,2 × säde) → ei terävää reunaa
     pohjan ja kyljen välissä. Sama 26 pilveä, kukin yksi mesh (ei lisää piirtokutsuja). */
  for(let i=0;i<26;i++){const kind=r(),big=kind<.3,tall=kind>.75,sK=1.25*(big?1.4+r()*.35:1),vK=tall?1.5+r()*.6:1;
    const parts=[],w=(70+r()*100)*sK,dpt=w*(.4+r()*.3),n=26+(r()*14|0)+(big?8:0);
    for(let k=0;k<n;k++){const a=r()*TAU,rr=Math.sqrt(r()),px=Math.cos(a)*rr*w*.5,pz=Math.sin(a)*rr*dpt*.5,core=1-rr*.6,pr=w*(.055+r()*.05)*core;
      const tn=.93+r()*.07;parts.push(part(sg,new THREE.Color(0xeef1f5).multiplyScalar(tn),px,pr*.35+core*w*.05*r()*vK,pz,0,0,0,pr*1.5,pr*.75*(.8+core*.7)*(tall?1+.5*core:1),pr*1.3));
      parts.push(part(sg,0xc0c6cf,px*.9,pr*.08,pz*.9,0,0,0,pr*1.2,pr*.42,pr*1.05));}
    const geo=mergeParts(parts);cloudShade(geo);geo.computeBoundingBox();const ownH=geo.boundingBox.max.y-geo.boundingBox.min.y;   /* v2.47: pilven oma korkeus */
    const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,fog:false,transparent:true,opacity:.95,depthWrite:false}));
    m.frustumCulled=false;m.renderOrder=-5;m.userData={th:i/26,ox:(r()*2-1)*CLOUD_R,oz:(r()*2-1)*CLOUD_R,h:96+r()*30+(tall?10+r()*20:0),sp:.7+r()*.6,sc:.85+r()*.4,big,tall};m.userData.h+=CLOUD_LIFT*ownH*m.userData.sc;   /* v2.47: kaikki pilvet 3 omaa korkeuttaan ylemmäs */scene.add(m);CLOUDS.push(m);}
})();
// Pilvikansi: tasainen harmaa kerros koko taivaalla rankassa sateessa ja myrskyssä (läpikuultava, reunat häivytetty).
const cloudDeck=(function(){const t=canvasTex((g,s)=>{const r=mulberry32(91);const im=g.createImageData(s,s);for(let y=0;y<s;y++)for(let x=0;x<s;x++){const dx=x/s-.5,dy=y/s-.5,d=Math.hypot(dx,dy)*2;
    const n=.55+.45*Math.sin(x*.21+Math.sin(y*.13)*2)*Math.cos(y*.17+Math.sin(x*.09)*2)+(r()-.5)*.25,al=Math.max(0,1-d*d)*clamp(n,0,1);const i=(y*s+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=225;im.data[i+3]=al*255|0;}g.putImageData(im,0,0);},128);
  t.magFilter=THREE.LinearFilter;const m=new THREE.Mesh(new THREE.PlaneGeometry(1100,1100),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0,depthWrite:false,fog:false,side:THREE.DoubleSide}));
  m.rotation.x=-Math.PI/2;m.renderOrder=-6;m.frustumCulled=false;m.visible=false;scene.add(m);return m;})();
/* v2.49 PEHMEÄ PILVIMATTO (Ultra): saumaton kohinatekstuuri (kokonaisluvutaajuudet → ei rajaa toistossa) ja reunan häivytys varjostimessa
   maailman mukaan (ei siirry tekstuurin mukana) 200 m → 940 m, neliöity → matto ohenee tasaisesti horisonttia kohti eikä pääty selvään rajaan.
   Muut tasot: vanha matto (deckSoftSet vaihtaa materiaalin ja geometrian). */
const DECK_SOFT_R=940;let deckSoft=false;
const deckSoftMat=(function(){const s=128,T=Math.PI*2/s,t=canvasTex((g)=>{const r=mulberry32(91),im=g.createImageData(s,s);for(let y=0;y<s;y++)for(let x=0;x<s;x++){
    const n=.55+.45*Math.sin(x*T*4+Math.sin(y*T*3)*2)*Math.cos(y*T*4+Math.sin(x*T*2)*2)+(r()-.5)*.25,i=(y*s+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=225;im.data[i+3]=clamp(n,0,1)*255|0;}g.putImageData(im,0,0);},s);
  t.magFilter=THREE.LinearFilter;t.repeat.set(1.7,1.7);
  const m=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0,depthWrite:false,fog:false,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('void main() {','varying vec2 vDk;\nvoid main() {\nvDk=position.xy;');
    sh.fragmentShader=sh.fragmentShader.replace('void main() {','varying vec2 vDk;\nvoid main() {').replace('#include <alphamap_fragment>','#include <alphamap_fragment>\nfloat dkF=smoothstep('+DECK_SOFT_R.toFixed(1)+',200.0,length(vDk));diffuseColor.a*=dkF*dkF;');};
  return m;})();
const deckOld={mat:cloudDeck.material,geo:cloudDeck.geometry},deckSoftGeo=new THREE.PlaneGeometry(DECK_SOFT_R*2,DECK_SOFT_R*2);
function deckSoftSet(on){on=!!on;if(on===deckSoft)return;deckSoft=on;const o=on?deckSoftMat:deckOld.mat;o.opacity=cloudDeck.material.opacity;o.color.copy(cloudDeck.material.color);
  o.map.offset.copy(cloudDeck.material.map.offset);cloudDeck.material=o;cloudDeck.geometry=on?deckSoftGeo:deckOld.geo;}
/* v2.37: yksittäinen säde näkyy hieman harvemmin kuin v2.35 (kynnys .42–.85; v2.35 .25–.75, v2.36 .55–.92 oli liian harva) */
/* v2.35 AURINGONSÄTEET näytöllä (korvaa 3D-tasot, joiden päät näkyivät neliönä auringon ympärillä). Puolikkaan resoluution 2D-kangas
   pelinäkymän päällä (mix-blend-mode: screen). Kiilat lähtevät auringon kohdasta; kukin kääntyy kameran käännöksen mukana omalla
   nopeudellaan ja osa häipyy/ilmestyy katsesuunnan mukaan. Maasto auringon edessä peittää. SET.flare: yksinkertainen linssiheijastus
   (renkaat auringon ja ruudun keskipisteen kautta kulkevalla linjalla, näkyy kun katsoo aurinkoa kohti). Piirto main.js drawRays(). */
const RAYS=(function(){const c=document.createElement('canvas');c.id='raysC';$('#game').appendChild(c);const g=c.getContext('2d');
  /* v2.40: 18 sädettä, jokaisella omat satunnaiset rytmit: paksuus (ws), suunnan huojunta (as, aa), pituus (ls), kirkkauden vaihtelu (fs),
     epäsymmetrinen kiila (w1/w2) */
  const r=mulberry32(55),list=[];for(let i=0;i<18;i++)list.push({a:r()*TAU,k:(r()<.5?-1:1)*(.25+r()*.9),j:(r()-.5)*1.6,w:.012+r()*.04,L:.45+r()*.85,
    f:1.4+r()*2.6,fp:(r()-.5)*3,ph:r()*TAU,s:.4+r()*.8,v:0,ws:.12+r()*.45,as:.05+r()*.2,aa:.03+r()*.07,ls:.08+r()*.3,fs:.2+r()*.7,
    p2:r()*TAU,p3:r()*TAU,p4:r()*TAU,w1:.6+r()*.8,w2:.6+r()*.8,d:1});
  return{c,g,list,k:0,kf:0,occ:1,occP:1,pix:1,pixH:1,pixN:0,dir:new Float32Array(8).fill(1),dirH:new Float32Array(8).fill(1),on:false,W:0,H:0,clr:false};})();
const RAYS_SOFT_LUM=150,RAYS_SOFT_OUT=2.5,RAYS_IN=6;   /* v4.33 pehmeän peiton raja (kirkkaus 0–255), häivytys pois /s, takaisin /s */
/* v2.37: päiväkohtainen vahvuus (päivän numerosta, sama koko päivän): 0,3–1, ei tyhjiä päiviä (v2.36:ssa 35 % päivistä oli ilman). */
const RAYS_MIN=.3,RAYS_A=.136;   /* v2.40: säteen voimakkuus (v2.39 .16 → 15 % läpinäkyvämpi) */let raysDayN=-1,raysDayK=1;
/* v2.47: linssiheijastuksen päiväkohtainen vahvuus ±10 % (0,9–1,1), päivän numerosta */
let flareDayN=-1,flareDayK=1;
function flareDay(){const n=typeof dayN==='number'?dayN:0;if(n!==flareDayN){flareDayN=n;const r=mulberry32(Math.imul(n+5113,374761393)^0x27d4eb2f);r();flareDayK=.9+.2*r();}return flareDayK;}
function raysDay(){const n=typeof dayN==='number'?dayN:0;if(n!==raysDayN){raysDayN=n;const r=mulberry32(Math.imul(n+977,2654435761)^0x5bd1e995);r();raysDayK=RAYS_MIN+(1-RAYS_MIN)*r();}return raysDayK;}
/* v2.36 (v2.40: 9 pistettä, suunnittain): peitto – piirron jälkeen luetaan auringon kiekon kohdalta pikseleitä (keskus + 4 puolivälissä reunaa). Jos kiekko ei näy (puu, rakennus,
   hahmo, pilvi edessä), RAYS.pix → 0 ja säteet + linssiheijastus häipyvät. Luku vain kun säteitä piirretään, joka 3. ruutu. */
const _rp=new THREE.Vector3(),_rpx=new Uint8Array(4),_rsc=new THREE.Color();
/* v2.41: pikseliluku ei enää pysäytä peliä. WebGL2: yksi pieni suorakulmio (kiekon kohta) luetaan puskuriin (PIXEL_PACK_BUFFER) ja
   aidan (fenceSync) valmistuttua tulos haetaan seuraavissa ruuduissa – näytönohjainta ei jäädä odottamaan. WebGL1: yksi suorakulmioluku
   joka 4. ruutu (ennen 9 erillistä lukua joka 2. ruutu). Näytteet ja säännöt ennallaan (keskus + 8 suuntaa 0,65 × kiekon säde). */
/* v4.34: näytteet 0,5 × säde (ennen 0,65) – pehmeän kiekon täysin peittävä ydin alkaa häipyä jo 0,7 × säteellä (SUN_SOFT), reunanäyte jäi
   sekoittumaan taivaaseen ja heijastus himmeni ~11 % ilman estettä (KORJAUKSET 181) */
const RAYS_PK_R=.5;
const RPK={pbo:null,sync:null,buf:null,cap:0,w:0,h:0,x0:0,y0:0,px:0,py:0,oo:0,on:false};
function raysEval(R,buf,w,h,x0,y0,px,py,oo){const off=(x,y)=>{x=Math.round(x)-x0;y=Math.round(y)-y0;return x<0||y<0||x>=w||y>=h?-1:(y*w+x)*4;};
  /* v4.33 KORJAUKSET 178: näyte on 1 = aurinko, 2 = vaalea mutta ei aurinko (pilvi, usva, sumu – pehmeä peitto), 0 = tumma este (puu, hahmo,
     rakennus, maasto – kova peitto). Kova peitto piilottaa heti (R.pixH, R.dirH), pehmeä häivyttää (R.pix → occP/q.d hitaasti). */
  let hit=0,soft=0,zero=0,n=0;const rd=(x,y)=>{const o=off(x,y);if(o<0)return -1;n++;const r=buf[o],g=buf[o+1],b=buf[o+2],a=buf[o+3];if(!r&&!g&&!b&&!a)zero++;
    const v=r>=_rsc.r*255*.82&&g>=_rsc.g*255*.82&&b>=_rsc.b*255*.7&&b<r*.95?1:(r+g+b)/3>=RAYS_SOFT_LUM?2:0;if(v===1)hit++;else if(v===2)soft++;return v;};   /* lämmin sävy: valkoinen pilvi ei käy auringosta */
  const c0=rd(px,py),dv=[];for(let b=0;b<8;b++){const an=b*Math.PI/4;dv.push(rd(px+Math.cos(an)*oo,py-Math.sin(an)*oo));}
  if(n&&zero===n){R.pix=R.pixH=1;R.dir.fill(1);R.dirH.fill(1);return;}   /* tyhjä luku (puskuri jo tyhjennetty) = ei tietoa → ei piiloteta */
  for(let b=0;b<8;b++){const v=dv[b]<0?(c0<0?1:c0):dv[b];R.dir[b]=v===1?1:0;R.dirH[b]=v?1:0;}   /* kokonaan peitettynä kaikki suunnat 0 → kaikki säteet pois; osittain vain peitetyn puolen säteet */
  R.pix=n?hit/n:1;R.pixH=n?(hit+soft)/n:1;}
function raysPeek(){const R=RAYS,gl=renderer.getContext(),gl2=typeof WebGL2RenderingContext!=='undefined'&&gl instanceof WebGL2RenderingContext;
  /* valmistunut taustaluku → arvioi */
  if(RPK.sync){if(gl.getSyncParameter(RPK.sync,gl.SYNC_STATUS)!==gl.SIGNALED)return;gl.deleteSync(RPK.sync);RPK.sync=null;
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER,RPK.pbo);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,RPK.buf,0,RPK.w*RPK.h*4);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
    if(RPK.on)raysEval(R,RPK.buf,RPK.w,RPK.h,RPK.x0,RPK.y0,RPK.px,RPK.py,RPK.oo);}
  if(!(R.k>.01||SET.flare===true&&R.kf>.01)||!sunDisc.visible||P.inDun||(SET.shafts===false&&SET.flare!==true)){R.pix=R.pixH=1;R.dir.fill(1);R.dirH.fill(1);RPK.on=false;return;}
  {const q=+SET.raysQ||3,md=gl2?[0,4,3,2][q]:[0,6,5,4][q];if((R.pixN=(R.pixN+1)%md)!==0)return;}   /* v2.99 raysQ: peittoluku harvemmin kevyellä tasolla (3 = ennallaan) */_rp.copy(sunDisc.position).project(camera);if(_rp.z>1||Math.abs(_rp.x)>.98||Math.abs(_rp.y)>.98){R.pix=R.pixH=1;R.dir.fill(1);R.dirH.fill(1);RPK.on=false;return;}
  const bw=gl.drawingBufferWidth,bh=gl.drawingBufferHeight,px=(_rp.x*.5+.5)*bw,py=(_rp.y*.5+.5)*bh;
  const rad=Math.atan(SUN_R/380)/Math.tan(camera.fov*Math.PI/360)*bh/2,oo=Math.max(1,rad*RAYS_PK_R);_rsc.copy(sunDisc.material.color);
  const e=Math.ceil(oo)+2,x0=Math.max(0,Math.round(px)-e),y0=Math.max(0,Math.round(py)-e),x1=Math.min(bw,Math.round(px)+e+1),y1=Math.min(bh,Math.round(py)+e+1),w=x1-x0,h=y1-y0;if(w<=0||h<=0)return;
  if(!RPK.buf||RPK.cap<w*h*4){RPK.cap=w*h*4;RPK.buf=new Uint8Array(RPK.cap);if(gl2){if(!RPK.pbo)RPK.pbo=gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,RPK.pbo);gl.bufferData(gl.PIXEL_PACK_BUFFER,RPK.cap,gl.STREAM_READ);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);}}
  Object.assign(RPK,{w,h,x0,y0,px,py,oo,on:true});
  if(gl2){gl.bindBuffer(gl.PIXEL_PACK_BUFFER,RPK.pbo);gl.readPixels(x0,y0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);RPK.sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();}
  else{gl.readPixels(x0,y0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,RPK.buf);raysEval(R,RPK.buf,w,h,x0,y0,px,py,oo);}}
/* v2.40: säteen oman suunnan peitto: kulma a (näytöllä) → lähin 8 suunnasta → q.d liukuu kohti R.dir (alas 22/s ≈ lähes heti, ylös 6/s) */
function rayOcc(q,a,ddt){const an=((a%TAU)+TAU)%TAU,bi=Math.round(an/(Math.PI/4))%8,dd=RAYS.dir[bi],rk=RQ_K[+SET.raysQ||3]||1;q.d=lerp(q.d,dd,kExp((dd<q.d?RAYS_SOFT_OUT:RAYS_IN)*rk,ddt));q.d=Math.min(q.d,RAYS.dirH[bi]);return q.d;}   /* v4.33 kova este heti, pilvi pehmeästi */
/* v2.99 säteiden ja heijastuksen tarkkuus SET.raysQ: 1 kevyt (¼ resoluutio, peitto harvemmin ja hitaammin), 2 tarkka, 3 paras (= Ultra, ennallaan) */
const RQ_K=[1,.6,.8,1],RQ_SH=[1,2,1,1];
function raysResize(){const R=RAYS,sh=RQ_SH[+SET.raysQ||3]||1,W=Math.max(2,innerWidth>>sh),H=Math.max(2,innerHeight>>sh);if(R.W!==W||R.H!==H){R.W=R.c.width=W;R.H=R.c.height=H;}}
const _rv=new THREE.Vector3();
function drawRays(dt){const R=RAYS,want=(SET.shafts!==false&&R.k>.01||SET.flare===true&&R.kf>.01)&&!P.inDun&&!(typeof CAM_UW==='number'&&CAM_UW>0)&&sunDisc.visible;
  if(!want){if(R.clr){R.g.clearRect(0,0,R.W,R.H);R.clr=false;}return;}
  raysResize();const g=R.g,W=R.W,H=R.H;g.clearRect(0,0,W,H);R.clr=true;
  _rv.copy(sunDisc.position).project(camera);if(_rv.z>1)return;   /* aurinko kameran takana */
  const sx=(_rv.x*.5+.5)*W,sy=(-_rv.y*.5+.5)*H,edge=Math.max(Math.abs(_rv.x),Math.abs(_rv.y)),vis=sstep(1.9,1.0,edge);if(vis<=0)return;
  /* v2.40: R.occ = maaston peitto (rauhallinen), R.occP = kiekon peitto (heijastus), q.d = säteen oman suunnan peitto (R.dir, nopea: alas 22/s) */
  const K=R.k*R.occ*vis,KF=(R.kf||0)*R.occ*vis;if(K<.005&&KF<.005)return;const M=Math.min(W,H),t=playTime,ddt=Math.min(.1,dt||0);g.globalCompositeOperation='lighter';
  if(SET.shafts!==false)for(const q of R.list){
    const tv=sstep(.5,.9,.5+.5*Math.sin(camYaw*q.f+camPitch*q.fp*2+q.ph+t*.05*q.s));q.v=lerp(q.v,tv,Math.min(1,ddt*3));   /* osa säteistä piiloutuu kääntyessä (v2.40 harvemmin) */
    const a=q.a+camYaw*q.k+camPitch*q.j+Math.sin(t*q.as+q.p2)*q.aa+Math.sin(t*q.as*2.3+q.p3)*q.aa*.4;   /* suunta huojuu epäsäännöllisesti */
    rayOcc(q,a,ddt);
    const fl=.65+.35*(.5+.5*Math.sin(t*q.fs+q.p4))*(.7+.3*Math.sin(t*q.fs*1.7+q.p2));   /* kirkkaus elää */
    const al=RAYS_A*K*q.v*q.d*fl;if(al<.004)continue;
    const L=M*q.L*(.72+.4*(.5+.5*Math.sin(t*q.ls+q.ph))),wt=q.w*(.5+.85*(.5+.5*Math.sin(t*q.ws+q.p3))*(.75+.25*Math.sin(t*q.ws*2.7+q.p4)));   /* pituus ja paksuus elävät */
    const gr=g.createRadialGradient(sx,sy,0,sx,sy,L);gr.addColorStop(0,'rgba(255,244,214,1)');gr.addColorStop(.25,'rgba(255,236,196,.55)');gr.addColorStop(1,'rgba(255,230,190,0)');g.fillStyle=gr;
    for(const m of [1,.55,.25]){const w1=wt*m*q.w1,w2=wt*m*q.w2;g.globalAlpha=al*.4;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+Math.cos(a-w1)*L,sy+Math.sin(a-w1)*L);g.lineTo(sx+Math.cos(a+w2)*L*(.85+.15*m),sy+Math.sin(a+w2)*L*(.85+.15*m));g.closePath();g.fill();}}
  if(SET.flare===true){const cx=W/2,cy=H/2,dx=cx-sx,dy=cy-sy,fk=KF*R.occP*sstep(1.15,.05,Math.hypot(_rv.x,_rv.y));
    if(fk>.01)for(const [tt,rr,col,al] of RAYS_FL){const x=sx+dx*tt,y=sy+dy*tt,rad=M*rr,gr=g.createRadialGradient(x,y,0,x,y,rad);
      gr.addColorStop(0,`rgba(${col},${al})`);gr.addColorStop(.7,`rgba(${col},${al*.55})`);gr.addColorStop(1,`rgba(${col},0)`);g.globalAlpha=fk;g.fillStyle=gr;g.beginPath();g.arc(x,y,rad,0,TAU);g.fill();}
    const sk=fk*flareSpec();if(sk>.01)flareSpecDraw(g,sx,sy,dx,dy,M,sk);
    {const hk=fk*flareHalo()*sstep(FLARE_HALO_EL[0],FLARE_HALO_EL[1],sunElDeg())*flareHaloAng(_rv.x,_rv.y);if(hk>.01)flareHaloDraw(g,sx,sy,dx,dy,M,hk,_rv.x,_rv.y);}}   /* v4.32 sateenkaarirengas */
  g.globalAlpha=1;g.globalCompositeOperation='source-over';}
/* linssiheijastuksen osat: [paikka linjalla (0 = aurinko, 1 = keskipiste, 2 = vastapuoli), säde × ruudun lyhyempi sivu, väri, voimakkuus] */
const RAYS_FL=[[.32,.035,'255,226,170',.34],[.62,.018,'200,255,220',.32],[1.18,.06,'170,200,255',.2],[1.45,.028,'255,190,230',.26],[1.85,.1,'190,220,255',.13],[2.25,.045,'255,235,190',.2]];
/* v4.28 käyttäjä ("lens flareen joinakin päivinä värit valonsäteessä hieman jakautuneet: vierekkäin haaleasti erottuneet sävyt, lyhyinä hieman
   ovaaleina mutta kapeina säteinä, luonnollisesti ja tosi haalea näkyvyys"): VÄRIEN HAJONTA. FLARE_SP_P osana päivistä (päivän numerosta, oma
   arvonta – flareDay ennallaan) heijastuslinjalle piirtyy muutama lyhyt kapea soikio, joka on jakautunut vierekkäisiksi sävyiksi (punertava,
   vihertävä, sinertävä, kohtisuoraan soikion suuntaa vasten siirrettyinä). Voimakkuus FLARE_SP_A × päivän vahvuus × heijastuksen näkyvyys.
   RAYS_SP: [paikka linjalla, pituus × ruudun lyhyempi sivu, leveys, kulma linjaan nähden (rad)]. Auringon omat säteet (RAYS) ennallaan. */
/* v4.28 tarkennus ("prismatapaisesti värit hajaantuvat eri sävyihin"): kaista hajoaa spektriksi punaisesta violettiin (FLARE_SP_COL: väri,
   siirtymä leveyksinä), sävyt vierekkäin; ulompana linjalla hajonta hieman leveämpi (FLARE_SP_FAN). */
const FLARE_SP_P=.55,FLARE_SP_A=.1,FLARE_SP_FAN=.35,FLARE_SP_COL=[['255,60,60',-2.5],['255,150,50',-1.5],['245,235,80',-.5],['80,250,110',.5],['70,160,255',1.5],['165,90,255',2.5]];
const RAYS_SP=[[.46,.05,.0038,.05],[.86,.034,.0032,-.22],[1.3,.062,.0045,.14],[1.68,.04,.0035,-.08]];
let flareSpN=-1,flareSpK=0;
/* v4.32 käyttäjä ("sateenkaarivärit näkyvät välillä voimakkaampina, yleensä yksi niistä voimakkaampana; sävyjen jakautuminen pitää
   selkeästi näkyä joskus"): prismapäivän (FLARE_SP_P) arvonnasta myös pääjuova flareSpHero (×FLARE_SP_HERO, hieman leveämpi ja pidempi)
   ja kirkas päivä FLARE_SP_STRONG_P osalla prismapäivistä (×FLARE_SP_STRONG). Juovan piirto specStreak (yhteinen sateenkaarirenkaan
   läiskien kanssa). */
const FLARE_SP_HERO=2.3,FLARE_SP_STRONG_P=.35,FLARE_SP_STRONG=2.4,FLARE_SP_MAX=.5;
let flareSpHero=0,flareSpStr=1;
function flareSpec(){const n=typeof dayN==='number'?dayN:0;if(n!==flareSpN){flareSpN=n;const r=mulberry32(Math.imul(n+8191,2246822519)^0x6a09e667);r();
    flareSpK=r()<FLARE_SP_P?.6+.4*r():0;flareSpHero=Math.floor(r()*RAYS_SP.length)%RAYS_SP.length;flareSpStr=r()<FLARE_SP_STRONG_P?FLARE_SP_STRONG:1;
    flareSpList=flareSpLayout(r);}return flareSpK;}
/* v4.32 tarkennus 3 (käyttäjä: "monta erilaista eri valoisille päiville, käyttäytyy eri tavalla eri päivinä"): juovien paikat, pituudet,
   kulmat ja määrä arvotaan päivittäin perusasettelun RAYS_SP ympäriltä (FLARE_SP_VAR: paikka ±, pituus ×, kulma ±, vähintään juovia) */
const FLARE_SP_VAR=[.14,[.65,1.5],.22,2];let flareSpList=null;
function flareSpLayout(r){const L=[];for(const [tt,ll,ww,ao] of RAYS_SP){if(L.length>=FLARE_SP_VAR[3]&&r()<.25)continue;
    L.push([tt+(r()*2-1)*FLARE_SP_VAR[0],ll*lerp(FLARE_SP_VAR[1][0],FLARE_SP_VAR[1][1],r()),ww*(.8+.5*r()),ao+(r()*2-1)*FLARE_SP_VAR[2]]);}return L;}
/* spektrijuova: kapea soikio, jakautunut vierekkäisiksi sävyiksi (FLARE_SP_COL) kohtisuoraan juovaa vasten; spread = sävyjen erotus */
/* v4.32 tarkennus ("pitää olla smooth"): sävyt leveämpinä (FLARE_SP_SOFT × juovan leveys) ja himmeämpinä (FLARE_SP_SOFT_A) → vierekkäiset sävyt
   sulautuvat liukuen eivätkä jää erillisiksi raidoiksi (puhelimen pienemmällä kankaalla porrasraidat) */
const FLARE_SP_SOFT=1.75,FLARE_SP_SOFT_A=.72;
function specStreak(g,x,y,a,L,w,al,spread){const nx=-Math.sin(a),ny=Math.cos(a);al*=FLARE_SP_SOFT_A;
  for(const [col,o] of FLARE_SP_COL){g.save();const so=w*o*spread;g.translate(x+nx*so,y+ny*so);g.rotate(a);g.scale(L,w*FLARE_SP_SOFT);
    const gr=g.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,`rgba(${col},1)`);gr.addColorStop(.55,`rgba(${col},.45)`);gr.addColorStop(1,`rgba(${col},0)`);
    g.globalAlpha=Math.min(1,al);g.fillStyle=gr;g.beginPath();g.arc(0,0,1,0,TAU);g.fill();g.restore();}}
function flareSpecDraw(g,sx,sy,dx,dy,M,k){const an=Math.atan2(dy,dx),t=typeof playTime==='number'?playTime:0;
  const SP=flareSpList||RAYS_SP;for(let i=0;i<SP.length;i++){const [tt,ll,ww,ao]=SP[i],h=i===flareSpHero%SP.length,x=sx+dx*tt,y=sy+dy*tt,L=M*ll*(h?1.35:1),w=Math.max(1,M*ww*(h?1.4:1)),
      fl=.8+.2*Math.sin(t*.3+i*1.7);
    specStreak(g,x,y,an+ao,L,w,Math.min(FLARE_SP_MAX,FLARE_SP_A*k*fl*flareSpStr*(h?FLARE_SP_HERO:1)),1.15*(1+FLARE_SP_FAN*tt));}}
/* v4.32 käyttäjä (mallikuvat: sateenkaarirengas ja värihajonnan läiskät; "joinakin päivinä, ei näin voimakkaana, vain päivän kirkkaimpana
   aikana kun heijastus näkyy oikeassa kulmassa, häivytys, katselukulma vaikuttaa paljon"): SATEENKAARIRENGAS. Harvinaisina päivinä
   (FLARE_HALO_P, oma arvonta) heijastuslinjalle piirtyy ohut spektrirengas (osittainen kaari auringon puolella, FLARE_HALO_ARC) ja muutama
   leveämpi värihajonnan läiskä (FLARE_HALO_BL). Ehdot: korkea aurinko (FLARE_HALO_EL°, kirkkain aika), auringon etäisyys ruudun keskeltä
   kaistalla FLARE_HALO_D ja suunta päivän lohkossa (flareHaloAng: kapea, ±FLARE_HALO_W rad) – pieni käännös häivyttää. Voimakkuus FLARE_HALO_A. */
const FLARE_HALO_P=.3,FLARE_HALO_A=.13,FLARE_HALO_EL=[38,50],FLARE_HALO_D=[.06,.2,.48,.72],FLARE_HALO_W=.9,FLARE_HALO_ARC=1.5,FLARE_HALO_R=.36,
  FLARE_HALO_BL=[[.55,.05,.016,.5],[1.32,.075,.022,-.35],[1.72,.04,.013,.2]];
let flareHaN=-1,flareHaK=0,flareHaDir=0;
function sunElDeg(){const p=sunDisc.position,c=camera.position,dx=p.x-c.x,dy=p.y-c.y,dz=p.z-c.z;return Math.atan2(dy,Math.hypot(dx,dz))*180/Math.PI;}
function flareHalo(){const n=typeof dayN==='number'?dayN:0;if(n!==flareHaN){flareHaN=n;const r=mulberry32(Math.imul(n+5531,2654435761)^0x3c6ef372);r();
    flareHaK=r()<FLARE_HALO_P?.7+.3*r():0;flareHaDir=r()*TAU;flareHaS=flareHaloStyle(r);}return flareHaK;}
/* katselukulma: etäisyys keskeltä (ndc) kaistalla ja suunta päivän lohkossa → 0…1 */
function flareHaloAng(nx,ny){const d=Math.hypot(nx,ny),bd=sstep(FLARE_HALO_D[0],FLARE_HALO_D[1],d)*(1-sstep(FLARE_HALO_D[2],FLARE_HALO_D[3],d));
  let da=Math.atan2(ny,nx)-flareHaDir;da=Math.atan2(Math.sin(da),Math.cos(da));return bd*sstep(FLARE_HALO_W*((flareHaS&&flareHaS.lobe)||1),0,Math.abs(da));}
/* v4.32 tarkennus (käyttäjä: "valokaareen ei saa tulla kohtia, joissa päällekkäisyyksiä – pitää olla smooth"): kaari piirretään omalle
   kankaalle HALO_C yhtenäisinä ympyröinä (ei paloja → ei saumoja), jokainen sävy pehmeänä kolmena kerroksena (FLARE_HALO_ARCS: leveys,
   voimakkuus), ja häivytys kaarta pitkin tehdään yhdellä liukuvärimaskilla (destination-in, auringon puoli kirkkain, reunoille liukuen). */
/* v4.32 tarkennus 2 (käyttäjä: "kaari pitäisi tulla auringon taakse ja terävämpi siitä edessä"; heijastukset ovat linjalla aurinko →
   ruudun keskipiste, negatiivinen paikka = auringon takana): renkaan keskipiste linjalla hieman auringon takana (FLARE_HALO_T), säde
   FLARE_HALO_R. Kaksi kaarta FLARE_HALO_ARCS: [suunta (−1 = auringon taakse, poispäin keskeltä; 1 = eteen keskustaa kohti), kaaren puolikas
   rad, pehmeys (sävyn kerrokset [leveys, voimakkuus]), sävyjen väli × w, voimakkuus]. Takakaari pehmeä ja voimakkaampi, etukaari terävä ja
   haaleampi. */
const FLARE_HALO_T=-.06,FLARE_HALO_ARCS=[[-1,1.45,[[3.2,.22],[1.9,.4],[1,.55]],1.3,1],[1,.95,[[1.1,.4],[.6,.75]],.8,.55]];
let HALO_C=null;
function haloArc(h,W,H,cx,cy,R0,w,dir,span,fe,sp,rev){h.globalCompositeOperation='source-over';h.globalAlpha=1;h.clearRect(0,0,W,H);h.globalCompositeOperation='lighter';
  for(let c=0;c<FLARE_SP_COL.length;c++){const [col]=FLARE_SP_COL[c],R=R0+(c-2.5)*w*sp*(rev?-1:1);h.strokeStyle=`rgb(${col})`;
    for(const [lw,al] of fe){h.globalAlpha=al;h.lineWidth=w*lw;h.beginPath();h.arc(cx,cy,R,0,TAU);h.stroke();}}
  /* maski: projektio suuntaan dir (R·cos θ) → kirkkain suunnassa, nolla kulmassa span (yksi liukuväri, ei paloja → ei saumoja) */
  const ux=Math.cos(dir),uy=Math.sin(dir),Rm=R0+w*6,c0=Math.cos(span),gm=h.createLinearGradient(cx+ux*Rm,cy+uy*Rm,cx+ux*Rm*c0,cy+uy*Rm*c0);
  for(let q=0;q<=8;q++){const u=q/8;gm.addColorStop(u,`rgba(0,0,0,${Math.pow(Math.cos(u*Math.PI/2),1.6).toFixed(3)})`);}
  h.globalCompositeOperation='destination-in';h.globalAlpha=1;h.fillStyle=gm;h.fillRect(0,0,W,H);h.globalCompositeOperation='source-over';}
/* v4.32 tarkennus 3 (käyttäjä: "monta erilaista eri valoisille päiville, käyttäytyy eri tavalla eri päivinä"): renkaan tyyli arvotaan
   päivittäin (flareHaloStyle, sama päivä = sama tyyli): koko R, keskipisteen paikka T (auringon takana … kohdalla), kaaret (molemmat / vain
   taka / vain etu / lähes koko rengas), kaarten pituus, pehmeys (FLARE_HALO_FE: pehmeä, keski, terävä), sävyjen väli ja järjestys
   (punainen ulkona / sisällä), kaksoisrengas, kaaren kiertymä, katselulohkon leveys, läiskien määrä ja paikat sekä käytös mot:
   0 paikallaan, 1 hengittää (voimakkuus aaltoilee), 2 kaari kiertyy hitaasti, 3 kaari kääntyy katseen mukana (auringon paikka ruudulla).
   FLARE_HALO_BASE = perustyyli (testit). */
const FLARE_HALO_FE=[[[3.2,.22],[1.9,.4],[1,.55]],[[2.2,.3],[1.2,.55]],[[1.1,.4],[.6,.75]]];
const FLARE_HALO_BASE={mode:'kaksi',R:FLARE_HALO_R,T:FLARE_HALO_T,arcs:FLARE_HALO_ARCS.map(a=>({sg:a[0],span:a[1],fe:a[2],sp:a[3],al:a[4],rr:1,rot:0})),bl:FLARE_HALO_BL,mot:0,rev:false,lobe:1,ph:0,k:1};
let flareHaS=null;
function flareHaloStyle(r){const R=lerp(.22,.48,r()),T=lerp(-.18,.04,r()),m=r(),FE=FLARE_HALO_FE,arcs=[];
  const back=(span,fe,al)=>arcs.push({sg:-1,span,fe,sp:lerp(.9,1.6,r()),al,rr:1,rot:(r()*2-1)*.35}),front=(span,fe,al)=>arcs.push({sg:1,span,fe,sp:lerp(.6,1.1,r()),al,rr:1,rot:(r()*2-1)*.3});
  const mode=m<.4?'kaksi':m<.62?'taka':m<.8?'etu':'rengas';
  if(m<.4){back(lerp(1,1.7,r()),FE[r()<.7?0:1],1);front(lerp(.6,1.2,r()),FE[2],lerp(.4,.7,r()));}   // taka pehmeä + etu terävä
  else if(m<.62)back(lerp(1.1,1.8,r()),FE[Math.floor(r()*2)],1);   // vain takakaari
  else if(m<.8)front(lerp(.7,1.4,r()),FE[1+Math.floor(r()*2)],.85);   // vain etukaari (terävä)
  else{back(1.6,FE[1],.75);front(1.6,FE[1],.6);}   // lähes koko rengas, tasainen
  if(r()<.3){const a0=arcs[0];arcs.push({sg:a0.sg,span:a0.span*.8,fe:FE[0],sp:a0.sp*1.3,al:a0.al*.45,rr:lerp(1.25,1.5,r()),rot:a0.rot});}   // kaksoisrengas
  const bl=[],nb=1+Math.floor(r()*4);for(let i=0;i<nb;i++)bl.push([lerp(.4,1.9,r()),lerp(.03,.08,r()),lerp(.011,.024,r()),(r()*2-1)*.55]);
  return {mode,R,T,arcs,bl,mot:Math.floor(r()*4),rev:r()<.3,lobe:lerp(.65,1.45,r()),ph:r()*TAU,k:lerp(.75,1,r())};}
function flareHaloDraw(g,sx,sy,dx,dy,M,k,nx,ny,S){S=S||flareHaS||FLARE_HALO_BASE;const an=Math.atan2(dy,dx),t=typeof playTime==='number'?playTime:0;
  let rot0=0,kk=k*S.k;if(S.mot===1)kk*=.72+.28*Math.sin(t*.6+S.ph);else if(S.mot===2)rot0=Math.sin(t*.07+S.ph)*.45;else if(S.mot===3)rot0=((nx||0)-(ny||0))*.8;
  const cx=sx+dx*S.T,cy=sy+dy*S.T,R0=M*S.R,w=Math.max(1,M*.006),W=g.canvas.width,H=g.canvas.height;
  if(!HALO_C)HALO_C=document.createElement('canvas');if(HALO_C.width!==W||HALO_C.height!==H){HALO_C.width=W;HALO_C.height=H;}
  const h=HALO_C.getContext('2d'),info={cx,cy,R0,arcs:[]};
  for(const A of S.arcs){const dir=(A.sg<0?an+Math.PI:an)+A.rot+rot0,R=R0*A.rr;info.arcs.push({dir,span:A.span,R,sg:A.sg});haloArc(h,W,H,cx,cy,R,w,dir,A.span,A.fe,A.sp,S.rev);
    g.save();g.globalAlpha=Math.min(1,FLARE_HALO_A*kk*1.6*A.al);g.drawImage(HALO_C,0,0);g.restore();}
  for(const [tt,ll,ww,ao] of S.bl)specStreak(g,sx+dx*tt,sy+dy*tt,an+ao,M*ll,Math.max(1.5,M*ww),FLARE_HALO_A*1.6*kk,.9);return info;}
/* v4.32 käyttäjä ("kun aurinko tulee näkyviin kirkkaana päivänä kameraan, se käy kirkkaana ja palaa takaisin, vähän päälle sekunnin efekti,
   ei aina niin voimakas; sama, jos tulet pimeästä metsästä ulos"): HÄIKÄISY. Oma kerros #glareFx (#game, screen-sekoitus, ei kosketusta),
   piirto vain muuttuessa. Kaksi laukaisijaa, yhteinen jäähdytys GLARE_CD s:
   1) aurinko: näkyvyys sv = selkeä päivä (RAYS.kb) × maaston ja kiekon peitto (RAYS.occ/occP) × ruudulla (GLARE_ON); hidas seuraaja svS
      (GLARE_SV_R) – kun sv nousee nopeasti yli GLARE_SUN_TH seuraajan yli (kääntyminen kohti aurinkoa, aurinko puun takaa), välähdys.
   2) silmän sopeutuminen: pimeys D = puuston tiheys GLARE_DK_R m:n säteellä (GLARE_DK_N) / Aarnimetsä / sisätila / luolasto, sopeutunut Ds
      seuraa hitaasti (GLARE_AD_R); kun Ds − D > GLARE_AD_TH valoisaan tultaessa, välähdys (koko ruutu, ilman aurinkoa).
   Tarkennus (käyttäjä: "auringon ympärille; iso alue, kun tulee rakennuksesta tai teltasta pimeästä; jo valoisassa aurinko objektin takaa
   = tosi pieni"): hehku auringon ympärillä (myös sopeutumisvälähdyksessä, jos aurinko ruudulla), alue kasvaa voimakkuuden mukaan.
   v4.71 käyttäjä: 1,5 × vahvempi ja täsmälleen oikeaan aikaan. Ennen näkyvyys luettiin hitaista liu'uista (RAYS.occ 3/s, occP 6/s) ja metsästä tultaessa odotettiin eron huippua → välähdys tuli myöhässä,
   ja puun taakse kääntyessä väärään aikaan. Nyt: onko kamera suorassa auringossa (glareShade, GLARE_SH_T välein) × maaston kova peitto RAYS.occN × kiekon kova peitto pixH – ilman liukuja;
   sopeutumisvälähdys heti, kun kynnys ylittyy suorassa auringossa (vähintään GLARE_MIN voimalla, KORJAUKSET 276).
   Kesto GLARE_RISE + GLARE_FALL s (≈ 1,3 s), voimakkuus × satunnainen GLARE_RND (ei aina yhtä voimakas). Samat säännöt kaikilla alustoilla;
   näkyy, kun säteet tai linssiheijastus on päällä (kuten muutkin auringon ruututehosteet). */
const GLARE_RISE=.1,GLARE_FALL=1.15,GLARE_CD=3.5,GLARE_RND=[.45,1],GLARE_SUN_A=.75,GLARE_VEIL=.225,GLARE_AD_VEIL=.3,GLARE_ON=[1.05,.55],
  GLARE_SV_R=.9,GLARE_SUN_TH=.3,GLARE_DK_R=11,GLARE_DK_N=[3,14],GLARE_AD_R=[.35,.3],GLARE_AD_TH=.35,GLARE_DK_T=.1,GLARE_SH_T=.034,GLARE_MIN=.55,
  GLARE_LIT=.25,GLARE_TENT=.85,GLARE_AREA=[.55,1.35];   /* v4.32 tarkennus: valoisaan tottuneena auringon välähdys × GLARE_LIT (pimeään tottuneena 1); teltta pimeä; alue × GLARE_AREA voimakkuuden mukaan */
/* v4.33 käyttäjä ("kun tulee pimeästä, auringon ympärille blur-ympyrä, joka laajenee nopeasti – melkein heti – ja menee nopeasti piiloon,
   mutta fadella"): hehkuympyrän säde kasvaa GLARE_GROW s:ssa GLARE_R0 → 1 (hidastuen loppua kohti), sopeutumisvälähdys syttyy GLARE_AD_RISE s:ssa
   ja häipyy GLARE_AD_FALL s:ssa (pehmeä loppu). Auringon oma välähdys ennallaan (GLARE_RISE/FALL). */
const GLARE_GROW=.12,GLARE_R0=.3,GLARE_AD_RISE=.05,GLARE_AD_FALL=.9;
/* v4.34 käyttäjä ("kirkastuminen kun tulee puiden varjosta aurinkoon: heti oikealla hetkellä ja luontevasti"): pimeyteen lasketaan myös
   oma varjo – kamera latvuksen tai esteen varjossa auringon suunnassa (glareShade, × GLARE_SH_W), tarkistus GLARE_DK_T s välein. Kun astutaan
   suoraan auringonvaloon (varjo 1 → 0) ja silmä on tottunut hämärään (ero > GLARE_AD_TH), välähdys syttyy samassa ruudussa – ei odoteta
   eron huippua. Lyhyt käynti varjossa ei laukaise (sopeutuminen Ds kasvaa hitaasti GLARE_AD_R). */
const GLARE_SH_W=.62,GLARE_SH_R=18,_glS=new THREE.Vector3(),_glSC=new THREE.Vector3();
function glareShade(){if(!sunDisc.visible||P.inDun)return 0;const c=camera.position,S=_glS.copy(sunDisc.position).sub(c).normalize();if(S.y<=.05)return 0;
  if(typeof nodesNear==='function'&&typeof FR_CROWN!=='undefined'){nodesNear(c.x,c.z,GLARE_SH_R,_glArr);
    for(const n of _glArr){const C=FR_CROWN[n.type];if(!C||!C[1]||n.isLog||!n.alive)continue;_glSC.set(n.x-c.x,n.y+C[0]*n.s-c.y,n.z-c.z);const tt=_glSC.dot(S);if(tt<=0)continue;
      if(_glSC.lengthSq()-tt*tt<(C[1]*n.s)*(C[1]*n.s))return 1;}}
  if(typeof pointBlocked==='function')for(const r of [1.5,3,6,10,16])if(pointBlocked(c.x+S.x*r,c.y+S.y*r,c.z+S.z*r))return 1;return 0;}
const GLARE={el:null,on:false,t:-1,amp:0,sun:0,sv:0,svS:-1,cd:0,D:0,Ds:-1,dkT:0,key:'',kind:'',sh:0,shT:0,big:0};
const _glV=new THREE.Vector3(),_glArr=[];
function glareEnv(t,kind){const ri=kind==='adapt'?GLARE_AD_RISE:GLARE_RISE,fa=kind==='adapt'?GLARE_AD_FALL:GLARE_FALL;return t<0?0:t<ri?sstep(0,ri,t):Math.pow(Math.max(0,1-(t-ri)/fa),1.7);}
function glareDur(kind){return kind==='adapt'?GLARE_AD_RISE+GLARE_AD_FALL:GLARE_RISE+GLARE_FALL;}
function glareGrow(t){const u=clamp(t/GLARE_GROW,0,1);return lerp(GLARE_R0,1,1-Math.pow(1-u,3));}
function glareDark(){if(P.inDun)return 1;let nd=0;if(typeof nodesNear==='function'){nodesNear(P.pos.x,P.pos.z,GLARE_DK_R,_glArr);
    for(const n of _glArr)if(n.alive&&!n.isLog&&(n.s||1)>=.7&&typeof FR_TREE!=='undefined'&&FR_TREE[n.type]&&Math.hypot(n.x-P.pos.x,n.z-P.pos.z)<GLARE_DK_R)nd+=n.type==='aarnipuu'?2:1;}
  return Math.max(sstep(GLARE_DK_N[0],GLARE_DK_N[1],nd),GLARE.sh*GLARE_SH_W,typeof aarniK==='number'?aarniK:0,(typeof indoorK==='number'?indoorK:0)*.9,P.inTent?GLARE_TENT:0);}
function glareFire(amp,sun,kind){GLARE.t=0;GLARE.amp=clamp(amp,0,1)*(GLARE_RND[0]+(GLARE_RND[1]-GLARE_RND[0])*Math.random());GLARE.sun=sun;GLARE.kind=kind;GLARE.cd=GLARE_CD;}
function glareTick(dt){const G=GLARE;dt=Math.min(.1,dt||0);
  if(!G.el){G.el=document.createElement('div');G.el.id='glareFx';$('#game').appendChild(G.el);}
  const live=state==='play'&&(SET.shafts!==false||SET.flare===true),uw=typeof CAM_UW==='number'&&CAM_UW>0,see=live&&!uw&&!P.inDun&&sunDisc.visible;
  /* aurinko: näkyvyys ruudulla */
  let sv=0,px=50,py=50;if(!see)G.sh=0;else if((G.shT-=dt)<=0){G.shT=GLARE_SH_T;G.sh=glareShade();}if(see){_glV.copy(sunDisc.position).project(camera);if(_glV.z<1){const e=Math.max(Math.abs(_glV.x),Math.abs(_glV.y));
      sv=G.sh?0:(RAYS.kb||0)*(RAYS.occN??1)*RAYS.pixH*sstep(GLARE_ON[0],GLARE_ON[1],e);px=(_glV.x*.5+.5)*100;py=(-_glV.y*.5+.5)*100;}}
  const day=see?(RAYS.kb||0):0;
  if(!live){G.svS=-1;G.Ds=-1;G.t=-1;}
  else{G.cd=Math.max(0,G.cd-dt);
    if(!see)G.svS=-1;else{if(G.svS<0)G.svS=sv;
      if(sv-G.svS>GLARE_SUN_TH&&G.cd<=0){glareFire(sstep(GLARE_SUN_TH,GLARE_SUN_TH+.45,sv-G.svS)*lerp(GLARE_LIT,1,clamp(G.Ds*1.6,0,1)),1,'sun');G.svS=sv;}
      G.svS=lerp(G.svS,sv,kExp(GLARE_SV_R,dt));}
    /* sopeutuminen seurataan myös luolastossa ja veden alla (ulos tultaessa välähdys), laukaisu vain näkyvissä */
    if((G.dkT-=dt)<=0){G.dkT=GLARE_DK_T;G.D=glareDark();if(G.Ds<0)G.Ds=G.D;const gap=G.Ds-G.D;
      if(see&&day>.2&&gap>GLARE_AD_TH&&!G.sh&&G.cd<=0){glareFire(lerp(GLARE_MIN,1,sstep(GLARE_AD_TH,GLARE_AD_TH+.4,gap))*Math.min(1,day*1.4),1,'adapt');G.Ds=G.D;}}
    G.Ds=lerp(G.Ds,G.D,kExp(G.D>G.Ds?GLARE_AD_R[0]:GLARE_AD_R[1],dt));}
  G.sv=sv;
  /* piirto */
  let a=0;if(G.t>=0){G.t+=dt;a=G.amp*glareEnv(G.t,G.kind);if(G.t>glareDur(G.kind))G.t=-1;}
  const sunA=a*GLARE_SUN_A*Math.max(G.sun?1:0,sv),veil=a*(G.kind==='adapt'?GLARE_AD_VEIL:GLARE_VEIL);
  if(a<.004){if(G.on){G.on=false;G.key='';G.el.style.opacity='0';G.el.style.background='none';}return;}
  const r=Math.min(innerWidth,innerHeight)*lerp(GLARE_AREA[0],GLARE_AREA[1],G.amp)*glareGrow(Math.max(0,G.t)),k=`${px.toFixed(1)},${py.toFixed(1)},${sunA.toFixed(3)},${veil.toFixed(3)},${Math.round(r)}`;if(k===G.key)return;G.key=k;G.on=true;
  const C='255,247,230';G.el.style.opacity='1';
  G.el.style.background=(sunA>.003?`radial-gradient(circle at ${px.toFixed(1)}% ${py.toFixed(1)}%,rgba(${C},${sunA.toFixed(3)}) 0px,rgba(${C},${(sunA*.4).toFixed(3)}) ${Math.round(r*.16)}px,rgba(${C},0) ${Math.round(r*.8)}px),`:'')+`rgba(255,250,240,${veil.toFixed(3)})`;}
// Auringon pehmeä pyöreä hehku: säteittäinen liukuväri (additiivinen sprite) auringon ympärillä. Säteet häivytetään, kun katse
// osoittaa kohti aurinkoa, koska pitkien tasojen päät näkyisivät silloin neliönä.
/* v2.39: hehku pienempi ja läpinäkyvämpi (koko 150 → 90, voimakkuus × SUN_GLOW_K; taivaan hehku kapeampi ja himmeämpi) */
const SUN_GLOW_S=90,SUN_GLOW_K=.45;
const sunGlow=(function(){const t=canvasTex((g,s)=>{const gr=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);gr.addColorStop(0,'rgba(255,246,220,1)');gr.addColorStop(.12,'rgba(255,238,200,.55)');gr.addColorStop(.35,'rgba(255,225,170,.16)');gr.addColorStop(1,'rgba(255,215,160,0)');g.fillStyle=gr;g.fillRect(0,0,s,s);},128);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,opacity:.0}));sp.scale.setScalar(SUN_GLOW_S);sp.renderOrder=-5;scene.add(sp);return sp;})();
// Salama: sahalaitainen valkoinen jono pilvestä maahan, näkyy lyhyen hetken (strikeBolt()).
let boltGrp=null,boltT=0;
function strikeBolt(aw,dw,at){if(boltGrp){scene.remove(boltGrp);boltGrp=null;}   /* v4.63 at = {x,z,r}: maailman piste ja yhteinen satunnaisluku (moninpeli: sama salama kaikilla) */
  const rnd=at&&at.r?at.r:Math.random;
  const d=new V3();camera.getWorldDirection(d);const a0=aw!=null?aw:Math.atan2(d.x,d.z)+(rnd()-.5)*1.7,dist=at?150:dw!=null?dw:110+rnd()*150,bx0=at?at.x:camera.position.x+Math.sin(a0)*dist,bz0=at?at.z:camera.position.z+Math.cos(a0)*dist;
  const top=CLOUDS[0].userData.h+10,bot=Math.max(0,terrainH(bx0,bz0)),g=new THREE.Group(),bm=new THREE.MeshBasicMaterial({color:0xeaf2ff,fog:false});
  const chain=(x0,y0,z0,x1,y1,z1,w,n)=>{let px=x0,py=y0,pz=z0;for(let i=1;i<=n;i++){const t=i/n,nx=x0+(x1-x0)*t+(i<n?(rnd()-.5)*dist*.07:0),ny=y0+(y1-y0)*t,nz=z0+(z1-z0)*t+(i<n?(rnd()-.5)*dist*.07:0);
      const L=Math.hypot(nx-px,ny-py,nz-pz),seg=new THREE.Mesh(new THREE.BoxGeometry(w,L,w),bm);seg.position.set((px+nx)/2,(py+ny)/2,(pz+nz)/2);seg.lookAt(nx,ny,nz);seg.rotateX(Math.PI/2);g.add(seg);px=nx;py=ny;pz=nz;}return[px,py,pz];};
  chain(bx0,top,bz0,bx0+(rnd()-.5)*20,bot,bz0+(rnd()-.5)*20,1.1,14);
  for(let b=0;b<2;b++){const sy=top-(.2+rnd()*.5)*(top-bot);chain(bx0,sy,bz0,bx0+(rnd()-.5)*60,sy-30-rnd()*30,bz0+(rnd()-.5)*60,.6,5);}
  scene.add(g);boltGrp=g;boltT=.28;if(typeof gesBolt==='function')gesBolt(bx0,bz0);return{x:bx0,z:bz0};}
const rain=(function(){const N=900,g=new THREE.BufferGeometry(),p=new Float32Array(N*6);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(N*6).fill(1),3));const l=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.45,vertexColors:true}));l.frustumCulled=false;l.visible=false;scene.add(l);const r=mulberry32(9);for(let i=0;i<N;i++){const x=(r()-.5)*50,y=r()*30,z=(r()-.5)*50;p.set([x,y,z,x+.05,y+.7,z],i*6);}return l;})();
