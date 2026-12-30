'use strict';
/* Hiidenmaa Online – askel.js (v4.93)
   KAKSIJALKAISTEN ASKELEET KAIKILLE ASETUKSILLE (käyttäjä: "tee paremmat animaatiot joka asetukseen, katso peruspelin animaatiot ja onko epäkohtia niissä" ja "menee jalat kiven läpi").
   1) akStep / akMobStep = pelin omat askeleet: jalkapohjan paikka lasketaan ensin ja nivelet sen mukaan (kaksiosainen jalka), joten tukijalka on aina maassa. Ennen kulmat olivat pelkkiä siniaaltoja:
      juostessa jalat leijuivat 5–21 cm maan yläpuolella, kyykkykävelyssä jalka meni 6 cm maan sisään ja hyppyyn siirryttiin yhdessä ruudussa. Sama laskenta omalle hahmolle, muille pelaajille ja olennoille.
   2) akFree = jalat irti kivistä, seinistä, puista, tukeista ja rinteestä: juuri ennen piirtoa, kaikissa animaatioasetuksissa. Matalan esteen päälle jalka nousee, korkean edessä se jää eteen.
      Asento lisätään vain piirron ajaksi (gigaanim.js anSave/anRest) – osumat, tallennus ja verkko eivät näe sitä.
   Ei satunnaislukuja, ei verkkoviestejä, ei lue grafiikka-asetuksia. */
const AK_WALK=.42,akFr=u=>u-Math.floor(u);
/* jalan mitat: lonkan korkeus, reisi, sääri (metreinä hahmon omassa koossa) */
const akGeo=f=>f._akG||(f._akG=(()=>{const h=f.legL.position.y,a=Math.abs(f.kneeL.position.y);return{h,a,b:Math.max(.2*(f.s||1),h-a)};})());
/* jalka tavoitteeseen (fy, fz hahmon jaloista), kun lantio on laskeutunut (oy) ja vartalo nojaa (ln) */
function akLeg(leg,kn,G,oy,ln,fy,fz){const c=Math.cos(ln),s=Math.sin(ln),vy=fy-(oy+G.h*c),vz=fz-G.h*s,d=clamp(Math.hypot(vy,vz),Math.abs(G.a-G.b)+.14*G.a,(G.a+G.b)*.9985),A=Math.acos(clamp((G.a*G.a+d*d-G.b*G.b)/(2*G.a*d),-1,1)),B=Math.PI-Math.acos(clamp((G.a*G.a+G.b*G.b-d*d)/(2*G.a*G.b),-1,1));leg.rotation.x=-(Math.atan2(vz,-vy)+A)-ln;kn.rotation.x=B;}
const _akZ=[0,0],_akY=[0,0];
/* PELAAJAT (oma ja muut). S = tila hahmoa kohti, I = {ph, v, run, K kyykky, air, vy, land 0/1, lunge, aK seisonnan painonsiirto, st haara-asento (torjunta, jousi), cl kiipeää (vaihe) tai null}. rig.rotation.x pitää olla asetettu. */
function akStep(F,S,I,dt){const G=akGeo(F),R=F.rig,K=I.K||0,run=I.run||0,vA=clamp(I.v/3.2,0,1),ld=I.land?1:0,cl=I.cl!=null?1:0,st=I.st||0;
  S.a=lerp(S.a||0,vA,kExp(vA>(S.a||0)?14:10,dt));S.air=lerp(S.air||0,I.air&&!cl?1:0,kExp(I.air?11:17,dt));S.ld=lerp(S.ld||0,ld,kExp(ld?30:11,dt));S.cl=lerp(S.cl||0,cl,kExp(12,dt));if(cl)S.cp=I.cl;if(S.ld<.004)S.ld=0;
  const q=lerp(AK_WALK,1,run),k=lerp(1,1.08,run),du=lerp(.34,.24,run),p=akFr(I.ph/TAU+.25),A=S.a,cA=Math.min(1,A*2.2),dn=clamp(-I.vy/6,0,1),zc=Math.sin(R.rotation.x)*G.h*.55;
  for(let i=0;i<2;i++){const u=akFr(p+i*.5);gtManPath(u,du,q,k);let z=_gm[0]*A,y=_gm[1]*A*(1-.5*(1-run)*sstep(.12,.34,_gm[0]));   /* kävelyssä etujalka laskeutuu aiemmin */
    if(K>.002){const w=u<.54?u/.54:(u-.54)/.46,cz=(u<.54?.42-.7*w:-.28+.7*w*w*(3-2*w))*cA,cy=(u<.54?.03*sstep(.8,1,w):.03*(1-w)+.12*Math.sin(Math.PI*w))*cA;z=lerp(z,cz,K);y=lerp(y,cy,K);}
    _akZ[i]=z;_akY[i]=y;}
  if(S.air<.06)S.fr=_akZ[0]>=_akZ[1]?0:1;   /* hypyssä edessä jatkaa se jalka, joka oli edessä */
  for(let i=0;i<2;i++){if(S.air>.002){const f=i===S.fr;_akZ[i]=lerp(_akZ[i],f?lerp(.13,.36,run)-.05*dn:lerp(-.17,-.42,run)+.14*dn,S.air);_akY[i]=lerp(_akY[i],f?.3-.2*dn:.19+.08*run-.13*dn,S.air);}
    if(S.cl>.002){_akZ[i]=lerp(_akZ[i],.2,S.cl);_akY[i]=lerp(_akY[i],.05+.3*(.5+.5*Math.cos(S.cp+i*Math.PI)),S.cl);}
    {const w=(1-A)*(1-K)*(1-S.air);_akZ[i]+=((i?-.03:.035)+(i?-.17:.15)*st)*w;}   /* seistessä jalat hieman eri linjassa; kilven takana ja jousta vetäessä tukeva haara-asento */
    if(I.lunge>0)_akZ[i]+=(i?-.17:.26)*I.lunge;_akZ[i]+=zc;}
  const gd=(lerp(.045,.062,run)+lerp(-.008,.02,run)*Math.cos(2*TAU*(p-du/2)))*A*(1-K)*(1-S.air);S.gd=gd+.12*S.ld;
  R.position.y=-(gd+(.3-.025*Math.abs(Math.sin(p*TAU))*cA)*K+.12*S.ld+.065*(I.lunge||0)+.022*(I.aK||0)+(.006+.045*st)*(1-A)*(1-K));
  akLeg(F.legL,F.kneeL,G,R.position.y,R.rotation.x,_akY[0],_akZ[0]);akLeg(F.legR,F.kneeR,G,R.position.y,R.rotation.x,_akY[1],_akZ[1]);
  S.tw=Math.sin(I.ph)*.05*A*(1-S.air)*(1-.5*K);}   /* ylävartalo kiertyy askeleen vastaan (player.js, netplayers.js) */
/* tikkailla kädet vuorotellen ylös (palauttaa painon); L = vasen */
function akClimbArms(F,S,set){const w=S.cl||0;if(w<.01)return 0;const c=Math.cos(S.cp||0);set(-1.58-.47*c,-.82+.47*c,-1.58+.47*c,-.82-.47*c,w);return w;}

const AK_ROBE={kalmaherra:.5,jaajattari:.68};   /* kaapu ja hame: askel lyhyempi ja matalampi, jottei jalka potkaise kankaan läpi */
/* OLENNOT (kalmo, hiisi, ylimys, kivivartija, pomot): askelväli vauhdista ja koosta, joten jalka ei liu'u hitaassakaan kävelyssä */
function akMobStep(m,f,dt){const G=akGeo(f),s=f.s||1,S=f._ak||(f._ak={}),v=m.speedNow||0,big=m.def.stride?1.3:1,cy=(.62+.5*v/s)*big;m.walkPh+=v*dt*TAU/(cy*s);const A=S.a=lerp(S.a||0,sstep(.1,.8,v),kExp(10,dt)),rb=AK_ROBE[m.type]||1,q=sstep(1.7,3.8,v/Math.sqrt(s)),D=lerp(.66,.77,q),k=Math.min(1.12,cy*.6/D),du=clamp(D*k/cy,.22,.62),p=akFr(m.walkPh/TAU+.25),lt=m.wind>0?-.45:m.atkCd>m.def.cd-.25?1:0,lu=S.lu=lerp(S.lu||0,lt,kExp(m.wind>0?22:lt?24:7,dt)),lw=Math.abs(lu)*(1-A*.6);if(big>1&&Math.abs(lu)>.01)f.g.rotation.x+=.11*lu;const ln=f.g.rotation.x,zc=Math.sin(ln)*G.h*.55;
  const dr=(lerp(.03,.055,q)+lerp(-.012,.018,q)*Math.cos(2*TAU*(p-du/2)))*s*A+(.004+.05*lw)*s;f.g.position.y=m.pos.y-dr;
  for(let i=0;i<2;i++){gtManPath(akFr(p+i*.5),du,q,k);akLeg(i?f.legR:f.legL,i?f.kneeR:f.kneeL,G,-dr,ln,_gm[1]*s*A*rb*rb,_gm[0]*s*A*rb+zc+(i?.22:-.2)*lw*s);}   /* iskuun askel eteen (lu: − nosto, + isku) */
  return Math.sin(m.walkPh)*A*lerp(.42,.8,q);}

/* olennon kädet: nosto, isku ja paluu pehmeästi (ennen käsi hyppäsi asennosta toiseen yhdessä ruudussa) */
function akMobArms(m,f,sw,dt){const S=f._ak||(f._ak={}),wind=m.wind>0,hit=!wind&&m.atkCd>m.def.cd-.25,r=wind?30:hit?26:9,k=kExp(r,dt),v=S.arm||(S.arm=[-sw*.6,sw*.6,-.25]);v[0]=lerp(v[0],wind?-2.2:hit?-.55:-sw*.6,k);v[1]=lerp(v[1],wind?-2.6:hit?-.3:sw*.6,k);v[2]=lerp(v[2],wind?-.75:hit?-.12:-.25,k);
  f.armL.rotation.x=v[0];f.armR.rotation.x=v[1];if(f.elbowL)f.elbowL.rotation.x=f.elbowR.rotation.x=v[2];}

/* ---------------- JALAT IRTI ESTEISTÄ (vain piirron ajaksi) ---------------- */
const _akF=new V3(),_akA=new V3(),_akT=new V3(),_akK=new V3(),AK_FR=20;
const akPts=(kn,G,s)=>{kn.updateWorldMatrix(true,false);_akF.set(0,-G.b,0).applyMatrix4(kn.matrixWorld);_akA.set(0,-G.b+.07*s,-.02*s).applyMatrix4(kn.matrixWorld);_akT.set(0,-G.b+.06*s,.15*s).applyMatrix4(kn.matrixWorld);_akK.set(0,-G.b*.45,.02*s).applyMatrix4(kn.matrixWorld);};
/* yksi hahmo: N = runko, y0 = seisontakorkeus, still = seisoo paikallaan */
function akFree(f,N,y0,dun,still,air,dt){const G=akGeo(f),s=f.s||1,S=f._akS||(f._akS={l:[0,0],d:0}),L=[f.legL,f.legR],Q=[f.kneeL,f.kneeR],gy=[0,0],so=[0,0],sc=f.g.scale.y||1;
  const gr=(x,z)=>{const h=groundAt(x,z,.03,y0+.1);return dun?h:Math.max(h,terrainH(x,z));};
  for(let i=0;i<2;i++){akPts(Q[i],G,s);so[i]=Math.min(_akF.y,_akT.y-.06*s*sc);gy[i]=Math.max(gr(_akA.x,_akA.z),gr(_akT.x,_akT.z));}
  /* paikallaan rinteessä tai reunalla: lantio laskee niin, että alempikin jalka yltää maahan */
  const dn=still&&!air?clamp(Math.min(so[0]-gy[0],so[1]-gy[1]),0,.26*s):0;S.d=lerp(S.d,dn,kExp(10,dt));if(S.d<.003)S.d=0;if(S.d){anSave(N);N.position.y-=S.d;}
  for(let i=0;i<2;i++){const up=clamp(gy[i]-(so[i]-S.d),0,.62*s);S.l[i]=lerp(S.l[i],up,kExp(up>S.l[i]?45:16,dt));if(S.l[i]<.004)S.l[i]=0;
    akPts(Q[i],G,s);let mx=0,mz=0,y=S.l[i],hit=y>0;
    for(let it=0;it<3;it++){let px=0,pz=0;for(const [o,r] of [[_akT,.055*s],[_akA,.065*s],[_akK,.07*s]]){if(!limbPen(o.x+mx,o.y+y,o.z+mz,r,y0))continue;if(Math.abs(_lp.x)>Math.abs(px))px=_lp.x;if(Math.abs(_lp.z)>Math.abs(pz))pz=_lp.z;}if(!px&&!pz)break;mx+=px;mz+=pz;hit=true;}
    if(!hit)continue;const m=Math.hypot(mx,mz),M=.75*s;if(m>M){mx*=M/m;mz*=M/m;}_akF.x+=mx;_akF.y+=y;_akF.z+=mz;N.updateWorldMatrix(true,false);N.worldToLocal(_akF);duIk(L[i],Q[i],_akF,G.a,G.b,1,L[i].position.x*.4,.02,1,1);}}
/* kaikki lähellä näkyvät kaksijalkaiset (gigaanim.js anPose kutsuu joka piirrossa) */
function akFreeAll(){const dt=clamp(playTime-(AN.kt??playTime),0,.1);AN.kt=playTime;if(state==='menu')return;const c=camera.position,R=typeof MOB!=='undefined'&&MOB.on?12:AK_FR,near=p=>(p.x-c.x)**2+(p.z-c.z)**2<R*R;
  if(typeof fig!=='undefined'&&fig.g.visible&&!P.dead&&!P.swim&&!P.flying&&!P.sit&&!P.onLadder&&!wakeOn())akFree(fig,fig.rig,P.pos.y,P.inDun,P.onGround&&Math.hypot(P.vel.x,P.vel.z)*(P.mvK??1)<.35,!P.onGround,dt);
  if(typeof NP!=='undefined')for(const o of NP.values()){const g=o.f.g,st=o.buf[o.buf.length-1];if(!st||!g.visible||o.dD||st.f&(4|16|32768|GS_WAKE)||(o.akS&&o.akS.cl>.1)||!near(g.position))continue;akFree(o.f,o.f.rig,g.position.y,P.inDun,!(st.f&8)&&o.spd<.35,!!(st.f&8),dt);}
  for(const m of mobs){const f=m.f;if(m.dead||!f||!f.biped||!f.kneeL||!f.g.visible||m.def.ai==='boss'||m.def.ai==='rboss'||m.born!==undefined||m.sinking||!near(m.pos))continue;akFree(f,f.g,m.pos.y,m.dun,(m.speedNow||0)<.3,false,dt);}}
