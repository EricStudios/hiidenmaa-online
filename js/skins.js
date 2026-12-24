'use strict';
/* Hiidenmaa Online – skins.js (v4.65): pelaajahahmon ulkoasut (käyttäjä: 5 uutta nykyisen lisäksi, sama tyyli, koko ja yksityiskohtien määrä).
   Nivelet (lantio, polvet, olkapäät, kyynärpäät, kädet, pää) ovat kaikilla samat (models.js makePlayer), joten animaatiot, haarniskat, selkäesineet, käsiesineet,
   ruumis ja istuminen toimivat samoin joka hahmolla. Vain osien muodot ja värit vaihtuvat. Osat yhdistetään nivelen ja materiaalin mukaan
   (SKIN_GEO, välimuisti): hahmo piirtyy noin 20 kutsulla ennen yli 90:n sijaan – ulkoasu sama.
   Osan rooli: '' = aina, 'c' = vaate (väri vaihtuu haarniskan mukaan, f.cloth), 'x' = vain ilman haarniskaa (hihnat, liivit, helmat), 'h' = hiukset (f.hairTop, kypärän alla piiloon),
   'l' = pitkä parta, palmikko ja selkätukka (vain ilman haarniskaa – ei työnny rintapanssarin tai kauluksen läpi), 'a' = tunniste vain haarniskan kanssa (skAcc),
   'm' = pitkä parta ja letit haarniskan päällä (skOver), 'n' = parran kärki hiidenpanssarin kypärän alta (skTuft), 'b' = parta (piiloon umpikypärän alla), 'u' = hiukset hupun alla, 'w' = turkiskaulus ja saapaskääre: piiloon metallihaarniskan alta (kaulus ja säärilevyt olivat samassa pinnassa).
   Uusi ulkoasu → rivi SKINS-listan LOPPUUN (järjestysnumero tallentuu ja kulkee verkossa). */
const SK_HIP=.8,SKIN_GEO=new Map();
/* päähineen materiaalit: Mega-tekstuuri neuletta tai kangasta, ei hiuksia (mega.js mgLayer) */
const SK_HAT=new Map(),skHat=(m,k)=>{SK_HAT.set(m,k);return m;};
const skF=(c,o)=>smat(c,Object.assign({flatShading:true},o||{}));
/* piirtoapu: nivelen nimi ensin; palauttaa meshin (kierto jälkikäteen) */
function skCtx(i){const J={},L=[],put=(j,me,role)=>{(J[j]||(J[j]=new THREE.Group())).add(me);me.userData.j=j;me.userData.r=role||'';L.push(me);return me;},_g=new THREE.Group();
  return {L,J,
    S:(j,x,y,z,r,m,sx=1,sy=1,sz=1,seg=8,role)=>put(j,rnd(_g,x,y,z,r,m,sx,sy,sz,i&&seg===8&&r<.056?6:seg),role),   /* pienet pallot kevyempinä: hahmo ei raskaampi kuin Erämies */
    C:(j,rt,rb,h,m,x,y,z,sx=1,sz=1,seg=8,role)=>put(j,tube(_g,rt,rb,h,m,x,y,z,sx,sz,seg),role),
    B:(j,w,h,d,m,x,y,z,rx=0,ry=0,rz=0,role)=>{const me=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);me.position.set(x,y,z);me.rotation.set(rx,ry,rz);return put(j,me,role);},
    T:(j,r,t,m,x,y,z,rx=0,ry=0,rz=0,arc=TAU,role)=>{const me=new THREE.Mesh(new THREE.TorusGeometry(r,t,6,14,arc),m);me.position.set(x,y,z);me.rotation.set(rx,ry,rz);return put(j,me,role);}};}
/* v4.67 käyttäjä: luonnollisempi keho, "kädet irralliset → näyttää samalta keholta". Vartalo, hartiat ja olkapäät ovat YKSI pinta: rivit [korkeus lantiosta, puolileveys, puolisyvyys, muoto e]
   (e pieni = laatikkomaisempi). Olkavarsi alkaa hartian sisältä olkanivelen kohdalta, joten sauma pysyy piilossa missä tahansa asennossa. Haarniskat käyttävät samoja rivejä (skShell), joten ne istuvat. */
/* online 2.0 käyttäjä: "rinta menee sisäänpäin, edestä näyttää selältä" → etupuoli omana muotonaan (selkä ennallaan): rivin loput arvot = [rinnan syvyys, huipun x, keskiuurre].
   Vaihtoehto 1 "pehmeä" muodosta, vähän ja isoja tahkoja samalla kulmikkaalla tyylillä kuin kasvot ("pidä yksinkertainen teema"): 8 riviä, samat pystylinjat. Miehellä V-selkä, naisilla isompi rinta. */
function skRows(o){const tt=o.tt||.218,tb=o.tb||.205,w=o.waist||tb*.93,fem=!!o.waist,k=tt/.218,s=fem?.96:1;
  return [[0,tb*1.18,tb*.64,.85,tb*.62],[.28,w*1.18,w*(fem?.57:.55),.85,w*(fem?.65:.64)],...(fem?[[.41,.206,.114,.85,.137],[.505,.252,.131,.72,.192],[.605,.37,.138,.5,.165]]:[[.42,.278*k,.132*k,.8,.142],[.52,.335*k,.152*k,.7,.157],[.605,.39,.157,.5,.151]]),
    [.68,(fem?.42:.405)*s,fem?.114:.128,.42,.123],[.742,.24*s,.092,.7,.09],[.782,.085,.07,1,.07]].map(r=>{const q=sstep(.28,.5,r[0])*(1-sstep(.66,.78,r[0])),x=r[1]*.44;return [...r,lerp(x,fem?.103:.13,q),(fem?.009:.004)*q];});}
const SK_ROWS=skRows({tt:.224});
/* haarniskan ja olkahihnan rivit naisella: miehen leveys ja selkä, oma rinnan muoto → haarniska ei litistä rintaa */
let SK_ROWS_F=null;const skRowsOf=fem=>fem?SK_ROWS_F||(SK_ROWS_F=(()=>{const F=skRows({tt:.21,tb:.21,waist:.16});return SK_ROWS.map(r=>{const q=skRowAt(F,r[0]);return [...r.slice(0,4),Math.max(r[4],q[4]),q[5],q[6]];});})()):SK_ROWS;
/* rivi korkeudella y (lineaarinen väli) */
function skRowAt(R,y){let i=1;while(i<R.length-1&&R[i][0]<y)i++;const A=R[i-1],B=R[i],k=clamp((y-A[0])/(B[0]-A[0]),0,1);return A.map((a,n)=>n?lerp(a,B[n],k):y);}
/* etupuolen pisteet keskeltä kylkeen: 4 pystylinjaa samoissa suhteissa joka rivillä */
function skFrontPts(r){const [,a,,,z,x2,g]=r,f=t=>[lerp(x2,a,t),z*Math.sqrt(Math.max(0,1-Math.pow(t,2.1)))];return [[x2*.42,z-g],[x2,z],f(.62)].concat([f(.96)]);}
/* selkä: lapaluut ulkona, selkäranka ja ristiselkä sisempänä (online 2.0 käyttäjä: "selkä sivusta uppoava, kulmikkaampi", miehellä V-muoto leveyksistä) */
function skBackPts(r){const [y,a,b]=r,g=.01*sstep(.2,.4,y)*(1-sstep(.62,.72,y)),f=t=>[a*t,b*Math.sqrt(Math.max(0,1-Math.pow(t,2.6)))];return [[a*.16,b-g],f(.56),f(.96)];}
function skBackZ(R,x,y){const p=skBackPts(skRowAt(R,y));x=Math.abs(x);if(x<=p[0][0])return p[0][1];for(let n=1;n<3;n++)if(x<=p[n][0])return lerp(p[n-1][1],p[n][1],(x-p[n-1][0])/(p[n][0]-p[n-1][0]));return skEdgeZ(p[2],skRowAt(R,y)[1],x);}
const skEdgeZ=(p,a,x)=>x>=a?0:p[1]*(a-x)/Math.max(1e-6,a-p[0]);   /* viimeisestä pystylinjasta kylkeen */
/* etupinnan syvyys kohdassa x, korkeudella y lantiosta */
function skFrontZ(R,x,y){const p=skFrontPts(skRowAt(R,y));x=Math.abs(x);if(x<=p[0][0])return p[0][1];for(let n=1;n<4;n++)if(x<=p[n][0])return lerp(p[n-1][1],p[n][1],(x-p[n-1][0])/(p[n][0]-p[n-1][0]));return skEdgeZ(p[3],skRowAt(R,y)[1],x);}
function skShellGeo(R){const K=14,H=R.length,P=[],I=[];
  for(const r of R){const h=[...skFrontPts(r),...skBackPts(r).reverse().map(([x,z])=>[x,-z])];for(const [x,z] of h)P.push(x,r[0],z);for(const [x,z] of h.slice().reverse())P.push(-x,r[0],z);}
  for(let j=0;j<H-1;j++)for(let i=0;i<K;i++){const n=(i+1)%K,A=j*K+i,B=j*K+n,C=A+K,D=B+K;if(i<K/2)I.push(A,B,D,A,D,C);else I.push(A,B,C,B,D,C);}   /* lävistäjät peilikuvina → molemmat puolet samanlaiset */
  const g=new THREE.BufferGeometry();g.setIndex(I);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.computeVertexNormals();return g;}
/* kehon muotoinen kuori: off = paksuus, y0–y1 = väli, max = leveysraja (rintalevy ei mene olkapäille), fl = alareunan levitys, R = kehon rivit */
function skShell(off,y0,y1,max=9,fl=0,front=0,R=SK_ROWS){const L=[skRowAt(R,y0),...R.filter(r=>r[0]>y0+.012&&r[0]<y1-.012),skRowAt(R,y1)];
  return skShellGeo(L.map(([y,a,b,e,z,x,g])=>{const f=off+(y1>y0?fl*(y1-y)/(y1-y0):0);return [y+off*clamp((y-.62)/.1,0,1),Math.min(a,max)+f,b+f,a>max?Math.min(.75,e+.2):e,z+f+front,Math.min(x,max*.6),g];}));}
/* online 2.0 käyttäjä: "nauhat ja koristeet oikeassa päällekkäisyysjärjestyksessä, realistisesti, eivät jää kesken". Nauha kulkee kehon pintaa suoraa x(y) pitkin:
   L = [x0,y0,x1,y1] (y lantiosta). side 0 = lenkki: edestä ylös, olan yli, selkää alas ja kyljen ympäri kiinni; 1 = vain edessä, −1 = vain takana. open = ei kiinni alhaalta (pää jää vyön tai reunan alle).
   lift = korko pinnasta (tai funktio y:stä), th = paksuus. Reunat ulottuvat pintaan asti, joten nauha ei leiju. skip(x,y,sivu) jättää palan pois (kilven alla).
   Järjestys pinnasta ulos: käänteet ja reunat .003 → korsetti .011 → ristihihnat .004–.015 → soljet → olkahihna (state.js backStrap) → parta ja letit. */
function skBand(R,L,w,lift,th,side=0,open=0,skip=null){const [x0,y0,x1,y1]=L,X=y=>x0+(x1-x0)*(y-y0)/(y1-y0),A=y=>skRowAt(R,y)[1],lf=typeof lift==='function'?lift:()=>lift;let lo=y0,hi=y1;
  if(side===0){const mid=(y0+y1)/2;for(hi=mid;hi<.778&&Math.abs(X(hi))<A(hi);)hi+=.002;if(!open)for(lo=mid;lo>.02&&Math.abs(X(lo))<A(lo);)lo-=.002;}
  const Z=(x,y,s)=>s*(s>0?skFrontZ:skBackZ)(R,x,y),Q=[],n=Math.max(3,Math.round((hi-lo)/.085)),add=(k,s)=>{const y=lerp(lo,hi,k),x=X(y);Q.push([x,y,Z(x,y,s),s]);};
  const ks=[];for(let i=0;i<=n;i++)ks.push(i/n);if(side===0){ks.splice(n,0,1-.02/(hi-lo));if(!open)ks.splice(1,0,Math.min(.9/n,.035/(hi-lo)));}
  if(side>=0)for(const k of ks)add(k,1);if(side===0)for(const k of ks.slice().reverse().slice(1))add(k,-1);if(side<0)for(const k of ks)add(k,-1);
  const m=Q.length,loop=side===0&&!open,V=q=>new THREE.Vector3(q[0],q[1],q[2]),P=[],out=new THREE.Vector3(),T=new THREE.Vector3(),N=new THREE.Vector3(),W=new THREE.Vector3(),C=[];
  for(let i=0;i<m;i++){const q=Q[i],a=V(Q[loop?(i-1+m-1)%(m-1):Math.max(0,i-1)]),b=V(Q[loop?(i+1)%(m-1):Math.min(m-1,i+1)]);T.subVectors(b,a).normalize();const e=.012,s=q[3],zx=(Z(q[0]+e,q[1],s)-Z(q[0]-e,q[1],s))/(2*e),zy=(Z(q[0],Math.min(.78,q[1]+e),s)-Z(q[0],q[1]-e,s))/(2*e);
    N.set(-zx*s,-zy*s,1).multiplyScalar(1);N.z=s;if(Math.abs(q[2])<.012)N.set(Math.sign(q[0])*(q[1]>.6?.45:1),q[1]>.6?1:0,0);N.addScaledVector(T,-N.dot(T)).normalize();W.crossVectors(T,N).normalize();const l=lf(q[1],s),c=V(q),o=l+th;
    C.push([c.clone().addScaledVector(W,w/2).addScaledVector(N,-.006),c.clone().addScaledVector(W,w/2).addScaledVector(N,o),c.clone().addScaledVector(W,-w/2).addScaledVector(N,o),c.clone().addScaledVector(W,-w/2).addScaledVector(N,-.006)]);}
  const tri=(...v)=>{for(const p of v)P.push(p.x,p.y,p.z);},quad=(a,b,c,d)=>{tri(a,c,b);tri(a,d,c);};for(let i=0;i<m-1;i++){const p=C[i],q=C[i+1];if(skip&&skip((Q[i][0]+Q[i+1][0])/2,(Q[i][1]+Q[i+1][1])/2,Q[i+1][3]))continue;for(let k=0;k<3;k++)quad(p[k],p[k+1],q[k+1],q[k]);}
  for(const [c,f] of loop?[]:[[C[0],1],[C[m-1],0]])f?quad(c[3],c[2],c[1],c[0]):quad(c[0],c[1],c[2],c[3]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.computeVertexNormals();return g;}
/* ulkoasun nauha: rooli 'x' (piilossa haarniskan kanssa) */
const skB=(X,m,L,w,lift,th,side,open)=>{const me=X.B('rig',.01,.01,.01,m,0,SK_HIP,0,0,0,0,'x');me.geometry=skBand(X.R,L,w,lift,th,side,open);return me;};
/* korko, joka nousee risteyskohdan yli */
const skOverAt=(y0,a,b,r=.1)=>y=>a+(b-a)*(1-sstep(r*.45,r,Math.abs(y-y0)));
/* rinnan päällä olevat osat (hihnat, napit, käänteet, soljet) asettuvat etupinnalle: korko pinnasta = annettu z − .13 (vähintään 4 mm). Pitkä osa taipuu pinnan mukana */
function skFollow(m,R){const g=m.geometry,P=g.parameters||{},long=g.type==='BoxGeometry'&&P.height>.12,z0=m.position.z,sg=z0<0?-1:1,lift=sg*Math.max(.004,Math.abs(z0)-.13),Z=(x,y)=>sg*(sg>0?skFrontZ:skBackZ)(R,x,y);if(long)m.rotation.x=0;
  const G=long?new THREE.BoxGeometry(P.width,P.height,P.depth,1,Math.ceil(P.height/.08),1):g;if(!long){m.position.z=Z(m.position.x,m.position.y-SK_HIP)+lift;return;}
  m.updateMatrix();const v=new THREE.Vector3(),iM=m.matrix.clone().invert(),A=G.attributes.position;for(let i=0;i<A.count;i++){v.fromBufferAttribute(A,i).applyMatrix4(m.matrix);v.z+=Z(v.x,v.y-SK_HIP)+lift-z0;v.applyMatrix4(iM);A.setXYZ(i,v.x,v.y,v.z);}G.computeVertexNormals();m.geometry=G;}
/* villa- tai turkisreunus: kuhmurainen rengas (n nypykkää), arc = avoin rengas hupun reunaan */
const SK_WOOL=0xc6b795;
function skWoolGeo(r,t,n=9,arc=TAU){const g=new THREE.TorusGeometry(r,t,4,n*3,arc),v=g.attributes.position,c=n*3+1;g.userData.goA=['villa','v',r,t,n,arc];for(let i=0;i<v.count;i++){const a=(i%c)/(n*3)*arc,k=i%c%3?1.08:.7,x=Math.cos(a)*r,y=Math.sin(a)*r;v.setXYZ(i,x+(v.getX(i)-x)*k,y+(v.getY(i)-y)*k,v.getZ(i)*k);}g.computeVertexNormals();return g;}
/* olkavarren säde korkeudella y (nivelestä alas) ja keskiviivan sivusiirto */
const skArmR=y=>.071-.062*clamp(-y-.04,0,.3),skArmX=(y,sd)=>sd*-.016*(1+y/.35);
/* yhteinen runko: nivelet ja pituus ennallaan. o: värit + tt/tb = vartalon ylä- ja alasäde, waist = vyötärö, sleeve 0 paljas kyynärvarsi / 1 pitkä hiha, wool = kauluksen ja saapasreunan villan väri, cuff = villa hihansuussa */
function skBody(X,o){const {S,C,T}=X,h=SK_HIP,skin=skF(o.skin),leather=skF(o.leather),cloth=skF(o.cloth),pant=skF(o.pant),boot=skF(o.boot),wool=skF(o.wool||SK_WOOL),fem=!!o.waist;
  const W=(j,r,t,x,y,z,n,sx,sz,role)=>{const m=T(j,r,t,wool,x,y,z,Math.PI/2,0,0,TAU,role);m.geometry=skWoolGeo(r,t,n);m.scale.set(sx||1,sz||1,1);return m;};
  const G=(m,...a)=>{m.geometry.userData.goA=a;return m;};   /* v4.76 Gigan tarkka malli (gigaarmor.js, gigacloth.js): vain merkintä */
  /* jalat: reisi kapenee polveen, pohje levein ylhäällä, nilkka kapea; saappaan varressa villareunus */
  for(const [L,K] of [['legL','kneeL'],['legR','kneeR']]){G(C(L,.1,.074,.41,pant,0,-.195,0),'lahje','k',.1,.074,.41,'reisi');G(S(L,0,-.4,.004,.071,pant),'polvip','k',.071);G(C(K,.07,.078,.12,pant,0,-.06,-.004),'lahje','k',.07,.078,.12,'polvi');G(C(K,.078,.058,.2,pant,0,-.215,-.004),'lahje','k',.078,.058,.2,'pohje');G(C(K,.073,.066,.2,boot,0,-.3,0),'varsi','n',.073,.066,.2);W(K,.066,.03,0,-.2,0,5,1,1,'w');G(S(K,0,-.37,.065,.073,boot,1,.7,1.8),'karki','n',.073);}
  G(C('rig',.235*(o.belt||1),.235*(o.belt||1),.07,leather,0,h+.1,0,1.18,.65,8),'hihnav','n',.235*(o.belt||1),.07);{const t=C('rig',.2,.2,.4,cloth,0,h,0,1,1,8,'c');t.geometry=skShellGeo(X.R=skRows(o));t.geometry.userData.goR=X.R;G(t,'keho','k',o.tt||0,o.tb||0,o.waist||0);}X.fem=fem;
  C('rig',fem?.052:.062,fem?.06:.072,.14,skin,0,h+.8,0);W('rig',fem?.1:.11,o.woolT||.042,0,h+.77,0,8,1.15,.9,'w');
  for(const [A,E,H,sd] of [['armL','elbowL','handL',1],['armR','elbowR','hand',-1]]){const am=o.armM?skF(o.sleeve,{metalness:.35,roughness:.55}):cloth,q=C(A,.07,.052,.33,am,skArmX(0,sd),0,0,1,1,9,o.armM?'':'c'),k=fem?.93:1;
    q.geometry=new THREE.LatheGeometry([[.02,-.362],[.0555,-.35],[skArmR(-.3),-.3],[skArmR(-.04),-.04],[.07,0],[.058,.03],[0,.054]].map(([r,y])=>new THREE.Vector2(r*k,y)),9);G(q,'hiha',o.armM?'rengas':'k',k,sd);q.rotation.z=sd*.0457;
    if(o.sleeve){const sl=skF(o.sleeve,o.mail?{metalness:.35,roughness:.55}:null);S(E,0,0,0,.053,sl);{const w=C(E,.054,.044,.26,sl,0,-.15,0);if(!o.mail)G(w,'lahje','k',.054,.044,.26,'hiha');}if(!o.cuff)C(E,.05,.05,.05,leather,0,-.27,0);}
    else{S(E,0,0,0,.051,skin);G(C(E,.0505,.042,.3,skin,0,-.17,0),'kyynarv','i',.0505,.042,.3,sd);G(C(E,.057,.055,.08,leather,0,-.26,0),'putki','lt',.057,.055,.08);}if(o.cuff)W(E,.045,.026,0,o.cuff,0,4,1,1,'x');if(!o.sleeve)W(E,.048,.021,0,.004,0,4,1,1,'x');
    S(H,0,-.012,0,.056,skin,.85,1.2,1).geometry.userData.goA=['koura','iho',.062,sd];S(H,sd*-.034,.004,.034,.022,skin,.9,1.5,1,6).geometry.userData.goA=['tyhja'];}}   /* goA: Gigan tarkka malli (gigaarmor.js) */
/* ulkoasun b(X):n jälkeen: hihan renkaat käsivarren mukaan; hihnat, kaistaleet ja olkaimet katkeavat hartialinjaan */
function skTrim(X){for(const m of X.L){const u=m.userData,y=m.position.y-SK_HIP;if(u.j==='rig'&&u.r==='x'&&Math.abs(m.position.z)>.09&&y>.14)skFollow(m,X.R);}
  for(const m of X.L){const u=m.userData,g=m.geometry.parameters,sd=u.j==='armL'?1:u.j==='armR'?-1:0;
    if(sd&&u.r==='x'){const y=m.position.y,k=skArmR(y)/.061;m.position.x+=skArmX(y,sd);m.rotation.z=sd*.0457;m.scale.x*=k;m.scale.z*=k;continue;}
    if(u.j!=='rig'||u.r!=='x'||m.geometry.type!=='BoxGeometry'||g.height<.25)continue;const c=Math.cos(m.rotation.z),s=Math.sin(m.rotation.z),over=m.position.y+g.height/2*c-(SK_HIP+.7);if(over<=0)continue;const d=over/c;m.scale.y=(g.height-d)/g.height;m.position.x+=s*d/2;m.position.y-=c*d/2;}}
/* pää: kasvot, nenä, korvat, silmät; o.brow kulmakarvat, o.lip huulet, o.eye silmän koko */
function skHead(X,o){const {S,B}=X,skin=skF(o.skin),em=skF.eye||(skF.eye=new THREE.MeshBasicMaterial({color:0x1a1a1a}));S('head',0,.28,0,.2,skin,o.fw||.9,1.12,1,12);S('head',0,.25,.19,o.nose||.038,skin,.9,1.1,1.2);
  S('head',-.19*(o.fw||.9)/.9,.27,0,.042,skin,.6,1,.9);S('head',.19*(o.fw||.9)/.9,.27,0,.042,skin,.6,1,.9);const e=o.eye||.025;for(const sd of [-1,1]){S('head',sd*.07,.31,.18,e,em,1,1.2,.6,6);
    if(o.lash)B('head',.034,.008,.012,em,sd*.082,.336,.183,0,sd*.35,sd*.28);if(o.brow)B('head',.062,o.browH||.014,.02,skF(o.brow),sd*.072,.366,.176,0,sd*.3,sd*-(o.browA||.12));}
  if(o.lip)S('head',0,.176,.176,.024,skF(o.lip),1.3,.45,.7,8);}
/* kihara tukka (alkuperäinen muoto) */
function skCurls(X,m,o={}){const {S}=X;for(let i=0;i<22;i++){const th=i/22*TAU,ring=i%2,y=.38+ring*.07,r=.18-ring*.03,sx=Math.sin(th),cz=Math.cos(th);if(cz>.55&&!ring)continue;S('head',sx*r*.92,y+(i%3)*.012,cz*r*.95-.02,.07,m,1,1,1,8,'h');}
  for(const [x,z] of [[0,.0],[.09,.06],[-.09,.06],[.1,-.07],[-.1,-.07],[0,-.14],[0,.1]])S('head',x,.49,z,.07,m,1,.9,1,8,'h');
  for(const [x,y] of [[-.15,.2],[.15,.2],[-.19,.28],[.19,.28],[-.13,.34],[.13,.34]])S('head',x,y,-.06,.065,m,1,1,1,8,'h');
  for(const [x,y,z] of [[0,.2,-.19],[-.09,.21,-.17],[.09,.21,-.17],[0,.3,-.2],[-.1,.31,-.17],[.1,.31,-.17],[-.05,.13,-.17],[.05,.13,-.17],[0,.38,-.18],[-.14,.26,-.12],[.14,.26,-.12]])S('head',x,y,z,.075,m,1,1,.8,8,'h');}
function skBeard(X,m){for(const [x,y,z,r] of [[-.12,.2,.12,.055],[-.075,.14,.16,.06],[0,.12,.18,.065],[.075,.14,.16,.06],[.12,.2,.12,.055],[-.05,.2,.19,.038],[.05,.2,.19,.038],[0,.07,.14,.055]])X.S('head',x,y,z,r,m,1,1,1,8,'b');}
/* v4.65 käyttäjä: pitkä parta ja letit näkyvät myös haarniskan kanssa. Oma muoto (rooli 'm'), joka laskeutuu kauluksen ja rintapanssarin PÄÄLLÄ
   (z ≥ .27), joten mikään ei työnny läpi. pts = [x,y,z,säde]. skTuft (rooli 'n') = parran kärki umpikypärän alta. */
const skOver=(X,pts,m,m2)=>pts.forEach(([x,y,z,r],i)=>X.S('head',x,y,z,r,i%2?m2:m,1,.95,.95,8,'m'));
const skTuft=(X,m)=>{for(const [x,y,z,r] of [[-.075,.055,.175,.045],[0,.045,.205,.05],[.075,.055,.175,.045],[-.035,0,.2,.045],[.035,0,.2,.045],[0,-.04,.215,.035]])X.S('head',x,y-.004,z+.006,r,m,1,1,1,8,'n');};
/* hiukset hupun alla (otsaraja näkyy; nahka- ja karhuhaarniska) */
const skUnder=(X,m)=>X.S('head',0,.305,-.035,.211,m,.95,1.08,1.02,12,'u');
/* sileä, taakse kammattu tukka: otsaraja kaarena, kallo ja niska */
function skSmooth(X,m,o={}){const {S}=X,k=o.k||1;S('head',0,.37,-.035,.2*k,m,.97,.9,1.02,12,'h');for(const sd of [-1,1]){S('head',sd*.15,.36,.05,.075,m,.75,1.1,1.25,8,'h');S('head',sd*.165,.27,-.05,.075,m,.6,1.3,1.1,8,'h');}
  for(const x of [-.09,0,.09])S('head',x,.46,.1,.06,m,1.1,.6,1.1,8,'h');S('head',0,.24,-.13,.13,m,1.15,1.15,.75,10,'h');}
/* reppupussi vyöllä */
function skPouch(X,leather,dk,x,z,ry){const {B}=X,h=SK_HIP,G=new THREE.Group();G.position.set(x,h+.03,z);G.rotation.y=ry;G.updateMatrix();const q=(w,hh,d,m,a,b,c)=>{const me=B('rig',w,hh,d,m,a,b,c);me.position.applyMatrix4(G.matrix);me.rotation.y=ry;};
  q(.13,.13,.055,leather,0,-.01,0);q(.136,.05,.07,dk,0,.05,.002);q(.03,.03,.02,skF(0xb08d57),0,.03,-.034);q(.02,.05,.012,dk,-.045,.075,.026);q(.02,.05,.012,dk,.045,.075,.026);}
/* v4.65 käyttäjä: hahmon erottaa myös haarniska päällä → oma vyöhuivi, käsinauhat ja kuvio (rooli 'a' = vain haarniskan kanssa, haarniskan ulkopinnan päällä).
   k: 1 pitkä vyöliina ja riimulaatta, 2 kaksi lyhyttä nahkaliuskaa, 3 raidallinen liina, 4 sivusolmu, 5 kaulahuivi ja viisto liina */
function skAcc(X,c1,c2,k){const {S,C,B}=X,h=SK_HIP,a=skF(c1),b=skF(c2),r=TAU;C('rig',.283,.283,.05,a,0,h+.0665,0,1.2,.75,12,'a');for(const A of ['elbowL','elbowR'])C(A,.0785,.0765,.035,a,0,-.0775,0,1,1,9,'a');
  if(k===1){B('rig',.15,.4,.014,a,0,h-.13,.236,-.05,0,0,'a');B('rig',.157,.03,.024,b,0,h-.31,.2455,-.05,0,0,'a');B('rig',.05,.06,.02,b,0,h-.02,.236,-.05,0,0,'a');}
  if(k===2)for(const sd of [-1,1]){B('rig',.07,.3,.014,a,sd*.055,h-.09,.234,-.05,0,sd*.1,'a');S('rig',sd*.07,h-.22,.246,.018,b,1,1,.6,6,'a');}
  if(k===3){B('rig',.2,.3,.014,a,0,h-.09,.234,-.05,0,0,'a');for(const x of [-.05,.05])B('rig',.022,.306,.024,b,x,h-.09,.2345,-.05,0,0,'a');}
  if(k===4){S('rig',.17,h+.06,.17,.045,a,1.1,.9,.8,8,'a');B('rig',.055,.3,.014,a,.16,h-.1,.206,-.05,.5,.1,'a');B('rig',.05,.24,.014,b,.21,h-.07,.18,-.05,.7,.2,'a');}
  if(k===5){B('rig',.13,.34,.014,a,-.09,h-.1,.228,-.05,-.2,-.14,'a');B('rig',.07,.27,.014,b,-.03,h-.08,.238,-.05,0,-.05,'a');S('rig',-.08,h+.06,.215,.04,b,1.2,.8,.8,8,'a');}}
/* takin tai mekon helma reisien mukana (ei leikkaannu juostessa) */
function skHem(X,m,len,r,trim){for(const L of ['legL','legR']){X.C(L,r*.86,r,len,m,0,-len/2+.05,0,1.12,1.08,8,'x');if(trim)X.C(L,r*1.03,r*1.06,.035,trim,0,-len+.06,0,1.12,1.08,8,'x');}}

const SKINS=[
{id:'eramies',n:'Erämies',d:'Kihara tukka ja parta, karhea nahkanuttu',cloth:0x8a6a46,b(X){const o={skin:0xe2b48c,leather:0x5e4026,fur:0xa18a68,cloth:0x8a6a46,pant:0x5a4632,boot:0x3f2d1c},hm=smat(0x4a2e1a);
  skBody(X,o);X.S('rig',.22,SK_HIP+.08,.1,.06,skF(o.leather),1,1.2,.8,6);skPouch(X,skF(o.leather),skF(0x4a3220),-.165,-.15,.42);
  /* v4.66 käyttäjä: jalat hienosta ehdotuksesta (docs/ehdotukset/eramies_hieno.js): nutun helma reisillä koristereunoin ja saappaan hihna */
  const tr=skF(0xc0a06a);skHem(X,skF(0x7e603f),.2,.116,tr);for(const k of ['kneeL','kneeR'])X.C(k,.0735,.0725,.026,skF(o.leather),0,-.325,0,1,1,8,'w');   /* online 2.0 käyttäjä: "kengissä liikaa viivoja" → kolmen vaalean nyörin tilalla yksi tumma nahkahihna */
  skHead(X,o);skCurls(X,hm);skBeard(X,hm);skUnder(X,hm);skTuft(X,hm);}},
{id:'harmaaparta',n:'Harmaaparta',d:'Saaren vanhin: pitkä parta, siniharmaa kaapu ja riimuriipus',cloth:0x56687a,b(X){const {S,C,B,T}=X,h=SK_HIP,o={skin:0xd9a884,leather:0x4a3524,fur:0xb9b2a4,cloth:0x56687a,pant:0x4a4a4c,boot:0x33291f,wool:0xb5b1a6,cuff:-.3,nose:.044,brow:0x918c82,browH:.024,browA:-.05};
  skBody(X,o);skHead(X,o);const g=smat(0xa09b90),g2=smat(0x8d887e);
  /* kalju päälaki, tukka sivuilla ja niskassa */
  for(let i=0;i<13;i++){const th=(.24+i/12*.52)*TAU,s=Math.sin(th),c=Math.cos(th);S('head',s*.185,.3+(i%2)*.05,c*.185,.066,i%2?g:g2,1,1.15,1,8,'h');S('head',s*.18,.2,c*.18,.06,g2,1,1.1,1,8,'h');}
  for(const sd of [-1,1])S('head',sd*.17,.36,.02,.05,g,1,1,1.3,8,'h');
  skBeard(X,g);skTuft(X,g);skOver(X,[[-.06,.02,.2,.055],[.06,.02,.2,.055],[0,-.02,.225,.062],[-.04,-.07,.255,.052],[.04,-.07,.255,.052],[0,-.125,.275,.052],[-.012,-.185,.282,.044],[.01,-.24,.284,.036],[0,-.32,.284,.032]],g,g2);T('head',.034,.012,skF(0xb08d57),0,-.278,.284,Math.PI/2,0,0,TAU,'m');for(const [x,y,z,r,m] of [[-.06,.03,.155,.06,g],[.06,.03,.155,.06,g],[0,-.02,.16,.065,g2],[-.035,-.09,.165,.05,g],[.035,-.09,.165,.05,g],[0,-.15,.17,.045,g2],[0,-.21,.172,.03,g]])S('head',x,y,z,r,m,1,1,1,8,'l');T('head',.03,.01,skF(0xb08d57),0,-.17,.172,Math.PI/2,0,0,TAU,'l');skAcc(X,0x56687a,0x8d877b,1);
  skHem(X,skF(0x4c5d6e),.3,.122,skF(0x8d877b));skB(X,skF(0x8d877b),[0,.1,0,.755],.055,.003,.009,1);for(const sd of [-1,1]){skB(X,skF(0x3c4a58),[sd*.115,.1,sd*.085,.76],.03,.002,.007,1);skB(X,skF(0x3c2c1e),[sd*.008,.56,sd*.075,.765],.01,.012,.005,1);}
  S('rig',0,h+.52,.151,.045,skF(0x9aa0a4),1,1.15,.4,8,'x');B('rig',.008,.05,.01,skF(0x2a3036),0,h+.52,.171,0,0,.3,'x');B('rig',.026,.007,.01,skF(0x2a3036),.006,h+.53,.171,0,0,-.5,'x');
  C('rig',.012,.012,.16,skF(0x7a5a3a),.25,h-.02,.05,1,1,6);skPouch(X,skF(0x6a4a30),skF(0x3f2c1c),-.17,-.15,.42);}},
{id:'punaparta',n:'Punaparta',d:'Palmikkoparta, vaalea nuttu ja ristikkäiset nahkahihnat',cloth:0x9a8f76,b(X){const {S,C,B,T}=X,h=SK_HIP,o={skin:0xe8b996,leather:0x5a3a20,fur:0x68503c,cloth:0x9a8f76,pant:0x4e4638,boot:0x3a281a,wool:0xbfa878,woolT:.052,brow:0x633a26,browH:.02,browA:.2,tt:.224};
  skBody(X,o);skHead(X,o);const r=smat(0x633f2f),r2=smat(0x553528),lt=skF(0x5a3a20),br=skF(0xb08d57);
  /* sivut lyhyet, keskellä taakse kammattu harja ja niskapalmikko */
  S('head',0,.362,-.035,.2,r2,.96,.9,1.02,12,'h');for(const sd of [-1,1]){S('head',sd*.16,.35,.045,.065,r2,.6,1.15,1.2,8,'h');S('head',sd*.155,.25,-.08,.075,r2,.65,1.2,1.1,8,'h');}S('head',0,.23,-.14,.12,r2,1.15,1.1,.75,10,'h');
  for(let i=0;i<8;i++){const a=.62-i*.36;S('head',0,.35+Math.cos(a)*.185,Math.sin(a)*.215-.03,.072-.002*i,i%2?r2:r,1.05,1,1,8,'h');}for(const sd of [-1,1])for(let i=0;i<4;i++){const a=.5-i*.42;S('head',sd*.085,.34+Math.cos(a)*.17,Math.sin(a)*.2-.03,.055,r,1,.8,1.2,8,'h');}
  for(let i=0;i<4;i++)S('head',0,.1-i*.055,-.2-i*.006,.044-i*.005,i%2?r2:r,1,.85,.9,8,'l');
  skUnder(X,r2);skBeard(X,r);skTuft(X,r);for(const sd of [-1,1]){skOver(X,[[sd*.05,.02,.2,.044],[sd*.052,-.025,.23,.042],[sd*.054,-.075,.262,.04],[sd*.055,-.125,.276,.038],[sd*.055,-.175,.28,.035],[sd*.055,-.245,.282,.026]],r,r2);T('head',.026,.01,br,sd*.055,-.212,.281,Math.PI/2,0,0,TAU,'m');}for(const sd of [-1,1]){for(let i=0;i<4;i++)S('head',sd*(.045-i*.006),.03-i*.052,.168+i*.004,.038-i*.004,i%2?r2:r,1,.85,1,8,'l');T('head',.02,.009,br,sd*.028,-.145,.182,Math.PI/2,0,0,TAU,'l');S('head',sd*.024,-.175,.184,.02,r2,1,1,1,8,'l');}skAcc(X,0x5e4636,0x46342a,2);
  /* hihnat ristissä edessä ja takana, rengassolki (kuvan ystävä vasemmalla) */
  skB(X,lt,[-.235,.1,.235,.74],.058,.003,.01);skB(X,lt,[.235,.1,-.235,.74],.058,skOverAt(.42,.003,.014),.01);T('rig',.042,.012,br,0,h+.42,.158,0,0,0,TAU,'x');T('rig',.042,.012,br,0,h+.42,-.158,0,0,0,TAU,'x');
  C('rig',.21,.225,.09,skF(0x93866a),0,h+.035,0,1.18,.66,8,'x');for(const e of ['elbowL','elbowR'])for(let i=0;i<3;i++)C(e,.06-i*.002,.06-i*.002,.018,lt,0,-.1-i*.045,0);
  for(const k of ['kneeL','kneeR'])for(let i=0;i<2;i++)C(k,.078,.076,.014,lt,0,-.07-i*.05,0);B('rig',.07,.06,.02,br,0,h+.1,.157);skPouch(X,lt,skF(0x3f2817),-.17,-.15,.42);}},
{id:'kilpiveikko',n:'Kilpiveikko',d:'Harmaa neulepipo, ruskea liivi ja rengashihat',cloth:0x67453a,b(X){const {S,C,B}=X,h=SK_HIP,o={skin:0xd8a57e,leather:0x3c2a1c,fur:0x6a5a48,cloth:0x67453a,pant:0x5d5a50,boot:0x2f241a,wool:0x9c988e,sleeve:0x8a9198,mail:1,armM:1,brow:0x2e2018,browA:.06};
  skBody(X,o);skHead(X,o);const d=smat(0x33231a),wo=skHat(skF(0x9a9a98),14),wo2=skHat(skF(0x83837f),14),lt=skF(0x3c2a1c),br=skF(0xc09a5a);
  /* lyhyt parta ja viikset */
  for(const [x,y,z,r] of [[-.135,.2,.09,.045],[-.1,.145,.135,.047],[-.045,.11,.165,.048],[.045,.11,.165,.048],[.1,.145,.135,.047],[.135,.2,.09,.045],[-.04,.205,.195,.028],[.04,.205,.195,.028],[0,.09,.14,.05]])S('head',x,y,z,r,d,1,1,1,8,'b');skUnder(X,d);skTuft(X,d);
  for(const sd of [-1,1])S('head',sd*.165,.28,-.04,.055,d,.6,1.3,1.2,8,'h');for(let i=0;i<9;i++){const a=Math.PI+(i/8-.5)*2.5;for(let k=0;k<3;k++)S('head',Math.sin(a)*(.18-k*.012),.31-k*.055,Math.cos(a)*(.19-k*.012),.048,d,1,1,.9,8,'h');}
  /* neulepipo: raidat, käänne ja tupsu (piiloon kypärän alla) */
  S('head',0,.41,-.015,.2,wo,1.02,.88,1.05,12,'h');for(let i=0;i<14;i++){const a=i/14*TAU;S('head',Math.sin(a)*.185,.405,Math.cos(a)*.192-.012,.045,i%2?wo:wo2,1,1.05,1,8,'h');}
  for(let i=0;i<10;i++){const a=i/10*TAU;S('head',Math.sin(a)*.13,.515,Math.cos(a)*.135-.015,.05,i%2?wo2:wo,1,.8,1,8,'h');}S('head',0,.585,-.015,.045,wo2,1.1,.9,1.1,8,'h');
  /* liivin etureunus, sangat, rengaspaidan helma */
  for(const sd of [-1,1]){skB(X,lt,[sd*.055,.1,sd*.06,.76],.035,.003,.009,1);skB(X,skF(0x553930),[sd*.165,.1,sd*.165,.7],.045,.005,.008,0,1);}for(let i=0;i<4;i++)B('rig',.15,.018,.014,br,0,h+.22+i*.13,.148,0,0,0,'x');
  C('rig',.228,.238,.13,skHat(skF(0x8a9198,{metalness:.35,roughness:.55}),14),0,h+.01,0,1.18,.68,10,'x');skHem(X,skHat(skF(0x7f868d,{metalness:.35,roughness:.55}),14),.17,.112);
  for(let i=0;i<3;i++)for(const a of ['armL','armR'])C(a,.069-i*.002,.069-i*.002,.03,skF(0x6f767d,{metalness:.35,roughness:.55}),0,-.08-i*.09,0,1,1,8,'x');B('rig',.075,.065,.02,br,0,h+.1,.157);skPouch(X,skF(0x5a4028),lt,-.17,-.14,.42);skAcc(X,0x5e453c,0x8e8e8a,3);}},
{id:'palmikko',n:'Palmikko',d:'Pitkä palmikko, metsänvihreä tunika ja nahkakorsetti',cloth:0x54634a,b(X){const {S,C,B,T}=X,h=SK_HIP,o={skin:0xf0c4a2,leather:0x5c3b22,fur:0x8f7f64,cloth:0x54634a,pant:0x4a3a2a,boot:0x4a3220,wool:0xcbbfa2,tt:.208,tb:.21,waist:.158,belt:.985,fw:.86,nose:.029,eye:.027,lash:1,brow:0x84693f,browH:.01,browA:.14,lip:0xb87a6a};
  skBody(X,o);skHead(X,o);const b=smat(0x8d7856),b2=smat(0x7d694a),lt=skF(0x5c3b22),dk=skF(0x3c2616),br=skF(0xc09a5a);skSmooth(X,b);skUnder(X,b);skOver(X,[[-.17,.1,-.02,.05],[-.178,.05,.06,.052],[-.172,0,.14,.052],[-.158,-.05,.215,.052],[-.145,-.105,.262,.05],[-.138,-.16,.276,.048],[-.134,-.215,.28,.046],[-.132,-.27,.282,.043],[-.13,-.325,.283,.04],[-.13,-.41,.284,.032]],b,b2);T('head',.032,.013,lt,-.13,-.365,.284,Math.PI/2,0,0,TAU,'m');
  /* otsalettien seppele ja palmikko oikean olan yli */
  for(let i=0;i<9;i++){const a=(i/8-.5)*2.5;S('head',Math.sin(a)*.17,.425+Math.cos(a)*.012,Math.cos(a)*.165,.04,i%2?b2:b,1.15,.85,1,8,'h');}
  for(let i=0;i<8;i++){const t=i/7;S('head',-.13-.05*Math.sin(t*2.6),.19-i*.058,-.13+.29*sstep(0,.55,t),.05-.012*t,i%2?b2:b,1,.9,1,8,'l');}T('head',.026,.012,lt,-.155,-.245,.165,Math.PI/2,0,0,TAU,'l');S('head',-.155,-.285,.166,.032,b,.9,1.3,.9,8,'l');
  /* korsetti nyöreineen, olkaimet ja helma */
  C('rig',.19,.19,.3,skF(0x5c3b22),0,h,0,1,1,8,'x').geometry=skShell(.011,.13,.45,9,.004,0,X.R);C('rig',.19,.19,.3,skF(0x3c2616),0,h,0,1,1,8,'x').geometry=skShell(.0205,.427,.457,9,0,0,X.R);   /* reuna kiertää koko vartalon rinnan alla */for(let i=0;i<4;i++){B('rig',.075,.01,.012,br,0,h+.21+i*.07,.1475,0,0,.5,'x');B('rig',.075,.01,.012,br,0,h+.21+i*.07,.1485,0,0,-.5,'x');}
  for(const sd of [-1,1]){skB(X,lt,[sd*.135,.4,sd*.165,.76],.042,.003,.009,0,1);}skHem(X,skF(0x4a5841),.25,.118,skF(0x8a7755));
  for(const e of ['elbowL','elbowR']){C(e,.06,.053,.17,lt,0,-.19,0);for(let i=0;i<3;i++)C(e,.0655-i*.0023,.0655-i*.0023,.012,dk,0,-.13-i*.055,0);}for(const k of ['kneeL','kneeR'])for(let i=0;i<2;i++)C(k,.075,.074,.014,dk,0,-.27-i*.05,0);
  S('rig',-.2,h+.02,.08,.05,lt,1,1.3,.8,6);skPouch(X,lt,dk,-.165,-.14,.42);skAcc(X,0x54634a,0x8f7f64,4);}},
{id:'huivipaa',n:'Huivipää',d:'Tummat kiharat huivin alla, tumma takki ja yrttipussi',cloth:0x4a3a4e,b(X){const {S,C,B,T}=X,h=SK_HIP,o={skin:0xc98f68,leather:0x6a4428,fur:0x8a7a86,cloth:0x4a3a4e,pant:0x3a3038,boot:0x2e2019,wool:0xb9a7a9,cuff:-.27,tt:.21,tb:.212,waist:.164,belt:.99,fw:.87,nose:.031,eye:.027,lash:1,brow:0x241812,browH:.012,browA:.1,lip:0x98594a,sleeve:0x4a3a4e};
  skBody(X,o);skHead(X,o);const c=smat(0x2a1b14),sc=skHat(skF(0x74504a),7),sc2=skHat(skF(0x65453f),7),gd=skF(0xd8a850),lt=skF(0x6a4428);skUnder(X,sc);for(const sd of [-1,1]){skOver(X,[[sd*.165,.07,.05,.05],[sd*.168,.015,.125,.052],[sd*.158,-.045,.205,.053],[sd*.142,-.1,.258,.05],[sd*.15,-.155,.274,.047],[sd*.136,-.21,.28,.042],[sd*.142,-.262,.282,.034]],c,c);T('head',.045,.011,sc2,sd*.147,-.128,.268,Math.PI/2,0,0,TAU,'m');}
  /* huivi: kupoli otsalle, reunanauha, solmu niskassa; kiharat valuvat olkapäille */
  S('head',0,.385,-.02,.208,sc,.94,.88,1.04,12,'h');for(let i=0;i<11;i++){const a=(i/10-.5)*3.5;S('head',Math.sin(a)*.182,.4-Math.abs(a)*.03,Math.cos(a)*.185-.01,.034,i%2?sc2:sc,1.35,.75,1,8,'h');}S('head',0,.27,-.2,.05,sc2,1.3,.9,.9,8,'h');for(const sd of [-1,1]){const t=C('head',.03,.045,.17,sc,sd*.045,.16,-.225,1,.35,6,'h');t.rotation.z=sd*.25;}
  for(const sd of [-1,1])for(const [x,y,z,r] of [[.168,.235,.045,.045],[.18,.2,.035,.058],[.175,.12,.03,.056],[.16,.04,.045,.05],[.185,.24,-.05,.062],[.18,.14,-.06,.064],[.165,.045,-.055,.058],[.1,.1,-.16,.07],[.1,.02,-.15,.06]])S('head',sd*x,y,z,r,c,1,1,1,8,y<.13?'l':'h');S('head',0,.12,-.17,.08,c,1.2,1.2,.8,8,'l');S('head',0,.02,-.16,.065,c,1.2,1,.8,8,'l');skAcc(X,0x6a4d49,0x59413d,5);
  for(const sd of [-1,1])T('head',.022,.006,gd,sd*.17,.2,.03,0,Math.PI/2,0,TAU);
  /* takki: käänteet, napit, helma ja vyöhuivi */
  for(const sd of [-1,1]){skB(X,skF(0x352a38),[sd*.03,.1,sd*.03,.4],.03,.001,.006,1);skB(X,skF(0x5e4a62),[sd*.03,.33,sd*.085,.76],.052,.004,.009,1);}for(let i=0;i<4;i++)S('rig',.032,h+.17+i*.085,.146,.013,gd,1,1,.6,6,'x');
  C('rig',.19,.19,.3,skF(0x65453f),0,h,0,1,1,8,'x').geometry=skShell(.009,.405,.435,9,0,0,X.R);C('rig',.215,.222,.06,sc,0,h+.15,0,1.18,.68,8,'x');B('rig',.05,.2,.02,sc2,.16,h+.03,.125,0,.3,.12,'x');skHem(X,skF(0x40323f),.34,.128,skF(0x8a6a4a));
  skB(X,lt,[.26,.08,-.2,.755],.034,.015,.008);   /* laukun hihna: oikealta olalta vasemmalle lantiolle, sama linja edessä ja takana */S('rig',.27,h+.02,-.02,.075,lt,.7,1.1,1.1,8);for(let i=0;i<4;i++)S('rig',.265+(i%2)*.02,h+.105+(i%3)*.012,-.05+i*.028,.026,skF(i%2?0x60704a:0x728056),1,1.4,1,6);}},
];
/* ---------------- oma ulkonäkö: ulkoasu, väri ja nimi (selain muistaa) ---------------- */
/* 8 pelaajan väriä (käyttäjä): kartta, pelaajalista, nimikyltti ja chat. Samassa pelissä kaikilla eri väri (look.js lkAssign). */
const PCOL=[['Meripihka','#f2a63c'],['Taivas','#5db3f5'],['Kuusi','#6fd05c'],['Marja','#f0606e'],['Kanerva','#c48bf7'],['Jää','#5fe3d2'],['Aurinko','#f3e24e'],['Hopea','#d9e0e8']],PCOL_GREY='#a7a39a';
/* s = ulkoasu, c = väri (-1 = automaattinen: ensimmäinen vapaa), set = valittu itse */
const LOOK={s:0,c:-1,set:0};try{const q=JSON.parse(localStorage.getItem('hmo_look')||'null');if(q&&typeof q==='object'){LOOK.s=SKINS[q.s|0]?q.s|0:0;LOOK.c=PCOL[q.c]?q.c|0:-1;LOOK.set=q.set?1:0;}}catch(e){}
function lookSave(){try{localStorage.setItem('hmo_look',JSON.stringify(LOOK));}catch(e){}}
const skN=i=>SKINS[i|0]?i|0:0;
/* v4.67 käyttäjä: "hiuksien palloja enemmän keskelle, ettei niin kuhmuinen" – kaikki ulkoasut. Ajetaan b(X):n jälkeen: hius- ja partapallot suuremmiksi ja syvemmälle,
   uloin kohta naapurien keskipintaan → pallot sulautuvat yhtenäiseksi pinnaksi. Kolmioita ja osia yhtä monta. Huivin reuna (r < .036) ennallaan, kasvot vapaina. */
const SK_HAIR_G=1.55,SK_BEARD_G=1.4;
function skSoft(X){
  X.L.forEach((m,i)=>{if(m.userData.j==='head'&&/[hblm]/.test(m.userData.r)&&m.geometry.type==='SphereGeometry'&&m.geometry.parameters.radius<.1)m.rotation.y=(i*.83)%TAU;});   /* eri asennot: limittyvien pallojen tahkot eivät osu samaan tasoon (välke) */
  for(const role of ['h','b']){const g=role==='h'?SK_HAIR_G:SK_BEARD_G,L=X.L.filter(m=>m.userData.j==='head'&&m.userData.r===role&&m.geometry.parameters.radius<.1&&m.geometry.parameters.radius>(role==='h'?.036:0));if(!L.length)continue;
    const c=role==='h'?new THREE.Vector3(0,.32,-.02):new THREE.Vector3(0,.2,.05),d=L.map(m=>{const v=m.position.clone().sub(c),l=v.length(),r=m.geometry.parameters.radius*(m.scale.x+m.scale.y+m.scale.z)/3;v.divideScalar(l||1);return {m,v,r,out:l+r};});
    for(const e of d){let s=0,w=0;for(const q of d){const z=Math.pow(Math.max(0,e.v.dot(q.v)),10);s+=z*q.out;w+=z;}e.to=e.out+(s/w-e.out)*.85;}   /* naapurien keskipinta */
    for(const e of d){const p=e.m.position,z0=p.z,y0=p.y,add=e.r*(g-1);e.m.scale.multiplyScalar(g);p.copy(c).addScaledVector(e.v,e.to-e.r*g-.004);
      if(role==='h'){if(z0>.03&&y0<.4)p.z-=add*1.25;else if(z0>.03)p.y+=add*.55;}   /* ohimot taaksepäin, otsatukka ylöspäin */
      else p.y-=add*(y0>.17?.75:.2);}}   /* parta ei nouse poskille */
  for(const m of X.L)if(m.userData.j==='head'&&(m.userData.r==='l'||m.userData.r==='m')&&m.geometry.type==='SphereGeometry')m.scale.y*=1.4;}   /* letit ja pitkä parta limittyvät */
/* kevennys: tahko, jonka kaikki kärjet ovat saman toisen pallon sisällä, ei näy koskaan → pois (käyttäjä: mallit eivät saa rasittaa). Raja .88, koska pallo on kulmikas ja jää hieman ellipsoidin sisäpuolelle. */
function skCull(geo,L){const B=L.filter(m=>m.geometry.type==='SphereGeometry').map(m=>{m.updateMatrix();return {M:m.matrix.clone().invert(),r:m.geometry.parameters.radius*.88};});if(B.length<2)return geo;const g=geo.index?geo.toNonIndexed():geo,P=g.attributes.position,v=new THREE.Vector3(),keep=[];
  for(let i=0;i<P.count;i+=3){let hid=false;for(const b of B){let n=0;for(let k=0;k<3;k++){v.fromBufferAttribute(P,i+k).applyMatrix4(b.M);if(v.length()<b.r)n++;else break;}if(n===3){hid=true;break;}}if(!hid)keep.push(i);}
  if(keep.length*3===P.count)return g;const o=new THREE.BufferGeometry();for(const k in g.attributes){const a=g.attributes[k],s=a.itemSize,A=new a.array.constructor(keep.length*3*s);keep.forEach((i,j)=>{for(let q=0;q<3*s;q++)A[j*3*s+q]=a.array[i*s+q];});o.setAttribute(k,new THREE.BufferAttribute(A,s,a.normalized));}return o;}
/* valmis osalista ulkoasulle: yhdistetyt geometriat (nivel, materiaali, rooli) + hiusten lähdeosat */
function skinGeo(i){i=skN(i);let G=SKIN_GEO.get(i);if(G)return G;const X=skCtx(i);SKINS[i].b(X);skTrim(X);skSoft(X);const M=new Map(),hair=[];
  for(const me of X.L){const u=me.userData;if(u.r==='h'){hair.push(me);continue;}me.updateMatrix();me.matrixWorld.copy(me.matrix);const k=u.j+'|'+u.r+'|'+me.material.uuid;let e=M.get(k);if(!e)M.set(k,e={j:u.j,r:u.r,m:me.material,cast:true,recv:false,list:[]});e.list.push(me);}
  G={fem:!!X.fem,parts:[...M.values()].map(e=>({j:e.j,r:e.r,m:e.m,geo:/[bmln]/.test(e.r)&&e.j==='head'?skCull(bmBuild(e).geometry,X.L.filter(q=>q.userData.j==='head'&&q.userData.r===e.r)):bmBuild(e).geometry})),hair,hm:new Map()};{let n=0;for(const e of M.values()){const g=G.parts[n++].geo;if(e.list.some(o=>o.geometry.userData.goA)&&!(e.j==='head'&&/[bmln]/.test(e.r))){g.userData.goA=['yhd',i,n];g.userData.goM=e.list.map(o=>({g:o.geometry,m:o.matrixWorld.clone()}));}}}   /* v4.76 yhdistetty osa muistaa lähdeosansa: Giga tarkentaa ne yksitellen (gigacloth.js gcJoin) */for(const h of hair){h.updateMatrix();h.matrixWorld.copy(h.matrix);if(h.parent)h.parent.remove(h);}SKIN_GEO.set(i,G);return G;}
/* rakentaa (tai vaihtaa) ulkoasun hahmon niveliin. f.skin = järjestysnumero */
function skinBuild(f,i){i=skN(i);f.rig.userData.fem=skinGeo(i).fem;f.rig.userData.xl=[0,.016,.03,.022,.016,.026][i]||0;   /* ulkoasun omien nauhojen korko: olkahihna kulkee niiden päällä (state.js backStrap) */f.g.userData.mgC='hahmot';const G=skinGeo(i);if(f.skinM)for(const m of f.skinM)if(m.parent)m.parent.remove(m);f.skin=i;f.skinM=[];f.cloth=[];f.skX=[];f.skA=[];f.skW=[];f.skB=[];f.skU=[];f.skM=[];f.skN=[];
  for(const p of G.parts){const me=new THREE.Mesh(p.geo,p.m);me.castShadow=true;me.userData.skin=1;me.userData.mgR=p.r;f[p.j].add(me);f.skinM.push(me);if(p.r==='c')f.cloth.push(me);if(p.r==='x'||p.r==='l')f.skX.push(me);if(p.r==='w')f.skW.push(me);if(p.r==='b')f.skB.push(me);if(p.r==='m'||p.r==='n'){(p.r==='m'?f.skM:f.skN).push(me);me.visible=false;}if(p.r==='u'){f.skU.push(me);me.visible=false;}if(p.r==='a'){f.skA.push(me);me.visible=false;}if(p.r==='c'&&p.j==='rig')f.torso=me;}
  f.hairTop=G.hair.map(h=>{const c=h.clone();c.matrixWorld.copy(h.matrixWorld);return c;});f.hairM=null;skinHair(f);return f;}
/* näkyvät hiukset yhdeksi kappaleeksi (haarniskan huppu/kypärä piilottaa osan: models.js buildArmorBase muuttaa hairTop[].visible) */
function skinHair(f){if(!f.skinM)return;const G=skinGeo(f.skin),key=f.hairTop.map(h=>h.visible?1:0).join('');for(const m of f.hairM||[]){if(m.parent)m.parent.remove(m);const q=f.skinM.indexOf(m);if(q>=0)f.skinM.splice(q,1);}f.hairM=[];
  let L=G.hm.get(key);if(!L){const M=new Map();for(const h of f.hairTop){if(!h.visible)continue;let e=M.get(h.material.uuid);if(!e)M.set(h.material.uuid,e={m:h.material,cast:true,recv:false,list:[]});e.list.push(h);}const vis=f.hairTop.filter(h=>h.visible);L=[...M.values()].map(e=>({m:e.m,geo:skCull(bmBuild(e).geometry,vis)}));G.hm.set(key,L);}
  for(const p of L){const me=new THREE.Mesh(p.geo,p.m);me.castShadow=true;me.userData.skin=1;me.userData.mgR='h';f.head.add(me);f.hairM.push(me);f.skinM.push(me);}}
/* vaatteen materiaali: haarniskan värinen tai ulkoasun oma */
function clothMat(id,skin){return id?skF(armorCloth(id)):skF(SKINS[skN(skin)].cloth);}
/* vaihtaa hahmon ulkoasun kesken pelin (oma tai toisen): haarniska ja sen väri uudelleen */
function skinSet(f,i,armor,orn){i=skN(i);if(f.skin===i)return false;skinBuild(f,i);const cm=clothMat(armor,i);for(const m of f.cloth)m.material=cm;buildArmor(f,armor||null,orn||0);return true;}
