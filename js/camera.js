/* Hiidenmaa – camera.js
   Kolmannen persoonan kamera */
'use strict';

/* ---------------- CAMERA ---------------- */
let shakeAmt=0;function shake(a){shakeAmt=Math.max(shakeAmt,a);}
let camD=null,camTY=null; // pehmennetty kameraetäisyys ja kohteen korkeus
const _camDir=new V3();   // v2.41: uudelleenkäytettävä suunta (ei uutta oliota joka ruutu)
/* v2.73 KUOLINKAMERA: kaatumisen ajan (0,9 s) kamera pysyy paikallaan ja kääntyy kohti kehoa, sitten nousee hitaasti yläviistoon (3,2 m, 3,6 m
   ylös; luolastossa matalammalle) ja kiertää 0,1 rad/s – keho ja leviävä verilammikko näkyvät. Este → kamera lähemmäs. Tyhjyydessä kamera jää paikalleen. */
const _dcL=new THREE.Vector3();
function deathCam(dt){const D=pDeath,c=D.c;
  if(!D.cam){D.cam={a:Math.atan2(camera.position.x-c.x,camera.position.z-c.z),hd:Math.max(1.6,Math.hypot(camera.position.x-c.x,camera.position.z-c.z)),h:camera.position.y-c.y};_dcL.set(c.x,c.y,c.z);}
  if(D.void){camera.lookAt(_dcL);return;}
  const t=D.t,k=sstep(.9,4.5,t),C=D.cam,a=C.a+Math.max(0,t-.9)*.1;let hd=lerp(C.hd,3.2,k),h=lerp(C.h,P.inDun?2.2:3.6,k);
  for(let i=0;i<10;i++){const x=c.x+Math.sin(a)*hd,y=c.y+h,z=c.z+Math.cos(a)*hd;if(!pointBlocked(x,y,z)&&(P.inDun||y>terrainH(x,z)+.4))break;hd=Math.max(.8,hd*.8);h=Math.max(.6,h*.85);}
  camera.position.set(c.x+Math.sin(a)*hd,c.y+h,c.z+Math.cos(a)*hd);
  if(!P.inDun){const th=terrainH(camera.position.x,camera.position.z)+.35;if(camera.position.y<th)camera.position.y=th;}
  _dcL.lerp(_tmpV.set(c.x,c.y,c.z),kExp(4,dt));camera.lookAt(_dcL);
  camera.fov=lerp(camera.fov,65,dt*4);camera.updateProjectionMatrix();if(!D.ash||!D.pile)fig.g.visible=!(D.void&&t>1);}
/* v2.88 kameran rako esteisiin (ennen 0,1 m) ja sivutarkistuksen säde; korkeuden seurannan nopeus */
const CAM_GAP=.22,CAM_R=.2,CAM_TY_K=12.6,CAM_MIN=.1;let camSO=null;   // CAM_MIN: lähin etäisyys, kun seinä on aivan takana (hahmo piilossa alle 1,2 m)
/* v4.74 (käyttäjä: välähdys, kun Gigalla menee veteen ja pois): kamera ei jää aallon pintaan. Pinnan kohdalla kuvan lähitaso leikkasi veden pois ja kirkas pohja välähti
   paljaana, ja aallot vaihtoivat puolta monta kertaa sekunnissa. Nyt kamera on aina selvästi pinnan ylä- tai alapuolella: puoli camWS vaihtuu vasta CAM_WS_H m pinnan läpi ja
   etäisyys pintaan on vähintään m (aallokossa enemmän). Sumu sakenee UWF_T s ja sävy (#uwTint) liukuu. Sama kaikilla grafiikoilla. KORJAUKSET 283. */
let camWS=1,UWF_K=0;const CAM_WS_M=.16,CAM_WS_W=.12,CAM_WS_H=.05,CAM_WS_R=.55,UWF_T=.45;
function camWaterSide(th){const c=camera.position,s=water.position.y+waveAt(c.x,c.z),d=c.y-s,m=CAM_WS_M+CAM_WS_W*(WV.a||0);if(th>s-m-.02)camWS=1;else if(d*camWS<-CAM_WS_H)camWS=-camWS;
  const q=d*camWS;if(q<CAM_WS_R)c.y=s+camWS*(m+Math.max(0,q)*(1-m/CAM_WS_R));}
/* v2.18: kamera menee pinnan läpi; veden alla sumu tihenee ja tummuu syvemmällä (ja yöllä), CAM_UW = syvyys (effects.js updateWaterFx).
   v4.90 käyttäjä: "kun se herää, näyttöön on jäänyt kuolinpaikan efektejä kuin veden alla, sinertävä ja kuplia". SYY (KORJAUKSET 361): herääminen ja kuolinkamera palasivat ennen tätä laskentaa,
   joten CAM_UW jäi kuolinpaikan arvoon. Nyt laskenta ajetaan JOKAISESTA kamerasta (own = kameran oma paikka ratkaisee puolen), ja kun kamera hyppää yli CAM_JUMP m (herääminen, siirto, lataus),
   veden efektit alkavat puhtaalta pöydältä. Uusi kamera → kutsu camUwTick. */
const CAM_JUMP=14,_cuP=new V3();let _cuS=false;
function uwReset(){uwOverlayOff();UWF_K=0;for(const L of [UWF.mouth,UWF.bub,UWF.mote])if(L.a.length){L.a.length=0;uwFlush(L);}if(typeof GBU!=='undefined'){GBU.L.length=0;if(GBU.m)GBU.m.visible=false;}if(typeof FX!=='undefined'&&FX.uwO!==undefined)FX.uw=FX.uwO=FX.wet=0;}
function camUwTick(dt,own){
  if(_cuS&&_cuP.distanceToSquared(camera.position)>CAM_JUMP*CAM_JUMP)uwReset();_cuP.copy(camera.position);_cuS=true;
  if(own)camWS=!P.inDun&&camera.position.y<water.position.y+waveAt(camera.position.x,camera.position.z)?-1:1;
  {const cy=camera.position.y,s=P.inDun?-1e9:water.position.y+waveAt(camera.position.x,camera.position.z);CAM_UW=!P.inDun&&(camWS<0||cy<s)?Math.max(.01,s-cy):0;UWF_K=CAM_UW>0?Math.min(1,UWF_K+dt/UWF_T):0;
   if(CAM_UW>0){const k=sstep(0,28,CAM_UW),l=.25+.75*(typeof lightK==='number'?lightK:1);scene.fog.color.setRGB(lerp(.11,.01,k)*l,lerp(.33,.04,k)*l,lerp(.37,.06,k)*l);
     scene.fog.near=0;scene.fog.far=lerp(13,6,k)   /* v4.81 käyttäjä: veden alla sameampaa, vain lähellä olevat asiat erottuvat (ennen 30…9 m); sama kaikilla grafiikoilla */*(1+1.6*(1-UWF_K)*(1-UWF_K));scene.background.copy(scene.fog.color);
     for(const o of [skyDome,horizonBand,stars,moon,sunDisc,sunGlow,cloudDeck,rain,snow])o.visible=false;for(const c of CLOUDS)c.visible=false;}}   // taivas ei näy pinnan läpi (environment palauttaa joka ruutu)
}
/* vapaa etäisyys kohteesta suuntaan yaw (sama kallistus): sama näytteistys kuin updateCamerassa */
function camFree(tgt,yaw,dist){const c=Math.cos(camPitch),dx=Math.sin(yaw)*c,dy=Math.sin(camPitch),dz=Math.cos(yaw)*c;for(let i=1;i<=30;i++){const t=dist*i/30,x=tgt.x+dx*t,y=tgt.y+dy*t,z=tgt.z+dz*t;if(pointBlocked(x,y,z)||(!P.inDun&&y<terrainH(x,z)+.3))return Math.max(.6,t-dist/30-CAM_GAP);}return dist;}
function updateCamera(dt){
  if(typeof pDeath!=='undefined'&&pDeath&&!pDeath.water&&pDeath.c){deathCam(dt);camUwTick(dt,true);shakeAmt=Math.max(0,shakeAmt-dt*1.5);return;}   // v2.73; v4.90 tärähdys kuluu myös täällä (KORJAUKSET 371)
  if(wakeCam()){camUwTick(dt,true);shakeAmt=Math.max(0,shakeAmt-dt*1.5);return;}const wkO=wakeOrbit();camYaw+=wkO;   /* v4.85 herääminen: ensin silmistä, sitten kierto selän taakse (gestures.js) */
  /* v2.18: kun pelaaja on kokonaan veden alla (P.subm), kamera liukuu pehmeästi lähimpään zoomiin (2,2 m) ja palaa, kun pää nousee pinnalle */
  P.uwZoomK=lerp(P.uwZoomK||0,P.subm&&!P.inDun?1:0,kExp(2.2,dt));
  const aim=P.drawing,wz=wakeZoom(),ds0=lerp(aim?2.4:camDist,2.2,P.uwZoomK),dist=wz<1?Math.max(Math.min(ds0,2.6),ds0*wz):ds0;
  const ty=P.pos.y+1.65-.45*P.crouchK-wakeLow();camTY=camTY===null||Math.abs(ty-camTY)>3?ty:lerp(camTY,ty,kExp(CAM_TY_K,dt));   // v2.88 14 → 12,6 (10 % pehmeämpi pintojen vaihtuessa)
  const tgt=_tmpV.set(P.pos.x,camTY,P.pos.z);
  const right=_tmpV2.set(Math.cos(camYaw),0,-Math.sin(camYaw));
  /* v2.88 olkasiirtymä lyhenee seinän kohdalla (ennen kohdepiste meni seinän sisään, kun pelaaja seisoi kylki seinää vasten → kamera seinän sisällä) */
  {const so0=aim?.75:.55;let so=0;for(let s=.05;s<=so0+1e-6;s+=.05){if(pointBlocked(tgt.x+right.x*(s+CAM_R),tgt.y,tgt.z+right.z*(s+CAM_R)))break;so=s;}
   camSO=camSO===null?so:lerp(camSO,so,kExp((so<camSO?22:4),dt));tgt.addScaledVector(right,Math.min(camSO,so+.02));}
  const dir=_camDir.set(Math.sin(camYaw)*Math.cos(camPitch),Math.sin(camPitch),Math.cos(camYaw)*Math.cos(camPitch));
  // Esteen etäisyys tiheällä näytteistyksellä; kamera tulee lähemmäs nopeasti ja palaa hitaasti (ei nykimistä seinien vieressä).
  let dh=dist;for(let i=1;i<=30;i++){const t=dist*i/30;const x=tgt.x+dir.x*t,y=tgt.y+dir.y*t,z=tgt.z+dir.z*t;if(pointBlocked(x,y,z)||(!P.inDun&&y<terrainH(x,z)+.3)){dh=Math.max(.6,t-dist/30-CAM_GAP);break;}}
  /* v2.88 kameran "pallo": lähitaso on 0,1 m ja n. 0,23 m leveä – jos kameran sivulla tai ylä/alapuolella on seinä, kamera tulee lähemmäs (ei läpinäkyvää seinää) */
  for(let n=0;n<16&&dh>CAM_MIN;n++){const x=tgt.x+dir.x*dh,y=tgt.y+dir.y*dh,z=tgt.z+dir.z*dh;let hit=false;for(const [ox,oy,oz] of [[0,0,0],[right.x,0,right.z],[-right.x,0,-right.z],[0,1,0],[0,-1,0]])if(pointBlocked(x+ox*CAM_R,y+oy*CAM_R,z+oz*CAM_R)){hit=true;break;}if(!hit)break;dh=Math.max(CAM_MIN,dh-.12);}
  /* v4.91 heräämisen kierto: seuraavien 0,7 sekunnin esteet katsotaan valmiiksi, joten kamera tulee lähemmäs rauhallisesti ennen puuta tai seinää eikä hyppää sen kohdalla (KORJAUKSET 372) */
  let cr=dh<camD?22:3.5;if(wkO>.001&&camD!==null){const d0=dh;for(let q=.1;q<.75;q+=.1){const y=camYaw-wkO+wakeOrbit(q);dh=Math.min(dh,camFree(tgt,y,dist));}if(dh<camD&&camD<d0+.1)cr=6;}
  camD=camD===null?dh:lerp(camD,dh,kExp(cr,dt));const d=camD;
  camera.position.copy(tgt).addScaledVector(dir,d);
  if(!P.inDun){const th=terrainH(camera.position.x,camera.position.z)+.35;if(camera.position.y<th)camera.position.y=th;camWaterSide(th);}else camWS=1;
  camera.lookAt(tgt.x-dir.x,tgt.y-dir.y,tgt.z-dir.z);
  if(shakeAmt>0){camera.position.x+=(Math.random()-.5)*shakeAmt;camera.position.y+=(Math.random()-.5)*shakeAmt;shakeAmt=Math.max(0,shakeAmt-dt*1.5);}
  camera.fov=lerp(camera.fov,aim?52:65,dt*8);camera.updateProjectionMatrix();
  fig.g.visible=d>1.2;camYaw-=wkO;
  camUwTick(dt,false);
}
