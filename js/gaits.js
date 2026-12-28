'use strict';
/* Hiidenmaa Online – gaits.js (v4.90)
   NELIJALKAISTEN ASKELLAJIT (käyttäjä: "katsopas nelijalkaisten eläinten animaatiot vielä vähän realistisemmaksi ja niitä eri animaatiomoodeja").
   1) gtBase = kaikilla grafiikoilla: käynti (neljä tahtia), ravi (ristikkäiset jalat) ja laukka (takajalat ensin, ilmavaihe) vaihtuvat vauhdin ja eläimen koon mukaan. Tassu pysyy paikallaan maassa niin kauan
      kuin se kantaa painoa, koska askeleen pituus lasketaan vauhdista. Vain jalkojen kulmat – runko, pää ja osumakohdat pysyvät pelin omilla paikoillaan.
   2) gtQuad = animaatioasetus (Hillitty, Realistinen, Elokuvamainen): lisäksi rungon paino, laukan keinunta, rinteen kallistus, jalat maan muodon mukaan, niskan vastaliike, katse, hyökkäyksen ponnistus ja
      seisova eläin, joka hengittää. Lisätään vain piirron ajaksi (gigaanim.js anSave/anRest), joten peli ja verkko eivät näe sitä.
   Ei satunnaislukuja pelin arvonnasta, ei verkkoviestejä: jokainen kone laskee askeleet paikoista, jotka se jo tietää. */
/* jalat: 0 etu −x, 1 etu +x, 2 taka −x, 3 taka +x; vaihe-erot, tuen osuus, askelväli (s) ja nosto: käynti, ravi, laukka */
const GT_OF=[[.25,.75,0,.5],[.5,1,0,.5],[.46,.58,.02,.13]],GT_DU=[.64,.46,.30],GT_T=[1,.64,.5],GT_L=[.13,.21,.33],GT_UP=[.52,2.5],GT_DN=[.38,1.8],GT_NR=30;
const _gtL=[0,0,0,0];
function gtRig(f){if(f._gt!==undefined)return f._gt;f._gt=null;if(!f.animal||!f.legs||f.legs.length!==4)return null;const Q=[];for(const l of f.legs){const kn=l.userData.knee;if(!kn)return null;const a=Math.abs(kn.position.y);Q.push({l,kn,a,b:Math.max(.04,l.position.y-a),h:l.position.y,x:l.position.x,z:l.position.z,sg:l.userData.front?1:-1});}
  const h=Q[0].h;return f._gt={Q,h,len:Q[0].z-Q[2].z,ph:(h*7.31+f.legs[0].id*.618)%1,sd:(f.legs[0].id*.7548)%1*40,gi:0,gm:0,A:0,R:0,T:1,L:0,du:.64,sl:0,sr:0,ly:0,gy:[0,0,0,0],lz:{v:0,w:0},pw:0,hp:0};}
/* vauhti → askellaji (Frouden luku v²/gh, pieni hystereesi), askeleen pituus ja vaihe */
function gtStep(G,v,dt){const F=v*v/(9.81*G.h);if(G.gi<2&&F>GT_UP[G.gi])G.gi++;else if(G.gi>0&&F<GT_DN[G.gi-1])G.gi--;G.gm+=(G.gi-G.gm)*kExp(4.5,dt);G.A+=(sstep(.05,.5,v)-G.A)*kExp(8,dt);
  const i=Math.min(1,Math.floor(G.gm)),u=G.gm-i,q=Math.sqrt(G.h/.8);G.du=lerp(GT_DU[i],GT_DU[i+1],u);G.L=lerp(GT_L[i],GT_L[i+1],u);let T=lerp(GT_T[i],GT_T[i+1],u)*q,R=v*T*G.du/2;if(R>.6*G.h){T*=.6*G.h/R;R=.6*G.h;}G.T=T;G.R+=(R-G.R)*kExp(14,dt);G.ph=(G.ph+dt*Math.min(1,v/.3)/T)%1;for(let k=0;k<4;k++)_gtL[k]=lerp(GT_OF[i][k],GT_OF[i+1][k],u);G.of=_gtL.slice();}
/* kaksiosainen jalka: tavoite (z eteen, y alas < 0); etujalan polvi taipuu eteen, takajalan kinner taakse */
function gtIk(q,z,y,k=1){const a=q.a,b=q.b,d=clamp(Math.hypot(z,y),Math.abs(a-b)+.02,(a+b)*.9985),A=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1)),B=Math.PI-Math.acos(clamp((a*a+b*b-d*d)/(2*a*b),-1,1)),x=-(Math.atan2(z,-y)+q.sg*A);
  if(k>=1){q.l.rotation.x=x;q.kn.rotation.x=q.sg*B;}else{q.l.rotation.x=lerp(q.l.rotation.x,x,k);q.kn.rotation.x=lerp(q.kn.rotation.x,q.sg*B,k);}}
/* tassun paikka lonkan alta: tukivaiheessa taaksepäin kulkuvauhdilla, heilahduksessa eteen */
const _gtF=[0,0];
function gtFoot(G,k,lift,hop){const p=((G.ph+G.of[k])%1+1)%1,du=G.du,R=G.R;if(p<du){_gtF[0]=R*(1-2*p/du);_gtF[1]=0;}else{const u=(p-du)/(1-du),e=u*u*(3-2*u),s=Math.sin(Math.PI*u);_gtF[0]=-R+2*R*e-hop*s*(1-u);_gtF[1]=lift*s*(1.12-.24*u);}return _gtF;}
/* pelin oma asento kaikilla grafiikoilla (ai.js animMob) */
function gtBase(m,f,dt){const G=gtRig(f);if(!G)return false;const sc=f.g.scale.y||1;gtStep(G,(m.speedNow||0)/sc,dt);const g2=Math.max(0,G.gm-1),lf=G.L*G.h,hop=.12*g2*G.h;for(let k=0;k<4;k++){const q=G.Q[k],F=gtFoot(G,k,lf,hop);gtIk(q,F[0]*G.A,-(q.h-F[1]*G.A));}return true;}

/* ---------------- ANIMAATIOASETUS: koko keho ---------------- */
const gtN=(t,s)=>{const i=Math.floor(t),u=t-i,h=n=>{const x=Math.sin(n*127.1+s*311.7)*43758.5453;return x-Math.floor(x);};return lerp(h(i),h(i+1),u*u*(3-2*u));};
/* I: x,y,z,yaw, dun, wind (0–1 valmistautuu), lunge, eat (pää alhaalla), prey (katsoo: maailman kulma tai null), paw (karhun käpälä), slow */
function gtQuad(f,s,I,K,dt){const G=gtRig(f);if(!G||!G.of)return false;const g=f.g,sc=g.scale.y||1,h=G.h,A=G.A,kb=.45+.55*Math.min(1.7,K),c=G.ph*TAU,w0=Math.max(0,1-G.gm),w1=1-Math.abs(G.gm-1),w2=Math.max(0,G.gm-1),t=playTime+G.sd,rest=1-A;
  if(f.hop)return gtHare(f,s,I,K,dt,G,sc);
  const near=!I.dun&&(I.x-camera.position.x)**2+(I.z-camera.position.z)**2<GT_NR*GT_NR&&Math.abs(I.y-terrainH(I.x,I.z))<.3,sn=Math.sin(I.yaw),cs=Math.cos(I.yaw),kf=kExp(10,dt);
  /* hyökkäys: paino taakse, sitten koko keho eteen */
  anStep(G.lz,((I.wind?-.13:0)+(I.lunge?.3:0))*h*kb,I.lunge?260:150,I.lunge?20:16,dt);G.pw=lerp(G.pw,I.wind?1:0,kExp(9,dt));G.hp=lerp(G.hp,I.prowl?1:0,kExp(3,dt));
  /* maan muoto: tassut maahan, runko rinteen suuntaan */
  if(near){let yf=0,yb=0,yl=0,yr=0;for(let k=0;k<4;k++){const q=G.Q[k],F=gtFoot(G,k,0,0),lz=(q.z+F[0]*A+G.lz.v*.0)*sc,lx=q.x*sc,y=clamp((terrainH(I.x+cs*lx+sn*lz,I.z-sn*lx+cs*lz)-I.y)/sc,-.42*h,.42*h);G.gy[k]+=(y-G.gy[k])*kExp(16,dt);if(k<2)yf+=y;else yb+=y;if(k&1)yr+=y;else yl+=y;}
    G.sl+=(clamp(Math.atan2((yf-yb)/2,G.len),-.5,.5)*.85-G.sl)*kf;G.sr+=(clamp((yr-yl)/2/(2*G.Q[1].x),-.3,.3)*.4-G.sr)*kf;}else{for(let k=0;k<4;k++)G.gy[k]*=1-kf;G.sl*=1-kf;G.sr*=1-kf;}
  const br=Math.sin(t*1.75),bob=(w0*.013*Math.cos(2*c+1.1)+w1*.03*Math.cos(2*c+.25)+w2*.085*Math.cos(c-3.9))*h*A*kb+rest*br*.005*h,reach=h-Math.sqrt(Math.max(0,h*h-G.R*G.R)),
    drop=(.006+.042*w2)*h*A+(.16+.14*w1+.26*w2)*reach*A+.05*h*G.pw+.13*h*G.hp+clamp(s.d.v*.4/sc,0,.2*h),ty=bob-drop+Math.min(0,Math.min(G.gy[0]+G.gy[1],G.gy[2]+G.gy[3])*.12),tz=G.lz.v,
    a=-(w2*.13*Math.sin(c-.55)+w0*.014*Math.sin(2*c)+w1*.012*Math.sin(2*c+.8))*A*kb-G.sl+clamp(s.px.v*.4,-.22,.22)+.07*G.pw,
    rz=clamp(s.pz.v*.8,-.28,.28)+G.sr+(w0*.022*Math.sin(c+.6)+w2*.02*Math.sin(c))*A*kb+rest*Math.sin(t*.43)*.012,ry=clamp(s.py.v*.25,-.2,.2)+w0*.02*Math.sin(c)*A*kb;
  anSave(g);g.quaternion.multiply(_aq.setFromEuler(_aE.set(a,ry,rz,'YXZ')));g.position.y+=ty*sc;g.position.x+=sn*tz*sc;g.position.z+=cs*tz*sc;
  /* jalat: tavoite maassa → lonkan koordinaatteihin kallistetun rungon mukaan */
  const ca=Math.cos(a),sa=Math.sin(a),lift=G.L*h*(.82+.24*K),hop=.13*w2*h,pq=t/8.5,pi=Math.floor(pq),pu=pq-pi,paw=rest>.9&&!I.wind&&gtN(pi+.5,G.sd)>.62&&pu<.16?Math.sin(pu/.16*Math.PI):0,pk=gtN(pi,G.sd+3)<.5?0:1;
  for(let k=0;k<4;k++){const q=G.Q[k];if(I.paw&&k===1)continue;const F=gtFoot(G,k,lift,hop);let z=F[0]*A+rest*[.03,-.04,-.05,.02][k]*h,y=F[1]*A;if(paw&&k===pk){y+=.16*h*paw;z+=.13*h*Math.sin(pu/.16*TAU);}if(G.hp>.02)y+=.03*h*G.hp*F[1]/Math.max(.01,lift);
    const dy=y+G.gy[k]-(q.h*ca-q.z*sa+ty),dz=z+q.z-(q.h*sa+q.z*ca+tz);anSave(q.l);anSave(q.kn);gtIk(q,-dy*sa+dz*ca,dy*ca+dz*sa);}
  /* niska ja pää: vastaliike, katse ja nuuhkiminen (kaula kääntyy hieman, pää loput) */
  const eat=I.eat?1:0,fr=1-eat;let look=0;if(!eat){if(I.prey!=null){let d=I.prey-I.yaw;d-=Math.round(d/TAU)*TAU;look=clamp(d,-.95,.95)*(1-.55*w2);}else if(rest>.4||w0>.5)look=(sstep(.3,.75,gtN(t*.27,G.sd))-.5)*1.15*(rest>.4?1:.35)*Math.min(1,K);}
  G.ly+=(look-G.ly)*kExp(I.prey!=null?6:2.6,dt);const nod=(w0*.05*Math.sin(2*c-.4)+w1*.018*Math.sin(2*c)+w2*.15*Math.sin(c+.4))*A*kb,base=(w2*.13*A+G.hp*.34-G.pw*.1)*fr-a*.55*fr;
  if(f.nk){anSave(f.nk);f.nk.rotation.x+=(nod+base)*(eat?.25:1)+rest*br*.012;f.nk.rotation.y+=G.ly*.4*fr+clamp((s.w||0)*.05,-.25,.25)*Math.min(1.2,K);}
  if(f.head){anSave(f.head);const up=I.wind?-.12:0;f.head.rotation.x+=clamp(s.hx.v,-.5,.5)-(nod*.7+base*.55)*(eat?.2:1)+up+rest*(gtN(t*.6,G.sd+9)-.5)*.16*fr;f.head.rotation.y+=G.ly*.5*fr+clamp((s.w||0)*.04,-.2,.2)*K;f.head.rotation.z+=clamp(s.hz.v,-.45,.45)+rest*(gtN(t*.21,G.sd+5)-.5)*.16*fr;}
  if(f.tail&&f.tail.rotation){anSave(f.tail);f.tail.rotation.y+=-clamp((s.w||0)*.09,-.5,.5)*K+(w0*.16*Math.sin(c)+w2*.08*Math.sin(c))*A*kb;f.tail.rotation.x+=-clamp(s.px.v,-.4,.4)*.6+(-w2*.55+w1*.12*Math.sin(2*c)-w2*.2*Math.sin(c-1))*A*kb+G.hp*.2;}
  return true;}
/* jänis: loikka pareittain, keho kerälle ilmassa ja suoraksi ponnistuksessa */
function gtHare(f,s,I,K,dt,G,sc){const v=(s.sp||0)/sc,A=G.A,g=f.g,kb=.5+.5*Math.min(1.6,K),T=lerp(.46,.33,sstep(1,6,v));G.hx=((G.hx||0)+dt*Math.min(1,v/.4)/T)%1;const u=G.hx,S=Math.sin(Math.PI*u),C=Math.cos(Math.PI*u),H=lerp(.08,.23,sstep(.5,6,v))*G.h/.5*kb*A,t=playTime+G.sd;
  anSave(g);const y0=g.position.y;g.position.y=I.y+H*S*sc;g.quaternion.multiply(_aq.setFromEuler(_aE.set(-.34*C*A*kb+clamp(s.px.v*.4,-.2,.2),0,clamp(s.pz.v,-.3,.3),'YXZ')));void y0;
  for(let k=0;k<4;k++){const q=G.Q[k],F=k<2,d=(k&1?1:-1)*.05;anSave(q.l);anSave(q.kn);q.l.rotation.x=lerp(0,F?-1.05*(1-C*.9)*.62-.08+d:1.15*C+.18+d,A);q.kn.rotation.x=lerp(F?.05:-.05,F?.6*S:-.75*(1-Math.abs(C)),A);}
  if(f.head){anSave(f.head);f.head.rotation.x+=clamp(s.hx.v,-.5,.5)+.22*C*A*kb+(1-A)*Math.sin(t*9)*.018*sstep(.4,.6,gtN(t*.5,G.sd));f.head.rotation.y+=(1-A)*(sstep(.35,.65,gtN(t*.45,G.sd+2))-.5)*.9*Math.min(1,K);f.head.rotation.z+=clamp(s.hz.v,-.4,.4);}
  if(f.tail){anSave(f.tail);f.tail.rotation.x-=.4*S*A;}return true;}

/* ---------------- KAKSIJALKAISET (Realistinen ja Elokuvamainen): kävely ja juoksu, jossa jalka pysyy maassa siinä mihin se astui ---------------- */
/* jalan rata lonkan suhteen metreinä [eteen, ylös], jalan pituus 0,8: ponnistus, kantapää ylös, ohitus, polvi eteen, maahan */
const GM_W=[[-.36,.07],[-.31,.15],[.0,.09],[.35,.075],[.3,0]],GM_R=[[-.5,.1],[-.49,.33],[-.1,.35],[.36,.19],[.27,0]],_gm=[0,0];
function gtManPath(p,du,q,k){const g=(i,j)=>lerp(GM_W[i][j],GM_R[i][j],q)*(j?1:k);if(p<du){const u=p/du;_gm[0]=lerp(g(4,0),g(0,0),u);_gm[1]=g(0,1)*sstep(.5,1,u);return true;}
  const x=(p-du)/(1-du)*4,i=Math.min(3,Math.floor(x)),u=x-i,u2=u*u,u3=u2*u,vz=-(g(4,0)-g(0,0))/du*(1-du)/4*.55;for(let j=0;j<2;j++){const a=g(i,j),b=g(i+1,j),m0=i>0?(b-g(i-1,j))/2:j?.05:vz,m1=i<3?(g(i+2,j)-a)/2:j?-.04:vz;_gm[j]=(2*u3-3*u2+1)*a+(u3-2*u2+u)*m0+(-2*u3+3*u2)*b+(u3-u2)*m1;}return false;}
/* I.rk = vaihe radiaaneina metriä kohti (pelaajat: askeläänet kuuluvat samalla hetkellä), muuten askelväli lasketaan vauhdista. Palauttaa painon 0–1. */
function gtMan(f,s,I,dt){const S=f.s||1,v=s.sp||0,on=!I.air&&!I.sit&&!I.crouch&&!!f.kneeL&&v>.25?(I.rk?sstep(1.7,3,v):sstep(.25,.8,v)):0;s.mw=lerp(s.mw||0,on,1-Math.exp(-dt*(on>(s.mw||0)?11:14)));if(s.mw<.02){s.mf=null;return 0;}
  const st=I.rk?TAU/I.rk/S:.62+.5*v/S,q=s.mq=lerp(s.mq??(v>2.4*Math.sqrt(S)?1:0),sstep(1.8,3.4,v/Math.sqrt(S)),1-Math.exp(-dt*8));if(I.rk)s.mp=(((I.ph/TAU+.25)%1)+1)%1;else s.mp=((s.mp??f.g.id*.618)+dt*v/(st*S))%1;
  const D=lerp(.66,.77,q);s.mk=Math.min(1,st*.62/D);s.md=clamp(D*s.mk/st,.12,.64);s.ml=lerp(.032,.062,q)+lerp(-.014,.016,q)*Math.cos(TAU*2*(s.mp-s.md/2));return s.mw;}
/* jalat maahan: N = runko. Tukijalka lukitaan maailmaan, joten se ei liu'u kääntyessäkään. */
function gtManLegs(f,N,s,I){const S=f.s||1,sn=Math.sin(I.yaw),cs=Math.cos(I.yaw),v=Math.hypot(s.vx,s.vz)||1;let dx=s.vx/v,dz=s.vz/v;if(!isFinite(dx+dz)){dx=sn;dz=cs;}const a=f.kneeL.position.length(),F=s.mf||(s.mf=[{},{}]);N.updateWorldMatrix(true,false);
  for(let i=0;i<2;i++){const leg=i?f.legR:f.legL,kn=i?f.kneeR:f.kneeL,L=F[i],p=(s.mp+i*.5)%1,sd=leg.position.x>0?1:-1,side=sd*lerp(.1,.07,s.mq)*S,st=gtManPath(p,s.md,s.mq,s.mk),z=_gm[0]*S;let x=I.x+cs*side+dx*z,w=I.z-sn*side+dz*z,y=_gm[1]*S;
    if(st){if(!L.on){L.on=1;L.x=x;L.z=w;L.gy=null;}const ex=L.x-x,ez=L.z-w,d=Math.hypot(ex,ez),m=.14*S;if(d>m){const k=m/d;L.x=x+ex*k;L.z=w+ez*k;}x=L.x;w=L.z;L.ox=x-(I.x+cs*side+dx*z);L.oz=w-(I.z-sn*side+dz*z);}
    else{L.on=0;const k=Math.max(0,1-(p-s.md)/(1-s.md)*2.2);x+=(L.ox||0)*k;w+=(L.oz||0)*k;}
    let h=I.y;if(I.near||I.rk){if(!st||L.gy==null)L.gy=I.dun?groundAt(x,w,.03,I.y+.35):Math.max(terrainH(x,w),groundAt(x,w,.03,I.y+.35));h=clamp(L.gy,I.y-.34*S,I.y+.34*S);}
    _dH.set(x,h+y,w);N.worldToLocal(_dH);duIk(leg,kn,_dH,a,a,1,sd*.06,0,1,s.mw);}}
/* kädet samaan tahtiin: vastakkainen käsi eteen, hölkässä kyynärpäät koukkuun. w = vapaus 0–1 (ase, torjunta, kantaminen → 0) */
function gtManArms(f,s,I,w){const c=Math.cos(TAU*s.mp),run=I.rk?I.run||0:0,k=s.mw*w*(1-run),A=I.rk?lerp(.3,.62,s.mq):lerp(.32,.6,s.mq),e=lerp(-.2,-1.2,s.mq);if(k<.02||!f.elbowL)return;for(const [a,b,d] of [[f.armL,f.elbowL,-1],[f.armR,f.elbowR,1]]){const h=d>0&&I.held?.42:1;/* asekäsi heiluu vähemmän */anSave(a);anSave(b);a.rotation.x=lerp(a.rotation.x,d*A*h*c-.06*s.mq,k);b.rotation.x=lerp(b.rotation.x,e*(h<1?.72:1)+d*c*.18*h,k);}}
