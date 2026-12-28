'use strict';
/* Hiidenmaa Online – gigasite.js (v4.81)
   GIGAN LÖYTÖPAIKAT JA PORTIT (SET.gigaObj): riimut kaiverrettuina viivoina, käärmenauhaiset riimukivet, porttien pylväät, otsakivi, sarvet, ketjut ja riippulukot,
   laatoitukset, portaat, pääkallot ja kyltit. Osa tunnistetaan geometrian userData.goB:stä (landmarks.js goSt / goTag), mitat userData.goD.
   VAIN ULKONÄKÖ: mitat vanhan osan rajoissa, ei törmäystä, ei säteitä, ei pelin satunnaislukuja. */
/* riimut viivoina 0…1-ruudussa (x, y): oma merkistö, ei mikään oikea teksti */
const GM_RU=[[.25,0,.25,1,.25,1,.8,.72,.25,.62,.8,.34],[.2,0,.2,1,.2,1,.8,.6,.8,.6,.8,0],[.3,0,.3,1,.3,.78,.78,.5,.78,.5,.3,.22],[.5,0,.5,1,.5,1,.15,.68,.5,1,.85,.68],[.2,0,.2,1,.2,1,.75,.74,.75,.74,.2,.5,.2,.5,.8,0],
  [.5,0,.5,1,.2,.66,.8,.36],[.2,0,.2,1,.8,0,.8,1,.2,.62,.8,.38],[.8,1,.25,.5,.25,.5,.8,0],[.15,0,.85,1,.15,1,.85,0],[.5,0,.5,1,.5,.5,.15,.86,.5,.5,.85,.86],[.25,0,.25,1,.75,0,.75,1,.25,1,.75,.6,.75,1,.25,.6],[.5,0,.15,.5,.15,.5,.5,1,.5,1,.85,.5,.85,.5,.5,0]];
/* kit, joka kääntää kaiken 90° (osan pitkä sivu z-suunnassa) */
function gmTurn(K){const T=Object.create(K);T.put=(g,x,y,z,rx,ry,rz,uvf)=>{const h=g.index?g.toNonIndexed():g.clone(),p=h.attributes.position,n=h.attributes.normal,U=[],v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const u=h.attributes.uv;U.push(...(uvf?uvf(v,n,i):[u?u.getX(i):0,u?u.getY(i):0]));}h.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
    h.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(1,1,1)));K.put(h,0,0,0,0,Math.PI/2,0);};return T;}
const gmLong=(K,D,f)=>D[2]>D[0]?f(gmTurn(K),D[2],D[1],D[0]):f(K,D[0],D[1],D[2]);
/* viiva a→b pinnalla z = 0: kaiverruksen poikkileikkaus on matala harja */
function gmStroke(K,x0,y0,x1,y1,w,t,z){const L=Math.hypot(x1-x0,y1-y0)+w*.55,b=new THREE.BoxGeometry(w,L,t),p=b.attributes.position;for(let i=0;i<p.count;i++)if(p.getZ(i)>0)p.setX(i,p.getX(i)*.62);b.computeVertexNormals();K.put(b,(x0+x1)/2,(y0+y1)/2,z||0,0,0,Math.atan2(y1-y0,x1-x0)-Math.PI/2);}
function gmRune(K,i,x,y,s,h,t,z){const R=GM_RU[i%GM_RU.length],w=Math.min(s,h)*.12;for(let j=0;j<R.length;j+=4)gmStroke(K,x+(R[j]-.5)*s,y+(R[j+1]-.5)*h,x+(R[j+2]-.5)*s,y+(R[j+3]-.5)*h,w,t,z);}
function gmRunes(K,w,h,d){const r=K.r,cols=Math.max(1,Math.round(w/.3)),s=w/cols,rows=Math.max(1,Math.round(h/Math.min(.42,s*1.35))),q=h/rows;let last=-1;for(let c=0;c<cols;c++)for(let j=0;j<rows;j++){let i=r()*GM_RU.length|0;if(i===last)i=(i+5)%GM_RU.length;last=i;gmRune(K,i,-w/2+s*(c+.5),h/2-q*(j+.5),s*.8,q*.8,d);}
  if(cols>1)for(let c=1;c<cols;c++)gmStroke(K,-w/2+s*c,-h/2,-w/2+s*c,h/2,.012,d*.8);}
/* riimukivi: paasi, etupintaa kiertävä käärmenauha, juurikivet ja sammal */
function gmRunestone(K,w,h,d){gmPaasi(K,w,h,d);const Z=d/2+.004,X=w*.36,B=-h/2+Math.min(.5,h*.2),T=h*.36;
  const P=[[-X*.35,B+.12],[-X*.8,B],[-X,B+.25],[-X*1.0,0],[-X*.9,T*.7],[-X*.45,T],[0,T*1.06],[X*.45,T],[X*.86,T*.7],[X*.95,0],[X*.96,B+.25],[X*.7,B],[X*.2,B+.1],[X*.1,B+.26]],cv=new THREE.CatmullRomCurve3(P.map(p=>gmV(p[0],p[1],0))),N=70,A=[],I=[];
  for(let i=0;i<=N;i++){const t=i/N,c=cv.getPointAt(t),e=cv.getTangentAt(t),q=.052*(1-.75*Math.pow(t,5))*Math.min(1,.45+t*14),nx=-e.y,ny=e.x;for(const [o,z] of [[-1,-.02],[-.62,.018],[0,.026],[.62,.018],[1,-.02]])A.push(gmV(c.x+nx*q*o,c.y+ny*q*o,Z+z));if(i<N)for(let k=0;k<4;k++){const a=i*5+k;I.push(a,a+5,a+1,a+1,a+5,a+6);}}
  const g=new THREE.BufferGeometry().setFromPoints(A);g.setIndex(I);g.computeVertexNormals();{const n=g.attributes.normal;let s=0;for(let i=0;i<n.count;i++)s+=n.getZ(i);if(s<0){const J=[];for(let i=0;i<I.length;i+=3)J.push(I[i],I[i+2],I[i+1]);g.setIndex(J);g.computeVertexNormals();}}K.put(g,0,0,0,0,0,0,L=>[L.x*.9,L.y*.9]);
  gmBlob(K,.085,.062,.03,-X*.28,B+.13,Z,v=>1-.25*Math.max(0,v.x),12,8);gmBlob(K,.013,.013,.012,-X*.28+.02,B+.155,Z+.028,null,8,6);
  gmFoot(K,w,h,d);}
function gmFoot(K,w,h,d){const r=K.r;for(let i=0;i<9;i++){const a=(i+r()*.6)/9*TAU,q=.1+r()*.13,g=mgFacet(THREE.IcosahedronGeometry,1,1,.35,.2,i+(w*31|0));g.scale(q,q*.75,q);K.put(g,Math.cos(a)*(w/2+.1+r()*.08),-h/2+.2+q*.25,Math.sin(a)*(d/2+.12+r()*.1),r(),r()*3,r());}
  K.lay=GM_L.lehti;for(let i=0;i<5;i++){const a=r()*TAU,q=.12+r()*.14;gmBlob(K,q,q*.42,q*.8,Math.cos(a)*w*.44,-h/2+.24+r()*.1,Math.sin(a)*d*.5,v=>.9+.18*mgN3(v.x*3+i,v.y*3,v.z*3),12,7);}}
/* pylväs: jalusta, viisi lohkokiveä, sidekerrokset nauhakuviolla, leveä päätekivi */
function gmPillar(K,w,h,d){const r=K.r,n=Math.max(2,Math.round((h-.5)/.85)),b=.3,q=(h-b-.26)/n;gmBlock(K,w+.16,b,d+.16,0,-h/2+b/2,0);for(let i=0;i<n;i++){const y=-h/2+b+q*(i+.5);gmBlock(K,w-.03-r()*.03,q-.05,d-.03-r()*.03,0,y,0,0,(r()-.5)*.03,0);if(i<n-1)gmBlock(K,w+.05,.07,d+.05,0,y+q/2,0);}
  for(const s of [-1,1])for(const m of [0,1]){const L=m?d:w,o=(m?w:d)/2+.012,k=Math.round(L/.18);for(let i=0;i<k;i++){const a=(i+.5)/k*L-L/2,g=new THREE.OctahedronGeometry(.052,0);g.scale(1.25,1,.5);K.put(g,m?s*o:a,h/2-.36,m?a:s*o,0,m?Math.PI/2:0,0);}}gmBlock(K,w+.14,.24,d+.14,0,h/2-.13,0);}
/* otsakivi: viisi holvikiveä, keskikivi korkeampi, alareunassa hammaskoriste ja päissä kohoavat nokat */
function gmLintel(K,w,h,d){const r=K.r,c=[-.5,-.31,-.105,.105,.31,.5];for(let i=0;i<5;i++){const a=c[i]*w,b=c[i+1]*w,m=i===2;gmBlock(K,b-a-.025,h*(m?1.12:.94)-r()*.04,d*(m?1.05:.98)-r()*.03,(a+b)/2,m?.02:0,0,0,0,(r()-.5)*.012);}
  for(const s of [-1,1]){for(let i=0;i<Math.round(w/.26);i++){const x=(i+.5)*.26-w/2+(w%.26)/2;K.put(new THREE.ConeGeometry(.095,.16,4),x,-h/2+.05,s*(d/2+.005),Math.PI,Math.PI/4,0);}gmBlock(K,.42,.34,d*.86,s*(w/2-.16),h/2+.1,0,0,0,-s*.22);}}
/* kruunukivi: porrastettu harja */
function gmCrown(K,w,h,d){gmBlock(K,w,h*.62,d,0,-h*.19,0);gmBlock(K,w*.8,h*.24,d*.92,0,h*.23,0);const g=new THREE.CylinderGeometry(.02,.62,h*.3,4,1);g.rotateY(Math.PI/4);g.scale(w*.9,1,d);K.put(g,0,h*.47,0,0,0,0,L=>[L.x*.8,L.y+L.z*.8]);}
/* laatoitus / askelma: epäsäännölliset laatat, reuna kulunut */
function gmPave(K,w,h,d){const r=K.r,nx=Math.max(1,Math.round(w/1.05)),nz=Math.max(1,Math.round(d/1.05));gmBlock(K,w-.08,h-.05,d-.08,0,-.03,0);for(let j=0;j<nz;j++){const o=(j%2?.18:-.1)*(nx>1?1:0);for(let i=0;i<nx;i++){const a=i?(-w/2+i*w/nx+o):-w/2,b=i<nx-1?(-w/2+(i+1)*w/nx+o):w/2,z0=-d/2+j*d/nz;gmBlock(K,b-a-.03,Math.min(.16,h*.6),d/nz-.03,(a+b)/2,h/2-Math.min(.08,h*.3)-r()*.014,z0+d/nz/2,(r()-.5)*.012,(r()-.5)*.02,(r()-.5)*.012);}}}
/* pääkallo: kasvot +z */
function gmSkull(K,w,h,d){const S=w/.3;K.lay=GM_L.luu;gmBlob(K,.15*S,.13*S,.155*S,0,.035*S,-.015*S,v=>{let k=1;for(const s of [-1,1]){const q=(v.x-s*.42)**2+(v.y+.12)**2;if(v.z>.3)k-=.42*Math.exp(-q*26);}if(v.z>.3)k-=.3*Math.exp(-(v.x**2*60+(v.y+.55)**2*40));if(v.y<-.4)k*=.88;return k*(1+.05*Math.max(0,v.y));},24,18);
  for(const s of [-1,1]){gmBlob(K,.045*S,.026*S,.05*S,s*.095*S,-.04*S,.09*S,null,10,7);gmRope(K,[[s*.115*S,-.02*S,-.01*S],[s*.112*S,-.12*S,.03*S],[s*.05*S,-.155*S,.115*S],[0,-.16*S,.13*S]],.02*S);}for(let i=-3;i<=3;i++){K.bar(.017*S,.03*S,.014*S,i*.021*S,-.095*S,(.128-.004*i*i)*S);K.bar(.016*S,.026*S,.013*S,i*.02*S,-.128*S,(.126-.004*i*i)*S);}}
/* ketju x-suunnassa: vuorotellen käännetyt soikeat lenkit */
function gmChain(K,L){const n=Math.round(L/.19);for(let i=0;i<n;i++){const g=new THREE.TorusGeometry(.082,.026,6,14);g.scale(1.45,.9,1);K.put(g,(i+.5)/n*L-L/2,0,0,i%2?Math.PI/2:0,0,0);}}
Object.assign(GQ_T,{
  riimu:(K,h,D)=>D[0]<=D[2]&&D[0]<.08?gmRunes(gmTurn(K),D[2],D[1],D[0]):gmRunes(K,...D),
  riimukivi:(K,h,D)=>gmLong(K,D,gmRunestone.bind(null)),
  paasij:(K,h,D)=>{gmLong(K,D,gmPaasi);gmFoot(K,...D);},
  pilari:(K,h,D)=>gmPillar(K,...D),otsa:(K,h,D)=>gmLong(K,D,gmLintel),laki:(K,h,D)=>gmCrown(K,...D),laatta:(K,h,D)=>gmPave(K,...D),kallo:(K,h,D)=>gmSkull(K,...D),
  kivisarvi(K){K.lay=GM_L.kivi2;gmPole(K,[[0,-.68,0],[.05,-.2,0],[.02,.3,0],[-.16,.74,0]],.27,.03,12,4.4,16);for(const [y,q] of [[-.5,.27],[-.3,.245],[-.1,.215]])K.put(new THREE.TorusGeometry(q,.028,6,16),.03,y,0,Math.PI/2,0,0);},
  merkki:(K,h,D)=>gmRune(K,Math.round(K.r()*11),0,0,Math.max(.07,D[0]*.8),.11,D[2]),
  ketju:(K,h,D)=>gmChain(K,D[0]),
  lukko(K,h,D){const [w,H,d]=D,s=new THREE.Shape(),a=w/2,b=H/2,c=.17;s.moveTo(-a+c,-b);s.lineTo(a-c,-b);s.quadraticCurveTo(a,-b,a,-b+c);s.lineTo(a,b-.08);s.lineTo(a-.08,b);s.lineTo(-a+.08,b);s.lineTo(-a,b-.08);s.lineTo(-a,-b+c);s.quadraticCurveTo(-a,-b,-a+c,-b);const g=new THREE.ExtrudeGeometry(s,{depth:d-.06,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2,curveSegments:5});K.put(g,0,0,-(d-.06)/2);
    for(const z of [-1,1]){for(const x of [-1,1])for(const y of [-1,1])K.rivet(x*(a-.09),y*(b-.12),z*d/2,z>0?0:1,.035);K.bar(w*.96,.06,.02,0,b-.22,z*d/2);K.bar(w*.96,.06,.02,0,-b+.24,z*d/2);K.ring(.075,.02,0,-.16,z*(d/2+.005),0,0,0);K.bar(.045,.16,.02,0,-.27,z*(d/2+.002));}},
  lukkosanka(K,h,D){const w=D[0]*.42,L=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI;L.push([Math.cos(a)*w,Math.sin(a)*w*1.05+.04,0]);}gmPole(K,[[w,-.3,0],...L,[-w,-.3,0]],.06,.06,10,0,34);},
  /* v4.87 lautta (shore.js): kuoriutuneet tukit, punotut köydet, repeytynyt purje */
  lttukki(K,h,D){const [r,l,s]=D;K.lay=s%3?GM_L.puu+GM_V:GM_L.kaarna+GM_V;gmPole(K,[[0,-l/2,0],[.012*Math.sin(s),0,.012*Math.cos(s*2)],[0,l/2,0]],r*1.02,r*.95,13,s*1.7,26);K.lay=GM_L.puu;for(const e of [-1,1]){const g=new THREE.CircleGeometry(r*.93,14);K.put(g,0,e*(l/2+r*.02),0,-e*Math.PI/2,0,0);}},
  ltmasto(K,h,D){const [r,l,s]=D;K.lay=GM_L.puu+GM_V;gmPole(K,[[0,-l/2,0],[.01,0,.006],[0,l/2-.06,0]],r*1.1,r*.92,11,s*2.3,Math.max(8,l*9|0));for(let i=0;i<7;i++){const a=i/7*TAU,q=.08+K.r()*.2;K.put(new THREE.ConeGeometry(r*.34,q,4),Math.cos(a)*r*.55,l/2-.06+q*.42,Math.sin(a)*r*.55,(K.r()-.5)*.35,a,(K.r()-.5)*.35);}},
  ltkoysi(K){K.lay=GM_L.kangas;gmLash(K,0,-.02,0,'x',.165,3,.016);gmLash(K,.01,.09,0,'z',.075,2,.014);},
  ltpurje(K){K.lay=GM_L.kangas;const E=[[-.2,-1],[.95,-1.15],[1.25,.05],[.55,.35],[.72,1.02],[-.1,.9],[-.35,.1]],ed=a=>{let b=1;const x=Math.cos(a),z=Math.sin(a);for(let i=0;i<7;i++){const p=[E[i][0]-.35,E[i][1]+.1],q=[E[(i+1)%7][0]-.35,E[(i+1)%7][1]+.1],dx=q[0]-p[0],dz=q[1]-p[1],D=x*dz-z*dx;if(Math.abs(D)<1e-6)continue;const t=(p[0]*dz-p[1]*dx)/D,u=(p[0]*z-p[1]*x)/D;if(t>0&&u>=-.001&&u<=1.001)b=t;}return b;};
    gmSheet(K,56,16,(u,v)=>{const a=u*TAU,q=v*ed(a)*(1+.05*Math.sin(a*23)*v+.03*Math.sin(a*51)*v),x=.35+Math.cos(a)*q,z=-.1+Math.sin(a)*q;return [x,.13*(1-v*.75)+.045*Math.sin(x*6.5+z*2.2)*(.4+.6*v)+.028*Math.sin(z*9-x*3)+.02*mgN3(x*2.4,z*2.4,.7),z];},.012);},
  /* kyltti: kaksi lautaa, toinen nuolen muotoinen; harjalauta ja tolppa */
  kyltti(K,h,D){const [w,H,d]=D;for(const [y,s,q] of [[H*.255,1,.02],[-H*.255,-1,-.03]]){const a=w/2,b=H*.235,S=new THREE.Shape();S.moveTo(-a*s,-b);S.lineTo((a-.02)*s,-b*.96);S.lineTo((a+.14)*s,.01);S.lineTo((a-.03)*s,b);S.lineTo(-a*s,b*.94);S.lineTo((-a+.035)*s,.02);S.closePath();const g=new THREE.ExtrudeGeometry(S,{depth:d*.75,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:1}),u=K.r();K.put(g,0,y,-d*.4,0,0,q,L=>[u+L.x*.8,L.y*.5+.4]);}
    for(const x of [-.035,.035])for(const y of [H*.33,H*.18,-H*.18,-H*.33])K.rivet(x,y,d*.42,0,.012);},
  kylttiharja(K,h,D){const w=D[0];for(const s of [-1,1])K.board(w+.06,.022,.16,0,.012,s*.062,s*.62,0,0);gmPole(K,[[-w/2-.05,.062,0],[0,.066,0],[w/2+.05,.06,0]],.022,.02,7,2);},
  kylttitolppa(K,h){K.lay=GM_L.puu+GM_V;gmPole(K,[[0,-h/2-.12,0],[.012,0,.004],[0,h/2+.1,0]],.075,.058,11,2.6);K.lay=GM_L.kivi2;for(let i=0;i<6;i++){const a=i/6*TAU+.4,q=.07+K.r()*.05,g=mgFacet(THREE.IcosahedronGeometry,1,1,.35,.2,i+3);g.scale(q,q*.8,q);K.put(g,Math.cos(a)*.14,-h/2+.03,Math.sin(a)*.14,i,i*2,0);}K.lay=GM_L.kangas;gmLash(K,0,h/2-.09,0,'y',.066,4,.012);}
});
