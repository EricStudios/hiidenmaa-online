'use strict';
/* v4.65 PINTOJEN TEKSTUURIT (käyttäjä: "lisää normaaliin peliin yksinkertaisia tekstuureja sinne, missä eniten tarvitsee, tosi optimoidusti ja vähän").
   Yksi 64 × 64 px tekstuuri (R = kiven pilkut, G = kaarnan pystyjuovat, B = lehtien ja nurmen läikät) ja YKSI luku per pikseli: puut, kivet, malmit, pensaat ja maa.
   Kuvio valitaan pinnan oman värin mukaan, keskiarvo 0,5 → kaukana mipmap häivyttää sen pois. Asetus SET.surfTex (Medium→, oma kytkin Grafiikka-sivulla);
   pois päältä varjostin on täsmälleen vanha (ei hintaa). Vain ulkonäkö – ei törmäyksiä eikä logiikkaa.
   Sama materiaalikoukku matHook palvelee Mega-grafiikkaa (mega.js). */
const MATH=new Map();   /* materiaali → {obc, key, own, flat, tag} (Map eikä userData: Material.clone kopioi userDatan) */
function matHook(m,tag,inject,flat){const o=MATH.get(m);if(o&&o.tag===tag)return false;const q=o||{obc:m.onBeforeCompile,key:Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey')?m.customProgramCacheKey:null,flat:m.flatShading,tag:''};
  q.tag=tag;MATH.set(m,q);m.onBeforeCompile=(sh,r)=>{q.obc.call(m,sh,r);inject(sh,m);};const k0=q.key?null:q.obc.toString();m.customProgramCacheKey=()=>(q.key?q.key.call(m):k0)+'|'+tag;if(flat!=null)m.flatShading=flat;m.needsUpdate=true;return true;}
function matUnhook(m){const q=MATH.get(m);if(!q)return;m.onBeforeCompile=q.obc;if(q.key)m.customProgramCacheKey=q.key;else delete m.customProgramCacheKey;m.flatShading=q.flat;m.needsUpdate=true;MATH.delete(m);}
const matSrc=m=>String((MATH.get(m)||{}).obc||m.onBeforeCompile);   /* alkuperäinen varjostinmuutos (tarkistus.mjs) */
const SURF={tex:null,on:false,u:{tSurf:{value:null}},A:[.34,.42,.3,.17]};   /* A: kivi, kaarna, lehdet, maa */
function surfTexMake(){if(SURF.tex)return SURF.tex;const S=64,D=new Uint8Array(S*S*4),q=mulberry32(9127),A=[0,1,2].map(()=>new Float32Array(S*S).fill(.5)),W=v=>((v%S)+S)%S,
    dab=(a,x,y,w,h,v)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)a[W(y+j)*S+W(x+i)]=v;};
  for(let i=0;i<230;i++)dab(A[0],q()*S|0,q()*S|0,1+q()*4|0,1+q()*3|0,.2+q()*.6);for(let i=0;i<5;i++){let x=q()*S|0,y=q()*S|0;for(let k=0;k<16;k++){dab(A[0],x,y,1,1,.05);x+=q()<.6?1:0;y+=q()<.5?1:q()<.3?-1:0;}}
  for(let i=0;i<150;i++)dab(A[1],q()*S|0,q()*S|0,1+q()*2|0,6+q()*16|0,.15+q()*.65);
  for(let i=0;i<260;i++)dab(A[2],q()*S|0,q()*S|0,2+q()*3|0,1+q()*3|0,.2+q()*.6);
  for(let c=0;c<3;c++){let m=0;for(const v of A[c])m+=v;m=.5-m/(S*S);for(let i=0;i<S*S;i++)D[i*4+c]=Math.round(clamp(A[c][i]+m,0,1)*255);}for(let i=0;i<S*S;i++)D[i*4+3]=255;
  const t=new THREE.DataTexture(D,S,S,THREE.RGBAFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;SURF.u.tSurf.value=t;return SURF.tex=t;}
const surfInj=terr=>sh=>{sh.uniforms.tSurf=SURF.u.tSurf;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSfP,vSfN;').replace('#include <begin_vertex>',`#include <begin_vertex>
  vSfP=position;vSfN=abs(normal);
  #ifdef USE_INSTANCING
  vSfP=position*length(instanceMatrix[0].xyz)+fract(instanceMatrix[3].xyz*.37)*5.;
  #endif`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tSurf;varying vec3 vSfP,vSfN;').replace('#include <alphamap_fragment>',terr?`{vec3 sfT=texture2D(tSurf,vSfP.xz*.42).rgb;vec3 sfC=diffuseColor.rgb;float sfG=step(max(sfC.r,sfC.b),sfC.g);diffuseColor.rgb*=1.+((sfG>.5?sfT.b:sfT.r)-.5)*${SURF.A[3].toFixed(2)};}
  #include <alphamap_fragment>`:`{vec2 sfU=vSfN.y>max(vSfN.x,vSfN.z)?vSfP.xz:(vSfN.x>vSfN.z?vSfP.zy:vSfP.xy);vec3 sfT=texture2D(tSurf,sfU*.8).rgb,sfC=diffuseColor.rgb;float sfM=max(sfC.r,max(sfC.g,sfC.b)),sfL=min(sfC.r,min(sfC.g,sfC.b));
   float sfK=sfC.g>max(sfC.r,sfC.b)*1.04?(sfT.b-.5)*${SURF.A[2].toFixed(2)}:sfM-sfL<sfM*.2?(sfT.r-.5)*${SURF.A[0].toFixed(2)}:(sfT.g-.5)*${SURF.A[1].toFixed(2)};diffuseColor.rgb*=1.+sfK;}
  #include <alphamap_fragment>`);};
const SURF_INJ=surfInj(false),SURF_INJ_T=surfInj(true);
const surfMats=()=>[[vcMat,0],[treeMat,0],[terrainMesh.material,1],[FT_MAT,1]];
/* applyGfx: Mega-tekstuurit (mega.js) korvaavat tämän */
function surfApply(){const mega=typeof megaLvl==='function'&&megaLvl()>=2,on=!!SET.surfTex&&!mega;SURF.on=on;if(mega)return;
  if(on)surfTexMake();for(const [m,t] of surfMats())if(on){const q=MATH.get(m);if(!q||q.tag!=='sfs')matHook(m,t?'sfT':'sf',t?SURF_INJ_T:SURF_INJ);}else{const q=MATH.get(m);if(q&&/^sf/.test(q.tag))matUnhook(m);}}
