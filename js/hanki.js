'use strict';
/* Hiidenmaa Online – hanki.js (v4.89)
   KOLMIULOTTEINEN HANKI (Mega- ja Giga-grafiikka): kun lunta on paljon, maassa on oikea paksu lumi pelaajan ympärillä. Paksuus kasvaa hitaasti lumen määrän mukana (enintään HK_D m),
   pinta aaltoilee, seinän vieressä ja puiden juurella se ohenee, eikä sitä ole katon alla, vedessä, jyrkässä rinteessä, palavan tulen ympärillä eikä poimittavien tavaroiden päällä.
   JÄLJET: pelaaja, muut pelaajat ja olennot painavat hankeen jäljet, jotka uusi lumisade täyttää. Jokainen kone laskee ne paikoista, jotka se jo tietää → ei verkkoviestejä.
   VAIN ULKONÄKÖ: ei törmäystä, ei hidastusta, ei korkeutta pelilogiikkaan (terrainH ennallaan), ei pelin satunnaislukuja, ei tallennusta.
   Verkko on sama ruudukko kuin maasto (GS/8, sama kolmiojako) → lumi on aina täsmälleen maan päällä eikä välky sen kanssa. */
const HK_CS=GS/8,HK_D=.25,HK_LO=.52,HK_F=32;   /* ruutu (m), suurin paksuus (m), lumen määrä, josta paksuus alkaa, tiheän verkon puolikas (ruutuja) */
const HK={m:null,N:0,M:0,H:null,B:null,tH:null,tB:null,ox:0,oz:0,ok:false,rh:0,rb:0,dh:false,db:false,up:0,hol:[],act:new WeakMap(),k:0,_n:[],V:null,tri:0};
const HK_U={tHk:{value:null},tHb:{value:null},tHn:{value:null},uHk:{value:new THREE.Vector4(0,HK_D,1,0)},uHo:{value:new THREE.Vector4()},uHr:{value:new THREE.Vector4(5,13,14,8)},uHc:{value:new THREE.Color()},uHa:{value:new THREE.Vector2(.9,.12)}};
/* uHk = määrä, paksuus, N, kimallus; uHo = ruudukon kulma (ruutuina) ja keskipiste (m); uHr = ohenemisen alku ja loppu, verkon reuna, tiheän verkon säde (m); uHa = lumen värin pohja ja vaihtelu (samat kuin maan lumella) */
const hkCol=t=>new THREE.Color(...t.slice(5,-1).split(',').map(Number)),HK_C3=hkCol(SNW_C),HK_C2=hkCol(SNW_C2);
const hkM=(a,n)=>((a%n)+n)%n;
/* koko: säde kasvien piirtosäteen mukaan (lisäoptimointi R), puhelimessa pienempi; ilman optimointia 32 m */
const hkSize=()=>NOPT.on?256:clamp(Math.round(mgV('R')*(MEGA.lvl>=3?.68:.6)/HK_CS*2/16)*16,64,192);
/* v4.90 käyttäjä: "3D-lumi on ympyräalueessa, muutos 2D-lumeen on jyrkkä" → hanki ohenee pitkällä matkalla epäsäännöllisesti ja painuu maan sisään, eikä reunaa rasteroida.
   Maan lumi saa saman värin ja täyden peiton (SNW.K), joten rajaa ei ole (KORJAUKSET 364). */
const HK_FN=`
uniform highp sampler2D tHk;uniform sampler2D tHb,tHn;uniform vec4 uHk,uHo,uHr;uniform vec3 uHc;uniform vec2 uHa;
vec2 hkB(vec2 w){return textureLod(tHb,(w+${HALF.toFixed(1)})/(uHk.z*${HK_CS.toFixed(5)}),0.).ra;}
float hkE(vec2 w){float r=distance(w,uHo.zw);return (1.-smoothstep(uHr.x,uHr.y,r+(seaN(w*.21)-.5)*uHr.y*.34))*(1.-smoothstep(uHr.z*.86,uHr.z*.98,r));}
float hkDep(vec2 w,vec2 b,float fn){float n=seaN(w*.31)*.55+seaN(w*1.1+7.)*.3+.075+(seaN(w*2.7+3.)-.5)*.15*fn,s=uHk.x,d=uHk.y*(s*1.35-.35+(n-.5)*mix(.85,.6,s))*b.x;b.y*=fn;
  d*=1.-.8*smoothstep(.14,.8,b.y);return d+uHk.y*.14*s*b.x*smoothstep(.02,.1,b.y)*(1.-smoothstep(.1,.3,b.y));}`;
function hkInj(sh){Object.assign(sh.uniforms,HK_U,{uGlo:HEAL_U.uGlo,uGreyR:HEAL_U.uGreyR,uAltar:HEAL_U.uAltar});
  sh.vertexShader='varying vec3 vHw,vHn;\n'+SEA_GLSL+HK_FN+`
float hkG(vec2 c){return texelFetch(tHk,ivec2(c-uHk.z*floor(c/uHk.z)+.5),0).r;}
float hkY(vec2 c,float e,float fn){vec2 w=c*${HK_CS.toFixed(5)}-${HALF.toFixed(1)};float d=hkDep(w,hkB(w),fn)*e;return hkG(c)+max(d,-.06)-.03*(1.-smoothstep(0.,.07,d));}
`+sh.vertexShader.replace('#include <beginnormal_vertex>',`vec2 hC=position.xz+uHo.xy,hW=hC*${HK_CS.toFixed(5)}-${HALF.toFixed(1)};float hE=hkE(hW),hF=1.-smoothstep(uHr.w*.62,uHr.w*.94,max(abs(hW.x-uHo.z),abs(hW.y-uHo.w))),hS=position.y,hY=hkY(hC,hE,hF);
  vec3 objectNormal=vec3(0.,1.,0.);if(hE>0.)objectNormal=normalize(vec3(hkY(hC-vec2(hS,0.),hE,hF)-hkY(hC+vec2(hS,0.),hE,hF),${(HK_CS*2).toFixed(5)}*hS,hkY(hC-vec2(0.,hS),hE,hF)-hkY(hC+vec2(0.,hS),hE,hF)));vHn=objectNormal;`)
    .replace('#include <begin_vertex>','vec3 transformed=vec3(hW.x,hY,hW.y);vHw=transformed;');
  sh.fragmentShader='varying vec3 vHw,vHn;uniform float uGlo,uGreyR;uniform vec2 uAltar;\n'+SEA_GLSL+HK_FN+'\n'+GLO_GLSL.replace(/tfN/g,'seaN')+'\n'+sh.fragmentShader.replace('#include <color_fragment>',`vec4 hA=texture2D(tHn,vHw.xz*.173),hQ=texture2D(tHn,vec2(vHw.x*.83-vHw.z*.56,vHw.x*.56+vHw.z*.83)*.71+hA.rg*.05);
  float hT=hkB(vHw.xz).y;diffuseColor.rgb=uHc*(uHa.x+uHa.y*(hA.b*.62+hQ.b*.38))*mix(vec3(1.),vec3(.84,.89,.97),smoothstep(.15,.8,hT));if(uGlo>0.)totalEmissiveRadiance+=gloW(vHw.xz,distance(vHw.xz,uAltar)-uGreyR);`)
    .replace('#include <normal_fragment_maps>',`{vec2 o=vec2(${(HK_CS/2).toFixed(5)},0.);vec2 g=vec2(hkB(vHw.xz+o.xy).y-hkB(vHw.xz-o.xy).y,hkB(vHw.xz+o.yx).y-hkB(vHw.xz-o.yx).y)*uHk.y*uHk.x/(o.x*2.)*.8;
   g-=(hA.rg-.5)*.28+(hQ.rg-.5)*.25;
   if(uHk.w>0.){vec2 t=vec2(dot(vHw.xz,vec2(.8,.6)),dot(vHw.xz,vec2(-.6,.8)));vec4 r=texture2D(tHn,vec2(t.x*.9+hA.a*.3,t.y*.36));g-=vec2(.8,.6)*((r.r-.5)*.2*smoothstep(.46,.64,hA.a)*(1.-smoothstep(.02,.2,hT)));}   /* tuulen aallot: vain siellä täällä */
   normal=normalize((viewMatrix*vec4(normalize(vHn)+vec3(g.x,0.,g.y),0.)).xyz);}`)
    .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`if(uHk.w>0.){float hD=length(vViewPosition);if(hD<16.){vec2 q=vHw.xz*46.,c=floor(q);float h=seaH(c);if(h>.9935){vec3 v=normalize(vViewPosition);float hR=length(q-c-.5);outgoingLight+=reflectedLight.directDiffuse*uHk.w*(1.-smoothstep(.12,.5,hR))*1.5*pow(max(0.,sin(h*9187.+dot(v,vec3(31.,17.,23.)))),12.)*(1.-hD/16.)*3.2;}}}
  gl_FragColor = vec4( outgoingLight, diffuseColor.a );`);}
/* lumen pinnan kohina valmiina kuvana (rg = kallistus, b = korkeus, a = laaja vaihtelu): 3 hakua korvaa 40 laskettua kohinan pistettä kuvapisteessä */
function hkNoise(){if(HK_U.tHn.value)return;const S=128,q=mgNoiseP(9090),h=new Float32Array(S*S),D=new Uint8Array(S*S*4);for(let y=0;y<S;y++)for(let x=0;x<S;x++)h[y*S+x]=q.f(x/S*7,y/S*7,7,7,4);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=(y*S+x)*4,X=(x+1)%S,X_=(x+S-1)%S,Y=(y+1)%S,Y_=(y+S-1)%S;D[i]=clamp(.5+(h[y*S+X]-h[y*S+X_])*3.2,0,1)*255;D[i+1]=clamp(.5+(h[Y*S+x]-h[Y_*S+x])*3.2,0,1)*255;D[i+2]=clamp((h[y*S+x]-.5)*1.9+.5,0,1)*255;D[i+3]=q.f(x/S*3+5,y/S*3,3,3,3)*255;}
  const t=new THREE.DataTexture(D,S,S,THREE.RGBAFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;if(!mgMob())t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());t.needsUpdate=true;HK_U.tHn.value=t;}
/* verkko: lähellä sama ruudukko ja kolmiojako kuin maastossa (.25 m), kauempana joka toinen kärki; tiheän ja harvan rajalla harvan ruudun kolmio halkaistaan → ei rakoja. y = kärjen ruutuväli (normaali) */
function hkGeo(N){const F=Math.min(HK_F,N/2),c=N/2,a=c-F,b=c+F,id=new Map(),p=[],I=[],V=(i,j,s)=>{const k=j*(N+1)+i;let v=id.get(k);if(v===undefined){id.set(k,v=p.length/3);p.push(i,s,j);}return v;},T=(x,y,z)=>I.push(x,y,z),r2=(c-1)**2,out=(i,j,s)=>(i+s/2-c)**2+(j+s/2-c)**2>r2;
  const E=Math.min(b,N-1);for(let j=a;j<E;j++)for(let i=a;i<E;i++){if(out(i,j,1))continue;const q=V(i,j,1),w=V(i,j+1,1),e=V(i+1,j,1),d=V(i+1,j+1,1);T(q,w,e);T(e,w,d);}
  if(b<N)for(let j=0;j<N-2;j+=2)for(let i=0;i<N-2;i+=2){if(i>=a&&i<b&&j>=a&&j<b||out(i,j,2))continue;const q=V(i,j,2),w=V(i,j+2,2),e=V(i+2,j,2),d=V(i+2,j+2,2),J=j>=a&&j<b,K=i>=a&&i<b;
    if(J&&i===b){const m=V(i,j+1,1);T(q,m,e);T(m,w,e);}else if(K&&j===b){const m=V(i+1,j,1);T(q,w,m);T(m,w,e);}else T(q,w,e);
    if(J&&i+2===a){const m=V(i+2,j+1,1);T(e,w,m);T(m,w,d);}else if(K&&j+2===a){const m=V(i+1,j+2,1);T(e,w,m);T(e,m,d);}else T(e,w,d);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));g.setIndex(I);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e6);HK.tri=I.length/3;return g;}
function hkMake(N){if(HK.m){scene.remove(HK.m);HK.m.geometry.dispose();HK.tH.dispose();HK.tB.dispose();}hkNoise();
  const M=N*2;HK.N=N;HK.M=M;HK.H=new Float32Array(N*N).fill(-99);HK.B=new Uint8Array(M*M*2);HK.V=new Float32Array(M);
  const tex=(d,n,f,t,l)=>{const x=new THREE.DataTexture(d,n,n,f,t);x.magFilter=x.minFilter=l?THREE.LinearFilter:THREE.NearestFilter;x.wrapS=x.wrapT=THREE.RepeatWrapping;x.generateMipmaps=false;return x;};
  HK_U.tHk.value=HK.tH=tex(HK.H,N,THREE.RedFormat,THREE.FloatType,false);HK_U.tHb.value=HK.tB=tex(HK.B,M,THREE.LuminanceAlphaFormat,THREE.UnsignedByteType,true);
  const g=hkGeo(N),m=HK.mat||(HK.mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.94,metalness:0}));m.userData.mgNo=1;m.onBeforeCompile=hkInj;m.customProgramCacheKey=()=>'hanki3';
  const o=HK.m=new THREE.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;o.castShadow=false;o.renderOrder=-.1;   /* ennen maastoa: hangen alle jäävää maan raskasta pintaa ei lasketa */o.raycast=()=>{};o.userData.go=1;o.userData.hanki=1;o.visible=false;MG_FWD.set(g,null);scene.add(o);
  HK.ok=false;HK.rh=HK.rb=0;HK_U.uHk.value.z=N;const R=(N/2-3)*HK_CS;HK_U.uHr.value.set(R*.34,R*.95,R,Math.min(HK_F,N/2)*HK_CS);}
function hkH(i,j){const N=HK.N,k=hkM(j,N)*N+hkM(i,N),h=terrainH(-HALF+i*HK_CS,-HALF+j*HK_CS);if(Math.abs(HK.H[k]-h)>.002){HK.H[k]=h;HK.dh=true;}}
/* ikkuna seuraa pelaajaa kaksi ruutua kerrallaan (harvan verkon kärjet pysyvät maaston ruudukossa): vain uudet rivit ja sarakkeet lasketaan, uusi alue alkaa paljaana ja saa lumensa reunan häivytyksen takana */
function hkMove(){const N=HK.N,ox=Math.round((P.pos.x+HALF)/HK_CS/2)*2-N/2,oz=Math.round((P.pos.z+HALF)/HK_CS/2)*2-N/2,dx=ox-HK.ox,dz=oz-HK.oz;HK_U.uHo.value.set(ox,oz,P.pos.x,P.pos.z);if(HK.ok&&!dx&&!dz)return;HK.ox=ox;HK.oz=oz;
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
  for(let i=0;i<M;i++){const q=(b+hkM(HK.ox*2+i,M))*2,o=B[q],t=Math.round(V[i]*255),n=now?t:o+clamp(t-o,-90,90);if(n!==o){B[q]=n;HK.db=true;}if(fill&&B[q+1]){B[q+1]=Math.max(0,B[q+1]-fill);HK.db=true;}}}
/* painauma: soikio (ux,uz = suunta, a = pituus, b = leveys), v = syvyys 0–1 */
function hkStamp(x,z,ux,uz,a,b,v){const M=HK.M,s=HK_CS/2,r=Math.max(a,b)*1.5,i0=Math.floor((x-r+HALF)/s),i1=Math.ceil((x+r+HALF)/s),j0=Math.floor((z-r+HALF)/s),j1=Math.ceil((z+r+HALF)/s),X=HK.ox*2,Z=HK.oz*2;
  for(let j=Math.max(Z,j0);j<=Math.min(Z+M-1,j1);j++)for(let i=Math.max(X,i0);i<=Math.min(X+M-1,i1);i++){const dx=-HALF+(i+.5)*s-x,dz=-HALF+(j+.5)*s-z,q=Math.hypot((dx*ux+dz*uz)/a,(dz*ux-dx*uz)/b);if(q>1.5)continue;const k=(hkM(j,M)*M+hkM(i,M))*2+1,n=Math.round(255*v*(1-sstep(.62,1.5,q)));if(n>HK.B[k]){HK.B[k]=n;HK.db=true;}}}
/* hahmon tai olennon jäljet: vuorotellen vasen ja oikea, juostessa harvemmin; paikallaan seisova painaa lumen jalkojensa alle */
function hkFeet(dt,o,x,y,z,r,q){let e=HK.act.get(o);if(!e){HK.act.set(o,e={x,z,d:0,s:1,t:0});}const dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz);if(d>3||Math.abs(y-terrainH(x,z))>.45){e.x=x;e.z=z;e.d=0;e.t=0;return;}
  if(d>.004){const ux=dx/d,uz=dz/d,sp=d/Math.max(dt,.001),L=(.3+r*.55)*(1+Math.min(sp,9)*.07);e.d+=d;e.t=0;e.x=x;e.z=z;hkStamp(x,z,ux,uz,.16+r*.4,.05+r*.2,.24);if(e.d>=L){e.d=0;e.s=-e.s;const w=e.s*r*.42,f=(.07+r*.14)*(q?.85:1);hkStamp(x-uz*w,z+ux*w,ux,uz,f*1.55,f,1);if(q)hkStamp(x+uz*w-ux*r*1.1,z-ux*w-uz*r*1.1,ux,uz,f*1.5,f,.95);}}
  else if((e.t+=dt)>.2&&e.t<9){e.t=9;hkStamp(x,z,1,0,.08+r*.45,.08+r*.45,.85);}}
function hkOff(){if(HK.m)HK.m.visible=false;SNW.K.value=.94;}
/* giganight.js gnTick: s = näkyvä lumipeite 0–1 */
function hkTick(dt,s){const k=P.inDun||!started?0:sstep(HK_LO,1,s);HK.k=k;SNW.K.value=.94+.06*sstep(0,.35,k);if(k<=.004){hkOff();HK.ok=false;return;}
  const N=hkSize();if(N!==HK.N||!HK.m)hkMake(N);hkMove();HK_U.uHk.value.x=k;HK_U.uHk.value.w=MEGA.lvl>=2?1:0;HK_U.uHc.value.copy(MEGA.lvl>=3?HK_C3:HK_C2);HK_U.uHa.value.set(...(MEGA.lvl>1?[.88,.16]:[.9,.12]));HK.m.visible=true;
  if(dt>0){if(k>.05){const c=P.pos,R=(N*HK_CS/2)**2;if(!P.dead&&!P.swim)hkFeet(dt,P,c.x,c.y,c.z,.38,0);for(const o of NP.values()){const g=o.f.g;if(g.visible&&!o.dD&&dist2(g.position.x,g.position.z,c.x,c.z)<R)hkFeet(dt,o,g.position.x,g.position.y,g.position.z,.38,0);}
      for(const m of mobs)if(!m.dead&&!m.dun&&m.f.g.visible&&dist2(m.pos.x,m.pos.z,c.x,c.z)<R)hkFeet(dt,m,m.pos.x,m.pos.y,m.pos.z,Math.min(1.6,m.def.r),m.f.quad||m.f.legs&&m.f.legs.length>2?1:0);}
    /* vierivä päivitys: koko alue noin 1,2 sekunnissa (kaivettu maa, uudet rakennukset, tavarat, tulet) */
    HK.rt=(HK.rt||0)+dt/1.2;let n=Math.min(1,HK.rt);const a=Math.floor(n*N),b=Math.floor(n*HK.M);if(a>0){HK.rt=0;for(let q=0;q<a;q++){const j=HK.rh++%N;for(let i=0;i<N;i++)hkH(HK.ox+i,HK.oz+j);}
      const sn=seaS();HK.fl=(HK.fl||0)+(sn>.1?dt*1.5*Math.min(1,sn+.2):0);for(let q=0;q<b;q++){if(HK.rb>=HK.M){HK.rb=0;HK.fv=Math.floor(HK.fl);HK.fl-=HK.fv;hkHoles();}hkRow(HK.rb++,0,HK.fv||0);}}}
  if(HK.dh){HK.dh=false;HK.tH.needsUpdate=true;}const t=performance.now();if(HK.db&&(t-HK.up>66||!dt)){HK.db=false;HK.up=t;HK.tB.needsUpdate=true;}}
