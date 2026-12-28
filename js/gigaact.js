/* Hiidenmaa – gigaact.js (v4.74)
   GIGAN TOIMINNOT: mitä maailmassa tapahtuu, näkyy oikealta. Sirut, multa ja kivet lentävät, pomppivat ja jäävät hetkeksi maahan; veri roiskuu ja jättää jäljen, sade huuhtoo sen;
   puu pudottaa lehtiä kaatuessaan ja nostaa pölyn; vedessä renkaat, vana, läiskähdys ja valuminen (SET.gigaWater).
   Lähteet: burst (state.js) sekä hahmojen, olentojen ja esineiden paikat, jotka jokainen kone tietää jo → muut pelaajat näkyvät samoin ilman verkkoviestejä.
   VAIN ULKONÄKÖ: ei törmäyksiä, ei fysiikkaa, ei pelin satunnaislukuja (_gfR), ei lue pelilogiikkaan mitään takaisin. */
'use strict';
const GA={R:[],ri:0,N:14,U:{uRg:{value:[...Array(14)].map(()=>new THREE.Vector4(0,0,99,0))},uRgN:{value:0},uRgR:{value:0}},tr:new WeakMap(),q:[],dc:null,dA:[],di:0,gs:new WeakSet(),g0:true,wt:0};
Object.assign(WATER_U,GA.U);
const gaOn=()=>MEGA.lvl>=3,gaK=()=>(mgPh()?.55:1)*mgV('P');
/* maan pinta hiukkasille */
const gaFl=(x,y,z)=>P.inDun?DUN.y:Math.max(terrainH(x,z),y-3);
function gaSurf(x,z){if(P.inDun)return 'kivi';if(GX.snow>.5&&terrainH(x,z)>.6)return 'lumi';const b=zoneAt(x,z);return b==='beach'||b==='kangas'?'hiekka':b==='peak'?'lumi':b==='rakka'||b==='mountain'||b==='tunturi'?'kivi':b==='moor'?'tuhka':'ruoho';}
const GA_SC={ruoho:[.3,.23,.14],hiekka:[.72,.6,.4],kivi:[.42,.4,.37],lumi:[.9,.93,.98],tuhka:[.25,.24,.24]};
const gaL=()=>P.inDun?.42:.2+.8*lightK;
function gaPuff(x,y,z,c,k,n){const l=gaL(),w=!P.inDun&&GX.wet>.4?.35:1;for(let i=0;i<n;i++)gp({x:x+gfN(-.3,.3)*k,y:y+gfN(.03,.2),z:z+gfN(-.3,.3)*k,vx:gfN(-1,1)*k*1.6,vy:gfN(.15,.7)*k,vz:gfN(-1,1)*k*1.6,life:gfN(.8,1.9),s:.22*k+.08,s1:gfN(.8,1.5)*k+.2,c:[c[0]*l,c[1]*l,c[2]*l],a:.24*w,k:5,dr:2.4,w:.12,in:.08});}
/* kappaleet: laji 8 sälö, 9 murikka; bn = pomput, st = jää maahan sekunneiksi */
function gaBits(x,y,z,n,sp,k,C,s0,s1,o={}){const l=gaL(),fl=o.fl??gaFl(x,y,z);n=Math.max(1,Math.round(n*gaK()));for(let i=0;i<n;i++){const c=C[_gfR()*C.length|0],q=gfN(.75,1.2)*l;gp({x:x+gfN(-.12,.12),y:y+gfN(-.05,.15),z:z+gfN(-.12,.12),vx:gfN(-.62,.62)*sp,vy:gfN(.3,1.05)*sp,vz:gfN(-.62,.62)*sp,life:gfN(3.5,8),s:gfN(s0,s1),c:[c[0]*q,c[1]*q,c[2]*q],a:1,k,gr:12,rv:gfN(-13,13),bn:2,st:1,fl:fl+gfN(.012,.03),in:0,...o.p});}}
/* mega.js/gigafx.js gpBurst kutsuu: tapahtuman väri kertoo aineen (sama kutsu kaikilla pelaajilla) */
function gaBurst(x,y,z,c,n,sp){const [r,g,b]=c,M=Math.max(r,g,b),m=Math.min(r,g,b),sat=(M-m)/Math.max(M,.01);sp=Math.min(sp,8);
  if(r>2.2*Math.max(g,b)){const B=+(SET.blood??1);if(!B)return true;const wy=water.position.y;if(!P.inDun&&y<wy-.05){for(let i=0;i<4;i++)gp({x:x+gfN(-.2,.2),y:y+gfN(-.2,.2),z:z+gfN(-.2,.2),vx:gfN(-.25,.25),vy:gfN(-.05,.15),vz:gfN(-.25,.25),life:gfN(3,5),s:.2,s1:gfN(1,1.7),c:[.3*gaL(),.02,.02],a:.4*B,k:5,dr:.8});return true;}   /* vedessä veri leviää pilvenä */
    const fl=gaFl(x,y,z),q=.35+.65*gaL();for(let i=0;i<n*1.5*B*gaK();i++)gp({x,y,z,vx:gfN(-.75,.75)*sp,vy:gfN(.1,1)*sp,vz:gfN(-.75,.75)*sp,life:2,s:gfN(.03,.075),s1:.03,c:[r*.72*q,g*.5*q,b*.5*q],a:1,k:10,gr:12.5,in:0,fl:fl+.02,hit:gaDrop});
    for(let i=0;i<2;i++)gp({x,y,z,vx:gfN(-.4,.4)*sp,vy:gfN(0,.3)*sp,vz:gfN(-.4,.4)*sp,life:gfN(.25,.5),s:.12,s1:.5,c:[r*.6*q,g*.4*q,b*.4*q],a:.34*B,k:5,dr:4,in:0});return true;}
  if(b>=r*1.02&&M>.6){const l=gaL();for(let i=0;i<Math.min(16,n*1.6);i++)gp({x,y,z,vx:gfN(-.7,.7)*sp,vy:gfN(.3,1.2)*sp,vz:gfN(-.7,.7)*sp,life:gfN(.5,1),s:gfN(.03,.06),s1:.025,c:[.8*l,.9*l,.95*l],a:.8,k:10,gr:9.8,in:0});gp({x,y,z,life:.7,s:.2,s1:.9,c:[.8*l,.87*l,.92*l],a:.16,k:5,in:.05});return true;}
  if(sat<.2&&M>.18&&M<.7){gaBits(x,y,z,n*1.1,sp,9,[[.5,.49,.46],[.38,.37,.35],[.62,.6,.56]],.045,.13);for(let i=0;i<Math.min(8,n*.6);i++)gp({x,y,z,vx:gfN(-1,1)*sp,vy:gfN(.1,1.1)*sp,vz:gfN(-1,1)*sp,life:gfN(.18,.45),s:.05,s1:.015,c:[1,.72,.32],a:1,k:1,add:1,gr:9,in:0});gaPuff(x,y,z,[.5,.49,.46],.5+sp*.08,Math.min(5,1+n*.25|0));return true;}
  if(g>r*1.06&&g>b){gaLeaves(x,y,z,n,sp*.5,[c]);return true;}
  if(r>g&&g>b&&r/Math.max(b,.01)>2.2){gaBits(x,y,z,n*1.3,sp,8,[[.74,.55,.34],[.82,.64,.42],[.4,.28,.18]],.07,.17);for(let i=0;i<Math.min(3,1+n*.12);i++)gaPuff(x,y,z,[.66,.52,.36],.38,1);return true;}   /* puu: sälöjä ja sahanpurua */
  if(r>=g&&g>=b&&sat>=.2&&M>.2){gaBits(x,y,z,n*1.7,sp,9,[[r*.8,g*.78,b*.75],[r*.55,g*.52,b*.5],[r,g,b]],.035,.11);if(!P.inDun&&y<terrainH(x,z)+1&&gaSurf(x,z)==='ruoho')gaBits(x,y,z,n*.5,sp*.9,8,[[.3,.42,.16],[.38,.5,.2]],.06,.13);gaPuff(x,y,z,[r,g,b],.4+sp*.07,Math.min(4,1+n*.2|0));return true;}
  return false;}
function gaLeaves(x,y,z,n,sp,C){const l=gaL(),fl=gaFl(x,y,z);for(let i=0;i<n*gaK();i++){const c=C[_gfR()*C.length|0],q=gfN(.8,1.35)*l;gp({x:x+gfN(-.3,.3),y,z:z+gfN(-.3,.3),vx:gfN(-1,1)*sp,vy:gfN(-.1,.9)*sp,vz:gfN(-1,1)*sp,life:gfN(3.5,7),s:gfN(.07,.14),c:[c[0]*q,c[1]*q,c[2]*q],a:1,k:2,gr:1.1,dr:1.3,w:.22,sw:.75,rv:gfN(-5,5),fl:fl+.03,st:1,in:.02});}}

/* ================= VERIJÄLJET ================= */
/* pisara osuu maahan → läiskä; tummuu ja kuivuu, sade huuhtoo. Yksi piirtokutsu, enintään GA_DN läiskää. */
const GA_DN=130;
function gaDecals(){if(GA.dc)return GA.dc;const S=128,c=document.createElement('canvas');c.width=S*4;c.height=S;const g=c.getContext('2d'),r=mulberry32(6613);g.fillStyle='#fff';for(let i=0;i<4;i++){const X=i*S+64,Y=64,D=(x,y,q)=>{g.beginPath();g.arc(clamp(x,i*S+q+2,(i+1)*S-q-2),clamp(y,q+2,S-q-2),q,0,7);g.fill();};D(X,Y,19+r()*8);for(let k=0;k<9;k++){const a=r()*7,d=10+r()*14;D(X+Math.cos(a)*d,Y+Math.sin(a)*d,6+r()*9);}for(let k=0;k<17;k++){const a=r()*7,d=28+Math.pow(r(),1.6)*30,q=1+r()*4*(1-(d-28)/40);D(X+Math.cos(a)*d,Y+Math.sin(a)*d,q);if(r()<.5)for(let j=1;j<5;j++)D(X+Math.cos(a)*(d-j*4),Y+Math.sin(a)*(d-j*4),q*(.45+.1*j));}}
  const t=new THREE.CanvasTexture(c),G=new THREE.PlaneGeometry(1,1);G.rotateX(-Math.PI/2);const at=new THREE.InstancedBufferAttribute(new Float32Array(GA_DN*4),4);G.setAttribute('aDc',at);
  const m=new THREE.MeshStandardMaterial({color:0xffffff,alphaMap:t,transparent:true,depthWrite:false,roughness:.22,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});m.onBeforeCompile=sh=>{sh.vertexShader='attribute vec4 aDc;varying vec4 vDc;\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvUv=vec2((uv.x+aDc.x)*.25,uv.y);vDc=aDc;');sh.fragmentShader='varying vec4 vDc;\n'+sh.fragmentShader.replace('#include <alphamap_fragment>','#include <alphamap_fragment>\ndiffuseColor.a*=vDc.y;if(diffuseColor.a<.01)discard;diffuseColor.rgb=mix(vec3(.3,.012,.01),vec3(.1,.028,.018),vDc.z);').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.16,.85,vDc.z);');};m.customProgramCacheKey=()=>'gaDecal';
  const o=new THREE.InstancedMesh(G,m,GA_DN);o.count=0;o.frustumCulled=false;o.receiveShadow=true;o.raycast=()=>{};o.userData.go=1;o.renderOrder=.5;MG_FWD.set(G,null);scene.add(o);GA.dt=at;return GA.dc=o;}
const _gaM=new THREE.Matrix4(),_gaQ=new THREE.Quaternion(),_gaP=new THREE.Vector3(),_gaS=new THREE.Vector3(),_gaU=new THREE.Vector3(0,1,0),_gaR=new THREE.Quaternion();
function gaDrop(o){if(_gfR()<.45)return;const s=gfN(.1,.34)*(o.s/.05);gaSplat(o.x,o.fl,o.z,s);}
function gaSplat(x,y,z,s){const d=gaDecals(),i=GA.di++%GA_DN;if(!P.inDun){y=terrainH(x,z)+.015;_gaP.set(terrainH(x-.25,z)-terrainH(x+.25,z),.5,terrainH(x,z-.25)-terrainH(x,z+.25)).normalize();}else _gaP.set(0,1,0);_gaQ.setFromUnitVectors(_gaU,_gaP).multiply(_gaR.setFromAxisAngle(_gaU,gfN(0,6.28)));d.setMatrixAt(i,_gaM.compose(_gaP.set(x,y,z),_gaQ,_gaS.set(s,1,s)));d.instanceMatrix.needsUpdate=true;d.count=Math.max(d.count,i+1);GA.dA[i]={t:0,v:_gfR()*4|0,a:gfN(.75,1)};GA.dT=0;}
function gaDecTick(dt){if(!GA.dc||!GA.dA.length)return;const w=!P.inDun&&wRain>.1?1+wRain*5:1;let live=false;for(const e of GA.dA)if(e){e.t+=dt*w;if(e.t<60)live=true;}if((GA.dT=(GA.dT||0)-dt)>0)return;GA.dT=.25;const A=GA.dt.array;GA.dA.forEach((e,i)=>{A[i*4]=e.v;A[i*4+1]=e.a*(1-sstep(40,60,e.t));A[i*4+2]=sstep(4,30,e.t);});GA.dt.needsUpdate=true;GA.dc.visible=live;if(!live){GA.dA.length=0;GA.di=0;GA.dc.count=0;}}

/* pelin omat verilammikot ja läntit: epäsäännöllinen reuna, tumma märkä keskusta (materiaalit takaisin gaOff / kun läntti poistuu) */
const GA_SP=new Map(),gaSpInj=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vBw;varying vec2 vBl;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBw=(modelMatrix*vec4(position,1.)).xyz;vBl=abs(position.z)<1e-5?position.xy:vec2(0.);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vBw;varying vec2 vBl;\n'+TILE_GLSL).replace('#include <alphamap_fragment>','{float bn=tlN(vBw.xz*7.+vBw.y*3.)*.55+tlN(vBw.xz*19.)*.3+tlN(vBw.xz*47.)*.15,bl=length(vBl),oa=max(opacity,.001),ba=diffuseColor.a/oa;ba*=1.-smoothstep(.42+.6*bn,.5+.6*bn,bl);ba=smoothstep(.2,.55,ba-(1.-ba)*(bn-.2)*1.4);diffuseColor.a=ba*oa;diffuseColor.rgb*=mix(.5,.95,bn)*mix(.72,1.,smoothstep(.2,.9,bl));}\n#include <alphamap_fragment>');};
function gaSplats(){for(const s of splats){const m=s.m.material;if(!GA_SP.has(s)){GA_SP.set(s,m);matHook(m,'gaBl',gaSpInj);}}if(GA_SP.size>splats.length)for(const [s,m] of GA_SP)if(!splats.includes(s)){MATH.delete(m);GA_SP.delete(s);}}
function gaSplatsOff(){for(const [s,m] of GA_SP)if(splats.includes(s))matUnhook(m);else MATH.delete(m);GA_SP.clear();}

/* ================= PUUN KAATUMINEN (state.js fallTree) ================= */
const gaLf=n=>{const L=GA_LF[n.type]||[];return !L.length?L:GX.snow>.45?GA_LF.lumi:SEA.x>.45&&n.type==='koivu'?GA_LF.ruska:L;};   /* v4.89 talvella puusta putoaa lunta, syksyllä koivusta keltaisia lehtiä */
const GA_LF={lumi:[[.84,.89,.96],[.93,.95,1],[.76,.82,.92]],ruska:[[.8,.6,.16],[.74,.42,.14],[.62,.4,.2]],kuusi:[[.17,.3,.16],[.22,.36,.18],[.42,.3,.16]],koivu:[[.48,.62,.26],[.58,.68,.3],[.72,.66,.24]],manty:[[.22,.38,.2],[.27,.42,.22],[.45,.32,.17]],aarnipuu:[[.14,.27,.15],[.18,.32,.19]],kelo:[]};
function gaTreeFall(n,a,k,H,dt){if(!gaOn()||k<.12||k>=1)return;const C=gaLf(n);if(!C.length||dist2(n.x,n.z,camera.position.x,camera.position.z)>3600)return;const th=Math.pow(k,2.6)*Math.PI/2,q=dt*(18+90*k)*gaK()*Math.min(2,n.s);for(let i=0;i<q;i++){if(!gfP(Math.min(1,q-i)))break;const h=H*gfN(.3,1),s=Math.sin(th)*h,w=(1-h/H)*1.5*n.s+.3;gaLeaves(n.x+Math.sin(a)*s+gfN(-w,w),n.y+Math.cos(th)*h,n.z+Math.cos(a)*s+gfN(-w,w),1.9,.8,C);}
  if(k<.45&&gfP(dt*14))gaBits(n.x,n.y+.5,n.z,2,2.4,8,[[.78,.6,.38],[.42,.3,.2]],.06,.16);}
function gaTreeHit(n,a,H){if(!gaOn()||dist2(n.x,n.z,camera.position.x,camera.position.z)>6400)return;const C=gaLf(n),q=Math.min(2.2,n.s),wy=water.position.y;for(let i=0;i<9;i++){const t=(i+.7)/9*H,x=n.x+Math.sin(a)*t,z=n.z+Math.cos(a)*t,y=terrainH(x,z);if(y<wy-.15){if(gigaOn('gigaWater')&&i%2)gaSplash(x,z,.9*q);continue;}const s=gaSurf(x,z);
    for(const e of [-1,1])gp({x:x+Math.cos(a)*e*.4,y:y+.15,z:z-Math.sin(a)*e*.4,vx:Math.cos(a)*e*gfN(1.4,3.2)*q,vy:gfN(.3,1),vz:-Math.sin(a)*e*gfN(1.4,3.2)*q,life:gfN(1.6,3),s:.5*q,s1:gfN(1.8,3)*q,c:GA_SC[s].map(v=>v*gaL()),a:GX.wet>.4?.12:.34,k:5,dr:2,w:.2,in:.05});
    gaBits(x,y+.2,z,3,3.6,9,[GA_SC[s],GA_SC[s].map(v=>v*.7)],.04,.1);if(i>2&&C.length)gaLeaves(x,y+.5,z,7*q,2.6,C);if(i>1)gaBits(x,y+.4,z,2,3.4,8,[[.42,.3,.2],[.76,.58,.36]],.09,.26);}}

/* ================= VESI: RENKAAT, LÄISKÄHDYS, VANA ================= */
function gaRing(x,z,s){const v=GA.U.uRg.value[GA.ri++%GA.N];v.set(x,z,0,s);}
/* k 0,15 = kivi, 0,4 = esine, 1 = hahmo hyppää, 1,6 = iso olento */
function gaSplash(x,z,k){const wy=water.position.y+waveAt(x,z),l=gaL(),c=[.82*l,.9*l,.95*l],q=Math.sqrt(k),n=(12+k*46)*gaK();gaRing(x,z,Math.min(1.5,.35+k));GA.q.push({t:.22,x,z,k});
  for(let i=0;i<n;i++){const a=i/n*6.28+gfN(-.2,.2),v=gfN(.7,1.5)*q;gp({x:x+Math.cos(a)*.16*q,y:wy+.02,z:z+Math.sin(a)*.16*q,vx:Math.cos(a)*v,vy:gfN(1.6,3.9)*q,vz:Math.sin(a)*v,life:1.6,s:gfN(.014,.05)*(.6+q*.5),s1:.016,c,a:.8,k:10,gr:9.8,in:0,fl:wy-.02,hit:_gfR()<.12?gaTiny:null});}
  for(let i=0;i<2+k*3;i++)gp({x:x+gfN(-.2,.2)*q,y:wy+.15,z:z+gfN(-.2,.2)*q,vx:gfN(-.7,.7)*q,vy:gfN(.5,1.7)*q,vz:gfN(-.7,.7)*q,life:gfN(.5,1),s:.2*q,s1:1.1*q,c,a:.24,k:5,dr:2,w:.1,in:.05});
  for(let i=0;i<3+k*4;i++){const a=gfN(0,6.28),d=gfN(.05,.5)*q;gp({x:x+Math.cos(a)*d,y:wy+.03,z:z+Math.sin(a)*d,vx:Math.cos(a)*.35,vz:Math.sin(a)*.35,life:gfN(1.2,2.6),s:.1*q,s1:.3*q,c,a:.16,k:5,dr:1,in:.1});}
  gbPlunge(x,z,k);}
const gaTiny=o=>gaRing(o.x,o.z,.12);
/* seuraa hahmoja, olentoja, esineitä ja nuolia: pinnan läpäisy, liike pinnassa, valuminen, laskeutuminen, juoksupöly */
function gaTrack(dt,o,x,y,z,h,r,kind){let e=GA.tr.get(o);if(!e){GA.tr.set(o,e={x,y,z,vy:0,ac:0,st:0,dr:0,in:null});}const wy=water.position.y,dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz),wat=gigaOn('gigaWater')&&!P.inDun;if(d>6||Math.abs(y-e.y)>8){e.x=x;e.y=y;e.z=z;e.vy=0;e.in=null;return;}
  const vy=dt>0?(y-e.y)/dt:0,sp=dt>0?d/dt:0;e.sp=lerp(e.sp||0,sp,kExp(9,dt));const T=P.inDun?-99:terrainH(x,z),inn=!P.inDun&&T<wy-.12&&y<wy+(o.mesh?e.in?.85:.42:-.06);   /* pudotettu esine jää pelissä kellumaan pintaan */
  if(wat){if(e.in===false&&inn){const v=Math.max(-e.vy,-vy,e.sp*.3);if(v>.9)gaSplash(x,z,clamp(v/8.5,.12,1.3)*Math.sqrt(r/.38));}
    if(inn)gbBody(dt,o,e,x,y,z,h,r,kind);
    if(inn&&y+h>wy){e.ac+=d;const stp=.42+r*.5;if(e.ac>stp){e.ac=0;gaRing(x,z,clamp(.16+e.sp*.085,.1,.75)*Math.min(1.4,r/.38));
        if(e.sp>1.7&&kind<2){const c=gaL(),n=Math.round(clamp(e.sp*1.3,2,9)*gaK()),ux=dx/(d||1),uz=dz/(d||1);for(let i=0;i<n;i++){const s=i%2?1:-1;gp({x:x+ux*r-uz*s*r*.7,y:wy+.03,z:z+uz*r+ux*s*r*.7,vx:ux*e.sp*.45-uz*s*gfN(.4,1.5),vy:gfN(.5,1.3)+e.sp*.16,vz:uz*e.sp*.45+ux*s*gfN(.4,1.5),life:1.2,s:gfN(.025,.06),c:[.82*c,.9*c,.95*c],a:.75,k:10,gr:9.8,in:0,fl:wy-.02});}
          for(const s of [-1,1])gp({x:x-ux*r-uz*s*r*.8,y:wy+.025,z:z-uz*r+ux*s*r*.8,vx:-uz*s*.3,vz:ux*s*.3,life:gfN(1.4,2.4),s:.1,s1:.34*Math.min(1.5,r/.38),c:[.85*c,.92*c,.96*c],a:.13,k:5,dr:.6,in:.12});}}
      if(e.sp<.4&&gfP(dt*(kind<2?.8:.5)))gaRing(x,z,.13);   /* paikallaan: hengitys liikuttaa vettä */}
    if(e.in&&!inn&&kind<2)e.dr=4.5;if(e.dr>0&&!inn){e.dr-=dt;if(gfP(dt*22*Math.min(1,e.dr/3))){const c=gaL(),a=gfN(0,6.28);gp({x:x+Math.cos(a)*r*.8,y:y+gfN(.25,.85)*h,z:z+Math.sin(a)*r*.8,vy:-.4,life:1.2,s:.045,s1:.04,c:[.75*c,.86*c,.92*c],a:.85,k:7,r:0,gr:9.8,in:0,fl:Math.max(P.inDun?DUN.y:T,wy)+.01});}}}
  /* laskeutuminen ja juoksu */
  if(kind<2&&!inn){const big=Math.min(2.6,r/.38),fl=P.inDun?DUN.y:T;if(e.vy<-5.2&&vy>-1.2&&y<fl+3){const s=gaSurf(x,z),k=clamp((-e.vy-4)/9,.25,1)*Math.sqrt(big);for(let i=0;i<12*gaK();i++){const a=i/12*6.28;gp({x:x+Math.cos(a)*.25,y:y+.06,z:z+Math.sin(a)*.25,vx:Math.cos(a)*gfN(1.4,2.8)*k,vy:gfN(.1,.5),vz:Math.sin(a)*gfN(1.4,2.8)*k,life:gfN(.7,1.4),s:.16,s1:gfN(.6,1.1)*k,c:GA_SC[s].map(v=>v*gaL()),a:!P.inDun&&GX.wet>.4?.09:.26,k:5,dr:3.2,in:.04});}gaBits(x,y+.05,z,7*k,2.6*k,9,[GA_SC[s],GA_SC[s].map(v=>v*.7)],.03,.075,{fl:y});if(!P.inDun&&GX.wet>.5)gaWetStep(x,y,z,k*2);}
    else if(e.sp>5&&Math.abs(vy)<3.5&&(P.inDun||y<T+.4)){e.st+=d;if(e.st>1.55){e.st=0;const s=gaSurf(x,z);if(!P.inDun&&GX.wet>.45&&s!=='lumi')gaWetStep(x,y,z,.6*big);else if(s!=='ruoho'||gfP(.35))for(let i=0;i<(s==='ruoho'?1:3);i++)gp({x:x+gfN(-.12,.12),y:y+.05,z:z+gfN(-.12,.12),vx:-dx/(dt||1)*.12+gfN(-.4,.4),vy:gfN(.2,.6),vz:-dz/(dt||1)*.12+gfN(-.4,.4),life:gfN(.6,1.2),s:.1,s1:gfN(.4,.75)*Math.sqrt(big),c:GA_SC[s].map(v=>v*gaL()),a:s==='lumi'?.34:.17,k:5,dr:2.6,w:.1,in:.06});}}}
  e.x=x;e.y=y;e.z=z;e.vy=vy;e.in=inn;}
function gaWetStep(x,y,z,k){const l=gaL();for(let i=0;i<5*k+2;i++)gp({x:x+gfN(-.1,.1),y:y+.04,z:z+gfN(-.1,.1),vx:gfN(-1.3,1.3)*Math.sqrt(k),vy:gfN(.6,1.8)*Math.sqrt(k),vz:gfN(-1.3,1.3)*Math.sqrt(k),life:.7,s:gfN(.02,.045),c:[.62*l,.66*l,.68*l],a:.7,k:10,gr:9.8,in:0,fl:y});}
function gaTick(dt){if(!gaOn()||state==='menu'){gaOff();return;}const U=GA.U,c=camera.position,wat=gigaOn('gigaWater')&&!P.inDun;let n=0;for(const v of U.uRg.value){v.z+=dt;if(v.z<3.4)n=1;}U.uRgN.value=wat&&n?1:0;U.uRgR.value=wat?clamp(seaR(),0,1.2):0;
  for(let i=GA.q.length-1;i>=0;i--){const q=GA.q[i];if((q.t-=dt)>0)continue;GA.q.splice(i,1);const wy=water.position.y,l=gaL(),s=Math.sqrt(q.k);gaRing(q.x,q.z,.2+q.k*.5);for(let j=0;j<(3+q.k*9)*gaK();j++)gp({x:q.x+gfN(-.05,.05),y:wy+.05,z:q.z+gfN(-.05,.05),vx:gfN(-.25,.25),vy:gfN(1.2,4)*s,vz:gfN(-.25,.25),life:1.5,s:gfN(.035,.08),s1:.03,c:[.84*l,.91*l,.95*l],a:.85,k:10,gr:9.8,in:0,fl:wy-.02,hit:j<2?gaTiny:null});}   /* vesipatsas läiskähdyksen keskeltä */
  if(dt>0&&dt<.2){if(!P.dead)gaTrack(dt,P,P.pos.x,P.pos.y,P.pos.z,1.75,.38,0);for(const o of NP.values()){const g=o.f.g;if(g.visible&&!o.dD&&dist2(g.position.x,g.position.z,c.x,c.z)<2500)gaTrack(dt,o,g.position.x,g.position.y,g.position.z,1.75,.38,0);}
    for(const m of mobs)if(!m.dead&&!!m.dun===!!P.inDun&&dist2(m.pos.x,m.pos.z,c.x,c.z)<2000)gaTrack(dt,m,m.pos.x,m.pos.y,m.pos.z,(m.barH||m.def.r*2.6),m.def.r,1);
    if(wat){for(const d of drops)if(d.mesh.visible&&(d.dim||'world')==='world'&&dist2(d.mesh.position.x,d.mesh.position.z,c.x,c.z)<1600)gaTrack(dt,d,d.mesh.position.x,d.mesh.position.y,d.mesh.position.z,.3,.2,2);for(const p of projs)if(dist2(p.m.position.x,p.m.position.z,c.x,c.z)<3600)gaTrack(dt,p,p.m.position.x,p.m.position.y,p.m.position.z,.1,p.kind==='rock'?.6:.12,2);}}
  gaDecTick(dt);gaSplats();
  /* hautakivi: uusi kivi nousee maasta (multa lentää), öisin haalea virvatuli leijuu sen yllä */
  for(const g of graves){if(!GA.gs.has(g)){GA.gs.add(g);if(!GA.g0&&dist2(g.x,g.z,c.x,c.z)<1600){const s=GA_SC[gaSurf(g.x,g.z)];for(let i=0;i<10;i++)gaBits(g.x+gfN(-.5,.5),g.y+.05,g.z+gfN(-.3,.3),2,3.2,9,[s,s.map(v=>v*.65)],.05,.14,{fl:g.y});gaPuff(g.x,g.y,g.z,s,1.3,9);}}
    if(g.mesh&&g.mesh.visible&&dist2(g.x,g.z,c.x,c.z)<900){if(gfP(dt*1.4))gp({x:g.x+gfN(-.5,.5),y:g.y+gfN(.05,.25),z:g.z+gfN(-.5,.5),vx:gfN(-.05,.05),vy:gfN(.02,.08),vz:gfN(-.05,.05),life:gfN(3,5),s:.5,s1:1.2,c:[.5*gaL(),.56*gaL(),.6*gaL()],a:.07,k:5,in:.4});if((P.inDun||lightK<.35)&&gfP(dt*2.2))gp({x:g.x+gfN(-.35,.35),y:g.y+gfN(.4,1.3),z:g.z+gfN(-.35,.35),vy:gfN(.1,.3),life:gfN(2,3.6),s:gfN(.03,.06),c:[.5,.85,1],a:.8,k:1,add:1,sw:.3,tw:2});}}
  GA.g0=false;}
function gaOff(){if(GA_SP.size)gaSplatsOff();GA.U.uRgN.value=0;GA.U.uRgR.value=0;GA.q.length=0;GA.g0=true;if(GA.dc){GA.dc.visible=false;GA.dA.length=0;GA.di=0;GA.dc.count=0;}for(const v of GA.U.uRg.value)v.z=99;}
/* ================= v4.76 MONINPELI: TOISEN PELAAJAN TOIMINTOJEN EFEKTIT =================
   Muut koneet saavat jo tekijän toimintoäänen ja sen paikan ({t:'pfx'} k 's', netpvp.js). Samasta tapahtumasta tehdään Mega 2+ -koneella täsmälleen ne sirut, pöly ja roiskeet,
   jotka tekijä näkee itse – ei uusia verkkoviestejä, tavallinen peli ennallaan. (Kaato, kiven hajoaminen, purku, pomot ja nuolet kulkevat jo omissa tapahtumissaan.) */
const GA_NC={kuparisuoni:0xd9874a,rautasuoni:0x8a4f3c},_gaNr=[];
function gaSee(o,e){if(MEGA.lvl<2||!o||!e)return;const g=o.f.g.position,Q=Array.isArray(e.q)&&e.q.length===3&&e.q.every(v=>isFinite(+v))&&Math.hypot(+e.q[0]-g.x,+e.q[2]-g.z)<40?e.q:null,c=camera.position;if(dist2(g.x,g.z,c.x,c.z)>3600)return;
  const ya=o.f.g.rotation.y,fr=d=>[g.x+Math.sin(ya)*d,g.y,g.z+Math.cos(ya)*d],[x,y,z]=Q?Q.map(Number):fr(1.3),k=e.g+'/'+e.ev;
  if(k==='osumat/osuma_puu')burst(x,y+.2,z,0x8a5a32,5,3);
  else if(k==='osumat/osuma_kivi'){nodesNear(x,z,1.6,_gaNr);const n=_gaNr.find(q=>GA_NC[q.type]);burst(x,y,z,n?GA_NC[n.type]:0x8f8d86,6,4);}
  else if(e.g==='maa'){const s=soilAt(x,z);burst(x,y+.1,z,SOIL_C[s==='kallio'?'sora':s]||0x6b4e30,/tasoittaa/.test(e.ev)?5:9,/kaivaa/.test(e.ev)?3.4:2.6);}
  else if(k==='rakentaminen/asetus')burst(x,y+.5,z,0x8a5a32,6,2);
  else if(k==='rakentaminen/korjaus')burst(x,y+1,z,0x8a5a32,8,2);
  else if(k==='lyonnit/torjunta'){const [a,b,d]=fr(.7);burst(a,b+1.2,d,0xffe08a,6,3);}
  else if(k==='kaytto/juominen'){const d=ITEMS[o.heldId];burst(g.x,g.y+1.2,g.z,d&&d.potion&&d.c?new THREE.Color(d.c).getHex():0x7fc4e8,8,2);}
  else if(k==='kaytto/vesi_kaato')burst(x,Q?y+.2:y+.7,z,0x7fc4e8,8,1.6);
  else if(k==='pihka/kaiverrus'){const [a,b,d]=fr(.6);burst(a,b+1.2,d,0x8a5a32,3,2);}
  else if(k==='onkiminen/loiskahdus'||k==='onkiminen/tarppays'){if(MEGA.lvl>2&&Q&&terrainH(x,z)<water.position.y)gaSplash(x,z,.1);}}
/* toisen pelaajan (tai isännän) osuma olentoon vieraan koneella: sama veri tai sirut kuin lyöjällä */
function gaSeeHit(m,d){if(MEGA.lvl<2||!(d>=1)||m.dead||!m.f.g.visible)return;const c=camera.position;if(dist2(m.pos.x,m.pos.z,c.x,c.z)>3600||playTime-(m.gaH??-9)<.12)return;m.gaH=playTime;let q=null,b=36;for(const o of NP.values()){const g=o.f.g.position,s=dist2(g.x,g.z,m.pos.x,m.pos.z);if(s<b){b=s;q=g;}}
  const l=q?Math.sqrt(b)||1:1,kx=q?(m.pos.x-q.x)/l:0,kz=q?(m.pos.z-q.z)/l:0;bleed(m.pos.x,m.pos.y+Math.min(3,(m.barH||m.def.r*2.4)*.55),m.pos.z,bleedKind(m.type),m.def.r,d,m.dun,kx,kz,5);}
