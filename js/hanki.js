'use strict';
/* Hiidenmaa Online – hanki.js (v4.89)
   KOLMIULOTTEINEN HANKI (Mega- ja Giga-grafiikka): kun lunta on paljon, maassa on oikea paksu lumi pelaajan ympärillä. Paksuus kasvaa hitaasti lumen määrän mukana (enintään HK_D m),
   pinta aaltoilee, seinän vieressä ja puiden juurella se ohenee, eikä sitä ole katon alla, vedessä, jyrkässä rinteessä, palavan tulen ympärillä eikä poimittavien tavaroiden päällä.
   JÄLJET: pelaaja, muut pelaajat ja olennot painavat hankeen jäljet, jotka uusi lumisade täyttää. Jokainen kone laskee ne paikoista, jotka se jo tietää → ei verkkoviestejä.
   VAIN ULKONÄKÖ: ei törmäystä, ei hidastusta, ei korkeutta pelilogiikkaan (terrainH ennallaan), ei pelin satunnaislukuja, ei tallennusta.
   Verkko on sama ruudukko kuin maasto (GS/8, sama kolmiojako) → lumi on aina täsmälleen maan päällä eikä välky sen kanssa. */
const HK_CS=GS/8,HK_D=.25,HK_LO=.52;   /* ruutu (m), suurin paksuus (m), lumen määrä, josta paksuus alkaa */
const HK={m:null,N:0,M:0,H:null,B:null,tH:null,tB:null,ox:0,oz:0,ok:false,rh:0,rb:0,dh:false,db:false,up:0,hol:[],act:new WeakMap(),k:0,_n:[],V:null};
const HK_U={tHk:{value:null},tHb:{value:null},uHk:{value:new THREE.Vector4(0,HK_D,1,0)},uHo:{value:new THREE.Vector4()},uHr:{value:new THREE.Vector2(10,14)},uHc:{value:new THREE.Color()}};   /* uHk = määrä, paksuus, N, kimallus; uHo = ruudukon kulma (ruutuina) ja keskipiste (m); uHr = häivytys (m) */
const hkM=(a,n)=>((a%n)+n)%n;
/* koko: säde kasvien piirtosäteen mukaan (lisäoptimointi R), puhelimessa pienempi */
const hkSize=()=>clamp(Math.round(mgV('R')*(MEGA.lvl>=3?.68:.6)/HK_CS*2/16)*16,64,192);
const HK_FN=`
uniform highp sampler2D tHk;uniform sampler2D tHb;uniform vec4 uHk,uHo;uniform vec2 uHr;uniform vec3 uHc;
vec2 hkB(vec2 w){return textureLod(tHb,(w+${HALF.toFixed(1)})/(uHk.z*${HK_CS.toFixed(5)}),0.).ra;}
float hkDep(vec2 w,vec2 b){float n=seaN(w*.31)*.55+seaN(w*1.1+7.)*.3+seaN(w*2.7+3.)*.15,s=uHk.x,d=uHk.y*(s*1.35-.35+(n-.5)*mix(.85,.6,s))*b.x;
  d*=1.-.8*smoothstep(.14,.8,b.y);return d+uHk.y*.14*s*b.x*smoothstep(.02,.1,b.y)*(1.-smoothstep(.1,.3,b.y));}`;
function hkInj(sh){Object.assign(sh.uniforms,HK_U);
  sh.vertexShader='varying vec3 vHw,vHn;varying float vHe;\n'+SEA_GLSL+HK_FN+`
float hkG(vec2 c){return texelFetch(tHk,ivec2(c-uHk.z*floor(c/uHk.z)+.5),0).r;}
float hkY(vec2 c){vec2 w=c*${HK_CS.toFixed(5)}-${HALF.toFixed(1)};float e=1.-smoothstep(uHr.x,uHr.y,distance(w,uHo.zw)),d=hkDep(w,hkB(w))*e;return hkG(c)+max(d,-.06)-.03*(1.-smoothstep(0.,.07,d));}
`+sh.vertexShader.replace('#include <beginnormal_vertex>',`vec2 hC=position.xz+uHo.xy,hW=hC*${HK_CS.toFixed(5)}-${HALF.toFixed(1)};float hY=hkY(hC);
  vec3 objectNormal=normalize(vec3(hkY(hC-vec2(1.,0.))-hkY(hC+vec2(1.,0.)),${(HK_CS*2).toFixed(5)},hkY(hC-vec2(0.,1.))-hkY(hC+vec2(0.,1.))));vHn=objectNormal;vHe=1.-smoothstep(mix(uHr.x,uHr.y,.45),uHr.y,distance(hW,uHo.zw));`)
    .replace('#include <begin_vertex>','vec3 transformed=vec3(hW.x,hY,hW.y);vHw=transformed;');
  sh.fragmentShader='varying vec3 vHw,vHn;varying float vHe;\n'+SEA_GLSL+HK_FN+'\n'+sh.fragmentShader.replace('#include <color_fragment>',`if(vHe<.995&&seaH(floor(gl_FragCoord.xy))>=vHe)discard;
  float hN=seaN(vHw.xz*1.9+vHw.y)*.6+seaN(vHw.xz*7.3)*.4,hT=hkB(vHw.xz).y;diffuseColor.rgb=uHc*(.89+.15*hN)*mix(vec3(1.),vec3(.84,.89,.97),smoothstep(.15,.8,hT));`)
    .replace('#include <normal_fragment_maps>',`{vec2 o=vec2(${(HK_CS/2).toFixed(5)},0.);vec2 g=vec2(hkB(vHw.xz+o.xy).y-hkB(vHw.xz-o.xy).y,hkB(vHw.xz+o.yx).y-hkB(vHw.xz-o.yx).y)*uHk.y*uHk.x/(o.x*2.)*.8;
   vec2 q=vHw.xz*5.;float f=1.-smoothstep(9.,20.,length(vViewPosition));g-=(vec2(seaN(q+vec2(.35,0.))-seaN(q-vec2(.35,0.)),seaN(q+vec2(0.,.35))-seaN(q-vec2(0.,.35)))*.16+vec2(seaN(q*4.3+vec2(.4,0.))-seaN(q*4.3-vec2(.4,0.)),seaN(q*4.3+vec2(0.,.4))-seaN(q*4.3-vec2(0.,.4)))*.1)*f;
   normal=normalize((viewMatrix*vec4(normalize(vHn)+vec3(g.x,0.,g.y),0.)).xyz);}`)
    .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`if(uHk.w>0.){float hD=length(vViewPosition);if(hD<16.){vec2 c=floor(vHw.xz*46.);float h=seaH(c);if(h>.9935){vec3 v=normalize(vViewPosition);outgoingLight+=reflectedLight.directDiffuse*uHk.w*pow(max(0.,sin(h*9187.+dot(v,vec3(31.,17.,23.)))),12.)*(1.-hD/16.)*3.2;}}}
  gl_FragColor = vec4( outgoingLight, diffuseColor.a );`);}
function hkMake(N){if(HK.m){scene.remove(HK.m);HK.m.geometry.dispose();HK.tH.dispose();HK.tB.dispose();}
  const M=N*2;HK.N=N;HK.M=M;HK.H=new Float32Array(N*N).fill(-99);HK.B=new Uint8Array(M*M*2);HK.V=new Float32Array(M);
  const tex=(d,n,f,t,l)=>{const x=new THREE.DataTexture(d,n,n,f,t);x.magFilter=x.minFilter=l?THREE.LinearFilter:THREE.NearestFilter;x.wrapS=x.wrapT=THREE.RepeatWrapping;x.generateMipmaps=false;return x;};
  HK_U.tHk.value=HK.tH=tex(HK.H,N,THREE.RedFormat,THREE.FloatType,false);HK_U.tHb.value=HK.tB=tex(HK.B,M,THREE.LuminanceAlphaFormat,THREE.UnsignedByteType,true);
  const g=new THREE.BufferGeometry(),p=new Float32Array(N*N*3),I=new Uint16Array((N-1)*(N-1)*6);for(let j=0;j<N;j++)for(let i=0;i<N;i++){p[(j*N+i)*3]=i;p[(j*N+i)*3+2]=j;}
  let k=0;for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const a=j*N+i,b=a+N,c=a+1,d=b+1;I[k++]=a;I[k++]=b;I[k++]=c;I[k++]=c;I[k++]=b;I[k++]=d;}   /* sama kolmiojako kuin maastossa (render.js) */
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(new THREE.BufferAttribute(I,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e6);
  const m=HK.mat||(HK.mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.94,metalness:0}));m.userData.mgNo=1;m.onBeforeCompile=hkInj;m.customProgramCacheKey=()=>'hanki1';
  const o=HK.m=new THREE.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;o.castShadow=false;o.raycast=()=>{};o.userData.go=1;o.userData.hanki=1;o.visible=false;MG_FWD.set(g,null);scene.add(o);HK.ok=false;HK.rh=HK.rb=0;HK_U.uHk.value.z=N;const R=N*HK_CS/2-.6;HK_U.uHr.value.set(R*.7,R);}
function hkH(i,j){const N=HK.N,k=hkM(j,N)*N+hkM(i,N),h=terrainH(-HALF+i*HK_CS,-HALF+j*HK_CS);if(Math.abs(HK.H[k]-h)>.002){HK.H[k]=h;HK.dh=true;}}
/* ikkuna seuraa pelaajaa ruutu kerrallaan: vain uudet rivit ja sarakkeet lasketaan, uusi alue alkaa paljaana ja saa lumensa reunan häivytyksen takana */
function hkMove(){const N=HK.N,ox=Math.round((P.pos.x+HALF)/HK_CS)-N/2,oz=Math.round((P.pos.z+HALF)/HK_CS)-N/2,dx=ox-HK.ox,dz=oz-HK.oz;HK_U.uHo.value.set(ox,oz,P.pos.x,P.pos.z);if(HK.ok&&!dx&&!dz)return;HK.ox=ox;HK.oz=oz;
  if(!HK.ok||Math.abs(dx)>=N/2||Math.abs(dz)>=N/2){HK.B.fill(0);for(let j=0;j<N;j++)for(let i=0;i<N;i++)hkH(ox+i,oz+j);HK.ok=true;HK.db=true;hkHoles();for(let j=0;j<HK.M;j++)hkRow(j,1);return;}
  const clr=(i,j)=>{const M=HK.M,a=hkM(i*2,M),b=hkM(j*2,M);for(let q=0;q<2;q++)for(let p=0;p<2;p++){const k=((b+q)*M+a+p)*2;HK.B[k]=HK.B[k+1]=0;}};
  for(let i=dx>0?N-dx:0;i<(dx>0?N:-dx);i++)for(let j=0;j<N;j++){hkH(ox+i,oz+j);clr(ox+i,oz+j);}for(let j=dz>0?N-dz:0;j<(dz>0?N:-dz);j++)for(let i=0;i<N;i++){hkH(ox+i,oz+j);clr(ox+i,oz+j);}HK.db=true;}
/* kohdat, joissa lunta on vähemmän: [x,z,säde,osuus] */
function hkHoles(){const L=HK.hol,R=HK.N*HK_CS/2+2,x=P.pos.x,z=P.pos.z,nr=(o,r=R)=>Math.abs(o.x-x)<r&&Math.abs(o.z-z)<r;L.length=0;
  for(const n of nodesNear(x,z,R*1.42,HK._n)){const k=n.def.kind;if(k==='pick')L.push([n.x,n.z,.62,.1]);else if(n.type==='lampare')L.push([n.x,n.z,1.5*n.s,0]);else if(k==='tree')L.push([n.x,n.z,.55+.45*n.s,.35]);}
  for(const d of drops)if((d.dim||'world')==='world'&&nr(d.mesh.position))L.push([d.mesh.position.x,d.mesh.position.z,.7,.08]);
  for(const p of pieces)if(nr(p)&&isFirePiece(p.t)&&fireLit(p))L.push([p.x,p.z,2.3,0]);
  for(const g of graves)if(nr(g))L.push([g.x,g.z,1.1,.45]);for(const c of corpses)if(nr(c.o.position))L.push([c.o.position.x,c.o.position.z,1.1,.3]);if(LAU.ok&&nr(LAU))L.push([LAU.x,LAU.z,2.6,.1]);}
/* yksi rivi peitettä (jz = rivi ikkunassa): vesi, rinne, katto ja lattiat, kolot; jäljet täyttyvät lumisateessa. now = heti, muuten pehmeästi */
function hkRow(jz,now,fill){const N=HK.N,M=HK.M,V=HK.V,B=HK.B,H=HK.H,tj=HK.oz*2+jz,cz=tj>>1,z=-HALF+(tj+.5)*HK_CS/2,b=hkM(tj,M)*M,r0=hkM(cz,N)*N,r1=hkM(Math.min(cz+1,HK.oz+N-1),N)*N;
  for(let i=0;i<M;i++){const ti=HK.ox*2+i,ci=ti>>1,c0=hkM(ci,N),c1=hkM(Math.min(ci+1,HK.ox+N-1),N),g=H[r0+c0];let v=sstep(.14,.6,g);if(v>0){const s=Math.hypot(H[r0+c1]-g,H[r1+c0]-g)/HK_CS;if(s>.85)v*=1-sstep(.85,1.6,s);if(SNC.any&&sncAt(-HALF+(ti+.5)*HK_CS/2,z)>g-.4)v=0;}V[i]=v;}
  for(const [hx,hz,r,k] of HK.hol){const dz=Math.abs(hz-z);if(dz>=r)continue;const w=Math.sqrt(r*r-dz*dz),i0=Math.max(0,Math.ceil((hx-w+HALF)/(HK_CS/2)-.5)-HK.ox*2),i1=Math.min(M-1,Math.floor((hx+w+HALF)/(HK_CS/2)-.5)-HK.ox*2);for(let i=i0;i<=i1;i++){const d=Math.hypot(-HALF+(HK.ox*2+i+.5)*HK_CS/2-hx,dz);V[i]=Math.min(V[i],lerp(k,1,sstep(r*.5,r,d)));}}
  for(let i=0;i<M;i++){const q=(b+hkM(HK.ox*2+i,M))*2,o=B[q],t=Math.round(V[i]*255),n=now?t:o+clamp(t-o,-60,60);if(n!==o){B[q]=n;HK.db=true;}if(fill&&B[q+1]){B[q+1]=Math.max(0,B[q+1]-fill);HK.db=true;}}}
/* painauma: soikio (ux,uz = suunta, a = pituus, b = leveys), v = syvyys 0–1 */
function hkStamp(x,z,ux,uz,a,b,v){const M=HK.M,s=HK_CS/2,r=Math.max(a,b)*1.5,i0=Math.floor((x-r+HALF)/s),i1=Math.ceil((x+r+HALF)/s),j0=Math.floor((z-r+HALF)/s),j1=Math.ceil((z+r+HALF)/s),X=HK.ox*2,Z=HK.oz*2;
  for(let j=Math.max(Z,j0);j<=Math.min(Z+M-1,j1);j++)for(let i=Math.max(X,i0);i<=Math.min(X+M-1,i1);i++){const dx=-HALF+(i+.5)*s-x,dz=-HALF+(j+.5)*s-z,q=Math.hypot((dx*ux+dz*uz)/a,(dz*ux-dx*uz)/b);if(q>1.5)continue;const k=(hkM(j,M)*M+hkM(i,M))*2+1,n=Math.round(255*v*(1-sstep(.62,1.5,q)));if(n>HK.B[k]){HK.B[k]=n;HK.db=true;}}}
/* hahmon tai olennon jäljet: vuorotellen vasen ja oikea, juostessa harvemmin; paikallaan seisova painaa lumen jalkojensa alle */
function hkFeet(dt,o,x,y,z,r,q){let e=HK.act.get(o);if(!e){HK.act.set(o,e={x,z,d:0,s:1,t:0});}const dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz);if(d>3||Math.abs(y-terrainH(x,z))>.45){e.x=x;e.z=z;e.d=0;e.t=0;return;}
  if(d>.004){const ux=dx/d,uz=dz/d,sp=d/Math.max(dt,.001),L=(.3+r*.55)*(1+Math.min(sp,9)*.07);e.d+=d;e.t=0;e.x=x;e.z=z;hkStamp(x,z,ux,uz,.16+r*.4,.05+r*.2,.24);if(e.d>=L){e.d=0;e.s=-e.s;const w=e.s*r*.42,f=(.07+r*.14)*(q?.85:1);hkStamp(x-uz*w,z+ux*w,ux,uz,f*1.55,f,1);if(q)hkStamp(x+uz*w-ux*r*1.1,z-ux*w-uz*r*1.1,ux,uz,f*1.5,f,.95);}}
  else if((e.t+=dt)>.2&&e.t<9){e.t=9;hkStamp(x,z,1,0,.08+r*.45,.08+r*.45,.85);}}
function hkOff(){if(HK.m)HK.m.visible=false;}
/* giganight.js gnTick: s = näkyvä lumipeite 0–1 */
function hkTick(dt,s){const k=P.inDun||!started?0:sstep(HK_LO,1,s);HK.k=k;if(k<=.004){hkOff();HK.ok=false;return;}
  const N=hkSize();if(N!==HK.N||!HK.m)hkMake(N);hkMove();HK_U.uHk.value.x=k;HK_U.uHk.value.w=MEGA.lvl>=2?1:0;HK_U.uHc.value.setRGB(...(MEGA.lvl>=3?SNW_C:SNW_C2).slice(5,-1).split(',').map(Number));HK.m.visible=true;
  if(dt>0){if(k>.05){const c=P.pos,R=(N*HK_CS/2)**2;if(!P.dead&&!P.swim)hkFeet(dt,P,c.x,c.y,c.z,.38,0);for(const o of NP.values()){const g=o.f.g;if(g.visible&&!o.dD&&dist2(g.position.x,g.position.z,c.x,c.z)<R)hkFeet(dt,o,g.position.x,g.position.y,g.position.z,.38,0);}
      for(const m of mobs)if(!m.dead&&!m.dun&&m.f.g.visible&&dist2(m.pos.x,m.pos.z,c.x,c.z)<R)hkFeet(dt,m,m.pos.x,m.pos.y,m.pos.z,Math.min(1.6,m.def.r),m.f.quad||m.f.legs&&m.f.legs.length>2?1:0);}
    /* vierivä päivitys: koko alue noin 0,7 sekunnissa (kaivettu maa, uudet rakennukset, tavarat, tulet) */
    HK.rt=(HK.rt||0)+dt/.7;let n=Math.min(1,HK.rt);const a=Math.floor(n*N),b=Math.floor(n*HK.M);if(a>0){HK.rt=0;for(let q=0;q<a;q++){const j=HK.rh++%N;for(let i=0;i<N;i++)hkH(HK.ox+i,HK.oz+j);}
      const sn=seaS();HK.fl=(HK.fl||0)+(sn>.1?dt*1.5*Math.min(1,sn+.2):0);for(let q=0;q<b;q++){if(HK.rb>=HK.M){HK.rb=0;HK.fv=Math.floor(HK.fl);HK.fl-=HK.fv;hkHoles();}hkRow(HK.rb++,0,HK.fv||0);}}}
  if(HK.dh){HK.dh=false;HK.tH.needsUpdate=true;}const t=performance.now();if(HK.db&&(t-HK.up>66||!dt)){HK.db=false;HK.up=t;HK.tB.needsUpdate=true;}}
