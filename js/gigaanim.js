'use strict';
/* Hiidenmaa Online – gigaanim.js (v4.81)
   REALISTISET ANIMAATIOT (käyttäjä: "tosi realistiset joka asiaan, kuoleminen, knockback, alastulo, kaikki … eivät saa vaikuttaa peliin muuten kuin ulkonäöllisesti; kolme vaihtoehtoa").
   SET.anim: 'auto' = Gigassa realistinen, Megassa hillitty (v4.90), muuten pelin omat · 'off' · 'soft' hillitty · 'real' painava ja realistinen · 'film' elokuvamainen.
   TURVA: asento lisätään vain piirron ajaksi (anPose ennen piirtoa) ja palautetaan heti sen jälkeen (anRest). Pelilogiikka, osumat, raajojen törmäys, tallennus ja verkko näkevät aina alkuperäisen asennon,
   joten eri asetuksilla voi pelata samassa pelissä. Ei satunnaislukuja pelin arvonnasta, ei verkkoviestejä, ei lue eikä muuta nopeuksia.
   Osat: 1) jousitettu keho (kiihdytys, jarrutus, kaarre, alastulo, osuma, tönäisy, lyönnin kierto), 2) jalat maahan rinteessä, 3) kaatuminen nivelpisteillä (Verlet), 4) nelijalkaiset. */
const AN={st:new WeakMap(),S:[],n:0,cam:null,fr:0},AN_N=[['auto','Automaattinen','Gigassa realistinen, Megassa hillitty, muuten pelin omat'],['off','Pelin omat','kevein'],['soft','Hillitty','pienet ja rauhalliset liikkeet'],['real','Realistinen','keholla on paino ja jalat astuvat maahan'],['film','Elokuvamainen','isot liikkeet ja näyttävä taistelu']];
const AN_K={soft:.5,real:1,film:1.65},AN_R=45,anR0=()=>typeof MOB!=='undefined'&&MOB.on?28:AN_R;   /* v4.90 puhelimessa vain lähellä (pieneltä näytöltä ei erota kauempaa) */
const anMode=()=>{const v=SET.anim||'auto';return v==='auto'?(typeof megaLvl!=='function'||megaLvl()<1?'off':megaLvl()>=3?'real':'soft'):v;},anK=()=>AN_K[anMode()]||0;
const _aq=new THREE.Quaternion(),_aq2=new THREE.Quaternion(),_aq3=new THREE.Quaternion(),_av=new V3(),_av2=new V3(),_av3=new V3(),_aX=new V3(),_aY=new V3(),_aZ=new V3(),_aM=new THREE.Matrix4(),_aE=new THREE.Euler();
let _anSd=7;const anR=()=>(_anSd=(_anSd*16807)%2147483647)/2147483647;   /* oma arvonta */
function anSave(o){if(o._anS===AN.fr)return;o._anS=AN.fr;const p=o.position,r=o.rotation;AN.S.push([o,p.x,p.y,p.z,r.x,r.y,r.z,r.order]);}
function anRest(){for(let i=AN.S.length-1;i>=0;i--){const e=AN.S[i],o=e[0];o.position.set(e[1],e[2],e[3]);o.rotation.set(e[4],e[5],e[6],e[7]);o._anS=0;}AN.S.length=0;if(AN.cam){camera.position.y=AN.cam[0];camera.quaternion.copy(AN.cam[1]);if(AN.cam[2]){camera.fov=AN.cam[2];camera.updateProjectionMatrix();}AN.cam=null;}}
/* jousi: v = paikka, w = nopeus */
const anSp=()=>({v:0,w:0});
function anStep(s,t,k,d,dt){const n=Math.max(1,Math.ceil(dt/.017)),h=dt/n;for(let i=0;i<n;i++){s.w+=((t-s.v)*k-s.w*d)*h;s.v+=s.w*h;}}
/* kehon kallistus lantiosta: N = runko (rig tai g), jalat jäävät paikoilleen */
function anLean(f,N,h,x,y,z){_aq.setFromEuler(_aE.set(x,y,z,'YXZ'));anSave(N);_av.set(0,h,0);_av2.copy(_av).applyQuaternion(_aq);_av.sub(_av2).applyQuaternion(N.quaternion).multiply(N.scale);N.position.add(_av);N.quaternion.multiply(_aq);_aq2.copy(_aq).invert();for(const l of [f.legL,f.legR])if(l){anSave(l);l.quaternion.premultiply(_aq2);}}
/* jalan lyhennys d metriä (säilyttää jalkapohjan paikan) */
function anBend(f,leg,kn,d,ln){if(!kn||d<.002)return;const G=akGeo(f),k0=kn.rotation.x,t0=leg.rotation.x+ln,V=G.a*Math.cos(t0)+G.b*Math.cos(t0+k0),z=G.a*Math.sin(t0)+G.b*Math.sin(t0+k0),v=Math.max(V-d,G.h*.34),l=clamp(Math.hypot(v,z),Math.abs(G.a-G.b)+.14*G.a,(G.a+G.b)*.9985);if(V<=v)return;   /* v4.93 lasketaan jalan nykyisestä asennosta: jo koukussa oleva jalka nousi ennen alastulossa ilmaan */
  const A=Math.acos(clamp((G.a*G.a+l*l-G.b*G.b)/(2*G.a*l),-1,1)),B=Math.PI-Math.acos(clamp((G.a*G.a+G.b*G.b-l*l)/(2*G.a*G.b),-1,1));anSave(leg);anSave(kn);leg.rotation.x+=Math.atan2(z,v)-A-t0;kn.rotation.x+=B-k0;}

/* ---------------- KAATUMINEN (nivelpisteet) ---------------- */
/* pisteet: 0 lantio 1 niska 2 pää 3 olka v 4 olka o 5 kyynär v 6 kyynär o 7 käsi v 8 käsi o 9 lonkka v 10 lonkka o 11 polvi v 12 polvi o 13 jalka v 14 jalka o */
const RD_RAD=[.13,.13,.12,.09,.09,.05,.05,.04,.04,.1,.1,.06,.06,.045,.045],RD_BODY=[0,1,3,4,9,10],RD_SEG=[[3,5],[4,6],[5,7],[6,8],[9,11],[10,12],[11,13],[12,14]];
const anRagOk=f=>!!(f.kneeL&&f.elbowL&&f.armL&&f.legL&&f.head);
function rdStart(f,N,o){f.g.updateMatrixWorld(true);const w=(ob,x,y,z)=>ob.localToWorld(new V3(x,y,z)),hip=f.legL.position.y,sh=f.armL.position.y,ln=(f.elbowL.position.length()||.3),lk=(f.kneeL.position.length()||.4),p=[w(N,0,hip,0),w(N,0,sh+.04,0),null,w(N,f.armL.position.x,sh,0),w(N,f.armR.position.x,sh,0),w(f.elbowL,0,0,0),w(f.elbowR,0,0,0),w(f.elbowL,0,-ln*.95,0),w(f.elbowR,0,-ln*.95,0),w(f.legL,0,0,0),w(f.legR,0,0,0),w(f.kneeL,0,0,0),w(f.kneeR,0,0,0),w(f.kneeL,0,-lk*.92,0),w(f.kneeR,0,-lk*.92,0)];
  p[2]=w(f.head,0,.14*(f.s||1),0);const C=[],add=(a,b,k=1)=>C.push([a,b,p[a].distanceTo(p[b]),k]);for(let i=0;i<RD_BODY.length;i++)for(let j=i+1;j<RD_BODY.length;j++)add(RD_BODY[i],RD_BODY[j]);for(const [a,b] of RD_SEG)add(a,b);add(1,2);add(2,3,.12);add(2,4,.12);
  const k=o.k,s=f.s||1,q=p.map(v=>v.clone()),V=(i,x,y,z,dt=1/60)=>{q[i].x-=x*dt;q[i].y-=y*dt;q[i].z-=z*dt;};
  /* alkuvauhti: keho jatkaa liikettään, isku osuu rintaan, polvet pettävät hieman eri aikaan */
  for(let i=0;i<15;i++){const up=clamp((p[i].y-p[13].y)/(1.6*s),0,1.1);V(i,o.vx+o.dx*o.imp*(.25+up),o.vy,o.vz+o.dz*o.imp*(.25+up));}
  const r=()=>anR()*2-1,fx=-Math.sin(o.yaw),fz=-Math.cos(o.yaw);V(11,-fx*(1.1+anR())*k,0,-fz*(1.1+anR())*k);V(12,-fx*(.3+anR())*k,0,-fz*(.3+anR())*k);for(const i of [5,6,7,8])V(i,r()*1.3*k+o.dx*.6*k,anR()*1.2*k,r()*1.3*k+o.dz*.6*k);V(2,-o.dx*1.4*k,0,-o.dz*1.4*k);V(3,r()*.8*k,0,r()*.8*k);
  return {p,q,C,t:0,acc:0,s,rest:false,still:0,o:{x:p[0].x,z:p[0].z},tx:o.tx,tz:o.tz,k,gy:o.gy,gt:0,G:p.map(()=>o.gy),fr:o.fr};}
const _rd=new V3(),_rd2=new V3(),_rd3=new V3();
function rdStep(R,dun,feet){const h=1/60,p=R.p,q=R.q,s=R.s;R.t+=h;
  if((R.gt-=1)<=0){R.gt=3;for(let i=0;i<15;i++)R.G[i]=dun?groundAt(p[i].x,p[i].z,.02,Math.max(feet,p[i].y-.05)+.1):Math.max(groundAt(p[i].x,p[i].z,.02,Math.max(feet,p[i].y-.05)+.1),terrainH(p[i].x,p[i].z));}
  const tone=Math.max(0,1-R.t/.45);   /* lihasvoima katoaa puolessa sekunnissa */
  for(let i=0;i<15;i++){const P_=p[i],Q=q[i],gr=P_.y<=R.G[i]+RD_RAD[i]*s+.012,d=gr?.62:.992,x=(P_.x-Q.x)*d,y=(P_.y-Q.y)*(gr?.8:.995),z=(P_.z-Q.z)*d;Q.copy(P_);P_.x+=x;P_.y+=clamp(y,-.35,.35)-9.81*h*h*(i===0||i===1?1:1-.25*tone);P_.z+=z;}
  if(R.tx!=null&&R.t<1.4){const u=.5*h;for(const i of RD_BODY){p[i].x+=(R.tx-p[0].x)*u*.5;p[i].z+=(R.tz-p[0].z)*u*.5;}}
  /* suunta eteenpäin: nivelet eivät taivu väärin päin */
  _rd.subVectors(p[3],p[4]);_rd2.subVectors(p[1],p[0]);_rd3.crossVectors(_rd,_rd2).normalize();
  for(let it=0;it<9;it++){for(const [a,b,l,k] of R.C){const A=p[a],B=p[b],dx=B.x-A.x,dy=B.y-A.y,dz=B.z-A.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-5,e=(d-l)/d*.5*k;if(k<1&&d>l*.6&&d<l*1.5)continue;A.x+=dx*e;A.y+=dy*e;A.z+=dz*e;B.x-=dx*e;B.y-=dy*e;B.z-=dz*e;}
    for(const [a,b,c,g] of [[9,11,13,1],[10,12,14,1],[3,5,7,-1],[4,6,8,-1]]){const mx=(p[a].x+p[c].x)/2,my=(p[a].y+p[c].y)/2,mz=(p[a].z+p[c].z)/2,d=((p[b].x-mx)*_rd3.x+(p[b].y-my)*_rd3.y+(p[b].z-mz)*_rd3.z)*g;if(d<.012){const u=(.012-d)*.7*g;p[b].x+=_rd3.x*u;p[b].y+=_rd3.y*u;p[b].z+=_rd3.z*u;p[a].x-=_rd3.x*u*.2;p[c].x-=_rd3.x*u*.4;p[c].y-=_rd3.y*u*.4;p[c].z-=_rd3.z*u*.4;}}
    for(const [a,b,m] of [[7,8,.16],[11,12,.13],[13,14,.12],[7,0,.17],[8,0,.17],[5,0,.2],[6,0,.2]]){const dx=p[b].x-p[a].x,dy=p[b].y-p[a].y,dz=p[b].z-p[a].z,d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-5;if(d<m*s){const e=(d-m*s)/d*.5;p[a].x+=dx*e;p[a].y+=dy*e;p[a].z+=dz*e;p[b].x-=dx*e;p[b].y-=dy*e;p[b].z-=dz*e;}}
    for(let i=0;i<15;i++){const g=R.G[i]+RD_RAD[i]*s;if(p[i].y<g)p[i].y=g;}}
  let mv=0;for(let i=0;i<15;i++)mv=Math.max(mv,p[i].distanceToSquared(q[i]));R.still=mv<4e-6?R.still+1:0;if(R.t>1.2&&R.still>14||R.t>6)R.rest=true;}
/* pisteistä niveliin */
function rdLimb(j,e,U,L,sg,Qi){_aX.copy(U).applyQuaternion(Qi).normalize();_aZ.copy(L).applyQuaternion(Qi).normalize();const c=clamp(_aX.dot(_aZ),-1,1),th=Math.acos(c);_aY.copy(_aX).negate();_aZ.addScaledVector(_aX,-c);const n=_aZ.length();if(n<.06){_av3.set(0,0,1).addScaledVector(_aY,-_aY.z);if(_av3.lengthSq()<.01)_av3.set(1,0,0).addScaledVector(_aY,-_aY.x);_av3.normalize();if(n>1e-4)_aZ.multiplyScalar(sg/n).lerp(_av3,1-n/.06).normalize();else _aZ.copy(_av3);}else _aZ.multiplyScalar(sg/n);
  _aX.crossVectors(_aY,_aZ).normalize();_aM.makeBasis(_aX,_aY,_aZ);anSave(j);j.quaternion.setFromRotationMatrix(_aM);anSave(e);e.rotation.set(-sg*th,0,0);}
function rdPose(R,f,N){const p=R.p;_aY.subVectors(p[1],p[0]).normalize();_aX.subVectors(p[3],p[4]);_aX.addScaledVector(_aY,-_aX.dot(_aY)).normalize();_aZ.crossVectors(_aX,_aY);_aM.makeBasis(_aX,_aY,_aZ);_aq.setFromRotationMatrix(_aM);N.parent.updateMatrixWorld(true);N.parent.getWorldQuaternion(_aq2).invert();anSave(N);N.quaternion.copy(_aq2).multiply(_aq);
  _av.copy(p[0]);N.parent.worldToLocal(_av);_av2.set(0,f.legL.position.y,0).multiply(N.scale).applyQuaternion(N.quaternion);N.position.copy(_av).sub(_av2);_aq3.copy(_aq).invert();const U=_rd,L=_rd2;
  for(const [j,e,a,b,c,s] of [[f.armL,f.elbowL,3,5,7,1],[f.armR,f.elbowR,4,6,8,1],[f.legL,f.kneeL,9,11,13,-1],[f.legR,f.kneeR,10,12,14,-1]]){U.subVectors(p[b],p[a]);L.subVectors(p[c],p[b]);rdLimb(j,e,U,L,s,_aq3);}
  _av.subVectors(p[2],p[1]).applyQuaternion(_aq3).normalize();if(_av.y<.55){const y=.55,k=Math.sqrt((1-y*y)/(_av.x*_av.x+_av.z*_av.z||1));_av.set(_av.x*k,y,_av.z*k);}anSave(f.head);f.head.quaternion.setFromUnitVectors(_av2.set(0,1,0),_av);}

/* ---------------- YKSI HAHMO ---------------- */
/* I = {x,y,z,yaw, air, vy, dead, arm (0–1 kädet vapaat), ph, atk (−1…1 kierto), wind, hit {x,z,s}, dun, r} */
function anState(f,I){let s=AN.st.get(f);if(!s){s={x:I.x,y:I.y,z:I.z,yaw:I.yaw,vx:0,vz:0,vy:0,t:playTime,px:anSp(),pz:anSp(),py:anSp(),d:anSp(),hx:anSp(),hz:anSp(),a:anSp(),fl:0,fr:0,fd:0,arm:1,air:0,dt:0};AN.st.set(f,s);}return s;}
function anFigure(f,N,I,K){const s=anState(f,I),dt=clamp(playTime-s.t,0,.1),big=f.s||1;s.t=playTime;
  if(I.dead){if(I.dead.skip)return;if(!s.R){const D=I.dead,v=Math.hypot(s.vx,s.vz),c=v>8?8/v:1;s.R=rdStart(f,N,{k:K*(1+(big-1)*.4),vx:s.vx*c*.8,vy:Math.min(0,clamp(s.vy,-9,0)),vz:s.vz*c*.8,dx:D.dx,dz:D.dz,imp:(.9+1.5*(D.s||.4))*(.55+.45*K),yaw:I.yaw,gy:I.y,tx:D.tx,tz:D.tz});if(D.t>4){for(let i=0;i<240&&!s.R.rest;i++)rdStep(s.R,I.dun,I.y);}}
    const R=s.R;R.acc=Math.min(R.acc+dt,.1);while(R.acc>=1/60){R.acc-=1/60;if(!R.rest)rdStep(R,I.dun,I.y);}rdPose(R,f,N);return;}
  s.R=null;let D=null;if(I.du){I.sp=s.sp||0;D=duStep(f,I,K,dt);I.atk=0;}   /* v4.90 taistelu (duel.js) */
  if(dt>0){const jx=I.x-s.x,jz=I.z-s.z,far=jx*jx+jz*jz>9,vx=far?0:jx/dt,vz=far?0:jz/dt,vy=far?0:clamp((I.y-s.y)/dt,-30,12),k=1-Math.exp(-dt*22);const nx=s.vx+(vx-s.vx)*k,nz=s.vz+(vz-s.vz)*k;
    const ax=clamp((nx-s.vx)/dt,-45,45),az=clamp((nz-s.vz)/dt,-45,45),sn=Math.sin(I.yaw),cs=Math.cos(I.yaw);s.aF=ax*sn+az*cs;s.aS=ax*cs-az*sn;let w=I.yaw-s.yaw;w-=Math.round(w/TAU)*TAU;s.w=lerp(s.w||0,clamp(w/dt,-9,9),1-Math.exp(-dt*10));s.vx=nx;s.vz=nz;const sp=Math.hypot(nx,nz);s.sp=sp;
    /* alastulo: vauhti muuttuu polvien joustoksi */
    if(s.air&&!I.air){const L=clamp((-s.mv-2.2)/9,0,1);if(L>0){s.d.w+=(1.5+2.6*L)*L**.35*K*(1-.45*(I.run||0));s.px.w+=2.6*L*K;s.hx.w+=5*L*K;s.a.w-=3.2*L*K;s.pz.w+=(anR()-.5)*1.6*L*K;if(I.me)s.cam=Math.max(s.cam||0,L);}s.mv=0;}
    if(I.air){s.mv=Math.min(s.mv||0,I.vy??vy);s.airT=(s.airT||0)+dt;}else s.airT=0;s.air=I.air;s.vy=vy;
    if(I.hit){const H=I.hit,hf=H.x*sn+H.z*cs,hs=H.x*cs-H.z*sn,q=clamp(H.s,.15,1.6)*K;s.px.w+=hf*4.6*q;s.pz.w-=hs*4.6*q;s.py.w+=(anR()<.5?-1:1)*(1.4+anR()*2)*q;s.hx.w-=hf*8*q-1.5*q;s.hz.w+=hs*7*q;s.a.w+=4.5*q;s.d.w+=1.1*q;}
    const tP=clamp(s.aF*.011,-.2,.2)*K-(I.wind||0)*.24*K+(I.lunge||0)*.3*K+(I.air?clamp((s.mv||0)*-.02,0,.2)*K:0),tR=(clamp(-sp*s.w*.014,-.22,.22)-clamp(s.aS*.007,-.12,.12))*K;
    anStep(s.px,tP,95,11.5,dt);anStep(s.pz,tR,85,10.5,dt);anStep(s.py,(I.atk||0)*.42*Math.min(1.25,K),I.atk?260:90,I.atk?26:13,dt);anStep(s.d,0,150,15,dt);anStep(s.hx,-s.px.v*.45,130,11,dt);anStep(s.hz,-s.pz.v*.6,130,11,dt);anStep(s.a,I.air?clamp(.22+(s.airT||0)*.55,0,.95)*Math.min(1.2,K):0,70,10,dt);
    s.arm=lerp(s.arm,I.arm,1-Math.exp(-dt*14));s.d.v=clamp(s.d.v,-.05,.34);
    /* jalat maahan: rinne ja portaat seistessä */
    if(I.near&&!I.air&&sp<.35&&!I.sit){if((s.ft=(s.ft||0)-dt)<=0){s.ft=.12;const o=.12*big,g=(e)=>{const x=I.x+cs*e,z=I.z-sn*e,h=I.dun?groundAt(x,z,.03,I.y+.35):Math.max(terrainH(x,z),groundAt(x,z,.03,I.y+.35));return clamp(h-I.y,-.26*big,.26*big);};s.gl=g(o);s.gr=g(-o);}}else s.gl=s.gr=0;
    const kf=1-Math.exp(-dt*9),dn=Math.max(0,-Math.min(s.gl||0,s.gr||0));s.fd=lerp(s.fd,dn,kf);s.fl=lerp(s.fl,(s.gl||0)+dn,kf);s.fr=lerp(s.fr,(s.gr||0)+dn,kf);}
  s.x=I.x;s.y=I.y;s.z=I.z;s.yaw=I.yaw;
  if(I.quad){if(!(f.animal&&gtQuad(f,s,I,K,dt)))anQuad(f,s,I,K);return;}   /* v4.90 askellajit (gaits.js) */
  const mg=K>=.99&&dt>=0?gtMan(f,s,I,dt):0;   /* v4.90 askel pysyy maassa (gaits.js) */
  const hip=f.legL.position.y,ws=Math.min(1,(s.sp||0)/4)*(I.air?0:1)*K,ph=I.ph||0,x=clamp(s.px.v,-.62,.72)+(D?D[1]:0)+(mg&&I.rk?.075*mg*s.mq*(1-.5*(I.run||0)):0),y=s.py.v+Math.sin(ph)*(I.rk?.03:.075)*ws*(I.atk||I.sw?0:1)+(D?D[0]:0),z=clamp(s.pz.v,-.5,.5)+Math.sin(ph)*.018*ws+(D?D[2]:0),dd=(D?D[3]*big:0)+(mg?s.ml*mg*big:0);
  if(Math.abs(x)+Math.abs(y)+Math.abs(z)>.003)anLean(f,N,hip,x,y,z);
  if(mg&&N===f.g){anSave(N);N.position.y=lerp(N.position.y,I.y,mg);}else if(mg&&I.gd){anSave(N);N.position.y+=I.gd*mg;}   /* v4.93 pelin oman askeleen jousto pois, kun askel lasketaan täällä */
  if(D&&Math.abs(D[4])>.002){anSave(N);if(N===f.g){N.position.x+=Math.sin(I.yaw)*D[4]*big;N.position.z+=Math.cos(I.yaw)*D[4]*big;}else N.position.z+=D[4]*big;}
  const dr=Math.max(0,s.d.v)*big+s.fd+dd;if(dr>.002){anSave(N);N.position.y-=dr;}
  if(!mg||mg<.99){const q=Math.max(0,s.d.v)*big+dd,ln=N.rotation.x;anBend(f,f.legL,f.kneeL,q+s.fl,ln);anBend(f,f.legR,f.kneeR,q+s.fr,ln);}
  if(I.air&&f.kneeL){const t=s.airT||0,fall=clamp(-(s.mv||0)/12,0,1),c=Math.min(1,t*4)*Math.min(1.2,K),w=Math.sin(t*9)*.38*fall;anSave(f.legL);anSave(f.legR);anSave(f.kneeL);anSave(f.kneeR);f.legL.rotation.x+=(-.28*(1-fall)+w)*c;f.legR.rotation.x+=(.12*(1-fall)-w)*c;f.kneeL.rotation.x+=(.3*(1-fall)+.25*fall)*c;f.kneeR.rotation.x+=.3*c;}
  const A=s.a.v*s.arm;if(Math.abs(A)>.004&&f.armL){anSave(f.armL);anSave(f.armR);const fl=I.air?Math.sin((s.airT||0)*11)*.22*clamp(-(s.mv||0)/12,0,1):0;f.armL.rotation.z+=A*.95+fl;f.armR.rotation.z-=A*.95-fl;f.armL.rotation.x-=A*.35;f.armR.rotation.x-=A*.35;if(f.elbowL){anSave(f.elbowL);anSave(f.elbowR);f.elbowL.rotation.x-=Math.abs(A)*.5;f.elbowR.rotation.x-=Math.abs(A)*.5;}}
  if(f.head&&Math.abs(s.hx.v)+Math.abs(s.hz.v)+Math.abs(s.py.v)+(D?1:0)>.003){anSave(f.head);f.head.rotation.x+=clamp(s.hx.v,-.6,.6)-(D?D[1]*.55:0);f.head.rotation.z+=clamp(s.hz.v,-.5,.5)-(D?D[2]*.6:0);f.head.rotation.y-=clamp(s.py.v*.75+(D?D[0]*.85:0),-.62,.62);}
  if(mg){gtManLegs(f,N,s,I);gtManArms(f,s,I,s.arm*(1-Math.min(1,I.du?duState(f).w:0)));}
  if(D)duLimbs(f,N,I,K,dt);
  if(I.me&&K>=.99)anCam(s,K,dt);}
/* kamera: pieni jousto alastulossa ja osumassa (elokuvamainen enemmän); tähtäys lasketaan aina ilman tätä */
function anCam(s,K,dt){s.cam=Math.max(0,(s.cam||0)-dt*2.2);const q=K>1.2?1:.4,y=-Math.max(0,s.d.v)*.3*q,r=clamp(s.pz.v*.05,-.03,.03)*q;if(Math.abs(y)+Math.abs(r)<.0008||P.drawing)return;AN.cam=[camera.position.y,camera.quaternion.clone()];camera.position.y+=y;camera.quaternion.multiply(_aq.setFromEuler(_aE.set(0,0,r,'XYZ')));camera.updateMatrixWorld();}
/* NELIJALKAISET: rungon kallistus kaarteissa, laukan keinunta, osuman nytkähdys, painava kaatuminen */
function anQuad(f,s,I,K){const g=f.g,ws=Math.min(1,(s.sp||0)/5)*K,x=clamp(s.px.v*.55,-.3,.3)+(f.bird||f.hop?0:Math.sin((I.ph||0)*2)*.035*ws),z=clamp(s.pz.v*.8,-.3,.3),y=clamp(s.py.v*.25,-.2,.2);anSave(g);g.quaternion.multiply(_aq.setFromEuler(_aE.set(x,y,z,'YXZ')));g.position.y+=Math.abs(Math.sin(I.ph||0))*.035*ws*(f.s||1)-Math.max(0,s.d.v)*.4;
  if(f.head){anSave(f.head);f.head.rotation.x+=clamp(s.hx.v-x*.8,-.5,.5);f.head.rotation.z+=clamp(s.hz.v,-.45,.45);f.head.rotation.y+=clamp((s.w||0)*.06,-.35,.35)*K;}
  if(f.tail&&f.tail.rotation){anSave(f.tail);f.tail.rotation.y-=clamp((s.w||0)*.09,-.5,.5)*K;f.tail.rotation.x-=clamp(s.px.v,-.4,.4)*.6;}
  if(f.legs&&s.d.v>.01)for(const l of f.legs){const kn=l.userData.knee;if(kn){anSave(l);anSave(kn);const a=clamp(s.d.v*2.2,0,.6);l.rotation.x-=a*(l.userData.front?-1:1)*.5;kn.rotation.x+=a*(l.userData.front?1:-1);}}}
/* kuolema muille kuin kaksijalkaisille: etupää pettää ensin, keho kaatuu kiihtyen, pomppaa hieman, jalat ja pää velttoina perässä */
function anQuadDeath(m,f,K){const t=m.deadT,g=f.g,D=m.da;if(!D||t>7)return;const dir=D.dir,b0=sstep(0,.6,t),u=clamp((t-.12)/.62,0,1),b1=u*u*(1.35-.35*u),B=t>.74?Math.exp(-(t-.74)*6)*Math.abs(Math.sin((t-.74)*13))*.13:0,q=(b1-b0-B)*Math.min(1,K+.25);anSave(g);
  const bk=Math.sin(clamp(t/.55,0,1)*Math.PI)*.34*K;g.rotation.set(bk*(f.bird?.4:1),g.rotation.y,g.rotation.z+dir*Math.PI/2*q*(f.quad||f.animal?.92:1),'YXZ');   /* nyökkäys omaan suuntaan, ei maailman akselin */g.position.y-=Math.sin(b0*Math.PI)*.15*.9;
  const ex=t>.5?Math.exp(-(t-.5)*1.9):Math.min(1,t*2),tw=Math.sin(t*15+dir)*.3*ex*K;if(f.legs)f.legs.forEach((l,i)=>{anSave(l);l.rotation.x+=tw*(i%2?1:-.7)-(l.userData.front?bk*1.6:0);l.rotation.z-=dir*.22*b1;const kn=l.userData.knee;if(kn){anSave(kn);kn.rotation.x+=(l.userData.front?1:-1)*(bk*2.4+.25*b1);}});
  if(f.head){anSave(f.head);const lag=t>.55?Math.exp(-(t-.55)*5)*Math.cos((t-.55)*16):1-u;f.head.rotation.z-=dir*(.35*lag*u-.18*b1)*K;f.head.rotation.x+=.25*lag*u*K;}if(f.tail){anSave(f.tail);f.tail.rotation.x+=.4*b1;}}

/* mihin eläin katsoo: jahdatessa ja vahtiessa lähin pelaaja (maailman kulma), muuten null */
function anPrey(m){if(m.wc||m.state!=='chase'&&m.state!=='watch')return null;let b=null,d=16*16;const t=(p)=>{const q=(p.x-m.pos.x)**2+(p.z-m.pos.z)**2;if(q<d){d=q;b=p;}};if(!P.dead)t(P.pos);if(typeof NP!=='undefined')for(const o of NP.values())if(o.f.g.visible&&!o.dD)t(o.f.g.position);return b?Math.atan2(b.x-m.pos.x,b.z-m.pos.z):null;}
/* ---------------- KUKA JA MITÄ (joka piirto) ---------------- */
function anPose(){const K=anK();if(AN.S.length)anRest();duBegin();if(!started||state==='menu'){duEnd(0);return;}AN.fr=(AN.fr%1e9)+1;if(K)anPoseK(K);else duEnd(0);akFreeAll();}   /* v4.93 jalat irti esteistä kaikissa asetuksissa (askel.js) */
function anPoseK(K){const R=anR0(),c=camera.position,near=(p,r)=>(p.x-c.x)**2+(p.z-c.z)**2<r*r;
  /* oma hahmo */
  if(typeof fig!=='undefined'){const f=fig,D=typeof pDeath!=='undefined'?pDeath:null,s0=AN.st.get(f),I={x:P.pos.x,y:P.pos.y,z:P.pos.z,yaw:f.g.rotation.y,air:!P.onGround&&!P.swim&&!P.flying,vy:P.vy,ph:P.walkPh,rk:1.8*(1-.28*(P.runKs||0)),gd:(P.akS||0).gd||0,run:P.runKs||0,crouch:P.crouchK>.3,me:1,near:1,dun:P.inDun,sit:!!P.sit,arm:P.atk||P.drawing||P.blocking||P.carve||P.insp||P.work||P.sit||P.swim||P.gripK>.3||P.drawK>.05||gesArms(GSM)||typeof FS!=='undefined'&&FS.st&&FS.st!=='idle'?0:1};
    if(D&&P.dead){const sk=.85*.62;I.dead=D.water||D.void||D.ash?{skip:1}:{dx:D.fx,dz:D.fz,s:clamp((D.w0-.45)/1.6,.2,1.2),t:D.t,tx:P.pos.x+D.fx*sk,tz:P.pos.z+D.fz*sk};I.yaw=D.yaw;I.y=D.y;}
    else{if(P.atk&&!P.drawing){const k=P.atk.t/P.atk.dur,hk=P.atk.hitAt/P.atk.dur||.4,sd=P.atk.w&&P.atk.w.id==='keihas'?-1:-(P.atk.side||1);I.atk=(k<hk*.75?-sstep(0,hk*.75,k):-1+2.1*sstep(hk*.75,Math.min(1,hk+.16),k)*(1-sstep(hk+.2,1,k)*.5)-sstep(hk+.2,1,k)*-.45)*sd*(P.atk.w&&(P.atk.w.chop||P.atk.w.pick)?.55:1);if(!isFinite(I.atk))I.atk=0;}
      const hp=P.hp,o=s0&&s0.hp;if(o!=null&&hp<o-1.5&&P.push&&playTime-P.push.t<.3)I.hit={x:P.push.x,z:P.push.z,s:clamp((o-hp)/22,.3,1.3)+(Math.hypot(P.kbx||0,P.kbz||0)>2?.5:0)};if(K>=.99&&!P.flying){duPlayer(I);I.du=1;}}
    if((!P.swim&&!P.flying||I.dead)&&!wakeOn())anFigure(f,f.rig,I,K);else if(s0){s0.x=P.pos.x;s0.y=P.pos.y;s0.z=P.pos.z;s0.t=playTime;}{const s=AN.st.get(f);if(s)s.hp=P.hp;}}
  /* muut pelaajat */
  if(typeof NP!=='undefined')for(const o of NP.values()){const f=o.f,g=f.g;if(!g.visible||!near(g.position,R)||!o.buf.length)continue;const st=o.buf[o.buf.length-1],fl=st.f,D=o.dD,s0=AN.st.get(f),I={x:g.position.x,y:g.position.y,z:g.position.z,yaw:g.rotation.y,air:!!(fl&8)&&!(fl&4),ph:o.ph,rk:1.8*(1-.28*(o.rK||0)),gd:(o.akS||0).gd||0,run:o.rK||0,crouch:(o.cK||0)>.3,near:near(g.position,16),dun:P.inDun,arm:fl&(4|512|1024|32768)||o.ins||gesArms(o.gS)?0:1};if(fl&(4|GS_WAKE)&&!D)continue;
    if(D){const sk=.53;I.dead=D.kind?{skip:1}:{dx:D.fx,dz:D.fz,s:clamp((D.w-.45)/1.6,.2,1.2),t:D.t,tx:g.position.x+D.fx*sk,tz:g.position.z+D.fz*sk};I.y=D.y;}
    else{if(o.at>0)I.atk=o.at<.18?-o.at/.18:Math.max(0,1-(o.at-.18)/.35);if(s0&&s0.hp!=null&&st.hp<s0.hp-1.5){const v=Math.hypot(s0.vx,s0.vz);I.hit=v>1?{x:s0.vx/v,z:s0.vz/v,s:.6}:{x:-Math.sin(I.yaw),z:-Math.cos(I.yaw),s:.45};}if(K>=.99){duOther(o,I,fl);I.du=1;}}
    anFigure(f,f.rig,I,K);{const s=AN.st.get(f);if(s)s.hp=st.hp;}}
  /* olennot (pomoilla omat liikkeensä) */
  for(const m of mobs){const f=m.f;if(!f||!f.g.visible||m.def.ai==='boss'||m.def.ai==='rboss'||m.born!==undefined||m.sinking||!near(m.pos,R))continue;
    if(m.dead){if(!m._dK){m._dK=1;duKill(m);}if(m.da&&m.da.ash||m.ashDeath)continue;if(f.biped&&anRagOk(f)&&f.g.parent){const s0=AN.st.get(f),v=s0?Math.hypot(s0.vx,s0.vz):0,h=m._anH||{x:v>.2?s0.vx/v:Math.sin(m.yaw),z:v>.2?s0.vz/v:Math.cos(m.yaw),s:.6};
        const y0=m.da?m.da.y0:m.pos.y,sink=m.deadT>7?(m.deadT-7)*.35:0;anFigure(f,f.g,{x:m.pos.x,y:y0,z:m.pos.z,yaw:m.yaw,dun:m.dun,dead:{dx:h.x,dz:h.z,s:h.s,t:0}},K);if(sink)f.g.position.y-=sink;}
      else if(m.da)anQuadDeath(m,f,K);continue;}
    const s0=AN.st.get(f),I={x:m.pos.x,y:m.pos.y,z:m.pos.z,yaw:m.yaw,ph:m.walkPh,near:near(m.pos,14)&&f.biped,dun:m.dun,arm:m.wind>0||m.archer?0:1,quad:!f.biped,eat:(m.hdK||0)>.08,paw:!!(m.def.mobile&&m.wind>0),prey:!f.biped?anPrey(m):null,prowl:!f.biped&&(m.wc||m.state==='watch'||m.state==='freeze')?1:0,wind:m.wind>0?1:0,lunge:m.wind<=0&&m.atkCd>m.def.cd-.25&&!m.archer?1:0,air:false};
    if(m.hurtT!==undefined&&s0&&s0.ht!==m.hurtT&&!(m.burnT>0)){const l=Math.hypot(m.vel.x,m.vel.z);m._anH=I.hit=l>.6?{x:m.vel.x/l,z:m.vel.z/l,s:clamp(l/11,.35,1.4)}:{x:-Math.sin(m.yaw),z:-Math.cos(m.yaw),s:.4};if(!(l>.6)&&P.pos){const dx=m.pos.x-P.pos.x,dz=m.pos.z-P.pos.z,d=Math.hypot(dx,dz)||1;if(d<4){m._anH=I.hit={x:dx/d,z:dz/d,s:.5};}}}
    if(f.lgPose)continue;if(K>=.99&&f.biped&&near(m.pos,30)&&duMob(m,I,DU.dt)){I.du=1;I.wind=I.lunge=0;}anFigure(f,f.g,I,K);{const s=AN.st.get(f);if(s)s.ht=m.hurtT;}}
  duEnd(1);}
/* ruumis jää täsmälleen siihen asentoon, johon keho kaatui (effects.js, netplayers.js): kopion nivelet saavat viimeisen piirretyn asennon */
function anCorpse(f,c){const s=AN.st.get(f);if(!s||!s.R||!anK())return;const A=[],B=[];f.g.traverse(o=>A.push(o));c.traverse(o=>B.push(o));if(A.length!==B.length)return;AN.fr++;rdPose(s.R,f,f.rig||f.g);for(let i=1;i<A.length;i++){B[i].position.copy(A[i].position);B[i].rotation.copy(A[i].rotation);}anRest();s.R=null;}
