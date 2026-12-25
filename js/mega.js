'use strict';
/* v4.65 MEGA-GRAFIIKKA (BETA, käyttäjä 23.12.): oma välilehti Mega-grafiikka (v4.77, megamenu.js). Kolme porrasta, seuraava rivi ilmestyy vasta, kun edellinen on päällä:
     1 SET.mega    Mega-mallit      – puut, kivet, kasvit, rakennukset, esineet ja olennot pyöristetyiksi ja yksityiskohtaisiksi (geometria)
     2 SET.megaTex Mega-tekstuurit  – jokaiseen pintaan laskettu 512 px kuvio (16 lajia: kivi, kaarna, lehti, ruoho, maa, puu, kangas, metalli, turkis, nahka, iho, jää, luu, neule,
       suomut, olki) + pinnan muoto (normaalit) ja kiilto. v4.69 paikat erikseen valittavissa (SET.megaWhere, MG_WHERE), piirtoetäisyys asetuksesta Tekstuurien tarkkuus (SET.texLod)
     3 SET.giga    Giga-grafiikka   – koko kuvan uusi ilme: HDR-piirto, varjostus nurkkiin (AO), hehku, valon usva, sävytys, reunojen pehmennys, sammal, kosteus, läpikuultavat lehdet
   SÄÄNNÖT: päälle VAIN omasta kytkimestä (ei esiasetus, ei Kevyin/Vaativin, ei automaattisäätö, ei profiili, ei varmuuskopio). Vain ulkonäkö: törmäykset, tähtäyksen
   säteet (MG_BACK → alkuperäinen geometria), näkyvyysalueet ja verkko eivät muutu, joten kaverin kanssa säännöt ovat samat kaikilla grafiikoilla.
   Hahmotelma, jota jatketaan: mallit mgNature, kuviot MG_LAYERS, kuvan jälkikäsittely GIGA. */
const MEGA_KEYS=['mega','megaTex','giga'],MEGA_X=['mgOpt','mgoRes','mgoDist','mgoVeg','mgoPart','mgoLight','megaWhere','gigaRefl','gigaMobs','gigaObj','gigaWater','gigaWx','gigaRealm','gigaFx','fx','fxDof','fxEdge','fxEye','fxMb','fxBloom','fxLens','fxTone','fxStyle','fxSharp','fxGrain'];   /* X = Mega-osion muut asetukset: eivät esiasetuksissa, profiilissa eivätkä pikanapeissa */
const MEGA={lvl:0,q:[],scanT:0,fail:false,natN:0,mats:new Set(),okT:0,refN:0,wv:1,sn:0,uS:new WeakMap(),ft:0};
const MG2=typeof WebGL2RenderingContext!=='undefined'&&renderer.getContext() instanceof WebGL2RenderingContext;
function megaLvl(){return MEGA.fail||!SET.mega?0:!MG2||!SET.megaTex?1:!SET.giga?2:3;}

/* ================= 1. MALLIT ================= */
/* parannettu geometria → alkuperäinen. Raycast (rakentaminen, suoja, kamera) käyttää aina alkuperäistä → pelattavuus ei muutu. */
const MG_BACK=new WeakMap(),MG_FWD=new WeakMap(),MG_KEY=new Map();
const mgBase=g=>MG_BACK.get(g)||g;
{const rc=THREE.Mesh.prototype.raycast;THREE.Mesh.prototype.raycast=function(r,h){const g=this.geometry,b=g&&MG_BACK.get(g);if(!b)return rc.call(this,r,h);this.geometry=b;try{rc.call(this,r,h);}finally{this.geometry=g;}};
 /* v4.67 myös mitat (Box3.setFromObject: palkin korkeus, tähtäyslieriö barH, pudotetun esineen lepokorkeus) aina alkuperäisestä mallista */
 const eb=THREE.Box3.prototype.expandByObject;THREE.Box3.prototype.expandByObject=function(o){const g=o.geometry,b=g&&MG_BACK.get(g);if(!b)return eb.call(this,o);o.geometry=b;try{return eb.call(this,o);}finally{o.geometry=g;}};}
const _mgA=new THREE.Vector3(),_mgB=new THREE.Vector3(),_mgC=new THREE.Vector3();
/* sileät normaalit: samassa kohdassa olevien kärkien normaalien keskiarvo (ei-indeksoitu geometria) */
function mgSmooth(g){g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,M=new Map(),K=new Array(p.count);for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)*2e3)+','+Math.round(p.getY(i)*2e3)+','+Math.round(p.getZ(i)*2e3);K[i]=k;let e=M.get(k);if(!e)M.set(k,e=[0,0,0]);e[0]+=n.getX(i);e[1]+=n.getY(i);e[2]+=n.getZ(i);}
  for(let i=0;i<p.count;i++){const e=M.get(K[i]),l=Math.hypot(e[0],e[1],e[2])||1;n.setXYZ(i,e[0]/l,e[1]/l,e[2]/l);}return g;}
/* laatikko → viistetyt reunat: 6 sivua sisennettynä + 12 reunakaistaletta + 8 kulmaa (44 kolmiota). Toimii myös siirretylle ja kierretylle laatikolle (sivujen nurkista). */
function mgBox(g){const p=g.attributes.position,u=g.attributes.uv,ix=g.index;if(!ix||p.count!==24)return null;const V=i=>new THREE.Vector3().fromBufferAttribute(p,i),c=new THREE.Vector3();for(let i=0;i<24;i++)c.add(V(i));c.multiplyScalar(1/24);
  const ck=v=>Math.round(v.x*4e3)+','+Math.round(v.y*4e3)+','+Math.round(v.z*4e3),F=[];let mn=1e9;
  for(let f=0;f<6;f++){const q=[0,1,3,2].map(i=>V(f*4+i)),a=q[0].distanceTo(q[1]),b=q[1].distanceTo(q[2]);mn=Math.min(mn,a,b);F.push({q,u:u?[0,1,3,2].map(i=>[u.getX(f*4+i),u.getY(f*4+i)]):null});}
  if(mn<.008)return null;const e=Math.min(.022,mn*.16),P=[],N=[],U=[],Q=new Map(),E=new Map();
  const tri=(a,b,d,na,nb,nd,ua,ub,ud)=>{_mgA.copy(b).sub(a).cross(_mgB.copy(d).sub(a));_mgC.copy(na).add(nb).add(nd);if(_mgA.dot(_mgC)<0){[b,d]=[d,b];[nb,nd]=[nd,nb];[ub,ud]=[ud,ub];}for(const [v,n,w] of [[a,na,ua],[b,nb,ub],[d,nd,ud]]){P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);U.push(w?w[0]:0,w?w[1]:0);}};
  for(const f of F){const q=f.q,n=q[1].clone().sub(q[0]).cross(q[3].clone().sub(q[0])).normalize();if(n.dot(q[0].clone().add(q[2]).multiplyScalar(.5).sub(c))<0)n.negate();f.n=n;
    f.i=q.map((v,i)=>{const a=q[(i+1)%4].clone().sub(v),b=q[(i+3)%4].clone().sub(v),la=a.length(),lb=b.length(),r=v.clone().addScaledVector(a,e/la).addScaledVector(b,e/lb);let w=null;if(f.u){const w0=f.u[i],wa=f.u[(i+1)%4],wb=f.u[(i+3)%4];w=[0,1].map(k=>w0[k]+(wa[k]-w0[k])*e/la+(wb[k]-w0[k])*e/lb);}return {v:r,w,k:ck(v)};});
    tri(f.i[0].v,f.i[1].v,f.i[2].v,n,n,n,f.i[0].w,f.i[1].w,f.i[2].w);tri(f.i[0].v,f.i[2].v,f.i[3].v,n,n,n,f.i[0].w,f.i[2].w,f.i[3].w);
    f.i.forEach((a,i)=>{let A=Q.get(a.k);if(!A)Q.set(a.k,A=[]);A.push({v:a.v,n,w:a.w});const b=f.i[(i+1)%4],k=a.k<b.k?a.k+'|'+b.k:b.k+'|'+a.k,o=a.k<b.k?[a,b]:[b,a];let L=E.get(k);if(!L)E.set(k,L=[]);L.push({o,n});});}
  if(E.size!==12||Q.size!==8)return null;
  for(const L of E.values()){if(L.length!==2)return null;const [x,y]=L;tri(x.o[0].v,x.o[1].v,y.o[1].v,x.n,x.n,y.n,x.o[0].w,x.o[1].w,x.o[1].w);tri(x.o[0].v,y.o[1].v,y.o[0].v,x.n,y.n,y.n,x.o[0].w,x.o[1].w,x.o[0].w);}
  for(const L of Q.values())if(L.length===3)tri(L[0].v,L[1].v,L[2].v,L[0].n,L[1].n,L[2].n,L[0].w,L[1].w,L[2].w);
  const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.Float32BufferAttribute(P,3));r.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));r.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));return r;}
/* affiini muunnos a → b pienimmän neliösumman menetelmällä (geometria on voitu siirtää, kiertää tai venyttää luonnin jälkeen); ei sovi → null */
function mgAffine(a,b){const n=a.count;if(n!==b.count)return null;const S=[...Array(4)].map(()=>[0,0,0,0]),R=[...Array(4)].map(()=>[0,0,0]);
  for(let i=0;i<n;i++){const v=[a.getX(i),a.getY(i),a.getZ(i),1],w=[b.getX(i),b.getY(i),b.getZ(i)];for(let r=0;r<4;r++){for(let c=0;c<4;c++)S[r][c]+=v[r]*v[c];for(let c=0;c<3;c++)R[r][c]+=v[r]*w[c];}}
  const A=S.map((r,i)=>r.concat(R[i]));for(let i=0;i<4;i++){let m=i;for(let r=i+1;r<4;r++)if(Math.abs(A[r][i])>Math.abs(A[m][i]))m=r;if(Math.abs(A[m][i])<1e-9)return null;[A[i],A[m]]=[A[m],A[i]];for(let r=0;r<4;r++)if(r!==i){const f=A[r][i]/A[i][i];for(let c=i;c<7;c++)A[r][c]-=f*A[i][c];}}
  const X=A.map((r,i)=>[4,5,6].map(c=>r[c]/r[i])),M=new THREE.Matrix4().set(X[0][0],X[1][0],X[2][0],X[3][0],X[0][1],X[1][1],X[2][1],X[3][1],X[0][2],X[1][2],X[2][2],X[3][2],0,0,0,1);
  let e=0,s=0;for(let i=0;i<n;i++){_mgA.fromBufferAttribute(a,i).applyMatrix4(M);_mgB.fromBufferAttribute(b,i);e=Math.max(e,_mgA.distanceTo(_mgB));s=Math.max(s,Math.abs(_mgB.x),Math.abs(_mgB.y),Math.abs(_mgB.z));}return e<1e-4+s*2e-3?M:null;}
/* tahokas → pyöristetty kivi/tupsu: tiheä verkko, joka on osin alkuperäistä tahoa ja osin palloa + hento kohina. Ääriviiva pysyy samana. */
const mgN3=(x,y,z)=>vnoise(x+z*.71+31,y-z*.53+17)*.5+vnoise(y+7,z+x*.39-9)*.5-.5;
function mgFacet(Ctor,r,d,k,nz,seed=0){const lo=new Ctor(r,0),lp=lo.attributes.position,Fc=[];for(let i=0;i<lp.count;i+=3){const a=new THREE.Vector3().fromBufferAttribute(lp,i),b=new THREE.Vector3().fromBufferAttribute(lp,i+1),c=new THREE.Vector3().fromBufferAttribute(lp,i+2),n=b.sub(a).cross(c.sub(a)).normalize();Fc.push([n,n.dot(a)]);}
  const g=new Ctor(r,d),p=g.attributes.position;for(let i=0;i<p.count;i++){_mgA.fromBufferAttribute(p,i).normalize();let t=1e9;for(const [n,h] of Fc){const q=n.dot(_mgA);if(q>1e-4)t=Math.min(t,h/q);}
    const f=3.1/r,o=seed*3.7,l=lerp(t,r,k)*(1+nz*(mgN3(_mgA.x*r*f*.5+o,_mgA.y*r*f*.5,_mgA.z*r*f*.5)*1.1+mgN3(_mgA.x*r*f*1.4,_mgA.y*r*f*1.4+o,_mgA.z*r*f*1.4)*.5));p.setXYZ(i,_mgA.x*l,_mgA.y*l,_mgA.z*l);}
  return mgSmooth(g);}
const mgSeg=(s,r)=>r<.02?Math.max(s,8):r<.06?Math.max(s,12):r<.3?Math.max(s,20):Math.max(s,28);
/* v4.71 käyttäjä: Mega- ja Giga-grafiikassa KAIKILLE malleille tarkempi versio. Yleinen tarkennus geometrialle, jolle ei ole omaa sääntöä (hahmon keho, pomojen veistetyt osat, kalat, yhdistetyt
   osat, vinot palat). Yhtenäinen kappale kerrallaan:
     särmikäs kappale (laatikko, kiila, kolmio) → viistetyt reunat ja kulmat (mgBevel); kaareva pinta → jokainen kolmio neljäksi ja uudet kärjet kaarelle (mgCurve, terävä särmä pysyy terävänä)
   Ei jaeta: jatkuvasti muuttuvat ja läpikuultavat pinnat (mgSkip), yli MG_GEN_T kolmiota, yli 14 m kohteet (maisema). */
const MG_GEN_T=2600,MG_CR=.62,_mgN=()=>new THREE.Vector3();
function mgGen(g){const p0=g.attributes.position;if(!p0||p0.isInterleavedBufferAttribute||p0.usage===THREE.DynamicDrawUsage||g.morphAttributes.position||g.drawRange.start||isFinite(g.drawRange.count))return null;
  const nt=(g.index?g.index.count:p0.count)/3;if(nt<4||nt>MG_GEN_T)return null;if(!g.boundingSphere)g.computeBoundingSphere();if(!(g.boundingSphere.radius<14))return null;
  const I=g.index?g.index.array:null,ix=i=>I?I[i]:i,nm=Object.keys(g.attributes).filter(k=>k!=='position'&&k!=='normal'&&!g.attributes[k].isInterleavedBufferAttribute),AT=nm.map(k=>g.attributes[k]),out={P:[],N:[],A:nm.map(()=>[])};
  const W=new Map(),pos=[],cid=new Int32Array(nt*3);for(let i=0;i<nt*3;i++){const j=ix(i),x=p0.getX(j),y=p0.getY(j),z=p0.getZ(j),k=Math.round(x*4e3)+','+Math.round(y*4e3)+','+Math.round(z*4e3);let w=W.get(k);if(w===undefined){W.set(k,w=pos.length);pos.push(new THREE.Vector3(x,y,z));}cid[i]=w;}
  const par=pos.map((_,i)=>i),fnd=a=>{while(par[a]!==a)a=par[a]=par[par[a]];return a;},FN=[],FA=[];
  for(let t=0;t<nt;t++){const a=cid[t*3],b=cid[t*3+1],c=cid[t*3+2],n=_mgN().subVectors(pos[b],pos[a]).cross(_mgA.subVectors(pos[c],pos[a])),l=n.length();FA.push(l);FN.push(l>1e-10&&a!==b&&b!==c&&a!==c?n.divideScalar(l):null);par[fnd(a)]=fnd(b);par[fnd(b)]=fnd(c);}
  const G=new Map();for(let t=0;t<nt;t++){if(!FN[t])continue;const r=fnd(cid[t*3]);let L=G.get(r);if(!L)G.set(r,L=[]);L.push(t);}
  /* kärki ulos: paikka, normaali, lähdekulmat i ja j (muut tiedot niiden keskiarvona) */
  const put=(v,n,i,j)=>{out.P.push(v.x,v.y,v.z);out.N.push(n.x,n.y,n.z);const a=ix(i),b=ix(j);AT.forEach((A,k)=>{const s=A.itemSize,q=A.array;for(let c=0;c<s;c++)out.A[k].push((q[a*s+c]+q[b*s+c])/2);});};
  let done=0;for(const T of G.values()){const m={cid,pos,FN,FA,put},ED=new Map(),ek=(a,b)=>a<b?a*1e6+b:b*1e6+a;for(const t of T)for(let k=0;k<3;k++){const e=ek(cid[t*3+k],cid[t*3+(k+1)%3]);let L=ED.get(e);if(!L)ED.set(e,L=[]);L.push(t);}
    let sm=0,open=0;for(const L of ED.values()){if(L.length!==2)open++;else{const d=FN[L[0]].dot(FN[L[1]]);if(d>MG_CR&&d<.9995)sm++;}}
    const L=[out.P.length,out.N.length,...out.A.map(a=>a.length)];if(!sm&&!open&&T.length<=80&&mgBevel(m,T,ED,ek)){done++;continue;}out.P.length=L[0];out.N.length=L[1];out.A.forEach((a,k)=>a.length=L[k+2]);
    if(sm){mgCurve(m,T,ED,ek);done++;}else for(const t of T)for(let k=0;k<3;k++)put(pos[cid[t*3+k]],FN[t],t*3+k,t*3+k);}
  if(!done)return null;const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.Float32BufferAttribute(out.P,3));r.setAttribute('normal',new THREE.Float32BufferAttribute(out.N,3));nm.forEach((k,i)=>{const A=AT[i];r.setAttribute(k,new THREE.BufferAttribute(new A.array.constructor(out.A[i]),A.itemSize,A.normalized));});r.boundingSphere=g.boundingSphere.clone();r.boundingSphere.radius*=1.03;
  g.addEventListener('dispose',()=>r.dispose());return r;}
/* kaareva pinta: terävä reuna (yli ~52°) ja avoin reuna jaetaan suoraan, muu keskikohta siirtyy päiden tangenttitasojen väliin (Phong-jako) – vierekkäiset kolmiot saavat saman kohdan, ei rakoja */
function mgCurve(m,T,ED,ek){const {cid,pos,FN,FA,put}=m,VF=new Map();for(const t of T)for(let k=0;k<3;k++){const v=cid[t*3+k];let L=VF.get(v);if(!L)VF.set(v,L=[]);L.push(t);}
  const nr=(v,r)=>{const n=_mgN();for(const t of VF.get(v))if(FN[t].dot(r)>MG_CR)n.addScaledVector(FN[t],FA[t]);return n.lengthSq()>1e-14?n.normalize():n.copy(r);},MD=new Map();
  const mid=(a,b)=>{const e=ek(a,b);let q=MD.get(e);if(q)return q;q=_mgN().addVectors(pos[a],pos[b]).multiplyScalar(.5);const L=ED.get(e);if(L.length===2&&FN[L[0]].dot(FN[L[1]])>MG_CR){const r=_mgN().addVectors(FN[L[0]],FN[L[1]]).normalize(),na=nr(a,r),nb=nr(b,r),d=_mgN().addScaledVector(na,-_mgA.subVectors(q,pos[a]).dot(na)).addScaledVector(nb,-_mgA.subVectors(q,pos[b]).dot(nb)).multiplyScalar(.36),mx=pos[a].distanceTo(pos[b])*.1,l=d.length();if(l>mx)d.multiplyScalar(mx/l);q.add(d);}MD.set(e,q);return q;};
  for(const t of T){const v=[0,1,2].map(k=>cid[t*3+k]),n=v.map(i=>nr(i,FN[t])),M=[0,1,2].map(k=>mid(v[k],v[(k+1)%3])),mn=[0,1,2].map(k=>_mgN().addVectors(n[k],n[(k+1)%3]).normalize()),c=k=>t*3+k%3;
    for(let k=0;k<3;k++){put(pos[v[k]],n[k],c(k),c(k));put(M[k],mn[k],c(k),c(k+1));put(M[(k+2)%3],mn[(k+2)%3],c(k+2),c(k));}for(let k=0;k<3;k++)put(M[k],mn[k],c(k),c(k+1));}}
/* särmikäs suljettu kappale: tahkot sisennetään, väliin reunakaistaleet ja kulmapalat. false = muoto ei sovi (reikä, liian pieni) */
function mgBevel(m,T,ED,ek){const {cid,pos,FN,put}=m,gp=new Map(T.map(t=>[t,t])),fnd=a=>{while(gp.get(a)!==a)a=gp.get(a);return a;};for(const L of ED.values())if(FN[L[0]].dot(FN[L[1]])>=.9995)gp.set(fnd(L[0]),fnd(L[1]));
  const F=new Map();let mn=1e9;for(const t of T){const r=fnd(t);let f=F.get(r);if(!f)F.set(r,f={n:FN[r],T:[],nx:new Map(),in:new Map(),c:new Map()});f.T.push(t);for(let k=0;k<3;k++){const a=cid[t*3+k],b=cid[t*3+(k+1)%3],L=ED.get(ek(a,b));f.c.set(a,t*3+k);if(fnd(L[0])!==fnd(L[1])){if(f.nx.has(a))return false;f.nx.set(a,b);mn=Math.min(mn,pos[a].distanceTo(pos[b]));}}}
  if(mn<.012||F.size<4)return false;const e=Math.min(.022,mn*.16),V=new Map();
  for(const f of F.values()){const pv=new Map();for(const [a,b] of f.nx)pv.set(b,a);for(const [a,b] of f.nx){const q=pv.get(a);if(q===undefined)return false;const d0=_mgN().subVectors(pos[a],pos[q]).normalize(),d1=_mgN().subVectors(pos[b],pos[a]).normalize(),i0=_mgN().crossVectors(f.n,d0),i1=_mgN().crossVectors(f.n,d1),k=1+i0.dot(i1);if(k<.12)return false;f.in.set(a,_mgN().copy(pos[a]).addScaledVector(i0.add(i1),e/k));let L=V.get(a);if(!L)V.set(a,L=[]);L.push(f);}
    for(const t of f.T)for(let k=0;k<3;k++)if(!f.in.has(cid[t*3+k]))return false;}
  const nm=_mgN(),tri=(L)=>{const [a,b,c]=L;nm.copy(a[1]).add(b[1]).add(c[1]);_mgA.subVectors(b[0],a[0]).cross(_mgB.subVectors(c[0],a[0]));if(_mgA.lengthSq()<1e-16)return;for(const q of _mgA.dot(nm)<0?[a,c,b]:[a,b,c])put(q[0],q[1],q[2],q[2]);};
  for(const f of F.values()){for(const t of f.T)for(let k=0;k<3;k++){const v=cid[t*3+k];put(f.in.get(v),f.n,t*3+k,t*3+k);}
    for(const [a,b] of f.nx){const L=ED.get(ek(a,b)),g=[...L].map(t=>F.get(fnd(t))).find(x=>x!==f);if(!g||a>b)continue;const A=[f.in.get(a),f.n,f.c.get(a)],B=[f.in.get(b),f.n,f.c.get(b)],C=[g.in.get(b),g.n,f.c.get(b)],D=[g.in.get(a),g.n,f.c.get(a)];tri([A,B,C]);tri([A,C,D]);}}
  for(const [v,L] of V){if(L.length<3)continue;const n=_mgN();for(const f of L)n.add(f.n);if(n.lengthSq()<1e-6)continue;n.normalize();const u=Math.abs(n.y)<.9?_mgN().set(0,1,0).cross(n).normalize():_mgN().set(1,0,0).cross(n).normalize(),w=_mgN().crossVectors(n,u),Q=L.map(f=>{const q=f.in.get(v),d=_mgC.subVectors(q,pos[v]);return [q,f.n,f.c.get(v),Math.atan2(d.dot(w),d.dot(u))];}).sort((a,b)=>a[3]-b[3]);for(let i=1;i<Q.length-1;i++)tri([Q[0],Q[i],Q[i+1]]);}
  return true;}
function mgRefine(g){const q=MG_FWD.get(g);if(q!==undefined)return q;let r=null;try{r=mgRefine0(g);if(!r&&!MG_BACK.has(g))r=mgGen(g);}catch(e){r=null;}if(r===g)r=null;MG_FWD.set(g,r);if(r){MG_BACK.set(r,g);if(g.parameters)r.parameters=g.parameters;}   /* mallikoodi lukee mitat parameters-kentästä (models.js hiukset) */return r;}
function mgRefine0(g){if(MG_BACK.has(g)||!g.attributes.position)return null;if(g.userData.mgHi)return g.userData.mgHi();if(g.userData.mgP)return mgMerge(g.userData.mgP);const a=g.parameters,t=g.type;if(!a||g.drawRange.start||isFinite(g.drawRange.count))return null;if(t==='BoxGeometry')return mgBox(g);
  const ang=(a.thetaLength===undefined||a.thetaLength>6.28);let lo=null,hi=null;const key=t+JSON.stringify(a);let H=MG_KEY.get(key);
  if(!H){
    if(t==='CylinderGeometry'||t==='ConeGeometry'){const rt=t==='ConeGeometry'?0:a.radiusTop,rb=t==='ConeGeometry'?a.radius:a.radiusBottom,s=a.radialSegments;if(s<=4)return null;const n=mgSeg(s,Math.max(rt,rb));if(n<=s)return null;
      lo=new THREE.CylinderGeometry(rt,rb,a.height,s,a.heightSegments,a.openEnded,a.thetaStart,a.thetaLength);hi=new THREE.CylinderGeometry(rt,rb,a.height,ang?n:Math.max(s,Math.ceil(n*a.thetaLength/6.28)),a.heightSegments,a.openEnded,a.thetaStart,a.thetaLength);}
    else if(t==='SphereGeometry'){const n=mgSeg(a.widthSegments,a.radius);if(n<=a.widthSegments)return null;lo=new THREE.SphereGeometry(a.radius,a.widthSegments,a.heightSegments,a.phiStart,a.phiLength,a.thetaStart,a.thetaLength);hi=new THREE.SphereGeometry(a.radius,n,Math.max(a.heightSegments,Math.round(n*.62)),a.phiStart,a.phiLength,a.thetaStart,a.thetaLength);}
    else if(t==='TorusGeometry'){if(a.tubularSegments>=36)return null;lo=new THREE.TorusGeometry(a.radius,a.tube,a.radialSegments,a.tubularSegments,a.arc);hi=new THREE.TorusGeometry(a.radius,a.tube,Math.max(10,a.radialSegments),Math.max(36,a.tubularSegments),a.arc);}
    else if((t==='IcosahedronGeometry'||t==='DodecahedronGeometry')&&!a.detail){const C=THREE[t];lo=new C(a.radius,0);hi=mgFacet(C,a.radius,a.radius<.12?1:a.radius<.4?2:4,.45,.07,a.radius*7%5);}
    else return null;H={lo,hi};MG_KEY.set(key,H);}
  const M=mgAffine(H.lo.attributes.position,g.attributes.position);if(!M)return null;const r=H.hi.clone();r.applyMatrix4(M);return r;}
/* mergeParts-geometria (render.js säilyttää osat: userData.mgP): osat parannetaan yksitellen; kärkiväriin tasainen kohina satunnaispilkkujen sijaan */
function mgMerge(parts){const P=[],N=[],C=[];for(const p of parts){const s=mgRefine(p.g)||p.g,g=s.index?s.toNonIndexed():s.clone();g.applyMatrix4(p.m);const a=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<a.length;i+=3){P.push(a[i],a[i+1],a[i+2]);N.push(n[i],n[i+1],n[i+2]);const j=1+mgN3(a[i]*3.1,a[i+1]*3.1,a[i+2]*3.1)*.22;C.push(clamp(p.c.r*j,0,1),clamp(p.c.g*j,0,1),clamp(p.c.b*j,0,1));}}
  if(P.length>9e5)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeBoundingSphere();return g;}

/* ---- luonto: omat mallit. Samat mitat ja paikat kuin tavallisissa malleissa (törmäys, oksien kohdat, latvuksen ääriviiva). q 1 = lähellä, .4 = keskimatka. ---- */
function mgKit(seed){const r=mulberry32(seed),P=[],N=[],C=[],KK=[],UU=[],V=(x,y,z)=>new THREE.Vector3(x,y,z),col=new THREE.Color(),K={r,V,n:()=>P.length/9};
  const vert=(p,n,c,k)=>{P.push(p.x,p.y,p.z);N.push(n.x,n.y,n.z);C.push(clamp(c[0]*k,0,1),clamp(c[1]*k,0,1),clamp(c[2]*k,0,1));KK.push(K.kk||0);UU.push(K.gu[0],K.gu[1],K.gu[2]);};K.gu=[0,0,0];K.vert=vert;
  K.hex=h=>{col.set(h);return [col.r,col.g,col.b];};K.mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  /* putki pisteitä pitkin (runko, oksat, juuret); cf(kulma, 0..1 pituus, piste) → väri */
  K.tube=(pts,rad,seg,cf,bump=0,cap=true)=>{const n=pts.length,R=[];let u=V(1,0,0);for(let i=0;i<n;i++){const d=(i<n-1?pts[i+1].clone().sub(pts[i]):pts[i].clone().sub(pts[i-1])).normalize();u=u.sub(d.clone().multiplyScalar(u.dot(d)));if(u.lengthSq()<1e-4)u=Math.abs(d.y)<.9?V(0,1,0).cross(d):V(1,0,0).cross(d);u.normalize();const w=d.clone().cross(u),ring=[];
      for(let s=0;s<=seg;s++){const a=s/seg*TAU,c=Math.cos(a),q=Math.sin(a),k=1+(bump?bump*(mgN3(c*2.2+i*.13,q*2.2,pts[i].y*.9)*1.6+.5*Math.sin(a*5+pts[i].y*.7)*.3):0),o=u.clone().multiplyScalar(c).addScaledVector(w,q);ring.push({p:pts[i].clone().addScaledVector(o,rad[i]*k),n:o,a});}R.push(ring);}
    for(let i=0;i<n-1;i++)for(let s=0;s<seg;s++){const A=R[i][s],B=R[i][s+1],D=R[i+1][s],E=R[i+1][s+1],k=(X,j)=>cf(X.a,(i+j)/(n-1),X.p);const vt=(X,c)=>{if(K.bk){K.gu[0]=X.a;K.gu[1]=X.p.y;K.gu[2]=K.bk;}vert(X.p,X.n,c,1);},ca=k(A,0),cb=k(B,0),cd=k(D,1),ce=k(E,1);vt(A,ca);vt(B,cb);vt(D,cd);vt(B,cb);vt(E,ce);vt(D,cd);}K.gu[0]=K.gu[1]=K.gu[2]=0;
    if(cap){const L=R[n-1],d=pts[n-1].clone().sub(pts[n-2]).normalize();for(let s=0;s<seg;s++){const c=cf(0,1,pts[n-1]);vert(pts[n-1],d,c,1.15);vert(L[s].p,d,c,1.1);vert(L[s+1].p,d,c,1.1);}}};
  /* lehti / havu: vinoneliö molemmin puolin, sama ulospäin osoittava normaali → pehmeä valo */
  K.leaf=(p,d,side,len,wid,c,nr)=>{const m=p.clone().addScaledVector(d,len*.45),t=p.clone().addScaledVector(d,len),a=m.clone().addScaledVector(side,wid),b=m.clone().addScaledVector(side,-wid);
    for(const T of [[p,a,t],[p,t,b],[p,t,a],[p,b,t]])for(const v of T)vert(v,nr,c,v===p?.72:v===t?1.16:.98);};
  K.geo=(G,c,x=0,y=0,z=0,sx=1,sy=1,sz=1,ry=0,vr=.2)=>{const g=G.index?G.toNonIndexed():G,p=g.attributes.position,n=g.attributes.normal,co=Math.cos(ry),si=Math.sin(ry),pv=V(0,0,0),nv=V(0,0,0);for(let i=0;i<p.count;i++){pv.fromBufferAttribute(p,i);nv.fromBufferAttribute(n,i);pv.set(pv.x*sx,pv.y*sy,pv.z*sz);nv.set(nv.x/sx,nv.y/sy,nv.z/sz).normalize();const X=pv.x*co+pv.z*si,Z=-pv.x*si+pv.z*co,A=nv.x*co+nv.z*si,B=-nv.x*si+nv.z*co;pv.set(X+x,pv.y+y,Z+z);nv.set(A,nv.y,B);const k=1+mgN3(pv.x*2.3,pv.y*2.3,pv.z*2.3)*vr*2;vert(pv,nv,typeof c==='function'?c(pv,nv):c,k);}};
  /* lehtitupsu: tumma ydin + lehtiä pinnalla */
  K.clump=(x,y,z,rx,ry,rz,n,len,wid,cs,needle)=>{K.geo(mgFacet(THREE.IcosahedronGeometry,1,K.q>.7&&rx>.4?2:1,.6,.12,x*3+y),K.mix(cs[0],[0,0,0],.32),x,y,z,rx*.86,ry*.86,rz*.86,0,.3);
    for(let i=0;i<n;i++){const u=1-2*(i+.5)/n,a=i*2.39996+r()*.5,s=Math.sqrt(1-u*u),o=V(Math.cos(a)*s,u,Math.sin(a)*s),p=V(x+o.x*rx*(.8+r()*.16),y+o.y*ry*(.8+r()*.16),z+o.z*rz*(.8+r()*.16)),nr=V(o.x/rx,o.y/ry,o.z/rz).normalize();
      const t=V(r()-.5,r()-.5-(needle?-.5:.35),r()-.5).addScaledVector(nr,needle?1.1:.55).normalize(),sd=t.clone().cross(nr);if(sd.lengthSq()<1e-3)sd.set(1,0,0);sd.normalize();K.leaf(p,t,sd,len*(.7+r()*.6),wid*(.8+r()*.4),K.mix(cs[i%cs.length],[.95,.95,.35],Math.max(0,o.y)*.12*r()),nr);}};
  K.done=()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));if(KK.some(v=>v)){g.setAttribute('mgK',new THREE.Float32BufferAttribute(KK,1));g.setAttribute('mgL',g.attributes.mgK);}if(UU.some(v=>v))g.setAttribute('gvU',new THREE.Float32BufferAttribute(UU,3));g.computeBoundingSphere();return g;};return K;}
const mgBarkCf=(K,c,dk=.45)=>(a,t,p)=>{const g=Math.abs(Math.sin(a*6.5+mgN3(a*2,p.y*.8,3)*5)),k=mgN3(a*4,p.y*3.2,p.y*.3);return K.mix(c,[c[0]*.35,c[1]*.35,c[2]*.35],clamp((1-g)*dk+k*.35,0,.8));};
function mgTrunk(K,h,r0,r1,seg,hs,cf,flare=.6){const pts=[],R=[];for(let i=0;i<=hs;i++){const t=i/hs,y=h*t;pts.push(K.V(mgN3(y*.3,2,5)*r0*.5*t,y-(i?0:.12),mgN3(5,y*.3,1)*r0*.5*t));R.push(lerp(r0,r1,t)*(1+flare*Math.exp(-y/(r0*2.4))));}K.tube(pts,R,seg,cf,.16);}
const mgLine=(K,a,b,n,sag=0)=>{const L=[];for(let i=0;i<=n;i++){const t=i/n;L.push(a.clone().lerp(b,t).add(K.V(0,sag*4*t*(1-t),0)));}return L;};
const mgTaper=(a,b,n)=>[...Array(n+1)].map((_,i)=>lerp(a,b,i/n));
const mgNature={
  kuusi(K,q){mgTrunk(K,5.5,.21,.03,q>.7?12:7,q>.7?9:4,mgBarkCf(K,K.hex(0x5a3a22)));const G=[0x2a5229,0x316031,0x376b38,0x2f5a2f].map(K.hex),T=q>.7?12:6;
    K.geo(new THREE.ConeGeometry(1.02,3.9,q>.7?14:9,3),K.hex(0x1d3a1f),0,3.55,0,1,1,1,0,.5);
    for(let k=0;k<T;k++){const f=k/(T-1),y=1.62+f*3.75,R=lerp(1.62,.2,Math.pow(f,.92)),n=Math.round((q>.7?7:6)+R*(q>.7?5:2.5));for(let i=0;i<n;i++){const a=(i+(k%2)*.5+K.r()*.35)/n*TAU,c=Math.cos(a),s=Math.sin(a),L=R*(.86+K.r()*.2),dr=.34+K.r()*.16,m=q>.7?5:3,g=G[(i+k)%4],nr=K.V(c*.62,.78,s*.62).normalize(),sx=K.V(-s,0,c);
        for(let j=0;j<m;j++){const t=(j+1)/m,rr=L*(.32+.62*t),p=K.V(c*rr*.82,y+.16-dr*rr*(.55+.45*t),s*rr*.82),w=(1-t*.55)*L*.36;for(const sg of j===m-1?[0]:[-1,1]){const d=K.V(c,-.42,s).addScaledVector(sx,sg*.95).normalize(),sd=d.clone().cross(nr).normalize();K.leaf(p,d,sd,w*(sg?1.15:1.5)+.1,w*.3+.045,g,nr);}}}}
    K.leaf(K.V(0,5.3,0),K.V(0,1,0),K.V(1,0,0),.62,.07,G[2],K.V(0,1,0));K.leaf(K.V(0,5.3,0),K.V(0,1,0),K.V(0,0,1),.62,.07,G[1],K.V(0,1,0));},
  koivu(K,q,fall){const wh=K.hex(0xe9e6dc),dk=K.hex(0x26231f);mgTrunk(K,4.9,.19,.07,q>.7?14:7,q>.7?22:9,(a,t,p)=>{const b=mgN3(a*1.3+9,p.y*7,p.y*2),l=b>.2?1:b>.14?.5:0,base=clamp((.7-p.y)*1.1,0,.75);return K.mix(wh,dk,Math.max(l*.9,base*(.5+mgN3(a*3,p.y*5,1))));},.35);
    const L=[0x7aa641,0x8bb84c,0x6d9a3a,0x94bf58].map(K.hex),n=q>.7?1:.36;if(!fall)for(const [h,phi,len,t] of TREE_BR.koivu){const c=Math.cos(t),s=Math.sin(t),cp=Math.cos(phi),sp=Math.sin(phi),a=K.V(.08*cp,h,-.08*sp),b=K.V(.12*cp+len*c*cp,h+len*s,-.12*sp-len*c*sp);K.tube(mgLine(K,a,b,q>.7?4:2,.06),mgTaper(.055,.014,q>.7?4:2),q>.7?7:4,mgBarkCf(K,K.hex(0x5d5147),.3));
      const e=K.V(.12*cp+len*.85*c*cp,h+len*.85*s,-.12*sp-len*.85*c*sp);K.clump(e.x,e.y,e.z,len*.33,len*.31,len*.33,Math.round(64*n),.24,.09,L);}
    K.clump(0,4.7,0,1.62,1.6,1.62,Math.round(380*n),q>.7?.36:.5,q>.7?.13:.2,L);K.clump(.6,5.5,.3,1.16,1.14,1.16,Math.round(230*n),q>.7?.34:.46,q>.7?.12:.18,L);},
  manty(K,q){const lo=K.hex(0x6e5a4a),hi=K.hex(0xb06a3e);const s=q>.7?14:7;mgTrunk(K,7,.2,.08,s,q>.7?18:6,(a,t,p)=>mgBarkCf(K,K.mix(lo,hi,sstep(1.6,3.6,p.y)),lerp(.6,.25,sstep(2,4,p.y)))(a,t,p),.4);
    for(const [a,b] of [[[0,5.9,0],[.95,6.65,.15]],[[0,6.2,.05],[-.85,7,.3]],[[0,6.5,0],[-.7,7,-.35]],[[0,5.4,0],[.5,5.75,-.45]]])K.tube(mgLine(K,K.V(...a),K.V(...b),q>.7?4:2,-.05),mgTaper(.07,.02,q>.7?4:2),q>.7?7:4,mgBarkCf(K,hi,.25));
    const G=[0x2f5530,0x386236,0x2a4d2c,0x44713c].map(K.hex),n=q>.7?1:.36,l=q>.7?1:1.5;for(const [x,y,z,a,b,c,m] of [[0,7.3,0,1.6,.66,1.46,330],[.9,6.6,.2,1.1,.45,.92,170],[-.8,7,-.3,1.05,.43,.96,170],[.1,8,.1,.74,.4,.68,110]])K.clump(x,y,z,a,b,c,Math.round(m*n),.27*l,.036*l*l,G,true);},
  kelo(K,q){const c=K.hex(0x7a736a),s=q>.7?12:7,cf=(a,t,p)=>{const g=Math.abs(Math.sin(a*4+p.y*1.7+mgN3(a,p.y,2)*3));return K.mix(c,[.16,.15,.14],clamp((1-g)*.7+mgN3(a*5,p.y*4,1)*.3,0,.85));};mgTrunk(K,4.2,.2,.07,s,q>.7?14:6,cf,.7);
    for(const [a,b,r] of [[[0,2.7,0],[1,3.5,.05],.07],[[0,3.3,0],[-.82,3.95,.16],.06],[[0,2.2,0],[.2,2.5,-.55],.045],[[0,3.7,0],[.35,4.2,-.3],.04]]){const A=K.V(...a),B=K.V(...b);K.tube(mgLine(K,A,B,3,-.06),mgTaper(r,.018,3),q>.7?7:4,cf);if(q>.7){const m=A.clone().lerp(B,.6);K.tube(mgLine(K,m,m.clone().add(K.V((B.x-A.x)*.25,.32,.18)),2),mgTaper(r*.5,.01,2),5,cf);}}},
  aarnipuu(K,q){const b=K.hex(0x4a3524),cf=mgBarkCf(K,b,.65),hi=q>.7;mgTrunk(K,20.6,.68,.3,hi?22:10,hi?26:8,cf,.75);
    for(let i=0;i<(hi?7:4);i++){const a=i/(hi?7:4)*TAU+.3,c=Math.cos(a),s=Math.sin(a);K.tube([K.V(c*.4,1.5,s*.4),K.V(c*.85,.65,s*.85),K.V(c*1.25,.12,s*1.25),K.V(c*1.6,-.25,s*1.6)],[.3,.27,.19,.07],hi?8:5,cf,.12);}
    const G=[0x1c3a22,0x22432a,0x1a3520,0x274b2e].map(K.hex),r=mulberry32(4242),tiers=[[5.8,6.2,8],[8,5.6,8],[10.2,4.8,7],[12.4,4,7],[14.6,3.2,6],[16.6,2.4,5],[18.4,1.6,4]];
    tiers.forEach(([y,len,n],ti)=>{for(let i=0;i<n;i++){const a=i/n*TAU+ti*.37+r()*.2,c=Math.cos(a),s=-Math.sin(a),dr=.28+r()*.12,g=G[(i+ti)%4],E=K.V(Math.cos(dr)*len*c,y-Math.sin(dr)*len,Math.cos(dr)*len*s);K.tube(mgLine(K,K.V(0,y+.1,0),E,hi?4:2,.12),mgTaper(.2*len/6+.05,.04,hi?4:2),hi?7:4,cf);
        const nr=K.V(c*.35,.92,s*.35).normalize(),sx=K.V(-s,0,c),m=hi?9:4;K.geo(new THREE.SphereGeometry(1,hi?10:6,hi?5:4),K.mix(g,[0,0,0],.25),E.x*.42,y+(E.y-y)*.42+.06,E.z*.42,len*.3,.09,len*.1,a,.3);
        for(let j=0;j<m;j++){const t=.2+.8*j/(m-1),p=K.V(0,y+.15,0).lerp(E,t);const w=len*.2*(1.25-t*.75);for(const sg of j===m-1?[0]:[-1,1]){const d=K.V(c,-.5-t*.35,s).addScaledVector(sx,sg*1.2).normalize();K.leaf(p,d,d.clone().cross(nr).normalize(),w*1.65,w*.34,G[(i+j)%4],nr);if(hi&&sg)K.leaf(p.clone().add(K.V(0,-.05,0)),K.V(c*.4+sx.x*sg*.5,-1,s*.4+sx.z*sg*.5).normalize(),sx,w*1.2,w*.2,K.mix(G[(i+j)%4],[0,0,0],.2),nr);}}}});
    K.geo(new THREE.ConeGeometry(.8,2.8,hi?14:8,2),G[2],0,21.4,0,1,1,1,0,.4);for(let i=0;i<(hi?26:9);i++){const a=i*2.4,t=(i+.5)/(hi?26:9),y=20.3+t*2.4,R=.95*(1-t)+.1,c=Math.cos(a),s=Math.sin(a),nr=K.V(c*.7,.7,s*.7);K.leaf(K.V(c*R*.7,y,s*R*.7),K.V(c,-.3,s).normalize(),K.V(-s,0,c),.75,.15,G[i%4],nr);}},
  pensas(K,q){const G=[0x2a4a2a,0x335a30,0x24412a,0x3f6a38].map(K.hex),n=q>.7?1:.4,l=q>.7?1:1.5;for(const [x,y,z,a,b,c,m] of [[0,.55,0,1.14,.66,1.05,360],[.7,.45,.3,.64,.5,.64,150],[-.6,.4,-.35,.64,.41,.59,150]])K.clump(x,y,z,a,b,c,Math.round(m*n),.17*l,.062*l,G);},
  marjat(K,q){const G=[0x3f6a2c,0x4a7a34,0x365d27].map(K.hex),n=q>.7?1:.45,l=q>.7?1:1.4;K.clump(0,.35,0,.49,.35,.49,Math.round(170*n),.11*l,.04*l,G);const S=new THREE.SphereGeometry(1,q>.7?10:6,q>.7?7:4);for(const [x,y,z] of [[.3,.5,.2],[-.25,.45,.25],[.05,.62,-.25],[-.3,.4,-.2]])for(const [a,b,c] of [[0,0,0],[.07,-.05,.03],[-.05,-.06,.05]])K.geo(S,K.hex(0xc8263a),x+a,y+b,z+c,.052,.052,.052,0,.15);},
  sieni(K,q){const s=q>.7?16:9;K.tube([K.V(0,-.02,0),K.V(.005,.1,0),K.V(.01,.22,0)],[.075,.052,.06],s,()=>K.hex(0xefe6d2),.05);const G=new THREE.SphereGeometry(1,s,q>.7?8:5,0,TAU,0,Math.PI*.55);K.geo(G,(p,n)=>K.mix(K.hex(0x9b6a3a),[.93,.86,.7],mgN3(p.x*19,p.y*19,p.z*19)>.26?.8:0),.01,.235,0,.23,.15,.23,0,.15);K.geo(new THREE.CylinderGeometry(.2,.06,.05,s),K.hex(0xe2d3b4),.01,.215,0);},
  lohkare(K,q){mgRocks(K,q,[[1.2,0,.55,0,1,.75,1,0x85837d],[.7,.7,.35,.3,1,1,1,0x77756f],[.3,-.95,.12,.5,1.2,.7,1,0x7f7b72],[.2,-.55,.08,.98,1,.8,1.2,0x8a877f],[.16,.35,.07,1.12,1.2,.7,1,0x77736b]]);},
  kuparisuoni(K,q){mgRocks(K,q,[[1.3,0,.6,0,1,.8,1,0x66605a]],[0xd0803f,0xe6a066,0x8a6a4c]);},
  rautasuoni(K,q){mgRocks(K,q,[[1.35,0,.6,0,1,.8,1,0x4f4a47]],[0x9a4a30,0xb87a5c,0x5e3a2e]);},
  kivikasa(K,q){mgRocks(K,q*.7,[[.22,0,.12,0,1,1,1,0x8f8d86],[.15,.25,.08,.1,1,1,1,0x7a7872],[.09,-.2,.04,.12,1.2,.8,1,0x857f76],[.07,.06,.03,.24,1,.8,1.2,0x8f8a80]]);},
  oksa(K,q){const c=K.hex(0x6b4527),cf=mgBarkCf(K,c,.4),s=q>.7?8:5;K.tube([K.V(.02,.05,-.5),K.V(-.02,.06,-.15),K.V(.02,.05,.2),K.V(-.01,.045,.5)],[.045,.042,.036,.02],s,cf,.1);K.tube([K.V(.02,.055,.12),K.V(.14,.07,.26),K.V(.26,.06,.33)],[.026,.02,.009],s,cf);K.tube([K.V(0,.055,-.2),K.V(-.1,.08,-.1)],[.02,.008],5,cf);},
};
/* vein = malmin värit [päävärit 2, reuna]. v4.72 malmi, v4.78 käyttäjä: "piikit pois, ne on oudot" – ei kiteitä, kuutioita eikä muita irto-osia: malmi on kiven omassa pinnassa hieman koholla olevina kiiltävinä juonina
   (kivilaji MG_RK + MG_VEIN; varjostin tekee malmin värisestä kohdasta metallia liukuen, ei kolmioiden reunoja pitkin), joten muoto on sama sileä kivi kuin lohkareessa. */
function mgRocks(K,q,L,vein){if(vein)vein=vein.map(K.hex);const vs=p=>{const a=Math.abs(mgN3(p.x*1.15+9,p.y*1.5,p.z*1.15+5)),b=Math.abs(mgN3(p.x*1.9+3,p.y*1.4+7,p.z*1.9));return Math.max(1-sstep(.03,.075,a),1-sstep(.012,.035,b));};
  L.forEach(([r,x,y,z,sx,sy,sz,c],i)=>{const h=K.hex(c),moss=K.hex(0x55663a),big=r>.4,ore=vein&&big,G=mgFacet(THREE.IcosahedronGeometry,r,ore?q>.7?15:q>.2?6:3:q>.7?big?9:4:big?3:1,.22,.1,i+r),T=[];let vi=0;
    if(ore){const a=G.attributes.position,v=K.V(0,0,0);for(let k=0;k<a.count;k++){v.fromBufferAttribute(a,k);const o=vs(v);T.push(o);v.multiplyScalar(1+o*.03);a.setXYZ(k,v.x,v.y,v.z);}}
    K.kk=MG_RK+(ore?MG_VEIN:0);K.geo(G,(p,n)=>{const v=mgN3(p.x*1.7+4,p.y*4.2,p.z*1.7),cr=Math.abs(mgN3(p.x*1.1,p.y*1.6+3,p.z*1.1));let k=K.mix(h,K.mix(h,[1,1,1],.35),clamp(v+.1,0,1));if(cr<.022)k=K.mix(k,[.12,.12,.12],.55);if(big&&n.y>.55)k=K.mix(k,moss,sstep(.55,.95,n.y)*clamp(.25+mgN3(p.x*1.3,7,p.z*1.3)*2.2,0,.75));
      if(ore){const o=T[vi++],w=clamp(mgN3(p.x*3.1,p.y*3.1+2,p.z*3.1)*2+.5,0,1);if(o>0)k=K.mix(k,K.mix(vein[2],K.mix(vein[0],vein[1],w),sstep(.2,.7,o)),sstep(0,.35,o));}return k;},x,y,z,sx,sy,sz);});K.kk=0;}
const MG_NG=new Map();   /* 'tyyppi|taso' → geometria */
function mgGeo(type,lod){const gv=typeof gvOn==='function'&&gvOn(type),go=!gv&&!mgNature[type]&&typeof goNature!=='undefined'&&goNature[type]&&gigaOn('gigaObj')?goNature[type]:null;if(!gv&&lod!=='hi'&&lod!=='fall'&&!(lod==='xf'&&mgNature[type]))lod='mid';const k=type+'|'+lod+(gv?'v':go?'g':'');let g=MG_NG.get(k);if(g!==undefined)return g;const f=gv?gvNature[type]:mgNature[type]||go;try{if(f){if(gv)gvTex();const K=mgKit(977+type.length*31);K.shd=lod==='shd';K.q=lod==='xf'?.05:lod==='far'?.1:lod==='mid'||lod==='shd'?.4:1;f(K,K.q,lod==='fall');g=K.done();}else g=mgRefine(NGEO[type]);}catch(e){console.error(e);g=null;}g=g||null;MG_NG.set(k,g);return g;}
/* kaatuva puu (state.js fallTree) */
function mgFall(type){return megaLvl()?mgGeo(type,'fall'):null;}
/* v4.71 käyttäjä: puhelimella Giga-grafiikan kanssa kaikki vaihtuu tarkaksi järjestyksessä: lähin ensin ja vähän kerrallaan. Tavallinen malli ja pinta näkyvät, kunnes tarkka on valmis (mikään ei katoa).
   Tarkin puumalli MG_HI_D sijasta 14 m:n sisällä, kuvan puskurit enintään MG_PH_W pistettä leveät (muisti). Muilla laitteilla ennallaan. */
const MG_PH_W=1440,mgPh=()=>MEGA.lvl>=3&&typeof MOB!=='undefined'&&MOB.on===true;
/* v4.76–4.78 LISÄOPTIMOINTI (käyttäjä: "kaikki maksimilla ja siihen extraoptimointia, monta asteikkoa, ei saa pilata ulkonäköä eikä sammuttaa mitään osa-aluetta kokonaan").
   SET.mgOpt 0 ei optimointia (oletus) … 6 suurin (nimet megamenu.js MGO_N; v4.78 kaksi uutta kevyintä astetta). Osa-alueen oma aste SET.mgo* (−1 = seuraa pääastetta). SÄÄNTÖ: mikään aste ei sammuta tehostetta,
   vain tarkkuus, etäisyys, määrä ja päivitystahti vähenevät. Vaikuttaa vain, kun Mega on päällä – vain kuvaan. Uusi raskas efekti → rivi molempiin tauluihin ja MGO_A:han, luku aina mgV('…').
   v4.78 ESIASETUS MUKAAN: alhainen esiasetus lisää asteen osan (mgPre: Low 1 … Medium .4, High+ ja Ultra 0), luvut liukuvat asteiden välillä. YHTEENSOPIVUUS: MGO_MIN pitää yhdistelmän järkevänä
   (esim. Low 55 % × kevyin aste ei tee kuvasta sumeaa eikä piirtoetäisyydestä alle 55 m).
   W/K kuvan leveys / osuus, U terävöitys pienennettyyn kuvaan, H tarkimpien puiden etäisyys, T kuvioiden etäisyys, L puumallin raja, F näkyvyys, R/C kasvien säde ja ruutu, P hiukkasten määrä,
   B muurien syvyysaskeleet, D nurkkavarjojen ja säteiden jakaja, V peilikuvan jakaja, N varjon ja peilikuvan päivitys joka N. kuvassa, S varjokartan enimmäiskoko, X puu pois, kun siitä näkyy muiden puiden takaa alle tämän,
   Y kaukaisten lehtien pehmeys. CAP = puhelin asteilla 3–6: 30 kuvaa sekunnissa. */
const MGO={W:[1440,1120,960,800,660,560,480],K:[1,.88,.78,.68,.6,.54,.48],U:[.22,.26,.3,.34,.38,.42,.45],H:[14,11,8.5,6.5,5,4,3],T:[1,.75,.55,.42,.35,.28,.22],L:[1,1,.9,.75,.6,.45,.35],F:[1,1,1,.9,.8,.72,.64],R:[18,15.5,13,11,9,7.5,6],C:[1.1,1.25,1.5,1.7,1.9,2.1,2.3],P:[1,.7,.5,.35,.25,.2,.16],B:[9,7,6,5,4,3,3],D:[2,2,3,4,4,5,6],V:[2,4,4,5,6,7,8],N:[1,1,2,3,4,5,6],S:[8192,4096,2048,2048,1024,1024,1024],X:[.06,.08,.11,.15,.2,.25,.3],Y:[.6,.8,1,1.2,1.5,1.8,2],CAP:30};
const MGOD={K:[1,.9,.8,.7,.58,.5,.43],U:[.22,.27,.32,.37,.42,.46,.5],H:[26,21,16,12,8,6,4],T:[1,.85,.7,.55,.42,.32,.24],L:[1,.85,.7,.55,.42,.33,.26],F:[1,1,.95,.85,.72,.62,.54],R:[30,26,22,18.5,15,12,9.5],C:[.72,.8,.9,1.04,1.25,1.5,1.75],P:[1,.8,.62,.45,.3,.22,.16],B:[18,14,11,8,6,5,4],D:[2,2,3,4,4,5,6],V:[2,3,3,4,5,6,7],N:[1,1,2,3,4,5,6],S:[8192,6144,4096,3072,2048,1536,1024],X:[.03,.05,.08,.12,.17,.22,.28],Y:[.4,.6,.8,1,1.3,1.6,2]};
/* osa-alueet: [asetus, otsikko, selite] */
const MGO_K=[['mgoRes','Kuvan tarkkuus','vaikuttaa eniten'],['mgoDist','Metsä ja etäisyydet','kaukaiset puut ja pinnat kevyemmin'],['mgoVeg','Heinä ja aluskasvit','kuinka laajalle ja kuinka tiheään'],['mgoPart','Hiukkaset ja liekit','määrä kerralla'],['mgoLight','Varjot, säteet ja peilikuva','tarkkuus ja päivitystahti']];
const MGO_A={W:0,K:0,U:0,H:1,T:1,L:1,F:1,X:1,Y:1,R:2,C:2,P:3,B:4,D:4,V:4,N:4,S:4},MGO_MAX=6,MGO_INT={B:1,D:1,V:1,N:1,S:1,W:1};
const mgMob=()=>typeof MOB!=='undefined'&&MOB.on===true;
/* aste: a = osa-alueen numero (ilman = pääaste). mgOpOwn = jokin osa-alue poikkeaa pääasteesta */
const mgOpSet=(a,S=SET)=>{const v=a==null?-1:S[MGO_K[a][0]];return clamp(v==null||v<0?S.mgOpt|0:v|0,0,MGO_MAX);},mgOp=a=>megaLvl()>=1?mgOpSet(a):0,mgOpOwn=()=>MGO_K.some((k,a)=>mgOpSet(a)!==mgOpSet());
/* v4.78 esiasetuksen lisäkevennys 0–1 piirtoetäisyydestä (kuuluu jokaiseen esiasetukseen ja toimii myös omilla asetuksilla) */
const mgPre=(S=SET)=>NOPT.on?0:clamp((300-(+S.renderDist||165))/240,0,1);
/* arvo asteella s (liukuva väli): kokonaisluvut astetta kohti, muut suhteellisesti */
function mgAt(k,s){const A=(mgMob()?MGO:MGOD)[k],i=Math.min(MGO_MAX,Math.floor(s)),f=s-i;if(f<=0||i>=MGO_MAX)return A[i];return MGO_INT[k]?A[f>=.5?i+1:i]:A[i]+(A[i+1]-A[i])*f;}
const MGO_MIN={K:S=>.42/Math.min(1,+S.res||1),F:S=>55/(+S.renderDist||165),P:S=>.1/Math.max(.1,+S.particles||1)};   /* S, l: rasitusmittari laskee saman kaavan muillekin asetuksille (settings.js gfxCost) */
function mgV(k,S=SET,l=megaLvl()){const s=l<1?0:Math.min(MGO_MAX,mgOpSet(MGO_A[k],S)+mgPre(S)*.8),v=mgAt(k,s),m=MGO_MIN[k];return m&&l>=1?Math.max(v,Math.min(1,m(S))):v;}
const mgCapped=()=>mgMob()&&mgOp()>=3;
/* pääaste vie kaikki osa-alueet samaan; a = vain yksi osa-alue */
function mgOptSet(v,a){v=clamp(v|0,0,MGO_MAX);if(a==null){SET.mgOpt=v;for(const [k] of MGO_K)SET[k]=-1;}else SET[MGO_K[a][0]]=v===mgOpSet()?-1:v;saveSet();if(typeof GO!=='undefined')GO.dirty=true;applyGfx();}
const mgCamD=o=>{const e=o.matrixWorld.elements,c=camera.position;return (e[12]-c.x)**2+(e[14]-c.z)**2;};
const MG_HI_D=26,_mgCh=new Map();   /* ruutu (InstancedMesh) → {g0,tila,geometriat} */
/* v4.76 optimointi: tarkin malli vain ruudulle, jossa jokin puu tai kivi on oikeasti lähellä (ennen riitti, että ruudun reuna oli) */
function mgNear(im,x,z,R){const a=im.instanceMatrix.array,n=im.count,q=R*R;for(let i=0;i<n;i++){const j=i*16,dx=a[j+12]-x,dz=a[j+14]-z;if(dx*dx+dz*dz<q)return true;}return false;}
function mgChunks(on){const cx=camera.position.x,cz=camera.position.z,h=CHS/2,ph=on&&mgPh(),HD=on&&(ph||!mgMob())?mgV('H'):MG_HI_D,LK=on?mgV('L'):1;let made=ph?2:0;for(const im of ph?[...CHUNK_IMS].filter(m=>m.userData.on).sort((a,b)=>Math.hypot(cx-a.userData.cx,cz-a.userData.cz)-Math.hypot(cx-b.userData.cx,cz-b.userData.cz)):CHUNK_IMS){let e=_mgCh.get(im);if(!on){if(e){im.geometry=e.g0;im.userData.gF=false;for(const k of ['hi','mid','far'])if(e[k])e[k].dispose();}continue;}if(!im.userData.on)continue;
    const ex=Math.max(0,Math.abs(cx-im.userData.cx)-h),ez=Math.max(0,Math.abs(cz-im.userData.cz)-h),d=Math.hypot(ex,ez),L=(+SET.treeLod||80)*LK,st=d<HD&&mgNear(im,cx,cz,_mgCh.has(im)&&_mgCh.get(im).st==='hi'?HD+4:HD)?'hi':d<L?'mid':typeof gvFar==='function'&&gvFar(im.userData.type)?'far':'';if(!e)_mgCh.set(im,e={g0:im.geometry,st:''});if(e.st===st)continue;
    if(st&&!e[st]){if(made>=3)continue;const t=im.userData.type;if(!MG_NG.has(t+'|'+st)&&!MG_NG.has(t+'|'+st+'v')&&!MG_NG.has(t+'|'+st+'g'))made+=3;else made++;const g=mgGeo(t,st);if(!g){e.st=st;continue;}   /* epäonnistunut malli ei saa jarruttaa muita *//* sama puskuri kaikille ruuduille, oma rajapallo */const c=new THREE.BufferGeometry();for(const k in g.attributes)c.setAttribute(k,g.attributes[k]);c.boundingSphere=e.g0.boundingSphere;e[st]=c;}
    im.geometry=st?e[st]:e.g0;e.st=st;im.userData.gF=st==='far';}
  if(!on)_mgCh.clear();MEGA.chM=on&&made>(ph?2:0);}
/* ruudut tarkistetaan joka 3. kuvassa (puhelin 2.); mallin vaihto ei tarvitse useammin */
/* v4.78 metsä puu kerrallaan (megaforest.js); ruutukohtainen vaihto jää varalle, kun varjojen optimointi on pois tai DEV:n kaikki optimointi pois */
function mgChunksOff(){mgChunks(false);}
let mgChN=0;function mgChunksT(){if(mfUse()){mfTick();return;}if(MFO.on)mfOff();if(MEGA.chM||++mgChN%(mgPh()?2:3)===0)mgChunks(true);}
function mgShadows(on){for(const t of SH_TYPES)for(const k of ['near','fire']){const im=SHP[k][t],b=mgBase(im.geometry);if(on){const g=mgGeo(t,'shd');if(g&&im.geometry!==g){if(!MG_BACK.has(g))MG_BACK.set(g,b);im.geometry=g;}}else im.geometry=im.userData.mgS0||NGEO[t];}}
/* ---- kaikki muut kohteet: kohtaus käydään läpi vähitellen, uudet kohteet noin 0,5 s välein ---- */
const mgSkipM=m=>!m||Array.isArray(m)||!m.isMeshStandardMaterial&&!m.isMeshLambertMaterial&&(!m.isMeshBasicMaterial||m.transparent);
function mgSkip(o){return !o.isMesh||o.isInstancedMesh||o===terrainMesh||o.userData.merged||o.userData.bmerged||o.userData.shp||o.userData.chunk||mgSkipM(o.material)||!o.geometry||MG_BACK.has(o.geometry)||o.material===FT_MAT||o.material.transparent&&o.geometry.type==='BufferGeometry';}
/* v4.79 taso odottaa vielä pintojaan (mgTexStart): mitään ei tarkenneta välitason malleilla. Muuten osa kohteista jäisi pysyvästi väärän tason malliin, kun Giga valitaan kesken pelin (KORJAUKSET 322) */
const mgWait=()=>MEGA.lvl<megaLvl();
function mgScan(){MEGA.sn++;const lv=MEGA.lvl,fl=gigaOn('gigaObj')&&typeof gflSee==='function';scene.traverse(o=>{if(!o.isMesh)return;if(fl)gflSee(o);if(lv&&!MATH_done(o.material))MEGA.q.push(o);else if(lv>1&&o.material.isMeshStandardMaterial&&!mgTagged(o))MEGA.q.push(o);else if(lv&&!mgSkip(o)&&MG_FWD.get(o.geometry)!==null)MEGA.q.push(o);});}
const MATH_done=m=>Array.isArray(m)||!m.isMeshStandardMaterial||MEGA.mats.has(m);
/* yksi osa tarkaksi: materiaali, muoto ja kuvio. true = muoto vaihtui. Myös hahmon vaihdon esikatselu (look.js) */
function mgOne(o){let r=false;mgMat(o.material);if(!mgSkip(o)){const g=(typeof goRefine==='function'?goRefine(o):null)||mgRefine(o.geometry);if(g){o.geometry=g;MEGA.refN++;r=true;}}if(MEGA.lvl>1&&o.material.isMeshStandardMaterial)mgTag(o);return r;}
/* v4.79 olento ja hahmo tarkentuvat KERRALLA (käyttäjä: "joillakin oli vain uusien mallien piirteitä"): muodot lasketaan ensin välimuistiin (vie useita ruutuja), ja vasta valmiina koko olento vaihtuu samassa ruudussa */
function mgUnit(o){let r=null;for(let p=o;p&&p!==scene;p=p.parent){const c=p.userData.mgC;if(c==='olennot'||c==='hahmot')r=p;}return r;}
function mgUnitOne(u,t0,ms){const L=[];u.traverse(o=>{if(o.isMesh&&o.material)L.push(o);});for(const o of L){if(mgSkip(o))continue;if(!(typeof goRefine==='function'&&goRefine(o)))mgRefine(o.geometry);if(performance.now()-t0>=ms)return false;}for(const o of L)mgOne(o);return true;}
function mgStep(ms){const t0=performance.now(),q=MEGA.q,ph=mgPh();let st=false,mt=0;while(q.length&&performance.now()-t0<ms){const o=q.pop();if(!o.parent)continue;const u=mgUnit(o);if(u){if(MEGA.uS.get(u)===MEGA.sn)continue;if(!mgUnitOne(u,t0,ms)){q.push(o);break;}MEGA.uS.set(u,MEGA.sn);continue;}
    if(ph&&!MATH_done(o.material)&&++mt>2){q.push(o);break;}if(mgOne(o))for(let p=o.parent;p;p=p.parent)if(p===statics){st=true;break;}}
  if(st)MEGA.stDirty=true;if(!q.length&&MEGA.stDirty){MEGA.stDirty=false;mergeN=-1;}}   /* staattiset yhdistetään uudelleen parannetuista */
function mgRestore(){scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry){const b=MG_BACK.get(o.geometry);if(b)o.geometry=b;}});mgChunks(false);mgShadows(false);mfOff();MEGA.q.length=0;mergeN=-1;if(typeof bmUnmergeAll==='function')bmUnmergeAll();}

/* ================= 2. TEKSTUURIT ================= */
/* v4.72 22 kerrosta (16–21: kerroskivi, graniitti, lohkokivi, malmi, karike, sora) 512 × 512: R,G = normaalin x,y · B = vaaleus (0,5 = ennallaan) · A = karheus. Lasketaan kerran taustasäikeissä (1–2 s), ei ladattavia tiedostoja. */
const MG_TS=512,MG_LN=22,MGT={tex:null,busy:false,done:0,ms:0};
const MGU={tMg:{value:null},tMgN:{value:null},uMgWet:{value:0},uMgTop:{value:new THREE.Color(0,0,0)},uMgHor:{value:new THREE.Color(0,0,0)},uMgGnd:{value:new THREE.Color(0,0,0)},uMgT:{value:0},uMgVI:{value:camera.matrixWorld},uMgDt:{value:new THREE.Vector4()},uMgBi:{value:new THREE.Vector3()},uMgWa:{value:new THREE.Vector3()},uMgRn:{value:0},uMgRl:{value:0},uMgFl:{value:0},tGv:{value:null},uGvB:{value:.4},uTexD:SURF.u.uTexD};
function mgNoiseP(seed){const T=new Float32Array(65536),r=mulberry32(seed);for(let i=0;i<65536;i++)T[i]=r();const at=(x,y,px,py)=>T[(((x%px+px)%px)*157+((y%py+py)%py)*7919)&65535];
  const n=(x,y,px,py)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,s=u*u*(3-2*u),t=v*v*(3-2*v);return lerp(lerp(at(a,b,px,py),at(a+1,b,px,py),s),lerp(at(a,b+1,px,py),at(a+1,b+1,px,py),s),t);};
  const f=(x,y,px,py,o)=>{let s=0,a=.5,w=0;for(let i=0;i<o;i++){s+=a*n(x,y,px,py);w+=a;a*=.5;x*=2;y*=2;px*=2;py*=2;}return s/w;};
  /* solut: [lähin, 2. lähin, solun arvo, dx, dy] */
  const W=[0,0,0,0,0],w=(x,y,p)=>{const a=Math.floor(x),b=Math.floor(y);let d1=9,d2=9;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const cx=a+i,cy=b+j,qx=cx+.15+.7*at(cx,cy,p,p),qy=cy+.15+.7*at(cx+31,cy+17,p,p),dx=x-qx,dy=y-qy,d=dx*dx+dy*dy;if(d<d1){d2=d1;d1=d;W[2]=at(cx+5,cy+9,p,p);W[3]=dx;W[4]=dy;}else if(d<d2)d2=d;}W[0]=Math.sqrt(d1);W[1]=Math.sqrt(d2);return W;};return {n,f,w};}
/* (u,v 0..1) → [korkeus 0..1, vaaleus, karheus]; k = normaalin voimakkuus */
const MG_LAYERS=[
  {k:5,f:(q,u,v)=>{const a=q.f(u*6,v*6,6,6,6),r=1-Math.abs(q.f(u*5+3,v*5,5,5,5)*2-1),b=q.f(u*4+9,v*4,4,4,3),c=q.w(u*3+a*1.6+b,v*3+b*1.6,3),e=1-(1-sstep(0,.045,c[1]-c[0]))*sstep(.42,.6,b),t=Math.abs(((a*2.2+v*3+b*2)%1)-.5)*2,h=a*.5+r*.27+t*.12+c[2]*.11;return [h*(.72+.28*e),(.3+h*.44)*(.74+.26*e)+(q.n(u*180,v*180,180,180)-.5)*.1,.95-h*.2];}},          // 0 kivi: lohkeamat ja halkeamat
  {k:7,f:(q,u,v)=>{const w=q.f(u*5,v*3,5,3,4)*.35,r=1-Math.abs(q.f(u*14+w*6,v*3.0,14,3,4)*2-1),p=q.f(u*22,v*8,22,8,3),h=Math.pow(clamp(r,0,1),1.6)*.7+p*.3;return [h,.2+h*.52,.98];}},                                                                                         // 1 kaarna: pystyuurteet
  {k:4,f:(q,u,v)=>{const c=q.w(u*16+q.n(u*8,v*8,8,8)*.5,v*16,16),d=clamp(1-c[0]*1.25,0,1),rib=1-sstep(0,.05,Math.abs(c[3]*.8+c[4]*.35));return [d*.8+c[2]*.2,.27+d*.26+c[2]*.16+rib*.05,.6+(1-d)*.3];}},                                                                         // 2 lehdet: limittäiset lehdet
  {k:2.7,f:(q,u,v)=>{const bl=(p,o)=>{const c=q.w(u*p+o,v*p,p),a=c[2]*18.85,cs=Math.cos(a),sn=Math.sin(a),x=c[3]*cs+c[4]*sn,y=c[4]*cs-c[3]*sn;return clamp(1-Math.abs(x)*4.2,0,1)*clamp(1.4-Math.abs(y)*1.5,0,1)*(.45+c[2]*.55);},h=Math.max(bl(46,0),bl(67,5)*.9,bl(96,11)*.8),c=q.f(u*5,v*5,5,5,5),m=q.f(u*17,v*17,17,17,3);return [h*.8+m*.3,.2+h*.2+c*.2+m*.16,.95];}},          // 3 ruoho: v4.74 lyhyitä korsia joka suuntaan (ei pitkiä juovia)
  {k:4,f:(q,u,v)=>{const a=q.f(u*7,v*7,7,7,6),c=q.w(u*20,v*20,20),p=c[2]>.72?clamp(1-c[0]*2.6,0,1):0;return [a*.6+Math.sqrt(p)*.4,.3+a*.36+p*.14+(q.n(u*200,v*200,200,200)-.5)*.1,.97-p*.25];}},                                                                              // 4 maa: hiekka ja pikkukivet
  {k:3.4,f:(q,u,v)=>{const w=q.f(u*2,v*4,2,4,3),g=q.f(u*3,v*44+w*3,3,44,4)*.7+q.f(u*7,v*130+w*5,7,130,2)*.3,r=Math.abs(Math.sin((v*9+w*1.1)*TAU*.5)),k=q.w(u*2,v*3,3),kn=clamp(1-k[0]*4.5,0,1)*(k[2]>.6?1:0);return [g*.7+r*.2-kn*.3,.3+g*.3+r*.1-kn*.2,.86-g*.16];}},                                            // 5 puu: syyt ja oksankohdat
  {k:2.4,f:(q,u,v)=>{const x=Math.sin(u*TAU*48),y=Math.sin(v*TAU*48),o=(Math.floor(u*96)+Math.floor(v*96))%2,t=o?Math.abs(x):Math.abs(y),w=q.f(u*5,v*5,5,5,4);return [t*.45+w*.55,.36+t*.12+w*.16,.97];}},                                                                    // 6 kangas ja nahka
  {k:3,f:(q,u,v)=>{const c=q.w(u*10,v*10,10),h=clamp(c[0]*1.1,0,1),s=q.f(u*4,v*60,4,60,3);return [h*.7+s*.12,.4+h*.12+s*.1,.34+s*.22];}},
  /* v4.69 (käyttäjä: "lisää joka asialle tekstuurit") */
  {k:4,f:(q,u,v)=>{const w=q.n(u*6,v*6,6,6),b=q.f(u*58+w*5,v*9,58,9,3),d=q.f(u*30+w*4+7,v*14,30,14,2),h=Math.pow(b,1.3)*.75+d*.3,t=q.f(u*4,v*4,4,4,3);return [h,.2+h*.45+t*.2,.98];}},          // 8 turkki ja hiukset: karvat
  {k:3,f:(q,u,v)=>{const c=q.w(u*104+q.n(u*9,v*9,9,9)*2.2,v*104,104),h=clamp((c[1]-c[0])*1.5,0,1)*.42+c[2]*.16,a=q.f(u*5,v*5,5,5,4),r=1-sstep(0,.05,Math.abs(q.f(u*4+2,v*4,4,4,3)-.5));return [h*.6+a*.3-r*.25,.34+h*.14+a*.22-r*.1,.82-h*.2];}},   // 9 nahka: rakeet ja poimut
  {k:1.6,f:(q,u,v)=>{const a=q.f(u*7,v*7,7,7,4),p=q.n(u*120,v*120,120,120);return [p*.4+a*.5,.44+a*.1+p*.05,.72+p*.12];}},          // 10 iho
  {k:3,f:(q,u,v)=>{const a=q.f(u*5,v*5,5,5,4),c=q.w(u*4+a*1.2,v*4+a,4),e=1-sstep(0,.07,c[1]-c[0]),s=q.f(u*40,v*6,40,6,2);return [a*.5+c[2]*.3-e*.35,.36+a*.22+e*.32+s*.06,.12+s*.2+e*.3];}},          // 11 jää: vaaleat halkeamat
  {k:4,f:(q,u,v)=>{const g=q.f(u*34+q.n(u*5,v*5,5,5)*3,v*5,34,5,3),c=q.w(u*22,v*22,22),p=c[2]>.6?clamp(1-c[0]*3.4,0,1):0,r=1-sstep(0,.035,Math.abs(q.f(u*9,v*3,9,3,3)-.5));return [g*.5-p*.4-r*.4,.42+g*.18-p*.24-r*.22,.8+p*.15];}},          // 12 luu ja sarvi: halkeamat ja huokoset
  {k:3.4,f:(q,u,v)=>{const x=u*32,fx=Math.abs(x-Math.floor(x)-.5),y=v*32+fx*1.1,fy=y-Math.floor(y),h=Math.sin(Math.PI*fy)*(1-Math.pow(fx*2,3)*.8);return [h*.8+q.n(u*160,v*160,160,160)*.2,.28+h*.3+q.f(u*5,v*5,5,5,3)*.14,.98];}},          // 13 neule ja villa
  {k:4,f:(q,u,v)=>{const y=v*18,r=Math.floor(y),x=u*18+(r%2?.5:0),fx=x-Math.floor(x)-.5,fy=y-r,d=Math.hypot(fx*1.05,fy*.62),g=sstep(.4,.54,d),t=q.n(Math.floor(x)+.5,r+.5,18,18);return [(1-fy)*.7*(1-g)+.1,.3+(1-fy)*.24*(1-g)+t*.14-g*.12,.45+fy*.25];}},          // 14 suomut ja sulat
  {k:5,f:(q,u,v)=>{const a=q.f(u*64+q.n(u*8,v*4,8,4)*3,v*5,64,5,2),b=q.f(u*26+3,v*3+u*0,26,3,2),h=1-Math.abs(a*2-1);return [h*.7+b*.35,.14+h*.36+b*.3,.94];}},          // 15 olki ja korret
  /* v4.72 (käyttäjä: "tee paljon tekstuureja, että vaihtelee kivissä ja malmeissa") */
  {k:5,f:(q,u,v)=>{const w=q.f(u*3,v*3,3,3,4),s=v*11+w*2.2,r=Math.floor(s),fr=s-r,l=q.n(r+.5,u*3+.5,11,3),g=1-sstep(0,.14,Math.min(fr,1-fr)),a=q.f(u*9,v*9,9,9,5);return [l*.5+a*.4-g*.35,.32+l*.2+a*.2-g*.18,.94];}},          // 16 kerroskivi
  {k:2.8,f:(q,u,v)=>{const a=q.f(u*8,v*8,8,8,5),c=q.w(u*44,v*44,44),b=c[2],m=clamp(1.25-c[0]*1.3,0,1),p=b>.78?.26:b<.24?-.24:0;return [a*.7+m*.14,.4+a*.2+p*m,.84-(b>.78?.4:0)*m];}},          // 17 graniitti: kiteet
  {k:6,f:(q,u,v)=>{const w=q.f(u*4,v*4,4,4,4),c=q.w(u*5+w*1.1,v*5+w*.9,5),e=1-sstep(0,.08,c[1]-c[0]),a=q.f(u*13,v*13,13,13,5),t=c[3]*(c[2]-.5)*1.1+c[4]*((c[2]*7)%1-.5)*1.1;return [.35+c[2]*.25+t+a*.32-e*.3,.3+c[2]*.16+a*.26-e*.2,.95];}},          // 18 lohkokivi: kulmikkaat lohkeamat
  {k:6,f:(q,u,v)=>{const c=q.w(u*13,v*13,13),d=q.w(u*31+3,v*31,31),t=c[3]*(c[2]-.5)*1.5+c[4]*((c[2]*7)%1-.5)*1.5,a=q.f(u*7,v*7,7,7,4),p=d[2]>.8?1:0;return [.4+t+a*.2,.28+c[2]*.22+a*.2+p*.16,.42-c[2]*.2-p*.12];}},          // 19 malmi: kiiltävät kidepinnat
  {k:4.5,f:(q,u,v)=>{const c=q.w(u*17+q.n(u*6,v*6,6,6)*1.5,v*17,17),d=clamp(1-c[0]*1.2,0,1),b=q.f(u*60+q.n(u*7,v*7,7,7)*6,v*16,60,16,2),a=q.f(u*5,v*5,5,5,4),l=c[2]>.55?d:0;return [l*.55+b*.35+a*.2,.2+l*(c[2]-.4)*.55+b*.2+a*.22,.95];}},          // 20 karike: kuivat lehdet ja korret
  {k:5,f:(q,u,v)=>{const c=q.w(u*13,v*13,13),d=q.w(u*37+5,v*37,37),p=Math.sqrt(clamp(1-c[0]*1.75,0,1))*(c[2]>.3?1:.2),z=Math.sqrt(clamp(1-d[0]*2,0,1))*.35,h=Math.max(p,z);return [h,.24+h*.24+(c[2]-.5)*.22*p+q.n(u*90,v*90,90,90)*.08,.93-p*.25];}}];          // 21 sora ja pikkukivet
/* yhden kerroksen tavut (512 × 512 × RGBA); sama funktio pääsäikeessä ja taustasäikeessä */
function mgLayerPx(L,Q,S){const n=S*S,H=new Float32Array(n),A=new Float32Array(n),D=new Uint8Array(n*4);let m=0;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const q=L.f(Q,x/S,y/S),i=y*S+x;H[i]=q[0];A[i]=q[1];D[i*4+3]=Math.max(0,Math.min(1,q[2]))*255;m+=q[1];}m=.5-m/n;
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const k=j*S+i,dx=H[j*S+(i+1)%S]-H[j*S+(i+S-1)%S],dy=H[((j+1)%S)*S+i]-H[((j+S-1)%S)*S+i],nx=-dx*L.k,ny=-dy*L.k,l=Math.hypot(nx,ny,1);D[k*4]=(nx/l*.5+.5)*255;D[k*4+1]=(ny/l*.5+.5)*255;D[k*4+2]=Math.max(0,Math.min(1,A[k]+m))*255;}return D;}
/* v4.69 kerrokset lasketaan taustasäikeissä (enintään 4): peli ei nyi, ja 16 kerrosta valmistuu 1–2 sekunnissa. Ei säikeitä (vanha selain, esto) → pääsäie, kerros kerrallaan. */
function mgTexStart(done){if(MGT.tex){done();return;}if(MGT.busy)return;MGT.busy=true;const S=MG_TS,D=new Uint8Array(S*S*4*MG_LN),t0=performance.now(),got=new Set();MGT.done=0;
  const put=(l,px)=>{if(got.has(l)||!MGT.busy)return;got.add(l);D.set(px,l*S*S*4);MGT.done=got.size;if(got.size<MG_LN)return;const X=new THREE.DataTexture2DArray(D,S,S,MG_LN);X.format=THREE.RGBAFormat;X.type=THREE.UnsignedByteType;X.wrapS=X.wrapT=THREE.RepeatWrapping;X.magFilter=THREE.LinearFilter;X.minFilter=THREE.LinearMipmapLinearFilter;X.generateMipmaps=true;X.anisotropy=Math.min(TEX_LOD[texLodN()].a,renderer.capabilities.getMaxAnisotropy());X.needsUpdate=true;MGT.tex=X;MGU.tMg.value=X;MGT.busy=false;MGT.ms=performance.now()-t0;done();};
  const main=()=>{let Q=null;MGT.how='pääsäie';const step=()=>{if(!MGT.busy)return;let l=0;while(got.has(l))l++;put(l,mgLayerPx(MG_LAYERS[l],Q||(Q=mgNoiseP(8841)),S));if(MGT.busy)setTimeout(step,30);};step();};
  try{const src=`'use strict';const TAU=Math.PI*2,lerp=${lerp},clamp=${clamp},sstep=${sstep};${mulberry32}\n${mgNoiseP}\n${mgLayerPx}\nconst L=[${MG_LAYERS.map(q=>`{k:${q.k},f:${q.f}}`).join(',')}],Q=mgNoiseP(8841);onmessage=e=>{const [l,S]=e.data,d=mgLayerPx(L[l],Q,S);postMessage([l,d],[d.buffer]);};`,
      url=URL.createObjectURL(new Blob([src],{type:'text/javascript'})),n=clamp((navigator.hardwareConcurrency||4)-1,1,4);let next=0,dead=false;MGT.how=n+' säiettä';
    const W=[...Array(n)].map(()=>new Worker(url)),end=()=>{for(const w of W)w.terminate();URL.revokeObjectURL(url);},fail=()=>{if(dead)return;dead=true;end();main();};
    for(const w of W){const go=()=>{if(next<MG_LN)w.postMessage([next++,S]);};w.onmessage=e=>{put(e.data[0],e.data[1]);if(got.size>=MG_LN)end();else go();};w.onerror=e=>{e.preventDefault();fail();};go();}
  }catch(e){main();}}
/* maaston sileät normaalit korkeuskentästä (muuttuu lapiolla → päivitys) */
let mgTnV=-1;function mgTerrN(){const v=terrainMesh.geometry.attributes.position.version;if(v===mgTnV&&MGU.tMgN.value)return;mgTnV=v;const n=HN,o=MGU.tMgN.value,D=o?o.image.data:new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const hx=HGT[j*n+Math.min(i+1,GN)]-HGT[j*n+Math.max(i-1,0)],hz=HGT[Math.min(j+1,GN)*n+i]-HGT[Math.max(j-1,0)*n+i],l=Math.hypot(hx,GS*2,hz),k=(j*n+i)*4;D[k]=(-hx/l*.5+.5)*255;D[k+1]=GS*2/l*255;D[k+2]=(-hz/l*.5+.5)*255;D[k+3]=255;}
  if(o){o.needsUpdate=true;return;}const t=new THREE.DataTexture(D,n,n,THREE.RGBAFormat,THREE.UnsignedByteType);t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;MGU.tMgN.value=t;}
/* pinnan laji: 'vc' = kärkivärit (kerros värin mukaan), 'terr' = maa, numero = kerros */
function mgKind(m){if(m.userData.mgB===1&&MEGA.lvl>=3)return 'bk';   /* v4.74 ulottuvuuksien muurit (gigabrick.js) */if(m===terrainMesh.material||m===FT_MAT)return 'terr';if(m.map){const t=m.map;if(t===TEX.stone||t===TEX.hewn)return 0;if(t===TEX.plank||t===TEX.board)return 5;if(t===TEX.thatch||t===TEX.thatchFringe)return 'th';if(t.isCanvasTexture&&m.vertexColors&&typeof _icoMat!=='undefined'&&Object.values(_icoMat).includes(m))return 'vcs';   /* v4.72 pudotettu kuvake-esine */return null;}
  if(m===GLASS_MAT||m.transparent&&!(m.emissive&&m.emissive.getHex()))return null;   /* lasi ja vesi ilman kuviota; hohtava läpikuultava = jää */if(m.transparent)return 11;if(m.vertexColors)return m.flatShading||m===vcMat||m===treeMat?'vc':'vcs';if(m.metalness>.25)return 7;const c=m.color,M=Math.max(c.r,c.g,c.b),L=Math.min(c.r,c.g,c.b);if(M-L<M*.16)return 0;if(c.g>Math.max(c.r,c.b)*1.05)return 2;return c.r>c.b*1.35?5:6;}
const MG_SC=[.55,.85,.9,.5,.42,.8,2.6,2.4,1.5,1.7,2,.7,1.5,2.4,2.6,.9,.5,.8,.5,1.5,.5,.5],MG_AM=[.95,1,.8,.9,.85,.8,.5,.4,.95,.7,.38,.7,.8,.7,.7,.9,.95,.95,.95,.9,.9,.9],MG_NM=[1.1,1.3,.7,.9,.9,.7,.45,.5,.9,.75,.4,.6,.85,.8,.75,1,1.05,.55,1.1,1,.8,.9];
/* v4.72 kiven laji vaihtelee: MG_RK (kärjen mgK) = varjostin valitsee neljästä kivikuviosta kohteen paikan mukaan ja muuttaa muotoa (mgVr, vain ulospäin – varjomalli jää aina sisään, törmäys ennallaan) */
const MG_RK=30,MG_ORE=20,MG_VEIN=.45,MG_STONES=[1,17,18,19];
/* v4.69 PAIKAT: jokainen kappale kuuluu yhteen paikkaan (lähin userData.mgC ylöspäin: makePlayer, spawnMob, makeHeld, makeShield, dropMesh, buildPieceMesh), ja pelaaja valitsee,
   missä kuviot näkyvät (SET.megaWhere, bitti per paikka; vain Mega-tekstuurien rivillä, ei esiasetuksissa). Kuvion laji kulkee kärkiattribuutissa mgK
   (0 = materiaalin oma, kerros + 1, −1 = ei kuviota), joten sama ruskea materiaali voi olla puuta varressa ja turkista karhussa. */
const MG_WHERE=[['maa','Maa'],['kasvit','Puut ja kasvit'],['rak','Rakennukset'],['esineet','Esineet ja työkalut'],['olennot','Olennot'],['hahmot','Pelaajat'],['paikat','Luolat ja rauniot']],MG_ALL=127;
const mgOn=c=>{const i=MG_WHERE.findIndex(w=>w[0]===c);return i<0||!!((SET.megaWhere==null?MG_ALL:+SET.megaWhere)>>i&1);};
const MG_FUR=new Set(['peura','karju','janis','kettu','poro','hirvi','ilves','ahma','emakko','porsas','karhu','hiidenkarhu','hiidenhirvi','kalmasusi','susi','routasusi']),MG_BONE=new Set(['kalmo','ylimys','kalmaherra']);
function mgCat(o){for(let p=o;p&&p!==scene;p=p.parent){const c=p.userData.mgC;if(c)return [c,p.userData.mgM];}if(o.userData.bmerged)return ['rak'];const m=o.material;if(o.isInstancedMesh||m===vcMat||m===treeMat||o.userData.chunk||o.userData.shp)return ['kasvit'];return ['paikat'];}
/* kerros + 1 paikan ja värin mukaan, 0 = materiaalin oma laji (mgKind) */
function mgLayer(o,cat,typ){const m=o.material;if(cat==='esineet'&&m&&m.map&&o.userData.ico)return typ==='metalli'?8:0;   /* v4.76 harkot metallia, ei kiveä */if(!m||!m.color||m.map||m.vertexColors||m.transparent)return 0;const c=m.color,M=Math.max(c.r,c.g,c.b),L=Math.min(c.r,c.g,c.b),s=M>0?(M-L)/M:0,warm=c.r>=c.g&&c.g>=c.b*.92,green=c.g>Math.max(c.r,c.b)*1.04,blue=c.b>c.r*1.06;
  if(cat==='hahmot'){const q=SK_HAT.get(m);if(q)return q;}   /* v4.76 neulepipo, huivi, rengaspaita (skins.js) */
  if(m.metalness>.25)return 8;
  if(cat==='hahmot'){const r=o.userData.mgR;if(r&&/[hbmlnu]/.test(r))return 9;if(warm&&s>.18&&s<.55&&M>.74&&!r)return 11;if(warm&&s>.3)return M<.5?10:7;return s<.3&&M>.55?14:7;}
  if(cat==='olennot'){if(typ==='metso')return 15;if(MG_FUR.has(typ))return M<.17?10:M>.76&&s>.2&&s<.36&&warm&&o.geometry.type==='CylinderGeometry'?13:9;if(typ==='jaajattari')return blue||M>.6?12:7;if(MG_BONE.has(typ))return M>.5&&s<.34?13:7;if(typ==='suonakki')return green?0:10;
    if(typ==='hiisi'||typ==='aarnihirvio')return green?3:M>.62&&s<.4?13:s<.16?1:2;return green?3:s<.2?1:warm&&s>.35?10:0;}
  if(cat==='esineet'){if(typ==='kala')return 15;if(typ==='nahka')return m.metalness>.25?8:10;if(typ==='turkki')return M>.2?9:10;if(green)return 3;if(s<.16)return M>.7?13:1;if(warm)return M<.36?10:M>.8&&s<.4?7:6;return blue?12:7;}
  if(cat==='paikat'){if(typ==='kivi')return 19;if(blue&&M>.5)return 12;if(!green&&s<.2){const e=o.matrixWorld.elements,h=Math.sin(Math.floor(e[12]/40)*12.99+Math.floor(e[14]/40)*78.23)*43758.55;return MG_STONES[Math.floor((h-Math.floor(h))*4)];}   /* v4.72 joka rauniolla oma kivilaji */if(!green&&!warm)return 1;return 0;}return 0;}
const MG_TAG=new WeakMap(),MG_SEEN=new WeakMap();
const mgTagged=o=>{const s=MG_SEEN.get(o);return !!s&&s.g===o.geometry&&s.m===o.material&&s.v===MEGA.wv;};
function mgTag(o){let g=o.geometry;if(!g||!g.attributes.position||mgTagged(o))return;const [c,t]=mgCat(o),k=mgOn(c)?mgLayer(o,c,t):-1,h=MG_TAG.get(g);
  if(h&&h.v===MEGA.wv&&h.k!==k){const b=mgBase(g),n=g.clone();n.userData=Object.assign({},g.userData);if(g.parameters)n.parameters=g.parameters;MG_BACK.set(n,b);o.geometry=g=n;}   /* sama geometria kahdessa paikassa → oma kopio, säteet alkuperäiseen */
  if(!h||h.k!==k||o.geometry!==g||!g.attributes.mgK&&(k||g.attributes.mgL||g.userData.mgV)){const n=g.attributes.position.count,B=g.attributes.mgL,A=g.attributes.mgK;if(k||B||A||g.userData.mgV){const a=new Float32Array(n);if(B&&k>=0){a.set(B.array);for(let i=0;i<n;i++)if(a[i]<0)a[i]=k;}else a.fill(k>=0&&g.userData.mgV?k+.25:k);g.setAttribute('mgK',new THREE.BufferAttribute(a,1));}}
  MG_TAG.set(g,{k,v:MEGA.wv});MG_SEEN.set(o,{g,m:o.material,v:MEGA.wv});}
/* poistuneen olennon omat materiaalit pois listoilta (muuten muisti kasvaisi pitkässä pelissä) */
function megaForget(L){for(const m of L||[])if(MEGA.mats.delete(m))MATH.delete(m);}
/* v4.72 (käyttäjä: "ei toistoa, realistisempia värejä – ei niin vihertäviä –, heijastuksia"): kuvio luetaan kahdesta kohdasta ja sekoitetaan kohinalla (mgS), värit taitetaan luonnollisiksi,
   ja jokainen pinta heijastaa taivasta karheutensa mukaan (uMgTop/uMgHor/uMgGnd). REILUUS: yöllä ja luolassa heijastus himmenee taivaan mukana – pimeä ei vaalene. */
const MG_GRASS=`vec3 mgGrass(vec3 c,vec2 p){float L=dot(c,vec3(.3,.59,.11)),a=tlN(p*.045+3.),b=tlN(p*.19+9.),d=tlN(p*.8),dry=smoothstep(.45,.75,a*.6+b*.4),so=smoothstep(.62,.78,b*.55+d*.45);
    vec3 g=mix(vec3(L),c,.6)*vec3(.98,.93,.86);g=mix(g,L*vec3(1.14,1.02,.66),dry*.42);return mix(g,L*vec3(.94,.79,.6),so*.4)*(.88+.24*d);}`;
/* v4.74 PINNAT SÄÄN JA ALUEEN MUKAAN (Giga): uMgDt = lumi, huurre, sammal, noki · uMgBi = koivunlehdet, neulaskarike, lätäköt ja norot (0/1) · uMgWa = veden korkeus, auringon voima, päällä.
   Paikka maailmassa (mWp) kameran matriisista; kaikki lasketaan kohinasta, ei uusia tekstuureja. REILUUS: ei vaalenna pimeää (lumi ja huurre ottavat valonsa valoista kuten muutkin pinnat). */
const MG_RIP=`vec2 mgRip(vec2 p,float t){vec2 r=vec2(0.);for(int i=0;i<2;i++){vec2 q=p*(float(i)*.7+1.4)+float(i)*3.7,c=floor(q),f=fract(q)-.5;float h=tlH(c+float(i)*9.1),a=fract(t*1.3+h),d=length(f-(vec2(tlH(c+3.3),tlH(c+7.7))-.5)*.5);r+=normalize(f+1e-3)*sin((d-a*.45)*44.)*(1.-smoothstep(0.,.09,abs(d-a*.45)))*(1.-a);}return r;}
  float mgCau(vec2 p,float t){float c=1.;vec2 i=p;for(int n=0;n<5;n++){float s=t*(1.-.35/float(n+1));i=p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));c+=1./length(vec2(p.x/(sin(i.x+s)/.005),p.y/(cos(i.y+s)/.005)));}c=1.17-pow(c/5.,1.4);return pow(abs(c),8.);}`;
function mgDetGLSL(terr){return `{vec3 mWp=(uMgVI*vec4(-vViewPosition,1.)).xyz;float dd=length(vViewPosition),dn=tlN(mWp.xz*1.9+mWp.y)*.6+tlN(mWp.xz*7.3+mWp.y*3.1)*.4,nr=1.-smoothstep(18.,40.,dd);
    ${terr?`if(uMgBi.x+uMgBi.y>.02&&dd<26.&&mTn.y>.8){for(int i=0;i<2;i++){vec2 q=mWp.xz*(i==0?5.2:8.3)+float(i)*4.4,c=floor(q),f=fract(q)-.5;float h=tlH(c),g=tlH(c+5.5)*6.283,am=(i==0?uMgBi.x:uMgBi.y)*smoothstep(.42,.62,tlN(mWp.xz*.35+float(i)*7.)*.6+dn*.4);if(h<am*.34){f-=(vec2(tlH(c+1.7),tlH(c+8.2))-.5)*.4;f=vec2(f.x*cos(g)-f.y*sin(g),f.x*sin(g)+f.y*cos(g));float w=i==0?.17*(1.-pow(abs(f.y)/.3,2.)):.022,l=step(abs(f.y),i==0?.3:.34)*(1.-smoothstep(w*.75,w,abs(f.x)))*(1.-smoothstep(14.,26.,dd));vec3 lc=i==0?mix(vec3(.36,.29,.1),vec3(.24,.14,.06),tlH(c+2.2)):vec3(.24,.14,.07);diffuseColor.rgb=mix(diffuseColor.rgb,lc*(.75+.5*step(0.,f.x)),l*.9);}}}
    {float pn=tlN(mWp.xz*.43+3.)*.62+tlN(mWp.xz*1.25)*.38;mPu=uMgBi.z*smoothstep(.2,.5,uMgWet)*smoothstep(mix(.76,.66,uMgWet),mix(.8,.7,uMgWet),pn+dn*.05)*(1.-.6*smoothstep(25.,70.,dd))*smoothstep(.965,.992,mTn.y)*(1.-uMgDt.x);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.42,.38,.34),mPu);mD*=1.-mPu*.95;if(mPu>.05&&dd<22.){if(uMgRn>.02){vec2 rp=mgRip(mWp.xz*1.6,uMgT);mD+=vec3(rp.x,0.,rp.y)*mPu*uMgRn*.32*(1.-dd/22.);}vec2 rw=vec2(tlN(mWp.xz*5.+uMgT*.6),tlN(mWp.zx*5.-uMgT*.5))-.5;mD+=vec3(rw.x,0.,rw.y)*mPu*.05;}}
    {float wb=uMgWa.z*(1.-smoothstep(.04,.5,mWp.y-uMgWa.x+(dn-.5)*.3))*step(uMgWa.x-.05,mWp.y);diffuseColor.rgb*=1.-.4*wb;diffuseColor.rgb*=1.-.2*uMgWet*uMgBi.z;mGl=max(mGl,wb*.72);}`:`if(uMgWet>.05&&uMgBi.z>.5&&abs(mUp)<.75&&dd<22.){float st=tlN(vec2((mWp.x+mWp.z)*17.,mWp.y*1.1+uMgT*1.7*step(.05,uMgRn))),s2=smoothstep(.66,.8,st)*uMgWet*(1.-dd/22.);mGl=max(mGl,s2*.8);diffuseColor.rgb*=1.-.22*s2;}`}
    if(uMgDt.x>.01){float sn=uMgDt.x*smoothstep(.3,.72,mUp+(dn-.5)*.55)*smoothstep(.1,.55,dn+uMgDt.x*.75-.2);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.85,.92)*(.88+.16*dn),sn*.92);mD*=1.-sn*.7;mPu*=1.-sn;}
    if(uMgDt.y>.01){float fr=uMgDt.y*clamp(smoothstep(.25,.95,mUp+(dn-.5)*.7)*.6+smoothstep(.52,.72,tlN(mWp.xz*2.7+mWp.y*2.3)*.55+tlN(mWp.zy*11.+mWp.x*9.)*.45)*.55,0.,1.);float cr=pow(tlN(mWp.xz*41.+mWp.y*37.),6.)*nr;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.72,.84)*(.8+.3*dn),fr*.62)+cr*fr*.3;mGl=max(mGl,fr*.38);}
    if(uMgDt.z>.01){float ms=uMgDt.z*smoothstep(.35,.7,tlN(mWp.xz*1.1+mWp.y*.9)*.6+dn*.4+mUp*.22-.06);float vn2=1.-smoothstep(.0,.035,abs(tlN(mWp.xz*1.7+mWp.y*1.9+20.)-.5));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.17,.06)*(.6+dn),ms*.8);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.1,.05),vn2*uMgDt.z*.6*nr);}
    if(uMgDt.w>.01){float as=uMgDt.w*smoothstep(.0,.8,mUp+(dn-.5)*1.1);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.5,.47,.47)+vec3(.02),as*.7);diffuseColor.rgb*=1.-.25*uMgDt.w*smoothstep(.55,.75,tlN(vec2((mWp.x+mWp.z)*2.3,mWp.y*.5)))*(1.-abs(mUp));}
    if(uMgRl>.01){float hy=mWp.y-uMgFl,wa=1.-smoothstep(.3,.7,abs(mUp)),se=smoothstep(.56,.8,tlN(vec2((mWp.x+mWp.z)*1.9,mWp.y*.22+3.))*.7+tlN(vec2((mWp.x+mWp.z)*7.7,mWp.y*.5))*.3)*wa*uMgRl;diffuseColor.rgb*=1.-.35*se;mGl=max(mGl,se*.9);diffuseColor.rgb*=1.-.42*uMgRl*wa*exp(-max(hy,0.)*2.2);diffuseColor.rgb*=1.-.25*uMgRl*wa*smoothstep(3.,5.5,hy);float fw=(1.-smoothstep(.2,.8,hy))*smoothstep(.75,.95,mUp)*smoothstep(.5,.64,tlN(mWp.xz*.7+5.)*.7+dn*.3)*uMgRl;diffuseColor.rgb*=1.-.4*fw;mD*=1.-.75*fw;mGl=max(mGl,fw*.85);}
    if(uMgWa.z>.5){float dp=uMgWa.x-mWp.y;if(dp>0.){float f=smoothstep(0.,.35,dp)*exp(-dp*.14)*uMgWa.y*clamp(mUp*.8+.35,0.,1.)*(1.-smoothstep(24.,46.,dd));if(f>.01){float cu=mgCau(mod(mWp.xz*1.15+mWp.y*.35,6.28318)-250.,uMgT*.55)*.6+mgCau(mod(mWp.zx*.7+1.7,6.28318)-250.,uMgT*.4+4.)*.5;diffuseColor.rgb*=1.+(min(cu,1.6)*2.6-.18)*f;}float al=smoothstep(.3,1.6,dp)*smoothstep(.45,.75,dn);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.82,.6),al*.45);}}}`;}
function mgInj(kind,giga){const bkK=kind==='bk',F=a=>'float['+a.length+']('+a.map(v=>v.toFixed(2)).join(',')+')',stat=kind==='vc'||kind===0||kind==='th'||kind===5;return sh=>{for(const k in MGU)sh.uniforms[k]=MGU[k];
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float mgK;varying float vMgK,mgVr;varying vec3 mgP,mgN,mgX,mgY,mgZ;varying float mgU;').replace('#include <begin_vertex>',`#include <begin_vertex>
  vMgK=mgK;mgVr=.5;{vec3 mS=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz)),mO=vec3(0.);mat3 mI=mat3(1.);
  #ifdef USE_INSTANCING
  vec3 iS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));mS*=iS;mI=mat3(instanceMatrix[0].xyz/iS.x,instanceMatrix[1].xyz/iS.y,instanceMatrix[2].xyz/iS.z);mO=fract(instanceMatrix[3].xyz*.137)*17.;
  mgVr=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453);
  if(mgK>${(MG_ORE-.5).toFixed(1)}){vec3 mD0=transformed-vec3(0.,.3,0.);float mQ=sin(mD0.x*2.3+mgVr*40.)*sin(mD0.y*2.9+mgVr*23.)*sin(mD0.z*2.6+mgVr*31.);transformed*=1.+vec3(fract(mgVr*7.13),fract(mgVr*3.71),fract(mgVr*11.9))*vec3(.16,.24,.16);transformed+=mD0*(mQ*.5+.5)*.2;}
  #endif
  mgP=position*mS+mO;mgN=normal;mat3 nM=normalMatrix*mI;mgX=nM[0];mgY=nM[1];mgZ=nM[2];mgU=normalize(mat3(modelMatrix)*(mI*normal)).y;
  if(mgK>0.&&fract(mgK)>.1&&fract(mgK)<.4){mgP=mgP.yxz;mgN=mgN.yxz;mgX=nM[1];mgY=nM[0];}   /* v4.76 pystysyy (userData.mgV): pylväät, tynnyrin laudat */}`);
  const gv=giga&&kind==='vc'&&typeof GV_CUT!=='undefined';if(gv)sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+GV_VTX).replace('#include <begin_vertex>','#include <begin_vertex>\n  vGv=gvU;');
  const vc=kind==='vc'||kind==='vcs',terr=kind==='terr',th=kind==='th',N=MG_LN;
  /* joka etäisyydellä: laji ja väri (ei rajaa, kun kuvio häipyy) */
  const base=terr?`float gG=smoothstep(.98,1.12,mC.g/max(max(mC.r,mC.b),.02)),mSl=1.-smoothstep(.62,.8,mTn.y),mL0=dot(mC,vec3(.3,.59,.11)),n3=tlN(mgP.xz*.8);
      diffuseColor.rgb=mix(mix(vec3(mL0),mC,.76)*vec3(1.02,1.,.97)*(.92+.16*n3),mgGrass(mC,mgP.xz),gG*(1.-mSl*.8));`
    :`float mL=${vc?'0.':th?'15.':(kind==='bk'?0:kind)+'.'},mM=max(mC.r,max(mC.g,mC.b)),mm=min(mC.r,min(mC.g,mC.b)),mL0=dot(mC,vec3(.3,.59,.11));${vc?`mL=mC.g>max(mC.r,mC.b)*1.04?2.:mM-mm<mM*.2?0.:${kind==='vcs'?'6.':'1.'};`:''}if(vMgK>.5)mL=floor(vMgK+.5)-1.;
      float mOr=mL>${(MG_RK-1.5).toFixed(1)}&&abs(fract(vMgK)-.45)<.04?smoothstep(.34,.56,1.-mC.b/max(mC.r,.001))*step(mC.g*1.12,mC.r):0.;   /* v4.78 malmijuoni kiven pinnassa */
      if(mL>${(MG_RK-1.5).toFixed(1)}){mL=mgVr<.28?0.:mgVr<.52?16.:mgVr<.76?17.:18.;diffuseColor.rgb*=mix(vec3(.84,.88,.95),vec3(1.16,1.06,.94),fract(mgVr*5.7));}
      mLeaf=mL==2.?1.:0.;diffuseColor.rgb=mLeaf>.5?mix(vec3(mL0),diffuseColor.rgb,.74)*vec3(.95,.95,.88):mix(vec3(mL0),diffuseColor.rgb,.88);
      #ifdef USE_INSTANCING
      diffuseColor.rgb*=mix(vec3(.86,.93,.95),vec3(1.1,1.04,.93),mgVr);
      #endif
      if(mL==8.){diffuseColor.rgb*=mix(1.2,.8,smoothstep(-.7,.6,mUp))*(.84+.32*tlN(mgP.xy*5.+mgP.z*3.));mSh=1.;}else if(mL==6.||mL==13.)mSh=.6;
      if(mL==7.&&mM-mm<mM*.25){mRu=smoothstep(.56,.76,tlN(mgP.xy*9.+mgP.z*7.)*.65+tlN(mgP.yz*31.+mgP.x*17.)*.35);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.19,.1)*(.4+mL0),mRu*.4);}
      if(mL==5.)diffuseColor.rgb=mix(vec3(mL0)*vec3(1.14,.98,.8),diffuseColor.rgb,.58)*(.86+.26*tlN(mgP.xz*1.3+mgP.y*1.1));   /* v4.74 harmaantunut puu, ei oranssi */
      if(mL==19.)mMe=.7;if(mOr>0.)mMe=mOr*.62;${giga?`if(mL==7.)mPr=1.;else if(mL==11.)mPr=2.;else if(mL==9.)mPr=3.;${stat||bkK?'':'else if(mL==5.)mPr=4.;'}else if(mL==12.||mL==14.)mPr=5.;   /* v4.76 materiaalin ominaisuus: metalli, kide, nahka, kiillotettu puu, luu ja suomut */`:''}`;
  const pick=terr?`vec3 q0=mgP;vec2 qa=q0.xz*.5,qb=q0.zx*.42;float tk=tlK(q0.xz),tf=tlF(length(vViewPosition)),kr=smoothstep(.42,.62,tlN(q0.xz*.13+5.)*.6+n3*.4),so=smoothstep(.5,.68,tlN(q0.xz*.21+15.)*.55+n3*.45);
      vec2 a1=tlR(qa),c1=qa*1.1,c2=tlR(c1),b1=tlR(qb);vec4 a=vec4(.5),b=vec4(.5);
      if(gG>.004){a=mgS2(qa,a1,3.,tk);if(kr>.005)a=mix(a,mgS2(c1,c2,20.,tk),kr*.75);}
      if(gG<.996){b=mgS2(qb,b1,4.,tk);if(so>.005)b=mix(b,mgS2(qb,b1,21.,tk),so);}
      a=mix(vec4(.5),a,vec4(tf,tf,tf,1.));b=mix(vec4(.5),b,vec4(tf,tf,tf,1.));vec4 big=texture(tMg,vec3(q0.xz*.043+.3,4.));mT=mix(b,a,gG);mD=vec3(mT.r-.5,0.,mT.g-.5)*1.7;
      if(mSl>.01){vec3 rd;vec4 r=mgTri(mgP*.4,pow(abs(mTn),vec3(3.)),18.,rd);mT=mix(mT,r,mSl);mD=mix(mD,rd*2.2,mSl);}mK=mix(.95,1.1,mSl);diffuseColor.rgb*=1.+(big.b-.5)*.4;`
    :`int mi=int(mL+.5);const float SC[${N}]=${F(MG_SC)};const float AM[${N}]=${F(MG_AM)};const float NM[${N}]=${F(MG_NM)};
      vec3 mw=pow(abs(normalize(mgN)),vec3(4.));mw/=mw.x+mw.y+mw.z;vec3 rd;mT=mgTri(mgP*SC[mi],mw,mL,rd);mD=rd*2.*NM[mi];mK=AM[mi];
      if(mLeaf<.5&&mL!=11.&&mL!=19.)diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.74,.64,.54),vec3(1.),smoothstep(.2,.48,mT.b)),mF);   /* lika ja varjo koloihin */`;
  const bk=kind==='bk';sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
  precision mediump sampler2DArray;uniform sampler2DArray tMg;uniform sampler2D tMgN;uniform float uMgWet,uMgT,uTexD;varying float vMgK,mgVr;uniform vec3 uMgTop,uMgHor,uMgGnd;varying vec3 mgP,mgN,mgX,mgY,mgZ;varying float mgU;${giga?'uniform mat4 uMgVI;uniform vec4 uMgDt;uniform vec3 uMgBi,uMgWa;uniform float uMgRn,uMgRl,uMgFl;':''}
  ${gv?GV_FRG:''}
  ${TILE_GLSL}${terr?'\n'+MG_GRASS:''}${giga?'\n'+MG_RIP:''}${bk?'\n'+GK_GLSL:''}
  /* v4.76 optimointi: kohta, jonka paino on nolla, jätetään lukematta (sama kuva). Koordinaatit lasketaan aina ennen haaraa, jotta näytönohjain osaa valita tarkkuustason. */
  float mFb=0.;
  vec4 mgS2(vec2 u,vec2 v,float l,float k){vec4 a=vec4(0.),b=vec4(0.);k=k<.004?0.:k>.996?1.:k;vec3 p=vec3(u,l),q=vec3(v,l);if(k<1.)a=texture(tMg,p,mFb);if(k>0.)b=texture(tMg,q,mFb);return mix(a,b,k);}
  vec4 mgS(vec2 u,float l){return mgS2(u,u*.83+vec2(.37+l*.13,.71),l,tlK(u*2.+l*3.1));}
  vec4 mgTri(vec3 p,vec3 w,float l,out vec3 d){vec4 a=vec4(.5),b=vec4(.5),c=vec4(.5);w=max(w-.012,vec3(0.));w/=w.x+w.y+w.z;vec2 o=vec2(.37+l*.13,.71),x1=p.zy,x2=x1*.83+o,y1=p.xz,y2=y1*.83+o,z1=p.xy,z2=z1*.83+o;if(w.x>0.)a=mgS2(x1,x2,l,tlK(x1*2.+l*3.1));if(w.y>0.)b=mgS2(y1,y2,l,tlK(y1*2.+l*3.1));if(w.z>0.)c=mgS2(z1,z2,l,tlK(z1*2.+l*3.1));d=w.x*vec3(0.,a.g-.5,a.r-.5)+w.y*vec3(b.r-.5,0.,b.g-.5)+w.z*vec3(c.r-.5,c.g-.5,0.);return a*w.x+b*w.y+c*w.z;}`)
   .replace('#include <alphamap_fragment>',`${gv?GV_BARK+GV_CUT:''}
  vec4 mT=vec4(.5);vec3 mD=vec3(0.),mTn=vec3(0.,1.,0.);float mK=1.,mLeaf=0.,mUp=mgU,mPu=0.,mGl=0.,mMs=0.,mW=0.,mSh=0.,mRu=0.,mMe=0.,mPr=0.;{vec3 mC=diffuseColor.rgb;${terr?`mTn=texture2D(tMgN,((mgP.xz+vec2(${HALF.toFixed(1)}))/${GS.toFixed(4)}+.5)/${HN.toFixed(1)}).rgb;mTn=normalize(vec3(mTn.r*2.-1.,mTn.g,mTn.b*2.-1.));mUp=mTn.y;`:''}/* v4.79 käyttäjä (Low + Giga: "outo ympyrä"): kuvio ei lopu renkaaseen – pitkä pehmeä liuku, jonka raja aaltoilee maastossa ja jossa kuvio sumenee ennen katoamistaan (mFb, mgS2) */
     float mFd=length(vViewPosition)*(1.+.16*sin(mgP.x*.21+sin(mgP.z*.13)*1.7)*sin(mgP.z*.19+1.3)),mFq=clamp((mFd/uTexD-.45)/1.35,0.,1.),mF=(1.-mFq*mFq*(3.-2.*mFq))*step(-.5,vMgK);mFb=mFq*3.2;mW=mF;if(vMgK>-.5){${base}${bk?gkPick(pick)+'if(false){':`if(mF>.004){${pick}
     diffuseColor.rgb*=1.+(mT.b*2.-1.)*mK*mF;mD*=mF;`}
     ${giga&&stat&&kind!==5?`#if defined(USE_INSTANCING)||${kind==='vc'?0:1}
       {float n=texture(tMg,vec3(mgP.xz*.11,4.)).b+texture(tMg,vec3(mgP.xy*.23,3.)).b-1.;mMs=smoothstep(.45,.95,mUp+n*1.1)*(1.-mLeaf)*(1.-mMe)*.6;vec4 g=texture(tMg,vec3(mgP.xz*1.7,3.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.23,.1)*(.45+g.b*1.1),mMs);mD=mix(mD,vec3(g.r-.5,0.,g.g-.5)*1.6,mMs)*mF;}
     #endif
     `:''}}}
     ${giga?'diffuseColor.rgb*=1.-.3*uMgWet*smoothstep(-.2,.6,mUp);'+mgDetGLSL(terr):''}
     ${giga&&vc?`if(mC.b>mC.r*2.6&&mC.b<.13&&mC.b>.05){float dw=length(vViewPosition);vec2 rw=vec2(tlN(mgP.xz*4.+uMgT*.35),tlN(mgP.zx*4.-uMgT*.3))-.5;mPu=1.;mMs=0.;mLeaf=0.;diffuseColor.rgb=mix(vec3(.05,.042,.026),vec3(.016,.024,.02),clamp(mC.b*14.-.75,0.,1.));mD=vec3(rw.x,0.,rw.y)*.05*(1.-smoothstep(8.,30.,dw));}   /* v4.76 suon silmäke: tumma vesi (väri goNature.lampare), taivas heijastuu */`:''}}
  #include <alphamap_fragment>`).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
     roughnessFactor=clamp(mix(roughnessFactor,mT.a,.7*mW)+mRu*.3,.12,1.);metalnessFactor=max(metalnessFactor*(1.-mRu*.5),mMe*mW);roughnessFactor=mix(roughnessFactor,.22+.3*mT.b,mMe*mW);${giga?'roughnessFactor=mix(roughnessFactor,mT.a*.42+.05,uMgWet*smoothstep(.1,.8,mUp)*.85);roughnessFactor=mix(roughnessFactor,.05,max(mPu,mGl));if(mPr>0.){float w=mix(.6,1.,mW);if(mPr<1.5){roughnessFactor=mix(roughnessFactor,mix(.16,.46,smoothstep(.2,.75,mT.b))+mRu*.4,w);metalnessFactor=max(metalnessFactor,.48*(1.-mRu)*w);}else if(mPr<2.5)roughnessFactor=mix(roughnessFactor,.07,w);else if(mPr<3.5)roughnessFactor=mix(roughnessFactor,mix(.8,.4,smoothstep(.35,.7,mT.b)),w);else if(mPr<4.5)roughnessFactor=mix(roughnessFactor,mix(.62,.3,smoothstep(.35,.65,mT.b)),w);else roughnessFactor=min(roughnessFactor,.36);}':''}`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     ${terr?''+(giga?'mTn=normalize(mix(mTn,vec3(0.,1.,0.),mPu*.92));':'')+'normal=normalize(mgX*mTn.x+mgY*mTn.y+mgZ*mTn.z);':''}normal=normalize(normal+mgX*mD.x+mgY*mD.y+mgZ*mD.z);`)
   .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`{vec3 gV=normalize(vViewPosition);float nv=clamp(dot(normal,gV),0.,1.),ro=roughnessFactor;vec3 gR=inverseTransformDirection(reflect(-gV,normal),viewMatrix),sk=mix(uMgHor,uMgTop,sqrt(clamp(gR.y,0.,1.)));sk=mix(sk,uMgGnd,1.-smoothstep(-.25-ro*.3,.15+ro*.3,gR.y));${giga?'if(mPr>.5&&mPr<2.5){float e1=tlN(gR.xz*2.6+gR.y*3.1)*.6+tlN(gR.zy*6.3+gR.x*4.)*.4;sk*=mix(1.,.45+1.15*smoothstep(.3,.7,e1),1.-ro);}':''}
     vec3 F0=mix(vec3(.04),diffuseColor.rgb,metalnessFactor),Fr=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);outgoingLight+=sk*Fr*(1.-ro*.5)*(1.-mLeaf*.6)*(.45+.55*clamp(mUp*.5+.6,0.,1.))*max(mPu,clamp(mT.b*1.7,.35,1.));${giga?'outgoingLight+=sk*mPu*(.16+.26*pow(1.-nv,3.));':''}
     outgoingLight+=diffuseColor.rgb*uMgHor*pow(1.-nv,3.)*.3*mSh;${giga?`
     if(mPr>.5&&mPr<1.5)outgoingLight+=sk*diffuseColor.rgb*(1.-ro)*.7*(1.-mRu);   /* metalli heijastaa omalla värillään */
     else if(mPr>1.5&&mPr<2.5){vec3 iv=normalize(vec3(dot(gV,mgX),dot(gV,mgY),dot(gV,mgZ)));float q1=texture(tMg,vec3((mgP.xy+mgP.z)*1.1-iv.xy*.13,11.)).b,q2=texture(tMg,vec3((mgP.zy-mgP.x)*1.7-iv.zy*.3,18.)).b;outgoingLight+=(sk*.35+diffuseColor.rgb*uMgHor*.5)*pow(max(q1,q2),2.)*(1.-nv*.45)*mW+sk*pow(1.-nv,3.)*.35;}   /* kide: säröt syvällä pinnan alla */
     else if(mPr>3.5&&mPr<4.5)outgoingLight+=sk*.05*(1.-ro);`:''}
    #if NUM_DIR_LIGHTS>0
     if(mLeaf>.5){vec3 gL=directionalLights[0].direction;float g=pow(clamp(dot(-gV,gL),0.,1.),3.)*.4+clamp(dot(-normal,gL),0.,1.)*.2;outgoingLight+=diffuseColor.rgb*directionalLights[0].color*g*vec3(1.05,1.1,.5)*RECIPROCAL_PI*2.;}
    #endif
    }
  gl_FragColor = vec4( outgoingLight, diffuseColor.a );`);};}
const MG_INJ=new Map(),MG_NOP=()=>{};
function mgMat(m){if(Array.isArray(m)||!m||!m.isMeshStandardMaterial||MEGA.mats.has(m))return;MEGA.mats.add(m);if(MEGA.lvl<2){if(m.flatShading&&m!==terrainMesh.material&&m!==FT_MAT){const q=MATH.get(m);if(q&&/^sf/.test(q.tag))matHook(m,'sfs',SURF_INJ,false);else matHook(m,'mgs',MG_NOP,false);}return;}   /* porras 1: vain pehmeä varjostus */
  const k=mgKind(m);if(k===null||m.isMeshPhysicalMaterial||k==='terr'&&!mgOn('maa'))return;const giga=MEGA.lvl>=3,id=k+'|'+(giga?1:0);let f=MG_INJ.get(id);if(!f)MG_INJ.set(id,f=mgInj(k,giga));
  matHook(m,'mg'+id,f,k==='terr'?true:false);}
function mgMatsOff(){for(const m of MEGA.mats){const q=MATH.get(m);if(q&&/^mg|^sfs/.test(q.tag))matUnhook(m);}MEGA.mats.clear();}
/* pienten kuvioiden (64 px) terävät neliöt pehmeiksi, kun kuvio tulee Mega-tekstuurista */
function mgOldTex(soft){for(const k in TEX){const t=TEX[k],w=soft?THREE.LinearFilter:THREE.NearestFilter;if(t&&t.isTexture&&t.magFilter!==w){t.magFilter=w;t.needsUpdate=true;}}}

/* ================= 3. GIGA: koko kuvan käsittely ================= */
/* kohtaus HDR-puskuriin (syvyys mukana) → AO ½-koossa → hehku 5 portaassa → yhdistely ja sävytys → reunojen pehmennys (FXAA) → ruutu.
   REILUUS: pimeä ei vaalene (käyrä vain tummentaa varjoja, hehku tulee vain kirkkaista valoista), sumu ja piirtomatka ennallaan. */
const GIGA={on:false,rt:null,w:0,h:0,cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1),sc:new THREE.Scene(),quad:null,M:null,err:0};
const GQ_V='varying vec2 vU,vU0;void main(){vU=vU0=uv;gl_Position=vec4(position.xy,0.,1.);}';
function gigaMats(){if(GIGA.M)return GIGA.M;const mk=(f,u)=>new THREE.ShaderMaterial({vertexShader:GQ_V,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,fog:false,toneMapped:false}),T=()=>({value:null}),V=(x=0,y=0)=>({value:new THREE.Vector2(x,y)});
  const Z='uniform sampler2D tD;uniform float uN,uF;float zAt(vec2 u){float d=texture2D(tD,u).r;return uN*uF/(uF-d*(uF-uN));}';
  GIGA.M={copy:mk('varying vec2 vU;uniform sampler2D tC;void main(){gl_FragColor=vec4(min(texture2D(tC,vU).rgb,1.),1.);}',{tC:T()}),
   ao:mk(`varying vec2 vU;${Z}uniform vec2 uPx,uP;vec3 pos(vec2 u){vec2 q=2./uPx;u=(floor(u*q+.01)+.5)/q;/* näyte syvyyskuvan pisteen keskeltä: ½-koon pisteet osuvat kahden pisteen rajalle → raidat maahan */float z=zAt(u);return vec3((u*2.-1.)*uP*z,-z);}
    void main(){vec3 p=pos(vU);if(-p.z>90.){gl_FragColor=vec4(1.);return;}vec3 a=pos(vU+vec2(uPx.x,0.))-p,b=p-pos(vU-vec2(uPx.x,0.)),c=pos(vU+vec2(0.,uPx.y))-p,d=p-pos(vU-vec2(0.,uPx.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
     float r=.55,s=clamp(r/(-p.z*uP.y)*.5,.002,.16),o=0.,ph=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;
     for(int i=0;i<14;i++){float t=(float(i)+.5)/14.,g=float(i)*2.39996+ph;vec2 k=vec2(cos(g),sin(g))*sqrt(t)*s;k.x*=uP.y/uP.x;vec3 v=pos(vU+k)-p;float l=length(v);o+=max(0.,dot(v/max(l,1e-4),n)-.12)*smoothstep(r*1.8,r*.3,l);}
     o=clamp(1.-o/14.*2.1,0.,1.);gl_FragColor=vec4(vec3(mix(o,1.,smoothstep(45.,90.,-p.z))),1.);}`,{tD:T(),uN:{value:.1},uF:{value:100},uPx:V(),uP:V()}),
   blur:mk(`varying vec2 vU;uniform sampler2D tC;${Z}uniform vec2 uD;void main(){float z=zAt(vU),w=1.,s=texture2D(tC,vU).r;for(int i=-3;i<=3;i++){if(i==0)continue;vec2 u=vU+uD*float(i);float k=exp(-float(i*i)*.16)*max(0.,1.-abs(zAt(u)-z)/(z*.04+.05));s+=texture2D(tC,u).r*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}`,{tC:T(),tD:T(),uN:{value:.1},uF:{value:100},uD:V()}),
   down:mk('varying vec2 vU;uniform sampler2D tC;uniform vec2 uPx;uniform float uTh;vec3 g(vec2 o){return texture2D(tC,vU+o*uPx).rgb;}void main(){vec3 c=g(vec2(0.))*4.+g(vec2(-1.))+g(vec2(1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.));c/=8.;if(uTh>0.){c=min(c,vec3(6.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(uTh,uTh+.5,l);}gl_FragColor=vec4(c,1.);}',{tC:T(),uPx:V(),uTh:{value:0}}),
   up:mk('varying vec2 vU;uniform sampler2D tC,tA;uniform vec2 uPx;uniform float uK;vec3 g(float x,float y){return texture2D(tC,vU+vec2(x,y)*uPx).rgb;}void main(){vec3 c=(g(-2.,0.)+g(2.,0.)+g(0.,2.)+g(0.,-2.)+2.*(g(-1.,1.)+g(1.,1.)+g(1.,-1.)+g(-1.,-1.)))/12.;gl_FragColor=vec4(texture2D(tA,vU).rgb+c*uK,1.);}',{tC:T(),tA:T(),uPx:V(),uK:{value:.85}}),
   /* v4.72 valonsäteet: kirkas taivas auringon ympärillä venytetään auringosta poispäin, puut ja kukkulat katkaisevat säteet */
   ray:mk(`varying vec2 vU;uniform sampler2D tC;${Z}uniform vec2 uSu;uniform float uAs;void main(){vec2 d=(uSu-vU)*.92/36.;float s=0.,w=1.,W=0.;vec2 u=vU+d*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     for(int i=0;i<36;i++){vec2 q=u-uSu;q.x*=uAs;float in1=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.),k=in1*step(uF*.93,zAt(u))*(1.-smoothstep(.04,.44,length(q)));s+=k*min(dot(texture2D(tC,u).rgb,vec3(.33)),1.3)*w;W+=w;w*=.975;u+=d;}gl_FragColor=vec4(vec3(s/W),1.);}`,{tC:T(),tD:T(),uN:{value:.1},uF:{value:100},uSu:V(),uAs:{value:1.6}}),
   comp:mk(`varying vec2 vU0;uniform sampler2D tC,tO,tB,tR;uniform float uRK,uUw,uGt,uVg;uniform vec3 uGr,uFp;uniform vec4 uFg;uniform mat4 uVI;uniform vec4 uSw[3];uniform float uSwN,uSn,uDk,uPw;${Z}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
    uniform vec2 uP;uniform vec3 uS,uSC;uniform float uSK,uB,uDay;
    void main(){vec2 vU=vU0;if(uUw>.5){vec2 e=min(vU0,1.-vU0);vU+=vec2(sin(vU0.y*23.+uGt*1.7)+sin(vU0.y*51.-uGt*2.3)*.4,cos(vU0.x*19.+uGt*1.3)*.7)*.0021*smoothstep(0.,.05,min(e.x,e.y));}if(uSwN>.5)for(int i=0;i<3;i++){if(float(i)>=uSwN)break;vec2 o=vU0-uSw[i].xy;o.x*=uP.x/uP.y;float r=length(o),q=(r-uSw[i].z)/(.02+uSw[i].z*.15);vU-=o/max(r,1e-4)*vec2(uP.y/uP.x,1.)*exp(-q*q)*uSw[i].w*.016;}/* v4.75 paineaalto */vec3 c=texture2D(tC,vU).rgb;float z=zAt(vU);if(uUw>.5){float a=1.-exp(-min(z,60.)*.07);c*=mix(vec3(1.),vec3(.62,.96,1.02),a);}float l=dot(c,vec3(.3,.59,.11));c*=mix(1.,texture2D(tO,vU).r,.85*(1.-smoothstep(.85,1.25,l)));
     vec3 v=normalize(vec3((vU*2.-1.)*uP,-1.));float s=max(dot(v,uS),0.),hz=(1.-exp(-min(z,400.)*.006))*uSK;c+=uSC*hz*(pow(s,6.)*.1+pow(s,40.)*.16);if(uRK>0.)c+=uSC*texture2D(tR,vU).r*uRK*smoothstep(1.5,14.,z);
     /* v4.74 maata pitkin liikkuva usva: tiheys ohenee ylöspäin (uFp = pohjan korkeus, paksuus, matka), 7 näytettä säteen varrella; tulen hehku värjää usvan */
     if(uFg.w>.001){vec3 rd=(uVI*vec4((vU*2.-1.)*uP,-1.,0.)).xyz,ro=uVI[3].xyz;float zz=min(z,uFp.z),sm=0.,di=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(int i=0;i<7;i++){float t=(float(i)+.25+di*.5)/7.,wt=2.*t;t*=t;vec3 p=ro+rd*zz*t;float hh=max(0.,p.y-uFp.x)/uFp.y;if(hh>4.)continue;vec2 q=p.xz*(7.3/uFp.z)+vec2(uGt*.035,-uGt*.025)+p.y*.25;sm+=wt*exp(-hh)*(.12+1.5*smoothstep(.25,.85,n2(q)*.62+n2(q*2.7-uGt*.03)*.38));}
      float a=min(.62,1.-exp(-sm*zz/7.*uFg.w));c=mix(c,uFg.rgb+texture2D(tB,vU).rgb*.5,a);}
     if(uDk>0.&&z<uF*.998)c*=mix(vec3(1.),vec3(.4,.44,.5),uDk*smoothstep(12.,105.,z));   /* v4.76 myrskyssä kaukaiset vuoret ja metsät tummuvat taivaan mukana (ennen vaaleat sumun väristä) */
     if(uSn>0.)c*=1.+uSn*vec3(.13,.12,.1)*(1.-smoothstep(.35,.8,dot(c,vec3(.3,.59,.11))));   /* v4.76 aurinkoinen päivä: valotus kirkkaampi ja lämpimämpi */
     c+=texture2D(tB,vU).rgb*uB;float L=dot(c,vec3(.3,.59,.11));c=mix(vec3(L),c,1.03);vec3 d=c;c=clamp(c,0.,8.);{vec3 c1=mix(c,.8+(1.-exp(-(c-.8)*2.2))*.24,step(.8,c)),c2=mix(c,.7+(1.-exp(-(c-.7)*1.35))*.29,step(.7,c));c=mix(c1,c2,uDay);}c=min(c,1.);   /* v4.76 päivällä pehmeämpi olka: hiekka ja lumi eivät pala puhki */
     if(uPw<.8){float g0=dot(c,vec3(.3,.59,.11));vec3 t=c*uGr;c=t*min(1.,g0/max(dot(t,vec3(.3,.59,.11)),1e-4));c=pow(max(c,vec3(0.)),vec3(.74));}else c=pow(max(c*uGr,vec3(0.)),vec3(uPw));   /* v4.76 ulkona liukuva uPw: ennen sama nosto syttyi päivän alkaessa yhdellä hypyllä */   /* ulottuvuudet: silmä tottuu pimeään – sama näkyvyys kuin tavallisessa pelissä */
     L=dot(c,vec3(.3,.59,.11));c=mix(c,c*c*(3.-2.*c),.32*smoothstep(.12,.5,L));c*=mix(vec3(.94,.985,1.06),vec3(1.045,1.005,.94),smoothstep(.12,.75,L)*uDay+(1.-uDay)*.35);vec2 q=vU-.5;c*=1.-dot(q,q)*(.42+uVg*.55);
     c+=(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`,{tC:T(),tO:T(),tB:T(),tR:T(),uRK:{value:0},uUw:{value:0},uSw:{value:[0,0,0].map(()=>new THREE.Vector4(0,0,0,0))},uSwN:{value:0},uSn:{value:0},uDk:{value:0},uPw:{value:1},uGt:{value:0},uVg:{value:0},uFg:{value:new THREE.Vector4(0,0,0,0)},uFp:{value:new THREE.Vector3(0,1,30)},uVI:{value:camera.matrixWorld},uGr:{value:new THREE.Vector3(1,1,1)},tD:T(),uN:{value:.1},uF:{value:100},uP:V(),uS:{value:new THREE.Vector3(0,1,0)},uSC:{value:new THREE.Color(1,.9,.7)},uSK:{value:0},uB:{value:.3},uDay:{value:1}}),
   fxaa:mk(`varying vec2 vU;uniform sampler2D tC;uniform vec2 uPx;uniform float uShp;float l(vec3 c){return dot(c,vec3(.3,.59,.11));}vec3 g(vec2 o){return texture2D(tC,vU+o*uPx).rgb;}
    void main(){vec3 m=g(vec2(0.));float a=l(g(vec2(-1.,1.))),b=l(g(vec2(1.,1.))),c=l(g(vec2(-1.,-1.))),d=l(g(vec2(1.,-1.))),e=l(m),mn=min(e,min(min(a,b),min(c,d))),mx=max(e,max(max(a,b),max(c,d)));
     if(mx-mn<max(.03,mx*.09)){vec3 s=(g(vec2(1.,0.))+g(vec2(-1.,0.))+g(vec2(0.,1.))+g(vec2(0.,-1.)))*.25;gl_FragColor=vec4(clamp(m+(m-s)*uShp,0.,1.),1.);return;}
     vec2 k=vec2(-((a+b)-(c+d)),(b+d)-(a+c));float r=1./(min(abs(k.x),abs(k.y))+max((a+b+c+d)*.03125,.0078));k=clamp(k*r,-8.,8.);vec3 A=.5*(g(k*(1./3.-.5))+g(k*(2./3.-.5))),B=A*.5+.25*(g(k*-.5)+g(k*.5));float lb=l(B);gl_FragColor=vec4(lb<mn||lb>mx?A:B,1.);}`,{tC:T(),uPx:V(),uShp:{value:.22}})};
  const g=new THREE.PlaneGeometry(2,2);GIGA.quad=new THREE.Mesh(g,GIGA.M.copy);GIGA.quad.frustumCulled=false;GIGA.sc.add(GIGA.quad);return GIGA.M;}
function gigaFree(){const R=GIGA.rt;if(!R)return;for(const t of [R.s,R.o,R.o2,R.r,R.r2,R.l,...R.b,...R.c])t.dispose();R.d.dispose();GIGA.rt=null;}
function gigaRT(w,h,dv=2){if(GIGA.rt&&GIGA.w===w&&GIGA.h===h&&GIGA.rt.dv===dv)return GIGA.rt;gigaFree();GIGA.w=w;GIGA.h=h;const hf=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float'),ty=hf?THREE.HalfFloatType:THREE.UnsignedByteType,o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:false,stencilBuffer:false},mk=(a,b,t)=>new THREE.WebGLRenderTarget(Math.max(1,a|0),Math.max(1,b|0),Object.assign({},o,{type:t}));
  const d=new THREE.DepthTexture(w,h,THREE.UnsignedInt248Type);d.format=THREE.DepthStencilFormat;d.minFilter=d.magFilter=THREE.NearestFilter;const s=new THREE.WebGLRenderTarget(w,h,Object.assign({},o,{type:ty,depthBuffer:true,stencilBuffer:true}));s.depthTexture=d;
  const b=[],c=[];for(let i=1;i<=5;i++){b.push(mk(w>>i,h>>i,ty));if(i<5)c.push(mk(w>>i,h>>i,ty));}return GIGA.rt={dv,s,d,o:mk(w/dv,h/dv,THREE.UnsignedByteType),o2:mk(w/dv,h/dv,THREE.UnsignedByteType),r:mk(w/dv,h/dv,ty),r2:mk(w/dv,h/dv,ty),l:mk(w,h,THREE.UnsignedByteType),b,c};}
const _gcc=new THREE.Color(),_gz=new THREE.Vector2(),_gs=new THREE.Vector3();
function gigaPass(m,t){GIGA.quad.material=m;renderer.setRenderTarget(t);renderer.render(GIGA.sc,GIGA.cam);}
/* true = kuva on piirretty (ja auringon peittoluku tehty) */
function gigaRender(){if(!GIGA.on)return false;const M=gigaMats();renderer.getDrawingBufferSize(_gz);if(mgPh()){const mw=mgV('W');if(_gz.x>mw)_gz.multiplyScalar(mw/_gz.x);}else _gz.multiplyScalar(mgV('K'));const dv=mgV('D');const w=_gz.x|0,h=_gz.y|0;if(w<8||h<8)return false;const R=gigaRT(w,h,dv),ac=renderer.autoClear;
  try{renderer.setRenderTarget(R.s);renderer.clear();renderer.render(scene,camera);if(typeof mgReflRender==='function')mgReflRender(w,h);const n=camera.near,f=camera.far,py=Math.tan(camera.fov*Math.PI/360)/(camera.zoom||1),px=py*camera.aspect,day=clamp(sun.intensity,0,1);
    if(sunDisc.visible&&!P.inDun){M.copy.uniforms.tC.value=R.s.texture;gigaPass(M.copy,null);try{raysPeek();}catch(e){}}   /* auringon peitto luetaan käsittelemättömästä kuvasta kuten ennen */
    for(const k of ['ao','blur','ray','comp']){const u=M[k].uniforms;u.tD.value=R.d;u.uN.value=n;u.uF.value=f;if(u.uP)u.uP.value.set(px,py);}
    M.ao.uniforms.uPx.value.set(dv/w,dv/h);gigaPass(M.ao,R.o);M.blur.uniforms.tC.value=R.o.texture;M.blur.uniforms.uD.value.set(dv/w,0);gigaPass(M.blur,R.o2);M.blur.uniforms.tC.value=R.o2.texture;M.blur.uniforms.uD.value.set(0,dv/h);gigaPass(M.blur,R.o);
    let src=R.s;for(let i=0;i<5;i++){const u=M.down.uniforms;u.tC.value=src.texture;u.uPx.value.set(1/src.width,1/src.height);u.uTh.value=i?0:.86;gigaPass(M.down,R.b[i]);src=R.b[i];}
    for(let i=3;i>=0;i--){const u=M.up.uniforms;u.tC.value=src.texture;u.tA.value=R.b[i].texture;u.uPx.value.set(1/src.width,1/src.height);gigaPass(M.up,R.c[i]);src=R.c[i];}
    const u=M.comp.uniforms;u.tC.value=R.s.texture;u.tO.value=R.o.texture;u.tB.value=src.texture;u.uB.value=.2;u.uDay.value=P.inDun?0:day;_gs.copy(sun.position).sub(sun.target.position).normalize().transformDirection(camera.matrixWorldInverse);u.uS.value.copy(_gs);u.uSC.value.copy(sun.color);u.uSK.value=P.inDun||!sunDisc.visible?0:day*.9;u.tR.value=R.r.texture;u.uRK.value=typeof gigaRays==='function'?gigaRays(M,R,w,h,day):0;gigaPass(M.comp,R.l);
    M.fxaa.uniforms.tC.value=R.l.texture;M.fxaa.uniforms.uPx.value.set(1/w,1/h);M.fxaa.uniforms.uShp.value=mgV('U');{const t=typeof fxTarget==='function'?fxTarget(w,h):null;gigaPass(M.fxaa,t);if(t)try{fxPost(R.d,null);}catch(e){fxFail(e);gigaPass(M.fxaa,null);}}return true;}
  catch(e){console.error(e);if(++GIGA.err>2)megaFail('Giga-grafiikka ei toimi tällä koneella.');return false;}finally{renderer.setRenderTarget(null);renderer.autoClear=ac;}}

/* ================= OHJAUS ================= */
function megaFail(t){MEGA.fail=true;for(const k of MEGA_KEYS)SET[k]=false;saveSet();MEGA.fail=false;megaApply();if(typeof surfApply==='function')surfApply();if(typeof msg==='function')msg(t+' Asetus laitettiin pois.');}
/* applyGfx kutsuu. Tason vaihto palauttaa ensin kaiken alkuperäiseksi vain, jos taso laskee tai materiaalien laji vaihtuu. */
function megaApply(){const l=megaLvl(),o=MEGA.lvl;if(l===o){return;}if(l<3){if(typeof skAllOff==='function')skAllOff();if(typeof gfOff==='function')gfOff();}if(o===3||l===3&&o)mgRestore();   /* v4.74 Gigan omat kohdemallit vaihtuvat tason mukana */
  if(o)mgMatsOff();if(l<1)mgRestore();MEGA.lvl=l;MEGA.scanT=0;GIGA.on=false;
  if(l>=1){mgShadows(true);if(o<1)MEGA.t0=performance.now();}
  if(l<2){mgOldTex(false);if(typeof mfxOn==='function')mfxOn(false);}else{MEGA.lvl=1;mgTexStart(()=>{if(megaLvl()<2)return;mgMatsOff();MEGA.lvl=megaLvl();mgTerrN();mgOldTex(true);if(typeof mfxOn==='function')mfxOn(true);if(typeof surfApply==='function')surfApply();MEGA.scanT=0;GIGA.on=MEGA.lvl>=3;if(MEGA.lvl>=3){mfOff();mgChunks(false);mgShadows(false);mgShadows(true);}});}
  if(l<3){gigaFree();if(typeof mgReflFree==='function')mgReflFree();}if(typeof pause3dDirty!=='undefined')pause3dDirty=true;}
/* kaatumisvahti: jos peli ei ehdi piirtää MG_TRY_T s Mega-tason käynnistyksen jälkeen (näytönohjain kaatuu), seuraava käynnistys laittaa sen pois – ei kaatumissilmukkaa */
const MG_TRY='hmo_megatry',MG_TRY_T=6;
function megaTryMark(on){try{if(on)localStorage.setItem(MG_TRY,'1');else localStorage.removeItem(MG_TRY);}catch(e){}}
(function(){let t=null;try{t=localStorage.getItem(MG_TRY);}catch(e){}if(t){if(SET.mega){for(const k of MEGA_KEYS)SET[k]=false;saveSet();MEGA.note=1;}megaTryMark(false);}})();
addEventListener('pagehide',()=>megaTryMark(false));   /* tavallinen sulkeminen ei ole kaatuminen */
function megaTick(dt){if(MEGA.note&&state==='play'){MEGA.note=0;msg('Mega-grafiikka laitettiin pois: peli ei käynnistynyt sillä kunnolla.');}
  if(typeof skTick==='function')skTick();if(typeof goTick==='function')goTick();if(!MEGA.lvl)return;if(state==='play'&&MEGA.okT>=0){if(!MEGA.okT)megaTryMark(true);MEGA.okT+=dt;if(MEGA.okT>MG_TRY_T){MEGA.okT=-1;megaTryMark(false);}}
  MEGA.scanT-=dt;if(MEGA.scanT<=0&&!MEGA.q.length&&!mgWait()){MEGA.scanT=.5;mgScan();if(mgPh())MEGA.q.sort((a,b)=>mgCamD(b)-mgCamD(a));}if(MEGA.q.length)mgStep(mgPh()?clamp((performance.now()-MEGA.ft)*.1,4,14):performance.now()-MEGA.t0<4000?10:3);MEGA.ft=performance.now();mgChunksT();
  if(MEGA.lvl>=2){mgTerrN();MGU.uMgT.value=playTime;MGU.uGvB.value=mgV('Y');MGU.uMgWet.value=lerp(MGU.uMgWet.value,P.inDun||typeof wRain==='undefined'?0:clamp(wRain,0,1),kExp(.25,dt));{const d=P.inDun,T=MGU.uMgTop.value,H=MGU.uMgHor.value;if(d){H.copy(scene.fog.color).multiplyScalar(.35);T.copy(H).multiplyScalar(.6);}else{T.copy(SKY_U.uTop.value).multiplyScalar(.85);H.copy(SKY_U.uHor.value).multiplyScalar(.8);}MGU.uMgGnd.value.copy(H).multiplyScalar(.3);}
  if(typeof mfxTickM==='function')mfxTickM(dt);}if(typeof gfTick==='function')gfTick(dt);}
/* v4.79 TAUSTATYÖ, KUN 3D:TÄ EI PIIRRETÄ (valikko, asetukset, tauko, latausruutu): valittu taso alkaa valmistua heti asetuksen vaihdosta eikä vasta pelissä. main.js frame ja ldMega kutsuvat */
function megaBg(ms,dt){if(!megaLvl())return;const t0=performance.now(),L=k=>performance.now()-t0<ms*k;if(typeof skTick==='function')skTick(ms*.45);if(!MEGA.lvl)return;MEGA.scanT-=dt||.05;if(MEGA.scanT<=0&&!MEGA.q.length&&!mgWait()){MEGA.scanT=.5;mgScan();}
  if(MEGA.q.length){mgStep(Math.max(1,ms*.8-(performance.now()-t0)));if(!MEGA.q.length&&typeof pause3dDirty!=='undefined')pause3dDirty=true;}if(mfUse()){if(MFO.lv!==MEGA.lvl){MFO.lv=MEGA.lvl;MFO.pre=null;}do mfPre();while(MFO.pre.length&&L(.9));}if(started&&typeof goTick==='function'){do goTick();while(GO.gen&&L(1));}}
/* valmistelun tila 0–1 (1 = valmis): pinnat, olentomallit, puumallit ja kohteet */
function megaDone(){const l=megaLvl();if(!l)return 1;const k=[];if(l>=2)k.push([MGT.tex?1:MGT.done/MG_LN,3]);k.push([MEGA.lvl<l?0:1,1],[1-clamp(MEGA.q.length/600,0,1),2]);if(MEGA.lvl>=3&&SKM.on&&gigaOn('gigaMobs'))k.push([1-skLeft()/SK_ORD.length,4]);else if(l>=3&&SET.gigaMobs!==false)k.push([0,4]);if(mfUse())k.push([MFO.pre?1-clamp(MFO.pre.length/40,0,1):0,2]);let a=0,b=0;for(const [v,w] of k){a+=v*w;b+=w;}return a/b;}
/* kytkimet (settings.js): alempi rivi näkyy vasta, kun ylempi on päällä; ylemmän poisto laittaa alemmatkin pois */
function megaSet(k,on){const i=MEGA_KEYS.indexOf(k);if(i<0)return;if(on&&i&&!SET[MEGA_KEYS[i-1]])return;SET[k]=!!on;if(!on)for(let j=i+1;j<3;j++)SET[MEGA_KEYS[j]]=false;MEGA.okT=0;megaTryMark(false);saveSet();applyGfx();}
/* v4.69 paikkavalinta Mega-tekstuurien rivillä: 'kaikki' tai yksi paikka päälle/pois */
function megaWhereSet(c){const i=MG_WHERE.findIndex(w=>w[0]===c),o=SET.megaWhere==null?MG_ALL:+SET.megaWhere;SET.megaWhere=c==='kaikki'?(o===MG_ALL?0:MG_ALL):i<0?o:o^1<<i;saveSet();MEGA.wv++;MEGA.scanT=0;
  if((o^SET.megaWhere)&1&&MEGA.lvl>1)for(const m of [terrainMesh.material,FT_MAT]){if(/^mg/.test((MATH.get(m)||{}).tag||''))matUnhook(m);MEGA.mats.delete(m);}if(typeof pause3dDirty!=='undefined')pause3dDirty=true;}
const megaKeep=fn=>{const K=MEGA_KEYS.concat(MEGA_X),v=K.map(k=>SET[k]);fn();K.forEach((k,i)=>{SET[k]=v[i];});};   /* profiili ja muut joukkomuutokset eivät koske Mega-kytkimiin */
/* v4.73 käyttäjä: veden peilikuva omana lisäasetuksena Giga-rivin alla (maisema piirretään toiseen kertaan → raskas; oletus pois) */
function gigaReflSet(on){SET.gigaRefl=!!on;if(!on&&typeof mgReflFree==='function')mgReflFree();saveSet();if(typeof pause3dDirty!=='undefined')pause3dDirty=true;}
/* v4.74 käyttäjä: isoimmille muutoksille omat asetukset Giga-rivin alle. Oletus päällä (näkyvät vain, kun Giga on päällä); peilikuva on raskain, oletus pois. */
const GIGA_SUB=[['gigaObj','Uudet luonnon ja esineiden mallit','puut, kivet, kasvit, rakennelmat, arkut, tynnyrit, nuotiot ja elävät liekit'],['gigaWater','Uusi vesi','valon kuviot pohjassa, valokeilat, kuplat ja hiukkaset veden alla, elävä pinta'],['gigaRefl','Peilikuva vedessä','puut, kivet ja rakennukset näkyvät veden pinnassa. Raskas: maisema piirretään veden lähellä kahteen kertaan'],['gigaWx','Uusi sää ja taivas','pilvet, kirkkaat ja pilviset päivät, sade, lumi, myrsky ja usva, lätäköt ja huurre'],['gigaMobs','Uudet olennot','kaikille eläimille, hirviöille ja pomoille uudet mallit: lihakset, turkki, luut ja lohkareet'],['gigaFx','Uudet taisteluefektit','iskut, osumat, nuolet, tuli ja pomotaistelut: kipinät, halkeamat, paineaallot, lieskat ja taika'],['gigaRealm','Uudet ulottuvuudet','Routaluolalle, Kalmankammiolle, Aarnihaudalle ja Hautakummulle oma tunnelma']];
/* v4.76 rivit ryhmissä: [otsikko, montako riviä] */
const GIGA_GRP=[['Luonto ja sää',4],['Olennot ja taistelu',2],['Ulottuvuudet',1]];
const gigaOn=k=>MEGA.lvl>=3&&(k==='gigaRefl'?SET[k]===true:SET[k]!==false);
function gigaSubSet(k,on){if(k==='gigaRefl')return gigaReflSet(on);if(!GIGA_SUB.some(r=>r[0]===k))return;SET[k]=!!on;saveSet();if(typeof gigaSubApply==='function')gigaSubApply(k);if(typeof pause3dDirty!=='undefined')pause3dDirty=true;}
/* valikko: js/megamenu.js */
