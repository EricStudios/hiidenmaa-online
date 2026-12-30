/* Hiidenmaa – state.js
   Pelin tila (P, inv, flags), pelaajahahmo, reppu, maahan pudonneet esineet, partikkelit, ammukset */
'use strict';

/* ---------------- GAME STATE ---------------- */
const P={pos:new V3(LOC.spawn.x,terrainH(LOC.spawn.x,LOC.spawn.z),LOC.spawn.z),vy:0,yaw:Math.PI,onGround:true,hp:60,stam:100,hunger:80,stamDelay:0,atk:null,blocking:false,bowDraw:0,drawing:false,heal:0,buffs:{},wetT:0,restT:0,inWater:false,dead:false,invul:0,stagger:0,walkPh:0,spawn:null,deaths:0,kills:0,hurtFlash:0,inDun:false,crouch:false,crouchK:0,packLv:0,fx:{speed:1,dmg:1,stamRegen:1,hpRegen:1},crampT:0};
let inv=new Array(32).fill(null);
// Käsisoihtu: palaa yhteensä TORCH_T s (v2.94 405 s) (juostessa 20 % nopeammin), sammuu sateessa, syttyy toisen liekin vieressä. Tila tallentuu esineeseen (fuel, lit).
const TORCH_T=405; // käsisoihdun paloaika (s) tasolla ★1 (v2.94: puu 135 s + pihka 270 s); pihka lisää TORCH_FUEL.pihka
// Soihdun täysi paloaika ★-tason mukaan: +50 % per taso (★1 120 s, ★2 180 s, ★3 240 s).
const torchMax=s=>TORCH_T*(1+.5*(((s&&s.q)||1)-1));
function torchSlot(){const s=equipped('offhand');return s&&s.id==='soihtu'?s:null;}
function torchLit(){const s=torchSlot();return !!s&&s.lit!==false&&(s.fuel??torchMax(s))>0;}
let zoneQuiet=true; // v0.82: true = seuraava alue merkitään löydetyksi ilman ilmoitusta (uusi peli / lataus)
let playTime=0, dayT=.3, dayN=1, weather={cur:'selkea',until:200}, flags={disc:{},runes:{},ruins:{},sarc:[0,0,0],boss:0,goal:0,won:0,seen:{},xp:0,cnt:{},ach:{},first:{},gv:2,bio:{meadow:1}}, graves=[], drops=[];
let camYaw=Math.PI, camPitch=.35, camDist=6;
const EXN=Math.ceil(HALF/2); // tutkimusruudukko 4 m ruuduin
const explored=new Uint8Array(EXN*EXN);
let state='menu';

const fig=makePlayer(LOOK.s);   /* v4.65 oma ulkoasu (skins.js, look.js) */
scene.add(fig.g);let heldMesh=null,heldId=null,offMesh=null,offId=null,armorId=null,heldKey=null,offKey=null;   // v3.14 avain = id + vavan osat / pakin taso (tackle.js)
// Repussa olevat mutta käyttämättömät aseet, kilvet ja työkalut näkyvät pelaajan selässä (kilpi keskellä, jousi vinossa, työkalut varret ylöspäin).
/* v4.81 käyttäjä: vasara "roikkuu irti kehosta eikä painovoiman mukaan" → tiukasti vyölenkissä. Lenkki on vyössä lantion takakulmassa (a = kulma suoraan takaa sivulle), pää lepää lenkin päällä lantiota vasten
   (rako mitataan kehon riveistä skBackZ ja haarniskan vyöstä bt), varsi suoraan alas jalan ulkopuolella. y = lenkin korkeus, s = koko, max = suurin heilahdus (rad).
   Puoli sd: lantio, jolla ei ole selkätavaraa: -1 = kylkeen (kilpi, työkalun varsi ja miekan kärki jäävät toiselle puolelle), jousen ja keihään kanssa ilman kilpeä +1 (HAM_BELT_B). KORJAUKSET 334, mittaa tarkistusrivi v4.67. */
const BACK_OFF=.15,BACK_OFF_B=.27,SWORD_OFF=.03;   /* v4.71 leveä miekan terä vielä 3 cm kauemmas kohoumasta */   /* sivusiirto kilven kohoumapallon ohi (m) */
/* kilven keskikohta selässä: vyötaskun yläpuolella, lapojen ja vyön varassa */
const SH_BACK={x:.03,y:1.235},CAPE_BACK=[.1,.232];
const HAM_BELT={x:.22,y:.85,a:1.55,s:.62,max:.42},HAM_BELT_B={x:.17,y:.872,a:.72};
const backG=new THREE.Group();fig.rig.add(backG);let backKey='',backHang=null;
/* v4.67 mitat uusista haarniskoista (skins.js skShell): ch/bt = selän ja vyön ulkonema, st = olkahihnan korko kehosta, sb = lisää selkäpuolella (karhuntalja) */
/* sh = kilven sovitus mitattuun selkään [kallistus, etäisyys keskikohdassa]; tools/tarkistus.mjs mittaa raon */
const ARMOR_BACK={nahkavaatteet:{sh:[0,.165],ch:.015,bt:.03,st:.022},karhuhaarniska:{sh:[.05,.223],ch:.105,bt:.095,st:.045,sb:.065},kuparipanssari:{sh:[0,.176],ch:.03,bt:.025,st:.036},rautapanssari:{sh:[0,.176],ch:.035,bt:.025,st:.046},hiidenpanssari:{sh:[.01,.175],ch:.035,bt:.025,st:.032}};
function hasArrows(){return typeof AMMO!=='undefined'&&AMMO.some(id=>invCount(id)>0);}
/* v4.51 selkäesineet kuvauksena backSpec = [kilpi, jousi, vasara, työkalu/ase, haarniska, nuolet] → backBuild rakentaa ne mihin tahansa hahmoon
   (moninpelissä myös muiden pelaajien hahmoihin, netchar.js). */
let backSpec=['','','','','',0,0];   /* viimeinen = viitta (models.js capeOf) */
/* online 2.0 käyttäjä: "jos viitta niin selässä ei muita itemeitä kun selkeät kuten kilpi, oletuksena ei mitään, takaisin repusta armorin kohdasta". Panssarin paikan s.bk: 0 ei mitään (oletus), 1 kilpi, 2 kilpi ja ase.
   Vain viitan kanssa; vasara ei roiku viitan alta. Sama kuvaus menee muille pelaajille. */
const CAPE_BK=['ei mitään','vain kilpi','kilpi ja ase'];
const capeSlot=s=>s&&ITEMS[s.id]&&ITEMS[s.id].cat==='armor'?capeOf(s.id,s.orn):0;
function capeBkNext(s){s.bk=((s.bk|0)+1)%CAPE_BK.length;backKey='';invDirty=true;updateBack();}
/* v4.67 käyttäjä: "pelaajan selkä on liian täynnä asioita" → selässä enintään kilpi + YKSI pitkä esine, vyöllä vasara. Pitkä esine = viimeksi kädessä ollut (BACK_H), muuten paras ase, jousi tai työkalu.
   Nuolet näkyvät vain jousen kanssa. Sama kuvaus kulkee muille pelaajille (netchar.js). */
const BACK_H=[];
function backUsed(id){if(!id||BACK_H[0]===id)return;const i=BACK_H.indexOf(id);if(i>=0)BACK_H.splice(i,1);BACK_H.unshift(id);BACK_H.length=Math.min(BACK_H.length,8);}
function backPick(L){let b=null,bs=-1;for(const s of L){const d=ITEMS[s.id],h=BACK_H.indexOf(s.id),v=h>=0?1000-h:d.cat==='weapon'?(d.chop||d.pick?100:200)+(d.dmg||0):d.cat==='bow'?90+(d.dmg||0)/100:0;if(v>bs){bs=v;b=s;}}return b;}
function updateBack(){const w=equipped('weapon');if(w)backUsed(w.id);const items=inv.filter(s=>s&&(!s.eq||(ITEMS[s.id].cat==='shield'&&s.shBrk!=null))&&['weapon','bow','shield','shovel','hammer'].includes(ITEMS[s.id].cat));   // v1.39: rikki oleva kilpi selässä
  const ar=equipped('armor'),cape=capeSlot(ar),cb=cape?ar.bk|0:2;
  const sh=cb>0&&items.find(s=>ITEMS[s.id].cat==='shield')||null,hm=!cape&&items.find(s=>s.id==='vasara')||null,lg=cb<2?null:backPick(items.filter(s=>ITEMS[s.id].cat!=='shield'&&s.id!=='vasara')),bo=lg&&ITEMS[lg.id].cat==='bow'?lg:null,one=lg&&!bo?lg:null,tl=one?[one]:[];
  const key=[sh,bo,hm,...tl].map(s=>s?s.id:'-').join()+'|'+(ar?ar.id:'')+'|'+(bo&&hasArrows()?'a':'')+(ar?(fig.rig.userData.fem?'n':'')+'v'+cape:'s'+fig.skin);if(key===backKey)return;backKey=key;
  backSpec=[sh?sh.id:'',bo?bo.id:'',hm?hm.id:'',one?one.id:'',ar?ar.id:'',bo&&hasArrows()?1:0,cape];backHang=backBuild(backG,backSpec);}
function backBuild(G,S){while(G.children.length)G.remove(G.children[0]);const [sh,bo,hm,one,ar,arr,cape]=S;let hang=null;
  // v0.90: haarniska paksuntaa selkää → selkätavarat ja kilpi siirretään haarniskan pinnalle (mitattu selän ulkonema + 2 cm),
  // ilman haarniskaa ne palaavat entiselle paikalleen. ch = rinnan korkeus (kilpi, jousi, työkalut), bt = vyö (vasara).
  const AB0=ARMOR_BACK[ar||'']||{ch:.002,bt:0,sh:[-.03,.149]},AB=cape===2?Object.assign({},AB0,{sh:CAPE_BACK}):AB0;   /* viitan päällä esineet nojaavat viittaan samassa kallistuksessa */
  /* v4.67 käyttäjä: selkäesineet eivät saa mennä toistensa läpi eikä kilven ja kehon väliin saa jäädä rakoa. Järjestys kehosta ulospäin: hihna → kilpi suoraan selkää vasten → pitkä esine tai jousi kilven päällä
     (kohoumapallon vierestä, BACK_OFF). Ilman kilpeä pitkä esine on suoraan selässä. Etäisyys mitataan esineen omasta muodosta (put), joten uusi esine istuu ilman omia lukuja. Vasara roikkuu nahkalenkissä vyön alla. */
  let surf=-(.15+AB.ch);const lg=bo||one,cy=new THREE.Group(),tg=new THREE.Group();G.add(cy);cy.add(tg);G.userData.cy=cy;
  if(sh||cape===2){const [a,z]=AB.sh;surf=0;tg.rotation.x=a;tg.position.set(0,SH_BACK.y*(1-Math.cos(a)),-z-SH_BACK.y*Math.sin(a));}
  const put=o=>{o.updateMatrixWorld(true);let hi=-9,lo=9;o.traverse(q=>{if(!q.isMesh)return;_bkB.setFromObject(q);const x=Math.abs(_bkB.min.x+_bkB.max.x)/2,y=(_bkB.min.y+_bkB.max.y)/2,r=Math.hypot(x-SH_BACK.x,y-SH_BACK.y);
      if(x<.29||sh)hi=Math.max(hi,_bkB.max.z-(y>1.42&&!sh?.03:0));   /* ilman kilpeä vain selän kohdalla olevat osat nojaavat selkään; hartialla selkä on matalampi */
      if(!(o.userData.bk==='kilpi'&&r<.05&&_bkB.max.x-_bkB.min.x<.3))lo=Math.min(lo,_bkB.min.z);});   /* kilven kohoumapalloa ei lasketa pinnaksi */
    const dz=surf-hi;o.position.z+=dz;surf=lo+dz-.004;tg.add(o);};
  if(sh){const m=makeShield(sh);const o=new THREE.Group();m.rotation.y=Math.PI/2;m.position.set(0,0,0);o.add(m);o.position.set(SH_BACK.x-.1*.85,SH_BACK.y,0);o.scale.setScalar(.85);o.userData.bk='kilpi';put(o);}
  if(hm){const m=makeHeld(hm),o=new THREE.Group(),q=new THREE.Group(),oth=!sh&&(!!bo||one==='keihas'),sd=oth?1:-1,B=Object.assign({},HAM_BELT,oth?HAM_BELT_B:null),RW=skRowsOf(G.parent&&G.parent.userData.fem),L=smat(0x4a3020),r=.075*B.s+.004+AB.bt,nx=Math.sin(B.a),nz=-Math.cos(B.a);
    m.rotation.set(-Math.PI/2,0,Math.PI/2);m.position.y=-.54+.096;q.add(m);   /* pää lenkin päällä, varsi alas */
    {const t=new THREE.Mesh(new THREE.TorusGeometry(.034,.011,5,10),L);t.rotation.x=Math.PI/2;t.position.y=.008;t.castShadow=true;q.add(t);}
    q.add(bx(.052,.2,.016,L,0,.075,.086,false));q.add(bx(.052,.016,.07,L,0,.008,.056,false));   /* lenkin nahka vyöstä pään takaa varren alle */
    q.rotation.y=-B.a*sd;q.scale.setScalar(B.s);o.add(q);o.position.set(sd*Math.max(.236,B.x+nx*r),B.y,Math.min(-.12-AB.bt*1.15,skBackZ(RW,B.x,B.y-SK_HIP)+nz*r));o.userData.bk='vasara';o.userData.h={x:0,z:0,vx:0,vz:0,t:0,v:0,sd};G.add(o);hang=o;}
  // v1.56: jousi litteänä selkää vasten; jos repussa on nuolia, 3 nuolta jousen keskellä sen suuntaisesti
  if(bo){const m=makeHeld(bo),o=new THREE.Group();m.rotation.y=Math.PI/2;o.add(m);
    if(arr){for(let i=0;i<3;i++){const a=new THREE.Group(),sh=mat(0xc9b48a);a.add(bx(.02,.72,.02,sh,0,0,0,false));a.add(bx(.045,.09,.045,mat(0x4d535c),0,-.4,0,false));
      for(const sx of[-1,1])a.add(bx(.004,.12,.05,mat(0xe8e2d2),sx*.012,.3,0,false));a.position.set((i-1)*.035,-.02+i*.02,.03);a.rotation.z=(i-1)*.04;o.add(a);}}
    {const k=sh?BACK_OFF_B:0;o.position.set(.02+.7071*k,(sh?1.27:1.24)-.7071*k,0);}o.rotation.set(0,0,-.75);o.scale.setScalar(.9);o.userData.bk='jousi';put(o);}
  if(one){const m=makeHeld(one),o=new THREE.Group(),P0=backPose(one);o.add(m);
    _bkD.fromArray(P0.d).normalize();_bkY.fromArray(P0.y);_bkY.addScaledVector(_bkD,-_bkY.dot(_bkD)).normalize();_bkX.crossVectors(_bkY,_bkD).normalize();_bkM.makeBasis(_bkX,_bkY,_bkD);
    m.updateMatrixWorld(true);_bkB.setFromObject(m);const c=(_bkB.min.z+_bkB.max.z)/2*.85+(P0.sa||0);   /* keskikohta selän keskelle */
    o.quaternion.setFromRotationMatrix(_bkM);{const k=sh?(BACK_OFF+(P0.off||0))*Math.sign(_bkD.x)||0:0;o.position.set(-_bkD.x*c+_bkD.y*k,(sh?P0.sy||1.32:1.22+(P0.dy||0))-_bkD.y*c-_bkD.x*k,0);}o.scale.setScalar(.85);o.userData.bk='pitka';put(o);}
  if(sh||bo||one)G.add(backStrap(sh?{id:sh}:null,AB,skRowsOf(G.parent&&G.parent.userData.fem),G.parent&&G.parent.userData.xl||0,!!cape));   // v3.08 olkahihna
  return hang;}
/* v4.67 käyttäjä: selkätavarat kiinni selässä eri tilanteissakin – oma hahmo (player.js) ja muut (netplayers.js) samalla tavalla. v = vauhti, ph = askelvaihe, S = uinnin tila (poses.js).
   Juostessa vasaran varsi jää taakse ja kyynärpäät kiertävät kilven ja aseen; uidessa tavarat liukuvat hieman alas ja irti niskasta, jotta taakse kallistuva pää mahtuu. */
/* v4.70 juoksussa taaksepäin heilahtava käsi kiertää selässä olevan kilven ja aseen (ARM_OUT rad, b = heilahdus taakse); kävellessä samaa liikettä vain vähän (ARM_OUT_W), juostessa ARM_OUT_R (v4.74 käyttäjä: vanha juoksu takaisin, sivuliikkeestä jää 5 %).
   Oma hahmo: tavoitekulmiin (player.js armOut), muut: lisäys joka ruutu nollatun kulman päälle. Ennen lisäys kertyi ruudusta toiseen (KORJAUKSET 270). */
const ARM_OUT=1.29,ARM_OUT_W=.16,ARM_OUT_R=.04,armOut=(rx,k)=>ARM_OUT*clamp(rx/.45,0,1)*k;
function backLive(F,G,hang,v,ph,sk,arms){const w=Math.min(1,v/4)*(1-sk);
  if(hang)hamSwing(F,hang,v,ph,sk,w);
  const cy=G&&G.userData.cy;if(!cy)return;cy.position.set(0,-.15*sk+.85*(1-Math.cos(BACK_SW*sk)),.85*Math.sin(BACK_SW*sk));cy.rotation.x=-BACK_SW*sk;   /* kallistus vyön korkeudelta */
  if(arms>0)for(const [a,sd] of [[F.armL,1],[F.armR,-1]])a.rotation.z+=sd*armOut(a.rotation.x,arms*w);}
const BACK_SW=.1;
/* vasaran varsi on heiluri: osoittaa suoraan alas, vaikka keho kallistuu, ja heilahtaa vähän vauhdin muuttuessa, askelista ja alastulosta (vaimennettu jousi). Ei koskaan kehon sisään: sivulle vain ulospäin. */
const _hmQ=new THREE.Quaternion(),_hmV=new V3();
function hamSwing(F,o,v,ph,sk,w){const h=o.userData.h,now=playTime,dt=clamp(now-h.t,0,.05);h.t=now;_hmV.set(0,-1,0).applyQuaternion(o.parent.getWorldQuaternion(_hmQ).invert());const M=HAM_BELT.max,down=_hmV.y<-.35,gx=down?clamp(Math.atan2(-_hmV.z,-_hmV.y),-M,M):0,gz=down?clamp(Math.atan2(_hmV.x*h.sd,-_hmV.y),-.05,M):0;
  const y=F&&F.g?F.g.position.y:0,ay=dt>0?clamp((y-(h.y??y))/dt,-12,12):0,ax=dt>0?clamp((v-h.v)/dt,-20,20):0;h.y=y;h.v=v;const land=clamp((ay-(h.ay||0))*.02,-.25,.25);h.ay=ay;
  const tx=gx+clamp(ax*.008,-.12,.12)+(Math.sin(ph*2)*.045+.05)*w,tz=gz+(Math.sin(ph)*.03+.05)*w;
  for(let i=0;i<2&&dt>0;i++){const d=dt/2;h.vx+=((tx-h.x)*90-h.vx*9)*d;h.vz+=((tz-h.z)*90-h.vz*9)*d;h.x+=h.vx*d;h.z+=h.vz*d;}h.vx+=land;if(dt===0&&!h.i){h.x=tx;h.z=tz;}h.i=1;
  h.x=clamp(h.x,-M,M+.1);if(h.z<0){h.z=0;h.vz=Math.max(0,h.vz);}h.z=Math.min(h.z,M);o.rotation.x=h.x*(1-sk);o.rotation.z=h.sd*h.z*(1-sk);}
/* v3.08 käyttäjä: OLKAHIHNA, kun selässä on kilpi, jousi tai työkalu/ase: vasemmalta olalta oikealle lantiolle edessä ja takana + olan yli.
   Puukilpi: vaalea hihna; muut tummempi nahka; rautakilpi: nahka + metallisolki edessä. (Vasara roikkuu vyöllä – ei hihnaa yksin.) */
const STRAP={top:[.16,1.495],bot:[-.21,.86],w:.045,t:.012};
/* v4.67 hihna kulkee kehon pintaa pitkin (samat rivit kuin vartalolla, skins.js SK_ROWS), ei enää suorana lautana ilmassa */
const strapZ=(x,y)=>skBackZ(SK_ROWS,x,y-SK_HIP);
function backStrap(sh,AB,RW=SK_ROWS,xl=0,cape=false){const g=new THREE.Group(),light=sh&&sh.id==='kilpi',m=smat(light?0xb8915e:0x4a3020,{flatShading:true}),st=Math.max(AB.st||.004,AB.st?0:xl),sb=AB.sb||0;
  const [tx,ty]=STRAP.top,[bx0,by]=STRAP.bot,x0=tx,y0=ty,x1=bx0,y1=by,a=-Math.atan2(x0-x1,y0-y1);
  /* online 2.0 yhtenäinen lenkki olan yli ja lantion ympäri (skBand); vyön kohdalla matalampi → jää vyön alle, haarniskan koristehihnan risteyksessä korkeammalla; kilven alla selässä ei hihnaa */
  const up=skOverAt(.42,0,AB.st?.012:0),me=new THREE.Mesh(skBand(RW,[x1,y1-SK_HIP,x0,y0-SK_HIP],STRAP.w,(y,s)=>lerp(.012,st+(s<0?sb:0)+(s>0?up(y):0),sstep(.13,.22,y)),STRAP.t,0,0,cape?(x,y,s)=>s<0&&y<.77:sh?(x,y,s)=>s<0&&Math.hypot(x-SH_BACK.x,y+SK_HIP-SH_BACK.y)<.26:null),m);me.position.y=SK_HIP;me.castShadow=true;g.add(me);
  if(sh&&sh.id==='rautakilpi'){const mm=mat(0x9aa3ad,{metalness:.7,roughness:.35}),cy=y0-(y0-y1)*.42,cx=x0+(x1-x0)*.42,z=skFrontZ(RW,cx,cy-SK_HIP)+st+STRAP.t+(AB.st?.012:0);
    const fr=new THREE.Mesh(new THREE.TorusGeometry(.03,.006,4,4),mm);fr.rotation.z=Math.PI/4+a;fr.position.set(cx,cy,z);g.add(fr);
    const pin=new THREE.Mesh(new THREE.BoxGeometry(.006,.05,.006),mm);pin.position.set(cx,cy,z+.004);pin.rotation.z=a;g.add(pin);}
  return g;}
const _bkB=new THREE.Box3(),_bkD=new V3(),_bkY=new V3(),_bkX=new V3(),_bkM=new THREE.Matrix4();
/* d = varren suunta kahvasta päähän, y = esineen paikallinen +y. Terän leveä puoli aina selän tasossa (z = 0), ei koskaan taaksepäin (käyttäjä: kuokka ja lapio tökkivät) */
function backPose(id){const d=ITEMS[id],q=.7071;
  if(d.chop||id==='nuija'||d.pick||id==='kuokka')return{d:[-q,q,0],y:[q,q,0],sa:d.pick?-.015:-.05};   // terä ja piikit selän tasossa, pää ylhäällä
  if(id==='keihas')return{d:[.55,.835,0],y:[-.835,.55,0],dy:.1,sy:1.25};   // kärki vasemman olan yli, varren pää pussin ulkopuolella
  if(/miekka/.test(id))return{d:[q,-q,0],y:[q,q,0],sa:.085,off:SWORD_OFF};   // kahva olan takana, terä alas, lappeellaan
  return{d:[-q,q,0],y:[q,q,0],sy:id==='lapio'?1.3:1.25,sa:id==='lapio'?-.08:0};}   // lapio ja muut: terä ylhäällä litteänä
/* v3.08 käyttäjä: kuollessa hahmo kaatuu panssari ja selkätavarat päällään (P.gearLock: ulkoasu ei päivity), käsissä olleet esineet lentävät viereen
   satunnaiseen asentoon (vain ulkoasu – esineet ovat hautakasassa). Palautus respawnissa (gearUnlock). */
const THROWN=[];
function deathThrowGear(){const fly=(m)=>{if(!m||!m.parent)return;m.updateMatrixWorld(true);const p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();m.matrixWorld.decompose(p,q,s);m.parent.remove(m);
    m.position.copy(p);m.quaternion.copy(q);scene.add(m);const a=Math.random()*TAU;THROWN.push({m,v:new THREE.Vector3(Math.cos(a)*(1.6+Math.random()*1.6),2.2+Math.random()*1.5,Math.sin(a)*(1.6+Math.random()*1.6)),w:new THREE.Vector3((Math.random()-.5)*14,(Math.random()-.5)*10,(Math.random()-.5)*14),rest:false,t:0});};
  fly(heldMesh);fly(offMesh);heldMesh=null;offMesh=null;heldId=null;offId=null;heldKey=null;offKey=null;P.gearLock=true;}
function thrownTick(dt){for(const o of THROWN){if(o.rest)continue;o.t+=dt;o.v.y-=14*dt;o.m.position.addScaledVector(o.v,dt);o.m.rotation.x+=o.w.x*dt;o.m.rotation.y+=o.w.y*dt;o.m.rotation.z+=o.w.z*dt;
    const g=P.inDun?groundAt(o.m.position.x,o.m.position.z,.1,o.m.position.y+.5):terrainH(o.m.position.x,o.m.position.z);if(o.m.position.y<=g+.04){o.m.position.y=g+.04;if(Math.abs(o.v.y)<1.5||o.t>3){o.rest=true;o.m.rotation.x=Math.PI/2*(Math.random()<.5?1:-1)+(Math.random()-.5)*.3;o.m.rotation.z=(Math.random()-.5)*.6;}else{o.v.y*=-.3;o.v.x*=.5;o.v.z*=.5;o.w.multiplyScalar(.5);}}}}
function gearUnlock(){for(const o of THROWN)scene.remove(o.m);THROWN.length=0;P.gearLock=false;updateGear();}
/* v4.51 vaatteen väri haarniskan mukaan (myös muiden pelaajien hahmoissa, netplayers.js) */
function armorCloth(id){return id==='rautapanssari'?0x6c747c:id==='kuparipanssari'?0x8a5228:id==='nahkavaatteet'||id==='karhuhaarniska'?0x6a4a30:id==='hiidenpanssari'?0x2a3036:0x8a6a46;}
function updateGear(){if(P.gearLock)return;updateBack();
  {const w0=equipped('weapon');if(!w0||w0.id!=='vasara')setBuildSel(null);}
  const w=equipped('weapon'),o0=equipped('offhand'),bookR=!w&&!!o0&&o0.id==='kalakirja',wid=w?w.id:bookR?'kalakirja':null,wkey=wid&&ITEMS[wid].cat==='rod'&&typeof rigSig==='function'?wid+'#'+rigSig(w):wid&&ITEMS[wid].cat==='fish'?wid+'#'+((flTop(w)||{}).kg||0):wid;   // v3.27 kala kädessä painon kokoisena   // v3.14 vavan osat näkyvät (tackle.js)
  if(wkey!==heldKey){if(heldMesh)heldMesh.parent.remove(heldMesh);heldMesh=null;heldId=wid;heldKey=wkey;if(wid){heldMesh=makeHeld(wid);if(ITEMS[wid].cat==='rod'&&typeof tkDressRod==='function')tkDressRod(heldMesh,w);(ITEMS[wid].cat==='bow'||virvHeld(w)?fig.handL:fig.hand).add(heldMesh);}}   // v3.27 virveli vasemmassa kädessä
  if(virvHeld(w)&&o0&&o0.eq){o0.eq=false;msg('Virveli vaatii molemmat kädet – toinen käsi vapautettiin.');}   // v3.27
  const o=equipped('offhand'),oid=o&&!bookR&&!(ITEMS[o.id].cat==='shield'&&o.shBrk!=null)?o.id:null;   // v3.15 pelkkä kirja on oikeassa kädessä   // v1.39 (kohta 18): rikki oleva kilpi ei ole kädessä
  const okey=oid==='kalapakki'?oid+'#'+(o.lv||0)+'#'+(typeof pakkiSig==='function'?pakkiSig(o.box):''):oid;   // v3.14 pakin ulkoasu tason mukaan
  if(okey!==offKey){if(offMesh)fig.handL.remove(offMesh);offMesh=null;offId=oid;offKey=okey;if(oid){offMesh=ITEMS[oid].cat==='shield'?makeShield(oid):oid==='kalapakki'&&typeof tkPakkiHeld==='function'?tkPakkiHeld(o):makeHeld(oid);fig.handL.add(offMesh);}}
  const a=equipped('armor'),aid=a?a.id+(a.orn?'#'+a.orn:''):null;   // v3.88 koristelu osaksi avainta
  if(aid!==armorId){armorId=aid;const orn=a&&a.orn||0;const cm=clothMat(a&&a.id,fig.skin);for(const m of fig.cloth)m.material=cm;buildArmor(fig,a?a.id:null,orn);}
}

/* ---------------- INVENTORY ---------------- */
function invCount(id){let n=0;for(const s of inv)if(s&&s.id===id)n+=s.n;return n;}
function invAdd(id,n,q=1){const d=ITEMS[id];if(!d)return n;
  if(d.cat==='fish'&&typeof fishGive==='function'){let left=0;for(let i=0;i<n;i++)if(fishGive(id,null,null,true)>0)left++;return left;}   // v3.27 raaka kala aina yksilönä (paino ja pituus)
  if(d.s>1)for(const s of inv){if(n<=0)break;if(s&&s.id===id&&s.n<d.s){const k=Math.min(n,d.s-s.n);s.n+=k;n-=k;}}
  for(let i=0;i<inv.length&&n>0;i++){if(!inv[i]){const k=Math.min(n,d.s);inv[i]={id,n:k,q};n-=k;}}
  if(!flags.seen[id])flags.seen[id]=1;if(d.cat&&d.cat!=='armor'&&d.cat!=='offhand'&&d.cat!=='shield'&&d.cat!=='bow'&&playTime>5)P.newItem={id,t:playTime};   /* v2.98 uusi esine → AFK-tarkastelu (inspect.js) */
  invDirty=true;return n;}
// v3.14: esine lisätietoineen (vavan osat) vapaaseen paikkaan; palauttaa jäljelle jääneen määrän
function invAddEx(d){const i=inv.indexOf(null);if(i<0)return d.n;inv[i]=Object.assign({id:d.id,n:d.n,q:d.q||1},d.ex);invDirty=true;return 0;}
function invRemove(id,n){for(let i=inv.length-1;i>=0&&n>0;i--){const s=inv[i];if(s&&s.id===id){const k=Math.min(n,s.n);s.n-=k;n-=k;if(s.n<=0)inv[i]=null;}}invDirty=true;}
// Mahtuvatko kaikki esineet reppuun (yhdistäminen pinoihin + vapaat paikat)? Ei muuta reppua.
function fitsAll(list){const sim=inv.map(s=>s?{id:s.id,n:s.n}:null);
  for(const it of list){if(!it)continue;let n=it.n;const d=ITEMS[it.id];if(d.s>1)for(const s of sim){if(n<=0)break;if(s&&s.id===it.id&&s.n<d.s){const k=Math.min(n,d.s-s.n);s.n+=k;n-=k;}}
    for(let i=0;i<sim.length&&n>0;i++)if(!sim[i]){const k=Math.min(n,d.s);sim[i]={id:it.id,n:k};n-=k;}if(n>0)return false;}return true;}
function invWeight(){let w=0;for(const s of inv)if(s){w+=ITEMS[s.id].w*s.n;if(s.box)for(const b of s.box)if(b)w+=ITEMS[b.id].w*b.n;}return w;}   // v3.14 kalastuspakin sisältö painaa
let MAXW=60;   // v3.06 alku 60 (recalcMaxW)
const PACK_UP=[null,{nahka:6,puu:4},{nahka:12,kupari:4}];
const invN=()=>32+8*P.packLv;
// Repun päivitys: lisää paikkoja (+8) ja kantokykyä (+40 painoa) tasoa kohti.
function setPack(lv){P.packLv=lv;recalcMaxW();while(inv.length<invN())inv.push(null);invDirty=true;}
function equipGroup(cat){return ['weapon','bow','hammer','shovel','bowl','rod','fish'].includes(cat)?'weapon':['shield','offhand'].includes(cat)?'offhand':cat;}
function equipped(cat){const grouped=cat==='weapon'||cat==='offhand';
  for(const s of inv){if(!s||!s.eq)continue;const c=ITEMS[s.id].cat;if(grouped?equipGroup(c)===cat:c===cat)return s;}
  return null;}
// v3.27 virveli (vapa + kela) pidetään vasemmassa kädessä, oikea veivaa – toinen käsi ei voi pitää muuta
function virvHeld(s){return !!(s&&s.eq!==false&&ITEMS[s.id]&&ITEMS[s.id].cat==='rod'&&s.rig&&s.rig.reel);}
function toggleEquip(s){const cat=ITEMS[s.id].cat;if(!cat)return;
  if(s.eq){s.eq=false;}else{const g=equipGroup(cat);for(const o of inv)if(o&&o.eq&&equipGroup(ITEMS[o.id].cat)===g)o.eq=false;s.eq=true;}
  if((cat==='bow'||virvHeld(s))&&s.eq){for(const o of inv)if(o&&o.eq&&equipGroup(ITEMS[o.id].cat)==='offhand')o.eq=false;}
  if(equipGroup(cat)==='offhand'&&s.eq){const w=equipped('weapon');if(w&&(ITEMS[w.id].cat==='bow'||virvHeld(w)))w.eq=false;}
  invDirty=true;updateGear();if(cat!=='hammer'||!s.eq)setBuildSel(null);sfx('pickup');}
// v1.32 (lista 3, kohdat 3 ja 29): pikapaikan numero syö ruoan (ainoa tapa syödä), ottaa nuolet käyttöön (pysyvät valittuina) tai varustaa.
function useSlot(i){const s=inv[i];if(!s)return;const d=ITEMS[s.id];if(d.cat==='fish')toggleEquip(s);   /* v3.27 kala käteen, oikea syö */else if(d.food)eat(s);else if(d.potion)drink(s);else if(AMMO.includes(s.id)){if(flags.ammo!==s.id){flags.ammo=s.id;msg(`Ammus: ${d.n}`);sfx('pickup',1.2,.4);}invDirty=true;}else if(d.use)itemUse(s);   /* v3.06 pulloposti, kalastajan kirja (fish.js) */else if(d.cat)toggleEquip(s);}
function giveOrDrop(id,n,x,y,z,q=1){const left=invAdd(id,n,q);if(left>0){spawnDrop(id,left,x,y,z,q);msg('Reppu on täynnä.','warn');}if(n-left>0){msg(`+${n-left} ${ITEMS[id].n}`,'loot');}}
let invDirty=true;

/* ---------------- DROPS ---------------- */
const dropGeo=new THREE.BoxGeometry(.32,.32,.32);
// v1.34 (lista 3, kohdat 9, 25, 39): maassa oleva esine. Arvoesine (isValuable) ei koskaan katoa, hehkuu (valo + kipinät) ja siirtyy
// satunnaiseen maailman arkkuun, jos se on ollut maassa 2 min pelaajan ollessa yli 10 m päässä tai toisessa tilassa, tai putoaa kartalta.
// Grafiikka: SET.drop3d → kuvake syvyydellä (v3.87 pursotettu yksi kappale icoExtrude), muuten entinen värikuutio.
const VALUABLE=['jaaavain','sinetti','luuavain','aarniavain','sydan','kruunusirpale','hiidenkivi'];   // v2.62 sinetti
const isValuable=id=>VALUABLE.includes(id)||!!(ITEMS[id]&&ITEMS[id].rare);
const VAL_LOST=60,VAL_FAR=10;   // v2.62: maassa (pelaaja yli 10 m tai muualla) 60 s → hukattu, siirtyy arkkuun (ennen 120 s)
const _icoMat={};
/* v2.00: juomapullo maassa oikeana 3D-mallina (lasi, värillinen neste joka hehkuu hieman, kaula, korkki) – myös ilman 3D-kuvakkeita. */
function potionMesh(id){const c=new THREE.Color(ITEMS[id].c),g=new THREE.Group();
  const glass=new THREE.Mesh(new THREE.SphereGeometry(.13,16,12),new THREE.MeshStandardMaterial({color:0xd8eef2,transparent:true,opacity:.35,roughness:.1,metalness:.1,depthWrite:false}));
  const liq=new THREE.Mesh(new THREE.SphereGeometry(.112,16,12,0,TAU,Math.PI*.32,Math.PI*.68),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.35,roughness:.3}));
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,.11,12),new THREE.MeshStandardMaterial({color:0xd8eef2,transparent:true,opacity:.45,roughness:.1,depthWrite:false}));neck.position.y=.16;
  const cork=new THREE.Mesh(new THREE.CylinderGeometry(.038,.034,.05,10),new THREE.MeshStandardMaterial({color:0x8a5a32,roughness:.9}));cork.position.y=.235;
  liq.castShadow=cork.castShadow=true;g.add(liq,glass,neck,cork);g.scale.setScalar(1.7);g.userData.potion=1;g.userData.lift=.27;return g;}
/* v2.02 MAAHAN PUDONNEIDEN TÄRKEIMPIEN ESINEIDEN 3D-MALLIT (ennen litteä kuvakelaatta, joka näytti oudolta): aseet, työkalut, vasara ja jouset
   (sama malli kuin kädessä, makeHeld), kilvet (makeShield), haarniskat (armorDropMesh: vartalo, olkasuojat, vyö, aineen mukaan), avaimet (keyMesh),
   arvoesineet hiidenkivi, kruunusirpale ja vartijan sydän (hehkuvat). Malli keskitetään ja skaalataan (pisin sivu ≤ 0,8 m); userData.lift = lepokorkeus.
   Muut esineet (raaka-aineet, ruoka, nuolet) pysyvät kuvakelaattoina – ne näyttävät hyviltä niinkin. */
const DROP3D_CAT=new Set(['weapon','bow','hammer','shovel','shield','armor']);
function dm(c,o){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:.1},o||{}));}
function armorDropMesh(id){const d=ITEMS[id],c=new THREE.Color(d.c),met=/rauta|kupari|hiiden/.test(id),fur=id==='karhuhaarniska',g=new THREE.Group();
  const M=dm(c,{metalness:met?.55:0,roughness:met?.35:.85,side:THREE.DoubleSide}),T=dm(c.clone().multiplyScalar(.6),{metalness:met?.5:0,roughness:.6});
  // rintapanssari sorvattuna: lantio levenee, vyötärö kapea, rinta leveä, olat pyöristyvät kaula-aukkoon; edestä litteämpi
  const prof=[[.001,-.27],[.19,-.27],[.21,-.2],[.175,-.08],[.2,.04],[.235,.14],[.225,.22],[.17,.27],[.1,.29],[.085,.3]].map(([r,y])=>new THREE.Vector2(r,y));
  const torso=new THREE.Mesh(new THREE.LatheGeometry(prof,20),M);torso.scale.set(1,1,.72);g.add(torso);
  const neck=new THREE.Mesh(new THREE.TorusGeometry(.09,.022,8,16),T);neck.rotation.x=Math.PI/2;neck.position.y=.3;neck.scale.set(1,.72,1);g.add(neck);
  const ridge=new THREE.Mesh(new THREE.BoxGeometry(.03,.42,.02),T);ridge.position.set(0,.0,.165);g.add(ridge);
  for(const sx of [-1,1]){const sh=new THREE.Mesh(new THREE.SphereGeometry(.11,12,8,0,TAU,0,Math.PI/2),fur?dm(0x4a3426,{roughness:1}):M);sh.position.set(sx*.24,.19,0);sh.rotation.z=-sx*.5;sh.scale.set(1,.75,1);g.add(sh);}
  const belt=new THREE.Mesh(new THREE.TorusGeometry(.2,.025,8,20),dm(0x4a2e18,{roughness:.8}));belt.rotation.x=Math.PI/2;belt.scale.set(1,.74,1);belt.position.y=-.2;g.add(belt);
  const buckle=new THREE.Mesh(new THREE.BoxGeometry(.06,.05,.02),dm(0xc9a24a,{metalness:.7,roughness:.3}));buckle.position.set(0,-.2,.15);g.add(buckle);
  if(met)for(let i=0;i<2;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(i?.2:.185,.011,6,20),T);r.rotation.x=Math.PI/2;r.scale.set(1,.73,1);r.position.y=i?.06:-.1;g.add(r);}
  if(id==='hiidenpanssari'){const gl=new THREE.MeshBasicMaterial({color:0x7ffff0});for(const sx of [-1,1]){const l=new THREE.Mesh(new THREE.BoxGeometry(.02,.16,.02),gl);l.position.set(sx*.07,.03,.15);l.rotation.z=sx*.3;g.add(l);}
    const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.04),gl);gem.position.set(0,.13,.17);g.add(gem);}
  if(fur){const f=new THREE.Mesh(new THREE.TorusGeometry(.15,.06,8,18),dm(0x4a3426,{roughness:1}));f.rotation.x=Math.PI/2;f.scale.set(1,.8,1);f.position.y=.26;g.add(f);}
  return g;}
function keyMesh(id){const C={jaaavain:[0x9fd8ff,0x3d7fa8],luuavain:[0xe6e0cf,0x8a8070],aarniavain:[0x7aff9a,0x2f8f4a]}[id]||[0x9a5a3a,0x4a2a14],g=new THREE.Group(),M=dm(C[0],{metalness:id==='luuavain'?0:.5,roughness:.35,emissive:C[0],emissiveIntensity:id==='ruostavain'?0:.25});
  const bow=new THREE.Mesh(new THREE.TorusGeometry(.09,.025,8,18),M);bow.position.y=.2;g.add(bow);const sh=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.32,8),M);sh.position.y=-.03;g.add(sh);
  for(const [y,w] of [[-.16,.08],[-.09,.06]]){const t=new THREE.Mesh(new THREE.BoxGeometry(w,.035,.03),dm(C[1],{metalness:.4}));t.position.set(w/2,y,0);g.add(t);}return g;}
// v2.62 Kalmon sinetti: luinen kiekko, violetti hehku, kallon merkki (maassa ja ylimyksen vyöllä)
function sinettiMesh(s){s=s||1;const g=new THREE.Group(),bone=dm(0xe6e0cf,{roughness:.6}),glow=dm(0xc9b8ff,{emissive:0x8a6aff,emissiveIntensity:.9,roughness:.3}),dk=dm(0x2a2236);
  const d=new THREE.Mesh(new THREE.CylinderGeometry(.13*s,.13*s,.03*s,16),bone);d.rotation.x=Math.PI/2;g.add(d);const f=new THREE.Mesh(new THREE.CylinderGeometry(.095*s,.095*s,.035*s,16),glow);f.rotation.x=Math.PI/2;g.add(f);
  for(const x of [-.035,.035]){const e=new THREE.Mesh(new THREE.SphereGeometry(.022*s,6,5),dk);e.position.set(x*s,.02*s,.02*s);g.add(e);}const n=new THREE.Mesh(new THREE.BoxGeometry(.05*s,.012*s,.01*s),dk);n.position.set(0,-.035*s,.02*s);g.add(n);
  const r=new THREE.Mesh(new THREE.TorusGeometry(.03*s,.008*s,6,10),bone);r.position.y=.15*s;g.add(r);return g;}
function treasureMesh(id){const g=new THREE.Group();
  if(id==='hiidenkivi'){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.16,0),dm(0x7fd6cc,{emissive:0x2fbfb0,emissiveIntensity:.6,metalness:.2,roughness:.15,flatShading:true}));m.scale.set(.75,1.4,.75);g.add(m);
    for(const [x,s] of [[-.11,.5],[.12,.42]]){const k=m.clone();k.scale.multiplyScalar(s);k.position.set(x,-.1,0);k.rotation.z=x*3;g.add(k);}}
  else if(id==='sinetti'){g.add(sinettiMesh());}   // v2.62
  else if(id==='kruunusirpale'){const M=dm(0x9aff7a,{emissive:0x3a8a2a,emissiveIntensity:.6,roughness:.25,flatShading:true});const base=new THREE.Mesh(new THREE.CylinderGeometry(.16,.18,.08,8,1,true,0,Math.PI),dm(0xc9a24a,{metalness:.8,roughness:.3,side:THREE.DoubleSide}));g.add(base);
    for(const [a,h] of [[.4,.22],[1.2,.3],[2,.2],[2.7,.26]]){const sp=new THREE.Mesh(new THREE.ConeGeometry(.04,h,5),M);sp.position.set(Math.cos(a)*.16,.04+h/2,Math.sin(a)*.16);g.add(sp);}}
  else if(id==='sydan'){const M=dm(0x5fe6d9,{emissive:0x2fbfb0,emissiveIntensity:.8,roughness:.3});for(const sx of [-1,1]){const s=new THREE.Mesh(new THREE.SphereGeometry(.1,14,10),M);s.position.set(sx*.07,.05,0);g.add(s);}
    const tip=new THREE.Mesh(new THREE.ConeGeometry(.15,.2,14),M);tip.rotation.z=Math.PI;tip.position.y=-.09;g.add(tip);}
  return g.children.length?g:null;}
function matDropMesh(id){const g=new THREE.Group();   // v2.07 hiekka: pieni kasa; lasi: sinertävä lasilevy
  if(id==='hiekka'){const s=new THREE.Mesh(new THREE.SphereGeometry(.2,12,6,0,TAU,0,Math.PI/2),dm(0xd8c38c,{roughness:1}));s.scale.set(1,.6,1);g.add(s);for(const [x,z] of [[.14,.08],[-.1,-.12]]){const k=new THREE.Mesh(new THREE.SphereGeometry(.07,8,5,0,TAU,0,Math.PI/2),dm(0xcbb37a,{roughness:1}));k.position.set(x,0,z);g.add(k);}}
  else if(id==='lasi'){const p=new THREE.Mesh(new THREE.BoxGeometry(.42,.32,.03),new THREE.MeshStandardMaterial({color:0xa9d6e6,transparent:true,opacity:.55,roughness:.05,metalness:.2}));p.rotation.x=-.25;g.add(p);
    const e=new THREE.Mesh(new THREE.BoxGeometry(.43,.012,.035),dm(0xe8f6fb,{emissive:0x9fd6e6,emissiveIntensity:.3}));e.position.y=.16;e.rotation.x=-.25;g.add(e);}
  return g.children.length?g:null;}
function dropModel(id){const d=ITEMS[id];if(!d)return null;let m=null;
  if(d.potion)return potionMesh(id);
  if(id==='hiekka'||id==='lasi')m=matDropMesh(id);else
  if(m);else if(d.cat==='shield')m=makeShield(id);else if(d.cat==='armor'){m=armorDropMesh(id);if(/^nahka|^karhu/.test(id)){m.userData.mgC='esineet';m.userData.mgM=/^karhu/.test(id)?'turkki':'nahka';}}else if(DROP3D_CAT.has(d.cat))m=makeHeld(id);
  else if(/avain$/.test(id))m=keyMesh(id);else m=treasureMesh(id);
  if(!m)return null;m.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  const b=new THREE.Box3().setFromObject(m),sz=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),mx=Math.max(sz.x,sz.y,sz.z),k=mx>.8?.8/mx:1;
  const inner=new THREE.Group();m.position.sub(c);inner.add(m);inner.scale.setScalar(k);
  // pitkät aseet ja työkalut makaavat hieman kallellaan (ei pystyssä maan läpi)
  if(DROP3D_CAT.has(d.cat)&&d.cat!=='shield'&&d.cat!=='armor'&&d.cat!=='bow'&&sz.y>=sz.x&&sz.y>=sz.z)inner.rotation.x=Math.PI/2;   // pystyyn osoittava pisin sivu → makaamaan
  if(d.cat==='weapon'||d.cat==='hammer'||d.cat==='shovel')inner.rotation.z=.25;
  const g=new THREE.Group();g.userData.mgC='esineet';g.add(inner);const bb=new THREE.Box3().setFromObject(g);g.userData.lift=Math.max(.2,-bb.min.y+.06);g.userData.m3d=1;return g;}
function dropMesh(id){{const m=dropModel(id);if(m)return m;}if(!(typeof SET!=='undefined'&&SET.drop3d!==false)||typeof THREE.CanvasTexture!=='function'){const me=new THREE.Mesh(dropGeo,mat(new THREE.Color(ITEMS[id].c).getHex()));me.castShadow=true;return me;}
  icon(id);let M=_icoMat[id];if(!M){const tx=new THREE.CanvasTexture(ICONC[id]);tx.anisotropy=2;
    M=_icoMat[id]=new THREE.MeshStandardMaterial({map:tx,vertexColors:true,roughness:.75});}
  const me=new THREE.Mesh(icoExtrude(id),M);me.castShadow=true;me.userData.ico=1;if(id==='kupari'||id==='rauta'){me.userData.mgC='esineet';me.userData.mgM='metalli';}return me;}
/* v3.87 pudotettu esine = kuvakkeen alfasta pursotettu YKSI kappale (ennen 7 kuvatasoa = 7 piirtokutsua, sivulta raot):
   etu- ja takapinta kuvakkeen muotoisina suorakaiderivistöinä + reunapikseleiden sivupalat, joiden väri luetaan samasta
   tekstuurista (UV reunapikselin sisäpuolelle) ja tummennetaan pistevärillä. Ei alphaTestiä → ei välkettä kaukana. Välimuisti lajeittain. */
const ICOX_S=.5,ICOX_T=.03,ICOX_A=115,ICOX_SIDE=.74,_icoXGeo={};
function icoExtrude(id){if(_icoXGeo[id])return _icoXGeo[id];
  const c=ICONC[id],N=c.width,px=c.getContext('2d').getImageData(0,0,N,N).data,op=(i,j)=>i>=0&&j>=0&&i<N&&j<N&&px[(j*N+i)*4+3]>ICOX_A;
  const P=[],U=[],C=[],I=[],X=i=>(i/N-.5)*ICOX_S,Y=j=>(.5-j/N)*ICOX_S,uu=i=>i/N,vv=j=>1-j/N;
  const quad=(v,uv,k,n)=>{const b=P.length/3;for(let q=0;q<4;q++){P.push(...v[q]);U.push(...uv[q]);C.push(k,k,k);}
    const e1=[v[1][0]-v[0][0],v[1][1]-v[0][1],v[1][2]-v[0][2]],e2=[v[2][0]-v[0][0],v[2][1]-v[0][1],v[2][2]-v[0][2]];
    const d=(e1[1]*e2[2]-e1[2]*e2[1])*n[0]+(e1[2]*e2[0]-e1[0]*e2[2])*n[1]+(e1[0]*e2[1]-e1[1]*e2[0])*n[2];
    if(d>=0)I.push(b,b+1,b+2,b,b+2,b+3);else I.push(b,b+2,b+1,b,b+3,b+2);};
  const open={},rect=(i0,i1,j0,j1)=>{for(const z of [ICOX_T,-ICOX_T])quad([[X(i0),Y(j0),z],[X(i1),Y(j0),z],[X(i1),Y(j1),z],[X(i0),Y(j1),z]],
      [[uu(i0),vv(j0)],[uu(i1),vv(j0)],[uu(i1),vv(j1)],[uu(i0),vv(j1)]],1,[0,0,Math.sign(z)]);};
  for(let j=0;j<=N;j++){const runs={};if(j<N)for(let i=0;i<N;){if(!op(i,j)){i++;continue;}const i0=i;while(i<N&&op(i,j))i++;runs[i0+','+i]=1;}
    for(const k in open)if(!runs[k]){const [i0,i1]=k.split(',').map(Number);rect(i0,i1,open[k],j);delete open[k];}
    for(const k in runs)if(open[k]===undefined)open[k]=j;}
  const t=ICOX_T;
  for(let i=0;i<=N;i++)for(let j=0;j<N;){const a=op(i-1,j),r=op(i,j);if(a===r){j++;continue;}const j0=j;while(j<N&&op(i-1,j)===a&&op(i,j)===r)j++;
    const s=a?1:-1,ui=(a?i-.5:i+.5)/N;quad([[X(i),Y(j0),t],[X(i),Y(j0),-t],[X(i),Y(j),-t],[X(i),Y(j),t]],[[ui,vv(j0)],[ui,vv(j0)],[ui,vv(j)],[ui,vv(j)]],ICOX_SIDE,[s,0,0]);}
  for(let j=0;j<=N;j++)for(let i=0;i<N;){const a=op(i,j-1),r=op(i,j);if(a===r){i++;continue;}const i0=i;while(i<N&&op(i,j-1)===a&&op(i,j)===r)i++;
    const s=a?-1:1,vj=1-(a?j-.5:j+.5)/N;quad([[X(i0),Y(j),t],[X(i0),Y(j),-t],[X(i),Y(j),-t],[X(i),Y(j),t]],[[uu(i0),vj],[uu(i0),vj],[uu(i),vj],[uu(i),vj]],ICOX_SIDE,[0,s,0]);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
  g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();return _icoXGeo[id]=g;}
function spawnDrop(id,n,x,y,z,q=1,silent,byPlayer){const me=dropMesh(id);me.position.set(x,y,z);scene.add(me);
  const d={id,n,q,mesh:me,vx:(Math.random()-.5)*3,vy:3+Math.random()*2,vz:(Math.random()-.5)*3,t:0,rest:false,dim:curDim(),noPick:!!byPlayer,cw:!dropHit(x,y,z)};drops.push(d);   /* v4.14 cw: törmäys päällä (alku rakenteen sisällä → päälle vasta vapaana) */
  if(isValuable(id))valGlow(d);return d;}
function valGlow(d){const c=new THREE.Color(ITEMS[d.id].c||'#ffd36a');
  const h=new THREE.Mesh(new THREE.SphereGeometry(.42,12,8),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false}));d.mesh.add(h);d.halo=h;
  d.light={x:d.mesh.position.x,y:d.mesh.position.y+.4,z:d.mesh.position.z,c:c.getHex(),i:.9,move:true,dun:d.dim!=='world',on:()=>drops.includes(d)&&(d.dim||'world')===curDim()};lightSources.push(d.light);}
// v1.39 (lista 4, kohta 6): esine lepää korkeimman maakohdan päällä (keskusta + 4 pistettä 0,28 m säteellä), jottei uppoa rinteeseen
function dropGround(x,z,y){let g=-1e9;for(const [ox,oz] of [[0,0],[.28,0],[-.28,0],[0,.28],[0,-.28]])g=Math.max(g,groundAt(x+ox,z+oz,.2,y+.5));return g;}
/* v1.93: MAJAKKASÄDE pomon saaliille – pystysuora hehkuva valopylväs (ydin + leveä hehku, häipyy ylöspäin), sykkivä maarengas ja kipinöitä.
   Näkyy kauas (maailmassa 22 m, luolassa 6 m korkea), vain samassa ulottuvuudessa; poistuu kun esine poimitaan (removeDrop). */
let _beamTex=null;
function beaconTex(){if(_beamTex)return _beamTex;const c=document.createElement('canvas');c.width=4;c.height=128;const g=c.getContext('2d'),gr=g.createLinearGradient(0,128,0,0);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,4,128);return _beamTex=new THREE.CanvasTexture(c);}
function beaconAdd(d,col){if(d.beacon)return;const c=new THREE.Color(col??0xffe9a8),H=(d.dim||'world')==='world'?22:6,g=new THREE.Group();
  const add=o=>new THREE.MeshBasicMaterial({color:c,map:beaconTex(),transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
  const core=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,H,12,1,true),add(.95)),outer=new THREE.Mesh(new THREE.CylinderGeometry(.3,.22,H,20,1,true),add(.35));core.position.y=outer.position.y=H/2;
  const ring=new THREE.Mesh(new THREE.RingGeometry(.22,.62,36),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));ring.rotation.x=-Math.PI/2;
  g.add(core,outer,ring);g.renderOrder=5;scene.add(g);for(const o of [core,outer,ring])o.material.opacity=0;d.beacon={g,core,outer,ring,c,k:0};}
/* v4.34 käyttäjä ("kirkkaat jutut: kun saa piirtokäskyn, yksinkertainen fade in"): majakka ilmestyy ja palaa ulottuvuudesta häivyttäen
   (B.k 0 → 1, BEAM_FADE_IN), ei välähdä esiin. Sama häivytys hautakasan majakalla (ai.js, BEAM_FADE_D = matka ennen näkyvyysrajaa). */
const BEAM_FADE_IN=2.5,BEAM_FADE_D=8;
function beaconTick(d,dt){const B=d.beacon,m=d.mesh;if(!B)return;B.g.position.set(m.position.x,m.position.y,m.position.z);B.k=lerp(B.k||0,1,kExp(BEAM_FADE_IN,dt));const k=B.k;
  const gy=dropGround(m.position.x,m.position.z,m.position.y);B.ring.position.y=Math.min(0,gy+.04-m.position.y);
  const p=(.8+.2*Math.sin(d.t*3.4))*k;B.core.material.opacity=.95*p;B.outer.material.opacity=.32*p;B.ring.material.opacity=.55*p;B.ring.scale.setScalar(.9+.25*Math.sin(d.t*2.2));
  if(Math.random()<dt*4*k&&typeof burst==='function')burst(m.position.x+(Math.random()-.5)*.3,m.position.y+Math.random()*1.5,m.position.z+(Math.random()-.5)*.3,B.c.getHex(),1,.8);}
function removeDrop(d){scene.remove(d.mesh);if(d.beacon){scene.remove(d.beacon.g);d.beacon.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});d.beacon=null;}const i=drops.indexOf(d);if(i>=0)drops.splice(i,1);if(d.light){const j=lightSources.indexOf(d.light);if(j>=0)lightSources.splice(j,1);d.light=null;}}
/* v4.14 esineen vaakaliike törmäyksin: osaaskeleet ≤ 8 cm, seinästä/puusta kimpoaa (25 %). Alussa rakenteen sisällä (louhinta, kuolema) → törmäys vasta vapaana. */
function dropMoveXZ(d,dt){const m=d.mesh.position;if(!d.cw){m.x+=d.vx*dt;m.z+=d.vz*dt;if(!dropHit(m.x,m.y,m.z))d.cw=true;return;}
  const n=Math.max(1,Math.ceil(Math.hypot(d.vx,d.vz)*dt/.08)),h=dt/n;
  for(let i=0;i<n;i++){const nx=m.x+d.vx*h;if(dropHit(nx,m.y,m.z))d.vx*=-.25;else m.x=nx;const nz=m.z+d.vz*h;if(dropHit(m.x,m.y,nz))d.vz*=-.25;else m.z=nz;}}
// v1.32 (lista 3, kohta 26): pelaajan pudottama esine lentää aina kameran suuntaan eteenpäin, noin kaksi kertaa entistä kauemmas (~2,5–3 m).
function playerDrop(id,n,q,src){const fx=-Math.sin(camYaw),fz=-Math.cos(camYaw);if(id==='kalapakki'&&src&&typeof tkPakkiDrop==='function'&&tkPakkiDrop(src))return;   /* v3.14 pakki lasketaan maahan sisältöineen */let sx=P.pos.x+fx*.6,sy=P.pos.y+1.1,sz=P.pos.z+fz*.6;if(dropHit(sx,sy,sz)||!reachClear(P.pos.x,sy,P.pos.z,sx,sy,sz)||dropHit(P.pos.x+fx*.3,sy,P.pos.z+fz*.3)){sx=P.pos.x;sz=P.pos.z;if(dropHit(sx,sy,sz))sy=P.pos.y+.6;}   /* v4.14 seinän vieressä esine lähtee pelaajan kohdalta (ei seinän läpi) */spawnDrop(id,n,sx,sy,sz,q,false,true);
  const d=drops[drops.length-1];if(src&&src.rig&&n===1)d.ex={rig:src.rig};if(src&&src.orn&&n===1)d.ex=Object.assign(d.ex||{},{orn:src.orn});   /* v3.88 koristelu säilyy */if(isFishSlot(src))d.ex={fl:flTake(src,n)};   /* v3.27 kalat yksilöinä (päällimmäiset n; kutsuja vähentää n:n) */   /* v3.14 vavan osat säilyvät */const j=(Math.random()-.5)*.6;d.vx=fx*4.2-fz*j;d.vz=fz*4.2+fx*j;d.vy=3.4+Math.random()*.6;}
// v1.17: ulottuvuus, jossa pelaaja on ('world', 'barrow' = Hautakumpu tai ulottuvuuden id). Maassa olevan esineen katoamisajastin käy vain samassa ulottuvuudessa.
function curDim(){return P.inDun?(P.realm||'barrow'):'world';}
let dropFullT=0;
const DROP_LIFE=300; // maassa olevat esineet katoavat 5 min jälkeen
function updateDrops(dt){
  const dim=curDim();dropFullT-=dt;
  for(let i=drops.length-1;i>=0;i--){const d=drops[i],m=d.mesh,val=isValuable(d.id);
    if(val&&!(d.nid&&typeof netGuest==='function'&&netGuest())){const away=   /* v4.47 vieras: isäntä huolehtii arvoesineistä */(d.dim||'world')!==dim||P.dead||Math.hypot(m.position.x-P.pos.x,m.position.z-P.pos.z)>VAL_FAR;d.lost=away?(d.lost||0)+dt:0;if(d.endL&&typeof END!=='undefined'&&(END.ph||END.post))d.lost=0;   // v3.64 pomon saalis pysyy Kalmankehällä loppujakson ja muistutuksen ajan (KORJAUKSET 133)
      if(d.lost>VAL_LOST||m.position.y<-20){removeDrop(d);relocateValuable(d.id,d.n,d.q);continue;}}
    if(d.beacon){const v=(d.dim||'world')===dim;if(v&&!d.beacon.g.visible)d.beacon.k=0;d.beacon.g.visible=v;}   // v1.93 majakkasäde vain samassa ulottuvuudessa
    if((d.dim||'world')!==dim)continue;d.t+=dt;
    if(!val){if(d.t>DROP_LIFE){removeDrop(d);continue;}m.visible=d.t<DROP_LIFE-15||((d.t*5)|0)%2===0;}
    if(d.hold>0){d.hold-=dt;dropMoveXZ(d,dt);const fr=Math.max(0,1-dt*1.6);d.vx*=fr;d.vz*=fr;   // v1.90: pomon saalis leijuu ja putoaa sitten nätisti
      m.position.y=(d.hy??m.position.y)+Math.sin(d.t*2.4+(d.ph||0))*.08;m.rotation.y+=dt*1.2;if(d.hold<=0){d.vy=.8;d.vx*=.3;d.vz*=.3;}}
    else if(!d.rest){d.vy-=18*dt;dropMoveXZ(d,dt);{const ny=m.position.y+d.vy*dt;if(d.vy>0&&d.cw&&dropHit(m.position.x,ny+.1,m.position.z))d.vy=0;else m.position.y=ny;}const g=dropGround(m.position.x,m.position.z,m.position.y)+(m.userData.ico?.38:m.userData.lift||.25);if(m.position.y<g){m.position.y=g;d.rest=true;d.baseY=g;}}
    else{m.position.y=d.baseY+.12+Math.sin(d.t*3)*.06;m.rotation.y+=dt*1.5;}
    if(d.beacon)beaconTick(d,dt);
    if(d.light){d.light.x=m.position.x;d.light.y=m.position.y+.4;d.light.z=m.position.z;d.light.i=.75+Math.sin(d.t*3.2)*.25;}
    if(d.halo){d.halo.material.opacity=.2+Math.sin(d.t*3.2)*.1;if(Math.random()<dt*5&&typeof emitEmber==='function')emitEmber(m.position.x+(Math.random()-.5)*.5,m.position.y+.1,m.position.z+(Math.random()-.5)*.5,'spark');}
    if(d.noPick&&m.position.distanceToSquared(_tmpV.set(P.pos.x,P.pos.y+.6,P.pos.z))>2.5*2.5)d.noPick=false;   // v1.31: itse pudotettu poimitaan vasta, kun on käyty kauempana
    if(d.t>.5&&!(d.hold>0)&&!d.noPick&&!P.dead&&m.position.distanceToSquared(_tmpV.set(P.pos.x,P.pos.y+.6,P.pos.z))<2.2&&reachClear(P.pos.x,P.pos.y+.9,P.pos.z,m.position.x,m.position.y,m.position.z)){   /* v4.14 ei poimintaa seinän läpi */if(d.rs&&typeof nbRsvBlock==='function'&&nbRsvBlock(d))continue;   /* v4.57 toisen pelaajan pomosaalis (netboss.js) */if(typeof netTakeG==='function'&&netTakeG(d))continue;   /* v4.47 vieras: poiminta isännän kautta */const left=d.ex?invAddEx(d):invAdd(d.id,d.n,d.q);if(left<d.n){msg(`+${d.n-left} ${ITEMS[d.id].n}`,'loot');sfx('pickup');plSnd('kaytto','poiminta',PL_PICK());}else if(dropFullT<=0){dropFullT=4;msg('Reppu on täynnä – et voi poimia.','warn');}d.n=left;if(left<=0){removeDrop(d);continue;}}
    if(m.position.y<-20)removeDrop(d);
  }
}
const _tmpV=new V3(),_tmpV2=new V3();

/* ---------------- PARTICLES & FX ---------------- */
const parts=[];const pGeo=new THREE.BoxGeometry(.12,.12,.12);
function burst(x,y,z,color,n=8,sp=3){n=Math.round(n*PF);for(let i=0;i<n;i++){if(parts.length>90){const o=parts.shift();scene.remove(o.m);}const mg=typeof mfxShard==='function'?mfxShard(color):null;if(mg&&!i&&typeof gpBurst==='function')gpBurst(x,y,z,color,n,sp);const m=new THREE.Mesh(mg||pGeo,mat(color));m.position.set(x,y,z);if(mg)mfxTurn(m);   /* v4.72 Mega: sirut ja pisarat */scene.add(m);parts.push({m,vx:(Math.random()-.5)*sp,vy:Math.random()*sp,vz:(Math.random()-.5)*sp,t:.6+Math.random()*.4});}}
// Kipinät ja savu: kevyet, nousevat hiukkaset tulille ja soihduille (ei painovoimaa). kind: 'spark' | 'smoke'.
const embers=[],emPool=[],emGeo=new THREE.SphereGeometry(1,5,4);
function emitEmber(x,y,z,kind){if(embers.length>70*PF||Math.random()>PF)return;const sp=kind==='spark',stm=kind==='steam',c=sp?(Math.random()<.5?0xffb43a:0xff7a1a):stm?0xe4e8ec:0x6a6560;   // v3.02 steam: padan höyry
  const mg=typeof mfxSoft==='function'&&mfxOnQ();let mt=emPool.pop();if(mt&&!!mt.userData.mg!==mg){mt.dispose();mt=null;}if(!mt){mt=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false});if(mg)mfxSoft(mt);}mt.color.setHex(c);mt.opacity=sp?1:.35;const m=new THREE.Mesh(emGeo,mt);m.position.set(x,y,z);m.scale.setScalar(.001);scene.add(m);
  embers.push({m,sp,t:0,life:sp?.5+Math.random()*.8:1.7+Math.random()*1.2,vx:(Math.random()-.5)*(sp?.8:.12),vy:sp?.9+Math.random()*1.3:.3+Math.random()*.22,vz:(Math.random()-.5)*(sp?.8:.12),r:sp?.018+Math.random()*.014:.07});}
function updateEmbers(dt){for(let i=embers.length-1;i>=0;i--){const e=embers[i];e.t+=dt;const k=e.t/e.life;if(k>=1){scene.remove(e.m);emPool.push(e.m.material);embers.splice(i,1);continue;}
  const wk=airV(.8+e.t)*(e.sp?.75:1)*Math.min(1,e.t*1.5),jt=e.sp?Math.sin(e.t*7+i)*.25:Math.sin(e.t*1.8+i)*.07; // v0.84: savu ja kipinät ajautuvat tuulen mukana (savu enemmän)
  e.m.position.x+=(e.vx+jt+WIND.x*wk)*dt;e.m.position.y+=e.vy*dt;e.m.position.z+=(e.vz+WIND.z*wk)*dt;
  e.m.scale.setScalar(e.sp?e.r*(1-k*.6):e.r*(1+k*2.6));e.m.material.opacity=e.sp?1-k:.35*(1-k);}}
// Satunnaistettu välke: arvo hakeutuu satunnaisesti vaihtuvaan tavoitteeseen, joskus pieni "vajaus". Palauttaa kertoimen ~.82–1.04 (vain vähän eloa).
function flick(u,dt){u.t-=dt;if(u.t<=0){u.t=.04+Math.random()*.16;u.target=.82+Math.random()*.28;if(Math.random()<.04)u.target=.55+Math.random()*.15;}u.cur+=(u.target-u.cur)*kExp(14,dt);return 1+(u.cur-1)*.4;}
const fx=[];
function updateFx(dt){updateEmbers(dt);if(typeof smokeColTick==='function')smokeColTick(dt);   /* v3.24 sammuneen tulen savupatsas */
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t-=dt;p.vy-=12*dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;p.m.scale.setScalar(Math.max(.01,p.t));if(p.m.userData.spin){p.m.rotation.x+=p.m.userData.spin*dt;p.m.rotation.z+=p.m.userData.spin*.7*dt;}if(p.t<=0){scene.remove(p.m);parts.splice(i,1);}}
  for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.t+=dt;if(f.update(f,dt)){scene.remove(f.obj);fx.splice(i,1);}}
}
// Kaatuva puu: isompi puu kaatuu hitaammin ja alku on hidas (k^2.6). Rungon sivuilla on oksia (kuusi: neulasoksat, koivu: tummat
// lehvästöiset oksat, aarnipuu: isot), jotka irtoavat jo kaatumisen aikana (kukin omalla hetkellään 30–90 % kaatumisesta) ja loput
// maahan osuessa; irronneet oksat putoavat ja vajoavat hitaasti maan alle. Pieni puu (koko < SMALL_TREE) ei jätä tukkeja, vaan
// muuttuu suoraan tavaroiksi (puu ym.) maahan osuessaan. Lähellä kaatuva puu tärähdyttää ruutua.
const SMALL_TREE=.8,BRANCH_C={koivu:0x4f4237};
function fallDur(n){return (1+.3*n.s)*(n.type==='aarnipuu'?2:1);}   // v2.29: kaatumisen kesto (s) – narina loppuu tähän
function fallTree(n,dir,crush,src){const g=new THREE.Group();const m=new THREE.Mesh(typeof mgFall==='function'&&mgFall(n.type)||NGEO_FALL[n.type]||NGEO[n.type],n.type==='koivu'?barkMat:vcMat);m.scale.setScalar(n.s);m.rotation.y=n.rot||0;g.add(m);g.position.set(n.x,n.y,n.z);scene.add(g);
  const a=dir??Math.atan2(n.x-P.pos.x,n.z-P.pos.z);n._fa=a;   /* v4.47 kaatumissuunta moninpelin vieraille (networld.js) */
  const H=(TREE_H[n.type]||5)*n.s,dur=fallDur(n),fallA=Math.PI/2-clamp(Math.atan2(terrainH(n.x+Math.sin(a)*H*.75,n.z+Math.cos(a)*H*.75)-n.y,H*.75),-.7,.7),   /* v4.93 kaatuu rinteen pintaan asti, ei sen läpi */brs=[],big=n.type==='aarnipuu',small=!big&&n.s<SMALL_TREE;
  const bm=mat(BRANCH_C[n.type]||TRUNK_C[n.type]||0x5a3a22),lc=LEAF_C[n.type],lm=lc?mat(lc):null,nb=big?7:n.type==='koivu'?6:5;
  const lay=TREE_BR[n.type];
  for(let i=0;i<(lay?lay.length:nb);i++){let phi=i/nb*TAU+rng()*.8,h=H*(.28+.55*i/nb),L=(.6+rng()*.5)*n.s*(big?2.5:1),th=.07*n.s*(big?2:1),tilt=.35+rng()*.3;
    // koivu: täsmälleen pystypuun oksat (sama asettelu, puun kierto ja koko)
    if(lay){const q=lay[i];h=q[0]*n.s;phi=q[1]+(n.rot||0);L=q[2]*n.s;tilt=q[3];}
    const b=new THREE.Group();b.add(bx(L,lay?.09*n.s:th,lay?.09*n.s:th,bm,L/2,0,0));
    if(lm&&!(typeof gvBranch==='function'&&gvBranch(n.type,b,L))){if(n.type==='kuusi'){for(let k=0;k<3;k++){const nd=new THREE.Mesh(new THREE.ConeGeometry(L*.16,L*.42,5),lm);nd.position.x=L*(.35+k*.27);nd.rotation.z=-Math.PI/2;nd.castShadow=true;b.add(nd);}}
      else{const lf=new THREE.Mesh(new THREE.IcosahedronGeometry(L*.3,0),lm);lf.position.x=L*.85;lf.castShadow=true;b.add(lf);
}}
    b.position.set(Math.cos(phi)*.12*n.s,h,-Math.sin(phi)*.12*n.s);b.rotation.set(0,phi,tilt);g.add(b);brs.push(b);b.userData.det=.3+rng()*.6;}
  if(typeof resinFallAttach==='function')resinFallAttach(n,g);   // v2.96 pihkakuvio kaatuu puun mukana
  fx.push({obj:g,t:0,update:(f,dt)=>{const k=Math.min(1,f.t/dur);g.rotation.set(0,0,0);g.rotateOnWorldAxis(_tmpV.set(Math.cos(a),0,-Math.sin(a)),Math.pow(k,2.6)*fallA);if(typeof gaTreeFall==='function')gaTreeFall(n,a,k,H,dt);
    for(const b of brs)if(!b.userData.off&&k>=b.userData.det&&k<1){b.userData.off=1;g.updateMatrixWorld(true);dropBranch(b,Math.sin(a)*k*4,Math.cos(a)*k*4);}
    if(f.t>dur&&!f.dropped){f.dropped=1;if(typeof gaTreeHit==='function')gaTreeHit(n,a,H);{const dd=Math.hypot(P.pos.x-n.x,P.pos.z-n.z);sfx('thud',1/clamp(n.s,.7,1.6),clamp(1.15-dd/90,.12,1));}if(crush)crushPlayer(n,a,src);
      const mx=n.x+Math.sin(a)*H*.5,mz=n.z+Math.cos(a)*H*.5,dd=Math.hypot(P.pos.x-mx,P.pos.z-mz);plSnd('osumat','puu_tomahdys',{pos:{x:mx,y:n.y+.4,z:mz},loc:1,rk:TREE_RK,v:1.5,big:1,p:clamp(1.12-.15*n.s,.8,1.05),v_ix:tomahdysIx(H)});if(!P.inDun&&typeof rumble==='function')rumble('tree',clamp(1-(dd-H*.5)/28,0,1));   /* v4.05 tärähdys kaatuvasta puusta; v2.28 puu iskeytyy maahan (myös karhun kaatama) */if(!P.inDun&&dd<H+8)shake(Math.min(.5,.12+.35*(1-dd/(H+8))*Math.min(1.5,n.s)));
      burst(n.x+Math.sin(a)*3,n.y+.5,n.z+Math.cos(a)*3,0x6b4527,10,4);
      if(!(typeof netGuest==='function'&&netGuest()))for(const [id,lo,hi] of n.def.drops){if(id==='puu'&&!small)continue;   /* v4.47 vieraalla saaliin pudottaa isäntä */const c=id==='pihka'?fellResin(n):Math.max(id==='puu'?1:0,dropScale(id,Math.round(rint(rng,lo,hi)*n.s)));for(let j=0;j<c;j++){const t=.8+j*H/(c+1);spawnDrop(id,1,n.x+Math.sin(a)*t,n.y+1,n.z+Math.cos(a)*t);}}
      g.updateMatrixWorld(true);for(const b of brs)if(!b.userData.off)dropBranch(b);
      if(n._seed&&typeof seedDrop==='function'){const sd=n._seed;n._seed=null;seedDrop(n,sd.rz,n.x+Math.sin(a)*H*.6,n.z+Math.cos(a)*H*.6);}   // v3.08 käyttäjä: siemen putoaa vasta, kun puu kaatuu tukeiksi (latvan kohdalle)
      if(small){m.visible=false;for(let j=0;j<5;j++)burst(n.x+Math.sin(a)*H*j/5,n.y+.4,n.z+Math.cos(a)*H*j/5,WOOD_IN,5,3);}
      else spawnLogs(n,a);}
    return f.t>dur+.4;}});}
// Irronnut oksa: putoaa maahan, jää hetkeksi ja vajoaa ~6 s:ssa hitaasti maan alle.
function dropBranch(b,ivx=0,ivz=0){scene.attach(b);const vx=(Math.random()-.5)*1.5+ivx,vz=(Math.random()-.5)*1.5+ivz;let vy=ivx||ivz?1:0;
  fx.push({obj:b,t:0,update:(f,dt)=>{const gy=terrainH(b.position.x,b.position.z);
    if(f.t<2.2){vy-=14*dt;const air=b.position.y>gy+.1;if(air){b.position.x+=vx*dt;b.position.z+=vz*dt;b.rotation.x+=vx*dt*.6;}b.position.y=Math.max(gy+.05,b.position.y+vy*dt);b.rotation.z*=.97;}
    else if(f.t>4){b.position.y-=.12*dt;}
    if(f.t>10){b.traverse(o=>{if(o.geometry)o.geometry.dispose();});return true;}return false;}});}
/* v1.19 (lista 2, kohta 9): kaatuva puu (myrsky, pelaajan kaatama, karhun kaatama) osuu kaikkeen rungon alla: pelaaja ja mobit
   menettävät 80 % suurimmasta terveydestään; haarniska ja kilpi eivät suojaa. Puun kaatanut mob (karhu, src) ei vahingoitu. */
/* v2.50 puun tömähdys koon mukaan: iso (H ≥ 9,5 m: aarnipuut ja suurimmat kuuset/koivut/männyt) → _2 (pitkä, hiipuva), pieni (H < 4,5 m) → _1,
   muut → perus (_0) tai _1 satunnaisesti. Puuttuva versio → kaikki (plSnd v_ix). */
const TOM_BIG=9.5,TOM_SMALL=4.5,TREE_RK=.5;   // v2.67 kaatuvan puun narina ja tömähdys kuuluvat puolet lyhyemmälle (käyttäjä)
function tomahdysIx(H){return H>=TOM_BIG?[2]:H<TOM_SMALL?[1]:[0,1];}
function treeHit(n,a,x,z,y){const H=(TREE_H[n.type]||5)*n.s,dx=x-n.x,dz=z-n.z,along=dx*Math.sin(a)+dz*Math.cos(a),lat=Math.abs(dx*Math.cos(a)-dz*Math.sin(a));
  return along>0&&along<H&&lat<1.4*Math.max(1,n.s)&&y-terrainH(x,z)<3;}   // kohde lähellä maata (ei esim. katolla)
/* v3.07 käyttäjä: KAATUVAN PUUN ISKU – pelaajalle osuus maksimiterveydestä: aarnipuu 90 %, täysikasvuinen (koko ≥ 1,4) 60 %, pienet 40–50 % koon mukaan (treeCrushK).
   Eläimille sama osuus × TREE_REF (vertailuterveys 67, ±25 %): karhu (120) menettää aarnipuusta noin puolet, susi (44) voi kuolla keskikokoisesta puusta. */
const TREE_REF=67;
function treeCrushK(n){return n.type==='aarnipuu'?.9:.4+.2*clamp((n.s-.6)/.8,0,1);}
function crushPlayer(n,a,src){const ck=treeCrushK(n);
  if(!(typeof netGuest==='function'&&netGuest()))for(const m of mobs)if(m!==src&&!m.dead&&!m.dun&&treeHit(n,a,m.pos.x,m.pos.z,m.pos.y)){   /* v4.58 vieraalla olennot ovat nukkeja: isäntä laskee niiden vahingon (ei tuplana) */damageMob(m,ck*TREE_REF*(.8+Math.random()*.5),null,Math.sin(a),Math.cos(a),3);}
  if(typeof nawTree==='function')nawTree(n,a,ck);   /* v4.62 poissa olevat: isäntä laskee (netcoop.js) */
  if(P.dead||P.inDun||godOn()||(typeof NAW!=='undefined'&&NAW.me))return;
  if(treeHit(n,a,P.pos.x,P.pos.z,P.pos.y)){const d=maxHp()*ck;P.hp-=d;P.hurtFlash=.8;shake(.6);sfx('hurt');floatText('-'+Math.round(d),P.pos.x,P.pos.y+2.2,P.pos.z,'#e0614f');if(P.hp<=0){P.deathCause='tree';playerDie();}else msg('Kaatuva puu osui! Väistä sivuun, kun puu kallistuu.','warn');}}   // v1.70: lyhyt vihje sivuilmoituksena, kuolema → kuolinruudun vihje   // v1.70: kuolinsyy → vihje kuolinruudussa
/* v4.17 käyttäjä: pomojen tömistyksen (slam, nova) vahinkosäde −20 % (BOSS_STOMP_K) ja selkeä alue: slamZone piirtää täsmälleen vahinkosäteen
   kokoisen täytetyn kiekon + reunarenkaan (rengas laajenee SZ_GROW s:ssa säteeseen ja jää paikalleen; häipyy SZ_LIFE s). Uusi alueisku → sama säde molempiin. */
const BOSS_STOMP_K=.8,SLAM_R=7*BOSS_STOMP_K,NOVA_R=11*BOSS_STOMP_K,SZ_GROW=.18,SZ_LIFE=.75;
/* v4.18 käyttäjä: jos pelaaja on ilmassa (hyppy) tömistyksen/maahaniskun hetkellä, vahinko −50 % (AIR_STOMP_K). Sama sääntö kaikilla alustoilla. */
const AIR_STOMP_K=.5;
function stompDmg(d){return P.onGround||P.swim||P.flying?d:d*AIR_STOMP_K;}let _szDisc=null,_szRing=null;
function slamZone(x,y,z,R,color=0x8ffff0){if(!_szDisc){_szDisc=new THREE.CircleGeometry(1,48);_szRing=new THREE.RingGeometry(.9,1,64);}
  const g=new THREE.Group(),md=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide}),mr=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.95,depthWrite:false,side:THREE.DoubleSide}),
    d=new THREE.Mesh(_szDisc,md),r=new THREE.Mesh(_szRing,mr);d.scale.setScalar(R);g.add(d,r);g.rotation.x=-Math.PI/2;g.position.set(x,y+.16,z);d.renderOrder=r.renderOrder=2;scene.add(g);if(typeof gfiSlam==='function')gfiSlam(x,y,z,R,color,d);   /* v4.75 Giga: halkeamat, reunarengas ennallaan */
  fx.push({obj:g,t:0,update:(f)=>{const t=f.t,gk=Math.min(1,t/SZ_GROW),k=Math.min(1,t/SZ_LIFE),e=1-(1-gk)*(1-gk);r.scale.setScalar(R*(.25+.75*e));
    md.opacity=.32*(1-k)*(1-k);mr.opacity=.95*(1-k);if(k>=1){md.dispose();mr.dispose();return true;}return false;}});}
function shockwave(x,y,z,r,color=0x8ffff0){const m=new THREE.Mesh(new THREE.RingGeometry(.8,1,32),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.8,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(x,y+.15,z);scene.add(m);if(typeof gfiShock==='function')gfiShock(x,y,z,r,color,m);fx.push({obj:m,t:0,update:(f)=>{const k=f.t/.5;m.scale.setScalar(.5+k*r);m.material.opacity=.8*(1-k);if(k>=1){m.geometry.dispose();m.material.dispose();}return k>=1;}});}   // v4.17 vapautus

/* ---------------- PROJECTILES ---------------- */
const projs=[];
function shootArrow(from,dir,speed,dmg,owner,grav,fire,wood){if(owner!=='player')dmg*=HURT_K;const m=new THREE.Group();m.add(bx(.04,.04,.8,mat(0xc9b48a),0,0,0,false),wood?bx(.05,.05,.1,mat(0x8a5a32),0,0,.42,false):bx(.07,.07,.12,mat(0x4d535c),0,0,.42,false));   /* v2.06: puunuolessa teroitettu puukärki */
  if(fire){const fl=new THREE.Mesh(new THREE.ConeGeometry(.06,.2,6),MAT.flame);fl.rotation.x=-Math.PI/2;fl.position.z=.36;m.add(fl);fl.userData.fa={x:0,y:0,z:.34,up:.08};m.userData.flameUp=[fl];FLAME_UP.add(m);   /* v2.43 liekki pystyyn */m.add(bx(.08,.08,.06,mat(0x3a2a1c),0,0,.34,false));}
  let glow=null;if(fire){glow=new THREE.Sprite(new THREE.SpriteMaterial({map:arrowGlowTex(),color:0xffa040,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));glow.position.z=.38;glow.renderOrder=6;m.add(glow);}m.position.copy(from);scene.add(m);const pr={m,v:dir.clone().multiplyScalar(speed),dmg,owner,t:0,g:grav||7,kind:'arrow',fire:!!fire};if(fire){pr.flame=m.children[m.children.length-3];pr.glow=glow;}projs.push(pr);
  if(fire&&SET.arrowLight){pr.light={x:from.x,y:from.y,z:from.z,c:0xff8a3a,i:1.5,on:()=>true,move:true};lightSources.push(pr.light);updateLights();}   // v1.23 asetus: tulinuolen valo
  if(owner!=='vis'&&typeof netArrowEv==='function')netArrowEv(from,dir,speed,owner,grav,fire,wood);}   /* v4.48 moninpeli: muut näkevät nuolen (owner 'vis' = vain kuva) */
function throwRock(from,target,dmg,owner){dmg*=HURT_K;const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.6,0),mat(0x5d5a54));m.castShadow=true;m.position.copy(from);scene.add(m);const d=_tmpV.subVectors(target,from);const T=1.1/.7;   // v0.89: kivi lentää 30 % hitaammin (ennen 1,1 s)
  const v=new V3(d.x/T,(d.y+.5*14*T*T)/T,d.z/T);projs.push({m,v,dmg,owner:owner||'boss',t:0,g:14,kind:'rock'});}   /* v4.50 owner 'vis' = vieraan kuva pomon kivestä */
/* v2.03: tulinuolen hehku (additiivinen sprite, ei sumua) näkyy kaukaa – valojen näkyvyysetäisyyden (SET.lightDist) sisällä, Ultralla koko kartan yli.
   Koko kasvaa etäisyyden mukaan (näkyy aina pienenä valopisteenä), himmenee valon mukana ja sammuu liekin kanssa. */
let _agTex=null;function arrowGlowTex(){if(_agTex)return _agTex;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.18,'rgba(255,220,150,.9)');gr.addColorStop(.45,'rgba(255,140,50,.35)');gr.addColorStop(1,'rgba(255,100,30,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return _agTex=new THREE.CanvasTexture(c);}
function arrowGlowTick(p){const g=p.glow;if(!g)return;const d=camera.position.distanceTo(p.m.position),k=p.glowK??1;g.visible=!!(p.flame&&p.flame.visible)&&k>.02&&d<(+SET.lightDist||60);
  if(g.visible){g.scale.setScalar(Math.max(.55,d*.016)*(.6+.4*k)*(.9+.1*Math.sin(playTime*17+p.t*5)));g.material.opacity=.9*k;}}
const arrowFade=[],ARROW_WIND=.143;   // v2.06: +10 % (ennen .13)   // v2.01 tuulen vaikutus nuoleen (ennen .08): 13 m/s → noin 0,8 m sivuun 30 m:ssä
/* v1.98 NUOLEN OSUMAT JA AJASTIMET (kaikki nuolet): liike pilkotaan enintään 12 cm:n askeliin ja kärjen (0,45 m keskeltä) osuma tarkennetaan puolittamalla
   → nuoli jää kiinni täsmälleen pintaan (rakennetut seinät, katot, suljetut ovet, luolaston ja rauniomuurit, puut, kivet, maa). Vesi (pinta y≈0) pysäyttää nuolen myös.
   Osumahetkestä lähtevät ajastimet: nuoli häviää 10 s (tulinuoli 8 s), tulinuolen liekki ja valo sammuvat 5 s:ssa (valo himmenee tasaisesti).
   Sataessa (wRain>.3, ei katon alla) tai veteen osuessa valo sammuu heti osuessa; lennossa valo säilyy (himmenee sateessa nopeammin). */
const _aD=new V3();
function arrowContact(x,y,z){const g=P.inDun?DUN.y:terrainH(x,z),wy=water.position.y;
  if(!P.inDun&&y<wy&&g<wy)return 2;if(y<g)return 3;return arrowBlocked(x,y,z)?1:0;}
function arrowStep(p,dt){const pos=p.m.position,v=p.v,sp=v.length()||1e-6,n=Math.max(1,Math.ceil(sp*dt/.12)),e=dt/n,TL=.45;_aD.copy(v).multiplyScalar(1/sp);
  for(let s=0;s<n;s++){const ox=pos.x,oy=pos.y,oz=pos.z;pos.addScaledVector(v,e);const nx=pos.x,ny=pos.y,nz=pos.z;
    const c=arrowContact(nx+_aD.x*TL,ny+_aD.y*TL,nz+_aD.z*TL);
    if(c){let a=0,b=1;for(let k=0;k<6;k++){const m=(a+b)/2;pos.set(ox+(nx-ox)*m,oy+(ny-oy)*m,oz+(nz-oz)*m);if(arrowContact(pos.x+_aD.x*TL,pos.y+_aD.y*TL,pos.z+_aD.z*TL))b=m;else a=m;}
      pos.set(ox+(nx-ox)*b,oy+(ny-oy)*b,oz+(nz-oz)*b);return c;}}
  return 0;}
function arrowRainHit(x,y,z){return !P.inDun&&wRain>.3&&!sheltered(x,y,z);}
function updateProjs(dt){updateHitMarks(dt);
  const dropLight=p=>{if(p.light){const j=lightSources.indexOf(p.light);if(j>=0)lightSources.splice(j,1);p.light=null;updateLights();}};
  // v1.33: tulinuolen valo hiipuu lennossa (sateessa 2× nopeammin). v1.98: osumasta valo himmenee tasaisesti 5 s:ssa (f.dur; mobiin osunut 2 s), sateessa/vedessä heti.
  const rainK=!P.inDun&&wRain>.3?2:1;
  for(let i=arrowFade.length-1;i>=0;i--){const f=arrowFade[i],D=f.dur||2,H=f.hold||0;f.t+=dt;const k=f.t<H?1:1-sstep(0,1,(f.t-H)/Math.max(.01,D-H));f.L.i=(f.I||1.5)*k;if(f.p&&f.p.flame&&f.p.flame.visible)f.p.flame.scale.setScalar(.3+.7*k);if(f.p)f.p.glowK=k;if(f.t>=D){const j=lightSources.indexOf(f.L);if(j>=0)lightSources.splice(j,1);arrowFade.splice(i,1);if(f.p&&f.p.flame)f.p.flame.visible=false;updateLights();}}
  const arrowOut=(p,x,y,z)=>{dropLight(p);if(p.flame)p.flame.visible=false;smokePuff(x,y,z,.45,.2);};
  for(let i=projs.length-1;i>=0;i--){const p=projs[i];p.t+=dt;arrowGlowTick(p);if(p.light){p.light.x=p.m.position.x;p.light.y=p.m.position.y;p.light.z=p.m.position.z;
      p.light.i=1.5*Math.max(.25,1-p.t*.12*rainK);}
    if(p.stuck){if(p.fire&&p.flame&&p.flame.visible){if(p.fT&&!p.light){const k=Math.max(.3,1-p.t/p.fT);p.flame.scale.setScalar(k);p.glowK=1-p.t/p.fT;}else if(!p.light&&p.t>3.2&&!arrowFade.some(f=>f.p===p))p.glowK=Math.max(0,1-(p.t-3.2)/1.8);if(p.t>(p.fT||5))p.flame.visible=false;}if(p.t>(p.fire?8:10)){dropLight(p);scene.remove(p.m);projs.splice(i,1);}continue;}   // v1.98: ajastin alkaa osumasta: 10 s (tulinuoli 8 s)
    p.v.y-=p.g*dt*.5;if(p.kind==='arrow'&&!P.inDun){const wa=WIND.spd*ARROW_WIND*dt*(p.windK??1);p.v.x+=WIND.x*wa;p.v.z+=WIND.z*wa;} // v0.84: tuuli kallistaa nuolen rataa (13 m/s ≈ 0,5 m / 30 m)
    let cont=0;if(p.kind==='arrow'){cont=arrowStep(p,dt);p.v.y-=p.g*dt*.5;p.m.lookAt(_tmpV.copy(p.m.position).add(p.v));}else{p.m.position.addScaledVector(p.v,dt);p.v.y-=p.g*dt*.5;p.m.rotation.x+=dt*5;}   /* v3.32: painovoima puoliksi ennen ja jälkeen siirron = tarkka rata kaikilla FPS:illä (KORJAUKSET 103) */
    const pos=p.m.position;let hit=false;
    if(p.owner==='player'){const hm=headShot(p,pos,dt);if(hm){const m=hm;m.fireHit=!!p.fire;damageMob(m,p.dmg*1.1,'pierce',p.v.x,p.v.z);hitMarker(pos.x,pos.y,pos.z,true);m.fireHit=false;if(p.fire)igniteMob(m);floatText('Pääosuma!',pos.x,pos.y+.4,pos.z,'#ff5a4a');hit=2;}
     if(!hit)for(const m of mobs){if(m.dead)continue;const r=m.def.r+.35,cy=m.pos.y+m.def.r*1.6*(m.type==='vartija'?2.4:1);if(dist2(pos.x,pos.z,m.pos.x,m.pos.z)<r*r&&pos.y>m.pos.y-.2&&pos.y<cy+1.2){m.fireHit=!!p.fire;damageMob(m,p.dmg,'pierce',p.v.x,p.v.z);hitMarker(pos.x,pos.y,pos.z);m.fireHit=false;if(p.fire)igniteMob(m);hit=true;break;}}
     if(!hit&&typeof netPvpArrow==='function'&&netPvpArrow(p,pos))hit=true;   /* v4.50 PvP: nuoli toiseen pelaajaan (netpvp.js) */
     if(hit&&typeof rumble==='function')rumble(hit===2?'head':'hit',hit===2?1:.8);   // v4.05; v4.12 pääosuma = oma kaksoisnykäys (hit 2)
     if(hit&&!plSnd('osumat','osuma_nuoli',{pos}))tgHit('nuoli',pos.x,pos.y,pos.z);}   // v2.22: nuoli osuu olentoon; v2.24 pelaajan osumakansiosta
    else if(p.owner==='vis'){if(p.kind!=='rock')for(const m of mobs){if(m.dead)continue;const r=m.def.r+.35;if(dist2(pos.x,pos.z,m.pos.x,m.pos.z)<r*r&&pos.y>m.pos.y-.2&&pos.y<m.pos.y+(m.barH||2)+.3){hit=true;break;}}if(!hit&&typeof netPvpVisHit==='function'&&netPvpVisHit(pos))hit=true;}   /* v4.48 toisen pelaajan nuoli: vain kuva, osuman päättää isäntä */
    else{if(typeof netProjHitG==='function'&&netProjHitG(p,pos))hit=true;   /* v4.48 isäntä: olennon nuoli osuu vieraaseen → hurt-viesti */
     else if(!P.dead&&dist2(pos.x,pos.z,P.pos.x,P.pos.z)<(p.kind==='rock'?2.2*2.2:.6)&&pos.y<P.pos.y+2.2&&pos.y>P.pos.y-.5){const h0=P.hp;hurtPlayer(p.dmg,pos.x-p.v.x,pos.z-p.v.z);hit=true;if(P.hp<h0||P.dead)tgHit(p.kind==='rock'?'murskaus':'nuoli',P.pos.x,P.pos.y+1.1,P.pos.z);}}   // v2.22
    const g=P.inDun?DUN.y:terrainH(pos.x,pos.z);
    if(!hit&&cont){p.stuck=true;p.t=0;const tx=pos.x+_aD.x*.45,ty=pos.y+_aD.y*.45,tz=pos.z+_aD.z*.45;
      if(p.light){if(cont===2)arrowOut(p,tx,ty,tz);else{const rain=cont!==2&&arrowRainHit(tx,ty,tz);p.light.x=pos.x;p.light.y=pos.y;p.light.z=pos.z;   /* v2.01: kohteessa kirkkaampi (2,8); sateessa palaa 1,6 s ja hiipuu pehmeästi */
          if(rain){p.light.i=2.2;arrowFade.push({L:p.light,t:0,dur:1.6,hold:0,I:2.2,p});p.fT=1.6;}else{p.light.i=2.8;arrowFade.push({L:p.light,t:0,dur:5,hold:3.2,I:2.8,p});}p.light.move=false;p.light=null;}}
      else if(p.fire&&p.flame&&cont===2){p.flame.visible=false;smokePuff(tx,ty,tz,.45,.2);}else if(p.fire&&p.flame&&arrowRainHit(tx,ty,tz))p.fT=1.6;
      if(cont===2)burst(tx,0,tz,0x9ad0e0,5,2);continue;}
    if(!hit&&p.kind!=='arrow'&&(pos.y<g||pointBlocked(pos.x,pos.y,pos.z,false,true))){if(p.kind==='rock'){shockwave(pos.x,g,pos.z,3);burst(pos.x,g+.3,pos.z,0x5d5a54,10,5);sfx('slam');if(p.owner!=='vis'&&!P.dead&&dist2(pos.x,pos.z,P.pos.x,P.pos.z)<9)hurtPlayer(p.dmg,pos.x,pos.z);if(typeof netRockSplash==='function')netRockSplash(p,pos);scene.remove(p.m);projs.splice(i,1);continue;}p.stuck=true;p.t=0;continue;}
    if(hit||p.t>8){if(p.kind==='rock'){shockwave(pos.x,pos.y-.5,pos.z,3);sfx('slam');}if(hit&&p.light){if(arrowRainHit(pos.x,pos.y,pos.z)){arrowFade.push({L:p.light,t:0,dur:1.2,I:p.light.i});p.light.move=false;p.light=null;}else{arrowFade.push({L:p.light,t:0});p.light.move=false;p.light=null;}}dropLight(p);scene.remove(p.m);projs.splice(i,1);}
  }
}

/* v1.77: pääosuma – nuolen kulkema jana (edellinen → nykyinen kohta, ettei nopea nuoli hyppää pään yli) vs. pään todellinen rajauslaatikko
   (f.head, animaatio mukana) pallona; säde = 45 % laatikon suurimmasta sivusta + 3 cm. +10 % vahinko, punainen merkki, "Pääosuma!". */
/* v4.67 käyttäjä ("mega ja gigagrafiikat ei vaikuta peliin, hitboxit samat"): pään osuma-alue otetaan talteen jo luonnissa (mobs.js spawnMob) alkuperäisistä malleista.
   Ennen se mitattiin lennossa näkyvästä mallista, jota Mega-mallit, Ultran silmäliekit ja veritahrat muuttivat (KORJAUKSET 257). Pään animaatio on yhä mukana (head.matrixWorld). */
const _hb=new THREE.Box3(),_hc=new THREE.Vector3(),_hs=new THREE.Vector3(),_hb1=new THREE.Box3(),_hM=new THREE.Matrix4();
function headParts(m){const h=m.f&&m.f.head,L=[];if(h){const I=h.matrixWorld.clone().invert();h.traverse(o=>{if(!o.geometry||o.isSprite)return;const g=typeof mgBase==='function'?mgBase(o.geometry):o.geometry;if(!g.boundingBox)g.computeBoundingBox();if(!g.boundingBox.isEmpty())L.push({b:g.boundingBox.clone(),r:I.clone().multiply(o.matrixWorld)});});}m.hdF=m.f;m.hdL=L;return L;}
function headBox(m){const h=m.f.head,L=m.hdL&&m.hdF===m.f?m.hdL:headParts(m);h.updateWorldMatrix(false,false);_hb.makeEmpty();for(const e of L)_hb.union(_hb1.copy(e.b).applyMatrix4(_hM.multiplyMatrices(h.matrixWorld,e.r)));return _hb;}
function headShot(p,pos,dt){let best=null,bd=1e9;const ax=pos.x-p.v.x*dt,ay=pos.y-p.v.y*dt,az=pos.z-p.v.z*dt,dx=pos.x-ax,dy=pos.y-ay,dz=pos.z-az,L2=dx*dx+dy*dy+dz*dz;
  for(const m of mobs){if(m.dead||!m.f||!m.f.head)continue;if(dist2(pos.x,pos.z,m.pos.x,m.pos.z)>(m.def.r+4)*(m.def.r+4))continue;
    headBox(m);if(_hb.isEmpty())continue;_hb.getCenter(_hc);_hb.getSize(_hs);const r=Math.max(_hs.x,_hs.y,_hs.z)*.45+.03;
    let t=L2>0?((_hc.x-ax)*dx+(_hc.y-ay)*dy+(_hc.z-az)*dz)/L2:0;t=Math.max(0,Math.min(1,t));const qx=ax+dx*t-_hc.x,qy=ay+dy*t-_hc.y,qz=az+dz*t-_hc.z,d=qx*qx+qy*qy+qz*qz;
    if(d<r*r&&d<bd){bd=d;best=m;}}
  return best;}
/* v1.57: jousen osumamerkki – valkoinen X osumakohdassa, näkyy kaikkien esineiden läpi (depthTest pois), 0,28 s, ei animaatiota */
let _hmTex=null,_hmTexR=null;const hitMarks=[];
function hitMarker(x,y,z,head){if(head&&typeof gfiCrit==='function')gfiCrit(x,y,z);const mk=col=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.lineCap='round';
    for(const [w,cc] of [[11,'rgba(0,0,0,.55)'],[6,col]]){g.strokeStyle=cc;g.lineWidth=w;g.beginPath();for(const [a,b,c2,d] of [[12,12,26,26],[52,12,38,26],[12,52,26,38],[52,52,38,38]]){g.moveTo(a,b);g.lineTo(c2,d);}g.stroke();}
    return new THREE.CanvasTexture(c);};
  if(!_hmTex)_hmTex=mk('#ffffff');if(!_hmTexR)_hmTexR=mk('#ff3a2a');   // v1.77: pääosuma punaisella
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:head?_hmTexR:_hmTex,depthTest:false,depthWrite:false,transparent:true,fog:false}));s.renderOrder=1000;s.position.set(x,y,z);
  const d=camera.position.distanceTo(s.position);s.scale.setScalar(.045*d);scene.add(s);hitMarks.push({s,t:.28});}
function updateHitMarks(dt){for(let i=hitMarks.length-1;i>=0;i--){const h=hitMarks[i];h.t-=dt;if(h.t<=0){scene.remove(h.s);h.s.material.dispose();hitMarks.splice(i,1);}}}
