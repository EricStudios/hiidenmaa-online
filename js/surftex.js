'use strict';
/* v4.65 PINTOJEN TEKSTUURIT (käyttäjä: "lisää normaaliin peliin yksinkertaisia tekstuureja sinne, missä eniten tarvitsee, tosi optimoidusti ja vähän").
   Yksi 64 × 64 px tekstuuri (R = kiven pilkut, G = kaarnan pystyjuovat, B = lehtien ja nurmen läikät) ja YKSI luku per pikseli: puut, kivet, malmit, pensaat ja maa.
   Kuvio valitaan pinnan oman värin mukaan, keskiarvo 0,5 → kaukana mipmap häivyttää sen pois. Asetus SET.surfTex (Medium→, oma kytkin Grafiikka-sivulla);
   pois päältä varjostin on täsmälleen vanha (ei hintaa). Vain ulkonäkö – ei törmäyksiä eikä logiikkaa.
   Sama materiaalikoukku matHook palvelee Mega-grafiikkaa (mega.js). */
/* v4.69 m.dispose() molemmissa (KORJAUKSET 261): three.js muistaa materiaalin vanhat varjostimet, mutta ei niiden uniform-arvoja → toisella päällekytkennällä kuviot puuttuivat ja osa pinnoista ei piirtynyt. Vapautus pakottaa uuden rakennuksen. */
const MATH=new Map();   /* materiaali → {obc, key, own, flat, tag} (Map eikä userData: Material.clone kopioi userDatan) */
function matHook(m,tag,inject,flat){const o=MATH.get(m);if(o&&o.tag===tag)return false;const q=o||{obc:m.onBeforeCompile,key:Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey')?m.customProgramCacheKey:null,flat:m.flatShading,tag:''};
  q.tag=tag;MATH.set(m,q);m.dispose();m.onBeforeCompile=(sh,r)=>{q.obc.call(m,sh,r);inject(sh,m);};const k0=q.key?null:q.obc.toString();m.customProgramCacheKey=()=>(q.key?q.key.call(m):k0)+'|'+tag;if(flat!=null)m.flatShading=flat;m.needsUpdate=true;return true;}
function matUnhook(m){const q=MATH.get(m);if(!q)return;m.onBeforeCompile=q.obc;if(q.key)m.customProgramCacheKey=q.key;else delete m.customProgramCacheKey;m.flatShading=q.flat;m.dispose();m.needsUpdate=true;MATH.delete(m);}
const matSrc=m=>String((MATH.get(m)||{}).obc||m.onBeforeCompile);   /* alkuperäinen varjostinmuutos (tarkistus.mjs) */
/* v4.69 (käyttäjä: "tekstuurien piirto tai LOD-voimakkuus tavallisiin asetuksiin, muuttuu esiasetuksen mukana"): SET.texLod 0–4. d = kuvio häipyy tähän mennessä (m)
   eikä varjostin enää lue tekstuuria sen takana, b = tarkkuuden pudotus (mip-taso), a = vinojen pintojen terävyys (anisotropia). Koskee pintojen kuvioita, rakennusten ja
   luolien tekstuureja (TEX) ja Mega-tekstuureja. */
const TEX_LOD=[{d:14,b:1.2,a:1},{d:28,b:.6,a:1},{d:60,b:0,a:2},{d:120,b:0,a:4},{d:1e5,b:-.3,a:8}];
const texLodN=()=>clamp(SET.texLod==null?2:+SET.texLod|0,0,4);
const SURF={tex:null,on:false,u:{tSurf:{value:null},uTexD:{value:60},uTexB:{value:0}},A:[.34,.42,.3,.17]};
let texLodV=-1;function texLodApply(){const n=texLodN(),q=TEX_LOD[n];SURF.u.uTexD.value=(typeof megaLvl==='function'&&megaLvl()>=2?Math.max(22,q.d):q.d)/* v4.79 Mega: Lowkin vähintään 22 m, liuku pehmeä (mega.js mF) */*(typeof mgOp==='function'?mgV('T'):1);SURF.u.uTexB.value=q.b;if(n===texLodV)return;texLodV=n;const mx=renderer.capabilities.getMaxAnisotropy();
  for(const k in TEX){const t=TEX[k];if(!t||!t.isTexture)continue;t.anisotropy=Math.min(mx,q.a);t.minFilter=n?THREE.LinearMipmapLinearFilter:THREE.LinearMipmapNearestFilter;t.needsUpdate=true;}
  if(typeof MGT!=='undefined'&&MGT.tex){MGT.tex.anisotropy=Math.min(mx,q.a);MGT.tex.needsUpdate=true;}}   /* A: kivi, kaarna, lehdet, maa */
function surfTexMake(){if(SURF.tex)return SURF.tex;const S=64,D=new Uint8Array(S*S*4),q=mulberry32(9127),A=[0,1,2].map(()=>new Float32Array(S*S).fill(.5)),W=v=>((v%S)+S)%S,
    dab=(a,x,y,w,h,v)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)a[W(y+j)*S+W(x+i)]=v;};
  for(let i=0;i<230;i++)dab(A[0],q()*S|0,q()*S|0,1+q()*4|0,1+q()*3|0,.2+q()*.6);for(let i=0;i<5;i++){let x=q()*S|0,y=q()*S|0;for(let k=0;k<16;k++){dab(A[0],x,y,1,1,.05);x+=q()<.6?1:0;y+=q()<.5?1:q()<.3?-1:0;}}
  for(let i=0;i<150;i++)dab(A[1],q()*S|0,q()*S|0,1+q()*2|0,6+q()*16|0,.15+q()*.65);
  for(let i=0;i<260;i++)dab(A[2],q()*S|0,q()*S|0,2+q()*3|0,1+q()*3|0,.2+q()*.6);
  for(let c=0;c<3;c++){let m=0;for(const v of A[c])m+=v;m=.5-m/(S*S);for(let i=0;i<S*S;i++)D[i*4+c]=Math.round(clamp(A[c][i]+m,0,1)*255);}for(let i=0;i<S*S;i++)D[i*4+3]=255;
  const t=new THREE.DataTexture(D,S,S,THREE.RGBAFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;SURF.u.tSurf.value=t;return SURF.tex=t;}
/* v4.72 käyttäjän kuva: ylhäältä maassa ja hiekassa näkyi 2 m ruudukko (kuvio toistuu). Maahan kaksi näytettä eri kulmassa ja koossa, sekoitus epäsäännöllisen kohinan mukaan (tlK), ja kuvio
   laimenee kauempana (tlF). Käytössä sekä kevyissä (surfInj) että Mega-tekstuureissa (mega.js mgInj). KORJAUKSET 279 */
const TILE_GLSL=`float tlH(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
  float tlN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(tlH(i),tlH(i+vec2(1.,0.)),f.x),mix(tlH(i+vec2(0.,1.)),tlH(i+1.),f.x),f.y);}
  float tlK(vec2 p){return smoothstep(.36,.64,tlN(p*.31)*.6+tlN(p*.83+7.)*.4);}
  vec2 tlR(vec2 p){return vec2(p.x*.7986-p.y*.6018,p.x*.6018+p.y*.7986)*.713+vec2(.37,.61);}
  float tlF(float d){return mix(1.,.2,smoothstep(12.,45.,d));}`;
const surfInj=terr=>sh=>{for(const k in SURF.u)sh.uniforms[k]=SURF.u[k];
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSfP,vSfN;').replace('#include <begin_vertex>',`#include <begin_vertex>
  vSfP=position;vSfN=abs(normal);
  #ifdef USE_INSTANCING
  vSfP=position*length(instanceMatrix[0].xyz)+fract(instanceMatrix[3].xyz*.37)*5.;
  #endif`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tSurf;uniform float uTexD,uTexB;varying vec3 vSfP,vSfN;'+(terr?'\n'+TILE_GLSL:'')).replace('#include <alphamap_fragment>',terr?`float sfD=1.-smoothstep(uTexD*.6,uTexD,length(vViewPosition));if(sfD>.004){vec2 sfQ=vSfP.xz*.42;vec3 sfT=mix(vec3(.5),mix(texture2D(tSurf,sfQ,uTexB).rgb,texture2D(tSurf,tlR(sfQ),uTexB).rgb,tlK(vSfP.xz)),sfD*tlF(length(vViewPosition)));vec3 sfC=diffuseColor.rgb;float sfG=step(max(sfC.r,sfC.b),sfC.g);diffuseColor.rgb*=1.+((sfG>.5?sfT.b:sfT.r)-.5)*${SURF.A[3].toFixed(2)};}
  #include <alphamap_fragment>`:`float sfD=1.-smoothstep(uTexD*.6,uTexD,length(vViewPosition));if(sfD>.004){vec2 sfU=vSfN.y>max(vSfN.x,vSfN.z)?vSfP.xz:(vSfN.x>vSfN.z?vSfP.zy:vSfP.xy);vec3 sfT=mix(vec3(.5),texture2D(tSurf,sfU*.8,uTexB).rgb,sfD),sfC=diffuseColor.rgb;float sfM=max(sfC.r,max(sfC.g,sfC.b)),sfL=min(sfC.r,min(sfC.g,sfC.b));
   float sfK=sfC.g>max(sfC.r,sfC.b)*1.04?(sfT.b-.5)*${SURF.A[2].toFixed(2)}:sfM-sfL<sfM*.2?(sfT.r-.5)*${SURF.A[0].toFixed(2)}:(sfT.g-.5)*${SURF.A[1].toFixed(2)};diffuseColor.rgb*=1.+sfK;}
  #include <alphamap_fragment>`);};
const SURF_INJ=surfInj(false),SURF_INJ_T=surfInj(true);
const surfMats=()=>[[vcMat,0],[treeMat,0],[barkMat,0],[terrainMesh.material,1],[FT_MAT,1]];
/* applyGfx: Mega-tekstuurit (mega.js) korvaavat tämän */
function surfApply(){texLodApply();const mega=typeof megaLvl==='function'&&megaLvl()>=2,on=!!SET.surfTex&&!mega;SURF.on=on;if(mega)return;
  if(on)surfTexMake();for(const [m,t] of surfMats())if(on){const q=MATH.get(m);if(!q||q.tag!=='sfs')matHook(m,t?'sfT':'sf',t?SURF_INJ_T:SURF_INJ);}else{const q=MATH.get(m);if(q&&/^sf/.test(q.tag))matUnhook(m);}}
