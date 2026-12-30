'use strict';
/* online 2.0 TYÖLIIKKEET (käyttäjä: "lisää istutukselle ja maanmuokkauksille animaatiot", "animaatiot näkyy kaikilla pelaajilla oikein"). Vain ulkonäkö: ei muuta vahinkoa, ajoitusta eikä sääntöjä.
   Sama koodi omalle ja muiden hahmoille. Avainasennot WORK_K hahmon koordinaateissa (maa y = 0, eteen +z, oikea −x):
     [vaihe 0–1, oikean käden paikka h, varren suunta d, etunoja (rad), lantion lasku (m)]. Käsi IK:lla, esineen kierto suunnasta d (sama lasku kuin hakkuussa: lappeen −y johtaa).
   Oma: workStart(laji, kohta) → P.work → workPoseMe (player.js, asentojen lopuksi). Muut: laji ja lyönnin puoli tilan lipuissa (WORK_BIT, SIDE_BIT, net.js netMyState) → npSwing ja npWork (netplayers.js npTick).
   Uusi työliike: WORK_K + WORK_N (listan LOPPUUN, enintään 7) + workStart-kutsu toimintoon. */
const WORK_N=['','dig','path','raise','restore','plant','water','planthi'],WORK_BIT=19,SIDE_BIT=1<<22,TURN_BIT=1<<23,AIM_BIT=24;
const WORK_K={
  dig:{D:.62,left:.44,K:[[.2,[-.24,1.2,.34],[.12,-.86,.5],.1,.03],[.4,[-.18,1.0,.42],[.08,-.93,.36],.4,.12],[.58,[-.24,.86,.34],[.12,-.6,.79],.32,.1],[.8,[-.12,.98,.4],[.72,-.26,.64],.14,.04]]},
  path:{D:.62,left:.44,K:[[.22,[-.2,1.12,.4],[.05,-.42,.9],.1,.03],[.4,[-.17,.8,.46],[.03,-.7,.71],.42,.13],[.56,[-.18,.98,.42],[.03,-.52,.85],.3,.09],[.74,[-.17,.8,.46],[-.06,-.7,.71],.42,.13]]},
  raise:{D:.62,left:.4,K:[[.22,[-.2,1.26,.4],[.05,.3,.95],.02,.02],[.42,[-.14,.76,.54],[.02,-.58,.81],.5,.14],[.76,[-.22,.76,.3],[.02,-.62,.78],.3,.12]]},
  restore:{D:.7,left:.4,K:[[.2,[-.12,.8,.52],[.3,-.6,.74],.46,.12],[.4,[-.2,.8,.3],[.3,-.62,.72],.28,.1],[.6,[-.16,.8,.52],[-.22,-.6,.76],.46,.12],[.8,[-.24,.8,.3],[-.22,-.62,.74],.28,.1]]},
  plant:{D:1.15,hand:1,K:[[.25,[-.45,.8,.6],[-.06,-.98,.12],1,.48],[.78,[-.45,.8,.6],[-.06,-.98,.12],1,.48]]},
  water:{D:.95,K:[[.28,[-.12,1.1,.44],[.05,.05,1],.08,.02],[.45,[-.08,1.04,.5],[.05,-.8,.6],.2,.05],[.75,[-.08,1.02,.5],[.05,-.86,.5],.2,.05]]}};
WORK_K.planthi=WORK_K.plant;
const _wA=new THREE.Vector3(),_wB=new THREE.Vector3(),_wC=new THREE.Vector3(),_wX=new THREE.Vector3(),_wY=new THREE.Vector3(),_wH=new THREE.Vector3(),_wD=new THREE.Vector3(),_wM=new THREE.Matrix4(),_wQ=new THREE.Quaternion(),_wQ2=new THREE.Quaternion(),_wPoleL=new THREE.Vector3(.9,-.5,-.2);
/* esineen kierto niin, että varsi osoittaa hahmon suuntaan d; −y (terä) johtaa liikettä */
function workHeldQ(F,held,q0,d,w){F.g.updateMatrixWorld(true);F.g.getWorldQuaternion(_wQ);_wC.copy(d).normalize();_wB.set(0,-_wC.z,_wC.y);if(_wB.lengthSq()<1e-4)_wB.set(0,-1,0);_wC.applyQuaternion(_wQ);_wB.applyQuaternion(_wQ);
  _wB.addScaledVector(_wC,-_wB.dot(_wC)).normalize();_wY.copy(_wB).negate();_wX.crossVectors(_wY,_wC).normalize();_wY.crossVectors(_wC,_wX).normalize();_wM.makeBasis(_wX,_wY,_wC);_wQ.setFromRotationMatrix(_wM);
  held.parent.getWorldQuaternion(_wQ2);_wQ.premultiply(_wQ2.invert());held.quaternion.copy(q0).slerp(_wQ,w);}
/* tallenna perusasento ennen IK:ta ja palauta seuraavan ruudun alussa → pehmennys ei lähde IK:n tuloksesta (nykiminen, KORJAUKSET 83) */
function wpSave(F,S,held){if(S.sv)return;S.sv={r:F.armR.quaternion.clone(),l:F.armL.quaternion.clone(),hx:F.head.rotation.x,er:F.elbowR.rotation.x,el:F.elbowL.rotation.x,h:held,q:held?held.quaternion.clone():null};}
function wpRestore(F,S){const v=S&&S.sv;if(!v)return;F.armR.quaternion.copy(v.r);F.armL.quaternion.copy(v.l);F.head.rotation.x=v.hx;F.elbowR.rotation.x=v.er;F.elbowL.rotation.x=v.el;if(v.h&&v.q)v.h.quaternion.copy(v.q);S.sv=null;}
/* jalat maassa: lonkka laskee ja kallistuu, polvet taipuvat (kaksi niveltä), jalkaterä kohdassa z */
function wpLeg(leg,knee,rig,z,w){const l1=Math.abs(knee.position.y)||.4,l2=Math.max(.2,.8-l1),r=rig.rotation.x,c=Math.cos(r),s=Math.sin(r),ly=leg.position.y,lz=leg.position.z,hy=rig.position.y+ly*c-lz*s,hz=rig.position.z+ly*s+lz*c,vy=-hy,vz=z-hz,D=clamp(Math.hypot(vy,vz),.12,l1+l2-.002);
  const a=Math.atan2(vz,-vy),al=Math.acos(clamp((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1)),be=Math.acos(clamp((l1*l1+l2*l2-D*D)/(2*l1*l2),-1,1));leg.rotation.x=lerp(leg.rotation.x,-(a+al)-r,w);knee.rotation.x=lerp(knee.rotation.x,Math.PI-be,w);}
/* yksi ruutu: W = {m laji, t s, y kohteen korkeus} tai null; S = tila hahmoa kohti; still = seisoo paikallaan (jalat ja vartalo mukaan) */
function workPose(F,held,S,W,dt,still){const K=W&&WORK_K[W.m],k=K?W.t/K.D:1,on=!!K&&k<.84;S.w=lerp(S.w||0,on?1:0,kExp(on?15:9,dt));S.b=lerp(S.b||0,on&&still?1:0,kExp(on?11:8,dt));
  if(S.w<.006){S.w=0;S.b=0;S.m='';if(S.z){F.rig.position.z=0;S.z=0;}return false;}
  if(K)S.K=K,S.hi=W.y||0;const KK=S.K;if(!KK)return false;
  F.g.updateMatrixWorld(true);
  if(!S.m){F.hand.getWorldPosition(_wA);F.g.worldToLocal(_wA);S.h=(S.h||new THREE.Vector3()).copy(_wA);S.d=(S.d||new THREE.Vector3()).set(0,-.2,1);S.le=S.dr=0;S.lh=0;}S.m=1;
  /* avainasennon tavoite; vaiheiden välit pehmeästi */
  if(on){const L=KK.K;let i=0;while(i<L.length&&k>L[i][0])i++;const b=L[Math.min(i,L.length-1)],a=i>0?L[i-1]:b,u=a===b?1:sstep(0,1,(k-a[0])/(b[0]-a[0])),f=KK.hand?1-clamp(S.hi/.9,0,.8):1;
    _wH.fromArray(a[1]).lerp(_wB.fromArray(b[1]),u);_wD.fromArray(a[2]).lerp(_wB.fromArray(b[2]),u);const e=kExp(i===0?16:24,dt);S.h.lerp(_wH,e);S.d.lerp(_wD,e);S.le=lerp(S.le,lerp(a[3],b[3],u)*lerp(.35,1,f),e);S.dr=lerp(S.dr,lerp(a[4],b[4],u)*f,e);}
  /* vartalo: noja lonkasta, jalat maassa */
  wpSave(F,S,held);   /* pää mukaan: muuten kallistus kertyi joka ruudulla (KORJAUKSET 266) */
  const b=S.b;if(b>.004){const r=F.rig.rotation.x+S.le,dr=Math.max(S.dr,-F.rig.position.y*.6);F.rig.rotation.x=lerp(F.rig.rotation.x,r,b);const rr=F.rig.rotation.x;F.rig.position.y=lerp(F.rig.position.y,.8-dr-.8*Math.cos(rr),b);F.rig.position.z=b*(-.04-.16*dr-.8*Math.sin(rr));S.z=1;
    F.head.rotation.x-=S.le*.35*b;const st=KK.hand?.12:.2;wpLeg(F.legL,F.kneeL,F.rig,st,b);wpLeg(F.legR,F.kneeR,F.rig,-st*.8,b);}
  F.g.updateMatrixWorld(true);armIK(F.armR,F.elbowR,F.g.localToWorld(_wA.copy(S.h)),S.w,_poleR);
  if(held&&held.parent===F.hand)workHeldQ(F,held,S.sv.q,S.d,S.w);
  if(KK.hand){/* vasen käsi vie siemenen multaan ja taputtaa kahdesti */const pat=k>.34&&k<.8?Math.abs(Math.sin((k-.34)/.46*TAU))*.1:0,y=S.hi+.05+pat;S.lh=lerp(S.lh||0,on&&k>.08?1:0,kExp(9,dt));F.g.updateMatrixWorld(true);armIK(F.armL,F.elbowL,F.g.localToWorld(_wA.set(.1,y,.6)),S.w*S.lh,_wPoleL);}
  else if(KK.left&&held&&held.parent===F.hand&&!S.off){F.g.updateMatrixWorld(true);armIK(F.armL,F.elbowL,held.localToWorld(_wA.set(0,0,KK.left)),S.w,_wPoleL);}
  if(KK===WORK_K.water&&held&&k>.45&&k<.8&&Math.random()<dt*26){held.updateMatrixWorld(true);held.localToWorld(_wA.set(0,.02,.2));burst(_wA.x,_wA.y-.05,_wA.z,0x7fc4e8,1,.7);}
  F.g.updateMatrixWorld(true);return true;}

/* ---------- OMA HAHMO ---------- */
const WPS={};
function workStart(m,c){if(!WORK_K[m])return;const y=c?clamp((c.y??terrainH(c.x,c.z))-P.pos.y,0,1):0;if(m==='plant'&&y>.2)m='planthi';const o=P.work;P.workN=(P.workN|0)^1;if(P.insp&&typeof inspectStop==='function')inspectStop();P.workS=WORK_N.indexOf(m)<<WORK_BIT|(P.workN?TURN_BIT:0);P.workST=performance.now();P.work={m,t:o&&o.m===m&&o.t>.3?.06:0,y};}   /* pohjassa pidetty nappi: seuraava liike jatkuu edellisestä */
function workPoseMe(dt){const W=P.work;if(W){W.t+=dt;const hv=Math.hypot(P.vel.x,P.vel.z);if(W.t>=WORK_K[W.m].D||P.dead||P.swim||P.sit||P.flying||(P.atk&&P.atk.w&&P.atk.w.dmg)||P.insp||(WORK_K[W.m].hand&&hv>1.4))P.work=null;}
  WPS.off=!!offMesh;workPose(fig,heldMesh,WPS,P.work,dt,P.onGround&&!P.swim&&!P.sit&&Math.hypot(P.vel.x,P.vel.z)<.7);}
/* liike lähtee ainakin yhdessä tilaviestissä, vaikka se ehtisi loppua saman hitaan ruudun aikana (P.workS) */
const workFlags=()=>{const s=performance.now()-(P.workST||0)<3000?P.workS|0:0;P.workS=0;return (P.work?WORK_N.indexOf(P.work.m)<<WORK_BIT|(P.workN?TURN_BIT:0):s)|(P.atk&&P.atk.side>0?SIDE_BIT:0)|(P.atk&&P.atk.aimP!=null?Math.round((clamp(P.atk.aimP,-.8,.8)+.8)/1.6*7)<<AIM_BIT:0);};

/* ---------- MUUT PELAAJAT ---------- */
/* liikkeen alku poimitaan jo tilaviestistä (npState): hitaalla laitteella (alle 5 FPS) koko liike mahtuu kahden ruudun väliin ja jäisi muuten näkymättä. Alkaa NP_DELAY myöhemmin kuten muu liike */
function npWorkEv(o,f,now){const kd=f>>WORK_BIT&7,wk=kd?kd+(f&TURN_BIT?8:0):0;if(wk&&wk!==o.qW)o.evW={kd,t:now+NP_DELAY};o.qW=wk;
  if((f&512)&&!kd&&!(f&16)){const sd=f&SIDE_BIT?1:-1;if(sd!==o.qS)o.evS={sd,p:(f>>AIM_BIT&7)/7*1.6-.8,t:now+NP_DELAY};o.qS=sd;}else o.qS=0;}
function npWork(o,st,dt){const S=o.wpS||(o.wpS={}),E=o.evW&&performance.now()>=o.evW.t?o.evW:null,m=E?WORK_N[E.kd]||'':'';   /* vuorobitti vaihtuu joka liikkeellä → sama liike ei ala lopussa uudelleen */
  if(E)o.evW=null;const nw=!!WORK_K[m];if(nw)o.wk={m,t:o.wk&&o.wk.m===m&&o.wk.t>.3?.06:0,y:m==='planthi'?.4:0};if(o.wk){if(!nw)o.wk.t+=dt;if(o.wk.t>=WORK_K[o.wk.m].D||st.f&(4|16))o.wk=null;}
  S.off=!!o.off;workPose(o.f,o.held,S,o.wk,dt,!(st.f&(4|8|16|32768))&&o.spd<.7);}
/* lyönti samoilla käyrillä kuin omalla (player.js swingKeys/spearPose/CHOP_K): kesto ja osumahetki esineen nopeudesta, puoli lipusta (vaihtuu joka lyönnillä) */
const NPW_FIST={spd:.35};
function npSwing(o,st,dt){const F=o.f,fl=st.f,d=ITEMS[o.heldId]||{},wk=fl>>WORK_BIT&7,on=!!(fl&512)&&!wk&&!(fl&16),E=o.evS&&performance.now()>=o.evS.t?o.evS:null;let A=o.sg;
  /* puoli vaihtuu joka lyönnillä → sama lippu ei toista lyöntiä, vaikka se viipyy viiveen takia */
  if(E)o.evS=null;if(E&&!wk&&!(fl&16)){const sd=E.sd;const spd=(d.dmg&&d.spd)||(typeof FIST_W!=='undefined'?FIST_W.spd:0)||NPW_FIST.spd;A=o.sg={sd,t:0,dur:(spd+.2)/PCOMBAT,hit:spd*.55/PCOMBAT,p:E.p,two:!!(d.chop||d.pick)&&!o.off&&!!o.held,sp:o.heldId==='keihas',n:0};A.frm=o.swW>.5&&o.sh?{h:o.sh.clone(),d:o.sd.clone()}:null;}
  if(A){if(E)A.t=0;else A.t+=dt;if(A.t>=A.dur&&!on||A.t>A.dur+.25)A=o.sg=null;}
  const a=!!A;o.swW=lerp(o.swW||0,a?1:0,kExp(a?28:7,dt));if(o.swW<.01){o.swW=0;o.sA=null;return;}
  if(A)o.sT=A.two;const w=o.swW,S=o.sgS||(o.sgS={});
  if(o.sT){if(!o.held||o.held.parent!==F.hand)return;/* kahden käden hakkuu: rig-koordinaatit kuten chopIK */
    F.g.updateMatrixWorld(true);const rh=_wH,rd=_wD;F.hand.getWorldPosition(rh);F.rig.worldToLocal(rh);rd.set(0,-.12,1);if(!o.sh){o.sh=new THREE.Vector3();o.sd=new THREE.Vector3();o.swW<.2;}if(!o.sA){o.sA=1;o.sh.copy(rh);o.sd.copy(rd);}
    if(A){const k=A.t/A.dur,hk=A.hit/A.dur,q=hk*.55,W=sd2(A.sd,'W'),H=sd2(A.sd,'H'),E=sd2(A.sd,'E');let p0,p1,u,arc=0;const f=A.frm||(A.frm={h:rh.clone(),d:rd.clone()});
      if(k<q){u=sstep5(k/q);_wA.copy(f.h).lerp(_wB.fromArray(W.h),u);_wC.copy(f.d).lerp(_wB.fromArray(W.d).normalize(),u);arc=Math.sin(u*Math.PI);_wA.y+=.07*arc;_wA.z+=.1*arc;_wC.z+=.5*arc;}
      else{if(k<hk){p0=W;p1=H;u=sstep(0,1,(k-q)/(hk-q));}else{p0=H;p1=E;u=sstep(0,1,Math.min(1,(k-hk)/.16));}_wA.fromArray(p0.h).lerp(_wB.fromArray(p1.h),u);_wC.fromArray(p0.d).normalize().lerp(_wB.fromArray(p1.d).normalize(),u);
        if(k>hk+.16){u=sstep5((k-hk-.16)/Math.max(.05,1-hk-.16));_wA.lerp(rh,u);_wC.lerp(rd,u);}}
      _wA.y+=.05;_wA.z+=.06;const e=kExp(18,dt);o.sh.lerp(_wA,e);o.sd.lerp(_wC.normalize(),e);}
    else{const e=kExp(9,dt);o.sh.lerp(rh,e);o.sd.lerp(rd,e);}
    wpSave(F,S,o.held);armIK(F.armR,F.elbowR,F.rig.localToWorld(_wA.copy(o.sh)),w,o.sh.x>-.05?_poleChopX:_poleChop);_wD.copy(o.sd).applyQuaternion(F.rig.quaternion);workHeldQ(F,o.held,S.sv.q,_wD,w);
    F.g.updateMatrixWorld(true);armIK(F.armL,F.elbowL,o.held.localToWorld(_wA.set(0,0,.3)),w,_wPoleL);}
  else{if(A){const k=A.t/A.dur,hk=A.hit/A.dur,T=A.sp?spearPose(k,hk,A.p):swingPose(k,hk,...swingKeys(false,A.sd),false),e=o.sA?kExp(k<hk+.12?30:13,dt):1;if(!o.sA)o.sA=[F.armR.rotation.x,F.armR.rotation.z,F.elbowR.rotation.x];for(let i=0;i<3;i++)o.sA[i]=lerp(o.sA[i],T[i],e);}
    if(!o.sA)return;wpSave(F,S,o.held);F.armR.rotation.set(lerp(F.armR.rotation.x,o.sA[0],w),0,lerp(F.armR.rotation.z,o.sA[1],w));F.elbowR.rotation.x=lerp(F.elbowR.rotation.x,o.sA[2],w);
    if(A&&o.held&&o.held.parent===F.hand){F.hand.rotation.set(wristAt(A.t/A.dur,A.hit/A.dur,A.sp,F.armR.rotation.x+F.elbowR.rotation.x,A.p||0)*w,0,0);o.hq=true;}}   /* v4.93 ranne kuten omalla (player.js wristMe) */
  /* askel iskuun kuten omalla */
  if(A&&o.spd<.8){const l=Math.sin(Math.PI*clamp(A.t/A.dur,0,1));F.legL.rotation.x-=.3*l;F.legR.rotation.x+=.2*l;F.kneeL.rotation.x+=.3*l;F.kneeR.rotation.x+=.15*l;F.rig.rotation.x+=.07*l;F.rig.position.y-=.05*l;}}
const sd2=(s,k)=>CHOP_K[k+(s>0?'L':'R')];
/* npTick: ruudun alussa edellisen ruudun IK pois */
function npWorkRestore(o){wpRestore(o.f,o.wpS);wpRestore(o.f,o.sgS);}
