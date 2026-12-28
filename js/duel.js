'use strict';
/* Hiidenmaa Online – duel.js (v4.90)
   ELOKUVAMAINEN TAISTELU (käyttäjä: "tosi hienot ne animaatiot, miten se miekkailee, ja hienoja efektejä, kun se osuu").
   Animaatiotilat Realistinen ja Elokuvamainen (gigaanim.js): isku lähtee jaloista ja lantiosta, käsi seuraa ja terä tulee viimeisenä. Terä kulkee aina yhdessä leikkaustasossa,
   reuna edellä. Neljä eri iskua vuorotellen, keihäällä pisto, nyrkeillä suorat, taisteluasento vihollisen lähellä. Samalla koodilla oma hahmo, muut pelaajat ja aseelliset olennot.
   VAIN ULKONÄKÖ: asento lasketaan anPose-kutsussa (piirron ajaksi) ja anRest palauttaa sen. Iskun hetki, vahinko, ulottuma ja kesto tulevat pelistä, ne luetaan mutta niitä ei muuteta.
   Terä on suoraan edessä täsmälleen pelin osumahetkellä. Osumassa terä pysähtyy hetkeksi vain kuvassa (hold) ja ottaa sitten ajan kiinni. */
const DU={st:new WeakMap(),L:[],cam:null,fr:-9,tr:0};
const duOn=()=>anK()>=.99,duFilm=()=>anK()>1.2;
/* Leikkaukset rungon koordinaateissa (oikea −x, vasen +x, eteen +z, olkapää y 1,48).
   N = leikkaustason akseli, a = terän kulma [nosto, loppu] (0 = osuma, terä eteen), h = oikea käsi [nosto, osuma, loppu], l = vapaa vasen käsi samoissa kohdissa,
   B = keho [kierto, nojaus eteen, kallistus, polvet, siirto eteen, askel] samoissa kohdissa. two = vapaa käsi tarttuu kahvaan. */
const DU_C={
  R:{N:[.65,.76,0],a:[-2.3,1.72],h:[[-.5,1.7,-.1],[-.1,1.3,.57],[.02,1.08,.38]],l:[[.22,1.32,.42],[.42,1.12,.08],[.46,1.06,-.1]],B:[[-.6,-.07,.05,.05,-.05,0],[.14,.15,-.03,.1,.1,1],[.5,.2,-.07,.13,.13,1]]},
  L:{N:[.65,-.76,0],a:[-2.2,1.78],h:[[.08,1.5,.28],[-.2,1.28,.6],[-.58,1.08,.26]],l:[[.4,1.16,.2],[.36,1.1,-.02],[.44,1.12,-.12]],B:[[.52,-.04,-.05,.06,-.04,0],[-.06,.14,.03,.1,.1,1],[-.46,.17,.07,.12,.12,1]]},
  O:{N:[1,0,0],a:[-2.45,1.0],h:[[-.14,1.9,.0],[-.1,1.32,.58],[-.06,1.04,.46]],l:[[.2,1.8,.1],[.12,1.25,.45],[.1,1,.36]],two:1,B:[[-.16,-.16,0,.02,-.07,0],[.02,.22,0,.13,.14,1.3],[.05,.34,0,.19,.18,1.3]]},
  H:{N:[.14,-1,0],a:[-2.05,1.7],h:[[.06,1.36,.34],[-.2,1.32,.6],[-.62,1.26,.2]],l:[[.42,1.14,.16],[.4,1.1,-.06],[.44,1.14,-.16]],B:[[.62,.02,-.03,.09,-.04,0],[-.04,.1,.02,.12,.1,1],[-.58,.1,.05,.12,.11,1]]},
  T:{h:[[-.4,1.14,-.22],[-.14,1.3,.56],[-.12,1.3,.58]],l:[[.22,1.24,.3],[.44,1.1,.0],[.46,1.08,-.06]],shaft:1,B:[[-.66,-.02,.02,.09,-.09,0],[.28,.2,-.02,.14,.17,1.5],[.34,.22,-.02,.15,.18,1.5]]},
  P:{h:[[-.3,1.28,.06],[-.05,1.44,.62],[-.02,1.42,.64]],l:[[.17,1.38,.32],[.2,1.34,.24],[.2,1.34,.22]],fist:1,B:[[-.42,-.02,.02,.06,-.03,0],[.38,.12,-.02,.08,.08,.8],[.42,.13,-.02,.08,.09,.8]]},
  S:{h:[[-.2,1.86,.08],[-.16,1.2,.6],[-.14,.98,.5]],l:[[.2,1.86,.08],[.16,1.2,.6],[.14,.98,.5]],fist:1,B:[[-.05,-.2,0,.02,-.06,0],[0,.26,0,.12,.12,1.2],[0,.38,0,.18,.15,1.2]]},   /* kivivartija: molemmat nyrkit ylhäältä */
  J:{h:[[-.17,1.38,.32],[-.2,1.34,.24],[-.2,1.34,.22]],l:[[.3,1.28,.06],[.05,1.44,.62],[.02,1.42,.64]],fist:1,B:[[.36,-.02,-.02,.06,-.03,0],[-.34,.12,.02,.08,.08,.8],[-.38,.13,.02,.08,.09,.8]]},
  K:{tool:1,B:[[-.3,-.1,.03,.03,-.04,0],[.08,.2,-.02,.11,.05,.3],[.2,.27,-.04,.15,.07,.3]]},
  M:{tool:1,B:[[.3,-.1,-.03,.03,-.04,0],[-.08,.2,.02,.11,.05,.3],[-.2,.27,.04,.15,.07,.3]]}};
/* taisteluasento: ase edessä, jalat erillään, kylki viholliseen */
const DU_G={h:[-.27,1.1,.37],d:[.16,.6,.78],l:[.27,1.16,.32],B:[-.26,.06,0,.065,0,0]},DU_GT={h:[-.2,1.08,.1],d:[.4,.1,.9],l:[-.04,1.12,.42],B:[-.42,.07,0,.08,0,0]},DU_GF={h:[-.16,1.34,.32],d:[0,0,1],l:[.17,1.38,.36],B:[-.18,.07,0,.06,0,0]};
const _d1=new V3(),_d2=new V3(),_d3=new V3(),_d4=new V3(),_dA=new V3(),_dB=new V3(),_dC=new V3(),_dX=new V3(),_dY=new V3(),_dZ=new V3(),_dH=new V3(),_dL=new V3(),_dM=new THREE.Matrix4(),_dQ=new THREE.Quaternion(),_dQ1=new THREE.Quaternion(),_dQ2=new THREE.Quaternion(),_dP=new THREE.Quaternion();
/* asento terän suunnasta d ja reunan kulkusuunnasta b (terä +z, reuna −y) */
function duBasis(q,d,b){_dZ.copy(d).normalize();_dY.copy(b).addScaledVector(_dZ,-b.dot(_dZ));if(_dY.lengthSq()<1e-6)_dY.set(0,-1,.01);_dY.normalize().negate();_dX.crossVectors(_dY,_dZ).normalize();_dY.crossVectors(_dZ,_dX);return q.setFromRotationMatrix(_dM.makeBasis(_dX,_dY,_dZ));}
for(const k in DU_C){const c=DU_C[k];if(c.N){c.n=new V3().fromArray(c.N).normalize();c.q0=duBasis(new THREE.Quaternion(),_d1.set(0,.05,1),_d2.crossVectors(c.n,_d3.set(0,0,1)));}for(let i=0;i<3;i++)if(c.h){c.h[i]=new V3().fromArray(c.h[i]);c.l[i]=new V3().fromArray(c.l[i]);}}
for(const g of [DU_G,DU_GT,DU_GF]){g.h=new V3().fromArray(g.h);g.l=new V3().fromArray(g.l);g.q=duBasis(new THREE.Quaternion(),_d1.fromArray(g.d),_d2.set(0,-1,.35));}
const duBlade=(q,c,a)=>q.setFromAxisAngle(c.n,a).multiply(c.q0);
/* kahden luun taivutus: T = kohde rungon koordinaateissa, sg −1 käsi (kyynärvarsi eteen), 1 jalka (sääri taakse), p* = nivelen suunta */
function duIk(j,e,T,a,b,sg,px,py,pz,w){const V=_d1.copy(T).sub(j.position),L=V.length()||1e-4,d=clamp(L,Math.abs(a-b)+.12*a,(a+b)*.996),D=_d2.copy(V).divideScalar(L),n=_d3.set(px,py,pz);n.addScaledVector(D,-n.dot(D));if(n.lengthSq()<1e-5)n.set(0,.02,1).addScaledVector(D,-D.z-.02*D.y);n.normalize();
  const c=clamp((a*a+d*d-b*b)/(2*a*d),-1,1),U=_d4.copy(D).multiplyScalar(c).addScaledVector(n,Math.sqrt(1-c*c)),f=Math.PI-Math.acos(clamp((a*a+b*b-d*d)/(2*a*b),-1,1));
  _dY.copy(U).negate();_dZ.copy(D).addScaledVector(U,-D.dot(U));if(_dZ.lengthSq()<1e-7)_dZ.copy(n).negate();_dZ.normalize().multiplyScalar(-sg);_dX.crossVectors(_dY,_dZ).normalize();_dQ.setFromRotationMatrix(_dM.makeBasis(_dX,_dY,_dZ));
  anSave(j);anSave(e);j.quaternion.slerp(_dQ,w);e.rotation.x=lerp(e.rotation.x,sg*f,w);}
function duState(f){let s=DU.st.get(f);if(!s)DU.st.set(f,s={t:playTime,key:null,c:null,n:0,nt:-9,pt:0,hold:0,hit:0,w:0,lw:0,gw:0,cb:0,r:1,sd:anR()*9,H:new V3(),Q:new THREE.Quaternion(),L:new V3(),B:[0,0,0,0,0,0],H0:new V3(),Q0:new THREE.Quaternion(),L0:new V3(),B0:[0,0,0,0,0,0],gl:0,gr:0,gt:0,fr:-9});return s;}
const duKind=A=>A.big?'S':A.p2?(A.sd<0?'K':'M'):A.id==='keihas'?'T':!A.held?(A.off||A.sd<0?'P':'J'):null;
/* hetki t iskussa → käsi, terä, vasen käsi ja keho. Nosto päättyy tw, osuma A.hit, loppu tf. Palauttaa vaiheen 0 nosto, 1 isku, 2 loppu, 3 paluu */
function duAt(s,c,t,A,H,Q,L,B,R){const tw=A.hit*(A.fast?.35:.53),fl=Math.min(.17,(A.dur-A.hit)*.42),tf=A.hit+fl;let ph,u,v;
  if(t<tw){ph=0;u=clamp(t/tw,0,1);v=1-(1-u)*(1-u)*(1-u*.6);if(H&&c.h){H.lerpVectors(s.H0,c.h[0],v);H.y+=.05*Math.sin(v*Math.PI);H.z+=.06*Math.sin(v*Math.PI);}if(Q&&c.n){duBlade(_dQ1,c,c.a[0]);Q.copy(s.Q0).slerp(_dQ1,v);}if(L&&c.l)L.lerpVectors(s.L0,c.l[0],v);if(B)for(let i=0;i<6;i++)B[i]=lerp(s.B0[i],c.B[0][i],v);}
  else if(t<A.hit){ph=1;u=(t-tw)/(A.hit-tw);v=Math.pow(u,1.45);const w=Math.pow(u,2.3),b=sstep(0,.86,u);if(H&&c.h)H.lerpVectors(c.h[0],c.h[1],v);if(Q&&c.n)duBlade(Q,c,c.a[0]*(1-w));if(L&&c.l)L.lerpVectors(c.l[0],c.l[1],b);if(B)for(let i=0;i<6;i++)B[i]=lerp(c.B[0][i],c.B[1][i],b);}
  else{u=Math.min(1,(t-A.hit)/fl);ph=t<tf?2:3;v=1-Math.pow(1-u,2.2);if(H&&c.h)H.lerpVectors(c.h[1],c.h[2],v);if(Q&&c.n)duBlade(Q,c,c.a[1]*v);if(L&&c.l)L.lerpVectors(c.l[1],c.l[2],v);if(B)for(let i=0;i<6;i++)B[i]=lerp(c.B[1][i],c.B[2][i],v);}
  if(Q&&c.shaft){const p=(A.p||0)+.02+(R?R[1]:0),yw=R?R[0]:0,cp=Math.cos(p);/* kehon kierto ja nojaus kumotaan: kärki menee sinne, minne peli tähtää */duBasis(Q,_d1.set(-Math.sin(yw)*cp,Math.sin(p),Math.cos(yw)*cp),_d2.set(0,-1,.2));if(ph===0){_dQ1.copy(Q);Q.copy(s.Q0).slerp(_dQ1,v);}if(H&&ph>0)H.y+=.45*Math.sin(A.p||0)*(ph===1?v:1);}
  return ph;}
/* joka piirto ennen kehon kallistusta: missä kohtaa iskua ollaan. I.sw = {key,t,dur,hit,sd,id,held,off,p2,p,fast}, I.ready 0–1 = vihollinen lähellä */
function duStep(f,I,K,dt){const s=duState(f),A=I.sw,g=I.sp2?DU_GT:I.fist?DU_GF:DU_G;s.fr=AN.fr;s.I=I;DU.L.push(s);s.g=g;const gap=playTime-s.t>.4;s.t=playTime;if(gap){s.w=s.lw=s.gw=0;s.c=null;s.key=null;s.r=1;for(let i=0;i<6;i++)s.B[i]=0;}
  if(A&&s.key!==A.key){s.key=A.key;s.n=playTime-s.nt<1.15?s.n+1:0;const k=duKind(A);s.k=k||(A.sd<0?(s.n>>1&1?'O':'R'):(s.n>>1&1?'H':'L'));s.c=DU_C[s.k];s.pt=A.t;s.hold=0;s.hit=0;s.r=0;s.first=1;s.B0=s.B.slice();s.A=Object.assign({},A);}
  const c=s.c;let B=null;
  if(A){s.nt=playTime;s.pt=s.hold>0?Math.min(A.t,s.pt+dt*.12):Math.min(A.t,s.pt+dt*2.6);if(s.hold>0)s.hold-=dt;}else if(c&&s.r<1)s.pt+=dt;
  s.cb=lerp(s.cb,(I.ready||playTime-s.nt<1.6)&&!I.busy?1:0,1-Math.exp(-dt*(s.cb<.5?7:3.4)));
  if(c&&s.r<1){B=_dBv;const ph=duAt(s,c,s.pt,s.A,null,null,null,B);s.ph=ph;if(ph===3)s.r=Math.min(1,s.r+dt/(c.fist?.3:.46));if(s.r>=1)s.c=c.tool?null:c;const q=sstep5(s.r);for(let i=0;i<6;i++)B[i]=lerp(B[i],g.B[i]*s.cb,q);}else{B=_dBv;for(let i=0;i<6;i++)B[i]=g.B[i]*s.cb;}
  const mv=sstep(.7,2.2,I.sp),kk=c&&s.r<1?1:14,e=kk===1?1:1-Math.exp(-dt*kk);for(let i=0;i<6;i++)s.B[i]=lerp(s.B[i],B[i],e);s.mv=mv;
  const m=(K>1.2?1.1:.85),r=s.R||(s.R=[0,0,0,0,0,0]);r[0]=s.B[0]*m*(1-.35*mv);r[1]=s.B[1]*m*(1-.3*mv);r[2]=s.B[2]*m;r[3]=s.B[3]*(1-.6*mv);r[4]=s.B[4]*(1-mv);r[5]=s.B[5]*(1-mv);return r;}
const _dBv=[0,0,0,0,0,0];
/* kallistuksen jälkeen: jalat maahan, käsi ja ase. N = runko (rig tai g) */
function duLimbs(f,N,I,K,dt){const s=duState(f),S=f.s||1,c=s.c,sw=!!c&&s.r<1,mv=s.mv,Bg=s.R;
  /* jalat: vasen edessä, oikea takana; askel iskuun ja takaisin. Liikkeessä jalat kävelevät itse. */
  const lt=(sw||s.cb>.05)&&!I.air&&!I.sit&&!I.crouch?(1-mv)*Math.max(sw&&!c.tool?1:0,sw?.75:0,s.cb):0;s.lw=lerp(s.lw,lt,1-Math.exp(-dt*(lt>s.lw?20:12)));
  if(s.lw>.02&&f.kneeL){const sn=Math.sin(I.yaw),cs=Math.cos(I.yaw),a=f.kneeL.position.length(),st=clamp(Bg[5],0,1.5),pu=s.lp||0,up=clamp(Math.abs(st-pu)*9*Math.min(1,.016/Math.max(dt,.004)),0,1);s.lp=st;s.up=lerp(s.up||0,up,1-Math.exp(-dt*24));
    if((s.gt-=dt)<=0||s.gx===undefined){s.gt=.1;const g=(z,x)=>{const X=I.x+cs*x+sn*z,Z=I.z-sn*x+cs*z,h=I.dun?groundAt(X,Z,.03,I.y+.35):Math.max(terrainH(X,Z),groundAt(X,Z,.03,I.y+.35));return clamp(h-I.y,-.3*S,.3*S);};s.gx=1;s.gl=I.near?g(.26*S,.15*S):0;s.gr=I.near?g(-.24*S,-.17*S):0;}
    N.updateWorldMatrix(true,false);for(const [leg,kn] of [[f.legL,f.kneeL],[f.legR,f.kneeR]]){const front=leg.position.x>0,z=(front?.19+.2*st:-.24+.03*st)*S,x=(front?.15:-.17)*S,y=I.y+(front?s.gl:s.gr)+(front?.09*s.up*S:Math.max(0,Bg[0])*.05*S);_dH.set(I.x+cs*x+sn*z,y,I.z-sn*x+cs*z);N.worldToLocal(_dH);duIk(leg,kn,_dH,a,a,1,front?.18:-.32,.05,1,s.lw);}}
  if(c&&c.tool&&sw||I.busy){s.w=0;return;}
  /* kädet ja ase */
  const run=sstep(3.4,5.6,I.sp),gw=s.cb*(1-run)*(1-.3*mv),w1=sw?1:0;if(sw&&s.first){/* nosto alkaa siitä, missä käsi ja ase juuri nyt ovat */
    s.first=0;const k=s.w;f.armR.updateMatrix();duHandPos(f.armR,f.elbowR,f.hand,_dA);duHandPos(f.armL,f.elbowL,f.handL,_dB);if(I.held){_dP.copy(f.armR.quaternion).multiply(f.elbowR.quaternion).multiply(f.hand.quaternion);if(!I.grp)_dP.multiply(I.held.quaternion);}else _dP.copy(s.g.q);
    if(k>.02){s.H0.copy(_dA.divideScalar(S)).lerp(s.H,k);s.L0.copy(_dB.divideScalar(S)).lerp(s.L,k);s.Q0.copy(_dP).slerp(s.Q,k);}else{s.H0.copy(_dA).divideScalar(S);s.L0.copy(_dB).divideScalar(S);s.Q0.copy(_dP);}s.w=1;}
  const t=playTime+s.sd,br=Math.sin(t*2.1);_dA.copy(s.g.h);_dA.y+=.012*br;_dA.x+=.01*Math.sin(t*1.3);_dB.copy(s.g.l);_dB.y+=.012*Math.sin(t*2.1+.6);_dQ2.copy(s.g.q);_dQ1.setFromAxisAngle(_d1.set(0,1,0),.05*Math.sin(t*1.1));_dQ2.premultiply(_dQ1);
  if(mv>.02){const p=I.ph||0;_dA.y+=.03*mv*Math.abs(Math.sin(p));_dA.z+=.04*mv*Math.sin(p);_dB.z-=.05*mv*Math.sin(p);}
  let two=0;if(sw){const ph=duAt(s,c,s.pt,s.A,s.H,s.Q,s.L,null,Bg),q=sstep5(s.r);if(c.fist)s.Q.copy(s.g.q);if(ph===3||s.r>0){s.H.lerp(_dA,q);s.H.y+=.05*Math.sin(q*Math.PI);s.Q.slerp(_dQ2,q);s.L.lerp(_dB,q);}{const u=s.pt/s.A.hit;two=c.two?(ph===0?sstep(0,.85,u/.53):1-q):c.shaft?(ph===0?1:ph===1?1-sstep(.56,.82,u):q):0;}
    if(s.hold>0){const j=s.hold*.22;s.H.x+=Math.sin(t*190)*j;s.H.y+=Math.sin(t*163)*j;}s.w=1;}
  else{const e=1-Math.exp(-dt*16);s.H.lerp(_dA,s.w<.02?1:e);s.Q.slerp(_dQ2,s.w<.02?1:e);s.L.lerp(_dB,s.w<.02?1:e);s.w=lerp(s.w,gw,1-Math.exp(-dt*(gw>s.w?9:7)));if(I.sp2)two=1;}
  if(!isFinite(s.H.x+s.Q.x+s.L.x+s.w)){DU.st.delete(f);return;}
  if(s.w<.01)return;const a=.35*S,b=.33*S,up=clamp((s.H.y-1.42)*2.6,0,1);
  _dH.copy(s.H).multiplyScalar(S);duReach(f.armR.position,_dH,(a+b)*.99);duIk(f.armR,f.elbowR,_dH,a,b,-1,lerp(-.75,-.7,up),lerp(-1,.35,up),lerp(.1,.65,up),s.w);
  if(I.held&&!I.noAim){const h=I.grp?f.hand:I.held;anSave(h);_dP.copy(f.armR.quaternion).multiply(f.elbowR.quaternion);if(!I.grp)_dP.multiply(f.hand.quaternion);_dP.invert().multiply(s.Q);
    if(!I.grp&&h.position.lengthSq()>1e-6){/* ote on varren keskellä (keihäs): kiinnityskohta pysyy kämmenessä */_dC.copy(h.position).applyQuaternion(_dQ.copy(h.quaternion).invert());s.gz=_dC.z;h.quaternion.slerp(_dP,s.w);h.position.copy(_dC.applyQuaternion(h.quaternion));}else{s.gz=0;h.quaternion.slerp(_dP,s.w);}}
  if(!I.off){const lw=s.w*(sw?1:.85);_dL.copy(s.L).multiplyScalar(S);if(two>.01&&I.held&&!I.off){_dC.set(0,0,(c&&sw&&c.two?-.1:.34)*S).applyQuaternion(s.Q).add(_dH);_dL.lerp(_dC,two);}duReach(f.armL.position,_dL,(a+b)*.99);duIk(f.armL,f.elbowL,_dL,a,b,-1,.8,-.9,.15,lw);}
  else if(I.shield&&s.cb>.02&&!sw){const k=s.cb*(1-run)*.75;anSave(f.armL);anSave(f.elbowL);f.armL.rotation.x=lerp(f.armL.rotation.x,-.58,k);f.armL.rotation.z=lerp(f.armL.rotation.z,-.45,k);f.elbowL.rotation.x=lerp(f.elbowL.rotation.x,-1.1,k);}
  /* vana: terän kaari lasketaan ajasta, joten se on pyöreä myös matalalla ruutunopeudella */
  if(sw&&I.held&&(c.n||c.shaft)&&s.pt>s.A.hit*.56&&s.pt<s.A.hit+.15&&(FT.on||duFilm()))duTrail(f,N,I,s,c,dt);else s.tt=null;}
function duReach(sh,p,m){_d1.copy(p).sub(sh);const l=_d1.length();if(l>m)p.copy(sh).addScaledVector(_d1,m/l);}
function duHandPos(arm,el,hand,o){return o.copy(hand.position).applyQuaternion(el.quaternion).add(el.position).applyQuaternion(arm.quaternion).add(arm.position);}
function duTrail(f,N,I,s,c,dt){const S=f.s||1,t1=s.pt,t0=Math.max(s.A.hit*.56,s.tt==null?t1-.012:s.tt),n=clamp(Math.ceil((t1-t0)/.011),1,7),len=I.len||ftBlade(I.held)[0]+(s.gz||0),C=FT_WC(I.id),l=FT.on?.35+.65*gaL():.6,al=(FT.on?.5:.34)*(duFilm()?1.15:.85);N.updateWorldMatrix(true,false);
  for(let i=1;i<=n;i++){const t=lerp(t0,t1,i/n);duAt(s,c,t,s.A,_dA,_dQ1,null,null,s.R);_dA.multiplyScalar(S);duReach(f.armR.position,_dA,.675*S);_dB.set(0,0,1).applyQuaternion(_dQ1);_dC.copy(_dA).addScaledVector(_dB,len*S*(c.shaft?.86:.4)).applyMatrix4(N.matrixWorld);_dA.addScaledVector(_dB,len*S*1.01).applyMatrix4(N.matrixWorld);
    ftTrail(f,_dC,_dA,[C[0]*l,C[1]*l,C[2]*l],al,c.shaft?.12:.2);const e=FT.tr.get(f);if(e&&e.p.length)e.p[e.p.length-1].t=(t1-t)*.9;}s.tt=t1;DU.tr=1;}
/* iskeekö tämä hahmo nyt duel-asennolla (gigafight.js: ei toista vanaa) */
const duOwn=f=>{const s=DU.st.get(f);return !!s&&duOn()&&s.fr>=AN.fr-1&&!!s.c&&!s.c.tool;};

/* ================= OSUMA ================= */
/* effects.js bleed kutsuu jokaisella koneella, joten sama näkyy muille pelaajille ilman verkkoviestejä. Etsitään lyöjä: isku kesken, lähellä ja oikeassa suunnassa. */
function duHit(x,y,z,kind,size,dmg){if(!duOn()||!DU.L.length)return;let b=null,bd=1e9;for(const s of DU.L){if(s.hit||!s.c||s.r>0||s.fr<AN.fr-1||s.I.mob&&dist2(x,z,P.pos.x,P.pos.z)>2)continue;const t=s.key&&s.key.t!=null?s.key.t:s.pt;if(t<s.A.hit-.07||t>s.A.hit+.22)continue;const I=s.I,dx=x-I.x,dz=z-I.z,d=Math.hypot(dx,dz);if(d>4+size||d>1&&(dx*Math.sin(I.yaw)+dz*Math.cos(I.yaw))/d<.3)continue;if(d<bd){bd=d;b=s;}}
  if(!b)return;const s=b,I=s.I,c=s.c,q=clamp(.45+dmg*.016,.5,1.4),F=duFilm();s.hit=1;s.hold=(F?.075:.04)*Math.min(1.15,.7+q*.4);if(I.me){DU.hitT=playTime;duKick((F?1:.4)*q,c);}
  if(c.tool||c.fist||!FT.on&&!F)return;
  /* leikkausjälki: kapea valokaari terän kulkusuuntaan osuman kohdalla */
  const sn=Math.sin(I.yaw),cs=Math.cos(I.yaw),M=_dA;if(c.n)M.crossVectors(c.n,_d1.set(0,0,1));else M.set(0,0,1);const mx=M.x,mz=M.z;M.set(mx*cs+mz*sn,M.y,-mx*sn+mz*cs).normalize();const C=FT_WC(I.id),l=.55+.45*gaL(),w=.5+.5*q;
  duSlash(x-sn*size*.5,y,z-cs*size*.5,M,(.5+size*.55)*w,[lerp(C[0],1,.45)*l,lerp(C[1],1,.45)*l,lerp(C[2],1,.45)*l],F?.95:.6,sn,cs);
  if(!FT.on)return;const B=+(SET.blood??1);
  if(kind==='blood'&&B)for(let i=0;i<ftN(9*q*B);i++){const v=gfN(1.6,5.2)*q;gp({x:x-sn*size*.3,y:y+gfN(-.08,.12),z:z-cs*size*.3,vx:M.x*v+sn*gfN(.2,1.4)+gfN(-.5,.5),vy:M.y*v*.5+gfN(.5,2.4),vz:M.z*v+cs*gfN(.2,1.4)+gfN(-.5,.5),life:gfN(.5,1),s:gfN(.03,.062),c:[.34*(.4+.6*gaL()),.014,.012],a:1,k:10,gr:11,in:0});}
  else if(kind!=='sap'&&kind!=='mist')ftSparks(x-sn*size*.5,y,z-cs*size*.5,7*q,5.5,FT_WC(I.id),{dx:M.x*.7,dz:M.z*.7,up:M.y*2});
  if(F&&c.two)ftWave(x,y,z,1.1*q,.35,.22);}
function duSlash(x,y,z,M,L,c,al,sn,cs){if(FT.tr.size>=FT_TR-2)return;const p=[],n=12,T=.17;for(let i=0;i<=n;i++){const u=i/n*2-1,b=.16*L*(1-u*u);p.push({a:new V3(x+M.x*u*L+sn*-b,y+M.y*u*L,z+M.z*u*L+cs*-b),b:null,t:T*.5*(1-i/n)});}for(const e of p)e.b=e.a;FT.tr.set({},{p,c,a:al,T,cam:.055,live:2});DU.tr=1;}
/* oma osuma tuntuu kamerassa: pieni nykäys iskun suuntaan ja kiristys kohti. Vain kuva: tähtäys lasketaan ilman tätä (AN.cam palautetaan). */
function duKick(k,c){const n=c.n;DU.cam={t:0,k:Math.min(1.5,k),y:n?-n.y:0,x:n?n.x:.4,z:(DU.cam&&DU.cam.z)||0};}
function duCam(dt){const C=DU.cam;if(!C)return;C.t+=dt;if(C.t>.42||P.drawing||P.dead){DU.cam=null;return;}const e=C.k*Math.exp(-C.t*9)*Math.sin(Math.min(1,C.t*22)*Math.PI/2);if(!AN.cam)AN.cam=[camera.position.y,camera.quaternion.clone()];camera.quaternion.multiply(_aq.setFromEuler(_aE.set(-.0085*C.x*e,.011*C.y*e,.012*C.y*e*Math.cos(C.t*16),'XYZ')));
  if(duFilm()&&(C.kill||C.k>.8)){AN.cam[2]=camera.fov;camera.fov-=(C.kill?4.2:1.5)*e/Math.max(.6,C.k);camera.updateProjectionMatrix();}camera.updateMatrixWorld();}
/* viimeinen isku: pidempi pysähdys ja kiristys (gigaanim.js, kun olento on juuri kaatunut) */
function duKill(m){if(!duOn()||playTime-(DU.hitT??-9)>.25||P.dead||dist2(m.pos.x,m.pos.z,P.pos.x,P.pos.z)>30)return;const s=DU.st.get(fig);if(!s||!s.c)return;s.hold=Math.max(s.hold,duFilm()?.12:.06);if(DU.cam){DU.cam.kill=1;DU.cam.k=Math.max(DU.cam.k,duFilm()?1.25:.5);}}

/* ================= KUKA LYÖ ================= */
/* onko vihollinen lähellä (taisteluasento): lasketaan 5 kertaa sekunnissa */
function duFoe(o,x,z,r){if((o._dF=(o._dF||0)-1)>0)return o._dR;o._dF=12;let b=0;for(const m of mobs)if(!m.dead&&!!m.dun===!!P.inDun&&m.born===undefined&&(m.state==='chase'||m.def.ai==='boss'&&m.state!=='sleep'||m.def.ai==='rboss'&&m.state!=='sleep')&&dist2(m.pos.x,m.pos.z,x,z)<r*r){b=1;break;}return o._dR=b;}
function duPlayer(I){const w=P.atk&&P.atk.w,it=heldId?ITEMS[heldId]:null,off=equipped('offhand'),wp=!!it&&it.cat==='weapon'&&!P.drawing,tool=wp&&(it.chop||it.pick)&&!off;I.held=wp?heldMesh:null;I.id=heldId;I.off=!!off;I.shield=!!off&&(ITEMS[off.id]||{}).cat==='shield';I.sp2=heldId==='keihas';I.fist=!heldId;I.crouch=P.crouchK>.35;I.sp=I.v||0;
  I.busy=!!(P.drawing||P.drawK>.05||P.blocking||P.blockK>.3||P.work||P.carve||P.insp||P.sit||P.gripK>.3&&!P.atk||it&&!wp&&!(P.atk&&P.atk.w&&P.atk.w.dmg)||typeof FS!=='undefined'&&FS.st&&FS.st!=='idle'||tool&&!P.atk||P.chopW>.05||state==='ui'&&!P.atk);
  if(P.atk&&w&&w.dmg&&!P.drawing&&!P.work)I.sw={key:P.atk,t:P.atk.t,dur:P.atk.dur,hit:P.atk.hitAt,sd:P.atk.side||1,id:w.id,held:wp,off:I.off,p2:tool?1:0,p:P.atk.aimP||0};if(I.sw)I.busy=false;if(I.sw&&tool)I.held=null;I.ready=(wp||P.atk)&&!tool&&duFoe(DU,P.pos.x,P.pos.z,9)?1:0;return I;}
function duOther(o,I,fl){const it=o.heldId?ITEMS[o.heldId]:null,A=o.sg,wp=!!it&&it.cat==='weapon',tool=wp&&(it.chop||it.pick)&&!o.off;I.held=wp?o.held:null;I.id=o.heldId;I.off=!!o.off;I.shield=!!o.off&&(ITEMS[o.offId||o.off]||{}).cat==='shield';I.sp2=o.heldId==='keihas';I.fist=!o.heldId;I.crouch=(o.cK||0)>.35;I.sp=I.v||0;I.busy=!!(fl&(4|1024|32768)||o.ins||(o.bK||0)>.3||it&&!wp&&!A||tool&&!A);
  if(A&&!I.busy)I.sw={key:A,t:A.t,dur:A.dur,hit:A.hit,sd:A.sd,id:o.heldId,held:wp,off:I.off,p2:tool?1:0,p:A.p||0};if(I.sw&&tool)I.held=null;I.ready=wp&&!tool&&duFoe(o,I.x,I.z,9)?1:0;return I;}
/* aseellinen kaksijalkainen: ase nousee, kun kohde on ulottuvilla, ja isku jatkuu loppuun asti (pelissä käsi hyppäsi yhdessä ruudussa) */
const DU_WPN={kalmo:.72,hiisi:.7,ylimys:1.05};   /* aseen pituus olennon koossa 1; muut lyövät nyrkeillä */
/* etäisyys lähimpään pelaajaan (moninpelissä myös muut) */
function duNear(m){let d=dist2(m.pos.x,m.pos.z,P.pos.x,P.pos.z);if(typeof NP!=='undefined')for(const o of NP.values()){const g=o.f.g;if(g.visible&&!o.dD)d=Math.min(d,dist2(m.pos.x,m.pos.z,g.position.x,g.position.z));}return Math.sqrt(d);}
function duMob(m,I,dt){const f=m.f;if(!f.elbowR||!f.kneeL||m.archer||f.o&&!f.hand)return false;const w=DU_WPN[m.type]||0;let A=m._ds;if(m.wind>0){if(!A||A.t>MOB_WIND+.05)A=m._ds={t:0,dur:.72,hit:MOB_WIND,sd:(m._dn=-(m._dn||1)),fast:1};A.t=MOB_WIND-m.wind;}else if(A){A.t=Math.max(A.t+dt,MOB_WIND);if(A.t>=A.dur)A=m._ds=null;}
  I.mob=1;I.held=w?f.hand:null;I.grp=1;I.id=m.type;I.len=w;I.sp=I.v||0;I.fist=!w;const d=m.state==='chase'?duNear(m):99;I.ready=d<4.2||A?1:0;if(A)I.sw={key:A,t:A.t,dur:A.dur,hit:A.hit,sd:A.sd,id:'',held:w,off:false,p2:0,p:0,fast:1,big:w?0:1};I.busy=false;return !!(A||I.ready||DU.st.get(f)&&DU.st.get(f).w>.01);}
/* ruudun alku ja loppu (gigaanim.js anPose): vanat päivittyvät samassa ruudussa, ja ilman Gigaa tämä myös vanhentaa ne */
function duBegin(){DU.dt=clamp(playTime-(DU.t??playTime),0,.1);DU.t=playTime;DU.L.length=0;}
function duEnd(on){if(on&&DU.cam)duCam(DU.dt);if(FT.on){if(DU.tr)ftTrailTick(0);}else if(FT.tr.size||FT.tm&&FT.tm.visible){if(!on)FT.tr.clear();else GP.U.uFog.value.set(scene.fog.near+(scene.fog.far-scene.fog.near)*.25,scene.fog.far);ftTrailTick(DU.dt||0);}DU.tr=0;}
