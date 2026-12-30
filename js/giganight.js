'use strict';
/* Hiidenmaa Online – giganight.js (v4.81)
   LUMIPEITE: lumisade muuttaa koko saaren valkoiseksi (Mega-tekstuurit ja Giga, ei vain vuorilla) ja lumi sulaa laikuittain 1–3 pelipäivässä.
   YÖT: joka yöllä oma tähtitaivas (Giga: Linnunrata, tähtisumut, tähdenlentojen yö, harva kirkas taivas …) ja joka alueella omat usvakuviot (matto, juovat, laikut, leijuva kerros, pylväät, ei usvaa).
   PORTIT: vaalean sumukasan tilalla maata pitkin portaaliin imeytyvä pyörre, hehkuva portin pinta ja kipinät; Hautakummun suulla tumma, matala savu.
   Kaikki lasketaan yhteisistä luvuista (päivän numero, kellonaika, sää) → sama näkymä kaikilla ilman verkkoviestejä. VAIN ULKONÄKÖ: ei liukkautta, ei kylmää, ei valoa, ei näkymistä pimeässä. */

/* ================= LUMIPEITE ================= */
/* flags.snw = [hetki päivinä, peitto silloin, sulamisaika päivinä]; peitto lasketaan siitä → säilyy tallennuksessa ja etenee myös nukkuessa */
const SNW={k:0,t:0,tex:null,U:MGU.uSnC={value:new THREE.Vector3()},T:MGU.tSnC,K:MGU.uSnK={value:.94}};   /* K = maan lumen peitto: paksulla hangella täysi (hanki.js) */
const snwNow=()=>(typeof dayN==='number'?dayN:0)+(typeof dayT==='number'?dayT:0),snwMeltT=n=>1+2*mulberry32(Math.imul(Math.floor(n)+401,2654435761)^0x6a09e667)();
function snwLevel(){const s=flags&&flags.snw;if(!Array.isArray(s)||!(isFinite(s[0])&&isFinite(s[1])&&s[2]>0))return 0;const a=Math.max(0,snwNow()-s[0]);return snwNow()<s[0]-.5||a>=s[2]?0:clamp(s[1]*(1-a/s[2]),0,1);}
/* v4.89 käyttäjä: lumi kertyy hiljaa ja tasaisesti – täysi hanki noin kolmen minuutin lumisateesta (ennen reilussa minuutissa, alku nopeimmin) */
const SNW_V=.0056,SNW_C='vec3(.52,.605,.785)',SNW_C2='vec3(.72,.77,.855)',SNW_P=.62;   /* lumen väri: Giga ja muut (Gigan sävytys kirkastaa); SNW_P = lumen määrä, jolla kaikki on valkoista – sen jälkeen hanki paksunee (hanki.js) */
function snowTick(dt){let k=snwLevel();if(wSnow>.12){k=Math.min(1,k+dt*SNW_V*Math.min(1,wSnow));flags.snw=[snwNow(),k,snwMeltT(snwNow())];}else if(wRain>.3&&k>0&&dt>0)flags.snw[1]=Math.max(0,flags.snw[1]-dt*.0035*wRain);SNW.k=k;}
/* näkyvä peitto 0–1: kasvaa suoraan lumen määrän mukaan (ei nopeaa alkua) */
const snwSee=()=>Math.max(SNW.k,seaSnow()),snwPaint=s=>Math.min(1,s/SNW_P);   /* v4.88 talven hanki (season.js) */
/* katon alla ei lunta: oma suojakartta (v4.89: ruutu 0,25 m, vain osan oma ala → lumi yltää seinän viereen asti, ei suoraa vihreää reunaa; ennen sateen kartta, jossa reunavaraa oli puoli metriä).
   Varjostimelle korkeus kahdessa tavussa (−50…150 m), kolmas tavu = palavan tulen sulattama ympyrä */
const SNC={cs:.25,n:208,x0:0,z0:0,cx:1e9,cz:1e9,t:0,any:false,h:new Float32Array(208*208),m:new Uint8Array(208*208),sg:''};
function sncAt(x,z){const C=SNC,i=Math.floor((x-C.x0)/C.cs),j=Math.floor((z-C.z0)/C.cs);return i<0||j<0||i>=C.n||j>=C.n?-1e9:C.h[j*C.n+i];}
function sncBuild(cx,cz){const C=SNC,n=C.n,cs=C.cs,R=n*cs/2+3;C.cx=cx;C.cz=cz;C.x0=cx-n*cs/2;C.z0=cz-n*cs/2;C.h.fill(-1e9);C.m.fill(0);C.any=false;let sg=0;
  for(const p of pieces){if(Math.abs(p.x-cx)>R||Math.abs(p.z-cz)>R)continue;const L=isFirePiece(p.t)&&fireLit(p);sg=(sg*31+p.x*7+p.y*13+p.z*17+(p.rot||0)+(L?5:0)+(p.cols?p.cols.length:0))%1e9;
    if(L){C.any=true;const r=1.9,i0=Math.max(0,Math.floor((p.x-r-C.x0)/cs)),i1=Math.min(n-1,Math.floor((p.x+r-C.x0)/cs)),j0=Math.max(0,Math.floor((p.z-r-C.z0)/cs)),j1=Math.min(n-1,Math.floor((p.z+r-C.z0)/cs));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*n+i,d=Math.hypot(C.x0+(i+.5)*cs-p.x,C.z0+(j+.5)*cs-p.z);C.m[k]=Math.max(C.m[k],Math.round(255*(1-sstep(r*.55,r,d))));}}
    if(p.cols)for(const c of p.cols){if(c.off&&!c.door)continue;const i0=Math.max(0,Math.ceil((c.minX-.03-C.x0)/cs-.5)),i1=Math.min(n-1,Math.floor((c.maxX+.03-C.x0)/cs-.5)),j0=Math.max(0,Math.ceil((c.minZ-.03-C.z0)/cs-.5)),j1=Math.min(n-1,Math.floor((c.maxZ+.03-C.z0)/cs-.5));if(i0>i1||j0>j1)continue;C.any=true;
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*n+i;if(c.maxY>C.h[k])C.h[k]=c.maxY;}}}
  return sg;}
function snwCover(dt){const C=SNC,cx=camera.position.x,cz=camera.position.z,mv=Math.abs(cx-C.cx)>6||Math.abs(cz-C.cz)>6;if(!SNW.tex){const t=SNW.tex=new THREE.DataTexture(new Uint8Array(C.n*C.n*4),C.n,C.n,THREE.RGBAFormat,THREE.UnsignedByteType);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;SNW.T.value=t;C.sg='';}
  if((C.t-=dt)>0&&!mv)return;C.t=.6;const g=mv?[cx,cz]:[C.cx,C.cz],sg=g[0].toFixed(2)+'|'+g[1].toFixed(2)+'|'+sncBuild(g[0],g[1]);if(sg===C.sg)return;C.sg=sg;
  if(C.any){const D=SNW.tex.image.data;for(let i=0;i<C.h.length;i++){const v=C.h[i]<-49?0:Math.round(clamp((C.h[i]+50)/200,0,1)*65535);D[i*4]=v>>8;D[i*4+1]=v&255;D[i*4+2]=C.m[i];D[i*4+3]=255;}SNW.tex.needsUpdate=true;}SNW.U.value.set(C.x0,C.z0,C.any?C.n*C.cs:0);}
/* varjostin (mega.js mgInj): lumi ylöspäin oleville pinnoille, ohut reuna sulaa ensin; ei veden alla eikä katon alla */
const SNK_GLSL='\n#ifndef SNK_DEF\n#define SNK_DEF\nuniform float uSnK;\n#endif\n';
const SNW_GLSL=`
#ifndef SNW_DEF
#define SNW_DEF
uniform sampler2D tSnC;uniform vec3 uSnC;float snCov(vec3 p){float w=smoothstep(.12,.5,p.y);if(uSnC.z>1.){vec2 q=(p.xz+vec2(sin(p.z*4.1+p.x*1.3),sin(p.x*3.7-p.z*1.7))*.09-uSnC.xy)/uSnC.z;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){vec3 t=texture2D(tSnC,q).rgb;w*=1.-t.b;float H=(t.r*65280.+t.g*255.)/65535.*200.-50.;if(H>-49.)w*=smoothstep(H-.55,H-.3,p.y);}}return w;}
#endif
`;

/* ================= TÄHTITAIVAS ================= */
/* tyyppi: [tähtien määrä, pienten osuus, Linnunrata, sumujen voima, sumun värit a ja b, tähtien sävy, tähdenlentoja] */
const GN_SKY=[
  {n:'Linnunrata',d:.62,mw:1,ne:.35,a:[.34,.42,.72],b:[.62,.5,.42],w:0,m:.12},
  {n:'Talvitaivas',d:1,mw:.3,ne:.1,a:[.3,.5,.8],b:[.3,.45,.7],w:-.5,m:.08},
  {n:'Violetti tähtisumu',d:.6,mw:.55,ne:1,a:[.55,.22,.72],b:[.8,.32,.45],w:.2,m:.1},
  {n:'Tähdenlentojen yö',d:.7,mw:.45,ne:.2,a:[.3,.36,.6],b:[.5,.45,.5],w:.3,m:1},
  {n:'Harva ja kirkas',d:.26,mw:.06,ne:.05,a:[.3,.4,.6],b:[.4,.4,.5],w:.1,m:.05},
  {n:'Sinivihreä tähtisumu',d:.66,mw:.6,ne:.9,a:[.12,.5,.6],b:[.25,.42,.8],w:-.25,m:.1}];
const GNT={m:null,U:null,n:-1,k:1,F:[1,1,.25,0,2.1],fg:0,ft:0,tn:[1,1,1],pf:new Map(),hid:new Set(),gen:0};
/* yön numero: ilta ja seuraava aamuyö ovat samaa yötä. Kuuden yön jakso sekoitetaan → naapuriyöt aina erilaiset */
const gnNight=()=>{const n=typeof dayN==='number'?dayN:0,t=typeof dayT==='number'?dayT:0;return t<.5?n-1:n;};
function gnBag(n,L,s){const b=Math.floor(n/L),bag=c=>{const r=mulberry32(Math.imul(c+s,2654435761)^0x3c6ef372);r();const A=Array.from({length:L},(_,i)=>i);for(let i=L-1;i>0;i--){const j=r()*(i+1)|0;[A[i],A[j]]=[A[j],A[i]];}return A;},A=bag(b),i=((n%L)+L)%L;if(i===0&&bag(b-1)[L-1]===A[0])return A[1];if(i===1&&bag(b-1)[L-1]===A[0])return A[0];return A[i];}
const gnH=(n,k)=>mulberry32(Math.imul(n*7+k+613,2654435761)^0x510e527f)();
function gnMake(){if(GNT.m)return;const U=GNT.U={tN:{value:gsTex()},uO:{value:0},uD:{value:.6},uMw:{value:1},uNe:{value:.3},uA:{value:new THREE.Vector3()},uB:{value:new THREE.Vector3()},uW:{value:0},uR:{value:new THREE.Matrix3()},uAx:{value:new THREE.Vector3(.4,.5,.76)},uT:{value:0},uM:{value:new THREE.Vector4(0,0,0,0)},uMd:{value:new THREE.Vector3(1,0,0)}};
  GNT.m=new THREE.Mesh(new THREE.SphereGeometry(452,32,18,0,TAU,0,Math.PI*.53),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,vertexShader:GS_V,
    fragmentShader:`uniform sampler2D tN;uniform float uO,uD,uMw,uNe,uW,uT;uniform vec3 uA,uB,uAx,uMd;uniform vec4 uM;uniform mat3 uR;varying vec3 vD;
    vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
    vec3 st(vec3 d,float S,float th,float sz){vec3 p=d*S,c=floor(p),h=h3(c);if(h.x>th)return vec3(0.);vec3 q=normalize(c+.25+.5*h3(c+17.));float a=length(cross(d,q))*S,b=pow(h.y,3.)*.85+.15,tw=.72+.28*sin(uT*(1.5+h.z*4.)+h.y*40.);
      vec3 co=mix(vec3(.62,.76,1.),vec3(1.,.8,.58),clamp(h.z+uW*.5,0.,1.));return co*b*tw*(exp(-a*a*sz)*1.25+exp(-a*a*sz*.16)*.16*step(.6,b));}
    float nz(vec3 p,float s){vec3 w=abs(p);w/=w.x+w.y+w.z;return texture2D(tN,p.yz*s).r*w.x+texture2D(tN,p.xz*s+.3).r*w.y+texture2D(tN,p.xy*s+.6).r*w.z;}
    void main(){vec3 d0=normalize(vD);if(uO<.004||d0.y<-.02)discard;vec3 d=uR*d0;float hz=smoothstep(-.01,.32,d0.y);vec3 c=vec3(0.);
      float b=dot(d,uAx),n1=nz(d,.42),n2_=nz(d+.37,1.15),n3_=nz(d+.71,3.1),ba=exp(-b*b*(13.+9.*n1));   /* Linnunrata: vyö, tummat pölyjuovat ja kirkkaampi keskus */
      float cl=smoothstep(.34,.78,n1*.55+n2_*.45),du=smoothstep(.46,.7,n2_*.6+n3_*.4)*exp(-b*b*70.),core=pow(max(0.,dot(d,normalize(cross(uAx,vec3(.3,.9,.2))))),3.);
      c+=mix(vec3(.5,.56,.72),vec3(.85,.72,.56),core*.8)*ba*(.35+.9*cl)*(1.-.75*du)*(.5+.8*core)*uMw*.42;
      float ne=smoothstep(.5,.82,nz(d+2.3,.31)*.6+n2_*.4),nf=smoothstep(.48,.8,nz(d+5.1,.27)*.62+n3_*.38);c+=(uA*ne+uB*nf*.8)*uNe*.4*(.5+.7*n2_);
      float mk=ba*uMw;c+=st(d,58.,.05*uD+.02,75.)*2.3;c+=st(d,112.,.10*uD+.05*mk,42.)*1.5;c+=st(d,180.,.16*uD+.22*mk,24.)*.8;
      /* tähdenlento: uM = etenemä, pituus, kirkkaus, kulma */
      if(uM.z>0.){vec3 a=normalize(uMd),t=normalize(cross(a,vec3(sin(uM.w),cos(uM.w),.3))),e=normalize(a+t*uM.x);vec3 r=d0-e;float al=dot(r,t),ac=length(r-t*al);c+=vec3(.85,.93,1.)*uM.z*smoothstep(-uM.y,0.,al)*step(al,.002)*exp(-ac*ac*90000./(.25+smoothstep(-uM.y,0.,al)))*1.6;}
      gl_FragColor=vec4(c*uO*hz,1.);}`}));
  GNT.m.renderOrder=-7;GNT.m.frustumCulled=false;GNT.m.raycast=()=>{};GNT.m.visible=false;scene.add(GNT.m);}
const _gnE=new THREE.Euler(),_gnM=new THREE.Matrix4();
/* gigasky.js gsTick lopussa: o = tähtien näkyvyys nyt (yö, pilvet, usva) */
function gnStars(dt,o){if(o<.01){if(GNT.m)GNT.m.visible=false;return;}gnMake();const U=GNT.U,n=gnNight();gsHide(stars);
  if(GNT.n!==n){GNT.n=n;const S=GN_SKY[gnBag(n,GN_SKY.length,71)],a=gnH(n,1)*TAU,e=gnH(n,2);GNT.S=S;U.uD.value=S.d*(.85+.3*gnH(n,3));U.uMw.value=S.mw;U.uNe.value=S.ne;U.uA.value.set(...S.a);U.uB.value.set(...S.b);U.uW.value=S.w;U.uAx.value.set(Math.cos(a)*(.5+.4*e),.25+.5*gnH(n,4),Math.sin(a)*(.5+.4*e)).normalize();}
  const t=typeof dayT==='number'?dayT:0,q=(n+t)*TAU;_gnE.set(.5+gnH(n,5)*.6,q*.5+gnH(n,6)*TAU,gnH(n,7)*.8);U.uR.value.setFromMatrix4(_gnM.makeRotationFromEuler(_gnE));U.uT.value=playTime%1000;U.uO.value=o;
  /* tähdenlennot yhteisestä kellosta: ruutu = 1/500 päivää, vuoro arvotaan ruudun numerosta */
  {const x=(n+(t<.5?t+1:t))*500,i=Math.floor(x),f=x-i,h=gnH(i%100003,11),p=GNT.S.m*.6,w=.22;if(h<p&&f<w){const s=f/w,az=gnH(i%100003,12)*TAU,el=.35+gnH(i%100003,13)*.8;U.uMd.value.set(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el));U.uM.value.set(s*(.35+.5*gnH(i%100003,14)),.1+.16*gnH(i%100003,15),Math.sin(Math.PI*Math.min(1,s*1.05))*(.6+.7*gnH(i%100003,16)),gnH(i%100003,17)*TAU);}else U.uM.value.z=0;}
  GNT.m.position.copy(camera.position);GNT.m.visible=true;}

/* ================= USVAKUVIOT ALUEITTAIN ================= */
/* [kuvion koko (pieni = laajat lautat), venytys juoviksi, aukkojen osuus, leijuva kerros 0–1, paksuus m, tiheys] */
const GN_FOG={matto:[.55,1,.05,0,1.3,.11],juovat:[.8,4.2,.42,0,1.7,.17],laikut:[1.35,1,.52,0,2,.24],kerros:[.6,1.6,.2,1,1.5,.12],pylvaat:[2,1,.55,0,4.6,.15],laine:[.45,2.2,.3,.5,2.6,.12],ei:[1,1,.25,0,2.1,0]};
const GN_BIO={meadow:['matto','laikut','kerros','ei'],koivu:['kerros','matto','ei','laine'],forest:['juovat','pylvaat','kerros'],kangas:['laikut','juovat','ei'],suo:['matto','pylvaat','laikut','kerros'],beach:['juovat','laine','ei'],sea:['laine','ei','juovat'],moor:['pylvaat','juovat','laikut'],aarni:['pylvaat','kerros','laine'],tunturi:['juovat','ei','kerros'],rakka:['laikut','ei','juovat'],mountain:['kerros','ei','juovat'],peak:['juovat','ei']};
const GN_TINT={suo:[.94,1.05,.92],moor:[1.04,.97,1.06],aarni:[.88,1.06,1.04],beach:[.94,1,1.07],sea:[.94,1,1.07],peak:[.96,1,1.08],kangas:[1.05,1.01,.94]};
/* yön usvan tiheys tällä alueella; kuvio vaihtuu alueen rajalla hitaasti liukuen */
function gnFog(b,dt){const nd=1-sstep(.2,.75,lightK),n=gnNight(),L=GN_BIO[b]||GN_BIO.meadow,i=Object.keys(GN_BIO).indexOf(b),q=GN_FOG[L[Math.floor(gnH(n,40+i)*L.length)]],on=nd*(1-sstep(.3,1,wRain+wSnow)),k=kExp(.22,dt),D=GN_FOG.ei,T=GN_TINT[b]||[1,1,1];
  for(let j=0;j<5;j++)GNT.F[j]=lerp(GNT.F[j],lerp(D[j],q[j],on),k);for(let j=0;j<3;j++)GNT.tn[j]=lerp(GNT.tn[j],lerp(1,T[j]*(1+.9*(1-lightK)),nd),k);GNT.kuvio=L[Math.floor(gnH(n,40+i)*L.length)];return q[5]*on*(.75+.5*gnH(n,60+i));}

/* ================= PORTIT ================= */
/* maata seuraava pyörre: hehkun juovat valuvat kohti porttia; lukossa punertava ja lähes pysähtynyt */
function gnPortalMesh(p){let e=GNT.pf.get(p.id);if(e)return e;const L=LOC[p.id],R=6.4,nr=12,na=48,P_=[],U_=[],I=[],c=new THREE.Color(REALMS[p.id].glow);for(let j=0;j<=nr;j++)for(let i=0;i<=na;i++){const a=i/na*TAU,r=.4+(R-.4)*j/nr,x=L.x+Math.cos(a)*r,z=L.z+Math.sin(a)*r;P_.push(x,Math.max(terrainH(x,z),groundAt(x,z,.02,terrainH(x,z)+.5))+.045,z);U_.push(i/na,j/nr);}for(let j=0;j<nr;j++)for(let i=0;i<na;i++){const a=j*(na+1)+i;I.push(a,a+1,a+na+1,a+1,a+na+2,a+na+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U_,2));g.setIndex(I);const N=`float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p,float w){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float x0=mod(i.x,w),x1=mod(i.x+1.,w);return mix(mix(h2(vec2(x0,i.y)),h2(vec2(x1,i.y)),f.x),mix(h2(vec2(x0,i.y+1.)),h2(vec2(x1,i.y+1.)),f.x),f.y);}`,U={uT:GP.U.uT,uK:{value:0},uL:{value:0},uDy:{value:0},uC:{value:c},uFog:GP.U.uFog};
  const mk=(vs,fs)=>new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:`varying vec2 vU;varying float vF;uniform vec2 uFog;void main(){vU=uv;vec4 p=modelViewMatrix*vec4(position,1.);vF=1.-smoothstep(uFog.x,uFog.y,-p.z);gl_Position=projectionMatrix*p;}`,fragmentShader:`uniform float uT,uK,uL,uDy;uniform vec3 uC;varying vec2 vU;varying float vF;${N}void main(){${fs}}`});
  const o=new THREE.Mesh(g,mk('',`float r=vU.y,t=uT*(1.-uL*.85),a=vU.x+.35*(1.-r)*(1.-r)+t*.012,f=n2(vec2(a*9.,r*2.6+t*.55),9.),q=n2(vec2(a*23.+3.,r*5.+t*1.1),23.),s=smoothstep(.4,.72,f*.62+q*.38),v=smoothstep(.4,.5,q)*(1.-smoothstep(.5,.6,q));
    float e=smoothstep(0.,.1,r)*pow(1.-r,1.35);vec3 c=mix(uC,vec3(.9,.13,.07),uL);float A=clamp((s*.62+v*.8)*e*vF*(1.-.45*uL),0.,1.);gl_FragColor=vec4(c*A*uK*1.7,A*uDy);`));o.renderOrder=2.4;o.frustumCulled=false;o.raycast=()=>{};
  /* portin pinta: syvenevä kierre, tumma keskus, hehkuva reuna */
  const v=new THREE.Mesh(new THREE.PlaneGeometry(3.7,4.3),mk('',`vec2 p=(vU-.5)*vec2(1.72,2.);float r=length(p),t=uT*(1.-uL*.8),a=atan(p.y,p.x)/6.2832+.5,z=1./(r+.18),n=n2(vec2(a*7.+0.,z*1.3-t*.5),7.)*.6+n2(vec2(a*17.,z*2.9-t*.95),17.)*.4,w=smoothstep(.36,.82,n+.13*sin(a*18.85+z*2.4-t*1.6)),b=max(abs(vU.x-.5)*2.,abs(vU.y-.5)*2.),ed=smoothstep(.72,1.,b);
    vec3 c=mix(uC,vec3(.95,.14,.08),uL),k=c*(w*.75*smoothstep(.05,.7,r)+ed*(.35+.4*n))+vec3(1.)*pow(w,4.)*.22*(1.-uL);gl_FragColor=vec4(k*uK*.95*vF,0.);`));v.position.copy(p.plane.position);v.rotation.copy(p.plane.rotation);v.renderOrder=2.6;v.raycast=()=>{};
  /* tumma pohja, jotta takana oleva maisema ei paista läpi */
  const d=new THREE.Mesh(new THREE.PlaneGeometry(3.7,4.3),new THREE.MeshBasicMaterial({color:new THREE.Color(c.r*.05,c.g*.05,c.b*.05),transparent:true,opacity:.86,side:THREE.DoubleSide,depthWrite:false}));d.position.copy(v.position);d.rotation.copy(v.rotation);d.renderOrder=2.5;d.raycast=()=>{};
  e={G:[o,d,v],U,k:0,c:[c.r,c.g,c.b]};for(const m of e.G){m.visible=false;scene.add(m);}GNT.pf.set(p.id,e);return e;}
function gnPortals(dt){const on=GX.wx&&!P.inDun&&!(CAM_UW>0);if(!on){gnPortOff();return;}const c=camera.position;
  for(const p of PORTALS){const L=LOC[p.id],d=Math.hypot(L.x-c.x,L.z-c.z),near=d<Math.min(70,scene.fog.far);if(!near){const e=GNT.pf.get(p.id);if(e&&e.G[0].visible){for(const m of e.G)m.visible=false;p.plane.visible=true;}continue;}
    const e=gnPortalMesh(p),lk=portalLocked(p.id)?1:0;e.k=lerp(e.k,1,kExp(1.6,dt));e.U.uL.value=lerp(e.U.uL.value,lk,kExp(1.4,dt));e.U.uDy.value=.85*lightK*e.k;e.U.uK.value=e.k*(.62+.12*Math.sin(playTime*1.7+p.ph))*(.8+.2*(1-lightK));for(const m of e.G)m.visible=true;p.plane.visible=false;
    if(d<40&&dt>0){const cl=lk?[.75,.16,.08]:e.c,y0=terrainH(L.x,L.z);if(gfP(dt*(lk?3:15))){const a=gfN(0,TAU),r=gfN(2.4,6),x=L.x+Math.cos(a)*r,z=L.z+Math.sin(a)*r,T=gfN(1.8,3),y=Math.max(terrainH(x,z),y0)+gfN(.1,.9);gp({x,y,z,vx:-Math.cos(a)*r/T*.92+Math.sin(a)*.5,vy:lk?.12:(y0+2.2-y)/T,vz:-Math.sin(a)*r/T*.92-Math.cos(a)*.5,life:T,s:gfN(.035,.08),s1:.015,c:cl,a:.95,k:1,add:1,sw:.25,tw:5});}
      if(!lk&&gfP(dt*2.2)){const a=gfN(0,TAU);gp({x:L.x+Math.cos(a)*1.4,y:y0+gfN(.6,4),z:L.z+Math.sin(a)*1.4,vx:Math.cos(a)*.8,vy:.3,vz:Math.sin(a)*.8,life:.7,s:.5,s1:.05,c:cl,a:.4,k:12,add:1});}}}
  /* Hautakummun suu: tumma savu valuu ulos maata pitkin */
  const B=LOC.barrow,bx_=B.x+10.8,d=Math.hypot(bx_-c.x,B.z-c.z);if(d<42&&gfP(dt*2.1)){const y=terrainH(bx_,B.z),l=.25+.75*lightK;gp({x:bx_-.3,y:y+gfN(.9,1.6),z:B.z+gfN(-1.2,1.2),vx:gfN(.1,.24),vy:-.05,vz:gfN(-.07,.07),life:gfN(9,15),s:1.1,s1:3.4,c:[.10*l,.105*l,.115*l],a:.3,k:5,w:.12,in:.35,g:y});}}
function gnPortOff(){for(const [id,e] of GNT.pf)if(e.G[0].visible){for(const m of e.G)m.visible=false;const p=PORTALS.find(q=>q.id===id);if(p)p.plane.visible=true;}}
/* gfTickin perässä (gigafx.js): lumi myös pelkillä Mega-tekstuureilla */
/* lunta ei näytetä ennen kuin maan oma lumipinta on ladattu (muuten valkoinen hanki vihreiden puiden keskellä) */
const snwRdy=()=>{if(MEGA.lvl<2)return MEGA.lvl>0;const t=MATH.get(terrainMesh.material);return !!t&&/^mg/.test(t.tag);};
function gnTick(dt){const q=MEGA.lvl&&!P.inDun&&snwRdy()?snwSee():0,s=snwPaint(q);GRASS_CYC.uSnw.value=s;GRASS_CYC.uSnD.value=sstep(HK_LO,1,q);if(s>0)snwCover(dt);hkTick(dt,MEGA.lvl>=3&&s>0?q*Math.min(1,GX.snow/s,MGU.uMgDt.value.x/s*1.02):q);   /* Gigassa hanki vasta puiden ja maan lumen mukana */if(MEGA.lvl===1)SEA_B1.value.w=s;   /* v4.89 lumisade myös Mega-malleissa */if(MEGA.lvl===2)MGU.uMgDt.value.set(s,0,0,0);gnPortals(dt);flTick(dt);}
function gnOff(){if(GNT.m)GNT.m.visible=false;gnPortOff();hkOff();GRASS_CYC.uSnD.value=GRASS_CYC.uSnw.value=SEA_B1.value.w=MGU.uMgDt.value.x=0;GNT.F.splice(0,5,1,1,.25,0,2.1);}
