'use strict';
/* Hiidenmaa Online – netplayers.js (v4.44, vaihe 1): muiden pelaajien hahmot. Malli makePlayer() (models.js) + nimikyltti (sprite),
   käsiesine makeHeld ja panssari buildArmor kuten omalla hahmolla. Sijainnit puskuroidaan ja piirretään NP_DELAY ms jäljessä interpoloiden
   (ei nykimistä 15/s päivityksillä). Oma hahmo piirtyy vain kerran: oman tunnisteen tila ei koskaan tule tänne (net.js suodattaa).
   Tila s = [x,y,z,suunta,liput,käsiesine,panssari,ulottuvuus] (net.js netMyState). Hahmo näkyy vain samassa paikassa (ulkona / sama ulottuvuus). */
const NP=new Map(),NP_DELAY=100,NP_BUF=24,NP_TAG_Y=2.42;
/* v4.52 käyttäjä: nimikyltti näkyy vain, kun toista pelaajaa katsoo (ruudun keskeltä lähtevä katse osuu hahmoon, ei seinän takaa), häipyy NP_TAG_FADE s;
   kyltti 8 % kapeampi (NP_TAG_W) ja 10 % pienempi (NP_TAG_S), hieman ylempänä pään yllä */
const NP_TAG_W=.92,NP_TAG_S=.9,NP_TAG_FADE=1,NP_TAG_IN=.15,NP_AIM_R=.55,NP_AIM_MAX=70,NP_AIM_H=[.1,.5,.9,1.3,1.7],NP_LOS_T=.25;
/* v4.50 hp 0–1 (tai null): terveyspalkki nimen alla kuten olennoilla (netpvp.js npTagHp). v4.55 käyttäjä: toisten tasoa ei näytetä – vain nimi ja terveys
   (v4.51:n "· taso N" pois kyltistä, pelaajalistasta ja valikosta) */
const NP_AW_COL='#b3261e',NP_BAR_W=150;   /* v4.63 käyttäjä: terveyspalkki aina saman pituinen (ei nimen mukaan); nimen laatikko venyy */
/* v4.65 lk = {c väri, g nimetön}: nimi pelaajan värillä (vaalennettuna), arvottu nimi harmaana kursiivilla, väripallo edessä */
function npTag(name,hp,aw,lk){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.font="700 30px 'Alegreya Sans',sans-serif";
  const t0=name||'Pelaaja',t=aw?t0+' · poissa':t0;   /* v4.62 välilehti taustalla / puhelin lukossa */const w=Math.min(248,Math.max(g.measureText(t).width+(lk?46:28),NP_BAR_W+16))*NP_TAG_W;g.fillStyle='rgba(12,9,6,.62)';g.beginPath();const x0=(256-w)/2;
  if(g.roundRect)g.roundRect(x0,10,w,44,12);else g.rect(x0,10,w,44);g.fill();g.textBaseline='middle';if(aw){const a=t0+' ',bb='· poissa',wa=g.measureText(a).width,wb=g.measureText(bb).width,sc=Math.min(1,(w-10)/(wa+wb));   /* v4.63 "poissa" tummanpunaisella */
    g.save();g.translate(128-(wa+wb)*sc/2,33);g.scale(sc,1);g.textAlign='left';g.fillStyle='#f3e6d8';g.fillText(a,0,0);g.fillStyle=NP_AW_COL;g.fillText(bb,wa,0);g.restore();}
  else if(lk){if(lk.g)g.font="italic 600 28px 'Alegreya Sans',sans-serif";const tw=Math.min(g.measureText(t).width,w-34),x0=128-(tw+16)/2;g.fillStyle=lk.c;g.strokeStyle='rgba(0,0,0,.75)';g.lineWidth=2;g.beginPath();g.arc(x0+5,32,6,0,Math.PI*2);g.fill();g.stroke();g.textAlign='left';g.fillStyle=lk.g?PCOL_GREY:lk.c;g.fillText(t,x0+17,33,tw);g.fillStyle='rgba(255,246,232,'+(lk.g?0:.45)+')';g.fillText(t,x0+17,33,tw);}
  else{g.fillStyle='#f3e6d8';g.textAlign='center';g.fillText(t,128,33,w-10);}
  if(hp!=null){const bw=NP_BAR_W*NP_TAG_W,bx0=(256-bw)/2;g.fillStyle='rgba(0,0,0,.7)';g.fillRect(bx0,50,bw,7);g.fillStyle=hp>.5?'#7fbf4a':hp>.25?'#d8b23a':'#d0452f';g.fillRect(bx0+1,51,Math.max(0,(bw-2)*hp),5);}
  const tx=new THREE.CanvasTexture(c);const m=new THREE.SpriteMaterial({map:tx,depthTest:false,depthWrite:false,transparent:true});const s=new THREE.Sprite(m);
  s.scale.set(2.2*NP_TAG_S,.55*NP_TAG_S,1);m.opacity=0;s.visible=false;s.position.y=NP_TAG_Y;s.renderOrder=999;s.userData.name=t0;s.userData.bw=NP_BAR_W*NP_TAG_W;return s;}
/* v4.55 käyttäjä: ohut oranssi kylläisyyspalkki terveyspalkin alla – näkyy vasta, kun kylläisyys on alle puolen (NP_HU_SHOW), ja häipyy NP_HU_FADE s,
   kun se nousee yli. Kylläisyys tulee sijaintiviestin kohdassa 11 (net.js netMyState, 5 %:n portain); piirretään uudelleen vain arvon muuttuessa. */
const NP_HU_SHOW=.5,NP_HU_FADE=2,NP_HU_IN=.3,NP_HU_Y=-.224,NP_HU_H=.032;
function npHuBar(o){const c=document.createElement('canvas');c.width=256;c.height=8;const m=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,depthWrite:false,transparent:true,opacity:0});
  const s=new THREE.Sprite(m);s.renderOrder=999;s.visible=false;s.userData.c=c;s.userData.v=-1;o.f.g.add(s);return s;}
function npHuDraw(s,hu,bw){const c=s.userData.c,g=c.getContext('2d');g.clearRect(0,0,256,8);g.fillStyle='rgba(0,0,0,.7)';g.fillRect(0,0,256,8);g.fillStyle='#e8892a';g.fillRect(6,1,Math.max(0,244*hu),6);
  s.material.map.needsUpdate=true;s.userData.v=hu;s.scale.set(2.2*NP_TAG_S*bw/256,NP_HU_H,1);}
function npHuTick(o,dt){const hu=o.hu==null?1:o.hu,want=hu<NP_HU_SHOW;o.huA=clamp((o.huA||0)+(want?dt/NP_HU_IN:-dt/NP_HU_FADE),0,1);
  const a=o.huA*(o.tagA||0);if(a<=.003){if(o.huS)o.huS.visible=false;return;}
  if(!o.huS)o.huS=npHuBar(o);const s=o.huS,bw=o.tag.userData.bw||180;if(want&&(s.userData.v!==hu||s.userData.bw!==bw)){s.userData.bw=bw;npHuDraw(s,hu,bw);}
  s.position.y=NP_TAG_Y+NP_HU_Y*NP_TAG_S;s.material.opacity=a;s.visible=true;}
const npLk=id=>typeof lkOf==='function'&&lkOf(id)?{c:lkCol(id),g:lkAuto(id)}:null;
/* ulkonäkö vaihtui (look.js lkApply): malli, haarniska ja kyltti uudelleen */
function npLook(id){const o=NP.get(id);if(!o)return;const [aid,ao]=String(o.ar||'').split('#');skinSet(o.f,lkSkin(id),ITEMS[aid]?aid:null,+ao||0);const n=o.tag.userData.name;o.f.g.remove(o.tag);npDisposeTag(o.tag);o.tag=npTag(n,null,o.aw,npLk(id));o.f.g.add(o.tag);o.hpS=undefined;}
function npGet(id,name){let o=NP.get(id);if(o){if(name&&o.tag.userData.name!==name){o.f.g.remove(o.tag);npDisposeTag(o.tag);o.tag=npTag(name,null,o.aw,npLk(id));o.f.g.add(o.tag);o.hpS=undefined;}return o;}
  const f=makePlayer(typeof lkSkin==='function'?lkSkin(id):0);f.g.userData.np=id;scene.add(f.g);const tag=npTag(name,null,0,npLk(id));f.g.add(tag);
  o={id,f,tag,buf:[],held:null,heldId:'',ar:'',ph:0,spd:0,px:null,pz:0,dead:0};NP.set(id,o);if(typeof ncPiNew==='function')ncPiNew(o);   /* v4.51 kilpi, selkäesineet (netchar.js) */return o;}
function npDisposeTag(t){if(t.material.map)t.material.map.dispose();t.material.dispose();}
function npState(id,s,name){if(!Array.isArray(s)||s.length<5||!nwFin(s[0],s[1],s[2]))return;const o=npGet(id,name),now=performance.now();
  /* v4.47 paikallaan ei lähetetä joka kerta: liikkeelle lähtiessä edellinen asento toistetaan juuri ennen uutta → ei nykäystä */
  const L=o.buf[o.buf.length-1];if(L&&now-L.t>2000/NET_HZ)o.buf.push(Object.assign({},L,{t:now-1000/NET_HZ}));
  o.buf.push({t:now,x:+s[0],y:+s[1],z:+s[2],r:+s[3]||0,f:s[4]|0,h:String(s[5]||''),a:String(s[6]||''),d:String(s[7]||''),hp:s[8],e:Array.isArray(s[9])?s[9]:null,k:Array.isArray(s[10])?s[10]:null,hu:s.length>11&&isFinite(s[11])?clamp(+s[11],0,1):null,hx:typeof s[12]==='string'?s[12].slice(0,80):'',fd:Array.isArray(s[13])?s[13]:null,sh:isFinite(s[14])?clamp(+s[14],0,2):0,ins:Array.isArray(s[15])&&s[15].length===5&&s[15].every(v=>isFinite(v))?s[15]:null});if(o.buf.length>NP_BUF)o.buf.shift();if(typeof npWorkEv==='function')npWorkEv(o,s[4]|0,now);}
function npRemove(id){const o=NP.get(id);if(!o)return;NP.delete(id);if(o.huS){o.huS.material.map.dispose();o.huS.material.dispose();}npDeathEnd(o,true);if(typeof npFxOff==='function')npFxOff(o);scene.remove(o.f.g);npDisposeTag(o.tag);}
function npClear(){for(const id of [...NP.keys()])npRemove(id);}
const NP_SNAP_D=8;
const npAng=(a,b,k)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return a+d*k;};
function npTick(dt,now){if(!NP.size)return;const T=now-NP_DELAY,myDim=P.inDun?String(P.realm||'dun'):'';
  for(const o of NP.values()){const B=o.buf;if(!B.length)continue;let a=B[0],b=B[0];
    for(let i=B.length-1;i>=0;i--)if(B[i].t<=T){a=B[i];b=B[Math.min(i+1,B.length-1)];break;}
    let k=b.t>a.t?clamp((T-a.t)/(b.t-a.t),0,1):1;if(((a.f^b.f)&16)||dist2(a.x,a.z,b.x,b.z)>NP_SNAP_D*NP_SNAP_D)k=k<1?0:1;   /* v4.62 kuolema/herääminen tai siirto: ei liukua (ruumis jäi puoliväliin, KORJAUKSET 242) */
    const x=lerp(a.x,b.x,k),y=lerp(a.y,b.y,k),z=lerp(a.z,b.z,k),st=k<.5?a:b,F=o.f,g=F.g;
    if(o.dD&&!(st.f&16))npDeathEnd(o);else if(!(st.f&16))o.alive=1;   /* v4.52 herätessä ruumis jää maahan kuten omalla */
    g.visible=st.d===myDim;if(!g.visible){if(typeof npFxOff==='function')npFxOff(o);o.tagA=0;o.tag.visible=false;if(o.huS)o.huS.visible=false;continue;}o.hu=st.f&16?null:st.hu;
    if(o.px!==null&&dt>0){const v=Math.hypot(x-o.px,z-o.pz)/dt;o.spd+= (Math.min(v,12)-o.spd)*kExp(10,dt);}o.px=x;o.pz=z;
    g.position.set(x,(st.f&4)?y-.2:y,z);g.rotation.y=npAng(a.r,b.r,k);
    {const hk=st.h+(st.hx?'#'+st.hx:'');if(hk!==o.heldKey){if(o.held)o.held.parent.remove(o.held);o.held=null;o.heldId=st.h;o.heldKey=hk;o.rig=null;if(st.h&&ITEMS[st.h]){try{o.held=npHeldMesh(o,st.h,st.hx);(ITEMS[st.h].cat==='bow'||(o.rig&&o.rig.reel)?F.handL:F.hand).add(o.held);}catch(e){o.held=null;}}}}   /* v4.56 vavan osat, kalan koko, virveli vasemmassa kädessä */
    if(st.a!==o.ar){o.ar=st.a;const [aid,ao]=st.a.split('#');try{buildArmor(F,ITEMS[aid]?aid:null,+ao||0);const cm=clothMat(ITEMS[aid]?aid:null,F.skin);for(const m of F.cloth)m.material=cm;}catch(e){}}   /* v4.51 koristeltu panssari 'id#koriste' näkyi muille ilman panssaria (KORJAUKSET 211) */
    if(o.gS)gesRestore(o.f,o.gS);npWorkRestore(o);npAnim(o,st.f,dt);npLife(o,st,dt);npSwing(o,st,dt);npWork(o,st,dt);npSwim(o,st,dt);if(o.bk)backLive(o.f,o.bk,o.bkH,o.spd||0,o.ph||0,(o.swS&&o.swS.k)||0,st.f&(4|16|512|1024|32768)?0:lerp(ARM_OUT_W,ARM_OUT_R,o.rK||0));if(typeof npFx==='function')npFx(o,st,dt);if(typeof nsNpPose==='function')nsNpPose(o,st.f);if(st.f&16)npDeathStep(o,st,dt);npGesture(o,st,dt);   /* v4.85 kylmä, säikähdys, riimukivi, herääminen (gestures.js) */npTagVis(o,dt);}}   /* v4.50 tehosteet ja asennot (netpvp.js) */
/* yksinkertainen animaatio: kävely/juoksu (askeltahti nopeuden mukaan), kyykky, hyppy, uinti, kuollut */
function npAnim(o,fl,dt){const F=o.f,run=fl&1,cr=fl&2,sw=fl&4,air=fl&8,dead=fl&16,sp=o.spd;
  if(dead){F.rig.position.y=0;F.rig.rotation.x=0;return;}   /* v4.52 kuolleen asento npDeathStep (raajat liukuvat kuten omalla) */
  /* v4.93 askeleet samalla laskennalla ja tahdilla kuin omalla (askel.js akStep) */
  const rK=o.rK=lerp(o.rK||0,run&&!cr&&!sw?clamp((sp-4.2)/2.8,0,1):0,kExp(run?6:2.2,dt)),AS=o.akS||(o.akS={});o.ph+=dt*sp*1.8*(1-.28*rK);
  const m=Math.min(1,sp/4)*(.82+.2*rK);let arm=-Math.sin(o.ph)*m*(ARM_WALK+(ARM_RUN-ARM_WALK)*rK);
  /* v4.64 käyttäjä 17.12.: kyykky ja torjunta muille samoin kuin omalla (player.js): kyykky pehmeästi (kExp 9), isot hitaat kyykkyaskeleet, lantio .3 alas,
     kädet sivuilla (vasen koukussa); kilpi (kExp 10) vasen käsi koukussa ruumiin eteen, kilpi kääntyy eteenpäin. Kyykyssä torjunta peittää kyykkykädet. */
  const cK=o.cK=lerp(o.cK||0,cr&&!dead?1:0,kExp(9,dt)),bK=o.bK=lerp(o.bK||0,(fl&1024)&&!dead?1:0,kExp(10,dt));
  if(air&&!sw){o.vy=lerp(o.vy||0,dt>0&&o.py0!=null?clamp((F.g.position.y-o.py0)/dt,-14,9):0,kExp(20,dt));if((o.lT=(o.lT||0)-dt)<=0){o.lT=.2;o.lad=!!ladderAt(F.g.position);}}else{if(o.air&&(o.vy||0)<-4)o.lnT=.25;o.vy=0;o.lad=false;o.lT=0;}o.air=air&&!sw;o.py0=F.g.position.y;o.lnT=Math.max(0,(o.lnT||0)-dt);
  F.rig.rotation.x=.1*cK+.13*rK+.05*(AS.ld||0)+.06*bK;
  akStep(F,AS,{ph:o.ph,v:o.air?sp*.6:sp,run:rK,K:cK,air:o.air,vy:o.vy,land:o.lnT>.1,lunge:0,aK:0,st:Math.max(bK,(o.bwK||0)*.8),cl:o.lad?F.g.position.y*7:null},dt);const ry=F.rig.position.y,rx=F.rig.rotation.x;
  F.armL.rotation.x=arm;F.armR.rotation.x=-arm;F.rig.rotation.y=(AS.tw||0)*(1-bK);
  /* v4.48 taistelu näkyy muille: lyönti (liput 512, käsi ylös → alas viistoon) ja torjunta (1024, kilpikäsi eteen) */
  o.at=(fl&512)&&!dead?(o.at||0)+dt:0;   /* online 2.0 lyönti samoilla käyrillä kuin omalla: workpose.js npSwing */
  const zA=o.zA||(o.zA=[0,0]);zA[0]=zA[1]=0;const cA=sw||o.at>0?0:cK*(1-bK);
  if(cA>.002){F.armL.rotation.x=lerp(F.armL.rotation.x,-.42,cA);F.armR.rotation.x=lerp(F.armR.rotation.x,-.25,cA);zA[0]=.6*cA;zA[1]=-.55*cA;}
  let eL=-(.14+clamp(-F.armL.rotation.x,0,2.8)*.28);if(rK>.02)eL=lerp(eL,-1.15,rK);if(cA>.002)eL=lerp(eL,-.8,cA);
  if(bK>.002){F.armL.rotation.x=lerp(F.armL.rotation.x,-1.05,bK);zA[0]=lerp(zA[0],-.8,bK);eL=lerp(eL,-1.2,bK);}
  F.elbowL.rotation.x=eL;npShieldFace(o,bK);akClimbArms(F,AS,(aL,e1,aR,e2,w)=>{F.armL.rotation.x=lerp(F.armL.rotation.x,aL,w);F.armR.rotation.x=lerp(F.armR.rotation.x,aR,w);F.elbowL.rotation.x=lerp(F.elbowL.rotation.x,e1,w);});
  F.rig.position.y=ry;F.rig.rotation.x=rx;if(!dead)F.g.rotation.z=0;}
/* torjunnassa kilpi kääntyy eteen kuten omalla (player.js offMesh, blockK) */
const _nbQh=new THREE.Quaternion(),_nbQf=new THREE.Quaternion(),_nbQd=new THREE.Quaternion(),_nbQt=new THREE.Quaternion(),_nbE=new THREE.Euler();
function npShieldFace(o,bK){const m=o.off;if(!m||!ITEMS[o.offId]||ITEMS[o.offId].cat!=='shield')return;if(bK<=.01){if(o.shF){m.quaternion.identity();o.shF=0;}return;}const F=o.f;
  F.g.updateMatrixWorld(true);F.handL.getWorldQuaternion(_nbQh);F.g.getWorldQuaternion(_nbQf);_nbQd.copy(_nbQf).multiply(_nbQt.setFromEuler(_nbE.set(0,-Math.PI/2,0)));
  _nbQh.invert().multiply(_nbQd);m.quaternion.identity().slerp(_nbQh,bK);o.shF=1;}
/* ---------- v4.63 käyttäjä: ELÄVÄ SEISONTA MUILLEKIN (High+ ja Ultra). Oma kone piirtää toisen pelaajan hengityksen (4,2 s rytmi),
   AFK-eleet (pää katselee, paino jalalta toiselle, venyttely, paljaalla kädellä rapsutus) ja F-tarkastelun samoilla käyrillä kuin player.js/inspect.js.
   Lähettäjä kertoo vain AFK-lipun (NP_AFK_F) ja tarkastelun [animaatio, suunta, 3 kerrointa] (net.js tila kohta 15 netInspX) – liike lasketaan täällä.
   Vain näkymä (grafiikka-asetus ei vaikuta peliin). Pää palautuu aina perusasentoon (ennen jäi kuoleman jälkeen yläviistoon). ---------- */
const NP_AFK_F=262144;
const _nlA=new THREE.Vector3(),_nlX=new THREE.Vector3(),_nlY=new THREE.Vector3(),_nlZ=new THREE.Vector3(),_nlB=new THREE.Vector3(),_nlM=new THREE.Matrix4(),_nlQ=new THREE.Quaternion(),_nlQ2=new THREE.Quaternion(),_nlQ3=new THREE.Quaternion();
function npLifeOn(){return !!SET.npAnim;}   /* v4.65 oma kytkin (Asetukset › Grafiikka: Muiden pelaajien animaatiot), kulkee esiasetuksen mukana */
function netInspX(){const I=P.insp;if(!I||!I.a||typeof INSP_ANIMS==='undefined')return 0;const i=INSP_ANIMS.indexOf(I.a);return i<0?0:[i,I.S<0?-1:1,+I.R[0].toFixed(2),+I.R[1].toFixed(2),+I.R[2].toFixed(2)];}
function npLife(o,st,dt){const F=o.f,fl=st.f;if(fl&16)return;if(o.eR0===undefined)o.eR0=F.elbowR.rotation.x;
  F.elbowR.rotation.x=lerp(-(.14+clamp(-F.armR.rotation.x,0,2.8)*.28),-1.15,(fl&(512|1024))?0:(o.rK||0));F.armR.rotation.y=0;   /* v4.64 kyynärpään luonnollinen koukku kuten omalla (player.js bendR) */F.armL.rotation.y=0;if(o.hq){F.hand.quaternion.identity();o.hq=false;}   /* edellisen ruudun IK pois (npAnim asettaa vain x-kulmat) */
  const on=npLifeOn(),still=on&&!(fl&(1|2|4|8|512|1024|16384|32768|65536|131072))&&o.spd<.3;
  o.lI=lerp(o.lI||0,still?1:0,kExp(3,dt));const afk=still&&!!(fl&NP_AFK_F)&&!o.ins;o.lA=lerp(o.lA||0,afk?1:0,kExp(afk?.9:2.6,dt));if(o.lA<.002)o.lA=0;
  o.brPh=(o.brPh??Math.random()*TAU)+dt*TAU/4.2;o.aP=o.lA>.01?(o.aP||0)+dt:0;
  let hx=-.12*(o.cK||0),hy=.55*(o.bwK||0),zL=o.zA?o.zA[0]:0,zR=o.zA?o.zA[1]:0;
  if(o.lI>.003){const b=Math.sin(o.brPh)*o.lI,aK=o.lA,aP=o.aP,sw2=Math.sin(aP*.45);
    F.rig.position.y+=b*.006-aK*.022;F.rig.rotation.x+=b*.012;F.rig.rotation.z=aK*sw2*.03;hx+=-b*.015+aK*Math.sin(aP*.37)*.09;hy=aK*(Math.sin(aP*.55)*.6+Math.sin(aP*1.3)*.12);zL=b*.035;zR=-b*.035;
    if(aK>0){const s2=Math.sin(aP*.7)*.1*aK;F.armL.rotation.x+=s2-.06*aK;F.armR.rotation.x-=s2+.06*aK;zL+=.09*aK;zR-=.09*aK;
      const bL=aK*(.07+.07*sw2),bR=aK*(.07-.07*sw2);F.kneeL.rotation.x+=bL;F.kneeR.rotation.x+=bR;F.legL.rotation.x-=bL*.5;F.legR.rotation.x-=bR*.5;
      const seg=Math.floor(aP/5.5),u=aP-seg*5.5-1.1,env=sstep(0,.8,u)*(1-sstep(2.6,3.4,u))*aK,gs=['sway','scratch','sway','stretch'][seg%4];
      if(env>0&&gs==='scratch'&&!st.h){F.armR.rotation.x=lerp(F.armR.rotation.x,-2.75,env);zR=lerp(zR,-.55,env);F.elbowR.rotation.x=lerp(o.eR0,-2.25+Math.sin(aP*11)*.12*sstep(.7,1,u)*(1-sstep(2.3,2.6,u)),env);}
      if(env>0&&gs==='stretch'){zL+=1.25*env;zR-=1.25*env;F.armL.rotation.x=lerp(F.armL.rotation.x,-.15,env);F.armR.rotation.x=lerp(F.armR.rotation.x,-.15,env);}}}
  else F.rig.rotation.z=Math.sin(o.ph)*((o.akS||0).a||0)*(1-(o.cK||0))*(.012+.033*(o.rK||0))*(fl&(4|8)?0:1);   /* v4.93 sama sivukeinunta kuin omalla */
  F.armL.rotation.z=zL;F.armR.rotation.z=zR;const hk=kExp(6,dt);F.head.rotation.x=lerp(F.head.rotation.x,hx,hk);F.head.rotation.y=lerp(F.head.rotation.y,hy,hk);F.head.rotation.z=0;
  npInsp(o,st,dt,on&&!(fl&(4|8|512|1024|16384|32768|65536|131072)));}
/* F-tarkastelu nukelle: käsi IK:lla, käden suunta ja pää seuraa (kuten inspect.js inspectPose); v4.65 myös heitot, otteen vaihdot ja pyöritys (poses.js npInspItem) */
function npInsp(o,st,dt,on){if(typeof INSP_ANIMS==='undefined')return;const F=o.f,a=on?st.ins:null,key=a?a.join(','):'';
  if(key!==o.inK){o.inK=key;const A=a&&INSP_ANIMS[a[0]|0];o.ins=A?{a:A,t:0,S:a[1]<0?-1:1,R:[clamp(+a[2],.5,2),clamp(+a[3],.5,2),clamp(+a[4],.5,2)]}:null;}
  const I=o.ins;if(I){I.t+=dt;if(I.t>=I.a.dur)o.ins=null;}
  o.inU=clamp((o.inU||0)+(o.ins?dt/INSP_IN:-dt/INSP_OUT),0,1);const k=_ism(o.inU);
  if(o.ins){try{o.inP=o.ins.a.f(o.ins.t,o.ins.S,o.ins.R);}catch(e){o.ins=null;}}if(k<=0||!o.inP){if(!o.ins)o.inP=null;npInspItemOff(o);return;}
  const pz=o.inP;F.g.updateMatrixWorld(true);armIK(F.armR,F.elbowR,F.g.localToWorld(_nlA.set(pz.p[0],pz.p[1],pz.p[2])),k,_poleR);
  _nlZ.set(pz.d[0],pz.d[1],pz.d[2]).normalize();_nlY.set(0,1,0);if(Math.abs(_nlZ.y)>.95)_nlY.set(0,0,-1);_nlX.crossVectors(_nlY,_nlZ).normalize();_nlY.crossVectors(_nlZ,_nlX).normalize();
  _nlM.makeBasis(_nlX,_nlY,_nlZ);_nlQ.setFromRotationMatrix(_nlM);_nlQ.multiply(_nlQ2.setFromAxisAngle(_nlB.set(0,0,1),pz.s||0));
  F.armR.updateMatrixWorld(true);F.g.getWorldQuaternion(_nlQ3);_nlQ.premultiply(_nlQ3);F.hand.parent.getWorldQuaternion(_nlQ2);_nlQ.premultiply(_nlQ2.invert());F.hand.quaternion.identity().slerp(_nlQ,k);o.hq=true;npInspItem(o,pz,k);
  const c=pz.fly?pz.fly.p:[pz.p[0]+_nlZ.x*.2,pz.p[1]+_nlZ.y*.2,pz.p[2]+_nlZ.z*.2];
  const yaw=clamp(Math.atan2(c[0],c[2]-.06),-.75,.75),pit=clamp(Math.atan2(1.62-c[1],Math.hypot(c[0],c[2]-.06))*.85+.12,-.55,.7);
  F.head.rotation.y=_ie(F.head.rotation.y,yaw,k);F.head.rotation.x=_ie(F.head.rotation.x,pit,k);}
/* ---------- v4.52 käyttäjä: toisen pelaajan kuolema = sama pehmeä kaatuminen kuin omalla (effects.js updatePlayerDeath) ----------
   Kuollut lähettää kaatumisen suunnan, sivukallistuksen, alkuvauhdin ja lajin (net.js netDeathSpec); heiluriliike, pomppu, maan kallistus, raajat,
   verilammikko, vedessä vajoaminen, tuhkakasa ja tyhjyyteen putoaminen lasketaan samoin vakioin. Herätessä ruumis jää maahan (corpses) ja maatuu. */
function npDeathStep(o,st,dt){const F=o.f,g=F.g,dun=P.inDun,K=Array.isArray(st.k)?st.k:null;let D=o.dD;
  if(!D){const yaw=g.rotation.y,s=K&&+K[0]<0?-1:1;D=o.dD={t:0,s,side:clamp(K?+K[1]||0:0,-.5,.5),w:clamp(K?+K[2]||.45:.45,.1,5),kind:K?clamp(K[3]|0,0,3):0,th:.03,y:g.position.y,vy:0,
      bounced:false,rest:false,pool:false,poolS:null,fx:Math.sin(yaw)*s,fz:Math.cos(yaw)*s,pile:null};g.rotation.order='YXZ';
    if(!o.alive)D.t=D.kind===2?3:9;}   /* liittyessä jo kuollut: suoraan lopputilaan */
  D.t+=dt;const t=D.t,x=g.position.x,z=g.position.z;
  if(D.kind===1){const k=sstep(0,1.4,t),lk=kExp(2.5,dt),bot=groundY(x,z,D.y,dun);if(D.y>bot)D.y=Math.max(bot,D.y-.63*dt);g.position.y=D.y+.4*k;g.rotation.x=-Math.PI/2*.5*k;g.rotation.z=D.s*.3*k;
    F.armL.rotation.x=lerp(F.armL.rotation.x,-2.1,lk);F.armR.rotation.x=lerp(F.armR.rotation.x,-1.7,lk);F.legL.rotation.x=lerp(F.legL.rotation.x,.35,lk);F.legR.rotation.x=lerp(F.legR.rotation.x,.1,lk);
    if(F.kneeL){F.kneeL.rotation.x=lerp(F.kneeL.rotation.x,.6,lk);F.kneeR.rotation.x=lerp(F.kneeR.rotation.x,.4,lk);}if(F.head)F.head.rotation.x=lerp(F.head.rotation.x,.45,lk);return;}
  if(D.kind===3){D.vy-=DEATH_G*dt;D.y+=D.vy*dt;g.position.y=D.y;g.rotation.x=lerp(g.rotation.x,D.s*.9,kExp(2,dt));if(t>1)g.visible=false;return;}
  const gF=groundY(x,z,D.y,dun),L=1.6,gH=groundY(x+D.fx*L,z+D.fz*L,D.y,dun),thEnd=clamp(Math.PI/2-Math.atan2(gH-gF,L),Math.PI/2-.55,Math.PI/2+.5);
  if(t>8&&!D.rest){D.th=thEnd;D.rest=true;}   /* liittyessä kuolleena */
  if(!D.rest){D.w+=DEATH_G/DEATH_L*Math.sin(Math.max(.06,D.th))*dt;D.th+=D.w*dt;if(D.th>=thEnd){D.th=thEnd;if(!D.bounced&&D.w>1.5){D.bounced=true;D.w=-D.w*.2;}else{D.rest=true;D.w=0;}}}
  else D.th=lerp(D.th,thEnd,kExp(3,dt));
  if(D.y>gF+.01){D.vy-=DEATH_G*dt;D.y=Math.max(gF,D.y+D.vy*dt);}else{D.y=gF;D.vy=0;}
  g.position.y=D.y+DEATH_BACK*Math.sin(Math.min(D.th,Math.PI/2));g.rotation.x=D.s*D.th;g.rotation.z=D.side*Math.min(1,D.th/1.3);
  const lk=t>8?1:kExp(5,dt);F.armL.rotation.x=lerp(F.armL.rotation.x,-.6,lk);F.armR.rotation.x=lerp(F.armR.rotation.x,.2,lk);F.armL.rotation.z=lerp(F.armL.rotation.z,.6,lk);F.armR.rotation.z=lerp(F.armR.rotation.z,-.5,lk);
  F.legL.rotation.x=lerp(F.legL.rotation.x,.25,lk);F.legR.rotation.x=lerp(F.legR.rotation.x,-.1,lk);if(F.kneeL){F.kneeL.rotation.x=lerp(F.kneeL.rotation.x,.5,lk);F.kneeR.rotation.x=lerp(F.kneeR.rotation.x,.15,lk);}if(F.head)F.head.rotation.x=lerp(F.head.rotation.x,-.3,lk);
  if(D.kind===2){if(t<1.5&&Math.random()<dt*20)emitEmber(x+(Math.random()-.5)*.8,D.y+Math.random()*.6,z+(Math.random()-.5)*.8,'spark');
    if(t>1.5){g.visible=false;if(!D.pile){const p=new THREE.Mesh(new THREE.ConeGeometry(.55,.4,9),new THREE.MeshStandardMaterial({color:0x3a3633,roughness:1}));p.position.set(x,gF+.15,z);scene.add(p);D.pile=p;D.gy=gF;if(t<3)burst(x,gF+.3,z,0x3a3633,14,3);}
      D.pile.position.y=D.gy+.15-Math.min(1,(t-1.5)/8)*.55;}}
  else if(!D.pool&&D.rest){D.pool=true;const sk=Math.sin(Math.min(D.th,Math.PI/2));D.poolS=deathPoolAt(x+D.fx*.85*sk,D.y,z+D.fz*.85*sk,dun);}}
function npDeathEnd(o,gone){const D=o.dD;if(!D)return;o.dD=null;const g=o.f.g;
  if(D.pile){if(gone){scene.remove(D.pile);D.pile.geometry.dispose();D.pile.material.dispose();}else corpses.push({o:D.pile,t:0,y0:D.pile.position.y,pool:null,pile:true});}
  else if(!gone&&g.visible&&D.kind===0){const c=g.clone(true),rm=[];if(typeof anCorpse==='function')anCorpse(o.f,c);c.traverse(q=>{if(q.isSprite||q.isPoints)rm.push(q);});for(const q of rm)q.parent.remove(q);c.rotation.order='YXZ';scene.add(c);corpses.push({o:c,t:0,y0:c.position.y,pool:D.poolS});D.poolS=null;}
  if(D.poolS)poolRelease(D.poolS);   /* v4.63 lähti kuolleena / hahmo ei näkyvissä → lammikko häipyy (ennen jäi pysyvästi) */
  while(corpses.length>CORPSE_MAX)corpseRemove(corpses[0]);
  g.rotation.order='XYZ';g.rotation.x=0;g.rotation.z=0;o.f.armL.rotation.z=0;o.f.armR.rotation.z=0;}
/* nimikyltti katseella: viisi pistettä hahmon pituudelta (jaloista päähän), etäisyys katseen säteestä (sallitaan hieman enemmän kaukana); näköyhteys NP_LOS_T s välein */
const _npD=new THREE.Vector3();
function npAimed(o){const g=o.f.g,c=camera.position;camera.getWorldDirection(_npD);let best=9,tt=0;
  for(const h of NP_AIM_H){const px=g.position.x-c.x,py=g.position.y+h-c.y,pz=g.position.z-c.z,t=px*_npD.x+py*_npD.y+pz*_npD.z;if(t<.3||t>NP_AIM_MAX)continue;
    const d=Math.hypot(px-_npD.x*t,py-_npD.y*t,pz-_npD.z*t)/(1+t*.02);if(d<best){best=d;tt=t;}}
  if(best>=NP_AIM_R)return false;
  if(performance.now()-(o.losT||0)>NP_LOS_T*1000){o.losT=performance.now();const ty=g.position.y+1.2;let ok=true;
    for(let i=1;i<10&&ok&&!P.inDun;i++){const k=i/10,x=c.x+(g.position.x-c.x)*k,z=c.z+(g.position.z-c.z)*k;if(terrainH(x,z)>c.y+(ty-c.y)*k+.1)ok=false;}
    o.losV=ok&&losClear(c.x,c.y,c.z,g.position.x,ty,g.position.z);}
  return !!o.losV;}
function npTagVis(o,dt){const on=state==='play'&&npAimed(o);
  o.tagA=clamp((o.tagA||0)+(on?dt/NP_TAG_IN:-dt/NP_TAG_FADE),0,1);const T=o.tag;T.material.opacity=o.tagA;T.visible=o.tagA>.003;npHuTick(o,dt);}

/* ---------- v4.56 käyttäjä 17.12.: kaikki näkyvä muillekin – käsiesineen lisätieto ----------
   Oma updateGear (state.js) tekee käsiesineen avaimen heldKey = id + '#' + lisätieto: vavalla osat (rigSig: siima|koukku|kela|koho|viehe|syötti), kalalla paino.
   Lisätieto kulkee sijaintiviestin kohdassa 12 (vain muuttuessa), roikkuva kala kohdassa 13. Muut rakentavat saman näköisen vavan (tkDressRod) ja kalan. */
function netHeldX(){if(typeof heldKey!=='string'||!heldId)return '';const i=heldKey.indexOf('#');return i<0?'':heldKey.slice(i+1,i+81);}
function netDangle(){if(typeof TKD==='undefined'||!TKD.length)return 0;const D=TKD[TKD.length-1];return D.sp&&FISH_DEF[D.sp]?[D.sp,Math.round((+D.kg||0)*100)/100]:0;}
function npRig(x){const a=String(x||'').split('|'),ok=(T,v)=>v&&T&&T[v]?v:null;
  return {line:ok(TK_LINE,a[0]),lw:1,hook:ok(TK_HOOK,a[1])||'pienikoukku',reel:ok(TK_REEL,a[2]),float:ok(TK_FLOAT,a[3]),lure:ok(TK_LURE,a[4]),bait:a[5]==='1'?1:0};}
function npHeldMesh(o,id,x){const d=ITEMS[id];if(d.cat==='fish')return makeHeld(id,clamp(+x||.4,.02,99));const g=makeHeld(id);
  if(d.cat==='rod'&&x&&typeof tkDressRod==='function'){o.rig=npRig(x);tkDressRod(g,{id,rig:o.rig});}return g;}

