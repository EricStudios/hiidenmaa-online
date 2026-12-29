/* Hiidenmaa – fishphys.js
   v3.27 KALASTUKSEN FYSIIKKA (käyttäjä 25.11., docs/KALASTUS_SUUNNITELMA.md). Ladataan fishbook.js:n jälkeen; tilakone FS on fish.js:ssä.
   PÄÄTE E (koho tai viehe): FS.E = {x,y,z}, nopeus FS.V. Tilat: charge (virvelin voiman lataus) → fly (ballistinen lento) → wait/bite (koho vedessä)
   tai spin (viehe vedessä) tai land (maassa) → retr (kelaus takaisin kärkeen) / pull (kala siimassa, v3.54 väsytys) → hang (kärjessä) → unhook (minipeli).
   HEITTO: lähtönopeus v0 lasketaan niin, että +35° heitto täydellä voimalla lentää vavan enimmäismatkan (onki 16, kuparivapa 20, hiidenvapa 24,
   virveli kelan mukaan 22/30 m). Lineaarinen ilmanvastus FP_DRAG siirtää optimikulman ~35°:een. Tuuli siirtää lentoa ja kohoa kevyesti (FP_WIND_K).
   Tavallinen onki: ei latausta (aina sama voima, kulma ratkaisee). Kela: voima ladataan vasen pohjassa 0,2–1,2 s (palkki).
   MAALLA: koho/viehe kelataan vain takaisin; maata pitkin siima katkeaa FP_LAND_SNAP / m (5 % / 10 m), katkenneen siiman viehe jää maahan.
   VIEHE: vajoaa (TK_SINK), nousee kelatessa (TK_RISE); pohjassa armonaika 0,5 s, sitten 20 % / s kiinni; tärppi pinnalla ×0,95, pohjassa ×0,7.
   Kelataan kärkeen asti (rannalta ilman kautta). KALA: näkyy siimassa jo vedossa (kyljellään, häivytys), taistelee painon ja koon mukaan
   (sivuttaisheilunta), roikkuu kärjessä kunnes otetaan; pois käveleminen tai esineen vaihto pudottaa sen (pomppii, rinteessä vierii, vedessä 0,5 s → ui pois).
   SYVÄ KOUKKU: 3–10 % kalan arvon mukaan → minipeli (mittari täyttyy punaisella alueella; epäonnistuminen = uusi yritys nopeammalla alueella).
   SAALISLAPPU: vasemmalta liukuva lappu (kalan piirros + värilliset tekstit) 6 s, enintään 3 allekkain. */
'use strict';
const FP_G=9.8,FP_DRAG=.38,FP_H0=2,FP_WIND_K=.25,FP_ROD_D={onki:16,kuparivapa:20,hiidenvapa:24},FP_CH=[.2,1.2],FP_PW_MIN=.25,FP_LAND_SNAP=.005,
  FP_TIP_R=1.2,FP_LIFT_R=2.4,FP_RETR_V=6,FP_BOT_GRACE=.5,FP_BOT_SNAG=.2,FP_TOP_K=.95,FP_BOT_K=.7,FP_DEPTH_BAND=.25,FP_WALK_R=3,FP_HOOK_P=[.03,.1],
  FP_FADE_T=.6,FP_SWIM_T=.5,FP_FLOP_T=20,LAPPU_T=6,LAPPU_MAX=3,FP_TETHER_MIN=1.2,FP_LIFT_GAIN=2.2,FP_FLOP_K=1.5,FP_HANG_K=2,FP_FULL_T=[10,30];
/* ---------------- HEITTO ---------------- */
const _fpV0={};
function fpRange(v0,th){let x=0,y=FP_H0,vx=v0*Math.cos(th),vy=v0*Math.sin(th);const dt=1/120;for(let i=0;i<6000;i++){vx-=FP_DRAG*vx*dt;vy+=(-FP_G-FP_DRAG*vy)*dt;x+=vx*dt;y+=vy*dt;if(y<=0)return x;}return x;}
function fpV0(D){if(_fpV0[D])return _fpV0[D];let lo=1,hi=90;const th=35*Math.PI/180;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(fpRange(m,th)<D)lo=m;else hi=m;}return _fpV0[D]=lo;}
const _fpT=new THREE.Vector3();
// v3.29 optimointi: kärki lasketaan kerran ruudussa (updateMatrixWorld rekursiivisesti vain kerran); Low/Medium-ulkoasu FISH_LQ (settings.js applyGfx → fishLQSet)
let FISH_LQ=false;const _fpTC={t:-1,v:new THREE.Vector3()};
function fishLQSet(lq){FISH_LQ=!!lq;}   /* v4.65 oma asetus SET.fishHQ */
function fpTip(out){out=out||_fpT;if(_fpTC.t===playTime&&_fpTC.h===(typeof heldMesh!=='undefined'?heldMesh:null)&&_fpTC.px===P.pos.x&&_fpTC.pz===P.pos.z&&playTime>0)return out.copy(_fpTC.v);fpTip0(out);_fpTC.t=playTime;_fpTC.h=typeof heldMesh!=='undefined'?heldMesh:null;_fpTC.px=P.pos.x;_fpTC.pz=P.pos.z;_fpTC.v.copy(out);return out;}   // v3.34: avaimena myös pelaajan paikka (siirron jälkeen ei vanhaa kärkeä – KORJAUKSET 106)
function fpTip0(out){if(typeof heldMesh!=='undefined'&&heldMesh&&heldMesh.userData.tip){heldMesh.updateMatrixWorld(true);heldMesh.userData.tip.getWorldPosition(out);}
  else if(typeof heldMesh!=='undefined'&&heldMesh){heldMesh.updateMatrixWorld(true);out.set(0,0,ROD_LEN-.1);heldMesh.localToWorld(out);}else out.set(P.pos.x,P.pos.y+1.6,P.pos.z);
  if(dist2(out.x,out.z,P.pos.x,P.pos.z)>16||Math.abs(out.y-P.pos.y)>5)out.set(P.pos.x-Math.sin(camYaw)*1.6,P.pos.y+1.9,P.pos.z-Math.cos(camYaw)*1.6);return out;}   // malli ei vielä päivittynyt (siirto/teleport)
function fpWind(){const k=FP_WIND_K*(WIND.spd||0);return {x:(WIND.x||0)*k,z:(WIND.z||0)*k};}
function fpChargeStart(){FS.st='charge';FS.ch=0;FS.t=0;FS.ox=P.pos.x;FS.oz=P.pos.z;FS.slot=equipped('weapon');FS.rod=rodDef();fishHud();}
function fpChargeTick(dt){if(mouseL&&locked&&state==='play'){FS.ch=Math.min(FP_CH[1]+.3,FS.ch+dt);return;}
  const k=clamp((FS.ch-FP_CH[0])/(FP_CH[1]-FP_CH[0]),0,1),pw=FP_PW_MIN+(1-FP_PW_MIN)*k;FS.st='idle';fishCast(pw);}
function fpChargeK(){return clamp((FS.ch-FP_CH[0])/(FP_CH[1]-FP_CH[0]),0,1);}
/* ---------------- LENTO ---------------- */
function fpFly(dt){const E=FS.E,V=FS.V,w=fpWind(),wy=water.position.y,ns=Math.max(2,Math.ceil(dt*240));for(let s=0;s<ns;s++){const h=dt/ns;   /* v3.32: välivaihe ≤ 1/240 s → heiton pituus sama kaikilla FPS:illä */
    V.x+=-FP_DRAG*(V.x-w.x)*h;V.y+=(-FP_G-FP_DRAG*V.y)*h;V.z+=-FP_DRAG*(V.z-w.z)*h;E.x+=V.x*h;E.y+=V.y*h;E.z+=V.z*h;
    const th=terrainH(E.x,E.z);
    if(th<wy-.05&&E.y<=wy){E.y=wy;fpSplash();return;}
    if(E.y<=th+.03){E.y=th+.03;FS.where='land';FS.st='land';FS.landM=0;FS.Lf=fpLineNow();tkSnd('viehe_maahan')||plSnd('kaytto','poiminta',{v:.3,p:.7});return;}}
  if(FS.t>8){FS.where='land';FS.st='land';}}
function fpSplash(){const E=FS.E,wy=water.position.y,th=terrainH(E.x,E.z);FS.where='water';fpFloatReset();FS.tip0=fpTip(new THREE.Vector3());ripple(E.x,E.z,1.3,.7);setTimeout(()=>ripple(E.x,E.z,.8,.4),260);   /* v3.53 koho asettuu, renkaat */FS.Lf=fpLineNow();FS.body=wbAt(E.x,E.z);FS.bx=E.x;FS.bz=E.z;
  plSnd('onkiminen','loiskahdus',{v:.7*FP_SPLASH_V,pj:FP_SPLASH_PJ,rk:FP_SPLASH_RK,pos:{x:E.x,y:wy,z:E.z}});if(typeof burst==='function')burst(E.x,wy+.05,E.z,0xcfe8f0,5,1.4);
  if(FS.spin){FS.st='spin';FS.ld=0;FS.reelT=0;FS.botT=0;return;}
  FS.st='wait';FS.noFish=!FS.body;if(FS.noFish){FS.biteAt=1e12;FS.nibAt=1e12;}else fishWaitPlan(true);   /* v3.27 kohon syvyys 0–2 m → myös matala vesi käy */
  const bd=fpBaitDepth();FS.bot=bd.bot;if(bd.bot&&!FS.noFish)tkSnd('viehe_pohjaan');}
// v3.27 ongen syötti pohjassa: nostettaessa koukku voi tarttua (TK_ONKI_SNAG, paljon harvemmin kuin virvelin viehe) → koukku ja syötti menetetään, siima lyhenee
function fpOnkiSnag(){if(FS.spin||!FS.bot||Math.random()>=TK_ONKI_SNAG)return false;const r=tkRig();let t='Koukku tarttui pohjaan ja siima katkesi';
  if(r){if(r.hook){t+=` – ${ITEMS[r.hook].n.toLowerCase()} jäi pohjaan (varalla luukoukku)`;r.hook=null;}r.bait=0;FS.bait=false;if(r.line){r.line=null;r.lw=1;t+='. Solmi uusi siima repusta (E)';}invDirty=true;updateGear();}
  plSnd('onkiminen','siima_katkeaa',{v:.8});fishReset(t+'.','warn');return true;}
/* ---------------- KOHO VEDESSÄ: syötin syvyys (kohon korkeus, pöytä) ---------------- */
// syötin syvyys ja onko se pohjassa: koho → rig.fd (pöydällä säädetty) tai vesi on matalampi → pohjassa; viehe → FS.ld
function fpBaitDepth(){const E=FS.E||{x:FS.bx,z:FS.bz},deep=water.position.y-terrainH(E.x,E.z);if(FS.spin){const d=Math.min(FS.ld||0,deep);return {d,bot:d>=deep-FP_DEPTH_BAND,deep};}
  const r=FS.slot&&FS.slot.rig,fd=r&&r.fd!=null?r.fd:TK_FD_DEF,d=Math.min(fd,Math.max(0,deep-.05));return {d,bot:fd>=deep-.1,deep};}
function fpWaitDrift(dt){const E=FS.E;if(!E)return;const w=fpWind(),k=.03;FS.drift=(FS.drift||0);if(FS.drift>2.5)return;const nx=E.x+w.x*k*dt,nz=E.z+w.z*k*dt;
  if(terrainH(nx,nz)<water.position.y-.4){FS.drift+=Math.hypot(nx-E.x,nz-E.z);E.x=nx;E.z=nz;FS.bx=nx;FS.bz=nz;}}
/* ---------------- v3.53 KOHO JA TÄRPPI (käyttäjä 9.12.: "realistisin versio", suunnitelma KALASTUS_SUUNNITELMA.md › v3.53–v3.55) ----------------
   Koho asettuu (makaa → pystyyn, syötti pohjassa → jää vinoon), keinuu aallon mukana (waveAt), renkaat pintaan (RIP). Tärppi lajin kuviolla BITE_PAT:
   vaiheet FS.bph nib (näykkäykset) → take (koho uppoaa/lähtee/nousee ja kaatuu) → late (kala nielee) → kala lähtee. Iskun ajoitus fpStrike: aikainen ohi,
   oikea hetki koukun hk + 0,15, myöhäinen tarttuu mutta syvälle (FS.deepK → fpHookP). Kohon liike jousella (FBO), ei hyppäyksiä. */
const FP_SET_T=.9,FP_SET_BOT=1.13,FP_LATE_T=.8,FP_EARLY_HK=.2,FP_LATE_HK=.9,FP_LATE_DEEP=3,FP_TAKE_HK=.15;
const BITE_PAT={ahven:'dive',kiiski:'dive',kuha:'dive',turska:'dive',siika:'dive',sarki:'twitch',muikku:'twitch',silakka:'twitch',lahna:'lift',made:'lift',kampela:'lift',suutari:'lift',
  hauki:'run',lohi:'run',meritaimen:'run',toutain:'run',ruutana:'slow',suonsilma:'slow'};
const BITE_DEF={dive:{n:[1,3],gap:[.35,.7],win:.9},twitch:{n:[2,4],gap:[.18,.42],win:.7},lift:{n:[0,1],gap:[.6,1],win:1.6},run:{n:[0,1],gap:[.4,.8],win:1.3},slow:{n:[1,2],gap:[.8,1.3],win:1.4}};
const FBO={y:0,vy:0,tilt:Math.PI/2,vt:0,ox:0,oz:0};   // kohon jousi: pystysiirtymä, kallistus, sivusiirtymä
function fpFloatReset(){FBO.y=0;FBO.vy=0;FBO.tilt=Math.PI/2;FBO.vt=0;FBO.ox=0;FBO.oz=0;FS.setT=0;FS.fdT=0;FS.ftT=null;FS.bph=null;FS.bsp=null;FS.deepK=1;}
function fpNib(k){FBO.vy-=(k||1)*.9;FBO.vt+=(Math.random()-.5)*(k||1)*3;if(FS.E)ripple(FS.E.x,FS.E.z,.35+.25*(k||1),.45);tkSnd('koho_nykii')||plSnd('onkiminen','nykaisy',{v:.25+.15*(k||1),pos:{x:FS.bx,y:water.position.y,z:FS.bz}});}
function fpBiteStart(){const sp=fishPick(FS.body,FS.rod,fpBaitDepth())||'ahven',pat=BITE_PAT[sp]||'dive',D=BITE_DEF[pat];
  Object.assign(FS,{st:'bite',bsp:sp,bpat:pat,bph:'nib',bn:Math.round(D.n[0]+Math.random()*(D.n[1]-D.n[0])),bnT:.1+Math.random()*.3,bt:0,deepK:1,
    win:D.win+(FS.rod.win||0)+(fishPhase()===3?FS.rod.night||0:0),bdir:Math.random()<.5?-1:1});}
function fpBiteTick(dt){const D=BITE_DEF[FS.bpat]||BITE_DEF.dive,E=FS.E,wy=water.position.y;FS.bt+=dt;
  if(FS.bph==='nib'){FS.fdT=0;FS.bnT-=dt;if(FS.bnT<=0){if(FS.bn>0){FS.bn--;FS.bnT=D.gap[0]+Math.random()*(D.gap[1]-D.gap[0]);fpNib(FS.bpat==='twitch'?.55:.8);}
      else{FS.bph='take';FS.bt=0;FBO.vy-=1.4;if(E)ripple(E.x,E.z,.8,.6);plSnd('onkiminen','tarppays',{v:.55,pos:{x:FS.bx,y:wy,z:FS.bz}});}}return;}
  const pat=FS.bpat,k=clamp(FS.bt/FS.win,0,1);
  if(FS.bph==='take'){   // koho kertoo lajin: uppoaa (dive), nykii ja uppoaa (twitch), nousee ja kaatuu (lift), lähtee vauhdilla (run), vaeltaa ja uppoaa hitaasti (slow)
    if(pat==='dive')FS.fdT=1;else if(pat==='twitch'){FS.fdT=k<.6?.35+.35*Math.abs(Math.sin(FS.bt*19)):1;}else if(pat==='lift'){FS.fdT=-.35;FS.ftT=Math.PI/2*sstep(.15,.6,k);}
    else if(pat==='run')FS.fdT=sstep(0,.4,k);else FS.fdT=.9*sstep(0,1,k);
    const sp=pat==='run'?1.5:pat==='slow'?.28:pat==='dive'?.35:pat==='twitch'?.2:0;if(sp&&E&&FS.tip0){const dx=E.x-FS.tip0.x,dz=E.z-FS.tip0.z,d=Math.hypot(dx,dz)||1,a=pat==='run'?.9*FS.bdir:pat==='slow'?1.3*FS.bdir:0,c=Math.cos(a),s=Math.sin(a),
        vx=(dx*c-dz*s)/d*sp,vz=(dx*s+dz*c)/d*sp,nx=E.x+vx*dt,nz=E.z+vz*dt;if(terrainH(nx,nz)<wy-.3){E.x=nx;E.z=nz;FS.bx=nx;FS.bz=nz;if(pat==='run'&&Math.random()<dt*6)ripple(nx,nz,.5,.4);}}
    if(FS.bt>=FS.win){FS.bph='late';FS.bt=0;}return;}
  if(FS.bph==='late'){FS.fdT=pat==='lift'?-.2:pat==='slow'||pat==='dive'?.75:pat==='run'?1:.6;if(FS.bt>=FP_LATE_T){const lost=fishLoseBait(.5);if(typeof oddNote==='function')oddNote('miss');msg(lost?'Kala pääsi karkuun – ja vei syötin.':'Kala pääsi karkuun. Odota uutta tärppiä.','warn');
      FS.st='wait';FS.bph=null;FS.bsp=null;FS.fdT=0;FS.ftT=null;fishWaitPlan(false);}}}
// isku (vasen tärpin aikana): ajoitus ratkaisee
function fpStrike(){const ph=FS.bph||'take',p=ph==='nib'?FP_EARLY_HK:ph==='late'?FP_LATE_HK:Math.min(.98,(FS.rod.hk||.7)+FP_TAKE_HK);if(FS.E)ripple(FS.E.x,FS.E.z,.9,.6);
  if(Math.random()<p){FS.deepK=ph==='late'?FP_LATE_DEEP:1;FS.fdT=0;FS.ftT=null;fishHook();return;}
  const lost=fishLoseBait(.3);   /* v3.54 käyttäjä: ei selostusta – koho kertoo */
  FS.st='wait';FS.fdT=0;FS.ftT=null;FBO.vy+=1.2;const back=ph==='nib'&&!lost;FS.bph=null;if(back){FS.biteAt=FS.t+3+Math.random()*5;FS.nibAt=FS.t+1.2;}else{FS.bsp=null;fishWaitPlan(false);}}
// kohon ulkoasu (fishMeshUpd kutsuu): asettuminen, aallot, jousi, kallistus siiman suuntaan
const _fbE=new THREE.Euler();
function fpFloatPose(dt,bx,bz,tip){const wy=water.position.y,w=P.inDun?0:waveAt(bx,bz);FS.setT=(FS.setT||0)+dt;const sk=sstep(0,FP_SET_T,FS.setT),bot=!!FS.bot;
  const ty=-(FS.fdT||0)*.24-.05*Math.sin(Math.PI*Math.min(1,FS.setT/FP_SET_T));FBO.vy+=((ty-FBO.y)*90-FBO.vy*11)*dt;FBO.y+=FBO.vy*dt;
  const tt=FS.ftT!=null?FS.ftT:lerp(Math.PI/2,bot?FP_SET_BOT:0,sk);FBO.vt+=((tt-FBO.tilt)*55-FBO.vt*9)*dt;FBO.tilt+=FBO.vt*dt;
  const e=.6,gx=(waveAt(bx+e,bz)-waveAt(bx-e,bz))/(2*e),gz=(waveAt(bx,bz+e)-waveAt(bx,bz-e))/(2*e);FS.dip=clamp(FS.fdT||0,0,1);
  FS.bob.position.set(bx,wy+w+.02+FBO.y,bz);const yaw=Math.atan2(tip.x-bx,tip.z-bz);FS.bob.rotation.copy(_fbE.set(FBO.tilt+gz*2,yaw,-gx*2,'YXZ'));}
// renkaat veden pintaan (uudelleenkäytettävä joukko)
const RIP={a:[],i:0,geo:null};
function ripple(x,z,s,a){if(P.inDun||typeof scene==='undefined')return;const max=FISH_LQ?4:8;if(!RIP.geo){RIP.geo=new THREE.RingGeometry(.88,1,40);RIP.geo.rotateX(-Math.PI/2);}
  let r=null;if(RIP.a.length<max){const m=new THREE.Mesh(RIP.geo,new THREE.MeshBasicMaterial({color:0xe9f3f5,transparent:true,opacity:0,depthWrite:false}));m.renderOrder=2;m.visible=false;scene.add(m);r={m,t:9,T:1};RIP.a.push(r);}
  else{r=RIP.a[RIP.i%RIP.a.length];RIP.i++;}Object.assign(r,{t:0,T:1.1+s*.5,s:s||.5,a:a??.5,x,z});r.m.visible=true;return r;}
function ripTick(dt){const wy=water.position.y;for(const r of RIP.a){if(r.t>=r.T){if(r.m.visible)r.m.visible=false;continue;}r.t+=dt;const k=Math.min(1,r.t/r.T),sc=.05+r.s*Math.sqrt(k);r.m.scale.set(sc,1,sc);
    r.m.position.set(r.x,wy+(P.inDun?0:waveAt(r.x,r.z))+.015,r.z);r.m.material.opacity=r.a*(1-k)*(1-k);}}
/* v3.33 käyttäjä: KIINTEÄ SIIMA MYÖS ENNEN TÄRPPIÄ. Siiman pituus FS.Lf = kärki → koho/viehe laskeutuessa (virvelillä kelaus lyhentää). Kun pelaaja
   kävelee (maalla tai vedessä) kauemmas, koho/viehe raahautuu perässä – ei kelausta eikä ilmoitusta. Maalle raahattu koho siirtyy tilaan land;
   maata pitkin raahatessa siima voi katketa vain pienellä todennäköisyydellä FP_LAND_SNAP / m (kuten kelatessa). */
// koho/viehe palaa veteen (raahaus maalta): sama kuin laskeutuminen ilman loiskausta – uusi tärppiaikataulu, vesistö ja syvyys
function fpReenter(){const E=FS.E,wy=water.position.y;FS.where='water';fpFloatReset();FS.tip0=fpTip(new THREE.Vector3());FS.body=wbAt(E.x,E.z);FS.bx=E.x;FS.bz=E.z;FS.drift=0;
  if(FS.spin){FS.st='spin';FS.ld=0;FS.reelT=0;FS.botT=0;E.y=wy-.05;}else{E.y=wy;FS.st='wait';FS.noFish=!FS.body;if(FS.noFish){FS.biteAt=1e12;FS.nibAt=1e12;}else fishWaitPlan(true);const bd=fpBaitDepth();FS.bot=bd.bot;}
  if(typeof fishHud==='function')fishHud();}
/* v3.36 käyttäjä ("onki taas kelaa"): siima mitattiin heiluvasta vavan kärjestä → jokainen kääntyminen/heilahdus veti kohoa lähemmäs eikä se palannut
   (räikkä) ja koho tuntui kelautuvan sisään. Nyt pituus FS.Lf mitataan vaakasuoraan pelaajan vartalosta (+ FP_SLACK löysää), joten paikallaan
   seistessä ja kääntyessä koho ei liiku lainkaan; vain poispäin käveleminen raahaa sitä. */
const FP_SLACK=.6;
function fpLineNow(){const E=FS.E;return E?Math.max(FP_TETHER_MIN,Math.hypot(E.x-P.pos.x,E.z-P.pos.z)+FP_SLACK):FP_TETHER_MIN;}
function fpFreeTether(dt){const E=FS.E;if(!E)return false;const wy=water.position.y,hx=E.x-P.pos.x,hz=E.z-P.pos.z,hd=Math.hypot(hx,hz)||1e-4;
  if(!(FS.Lf>0))FS.Lf=fpLineNow();
  if(FS.st==='spin'&&mouseL&&locked&&state==='play')FS.Lf=Math.max(FP_TETHER_MIN,Math.min(FS.Lf,hd+FP_SLACK));   // virvelin kelaus lyhentää siimaa
  if(hd<=FS.Lf)return false;
  const Lh=FS.Lf,nx=P.pos.x+hx/hd*Lh,nz=P.pos.z+hz/hd*Lh,mv=hd-Lh,th=terrainH(nx,nz),wet=th<wy-.05;E.x=nx;E.z=nz;FS.bx=nx;FS.bz=nz;
  if(wet){if(FS.st==='land')fpReenter();else if(FS.st!=='spin')E.y=wy;return false;}   // v3.34 käyttäjä: maalta veteen raahattu koho/viehe kalastaa taas
  E.y=th+.03;if(FS.st!=='land'){FS.st='land';FS.where='land';FS.landM=FS.landM||0;fishHud();}
  FS.landM=(FS.landM||0)+mv;while(FS.landM>=1){FS.landM-=1;if(Math.random()<FP_LAND_SNAP){fpLandSnap();return true;}}
  return false;}
/* ---------------- KELAUS TAKAISIN (ilman kalaa) ---------------- */
/* v3.39 käyttäjä: "onki kelaantuu vaikka ei ole kelaa" – ongella (ei kelaa) vasen NOSTAA vavan: koho/syötti lennähtää kaarena ilman kautta käteen (FP_LIFT_T), ei liu'u pintaa pitkin */
const FP_LIFT_T=.55;
/* v3.47 käyttäjä: onki ei kelaa – nosto kaarena käteen vain, kun koho on lähellä (FP_ARC_R vavan kärjestä). Kauempaa vasen = heilautus:
   koho liukuu FP_SWING m lähemmäs pintaa pitkin ja siima lyhenee saman verran; muuten koho raahataan lähemmäs kävelemällä taaksepäin. */
const FP_ARC_R=4.5,FP_SWING=1.5,FP_SWING_T=.45;
function fpRetrStart(){const prev=FS.st;FS.st='retr';FS.landM=FS.landM||0;FS.fin=0;FS.arc=null;FS.swing=null;
  if(!(FS.rod&&FS.rod.reel)&&FS.E){const E=FS.E,tip=fpTip(),d=Math.hypot(tip.x-E.x,tip.z-E.z);
    if(d<=FP_ARC_R){FS.arc={t:0,x:E.x,y:E.y,z:E.z};plSnd('onkiminen','heitto',{v:.35,p:1.15});}
    else{const m=Math.min(FP_SWING,d-FP_ARC_R*.8);FS.swing={t:0,x:E.x,z:E.z,dx:(tip.x-E.x)/d*m,dz:(tip.z-E.z)/d*m,prev:prev==='land'?'land':'wait'};plSnd('onkiminen','heitto',{v:.22,p:1.3});}}}   // v3.54 käyttäjä: ei 'koho on kaukana' -ohjetta
function fpReelV(){const K=FS.rod&&FS.rod.reel;return K?TK_REEL_V*K.spd*1.6:FP_RETR_V;}
function fpRetr(dt){const E=FS.E,tip=fpTip(),wy=water.position.y;const auto=!(FS.rod&&FS.rod.reel),hold=mouseL&&locked&&state==='play';
  if(FS.swing){const S=FS.swing;S.t+=dt;const k=Math.min(1,S.t/FP_SWING_T),e=k*k*(3-2*k);E.x=S.x+S.dx*e;E.z=S.z+S.dz*e;const th=terrainH(E.x,E.z),wet=th<wy-.08;
    E.y=wet?wy:th+.05;FS.bx=E.x;FS.bz=E.z;if(k>=1){FS.swing=null;FS.st=wet?S.prev:'land';if(FS.Lf!=null)FS.Lf=Math.min(FS.Lf,fpLineNow());}return;}   // v3.47 heilautus lähemmäs
  if(FS.arc){const A=FS.arc;A.t+=dt;const k=Math.min(1,A.t/FP_LIFT_T),e=k*k*(3-2*k),hgt=Math.sin(Math.PI*k)*(1.2+Math.hypot(tip.x-A.x,tip.z-A.z)*.12);
    E.x=lerp(A.x,tip.x,e);E.z=lerp(A.z,tip.z,e);E.y=lerp(A.y,tip.y-.4,e)+hgt;FS.bx=E.x;FS.bz=E.z;if(k>=1){FS.arc=null;fishReset();}return;}   // nosto: kaari ilman kautta, ei maahan tarttumista
  if(!auto&&!hold&&!FS.fin)return;
  const dx=tip.x-E.x,dz=tip.z-E.z,d=Math.hypot(dx,dz);
  if(FS.fin||d<FP_TIP_R){FS.fin=(FS.fin||0)+dt;const k=Math.min(1,FS.fin/.25);E.x=lerp(E.x,tip.x,k);E.y=lerp(E.y,tip.y-.4,k);E.z=lerp(E.z,tip.z,k);if(k>=1){fishReset();}return;}
  const v=fpReelV()*dt,mv=Math.min(v,d);E.x+=dx/d*mv;E.z+=dz/d*mv;FS.bx=E.x;FS.bz=E.z;const th=terrainH(E.x,E.z);
  if(th<wy-.05){E.y=FS.spin?wy-.05:wy;FS.where='water';}else{E.y=th+.03;FS.where='land';FS.landM+=mv;while(FS.landM>=1){FS.landM-=1;if(Math.random()<FP_LAND_SNAP){fpLandSnap();return;}}}
  if(!auto&&typeof tkCrank==='function')tkCrank();}   // v3.86 veivaus silmukkana (tackle.js tkLoopTick)
// siima katkeaa maata pitkin vedettäessä: viehe jää maahan poimittavaksi
function fpLandSnap(){const r=tkRig(),E=FS.E;let t='Siima tarttui maastoon ja katkesi.';
  if(r){if(r.lure){spawnDrop(r.lure,1,E.x,E.y+.15,E.z);t+=` ${ITEMS[r.lure].n} jäi maahan – poimi se.`;r.lure=null;}
    if(r.line){r.line=null;r.lw=1;t+=' Solmi uusi siima repusta (E).';}invDirty=true;updateGear();}
  plSnd('onkiminen','siima_katkeaa',{v:.8});fishReset(t,'warn');}
/* ---------------- VIEHE VEDESSÄ (virveli) ---------------- */
function fpSpin(dt){const hold=mouseL&&locked&&state==='play',E=FS.E,R=FS.rod,U=R.lure,wy=water.position.y,dx=P.pos.x-E.x,dz=P.pos.z-E.z,d=Math.hypot(dx,dz)||1;
  if(hold){const v=TK_REEL_V*R.reel.spd;E.x+=dx/d*v*dt;E.z+=dz/d*v*dt;FS.reelT+=dt;if(typeof tkCrank==='function')tkCrank();}
  FS.bx=E.x;FS.bz=E.z;const deep=wy-terrainH(E.x,E.z);
  if(!U.top){if(hold)FS.ld=Math.max(TK_LURE_MIN,(FS.ld||0)-TK_RISE*dt);else FS.ld=(FS.ld||0)+TK_SINK*(U.sh==='jig'?2:1)*dt;}else FS.ld=.05;
  if(deep<TK_SHORE||d<2.6){fpRetrStart();return true;}   // rannassa viehe nousee vedestä ja kelataan kärkeen asti
  // pohja: armonaika, sitten 20 % / s kiinni
  if(FS.ld>=deep-.04){FS.ld=deep-.04;if(!FS.botT)tkSnd('viehe_pohjaan');   /* v3.86 ei loiskahdusta veden alla (nykaisy → loiskahdus) */FS.botT=(FS.botT||0)+dt;
    if(FS.botT>FP_BOT_GRACE&&Math.random()<1-Math.pow(1-FP_BOT_SNAG,dt)){tkSnag();return true;}}else FS.botT=0;
  E.y=wy-Math.min(FS.ld,deep-.04);
  if(hold){const wb=FS.body;if(wb){let tot=0,fit=0;const bd=fpBaitDepth();for(const sp in FISH_B){const w=fishW(sp,wb);if(!w)continue;tot+=w;fit+=w*tkSpK(sp,R,wb)*fishDepthK(sp,bd.d,bd.bot);}
      const zk=FS.ld<FP_DEPTH_BAND?FP_TOP_K:FS.ld>=deep-FP_DEPTH_BAND?FP_BOT_K:1;
      const rate=fishActivity(wb)*(tot?fit/tot:1)*lureCond(U,wb)*zk/(TK_SPIN_T*R.k)*(DEV&&typeof DEVF!=='undefined'&&DEVF.fishFast?30:1);
      if(FS.reelT>1.2&&Math.random()<dt*rate){FS.dip=1;plSnd('onkiminen','tarppays',{v:.9,pos:{x:E.x,y:wy,z:E.z}});
        if(Math.random()<R.hk){fishHook(true);return true;}msg('Kala kävi vieheessä, mutta ei tarttunut.');FS.reelT=0;}}}
  return false;}
/* ---------------- v3.59 VÄSYTYS: "KÄVELE TAAKSEPÄIN JA ODOTA" (käyttäjä 10.12.; korvaa v3.54:n "vapa vastaan kala" -mallin) ----------------
   Ainoa ohjaus on kävely taaksepäin (pelaajan nopeus poispäin kalasta I.bv): se tuo kalaa. Ei kalaa kohti kävelyä, ei katseen puolta, nappi ei tee mitään.
   PELI VAIN HAASTAVIMMILLA KALOILLA: paino + koko lajinsa parhaat 15 % (fishValue pct ≥ FPX.HARD_P, F.hard). Muut kalat seuraavat rauhassa eivätkä katkaise siimaa.
   Haastava kala: aluksi ja levon jälkeen varoitus 'pre' (kääntyy poispäin) → syöksy 'run' vie siimaa (odota! onki antaa enintään GIVE m) → lepo (kävele).
   Jos syöksyn aikana kävelee taaksepäin – tai juoksee tuoreen ison kalan kanssa –
   kireys > 1 → rasitus kertyy (vähintään 0,5 s) → siima katkeaa (30 % koukku repeää, ei väkäkoukulla). Paikallaan odottaminen on aina turvallista.
   Kelan jarru luistaa (DRAG_T): siima ulos, kireys vaimenee (DRAG_K). Voimat kuluvat syöksyissä → väsynyt kala kyljellään (roll) seuraa kevyesti.
   fpFxStep on puhdas (ei pelin globaaleja): docs/testit/vasytys_sim.mjs ajaa saman tekstin simulaatiossa. */
const FPX={LINE_KG:3,LIFT_KG:1.6,NEAR_R:5,NEAR_T:.45,NEAR_H:2.6,LAND_T:3,DRAG_T:.8,DRAG_K:.45,TIRED:.12,HARD_P:.85,WALK_V:4.6,PRE_T:.55,PRE_T0:1,RUN_DR:.085,TOW_DR:.012,GIVE:5,
  STRAIN_K:2.8,STRAIN_MAX:2,STRAIN_DEC:.7,HOOK_TEAR:.3,LOWER_V:.7,HAND_V:3.4,BTN:0,
  REEL_SHAKE:.15,REEL_PRE:.3,REEL_WH:.5,REEL_TOW:1.2,REEL_RUNK:1.2,WH_P:.15,WH_T:[1.2,2],WH_STA:.6,WH_MAX:1,REEL_JIT:.45,BEACH_K:.6,BEACH_MAX:6};   // v3.81 kela: ravistus/varoitus/jumi hidastavat kelausta, kelaus väsyttää kuin kävely, vahva kala jumittaa (WH_P) hetken
function fpWrap(a){return Math.atan2(Math.sin(a),Math.cos(a));}
function fpTurn(a,b,m){const d=fpWrap(b-a);return a+Math.max(-m,Math.min(m,d));}
function fpFxNew(kg,S,x,z,tx,tz,hard){return {x,z,h:Math.atan2(x-tx,z-tz),mode:hard?'pre':'rest',mt:hard?FPX.PRE_T0:.4,sta:1,T:0,strain:0,t:0,kg,S,sp:0,tw:0,slip:0,hard:!!hard};}
// odotusvaihe: varoitus tai syöksy (näytössä tauko-merkki)
function fpFxWait(F){return !!F&&F.hard&&(F.mode==='pre'||F.mode==='run');}
// v3.81 kela: vahva kala jumittaa hetken → näytä taaksepäin kävely (muuten kelan merkki)
function fpFxWalk(F){return !!F&&!!F.virv&&F.wh>0&&!fpFxWait(F);}
function fpFxStep(F,I,dt,R){const X=FPX,S=F.S,H=F.hard;F.t+=dt;let dx=F.x-I.tx,dz=F.z-I.tz,r=Math.hypot(dx,dz)||1e-4;const out=Math.atan2(dx,dz),taut0=r>=I.L-.3;
  F.tw+=(Math.min(12,Math.max(0,I.bv||0))-F.tw)*(1-Math.exp(-10*dt));const wk=taut0?F.tw/X.WALK_V:0;   // 1 = kävely taaksepäin, ~1,7 = juoksu
  F.mt-=dt;if(F.mode!=='roll'&&F.sta<=X.TIRED){F.mode='roll';F.mt=1e9;}
  if(F.mt<=0){const p=R();let m;if(F.mode==='pre')m='run';else if(!H)m=F.mode==='shake'?'rest':p<.45?'shake':'rest';
    else if(F.mode==='run')m=p<.35?'shake':'rest';else if(F.mode==='shake')m=p<.3?'pre':'rest';else m=p<.5+.3*S?'pre':'shake';
    F.mode=m;F.mt=m==='pre'?X.PRE_T:m==='run'?(1+R()*1.2)*(.8+.6*S):m==='shake'?.4+R()*.5:(1.4+R()*1.6)*(1.2-.4*S);
    if(m==='run')F.h=out+(R()<.5?-1:1)*(.2+R()*.9);
    if(I.virv&&H&&m==='rest'&&F.sta>X.WH_STA&&!(F.whN>=X.WH_MAX)&&R()<X.WH_P){F.wh=X.WH_T[0]+R()*(X.WH_T[1]-X.WH_T[0]);F.whN=(F.whN||0)+1;}else if(m!=='rest')F.wh=0;}   // v3.81 vain kelalla: vahva kala jumittaa → hetki taaksepäin kävelyä (v3.82 harvoin: 15 %, virkeä kala, kerran / kala)
  const run=F.mode==='run',vMax=run?(1+2.6*S)*(.4+.6*F.sta):F.mode==='shake'?.2:F.mode==='roll'?0:.25;
  if(F.mode==='pre')F.h=fpTurn(F.h,out,1.6*dt);else if(F.mode==='rest')F.h+=(R()-.5)*dt;
  F.sp+=(vMax-F.sp)*(1-Math.exp(-4*dt));
  let nx=F.x+Math.sin(F.h)*F.sp*dt,nz=F.z+Math.cos(F.h)*F.sp*dt;dx=nx-I.tx;dz=nz-I.tz;r=Math.hypot(dx,dz)||1e-4;const ux=dx/r,uz=dz/r;
  const k=Math.min(1,Math.max(.3,Math.pow(.2+F.kg,.65)/I.lineKg)),w=Math.min(1.8,wk),sh=F.mode==='shake'?Math.abs(Math.sin(F.t*15)):0;let Tt;
  if(!H)Tt=Math.min(.55,.1+.12*sh+.18*w);   // tavallinen kala: ei vaaraa
  else Tt=(run?(.45+.3*k)*(.55+.45*F.sta):F.mode==='roll'?.05:.1+.2*sh)+w*(run?.55+.3*k:(.2+.45*k*F.sta)*(F.mode==='roll'?.5:1));
  const rl=!!(I.virv&&I.reel);F.reel=rl;F.virv=!!I.virv;if(F.wh>0)F.wh=F.mode==='rest'?Math.max(0,F.wh-dt):0;
  if(rl)Tt=Math.max(Tt,!H?.18+.15*sh:run?X.DRAG_T+.1:F.mode==='roll'?.12:(.25+.35*k*F.sta)*(F.wh>0?1.3:1)+.15*sh)+(w>.2?.08:0);   // v3.81 kelaus kiristää; syöksyssä jarru luistaa
  F.slip=0;if(I.virv&&Tt>X.DRAG_T){F.slipK=Math.min(1,(Tt-X.DRAG_T)/Math.max(.05,X.DRAG_T));Tt=X.DRAG_T+(Tt-X.DRAG_T)*X.DRAG_K;F.slip=1;}   /* v3.86 slipK = luiston voima (vain ääni) */   // jarru luistaa: siima ulos
  let dL=0;if(r>I.L){if(F.slip||H&&run)dL=Math.min(r-I.L,I.give==null?1e9:Math.max(0,I.give));const Lm=I.L+dL;if(r>Lm){nx=I.tx+ux*Lm;nz=I.tz+uz*Lm;r=Lm;}}   // syöksy vie siimaa (onki enintään GIVE m)
  if(rl&&!F.slip)dL-=I.reelV*(F.mode==='roll'?1:F.mode==='shake'?X.REEL_SHAKE:F.mode==='pre'?X.REEL_PRE:run?0:F.wh>0?X.REEL_WH:(1-(H?.4:.35)*S*F.sta)*(H?1-X.REEL_JIT*Math.abs(Math.sin(F.t*2.6+Math.sin(F.t*.9)*2)):1))*dt;   // v3.81 kela tuo siimaa (ei, kun jarru luistaa); v3.82 vahva kala tulee nykien (REEL_JIT), jumissakin 50 %
  F.x=nx;F.z=nz;F.T+=(Tt-F.T)*(1-Math.exp(-10*dt));
  if(H&&F.T>1){F.strain+=Math.min(X.STRAIN_MAX,(F.T-1)*X.STRAIN_K+.25)*dt;if(F.strain>=1)return {ev:!I.keep&&R()<X.HOOK_TEAR?'tear':'snap',dL};}else F.strain=Math.max(0,F.strain-X.STRAIN_DEC*dt);
  if(F.mode!=='roll'){F.sta-=dt*((run?X.RUN_DR*(rl&&F.slip?1+X.REEL_RUNK:1):F.mode==='shake'?X.RUN_DR*.4:0)/(.7+.6*S)+X.TOW_DR*Math.max(w,rl?X.REEL_TOW:0)*(H?1:4));   /* v3.81 jarrua vastaan syöksyvä kala väsyy nopeammin */F.sta=Math.max(0,Math.min(1,F.sta));}
  return {ev:'',dL};}
// siiman kestävyys ja nostoraja tällä vavalla (kg)
function fpLineKg(){return FPX.LINE_KG*((FS.rod&&FS.rod.ten)||1);}
function fpLiftKg(){return FPX.LIFT_KG*((FS.rod&&FS.rod.ten)||1);}
// väsytys päättyy huonosti: siima katkeaa, koukku repeää tai kala irtoaa löysästä siimasta
function fpFightEnd(ev){const n=ITEMS[FS.sp]?ITEMS[FS.sp].n:'Kala';
  if(ev==='snap'){fishLoseBait(1);plSnd('onkiminen','siima_katkeaa',{v:.9});const ex=typeof tkLineBreak==='function'?tkLineBreak():'';fishReset(`Siima katkesi – ${n.toLowerCase()} karkasi.${ex}`,'warn');return;}
  fishLoseBait(ev==='tear'?.5:.3);fishReset(ev==='tear'?`${n} repäisi koukun irti.`:`${n} irtosi löysältä siimalta.`,'warn');}
/* v3.54 KIREYSKAARI tähtäimen ympärillä (#fightArc, ei tekstiä): ulkokaari = kireys (vihreä → keltainen → punainen, sykkii ylikuormassa), sisäkaari = kalan voimat.
   v3.59: kaaret vain haastavalla kalalla (F.hard). Merkki tähtäimen alla: kaksi nuolta alas = kävele taaksepäin (vihreä), tauko ‖ = kala vetää, odota (oranssi).
   Tavallisella kalalla näkyy vain nuolimerkki. Ei näy, kun kala on jo rannalla (F.land). */
const ARC={el:null,T:0,s:1,o:0};
function fpArcEl(){if(ARC.el)return ARC.el;const el=document.createElement('div');el.id='fightArc';
  el.innerHTML='<svg viewBox="0 0 120 120" width="120" height="120"><circle class="faBg" cx="60" cy="60" r="46" pathLength="100"/><circle class="faT" cx="60" cy="60" r="46" pathLength="100"/>'+
    '<circle class="faS" cx="60" cy="60" r="38" pathLength="100"/><g class="faB"><polyline points="52,76 60,83 68,76"/><polyline points="52,84 60,91 68,84"/></g>'+
    '<g class="faW"><rect x="52" y="76" width="5.5" height="15" rx="1.6"/><rect x="62.5" y="76" width="5.5" height="15" rx="1.6"/></g>'+
    '<g class="faR"><path d="M66.5,79.5 A7.5,7.5 0 1 0 67.4,87.5"/><polyline points="62.6,76.4 67,79.6 62.8,82.8"/></g></svg>';   // v3.81 kelan merkki (kiertonuoli)
  (document.getElementById('hud')||document.body).appendChild(el);ARC.el=el;return el;}
function fpArcTick(dt){const F=FS.st==='pull'&&FISH_B[FS.sp]&&FS.fx&&!FS.fx.land&&state==='play'?FS.fx:null;ARC.o=lerp(ARC.o,F?1:0,kExp(F?8:5,dt));if(!ARC.el&&!F)return;const el=fpArcEl();
  if(ARC.o<.01){if(!el.hidden)el.hidden=true;return;}el.hidden=false;el.style.opacity=ARC.o.toFixed(3);if(!F)return;
  ARC.T=lerp(ARC.T,clamp(F.T,0,1.15),kExp(12,dt));ARC.s=lerp(ARC.s,F.sta,kExp(6,dt));const T=Math.min(1,ARC.T),a=(T*50).toFixed(2),b=(F.sta*50).toFixed(2);
  const t=el.querySelector('.faT'),c=ARC.T>.85?'#e85a4a':ARC.T>.6?'#e8c24a':'#7ad87a';t.setAttribute('stroke-dasharray',`${a} ${(100-a*2).toFixed(2)} ${a}`);t.style.stroke=c;el.classList.toggle('over',F.T>1);
  el.querySelector('.faS').setAttribute('stroke-dasharray',`${b} ${(100-b*2).toFixed(2)} ${b}`);
  el.classList.toggle('easy',!F.hard);el.classList.toggle('wait',fpFxWait(F));el.classList.toggle('reel',!!F.virv);el.classList.toggle('walk',fpFxWalk(F));el.classList.toggle('reeling',!!F.reel);}
/* ---------------- KALA SIIMASSA (veto ja taistelu) ---------------- */
// v3.59 haastava kala = paino + koko lajinsa parhaat 15 % (sama arvo kuin kalakirjan luokissa)
function fpHard(){const sp=FS.sp;if(!FISH_B[sp]||typeof fishValue!=='function')return false;try{return fishValue(sp,FS.kg,FS.cm||fbLen(sp,FS.kg,.5)).pct>=FPX.HARD_P;}catch(e){return false;}}
function fpStr(){const B=FISH_B[FS.sp];if(!B)return .2;const kq=clamp((FS.kg-B.kg[0])/(B.kg[1]-B.kg[0]),0,1);return clamp(.15*FISH_DEF[FS.sp].k+.55*kq+(B.big?.15:0),0,1);}
/* v3.40 käyttäjä: ISKU PEHMEÄKSI – koho nykäisee kohti vapaa (FP_STRIKE_J m) ja painuu, siima kiristyy pehmeästi FP_STRIKE_T:n aikana, kala häivyttyy kohon kohdalle ja alkaa rimpuilla */
const FP_STRIKE_T=.45,FP_STRIKE_J=.55;
function fpPullStart(){const E=FS.E||{x:FS.bx,y:water.position.y,z:FS.bz};FS.E=E;FS.sk0=playTime;FS.bob0={x:E.x,z:E.z};FS.H0={x:E.x,z:E.z};FS.pt=0;FS.bchT=0;FS.nearT=0;FS.landT=0;FS.loose=0;FS.S=fpStr();FS.ph=Math.random()*6;FS.lift=0;FS.T=0;FS.fyaw=null;FS.froll=null;FS.ppx=null;FS.hard=fpHard();FS.fx=FISH_B[FS.sp]?fpFxNew(FS.kg,FS.S,E.x,E.z,P.pos.x,P.pos.z,FS.hard):null;   /* v3.54 väsytysmalli, v3.59 haastava kala */
  {const t=fpTip();FS.L=Math.max(FP_TETHER_MIN,Math.hypot(E.x-t.x,E.y-t.y,E.z-t.z));FS.Lmax=FS.L+FPX.GIVE;}   // v3.29 siiman pituus koukkuun tarttuessa (kiinteä; virvelillä kelaus lyhentää)
  if(FISH_B[FS.sp]){fpFishDrop();const L=fpFishLen(FS.sp,FS.kg),m=tkFishMesh(FS.sp,L);fpFadeMats(m,0);scene.add(m);FS.fm=m;FS.fa=0;}
  if(FISH_B[FS.sp]&&FS.rod&&FS.rod.reel&&typeof tkHintOnce==='function'&&tkHintOnce('kelaus'))msg('Pidä vasen pohjassa: kela tuo kalan. Älä kävele, kun kala syöksyy.');}   // v3.81 kelan ohje kerran   // v3.40 koho näkyy iskun ajan (fishMeshUpd)
function fpFishLen(sp,kg){return Math.min(.95,.16+Math.cbrt(Math.max(.02,kg))*.24);}
function fpFadeMats(g,a){g.traverse(o=>{if(!o.isMesh)return;if(!o.userData.fpm){o.material=o.material.clone();o.userData.fpm=o.material.opacity;}o.material.transparent=a<.999||o.userData.fpm<1;o.material.opacity=o.userData.fpm*a;});}
function fpFishDrop(){if(FS.fm){scene.remove(FS.fm);FS.fm.traverse(o=>{if(o.isMesh){if(o.geometry)o.geometry.dispose();if(o.userData.fpm!=null)o.material.dispose();}});FS.fm=null;}}
/* v3.29 käyttäjä: KIINTEÄ SIIMA. Kala on siiman päässä (FS.L, kärjestä mitattuna). Onki ei kelaa: vapa nousee ylös (FS.lift → siima lyhenee vavan nostolla
   FP_LIFT_GAIN m) ja kalan voi raahata kävelemällä taaksepäin – se seuraa maata pitkin, eikä siima katkea. Virveli kelaa (siima lyhenee) ja raahaus toimii myös.
   Kala nousee kärkeen (fishLift), kun se on kärjen alla (alle 1,4 m vaakaan) tai siima on niin lyhyt, että kala irtoaa maasta/vedestä. Vasen ongella: maalla
   olevan kalan nosto, kun se on alle 4 m päässä. Kala irtoaa vain, jos käsiesine vaihtuu (fpLoseOnLine). */
/* v3.58 käyttäjä: kun kala on koukussa, nappi ei tee mitään (FPX.BTN 0) – kala tuodaan rantaan kävelemällä taaksepäin; kelan jarru antaa siimaa itsestään.
   v3.59: vain taaksepäin kävely ja odotus (haastavalla kalalla syöksyn ajan). Rantaan vedetty kala vedetään käsin luokse ja nostetaan itsestään. */
/* v4.65 käyttäjä: "kala tulee helposti kepin päähän, kun se on siimalla lähellä" – ei erillistä eteenpäin kävelyä. Lähellä = kala alle NEAR_H m päässä vavan kärjestä,
   tai alle NEAR_R m päässä pelaajasta matalassa / siima kelattu lyhyeksi. Kevyt nousee NEAR_T s jälkeen, painava liukuu itse rantaan (beach). Ei syöksyn aikana. */
function fpNear(E,tip,RL,dy0,F){if(!FISH_B[FS.sp]||FS.pt<FP_STRIKE_T+.5||F.mode==='run'||F.mode==='pre')return false;
  if(Math.hypot(E.x-tip.x,E.z-tip.z)<FPX.NEAR_H)return true;if(Math.hypot(E.x-P.pos.x,E.z-P.pos.z)>FPX.NEAR_R)return false;
  return water.position.y-terrainH(E.x,E.z)<.7||RL&&FS.L<=Math.max(FP_TETHER_MIN,dy0+.45)+1.8;}
function fpPull(dt){const E=FS.E,tip=fpTip(),RL=!!(FS.rod&&FS.rod.reel),hold=(RL||!!FPX.BTN)&&mouseL&&locked&&state==='play',wy=water.position.y,fish=!!FISH_B[FS.sp];FS.pt+=dt;
  if(!RL){if(hold&&FS.pt>FP_STRIKE_T)FS.lift=Math.min(1,FS.lift+dt*.9);else if(!hold)FS.lift=Math.max(0,FS.lift-dt*FPX.LOWER_V);}   // v3.41 vapa nousee vain vasen pohjassa; v3.54 irrotus laskee vavan (antaa siimaa)
  else if(!fish&&hold){FS.L=Math.max(FP_TETHER_MIN,FS.L-TK_REEL_V*FS.rod.reel.spd*1.4*dt);if(typeof tkCrank==='function')tkCrank();}   // roska: kelataan suoraan
  fpFishY();const jk=1-Math.pow(1-Math.min(1,(playTime-(FS.sk0??-9))/.14),3),LeF=()=>Math.max(.5,FS.L-FP_STRIKE_J*jk-(RL?0:FS.lift*FP_LIFT_GAIN));let Le=LeF();
  const dy0=Math.max(0,tip.y-E.y),wet0=terrainH(E.x,E.z)<wy-.08,heavy=fish&&wet0&&FS.kg>fpLiftKg();
  if(heavy){const mn=dy0+.45;if(Le<mn){if(RL)FS.L=Math.max(FS.L,mn);else FS.lift=Math.max(0,Math.min(FS.lift,(FS.L-FP_STRIKE_J*jk-mn)/FP_LIFT_GAIN));Le=LeF();}}   // v3.54 liian painava nostettavaksi → raahaa rantaan
  if(fish&&wet0&&FS.fx){const F=FS.fx,Lh=Math.sqrt(Math.max(.04,Le*Le-dy0*dy0));F.x=E.x;F.z=E.z;
    let bv=0;{const ux=P.pos.x-E.x,uz=P.pos.z-E.z,ud=Math.hypot(ux,uz)||1;if(FS.ppx!=null&&dt>1e-4)bv=((P.pos.x-FS.ppx)*ux+(P.pos.z-FS.ppz)*uz)/ud/dt;FS.ppx=P.pos.x;FS.ppz=P.pos.z;}   // v3.59 nopeus poispäin kalasta
    const near=fpNear(E,tip,RL,dy0,F),beach=heavy&&FS.pt>FP_STRIKE_T&&F.mode!=='run'&&F.mode!=='pre'&&(near||RL&&hold&&FS.L<=Math.max(FP_TETHER_MIN,dy0+.45)+.3);
    FS.nearT=near&&!heavy?(FS.nearT||0)+dt:0;if(FS.nearT>FPX.NEAR_T){fishLift();return;}   /* v4.65 lähelle tuotu kala nousee vavan päähän itsestään */
      /* v3.81 siima lyhimmillään: kela raahaa raskaan kalan rantaan (KORJAUKSET 142) */
    const bx0=E.x,bz0=E.z;F.land=false;const R=fpFxStep(F,{tx:tip.x,tz:tip.z,L:Lh,bv,virv:!!RL,reel:RL&&hold&&FS.pt>FP_STRIKE_T&&!beach,reelV:RL?TK_REEL_V*FS.rod.reel.spd*1.4:0,give:RL?null:(FS.Lmax||FS.L)-FS.L,lineKg:fpLineKg(),keep:!!FS.rod.keep},dt,Math.random);   /* v3.81 kela: vasen pohjassa kelaa */
    E.x=F.x;E.z=F.z;FS.T=F.T;FS.S=FS.S||.3;if(R.dL){FS.L=Math.max(FP_TETHER_MIN,FS.L+R.dL);Le=LeF();}
    if(R.ev){fpFightEnd(R.ev);return;}fpFightFx(dt,F,hold);
    FS.bchT=beach?(FS.bchT||0)+dt:0;if(FS.bchT>FPX.BEACH_MAX){fishLift();return;}   /* v3.82 varmistus: raahaus ei jää kesken */
    if(beach){E.x=F.x=bx0;E.z=F.z=bz0;const bx=P.pos.x-E.x,bz=P.pos.z-E.z,bd=Math.hypot(bx,bz)||1,v=Math.min(Math.max(0,bd-.6),TK_REEL_V*(RL?FS.rod.reel.spd:1)*FPX.BEACH_K*dt);E.x+=bx/bd*v;E.z+=bz/bd*v;}}   /* v3.81 kelalla raskas kala raahataan siiman lyhimmästä rantaan pelaajaa kohti – ei kärkeä, joka voi olla veden yllä (KORJAUKSET 142) */
  else{if(fish&&!wet0){FS.landT=(FS.landT||0)+dt;if(FS.landT>FPX.LAND_T&&Math.hypot(P.pos.x-E.x,P.pos.z-E.z)<7){fishLift();return;}}   /* v4.65 varmistus: maalla oleva kala nousee aina */
    FS.T=Math.max(0,(FS.T||0)-dt*2);if(FS.fx){FS.fx.T=FS.T;FS.fx.land=true;}FS.ppx=null;if(!wet0&&FS.pt>.6){FS.L=Math.max(FP_TETHER_MIN,FS.L-FPX.HAND_V*dt);Le=LeF();}}   // v3.54 rantaan vedetty kala vedetään siimasta käsin luokse (v3.58 itsestään, myös kelalla; v3.81 myös roska – ennen jäi maalle siiman mitan päähän)
  fpFishY();const dy=Math.max(0,tip.y-E.y),Lh=Math.sqrt(Math.max(.04,Le*Le-dy*dy)),hx=E.x-tip.x,hz=E.z-tip.z,hd=Math.hypot(hx,hz)||1e-4;
  if(hd>Lh){E.x=tip.x+hx/hd*Lh;E.z=tip.z+hz/hd*Lh;fpFishY();}FS.bx=E.x;FS.bz=E.z;FS.tight=hd>=Lh-.05;
  const h2=Math.hypot(E.x-tip.x,E.z-tip.z),wet=terrainH(E.x,E.z)<wy-.08,hv=fish&&wet&&FS.kg>fpLiftKg();
  if(!hv&&(h2<1.4||Le<=dy+.35)||(!wet&&FS.pt>.6&&h2<4))fishLift();}   // v3.58 rannalla nousee itsestään
// väsytyksen äänet ja renkaat: jarru, ylikuorman narina, ravistus pinnassa
/* v3.86 käyttäjä: koho tai viehe osuu veteen – 3D (kauempana hiljempaa, FP_SPLASH_RK pienentää kuuluvuussädettä), sävel vaihtelee ±FP_SPLASH_PJ */
const FP_SPLASH_V=1.2,FP_SPLASH_PJ=.14,FP_SPLASH_RK=.7;   // v4.11 käyttäjä: heiton loiskahdus +20 % (koho ja viehe osuvat veteen)
function fpFightFx(dt,F,hold){if(typeof tkDrag==='function'){if(F.slip)tkDrag(F);else if(FS.rod&&FS.rod.reel&&hold)tkCrank();}   // v3.86 jarrun luisto ja veivaus silmukoina joka ruutu (tackle.js tkLoopTick)
  FS.fxT=(FS.fxT||0)-dt;if(FS.fxT>0)return;FS.fxT=.45;const E=FS.E,wy=water.position.y;
  if(F.T>.92)tkSnd('siima_kiristyy');
  if(F.mode==='shake'){ripple(E.x,E.z,.5+.4*F.S,.5);tkSnd('kala_loiskii')||plSnd('onkiminen','nykaisy',{v:.5,pos:{x:E.x,y:wy,z:E.z}});}
  else if(F.mode==='run'&&Math.random()<.5)ripple(E.x,E.z,.35,.35);}
// kala irtoaa siimasta (käsiesine vaihtui, kuolema, uinti): maalla se jää sätkimään, vedessä ui pois
function fpLoseOnLine(){const E=FS.E,sp=FS.sp;if(E&&FISH_B[sp]){const wet=terrainH(E.x,E.z)<water.position.y-.08;if(!wet&&!P.dead)fpFlop(sp,FS.kg,FS.cm||fbLen(sp,FS.kg,.5),E.x,E.y+.1,E.z,0,.8,0);fishReset(wet?`${ITEMS[sp].n} irtosi siimasta.`:null,wet?'warn':null);return;}fishReset();}
function fpFishY(){const E=FS.E,wy=water.position.y,th=terrainH(E.x,E.z);const F=FS.st==='pull'&&FS.fx;E.y=th<wy-.08?wy-.04-(F&&F.mode==='run'?.14*F.sta:0):th+.05;}   // v3.54 syöksyssä syvemmällä
// kalan 3D: kyljellään (pää kohti pelaajaa), sivuttaisheilunta painon ja koon mukaan, häivytys näkyviin
const _fpX=new THREE.Vector3(),_fpY=new THREE.Vector3(),_fpZ=new THREE.Vector3(0,1,0),_fpZ2=new THREE.Vector3(),_fpM=new THREE.Matrix4();
function fpFishUpd(dt){const m=FS.fm;if(!m)return;const E=FS.E,dx=P.pos.x-E.x,dz=P.pos.z-E.z,d=Math.hypot(dx,dz)||1,wet=terrainH(E.x,E.z)<water.position.y-.08,S=FS.S||.3,t=FS.t;
  if(!(FS.fa>=1&&m.userData.faded)){if(playTime-(FS.sk0??-9)>FP_STRIKE_T*.35)FS.fa=Math.min(1,(FS.fa||0)+dt/FP_FADE_T);fpFadeMats(m,FS.fa);if(FS.fa>=1)m.userData.faded=1;}   // v3.40 kala näkyviin iskun jälkeen   // v3.29 häivytys vain kunnes valmis
  /* v3.55 kala ui pää edellä liikesuuntaan (pehmeä kääntyminen), selkä ylöspäin; väsyneenä ja maalla kyljellään; ravistuksessa kierähtelee */
  const fx=FS.fx,md=fx&&wet?fx.mode:'',A=wet?(.05+.35*S)*(md==='run'?.5:md==='shake'?1.6:md==='roll'?.15:1):.06,sw=Math.sin(t*(2.2-S)+FS.ph)*A+Math.sin(t*5.3+FS.ph*2)*A*.25;
  const tyaw=wet&&fx&&md!=='roll'?fx.h:Math.atan2(dx,dz);FS.fyaw=FS.fyaw==null?tyaw:FS.fyaw+fpWrap(tyaw-FS.fyaw)*kExp(md==='run'?6:3,dt);
  const troll=!wet?1:md==='roll'?.92:md==='shake'?.45*Math.sin(t*13+FS.ph):md==='rest'?.08:0;FS.froll=FS.froll==null?troll:lerp(FS.froll,troll,kExp(md==='shake'?14:4,dt));
  const yaw=FS.fyaw+Math.sin(t*(wet?6+4*S:9)+FS.ph)*(wet?.18:.3)*(md==='roll'?.3:1),fx_=Math.sin(yaw),fz_=Math.cos(yaw),px=-fz_,pz=fx_;
  m.position.set(E.x+px*sw*.4,E.y,E.z+pz*sw*.4);
  {const r=FS.froll*Math.PI/2,c=Math.cos(r),sn=Math.sin(r);_fpY.set(fx_,0,fz_);_fpX.set(px*sn,c,pz*sn);_fpZ2.crossVectors(_fpX,_fpY);_fpM.makeBasis(_fpX,_fpY,_fpZ2);m.quaternion.setFromRotationMatrix(_fpM);}
  const tl=m.userData.tail;if(tl)tl.rotation.x=Math.sin(t*(wet?(md==='run'?18:md==='roll'?5:11):22))*(md==='roll'?.25:.6);
  if(wet&&Math.random()<dt*(1+S*3)*(md==='shake'?2.5:md==='roll'?.1:.5)*(FISH_LQ?.5:1)&&typeof burst==='function')burst(m.position.x,water.position.y+.03,m.position.z,0xcfe8f0,2,.8+S);}
/* ---------------- KÄRJESSÄ ROIKKUVA KALA PUTOAA (pois käveleminen / esineen vaihto) ---------------- */
const FLOPS=[],_fpE=new THREE.Euler();
function fpHangCheck(dt){const rod=rodDef();if(!rod||(FS.slot&&equipped('weapon')!==FS.slot)||P.dead||P.swim||state==='dead'){fpHangDrop();return true;}   // v3.29 käveleminen ei pudota
  if(FS.fullT>0&&dt){FS.fullT-=dt;if(FS.fullT<=0){FS.fullT=0;msg(`${ITEMS[FS.sp].n} karkasi – reppu täynnä.`,'warn');fpHangDrop(2.4);return true;}}return false;}
function fpHangDrop(jump){const D=FS.dg,sp=FS.sp,kg=FS.kg,cm=FS.cm||(typeof fbLen==='function'?fbLen(sp,kg,Math.random()):0);let x=P.pos.x,y=P.pos.y+1.2,z=P.pos.z;
  if(D){D.piv.updateMatrixWorld(true);x=D.piv.position.x;y=D.piv.position.y-.2;z=D.piv.position.z;D.hold=false;D.t=1e9;FS.dg=null;}
  const a=Math.random()*TAU,j=jump||0;fpFlop(sp,kg,cm,x,y,z,(Math.random()-.5)*1.5+Math.sin(a)*j,.5+j,(Math.random()-.5)*1.5+Math.cos(a)*j);fishReset();}
function fpFlop(sp,kg,cm,x,y,z,vx,vy,vz){const L=fpFishLen(sp,kg),m=tkFishMesh(sp,L);scene.add(m);const F={sp,kg,cm,m,x,y,z,vx,vy,vz,age:0,hop:.4,wt:0,swim:0,ry:Math.random()*TAU,L};
  F.it={x,y,z,r:1.7,flop:F,label:()=>`${ITEMS[sp].n} sätkii maassa – E: poimi`,use:()=>fpFlopPick(F),off:()=>P.inDun||F.swim>0};interactables.push(F.it);FLOPS.push(F);return F;}
function fpFlopKill(F){scene.remove(F.m);F.m.traverse(o=>{if(o.isMesh&&o.geometry)o.geometry.dispose();});const i=interactables.indexOf(F.it);if(i>=0)interactables.splice(i,1);const j=FLOPS.indexOf(F);if(j>=0)FLOPS.splice(j,1);}
function fpFlopPick(F){if(F.swim>0)return;if(!fishCanFit(F.sp,F.kg,F.cm)){msg('Reppu on täynnä.','warn');return;}fpFlopKill(F);fishGive(F.sp,F.kg,F.cm);sfx('pickup');msg(`Poimit kalan: ${ITEMS[F.sp].n}.`);}   // v3.29 täysi reppu: kala jää maahan
function fpFlopTick(dt){const wy=water.position.y;for(let i=FLOPS.length-1;i>=0;i--){const F=FLOPS[i];F.age+=dt;
    if(F.swim>0){F.swim+=dt;const k=Math.min(1,F.swim/FP_SWIM_T),sp=k*3.2;F.ry=lerpAngle(F.ry,F.sdir,kExp(5,dt));F.x+=Math.sin(F.ry)*sp*dt;F.z+=Math.cos(F.ry)*sp*dt;F.y=lerp(F.y,wy-.35,kExp(1.5,dt));
      fpFadeMats(F.m,Math.max(0,1-(F.swim-FP_SWIM_T)/1.5));F.m.position.set(F.x,F.y,F.z);F.m.quaternion.setFromEuler(_fpE.set(0,F.ry+Math.PI/2,Math.PI/2,'YXZ'));   /* uintiasento: selkä ylös, pää uintisuuntaan */
      const tl=F.m.userData.tail;if(tl)tl.rotation.x=Math.sin(F.age*16)*.7;if(F.swim>FP_SWIM_T+1.6)fpFlopKill(F);continue;}
    const th=terrainH(F.x,F.z),inW=th<wy-.05;F.vy-=FP_G*dt;F.x+=F.vx*dt;F.y+=F.vy*dt;F.z+=F.vz*dt;
    if(inW&&F.y<=wy){F.y=wy-.04;F.vy=0;F.vx*=.9;F.vz*=.9;F.wt+=dt;if(F.wt>=FP_SWIM_T){F.swim=1e-4;F.sdir=fpSwimDir(F);fpFadeMats(F.m,1);
        plSnd('onkiminen','loiskahdus',{v:.35,pj:FP_SPLASH_PJ,pos:{x:F.x,y:wy,z:F.z}});tkSnd('kala_karkuun',{v:.5,pos:{x:F.x,y:wy,z:F.z}});   /* v3.86 käyttäjä: loikkii veteen – hiljaa */msg(`${ITEMS[F.sp].n} ui takaisin veteen.`,'warn');const j=interactables.indexOf(F.it);if(j>=0)interactables.splice(j,1);}}
    else{F.wt=0;const g=F.L*.12;if(F.y<=th+g){F.y=th+g;if(F.vy<-1.2){F.vy=-F.vy*.35;F.vx*=.6;F.vz*=.6;tkSnd('kala_pomppii',{v:.45,pj:.08,pos:{x:F.x,y:F.y,z:F.z}});}   /* v3.86 käyttäjä: hiljaa */else F.vy=0;
        const e=.25,gx=(terrainH(F.x+e,F.z)-terrainH(F.x-e,F.z))/(2*e),gz=(terrainH(F.x,F.z+e)-terrainH(F.x,F.z-e))/(2*e),sl=Math.hypot(gx,gz);   // rinteessä vierii alas
        if(sl>.12){F.vx-=gx*FP_G*.45*dt;F.vz-=gz*FP_G*.45*dt;}const fr=Math.max(0,1-(sl>.12?1.2:4)*dt);F.vx*=fr;F.vz*=fr;
        F.hop-=dt;if(F.hop<=0&&F.age<FP_FLOP_T){F.hop=(.45+Math.random()*.8)/FP_FLOP_K;const a=Math.random()*TAU,s=(.4+Math.random()*.9*(1-F.age/FP_FLOP_T))*1.2;F.vy=(1.4+Math.random()*1.4*(1-F.age/FP_FLOP_T))*Math.sqrt(FP_FLOP_K);   /* v3.29 1,5× rimpuilu */F.vx+=Math.sin(a)*s;F.vz+=Math.cos(a)*s;tkSnd('kala_rimpuilee',{pos:{x:F.x,y:F.y,z:F.z}});}}}
    if(!inW&&F.age>FP_FLOP_T+3&&F.vy===0&&Math.hypot(F.vx,F.vz)<.05){fpFlopKill(F);spawnDrop(F.sp,1,F.x,F.y+.1,F.z);drops[drops.length-1].ex={fl:[{kg:F.kg,cm:F.cm,t:fishNow()}]};continue;}   // rauhoittui → tavallinen pudonnut esine
    const ag=Math.max(0,1-F.age/FP_FLOP_T);F.ry+=Math.sin(F.age*9)*dt*3*ag;F.m.position.set(F.x,F.y,F.z);F.m.quaternion.setFromEuler(_fpE.set(Math.PI/2,F.ry,Math.sin(F.age*14)*.35*ag,'YXZ'));   /* kyljellään */
    const tl=F.m.userData.tail;if(tl)tl.rotation.x=Math.sin(F.age*20)*.8*ag;F.it.x=F.x;F.it.y=F.y+.2;F.it.z=F.z;}}
function fpSwimDir(F){let best=Math.random()*TAU,bd=-1e9;for(let i=0;i<12;i++){const a=i/12*TAU,s=water.position.y-terrainH(F.x+Math.sin(a)*5,F.z+Math.cos(a)*5);if(s>bd){bd=s;best=a;}}return best;}
/* ---------------- SYVÄLLE NIELTY KOUKKU: minipeli ---------------- */
/* v3.35 käyttäjä: alue ei nopeudu ollenkaan (ennen +0,07 / yritys ja kapeni) – nopeus vaihtelee pehmeästi ±16 % (HG_SPV) perusnopeuden HG_SP0 ympärillä,
   suunta kääntyy pehmeästi (nopeus lähestyy tavoitetta kExp). Ilmoitus: koukku/uistin jäi kiduksiin. Ohjeena hiiren kuva, joka liikkuu sivuttain silmukassa;
   häipyy kun hiirtä liikutetaan; näytetään 10 ensimmäisellä kerralla (localStorage hmo_hgHint). */
/* v3.83 käyttäjä: punaisen alueen leveys vaihtelee tilanteittain HG_ZW … HG_ZW×HG_ZW_MIN (puolet kapeampi) – hgWidth: arpa (kapein harvinainen, HG_ZW_POW),
   arvokas kala ja syvälle nielty (FS.deepK) kaventavat; leveys pysyy saman irrotuksen ajan (myös uusissa yrityksissä). */
const HG_SP0=.16,HG_SPV=.16,HG_ZW=.2,HG_ZW_MIN=.5,HG_ZW_POW=1.5,HG_HINT_N=10;
const HG={on:false,el:null,c:.5,cv:0,dir:1,zw:HG_ZW,mk:.5,fill:.35,tries:0,t:0,ph:[0,0],hint:false,moved:0};
function fpDeepK(){const r=FS.slot&&FS.slot.rig;if(!r)return 1;if(FS.spin&&r.lure&&TK_LURE[r.lure])return TK_LURE[r.lure].deep??1;const H=TK_HOOK[r.hook];return H&&H.deep!=null?H.deep:1;}   // v3.42 koukun/vieheen ominaisuus
function fpHookP(){const V=typeof fishValue==='function'?fishValue(FS.sp,FS.kg,FS.cm||fbLen(FS.sp,FS.kg,.5)):null;const dk=FS.deepK||1;return Math.min(.3*(dk>1?2:1),lerp(FP_HOOK_P[0],FP_HOOK_P[1],V?clamp(V.pct,0,1):.3)*fpDeepK()*dk);}   // v3.53 myöhäinen isku: nielty syvälle (FS.deepK)
function hgWidth(){const V=typeof fishValue==='function'&&FS.sp?fishValue(FS.sp,FS.kg,FS.cm||fbLen(FS.sp,FS.kg,.5)):null;
  const d=clamp(Math.pow(Math.random(),HG_ZW_POW)*.8+(V?clamp(V.pct,0,1):.3)*.2+((FS.deepK||1)>1?.1:0),0,1);return {zw:HG_ZW*(1-(1-HG_ZW_MIN)*d),d};}
function hgHintN(v){try{if(v!=null)localStorage.setItem('hmo_hgHint',String(v));return +(localStorage.getItem('hmo_hgHint')||0);}catch(e){return 0;}}
const HG_MOUSE='<svg viewBox="0 0 40 46" width="40" height="46"><path d="M4 23h-3m3 0l3-3m-3 3l3 3M36 23h3m-3 0l-3-3m3 3l-3 3" stroke="#f3e6c4" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".75"/><rect x="11" y="6" width="18" height="30" rx="9" fill="rgba(20,16,12,.55)" stroke="#f3e6c4" stroke-width="2"/><line x1="20" y1="6" x2="20" y2="17" stroke="#f3e6c4" stroke-width="1.6"/><rect x="18.6" y="10" width="2.8" height="5" rx="1.4" fill="#e8a44a"/></svg>';
function fpUnhookStart(){const lure=!!(FS.spin&&FS.rod&&FS.rod.lureId),thing=lure?'Uistin':'Koukku';
  const W=hgWidth();Object.assign(HG,{on:true,c:.5,cv:0,dir:Math.random()<.5?-1:1,zw:W.zw,d:W.d,mk:.5,fill:.35,tries:0,t:0,ph:[Math.random()*6,Math.random()*6],moved:0});FS.st='unhook';
  let el=document.getElementById('hookG');if(!el){el=document.createElement('div');el.id='hookG';el.innerHTML='<div class="hgT"></div><div class="hgBar"><i class="hgZ"></i><i class="hgM"></i></div><div class="hgF"><i></i></div><div class="hgMouse">'+HG_MOUSE+'</div><div class="hgH">Liikuta hiirtä sivuttain – pidä viiva punaisella alueella</div>';document.getElementById('hud').appendChild(el);}
  el.querySelector('.hgT').textContent=W.d>.65?`${thing} jäi todella pahasti kiinni – syvälle kiduksiin!`:`${thing} jäi pahasti kiinni – kiduksiin!`;msg(`${thing} jäi kiduksiin – irrota varovasti.`,'warn');
  const n=hgHintN();HG.hint=n<HG_HINT_N;el.querySelector('.hgMouse').classList.toggle('off',!HG.hint);el.querySelector('.hgMouse').style.display=HG.hint?'':'none';if(HG.hint)hgHintN(n+1);
  el.hidden=false;HG.el=el;tkSnd('koukku_syvalla');}
function fpUnhookMove(dx){if(!HG.on)return false;HG.mk=clamp(HG.mk+dx*.0026,0,1);HG.moved+=Math.abs(dx);if(HG.hint&&HG.moved>40){HG.hint=false;HG.el&&HG.el.querySelector('.hgMouse').classList.add('off');}return true;}
// nopeus: perus × (1 ± 16 %) pehmeästi (kaksi hidasta siniaaltoa), ei kasva yrityksistä
function hgSpeed(t){return HG_SP0*(1+HG_SPV*(.6*Math.sin(t*.9+HG.ph[0])+.4*Math.sin(t*1.7+HG.ph[1])));}
function fpUnhookTick(dt){if(!HG.on)return;if(fpHangCheck(dt)){fpUnhookEnd();return;}HG.t+=dt;
  if(Math.random()<dt*.35)HG.dir=-HG.dir;if(HG.c<=HG.zw/2+.02)HG.dir=1;else if(HG.c>=1-HG.zw/2-.02)HG.dir=-1;
  HG.cv+=(HG.dir*hgSpeed(HG.t)-HG.cv)*kExp(3,dt);HG.c=clamp(HG.c+HG.cv*dt,HG.zw/2,1-HG.zw/2);
  const inZ=Math.abs(HG.mk-HG.c)<=HG.zw/2;HG.fill=clamp(HG.fill+(inZ?.42:-.28)*dt,0,1);
  const el=HG.el;el.querySelector('.hgZ').style.cssText=`left:${(HG.c-HG.zw/2)*100}%;width:${HG.zw*100}%`;el.querySelector('.hgM').style.left=`${HG.mk*100}%`;el.querySelector('.hgF i').style.width=`${HG.fill*100}%`;el.classList.toggle('in',inZ);
  if(HG.fill>=1){fpUnhookEnd();tkSnd('koukun_irrotus');fishTake(false,true);return;}
  if(HG.fill<=0){HG.tries++;HG.fill=.35;el.querySelector('.hgT').textContent=`Uusi yritys (${HG.tries + 1}) – ${FS.spin?'uistin':'koukku'} on yhä kiduksissa`;tkSnd('koukku_syvalla');}}
function fpUnhookEnd(){HG.on=false;if(HG.el)HG.el.hidden=true;}
/* ---------------- SAALISLAPPU (vasemmalta) ---------------- */
function lappu(img,html,o){o=o||{};let box=document.getElementById('lappuBox');if(!box){box=document.createElement('div');box.id='lappuBox';document.getElementById('hud').appendChild(box);}
  const el=document.createElement('div');el.className='lappu'+(o.cls?' '+o.cls:'');el.innerHTML=`${img?`<img src="${img}" alt="">`:''}<div class="lpT">${html}</div>`;box.prepend(el);
  while(box.children.length>LAPPU_MAX){const x=box.lastElementChild;x.remove();}
  requestAnimationFrame(()=>el.classList.add('on'));tkSnd('lappu_liuku');const T=(o.t||LAPPU_T)*1000;
  let left=T;const tick=()=>{if(!openPanel)left-=250;if(left>0&&el.isConnected){setTimeout(tick,250);return;}el.classList.remove('on');el.classList.add('off');setTimeout(()=>el.remove(),450);};setTimeout(tick,250);return el;}   /* v4.91 aika ei kulu, kun valikko on auki: lappu on silloin piilossa (panels.js) */
// ennätyskalan teema (music/raw/tapahtumat/ennatyskala; main.js musicCtx 'rec' soi kerran loppuun) – ei pomotaistelun aikana
function fpRecordMusic(){const M=window.__mus;if(!M||!M.has||!M.has('mu/tapahtumat/ennatyskala_'))return;if(typeof BB!=='undefined'&&BB.m&&!BB.m.dead)return;MUS_FB.rec={t:playTime,seen:false};}
/* ---------------- VIRVELIN ASENTO (player.js kutsuu bookPosen jälkeen) ----------------
   Vapa vasemmassa kädessä (state.js virvHeld), vavan suunta maailmassa: katseen suunta, kallistus 26° ylös; latauksessa vapa kallistuu taakse,
   heitossa piiskaa eteen. Oikea käsi tarttuu kelan kammen nuppiin (IK) ja pyörittää sitä kelatessa; kampi pyörii käden mukana. */
const VIRV={crank:0,side:0,key:null},_vq=new THREE.Quaternion(),_vq2=new THREE.Quaternion(),_vX=new THREE.Vector3(),_vY=new THREE.Vector3(),_vZ=new THREE.Vector3(),_vM=new THREE.Matrix4(),_vK=new THREE.Vector3(),_vS=new THREE.Vector3(),_vPole=new THREE.Vector3(-.4,-1,-.3);
function virvReeling(){if(!(mouseL&&locked&&state==='play'))return false;const st=FS.st;return st==='spin'||(st==='pull'&&(!!FPX.BTN||!!(FS.rod&&FS.rod.reel))&&!(FS.fx&&FS.fx.slip))||st==='retr'||(st==='land'&&FS.rod&&FS.rod.reel);}
function virvPose(dt){const hm=typeof heldMesh!=='undefined'?heldMesh:null;const on=!!(hm&&hm.userData.virv&&hm.parent===fig.handL&&!P.dead&&!P.insp);
  P.virvK=lerp(P.virvK||0,on?1:0,kExp(10,dt));if(!on||P.virvK<.02)return;const k=P.virvK;
  // vasen käsi eteen (vavan kahva), kyynärvarsi vaakaan
  fig.g.updateMatrixWorld(true);fig.armL.getWorldPosition(_vS);fig.armR.getWorldPosition(_vK);const lx=_vS.x-_vK.x,lz=_vS.z-_vK.z,ll=Math.hypot(lx,lz)||1;   // vasen käsi rinnan eteen (molemmat kädet ylettyvät kelalle)
  // lataus nostaa kädet ylös ja taakse, heitto heilauttaa ne eteen (0,15 s) ja takaisin
  const ck=FS.st==='charge'?sstep(0,1,fpChargeK()):0,ct=playTime-(P.castT??-9),sw=FS.rod&&FS.rod.reel&&ct<.5?(ct<.12?ct/.12:1-(ct-.12)/.38):0;VIRV.up=lerp(VIRV.up||0,ck,kExp(FS.st==='charge'?8:30,dt));
  const up=VIRV.up*.3-sw*.08,fw=.34-VIRV.up*.16+sw*.16;
  _vX.set((_vS.x+_vK.x)/2+Math.sin(P.yaw)*fw+lx/ll*.07,(_vS.y+_vK.y)/2-.2+up,(_vS.z+_vK.z)/2+Math.cos(P.yaw)*fw+lz/ll*.07);armIK(fig.armL,fig.elbowL,_vX,k,_poleBowL);
  if(FS.st==='charge'||sw>0)P.yaw=lerpAngle(P.yaw,camYaw+Math.PI,kExp(18,dt));
  // vavan suunta: kallistus (rad) heiton vaiheen mukaan
  let pa=.45;if(FS.st==='charge')pa=.45+1.05*sstep(0,1,fpChargeK());else if(FS.st==='fly'&&FS.t<.45)pa=FS.t<.12?lerp(1.5,-.05,FS.t/.12):lerp(-.05,.45,(FS.t-.12)/.33);
  else if(FS.st==='pull')pa=.6+.3*clamp(FS.T||0,0,1);else if(FS.st==='hang'||FS.st==='unhook')pa=.85;
  VIRV.pa=lerp(VIRV.pa??pa,pa,kExp(FS.st==='fly'?40:9,dt));const fx=Math.sin(P.yaw),fz=Math.cos(P.yaw),cp=Math.cos(VIRV.pa);
  _vZ.set(fx*cp,Math.sin(VIRV.pa),fz*cp).normalize();_vX.set(0,1,0).cross(_vZ).normalize();_vY.crossVectors(_vZ,_vX);_vM.makeBasis(_vX,_vY,_vZ);_vq.setFromRotationMatrix(_vM);
  fig.g.updateMatrixWorld(true);hm.parent.getWorldQuaternion(_vq2);_vq.premultiply(_vq2.invert());hm.quaternion.slerp(_vq,k);hm.position.set(0,0,-.2*k).applyQuaternion(hm.quaternion);   /* ote kelan yläpuolelta */
  // kampi: oikealle puolelle (lähemmäs oikeaa olkaa) – tarkistetaan kerran per malli
  const cr=hm.userData.crank,kn=hm.userData.knob;if(!cr||!kn)return;if(VIRV.key!==hm.uuid){VIRV.key=hm.uuid;hm.updateMatrixWorld(true);kn.getWorldPosition(_vK);fig.armR.getWorldPosition(_vS);const d1=_vK.distanceTo(_vS);
      cr.position.x=-cr.position.x;hm.updateMatrixWorld(true);kn.getWorldPosition(_vK);const d2=_vK.distanceTo(_vS);if(d2>d1){cr.position.x=-cr.position.x;}VIRV.side=Math.sign(cr.position.x);kn.position.x=Math.abs(kn.position.x)*VIRV.side;}
  if(virvReeling()){const K=FS.rod&&FS.rod.reel;VIRV.crank+=dt*TAU*2.2*(K?K.spd:1);}cr.rotation.x=VIRV.crank;
  hm.updateMatrixWorld(true);kn.getWorldPosition(_vK);if(!P.atk||FS.st!=='idle')armIK(fig.armR,fig.elbowR,_vK,k,_vPole);}
/* ONGEN HEITTO (ei latausta): nopea kiskaisu – käsi nousee taakse yläviistoon (0,08 s), piiskaa eteen (0,14 s) ja palautuu (0,3 s); vapa kallistuu taakse
   nousun ajan. Oikean käden lisäkulma, joten yleinen asento pysyy pohjana. */
function rodCastPose(dt){const hm=typeof heldMesh!=='undefined'?heldMesh:null;if(!hm||hm.userData.virv||!hm.userData.bend||hm.parent!==fig.hand||P.dead||P.insp){P.rodHoldK=0;return;}
  if(!hm.userData.q0)hm.userData.q0=hm.quaternion.clone();hm.quaternion.copy(hm.userData.q0);
  // kalastusasento: kun siima on vedessä, käsi pysyy edessä ja vapa osoittaa veteen (26° ylös)
  const fishing=FS.st!=='idle'&&FS.st!=='charge';P.rodHoldK=lerp(P.rodHoldK||0,fishing?1:0,kExp(6,dt));
  const t=playTime-(P.castT??-9),c=t>=0&&t<=.52;let a=0,pa=FS.st==='hang'||FS.st==='unhook'?.9:FS.st==='pull'?.95+(FS.lift||0)*.3:.45;
  /* v3.42 käyttäjä: ISKU – vapa nykäistään nopeasti ylös (0,1 s) ja jää korkealle; vedossa kädet joustavat kalan rimpuilun tahdissa (painon ja voiman mukaan) */
  if(FS.st==='pull'&&!FS.spin){const ts=playTime-(FS.sk0??-9);if(ts<.6){const up=ts<.1?sstep(0,1,ts/.1):1-.35*sstep(.1,.6,ts);pa+=.55*up;a-=.45*up;}
    const S=FS.S||.3;a+=Math.sin(playTime*6.5+(FS.ph||0))*(.04+.08*S)+Math.sin(playTime*11.3)*.02*S;pa+=Math.sin(playTime*6.5+(FS.ph||0)+.6)*(.03+.06*S);}
  if(c){a=t<.08?-1.7*sstep(0,1,t/.08):t<.22?lerp(-1.7,.35,sstep(0,1,(t-.08)/.14)):lerp(.35,0,sstep(0,1,(t-.22)/.3));pa=t<.08?lerp(.45,1.85,sstep(0,1,t/.08)):t<.22?lerp(1.85,-.15,sstep(0,1,(t-.08)/.14)):lerp(-.15,.45,sstep(0,1,(t-.22)/.3));P.yaw=lerpAngle(P.yaw,camYaw+Math.PI,kExp(25,dt));}
  const h=P.rodHoldK,w=c?1:h;a+=-.85*h;P._cOff=[a,Math.min(0,a+.85*h)*.35-.35*h];fig.armR.rotation.x+=P._cOff[0];fig.elbowR.rotation.x+=P._cOff[1];
  if(w<.01)return;fig.g.updateMatrixWorld(true);const fx=Math.sin(P.yaw),fz=Math.cos(P.yaw),cp=Math.cos(pa);_vZ.set(fx*cp,Math.sin(pa),fz*cp).normalize();_vX.set(0,1,0).cross(_vZ).normalize();_vY.crossVectors(_vZ,_vX);
  _vM.makeBasis(_vX,_vY,_vZ);_vq.setFromRotationMatrix(_vM);hm.parent.getWorldQuaternion(_vq2);_vq.premultiply(_vq2.invert());hm.quaternion.slerp(_vq,w);}
/* v3.55 kalastaja nojaa taaksepäin siiman kireyden mukaan (enintään ~11°), ravistus nykäisee; pehmeä paluu. player.js kutsuu (virvPose/rodCastPose jälkeen) */
function fpBodyLean(dt){const on=FS.st==='pull'&&FS.fx&&!P.dead&&!P.swim,F=FS.fx,tg=on?clamp(FS.T||0,0,1.2)*.16+(F.mode==='shake'?Math.abs(Math.sin(F.t*15))*.04:0):0;
  P.fLean=lerp(P.fLean||0,tg,kExp(on?5:3,dt));if(P.fLean>.002&&fig&&fig.rig){fig.rig.rotation.x-=P.fLean;if(fig.head)fig.head.rotation.x+=P.fLean*.6;}}
/* ---------------- PÄÄSILMUKKA (fish.js fishTick kutsuu) ---------------- */
function fpTick(dt){fpFlopTick(dt);if(RIP.a.length)ripTick(dt);fishSpoilTick(dt);nauPlaqueTick();if(FS.fm&&FS.st==='pull')fpFishUpd(dt);else if(FS.fm)fpFishDrop();fpArcTick(dt);}
