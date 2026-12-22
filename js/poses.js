'use strict';
/* Hiidenmaa Online – poses.js (v4.65): hahmon asennot, jotka ovat samat omalle ja muiden pelaajien hahmoille.
   Kaikki lasketaan paikallisesti piirtovaiheessa (ei verkkoviestejä eikä pelilogiikkaa) – muilta tulevat vain liput ja kohon paikka (net.js netMyState).
   - uinti: swimPose (polkeminen paikallaan, rintauinti, vauhdissa krooli),
   - kalastus muille: npFishPose (heitto, vavan pito, väsytys, kelaus), koukku piiloon vavasta kun siima on vedessä, siima kaarena,
   - F-tarkastelun esine nukelle: npInspItem (puukon heitot, otteen vaihto, pyöritys kämmenellä). */

/* ---------- UINTI ---------- (käyttäjä: "uimisanimaatiot, myös itselle ja muille")
   S = {k uinti 0–1, m liike 0–1, r krooli 0–1, ph vaihe}. Vartalo kallistuu vaakaan olkapäiden ympäri (jalat taakse), joten pää pysyy pinnalla. */
const SWIM_A=1.18,SWIM_AR=1.32,SWIM_HIP=.8,SWIM_SH=1.48;
function swimPose(F,S,dt,on,spd,run,busyR,busyL){
  S.k=lerp(S.k||0,on?1:0,kExp(on?5:7,dt));if(S.k<.004){S.k=0;if(S.z){F.rig.position.z=0;S.z=0;}return 0;}
  const mv=on&&spd>.5?1:0;S.m=lerp(S.m||0,mv,kExp(3.5,dt));S.r=lerp(S.r||0,run&&mv?1:0,kExp(3,dt));S.ph=(S.ph||0)+dt*lerp(3.1,lerp(3.3,5.2,S.r),S.m);
  const k=S.k,m=S.m,r=S.r,ph=S.ph,s=Math.sin(ph),c=Math.cos(ph),A=m*lerp(SWIM_A,SWIM_AR,r)+(1-m)*.12;
  /* olkapäät samaan kohtaan kallistuksesta riippumatta: korkeus 1,30 (pinta 1,5 hahmon koordinaateissa) ja hieman eteen */
  const sy=lerp(SWIM_SH-.06+.035*s,1.45+.03*c,m),sz=.3*m,ry=sy-SWIM_SH*Math.cos(A),rz=sz-SWIM_SH*Math.sin(A);
  F.rig.position.y=lerp(F.rig.position.y,ry,k);F.rig.position.z=rz*k;S.z=1;F.rig.rotation.x=lerp(F.rig.rotation.x,A,k);F.rig.rotation.z=lerp(F.rig.rotation.z,s*.2*m*r,k);
  F.head.rotation.x=lerp(F.head.rotation.x,-A*.78,k);
  /* jalat: polkeminen (vuorotellen kiertäen) | rintauinnin potku | kroolin potkut */
  const kick=Math.max(0,-c),fl=Math.sin(ph*2.6)*.3,mix=(t,b,q)=>lerp(t,lerp(b,q,r),m);
  const lL=mix(-.42+.34*s,-.85*kick,fl),lR=mix(-.42-.34*s,-.85*kick,-fl),kL=mix(.75+.45*c,.12+1.45*kick,.18+Math.max(0,-fl)),kR=mix(.75-.45*c,.12+1.45*kick,.18+Math.max(0,fl)),lz=mix(.14,.1+.3*kick,.03);
  const J=(o,ax,v)=>{o.rotation[ax]=lerp(o.rotation[ax],v,k);};J(F.legL,'x',lL);J(F.legR,'x',lR);J(F.kneeL,'x',kL);J(F.kneeR,'x',kR);J(F.legL,'z',lz);J(F.legR,'z',-lz);
  /* kädet: kellunnassa sivuilla vesikahdeksikko; rintauinnissa ojennus eteen → veto sivuille → takaisin rinnan alta; kroolissa vuorotellen ympäri */
  const p=.5+.5*s,sweep=Math.sin(Math.PI*p)*(c>0?1:.35),bx=lerp(-2.95,-1.55,p),bz=.12+.95*sweep,be=-lerp(.12,1.75,p*(c>0?.45:1));
  const arm=(a,e,sd,off)=>{const q=(ph+off)%TAU,up=Math.sin(q),fz=lerp(bz,.18,r),fx=lerp(bx,-Math.PI+q,r),fe=lerp(be,-(.25+.9*Math.max(0,-up)),r);
    J(a,'y',0);J(a,'x',npAngNear(a.rotation.x,mix(-.75+.12*c,fx,fx)));J(a,'z',sd*mix(.62+.3*s,fz,fz));J(e,'x',mix(-.55+.18*c,fe,fe));};
  if(!busyL)arm(F.armL,F.elbowL,1,0);if(!busyR)arm(F.armR,F.elbowR,-1,r>.5?Math.PI:0);
  return k;}
const npAngNear=(a,b)=>{const d=(b-a)/TAU;return b-Math.round(d)*TAU;};
/* oma hahmo (player.js, asentojen lopuksi) */
const SWS={k:0};
function swimPoseMe(dt){if(P.dead){SWS.k=0;if(SWS.z){fig.rig.position.z=0;SWS.z=0;}return;}
  swimPose(fig,SWS,dt,!!P.swim,Math.hypot(P.vel.x,P.vel.z),!!P.running,!!P.atk||!!P.insp,!!P.blocking);if(SWS.k)fig.g.updateMatrixWorld(true);}
/* muut (netplayers.js npTick npLifen jälkeen) */
function npSwim(o,st,dt){const S=o.swS||(o.swS={k:0}),fl=st.f;if(fl&16){S.k=0;if(S.z){o.f.rig.position.z=0;S.z=0;}return;}
  if(swimPose(o.f,S,dt,!!(fl&4),o.spd,!!(fl&1),!!(fl&512),!!(fl&1024))<=0&&S.w){o.f.legL.rotation.z=o.f.legR.rotation.z=0;}S.w=S.k>0;}

/* ---------- KALASTUS MUILLE ----------
   Lähettäjä (netpvp.js pvFishEnd): [x, y, z, vaihe, kireys, laji, kg]; vaiheet NF_*. Kellunnassa paikka lähetetään ilman aaltoliikettä (vähän viestejä),
   aallot laskee jokainen kone itse samasta aaltofunktiosta. Koho/viehe liukuu paikasta toiseen, siima on samanlainen kaari kuin omalla. */
const NF_FLY=1,NF_FLOAT=2,NF_SPIN=3,NF_LAND=4,NF_PULL=5,NF_REEL=6,NF_CH=7,NPF_N=10;
const _nfZ=new THREE.Vector3(),_nfX=new THREE.Vector3(),_nfY=new THREE.Vector3(),_nfM=new THREE.Matrix4(),_nfQ=new THREE.Quaternion(),_nfQ2=new THREE.Quaternion(),_nfA=new THREE.Vector3(),_nfB=new THREE.Vector3();
function npRodAim(o,yaw,pa,w){const h=o.held,cp=Math.cos(pa);_nfZ.set(Math.sin(yaw)*cp,Math.sin(pa),Math.cos(yaw)*cp).normalize();_nfX.set(0,1,0).cross(_nfZ).normalize();_nfY.crossVectors(_nfZ,_nfX);
  _nfM.makeBasis(_nfX,_nfY,_nfZ);_nfQ.setFromRotationMatrix(_nfM);h.parent.updateWorldMatrix(true,false);h.parent.getWorldQuaternion(_nfQ2);_nfQ.premultiply(_nfQ2.invert());h.quaternion.copy(h.userData.nq0).slerp(_nfQ,w);}
function npFishPose(o,st,dt){const h=o.held,d=h&&ITEMS[o.heldId];if(!d||d.cat!=='rod'||st.f&16)return;const F=o.f,g=F.g,U=h.userData,e=st.e,ph=e?e[3]|0:0,fd=!!st.fd;
  if(!U.nq0){U.nq0=h.quaternion.clone();U.np0=h.position.clone();}
  if(U.hook){U.hook.visible=!ph&&!fd;if(U.hook.visible&&U.hook.parent){U.hook.parent.updateMatrixWorld();U.hook.quaternion.copy(U.hook.parent.getWorldQuaternion(_nfQ).invert());}}
  /* heitto alkaa, kun siima ilmestyy lentoon */
  if(ph===NF_FLY&&o.fPh!==NF_FLY&&o.fPh!==NF_CH||ph===NF_FLY&&o.fPh===NF_CH)o.fCt=0;if(o.fCt!=null){o.fCt+=dt;if(o.fCt>.52)o.fCt=null;}
  if(ph===NF_PULL&&o.fPh!==NF_PULL)o.fSt=0;if(o.fSt!=null){o.fSt+=dt;if(o.fSt>.6)o.fSt=null;}o.fPh=ph;
  const T=e?clamp(+e[4]||0,0,1.2):0,fish=!!ph||fd,cast=o.fCt!=null,t=o.fCt||0,virv=!!(o.rig&&o.rig.reel);o.fK=lerp(o.fK||0,fish?1:0,kExp(6,dt));o.fTe=lerp(o.fTe||0,ph===NF_PULL?T:0,kExp(6,dt));
  const yaw=g.rotation.y,tm=playTime;
  if(U.bend&&U.bend.length){const kg=e&&e[6]?Math.min(1,Math.sqrt(Math.max(0,+e[6]))/2.4):0,tg=.05+(ph===NF_PULL?.16+kg*.3+o.fTe*.45+.05*Math.sin(tm*9):0)+(fd?.2:0);o.fBd=lerp(o.fBd||0,tg,kExp(7,dt));U.bend[0].rotation.x=o.fBd*.35;if(U.bend[1])U.bend[1].rotation.x=o.fBd*.65;}
  if(virv){/* virveli: molemmat kädet rinnan eteen, oikea veivaa */
    g.updateMatrixWorld(true);F.armL.getWorldPosition(_nfA);F.armR.getWorldPosition(_nfB);const lx=_nfA.x-_nfB.x,lz=_nfA.z-_nfB.z,ll=Math.hypot(lx,lz)||1,ck=ph===NF_CH?clamp(T,0,1):0,sw=cast?(t<.12?t/.12:Math.max(0,1-(t-.12)/.38)):0;
    o.fUp=lerp(o.fUp||0,sstep(0,1,ck),kExp(cast?30:8,dt));const up=o.fUp*.3-sw*.08,fw=.34-o.fUp*.16+sw*.16;
    _nlA.set((_nfA.x+_nfB.x)/2+Math.sin(yaw)*fw+lx/ll*.07,(_nfA.y+_nfB.y)/2-.2+up,(_nfA.z+_nfB.z)/2+Math.cos(yaw)*fw+lz/ll*.07);armIK(F.armL,F.elbowL,_nlA,1,_poleBowL);
    const pa=ph===NF_CH?.45+1.05*o.fUp:cast?(t<.12?lerp(1.5,-.05,t/.12):lerp(-.05,.45,Math.min(1,(t-.12)/.33))):ph===NF_PULL?.6+.3*Math.min(1,o.fTe):fd?.85:.45;
    o.fPa=lerp(o.fPa==null?pa:o.fPa,pa,kExp(cast?40:9,dt));npRodAim(o,yaw,o.fPa,1);h.position.set(0,0,-.2).applyQuaternion(h.quaternion);o.fPos=1;
    const cr=U.crank,kn=U.knob;if(cr&&kn){if(!U.nside){U.nside=1;h.updateMatrixWorld(true);kn.getWorldPosition(_nfA);F.armR.getWorldPosition(_nfB);const d1=_nfA.distanceTo(_nfB);cr.position.x*=-1;h.updateMatrixWorld(true);kn.getWorldPosition(_nfA);if(_nfA.distanceTo(_nfB)>d1)cr.position.x*=-1;kn.position.x=Math.abs(kn.position.x)*Math.sign(cr.position.x);}
      if(ph===NF_REEL||ph===NF_PULL&&T>.15)o.fCr=(o.fCr||0)+dt*TAU*1.9;cr.rotation.x=o.fCr||0;h.updateMatrixWorld(true);kn.getWorldPosition(_nfA);armIK(F.armR,F.elbowR,_nfA,1,_poleR);}
    }
  else{/* onki: heittokiskaisu, pito edessä, iskussa ja väsytyksessä vapa pystyyn */
    let a=0,pa=fd?.9:ph===NF_PULL?.95:.45;if(o.fSt!=null){const u=o.fSt<.1?sstep(0,1,o.fSt/.1):1-.35*sstep(.1,.6,o.fSt);pa+=.55*u;a-=.45*u;}
    if(ph===NF_PULL){a+=Math.sin(tm*6.5)*.08;pa+=Math.sin(tm*6.5+.6)*.05;}
    if(cast){a=t<.08?-1.7*sstep(0,1,t/.08):t<.22?lerp(-1.7,.35,sstep(0,1,(t-.08)/.14)):lerp(.35,0,sstep(0,1,(t-.22)/.3));pa=t<.08?lerp(.45,1.85,sstep(0,1,t/.08)):t<.22?lerp(1.85,-.15,sstep(0,1,(t-.08)/.14)):lerp(-.15,.45,sstep(0,1,(t-.22)/.3));}
    const w=cast?1:o.fK;if(w>.01){a+=-.85*o.fK;F.armR.rotation.x=lerp(F.armR.rotation.x,0,o.fK)+a;F.elbowR.rotation.x+=Math.min(0,a+.85*o.fK)*.35-.35*o.fK;npRodAim(o,yaw,pa,w);}else h.quaternion.copy(U.nq0);}
  if(o.fTe>.02){F.rig.rotation.x-=o.fTe*.16;F.head.rotation.x+=o.fTe*.1;}}
/* koho/viehe ja siima: pehmeä paikka, aallot paikallisesti, kaareva siima; väsytyksessä kala siiman päässä */
function npLineTick(o,fe,dt){const F=o.f,ph=fe[3]|0,tip=_pvTip,q=o.fbP||(o.fbP=new THREE.Vector3());let x=+fe[0],y=+fe[1],z=+fe[2];
  if(o.held&&o.held.userData.tip){o.held.updateMatrixWorld(true);o.held.userData.tip.getWorldPosition(tip);}else F.hand.getWorldPosition(tip);
  if(!o.fbOn){o.fbOn=1;if(ph===NF_FLY)q.copy(tip);else q.set(x,y,z);}
  if(Math.hypot(q.x-x,q.z-z)>14)q.set(x,y,z);else{const k=kExp(ph===NF_FLY?16:ph===NF_PULL?9:11,dt);q.x=lerp(q.x,x,k);q.y=lerp(q.y,y,k);q.z=lerp(q.z,z,k);}
  const wave=ph===NF_FLOAT&&typeof waveAt==='function'?waveAt(q.x,q.z):0,bx=q.x,by=q.y+wave,bz=q.z,fish=ph===NF_PULL&&FISH_DEF[fe[5]]&&typeof tkFishMesh==='function';
  if(fish){const k=fe[5]+'#'+fe[6];if(o.ffK!==k){npFightOff(o);o.ffK=k;const m=tkFishMesh(fe[5],Math.min(.95,.16+Math.cbrt(clamp(+fe[6]||.4,.02,99))*.24));scene.add(m);o.ff=m;}
    /* kala uimassa vastaan: pää siiman suuntaan (malli pystyssä → kyljelleen), pyrstö lyö */
    _nfZ.set(tip.x-bx,0,tip.z-bz).normalize();o.ff.position.set(bx,by,bz);o.ff.rotation.set(0,Math.atan2(_nfZ.x,_nfZ.z)+Math.sin(playTime*7)*.35,0,'YXZ');o.ff.rotateX(Math.PI/2*.92);const tl=o.ff.userData.tail;if(tl)tl.rotation.x=Math.sin(playTime*20)*.6;}
  else if(o.ff)npFightOff(o);
  o.fb.visible=!fish;o.fb.position.set(bx,by+.02,bz);if(ph===NF_FLOAT)o.fb.rotation.set(Math.sin(playTime*1.7+bx)*.1,0,Math.cos(playTime*1.3+bz)*.1);else o.fb.rotation.set(0,0,0);
  const d=Math.hypot(bx-tip.x,by-tip.y,bz-tip.z),sg=ph===NF_PULL?.012-.01*Math.min(1,+fe[4]||0):ph===NF_FLY?.02:ph===NF_FLOAT?.06:ph===NF_LAND?.05:ph===NF_REEL?.012:.035;o.fSg=lerp(o.fSg==null?sg:o.fSg,sg,kExp(7,dt));const sag=Math.min(2.5,d*o.fSg);
  const a=o.fl3.geometry.attributes.position;for(let i=0;i<NPF_N;i++){const t=i/(NPF_N-1);a.setXYZ(i,lerp(tip.x,bx,t),lerp(tip.y,by+(fish?0:.1),t)-4*t*(1-t)*sag,lerp(tip.z,bz,t));}a.needsUpdate=true;}
function npFightOff(o){if(o.ff){scene.remove(o.ff);o.ff.traverse(q=>{if(q.geometry)q.geometry.dispose();});o.ff=null;}o.ffK='';}

/* ---------- F-TARKASTELUN ESINE NUKELLE ---------- (sama lasku kuin inspect.js inspectPose: ote g, lento fly, pyöritys spin, vasen käsi L) */
function npInspItem(o,pz,k){const F=o.f,h=o.held;
  if(pz.L&&pz.lw>0)armIK(F.armL,F.elbowL,F.g.localToWorld(_nfA.set(pz.L[0],pz.L[1],pz.L[2])),k*pz.lw,_poleBowL);
  if(!h||h.parent!==F.hand)return;const U=h.userData;if(!U.ip0){U.ip0=h.position.clone();U.iq0=h.quaternion.clone();}
  if(pz.spin&&pz.spin.w*k>0){const sp=pz.spin,w=sp.w*k;F.hand.updateMatrixWorld(true);_nfQ.setFromAxisAngle(_nfB.set(0,0,1),INSP_SFLAT);_nfQ.premultiply(_nfQ2.setFromAxisAngle(_nfB.set(0,1,0),sp.th));F.g.getWorldQuaternion(_nlQ3);_nfQ.premultiply(_nlQ3).multiply(U.iq0);
    F.hand.getWorldQuaternion(_nfQ2);_nfQ.premultiply(_nfQ2.invert());h.quaternion.copy(U.iq0).slerp(_nfQ,w);F.hand.getWorldPosition(_nfA);_nfA.addScaledVector(_nfB.set(0,1,0),INSP_SPIN_UP+sp.h);
    _nfB.set(Math.sin(sp.th),0,Math.cos(sp.th)).applyQuaternion(_nlQ3);_nfA.addScaledVector(_nfB,-INSP_KMID);h.position.copy(U.ip0).lerp(F.hand.worldToLocal(_nfA),w);o.inF=1;return;}
  const ga=_iwr(pz.fly?pz.fly.a:pz.g||0)*k;h.quaternion.copy(U.iq0).premultiply(_nfQ2.setFromAxisAngle(_nfB.set(1,0,0),ga));
  if(pz.fly&&k>.5){F.hand.updateMatrixWorld(true);h.position.copy(F.hand.worldToLocal(F.g.localToWorld(_nfA.set(pz.fly.p[0],pz.fly.p[1],pz.fly.p[2]))));}else h.position.copy(U.ip0);o.inF=1;}
function npInspItemOff(o){if(!o.inF)return;o.inF=0;const h=o.held;if(h&&h.userData.ip0){h.position.copy(h.userData.ip0);h.quaternion.copy(h.userData.iq0);}}
