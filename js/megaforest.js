/* Hiidenmaa – megaforest.js (v4.78)
   METSÄN OPTIMOINTI Mega- ja Giga-grafiikassa (käyttäjä: "rasittavien alueiden optimointi kuten metsät, lehtien epätarkkuutta jos kaukana ja muita puita paljon edessä").
   Ennen koko 70 × 70 m ruutu vaihtui tarkimpaan malliin, kun yksikin sen puu oli lähellä. Nyt tarkkuus valitaan puu kerrallaan:
     1. etäisyys: hi (lähellä) → mid → far → xf (kaukaisin: muutama iso, pehmeä oksakortti),
     2. katseen sivuilla ja takana olevia ei piirretä (reunat MFO_PAD leveämmät, joten käännös ei paljasta reunaa),
     3. peittyminen: puut käydään läpi läheltä kauas ja jokainen peittää osan näkymästä (ruudukko suunta × korkeus). Lähes peittynyt puu piirtyy kevyempänä, kokonaan peittynyt jää pois.
   Ruutujen omat meshit jäävät piiloon (userData.on lasketaan yhä, varjot ja logiikka lukevat sitä), ja puut kopioidaan MFO.T-pooleihin (yksi mesh / laji / tarkkuus). Sama tapa kuin varjomalleissa (resources.js SHP).
   VAIN ULKONÄKÖ: törmäys, osumat ja säteet käyttävät alkuperäisiä ruutuja ja solmuja. Ei käytössä, kun Mega on pois tai varjojen optimointi on pois (SET.shOpt).
   v4.81 SAUMATON TARKKUUS (käyttäjä: "vaikka seuraisi vierestä, vain hieman muuttuisi kerrallaan"): puut ja pensaat ovat kaikilla etäisyyksillä SAMA malli. Jokaisella oksakortilla on järjestysluku
   (mfCards, gvL), ja varjostin (mfInj) kutistaa kortteja yksitellen etäisyyden mukaan ja kasvattaa jäljelle jääviä, jolloin latvus pysyy yhtä tiheänä. Kevyempi geometria (mfLod) sisältää täsmälleen ne kortit, joita
   sillä etäisyydellä vielä näkyy → mallin vaihtuminen ei muuta yhtään pikseliä. Kivet ja muut käyttävät yhä neljää mallia. "Ei optimointia": tarkkuus MFO_NA metriin asti, mitään ei jätetä pois peittymisen takia. */
'use strict';
const MFO={on:false,T:{},n:0,hid:0,ms:0,x:1e9,y:0,z:0,a:9,b:9,k:'',ver:-1,av:0,t:0},MFO_PAD=.13,MFO_L=['hi','mid','far','xf','z'],MFO_GR='2.9';
/* latvus peittävyyden laskuun: [säde, alareuna, yläreuna, peitto 0–1] */
const MFO_CR={kuusi:[1.35,1,5.2,.62],koivu:[1.55,2.6,5.9,.5],manty:[1.5,5.3,7.7,.5],aarnipuu:[4.2,5.5,18.5,.62]};
/* suurin säde näkyvyyden rajaan (metreinä koossa 1) */
const MFO_R=t=>t==='aarnipuu'?7:NODE[t].kind==='tree'?2.6:2.2;
const mfUse=()=>MEGA.lvl>=1&&(SHP.on===true||NOPT.on);
/* oksalliset lajit: oksien koon kerroin (iso oksa näkyy kauemmas) ja sen tunnus gvL.w:ssä */
const MFO_K={kuusi:1,koivu:1,manty:1,aarnipuu:2.2,pensas:.75,marjat:.75},MFO_KC=k=>k>2?4:k<1?6:2,MFO_R0=[1,.55,.3,.16,.09],MFO_MIN=.05,MFO_NA=70,MFO_U={uMfA:{value:0}};
/* tarkkuuden etäisyys (m): tätä lähempänä jokainen oksa näkyy */
const mfA=()=>NOPT.on?MFO_NA:mgV('H')*.62*mgV('L')*(+SET.treeLod?clamp(SET.treeLod/90,.55,1.25):1.25);
const mfF=(d,A)=>d<=A?1:Math.max(MFO_MIN,Math.pow(A/d,1.45));
/* cd = [ensimmäinen kärki, osia (0 = lehti), keskikohta x,y,z]… → kärkikohtainen gvL = keskikohta + järjestysluku. Järjestys: joka kerta 14 arvotusta kortista se, joka on kauimpana jo valituista → mikä tahansa alku on tasaisesti koko puusta (kultainen leikkaus osuisi oksien omaan kulmaan ja puu jäisi toispuoleiseksi) */
function mfOrder(cd){const n=cd.length/5,F=[...Array(n).keys()],D=new Float32Array(n).fill(1e9),R=new Float32Array(n),r=mulberry32(n*7+3);for(let k=0;k<n;k++){let b=0,bd=-1;for(let c=0;c<14;c++){const j=r()*F.length|0,d=D[F[j]];if(d>bd){bd=d;b=j;}}const i=F[b];F[b]=F[F.length-1];F.pop();R[i]=(k+.5)/n;const x=cd[i*5+2],y=cd[i*5+3],z=cd[i*5+4];for(const j of F){const q=(cd[j*5+2]-x)**2+(cd[j*5+3]-y)**2+(cd[j*5+4]-z)**2;if(q<D[j])D[j]=q;}}return R;}
function mfCards(g,cd,type){const n=g.attributes.position.count,A=new Float32Array(n*4),w=MFO_KC(MFO_K[type]),L=[],O=mfOrder(cd);for(let i=0;i<cd.length;i+=5){const a=cd[i],sg=cd[i+1],m=12*Math.max(1,sg),q=O[i/5];L.push([a,m,sg,q]);for(let k=a;k<a+m;k++){A[k*4]=cd[i+2];A[k*4+1]=cd[i+3];A[k*4+2]=cd[i+4];A[k*4+3]=w+q*.998;}}g.setAttribute('gvL',new THREE.BufferAttribute(A,4));g.userData.cd=L;}
/* kevyempi versio: kortit, joiden järjestysluku mahtuu (≤ R), sekä runko ja oksat rungon mallista. fl = monen osan kortti yhdeksi suorakaiteeksi (samat päät) */
function mfLod(hi,body,R,fl){const ix=[],bx=[];for(const [a,m,sg,q] of hi.userData.cd){if(q>R)continue;if(fl&&sg>1){const z=a+(sg-1)*12;for(const [p0,p1,p2] of [[a,a+1,z+2],[a,z+2,z+5],[a,z+2,a+1],[a,z+5,z+2]])ix.push(p0,p1,p2);}else for(let k=a;k<a+m;k++)ix.push(k);}
  const cb=new Uint8Array(body.attributes.position.count);for(const [a,m] of body.userData.cd||[])cb.fill(1,a,a+m);for(let k=0;k<cb.length;k++)if(!cb[k])bx.push(k);
  const g=new THREE.BufferGeometry(),N=ix.length+bx.length;for(const k of new Set([...Object.keys(hi.attributes),...Object.keys(body.attributes)])){const A=hi.attributes[k],B=body.attributes[k],z=(A||B).itemSize,D=new Float32Array(N*z);let o=0;for(const [S,I] of [[A,ix],[B,bx]]){if(!S){o+=I.length*z;continue;}const a=S.array;for(const i of I)for(let q=0;q<z;q++)D[o++]=a[i*z+q];}g.setAttribute(k,new THREE.BufferAttribute(D,z));}
  g.boundingSphere=hi.boundingSphere;return g;}
const _mfLG=new Map();
function mfLodGeo(t,l){const v=gvOn(t)?'v':'',k=t+'|'+l+v;let g=_mfLG.get(k);if(g!==undefined)return g;const hi=mgGeo(t,'hi');if(!hi||!hi.userData.cd)g=null;else if(!l)g=hi;else g=mfLod(hi,(l<2?hi:mgGeo(t,l<4?'mid':v&&NODE[t].kind==='tree'?'far':'mid'))||hi,MFO_R0[l],l>=2);_mfLG.set(k,g);return g;}
/* varjostin: kortti kutistuu keskikohtaansa, kun sen järjestysluku ylittää etäisyyden osuuden; muut kasvavat. Ilman gvL-tietoa (muut mallit) w on 1 → ei vaikutusta */
function mfInj(sh){sh.uniforms.uMfA=MFO_U.uMfA;sh.vertexShader='attribute vec4 gvL;uniform float uMfA;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  #ifdef USE_INSTANCING
  if(uMfA>0.&&gvL.w>1.5){float mfK=gvL.w<3.5?1.:gvL.w<5.5?2.2:.75,mfQ=fract(gvL.w);vec3 mfV=instanceMatrix[3].xyz-cameraPosition;float mfD=length(vec2(length(mfV.xz),max(0.,abs(mfV.y)-4.)))/(mfK*length(instanceMatrix[1].xyz));
   if(mfD>uMfA){float mfP=max(${MFO_MIN.toFixed(3)},pow(uMfA/mfD,1.45));float mfG=min(${MFO_GR},pow(mfP,-.42));vec3 mfC=gvL.xyz*vec3(1.-.11*(mfG-1.),1.,1.-.11*(mfG-1.));   /* kasvava oksa hieman sisemmäs: ääriviiva ei levene */
    transformed=mfC+(transformed-gvL.xyz)*clamp((1.25*mfP-mfQ)/(.25*mfP),0.,1.)*mfG;}}
  #endif`);}
const mfGeoOk=(t,l)=>{const k=t+'|'+l;return MG_NG.has(k+'v')||MG_NG.has(k+'g')||MG_NG.has(k);};
/* onko lajilla oma malli tälle tarkkuudelle; muuten tavallisen pelin (kauko)malli */
function mfWant(t,l){const gv=gvOn(t);if(l===2)return gv&&NODE[t].kind==='tree'?'far':gv||mgNature[t]&&NODE[t].kind!=='tree'?'mid':'';if(l===3)return gv||mgNature[t]&&NODE[t].kind!=='tree'?'xf':'';return l?'mid':'hi';}
function mfPool(t){let e=MFO.T[t];if(e)return e;const L=nodeIM[t],mat=L[0].material;let cap=0;for(const im of L)cap+=im.instanceMatrix.count;e=MFO.T[t]={t,cap,ci:Object.keys(MFO.T).length,m:MFO_L.map((l,i)=>{const o=new THREE.InstancedMesh(NGEO[t],mat,Math.max(1,cap));o.count=0;o.visible=false;o.frustumCulled=false;o.matrixAutoUpdate=false;o.castShadow=false;o.receiveShadow=true;o.raycast=()=>{};o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.userData.mfo=l;o.userData.g=null;scene.add(o);return o;}),g:[null,null,null,null,null]};return e;}
/* malli pooliin: puuttuva lasketaan vähitellen (yksi kuvassa), sillä välin lähin valmis tarkkuus */
function mfGeo(e,l,bud){if(MFO_K[e.t]){const k='L'+l+'|'+MEGA.lvl+(gvOn(e.t)?'v':'');if(e.g[l]&&e.g[l].k===k)return e.g[l].g;if(!_mfLG.has(e.t+'|'+l+(gvOn(e.t)?'v':''))){if(bud.n<=0){bud.miss=true;const m=e.g.find(q=>q&&q.g&&q.k.endsWith(k.slice(2)));return m?m.g:NGEO[e.t];}bud.n--;}const g=mfLodGeo(e.t,l)||NGEO[e.t];e.g[l]={k,g};return g;}
  const w=mfWant(e.t,l),k=w+'|'+MEGA.lvl+(gvOn(e.t)?'v':'');if(e.g[l]&&e.g[l].k===k)return e.g[l].g;if(!w){const g=NGEO_LOW[e.t]||NGEO[e.t];e.g[l]={k,g};return g;}
  if(!mfGeoOk(e.t,w)){if(bud.n<=0){bud.miss=true;const m=e.g.find(q=>q&&q.g);return m?m.g:NGEO[e.t];}bud.n--;}const g=mgGeo(e.t,w)||NGEO[e.t];e.g[l]={k,g};return g;}
/* mallit valmiiksi valmisteluvaiheessa (yksi kuvassa), jottei uuden puun malli synny kesken liikkeen ja nykäise peliä */
const MFO_PRE=9000;
function mfPre(){if(!MFO.pre){const S=new Set();MFO.pre=[];for(const im of CHUNK_IMS)S.add(im.userData.type);for(const t of S)for(let l=MFO_K[t]?4:3;l>=0;l--){if(MFO_K[t]){MFO.pre.push([t,l]);continue;}const w=mfWant(t,l);if(w&&!mfGeoOk(t,w))MFO.pre.push([t,w]);}}while(MFO.pre.length){const [t,w]=MFO.pre.pop();if(typeof w==='number'){if(_mfLG.has(t+'|'+w+(gvOn(t)?'v':'')))continue;mfLodGeo(t,w);return;}if(mfGeoOk(t,w))continue;mgGeo(t,w);return;}}
/* näkymän ruudukko: suunta (MF_A saraketta koko ympyrälle) × kulma ylös (MF_E riviä) → kuinka paljon taakse näkyy (1 = kaikki) */
const MF_A=240,MF_E=30,MF_E0=-.45,MF_ES=.05,_mfT=new Float32Array(MF_A*MF_E);
function mfCover(dx,dz,d,r,lo,hi,op){let a=Math.atan2(dx,dz)/TAU;a=(a-Math.floor(a))*MF_A;const w=Math.min(MF_A*.24,Math.atan2(r,d)/TAU*MF_A),a0=a-w,a1=a+w,e0=(lo/d-MF_E0)/MF_ES,e1=(hi/d-MF_E0)/MF_ES;for(let i=Math.floor(a0);i<=Math.floor(a1);i++){const ca=Math.min(a1,i+1)-Math.max(a0,i),c=((i%MF_A)+MF_A)%MF_A*MF_E;for(let j=Math.max(0,Math.floor(e0));j<=Math.min(MF_E-1,Math.floor(e1));j++){const ce=Math.min(e1,j+1)-Math.max(e0,j);_mfT[c+j]*=1-op*ca*ce;}}}
/* suurin näkyvyys kohteen alueella; rajan ulkopuolella (jyrkkä kulma) aina näkyvissä */
function mfSee(dx,dz,d,r,lo,hi,lim){let a=Math.atan2(dx,dz)/TAU;a=(a-Math.floor(a))*MF_A;const w=Math.atan2(r,d)/TAU*MF_A,e0=Math.floor((lo/d-MF_E0)/MF_ES),e1=Math.floor((hi/d-MF_E0)/MF_ES);if(e0<0||e1>=MF_E)return 1;let m=0;for(let i=Math.floor(a-w);i<=Math.floor(a+w);i++){const c=((i%MF_A)+MF_A)%MF_A*MF_E;for(let j=e0;j<=e1;j++){const v=_mfT[c+j];if(v>m){m=v;if(m>=lim)return m;}}}return m;}
const MF_CAP=24e3,_mfE={im:new Array(MF_CAP),i:new Int32Array(MF_CAP),d:new Float32Array(MF_CAP),s:new Float32Array(MF_CAP),v:new Float32Array(MF_CAP),o:new Int32Array(MF_CAP),b:new Int32Array(1026)},_mfSt=new WeakMap(),_mfD=new THREE.Vector3(),_mfRt=new THREE.Vector3(),_mfUp=new THREE.Vector3();
function mfBuild(bud){const t0=performance.now(),c=camera.position,cx=c.x,cy=c.y,cz=c.z,E=_mfE;camera.getWorldDirection(_mfD);_mfRt.setFromMatrixColumn(camera.matrixWorld,0);
  /* vasen ja oikea reuna: normaali sisäänpäin, kulma + MFO_PAD. Peilikuvan kamera katsoo samaan suuntaan pystysuunnassa peilattuna → toinen normaalipari y käännettynä */
  const ha=Math.min(1.5,Math.atan(Math.tan(camera.fov*Math.PI/360)/(camera.zoom||1)*camera.aspect)+MFO_PAD),sn=Math.sin(ha),cs=Math.cos(ha),D=_mfD,R=_mfRt,lx=D.x*sn+R.x*cs,ly=D.y*sn+R.y*cs,lz=D.z*sn+R.z*cs,rx=D.x*sn-R.x*cs,ry=D.y*sn-R.y*cs,rz=D.z*sn-R.z*cs,mir=MEGA.lvl>=3&&SET.gigaRefl===true;
  const A=mfA(),H=NOPT.on?MFO_NA:mgV('H'),L=Math.max(H+10,(+SET.treeLod||80)*mgV('L')),X=Math.max(L+15,L*1.45),lim=NOPT.on?-1:mgV('X'),far=scene.fog.far,ie=typeof introEdgeOn==='function'&&introEdgeOn();let n=0;
  for(const im of CHUNK_IMS){if(!im.userData.on||!im.count)continue;const t=im.userData.type,e=mfPool(t),r0=MFO_R(t),a=im.instanceMatrix.array,V=ie||NOPT.on?1e9:Math.min(far,im.userData.vis*RDK*(im.userData.vis<80?DETK:1))+14,V2=V*V;
    for(let i=0;i<im.count&&n<MF_CAP;i++){const j=i*16,s=Math.hypot(a[j+4],a[j+5],a[j+6]);if(s<.001)continue;const x=a[j+12]-cx,y=a[j+13]-cy,z=a[j+14]-cz,h2=x*x+z*z;if(h2>V2)continue;const r=r0*s,ym=y+r;
      if((x*lx+ym*ly+z*lz<-r*1.6||x*rx+ym*ry+z*rz<-r*1.6)&&(!mir||x*lx-ym*ly+z*lz<-r*1.6||x*rx-ym*ry+z*rz<-r*1.6))continue;E.v[n]=V;E.im[n]=im;E.i[n]=i;E.d[n]=Math.sqrt(h2);E.s[n]=s;n++;}}
  /* läheltä kauas: laskentalajittelu 0,5 m lokeroihin */
  const B=E.b,q=v=>Math.min(1024,v*2|0);B.fill(0);for(let i=0;i<n;i++)B[q(E.d[i])+1]++;for(let i=1;i<1026;i++)B[i]+=B[i-1];for(let i=0;i<n;i++)E.o[B[q(E.d[i])]++]=i;_mfT.fill(1);
  for(const t in MFO.T)for(const o of MFO.T[t].m)o.count=0;let hid=0;
  for(let k=0;k<n;k++){const i=E.o[k],im=E.im[i],ix=E.i[i],a=im.instanceMatrix.array,j=ix*16,t=im.userData.type,s=E.s[i],d=Math.max(.5,E.d[i]),x=a[j+12]-cx,y=a[j+13]-cy,z=a[j+14]-cz,C=MFO_CR[t];let st=_mfSt.get(im);if(!st||st.length<im.instanceMatrix.count)_mfSt.set(im,st=new Uint8Array(im.instanceMatrix.count));
    const d3=Math.hypot(d,Math.max(0,Math.abs(y)-4)),o=st[ix],tr=NODE[t].kind==='tree',sz=tr?1:clamp(s*.8,.45,1),h=(b,l)=>b*sz+(o&&o-1<=l?2.5:0);let l,gw=1;if(MFO_K[t]){const f=1.25*mfF(Math.max(0,d3-1.8)/(MFO_K[t]*Math.hypot(a[j+4],a[j+5],a[j+6])),A);l=4;while(l&&MFO_R0[l]<f)l--;}else l=d3<h(H,0)?0:d3<h(tr?L:L*.55,1)?1:d3<h(tr?X:L*.8,2)?2:3;st[ix]=l+1;
    /* peittyminen vasta 14 m:n takaa: lähellä oksien väleistä näkee */
    if(d>14){const top=(TREE_H[t]||(tr?6:1.6))*s,v=mfSee(x,z,d,C?C[0]*s:s,y,y+top,.5);if(v<lim){hid++;continue;}if(v<.4&&l<3&&!MFO_K[t])l++;}
    /* pieni kohde nousee maasta näkyvyyden rajalla, ei ilmesty kerralla */if(E.v[i]<120)gw=sstep(E.v[i],E.v[i]-9,d);if(gw<=.01)continue;
    if(C&&d>1.5)mfCover(x,z,d,C[0]*s,y+C[1]*s,y+C[2]*s,C[3]);
    const m=MFO.T[t].m[l];m.instanceMatrix.array.set(a.subarray(j,j+16),m.count*16);if(gw<1){const q=m.instanceMatrix.array,p=m.count*16;for(let c=0;c<11;c++)q[p+c]*=gw;}m.count++;}
  for(const t in MFO.T){const e=MFO.T[t];for(let l=0;l<5;l++){const o=e.m[l];o.visible=o.count>0;if(!o.count)continue;const g=mfGeo(e,l,bud);if(o.geometry!==g)o.geometry=g;const u=o.instanceMatrix;u.updateRange.offset=0;u.updateRange.count=o.count*16;u.needsUpdate=true;}}
  MFO.n=n-hid;MFO.hid=hid;MFO.miss=!!bud.miss;MFO.ms=lerp(MFO.ms||0,performance.now()-t0,.2);}
/* joka kuvassa juuri ennen piirtoa (mega.js mgChunksT). Lasketaan uudelleen vain, kun kamera liikkuu tai kääntyy, puu muuttuu tai asetus vaihtuu */
function mfTick(){MFO_U.uMfA.value=mfA();if(MFO.lv!==MEGA.lvl){MFO.lv=MEGA.lvl;MFO.pre=null;}if(!MFO.on){MFO.on=true;mgChunksOff();for(const im of CHUNK_IMS)im.userData.mf=true;MFO.k='';MFO.pre=null;}
  if(performance.now()-MEGA.t0<MFO_PRE||MFO.pre&&MFO.pre.length&&!((MFO.t=(MFO.t+1)%90)))mfPre();
  if(P.inDun){if(MFO.k!=='dun'){MFO.k='dun';for(const t in MFO.T)for(const o of MFO.T[t].m){o.count=0;o.visible=false;}}return;}
  let vr=0,on=0;for(const im of CHUNK_IMS){vr+=im.instanceMatrix.version+im.count;if(im.userData.on)on+=im.userData.cx*3+im.userData.cz*7+1;im.visible=false;if(im.userData.low)im.userData.low.visible=false;}
  const c=camera.position,e=camera.matrixWorld.elements,k=[MEGA.lvl,on,mfA().toFixed(1),mgV('H'),mgV('L'),mgV('X'),SET.treeLod,camera.fov,camera.aspect.toFixed(2),SET.gigaObj,scene.fog.far/6|0].join('|'),mv=(c.x-MFO.x)**2+(c.y-MFO.y)**2+(c.z-MFO.z)**2,tu=(e[8]-MFO.a)**2+(e[10]-MFO.b)**2;
  if(k===MFO.k&&vr===MFO.ver&&mv<1.2&&tu<.005&&!MFO.miss)return;MFO.k=k;MFO.ver=vr;MFO.x=c.x;MFO.y=c.y;MFO.z=c.z;MFO.a=e[8];MFO.b=e[10];mfBuild({n:1,miss:false});}
function mfOff(){if(!MFO.on)return;MFO.on=false;MFO.k='';for(const im of CHUNK_IMS)im.userData.mf=false;for(const t in MFO.T){const e=MFO.T[t];for(const o of e.m){scene.remove(o);o.geometry=NGEO[t];o.dispose();}}MFO.T={};}
