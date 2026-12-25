'use strict';
/* Hiidenmaa Online – gigalight.js (v4.81)
   KAUKAVALOT (Mega-tekstuurit ja Giga). Pelissä on 6 oikeaa pistevaloa, ja ne annetaan lähimmille lähteille. Ennen loput lähteet eivät valaisseet mitään → valo syttyi tyhjästä,
   kun pelaaja käveli lähemmäs (ulottuvuudet, Hautakumpu, leirit). Nyt loput (enintään FL_N) lasketaan varjostimessa kevyesti samalla vaimennuskaavalla: ei varjoja eikä kiiltoa,
   mutta sama kirkkaus. Kun lähde saa oikean valon, kirkkaus ei muutu – mukaan tulevat vain varjot ja kiilto. Sumu rajaa näkyvyyden kuten ennenkin. */
const FL_N=24,FLT={t:0,L:[],V:[],k:1};
for(let i=0;i<FL_N;i++)FLT.V.push(new THREE.Vector4());
MGU.uFLp={value:FLT.V};MGU.uFLc={value:Array.from({length:FL_N},()=>new THREE.Vector3())};MGU.uFLn={value:new THREE.Vector3(0,17,1.5)};
/* mega.js mgInj: valon osuma maailman koordinaateissa; kaava = three.js:n PointLight (ei fysikaalinen) hajaheijastus */
const FL_DEF=`uniform vec4 uFLp[${FL_N}];uniform vec3 uFLc[${FL_N}],uFLn;`;
const FL_GLSL=`if(uFLn.x>.5){mat3 fM=mat3(viewMatrix);vec3 fP=(-vViewPosition-viewMatrix[3].xyz)*fM,fNn=normal*fM,fS=vec3(0.);for(int i=0;i<${FL_N};i++){if(float(i)>=uFLn.x)break;vec3 d=uFLp[i].xyz-fP;float l2=dot(d,d);if(l2<uFLn.y*uFLn.y){float l=sqrt(l2);fS+=uFLc[i]*max(0.,dot(fNn,d)/max(l,.01))*pow(1.-l/uFLn.y,uFLn.z);}}outgoingLight+=diffuseColor.rgb*(1.-metalnessFactor*.6)*fS;}`;
const _flC=new THREE.Color();
function flTick(dt){const U=MGU.uFLn.value;if(MEGA.lvl<2||state==='menu'){U.x=0;FLT.L.length=0;return;}
  const c=P.pos,R=LIGHTS[0].distance,D=Math.min(170,(scene.fog?scene.fog.far:90)+R);FLT.t-=dt;
  if(FLT.t<=0){FLT.t=.2;const L=[];for(const s of lightSources){if(!!s.dun!==P.inDun)continue;const d=Math.hypot(s.x-c.x,(s.y-c.y)*1.5,s.z-c.z);if(d<D&&s.on())L.push([d,s]);}
    L.sort((a,b)=>a[0]-b[0]);const n=FL_N+LIGHTS.length;FLT.r=L.length>n?L[n][0]:D;FLT.L=L.slice(0,n).map(q=>q[1]);}
  /* oikean valon jo saaneet pois; samalla himmennyskerroin (LIGHT_CAP) kuin oikeilla */
  const real=new Set();let rr=0;for(const l of LIGHTS)if(l.userData.src&&l.userData.base){real.add(l.userData.src);rr++;}
  let n=0;const K=realmLK()*(typeof gflDay==='function'?gflDay():1)*1.15*.93*(FLT.cap||1),C=MGU.uFLc.value;
  for(const s of FLT.L){if(n>=FL_N)break;if(real.has(s)||!s.on())continue;const d=Math.hypot(s.x-c.x,(s.y-c.y)*1.5,s.z-c.z),w=1-sstep(FLT.r*.82,FLT.r,d);if(w<=0)continue;
    const f=.95+.05*Math.sin(playTime*(7+(n%5)*1.3)+s.x*3);_flC.setHex(s.c);FLT.V[n].set(s.x,s.y,s.z,1);C[n].set(_flC.r,_flC.g,_flC.b).multiplyScalar(s.i*K*w*f);n++;}
  U.set(n,R,LIGHTS[0].decay);}
