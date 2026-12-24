/* Hiidenmaa – models.js
   Hahmomallit laatikoista: kaksijalkaiset, nelijalkaiset, aseet, kilvet */
'use strict';
/* v2.43 LIEKIT AINA YLÖSPÄIN: liikkuviin esineisiin kiinnitetyt liekit (käsisoihtu, selässä/maassa oleva soihtu, tulinuoli) pysyvät kiinni
   kärjessään, mutta niiden asento lasketaan joka ruutu maailman pystyyn (main.js flameUpTick ennen piirtoa). Rekisteri FLAME_UP: ryhmä, jonka
   userData.flameUp (tai .flame) on liekkilista. Liekin ankkuri f.userData.fa = {x,y,z (kärki ryhmän koordinaatistossa), up (m ylöspäin)}. */
const FLAME_UP=new Set(),_fuQ=new THREE.Quaternion(),_fuP=new THREE.Vector3(),_fuS=new THREE.Vector3(),_fuV=new THREE.Vector3();
function flameUp(g,list){g.updateWorldMatrix(true,false);g.matrixWorld.decompose(_fuP,_fuQ,_fuS);_fuQ.invert();
  for(const f of list){if(!f.visible)continue;let a=f.userData.fa;if(!a)a=f.userData.fa={x:f.position.x,y:0,z:f.position.z,up:f.position.y};
    _fuV.set(a.x,a.y,a.z);g.localToWorld(_fuV);_fuV.y+=a.up*_fuS.y;g.worldToLocal(_fuV);f.position.copy(_fuV);f.quaternion.copy(_fuQ);}}
function flameUpTick(){if(FLAME_UP.size>400)for(const g of FLAME_UP)if(!g.parent)FLAME_UP.delete(g);
  for(const g of FLAME_UP){let v=!!g.parent;for(let o=g;o&&v;o=o.parent)if(!o.visible)v=false;if(!v)continue;flameUp(g,g.userData.flameUp||g.userData.flame);}}

/* ---------------- FIGURES ---------------- */
function makeBiped(o){
  const s=o.s||1,g=new THREE.Group(),th=o.thin?.6:1;
  const mB=mat(o.body),mS=mat(o.skin),mL=mat(o.legs||o.body);
  const hip=.8*s*(o.legLen||1);
  const mk=(x)=>{const p=new THREE.Group();p.position.set(x,hip,0);p.add(bx(.26*s*th,hip,.28*s*th,mL,0,-hip/2,0));g.add(p);return p;};
  const legL=mk(-.17*s),legR=mk(.17*s);
  const torso=bx(.64*s*(o.wide||1),.76*s,.38*s,mB,0,hip+.38*s,0);g.add(torso);
  const head=new THREE.Group();head.position.set(0,hip+.76*s,0);const hb=bx(.46*s*(o.headS||1),.46*s*(o.headS||1),.46*s*(o.headS||1),mS,0,.23*s*(o.headS||1),0);head.add(hb);g.add(head);
  const arm=(x)=>{const p=new THREE.Group();p.position.set(x,hip+.7*s,0);p.add(bx(.22*s*th,.72*s,.24*s*th,o.armMat?mat(o.armMat):mB,0,-.33*s,0));g.add(p);return p;};
  const armL=arm(.44*s*(o.wide||1)),armR=arm(-.44*s*(o.wide||1)); // hahmo katsoo +z:aan, joten +x on vasen
  const hand=new THREE.Group();hand.position.set(0,-.66*s,.02);armR.add(hand);
  const handL=new THREE.Group();handL.position.set(0,-.62*s,.02);armL.add(handL);
  if(o.eyes){const em=new THREE.MeshBasicMaterial({color:o.eyes});const hs=(o.headS||1)*s;head.add(bx(.09*hs,.07*hs,.02,em,-.11*hs,.27*hs,.235*hs,false));head.add(bx(.09*hs,.07*hs,.02,em,.11*hs,.27*hs,.235*hs,false));}
  g.traverse(m=>{if(m.isMesh)m.castShadow=true;});
  return{g,legL,legR,armL,armR,head,torso,hand,handL,s,biped:true};
}
function makeQuad(o){
  const s=o.s||1,g=new THREE.Group(),L=o.len||1,lh=o.legH||.7;
  const mB=mat(o.body),mL=mat(o.legs||o.body),mH=mat(o.headC||o.body);
  const body=bx(.62*s,.6*s,1.3*s*L,mB,0,(lh+.3)*s,0);g.add(body);
  const head=new THREE.Group();head.position.set(0,(lh+.5)*s,.62*s*L);head.add(bx(.42*s,.42*s,.55*s,mH,0,.08*s,.25*s));g.add(head);
  const legs=[];for(const [x,z] of [[-.2,.48],[.2,.48],[-.2,-.48],[.2,-.48]]){const p=new THREE.Group();p.position.set(x*s,lh*s,z*s*L);p.add(bx(.17*s,lh*s,.17*s,mL,0,-lh*s/2,0));g.add(p);legs.push(p);}
  if(o.antlers){const am=mat(0xd8c7a0);head.add(bx(.06*s,.5*s,.06*s,am,-.14*s,.45*s,.15*s));head.add(bx(.06*s,.5*s,.06*s,am,.14*s,.45*s,.15*s));head.add(bx(.3*s,.06*s,.06*s,am,-.24*s,.6*s,.15*s));head.add(bx(.3*s,.06*s,.06*s,am,.24*s,.6*s,.15*s));}
  if(o.tusks){const tm=mat(0xeeeadd);head.add(bx(.06*s,.16*s,.06*s,tm,-.16*s,0,.5*s));head.add(bx(.06*s,.16*s,.06*s,tm,.16*s,0,.5*s));}
  if(o.ears){head.add(bx(.1*s,.18*s,.06*s,mH,-.13*s,.34*s,.12*s));head.add(bx(.1*s,.18*s,.06*s,mH,.13*s,.34*s,.12*s));}
  if(o.eyes){const em=new THREE.MeshBasicMaterial({color:o.eyes});head.add(bx(.07*s,.05*s,.02,em,-.12*s,.16*s,.53*s,false));head.add(bx(.07*s,.05*s,.02,em,.12*s,.16*s,.53*s,false));}
  const tail=bx(.1*s,.1*s,.35*s,mB,0,(lh+.4)*s,-.75*s*L);tail.rotation.x=.6;g.add(tail);
  return{g,legs,head,body,s,quad:true};
}
// Pelaajahahmo: laiha, litteäpintainen low-poly. Nivelet: olka–kyynärpää (elbowL/R) ja lonkka–polvi (kneeL/R) taipuvat; koko keho on `rig`-ryhmässä,
// jota voi laskea (polvet koukussa) ja kallistaa. Rajapinta kuten makeBiped:ssä (legL, legR, armL, armR, head, torso, hand, handL). cloth = panssarin mukaan värjättävät osat.
const softMats={};
function smat(c,o){const k=c+JSON.stringify(o||{});return softMats[k]||(softMats[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.9,metalness:0,flatShading:false},o||{})));}
function rnd(g,x,y,z,r,m,sx=1,sy=1,sz=1,seg=10){const me=new THREE.Mesh(new THREE.SphereGeometry(r,seg,Math.max(6,seg-2)),m);me.position.set(x,y,z);me.scale.set(sx,sy,sz);me.castShadow=true;g.add(me);return me;}
function tube(g,rt,rb,h,m,x,y,z,sx=1,sz=1,seg=12){const me=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),m);me.position.set(x,y,z);me.scale.set(sx,1,sz);me.castShadow=true;g.add(me);return me;}
// Yksityiskohtainen kaksijalkainen (v0.71, pelaajahahmon tyyli): pyöristetyt raajat (tube/rnd), nivelpallot, kyynärpää- ja polvinivel
// (elbowL/R, kneeL/R), kämmenet ja jalkaterät, kaula ja pallopää. Rajapinta kuten makeBiped (g, legL/R, armL/R, head, torso, hand, handL, biped),
// joten tekoälyn animaatiot toimivat sellaisenaan. torso ja head ovat skaalaamattomia ryhmiä (lisäosat eivät litisty).
// o: s koko, body/skin/legs/boot värit, eyes (hehkuva), wide, thin (luiseva), headS, flat (särmikäs kivi), skel (luuranko), noHead.
function makeHumanoid(o){
  const s=o.s||1,g=new THREE.Group(),th=o.thin?.62:1,wd=o.wide||1,F=c=>smat(c,{flatShading:!!o.flat||!!o.skel,roughness:o.rough||.9});
  const mB=F(o.body),mS=F(o.skin),mL=F(o.legs||o.body),mBo=F(o.boot||o.legs||o.body),mJ=o.joint?F(o.joint):mS,hip=.8*s,seg=o.flat?6:8;
  // jalat: reisi, polvi, sääri, jalkaterä
  const mkLeg=x=>{const p=new THREE.Group();p.position.set(x,hip,0);tube(p,.1*s*th,.085*s*th,.4*s,mL,0,-.2*s,0,1,1,seg);rnd(p,0,-.4*s,0,.08*s*th,mJ,1,1,1,seg);
    const k=new THREE.Group();k.position.set(0,-.4*s,0);p.add(k);tube(k,.08*s*th,.065*s*th,.36*s,o.skel?mL:mBo,0,-.18*s,0,1,1,seg);
    rnd(k,0,-.37*s,.06*s,.08*s*th,mBo,1,.65,1.9,seg);g.add(p);return[p,k];};
  const [legL,kneeL]=mkLeg(-.13*s*wd),[legR,kneeR]=mkLeg(.13*s*wd);
  // vartalo: lantio, rinta, hartiat
  const torso=new THREE.Group();torso.position.set(0,hip+.38*s,0);g.add(torso);
  if(!o.skel){tube(torso,.22*s*wd,.2*s*wd,.76*s,mB,0,0,0,1.15,.66,seg);rnd(torso,0,.3*s,0,.24*s*wd,mB,1.2,.55,.7,seg);tube(torso,.235*s*wd,.235*s*wd,.08*s,F(o.belt||0x3a2a1c),0,-.3*s,0,1.15,.7,seg);}
  else{// luuranko: selkäranka, kylkiluut, lantio, solisluut
    for(let i=0;i<7;i++)rnd(torso,0,-.32*s+i*.11*s,-.06*s,.045*s,mB,1,.8,1,6);
    for(let i=0;i<5;i++){const y=.25*s-i*.11*s,r=(.2-i*.012)*s*wd,rib=new THREE.Mesh(new THREE.TorusGeometry(r,.022*s,4,10,Math.PI*1.25),mB);rib.rotation.set(Math.PI/2,0,Math.PI*1.12);rib.position.set(0,y,-.02*s);rib.scale.set(1,.75,1);torso.add(rib);}
    rnd(torso,0,-.38*s,0,.17*s*wd,mB,1.3,.45,.7,6);tube(torso,.02*s,.02*s,.5*s*wd,mB,0,.36*s,.02*s).rotation.z=Math.PI/2;}
  // käsivarret: olka, olkavarsi, kyynärpää, kyynärvarsi, kämmen + peukalo
  const mkArm=x=>{const p=new THREE.Group();p.position.set(x,hip+.68*s,0);rnd(p,0,0,0,.1*s*(o.skel?.7:1),o.shoulder?F(o.shoulder):mJ,1,1,1,seg);
    tube(p,.07*s*th,.062*s*th,.33*s,o.armMat?F(o.armMat):(o.skel?mB:mS),0,-.18*s,0,1,1,seg);
    const e=new THREE.Group();e.position.set(0,-.35*s,0);p.add(e);rnd(e,0,0,0,.06*s*th,mJ,1,1,1,seg);tube(e,.058*s*th,.048*s*th,.3*s,o.armMat?F(o.armMat):(o.skel?mB:mS),0,-.17*s,0,1,1,seg);g.add(p);return[p,e];};
  const [armL,elbowL]=mkArm(.36*s*wd),[armR,elbowR]=mkArm(-.36*s*wd);
  const mkHand=(e,sx)=>{const h=new THREE.Group();h.position.set(0,-.33*s,.02*s);rnd(h,0,0,0,.07*s,o.handMat?F(o.handMat):mS,1,1.15,.8,seg);rnd(h,sx*.05*s,.01*s,.04*s,.03*s,o.handMat?F(o.handMat):mS,1,1.4,1,6);e.add(h);return h;};
  const hand=mkHand(elbowR,-1),handL=mkHand(elbowL,1);
  // kaula ja pää
  const head=new THREE.Group();head.position.set(0,hip+.76*s,0);g.add(head);const hs=(o.headS||1)*s,eyes=[];
  if(!o.noHead){tube(head,.06*s,.07*s,.14*s,o.skel?mB:mS,0,.02*s,0,1,1,seg);rnd(head,0,.28*hs,0,.2*hs,mS,.92,1.08,1,o.flat?6:12);
    if(o.eyes){const em=new THREE.MeshBasicMaterial({color:o.eyes});for(const x of [-.075,.075])eyes.push(rnd(head,x*hs,.3*hs,.17*hs,.032*hs,em,1,.8,.6,6));}}   // v1.90: silmät talteen (pomon silmien leimahdus)
  g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.userData.hb=1;}});   /* hb = perusrunko (megamobs.js korvaa sen Gigan uusissa olennoissa) */
  return{o,g,legL,legR,kneeL,kneeR,armL,armR,elbowL,elbowR,head,torso,hand,handL,s,eyes,biped:true,human:true};
}
// Yksityiskohtaiset eläimet (v0.72, pelaajahahmon tyyli): pyöreä runko (rinta, keskivartalo, lantio, vaaleampi vatsa), kaula, pää
// kuono-osineen, silmät, korvat, nivelletyt jalat (reisi, polvi, sääri, kavio/tassu) ja häntä. Rajapinta kuten makeQuad
// (g, legs[4], head, body, s, quad) – tekoälyn animaatio toimii; jalan polvi on legs[i].userData.knee (animMob koukistaa).
// kind: 'deer' (peura), 'boar' (villikarju), 'wolf' (susi); ice: routasusi (jääpiikit). Mitat kuten makeQuad (legH, len).
const NK_HP=1.2;   // v2.24: pään asento maailmassa kaulan ollessa alhaalla (rad alaspäin; kuono kohti maata)
function makeAnimal(o){
  const s=o.s||1,L=o.len||1,lh=o.legH||.7,g=new THREE.Group(),k=o.kind,F=c=>smat(c,{flatShading:true});
  const mB=F(o.body),mD=F(o.dark||o.legs||o.body),mL=F(o.legs||o.body),mBel=F(o.belly||o.body),mH=F(o.headC||o.body),mHoof=F(o.hoof||0x2a2420);
  const by=(lh+.3)*s,bz=.62*s*L;
  // runko: rinta, keskivartalo, lantio, vatsa
  const body=new THREE.Group();g.add(body);
  const chestR=(k==='boar'?.36:k==='bear'?.4:.3)*s,hipR=(k==='boar'?.3:k==='deer'?.27:k==='bear'?.36:.26)*s;
  rnd(body,0,by+(k==='boar'?.06*s:.02*s),.34*s*L,chestR,mB,1,1.05,1.15,10);
  rnd(body,0,by,0,(k==='bear'?.36:.27)*s,mB,1,.95,1.9*L,10);
  rnd(body,0,by+.02*s,-.36*s*L,hipR,o.rump?F(o.rump):mB,1,1,1.1,10);
  rnd(body,0,by-.12*s,.02*s*L,.22*s,mBel,1.05,.6,2*L,8);
  // kaula ja pää (pää-ryhmä samassa kohdassa kuin makeQuad:ssa, jotta animaation pään kallistus toimii)
  const head=new THREE.Group();head.position.set(0,(lh+.5)*s,bz);g.add(head);
  const neckUp=k==='deer'?(o.rein?.24:.32):k==='boar'?.02:k==='hare'?.04:k==='bear'?-.05:.12;
  head.position.y+=neckUp*s;
  // v0.81: kaula lasketaan rinnasta (A) pään tyveen (B) → pää ei leiju irti (ennen kiinteä 0,42 m putki jäi peuralla 0,2 m vajaaksi).
  const nkY=by+.1*s,nkZ=bz-.16*s,nkO=[head];   // v2.24: kaulan nivel (rinnan kohdalla); kaula, pää ja kaulaparta kääntyvät sen ympäri (laskeutuvat syömään ja juomaan)
  {const ay=nkY,az=nkZ,byH=head.position.y+.02*s,bzH=head.position.z,dy=byH-ay,dz=bzH-az,len=Math.hypot(dy,dz)+.12*s,nr=k==='boar'?1.4:1;
   const nt=tube(g,.12*s*nr*(k==='bear'?1.7:1),.17*s*nr*(k==='bear'?1.6:1),len,mB,0,(ay+byH)/2,(az+bzH)/2,1,1,8);nt.rotation.x=Math.atan2(dz,dy);nkO.push(nt);}
  rnd(head,0,.08*s,.06*s,(k==='bear'?.22:.17)*s,mH,1,1,1.15,10);                        // kallo
  const sn=k==='wolf'?(o.fox?[.06,.05,.26]:o.lynx?[.08,.08,.12]:o.ahma?[.08,.075,.17]:[.09,.08,.28]):k==='boar'?[.11,.1,.3]:k==='hare'?[.075,.07,.1]:k==='bear'?[.1,.12,.2]:o.elk?[.1,.11,.36]:[.08,.08,.24];
  tube(head,sn[0]*s,sn[1]*s*1.5,sn[2]*s,mH,0,.01*s,.22*s+sn[2]*s/2,1,1,8).rotation.x=Math.PI/2; // kuono
  const tip=.22*s+sn[2]*s,nm=new THREE.MeshBasicMaterial({color:0x151110});
  if(k==='boar'){const disc=tube(head,.085*s,.085*s,.04*s,F(0x8a6a5a),0,.01*s,tip+.02*s,1,1,10);disc.rotation.x=Math.PI/2;for(const x of [-.03,.03])rnd(disc,x*s,.022*s,0,.015*s,nm,1,1,1,5);
    const tk=F(0xeeeadd);if(!o.sow)for(const sd of [-1,1]){const t=new THREE.Mesh(new THREE.ConeGeometry(.022*s,.14*s,6),tk);t.position.set(sd*.08*s,.02*s,tip-.08*s);t.rotation.set(-.5,0,-sd*.5);head.add(t);}}
  else rnd(head,0,.03*s,tip,.035*s,nm,1.2,.9,.9,6);                    // nenä
  prt(head,.1*s,.012*s,.02*s,nm,0,-.04*s,tip-.04*s);                    // suu
  const em=new THREE.MeshBasicMaterial({color:o.eyes||0x120c08});for(const sd of [-1,1])rnd(head,sd*.11*s,.13*s,.17*s,.026*s,em,1,1,.7,6);
  // korvat
  if(k==='bear')for(const sd of [-1,1]){rnd(head,sd*.15*s,.28*s,-.02*s,.07*s,mH,1,1,.55,7);rnd(head,sd*.15*s,.28*s,.01*s,.04*s,mD,1,1,.4,6);}   // pyöreät korvat
  else if(k==='hare')for(const sd of [-1,1]){const e=new THREE.Group();e.position.set(sd*.06*s,.2*s,-.03*s);e.rotation.set(-.35,0,-sd*.16);head.add(e);   // jäniksen pitkät litteät korvat
    rnd(e,0,.24*s,0,.075*s,mH,.75,3.3,.38,7);rnd(e,0,.24*s,.016*s,.055*s,F(0xd8b8a8),.6,2.9,.2,6);rnd(e,0,.46*s,0,.045*s,F(o.earTip||0x1c1814),.85,1.3,.42,6);}
  else for(const sd of [-1,1]){const er=k==='deer'?(o.elk?[.07,.22]:[.06,.2]):k==='wolf'?(o.fox?[.07,.22]:o.lynx?[.06,.2]:o.ahma?[.05,.07]:[.055,.17]):[.05,.11];const e=new THREE.Mesh(new THREE.ConeGeometry(er[0]*s,er[1]*s,5),mH);
    e.position.set(sd*.1*s,.26*s,0);e.rotation.set(-.2,0,-sd*(k==='deer'?.9:.25));e.scale.set(1,1,.45);e.castShadow=true;head.add(e);
    if(o.earTip){const t=new THREE.Mesh(new THREE.ConeGeometry(er[0]*s*.55,er[1]*s*.3,5),F(o.earTip));t.position.y=er[1]*s*.36;e.add(t);}
    if(o.lynx){const t=new THREE.Mesh(new THREE.ConeGeometry(.012*s,.12*s,4),F(0x151210));t.position.y=er[1]*s*.62;e.add(t);}}   // ilveksen tupsut
  if(o.lynx)for(const sd of [-1,1])rnd(head,sd*.12*s,-.02*s,.04*s,.09*s,F(o.ruff||0xe6dccb),.7,1.1,.8,7);   // poskiparta
  if(o.elk){rnd(head,0,-.02*s,.5*s,.075*s,mH,1.1,.9,1,7);const bl=tube(g,.03*s,.05*s,.26*s,mD,0,by-.02*s,bz+.05*s,1,1,6);bl.rotation.x=.2;nkO.push(bl);   // roikkuva kuono + kaulaparta
    rnd(g,0,by+.24*s,.32*s*L,.2*s,mD,.9,.8,1.3,8);}   // lapojen kyttyrä
  // v0.86 hirven lapiosarvet: leveä litteä lapa sivulle ja piikit reunalla
  if(k==='deer'&&o.elk&&o.antlers){const am=F(0xc8b48a);for(const sd of [-1,1]){const b=new THREE.Group();b.position.set(sd*.1*s,.2*s,-.02*s);b.rotation.set(-.15,0,-sd*1.15);head.add(b);
    tube(b,.025*s,.03*s,.16*s,am,0,.08*s,0,1,1,6);const pl=rnd(b,0,.21*s,-.02*s,.17*s,am,1,.16,1.15,8);pl.rotation.x=.15;
    for(let i=0;i<5;i++){const t=tube(b,.011*s,.016*s,.12*s,am,(-.12+i*.06)*s,.27*s,.15*s-Math.abs(i-2)*.04*s,1,1,5);t.rotation.x=.35;}}}
  // v0.85 poron sarvet: pitkät taaksepäin kaartuvat päärungot, lapiomainen kulmahaara eteen ja piikit ylös
  if(k==='deer'&&o.rein){const am=F(0xcdbd98);for(const sd of [-1,1]){const b=new THREE.Group();b.position.set(sd*.07*s,.24*s,-.02*s);b.rotation.set(-.7,0,-sd*.3);head.add(b);
    // päärunko kaartuu ensin taakse ja ylös, sitten kärki eteen; piikit osoittavat eteen-ylös
    let y=0,zz=0;for(let i=0;i<5;i++){const l=.17*s,a=-.45+.38*i,t=tube(b,.015*s,.021*s,l*1.08,am,0,y+Math.cos(a)*l/2,zz+Math.sin(a)*l/2,1,1,6);t.rotation.x=a;y+=Math.cos(a)*l;zz+=Math.sin(a)*l;
      if(i>=2){const tn=tube(b,.009*s,.013*s,.12*s,am,sd*.02*s,y-.03*s,zz+.04*s,1,1,5);tn.rotation.set(1.1,0,-sd*.25);}}
    const br=new THREE.Mesh(new THREE.BoxGeometry(.025*s,.08*s,.12*s),am);br.position.set(-sd*.02*s,.06*s,.08*s);br.rotation.x=-.6;br.castShadow=true;b.add(br);}
    rnd(g,0,by+.02*s,bz-.06*s,.2*s,F(o.mane||0xeee8dc),1.1,1,.9,8);}  // vaalea kaulaharja
  if(k==='deer'&&o.antlers&&!o.elk){const am=F(0xd8c7a0);for(const sd of [-1,1]){const b=new THREE.Group();b.position.set(sd*.07*s,.25*s,.02*s);b.rotation.z=-sd*.35;head.add(b);
    tube(b,.018*s,.026*s,.42*s,am,0,.21*s,0,1,1,6).rotation.x=-.25;
    for(const [y,a,l] of [[.12,.9,.16],[.26,.7,.18],[.38,.5,.14]]){const t=tube(b,.012*s,.016*s,l*s,am,sd*.04*s,y*s+l*s*.3,-.04*s+y*.1*s,1,1,5);t.rotation.set(-.5,0,-sd*a);}}}
  // harja ja turkki
  if(k==='boar')for(let i=0;i<9;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.04*s,(.12+(i%3)*.04)*s,4),mD);c.position.set(0,by+.27*s-Math.abs(i-3)*.012*s,(.45-i*.11)*s*L);c.rotation.x=-.4;c.castShadow=true;g.add(c);}
  if(k==='wolf'){for(const [x,y,z,r] of [[0,.1,.42,.2],[-.15,.02,.38,.15],[.15,.02,.38,.15],[0,-.05,.5,.16]])rnd(g,x*s,by+y*s,z*s*L,r*s,o.ruff?F(o.ruff):mB,1,1,.9,8);}
  if(o.ice){const ic=smat(0xdff6ff,{flatShading:true,emissive:0x2a6080,emissiveIntensity:.5});for(let i=0;i<6;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.04*s,(.16+(i%2)*.08)*s,4),ic);c.position.set((i%2?.05:-.05)*s,by+.28*s,(.38-i*.14)*s*L);c.rotation.set(-.3,0,(i%2?-.25:.25));c.castShadow=true;g.add(c);}}
  if(k==='deer'&&!o.rein&&!o.elk){rnd(g,0,by+.08*s,-.6*s*L,.12*s,F(0xf1ebe0),1,1.1,.6,8);for(let i=0;i<7;i++)rnd(g,((i%2)?.17:-.17)*s,by+.12*s-(i%3)*.04*s,(.25-i*.08)*s*L,.022*s,F(0xe6dccb),1,1,1,5);}
  // jalat: lapa/reisi, polvi, sääri, kavio/tassu (polvi koukistuu animaatiossa)
  // v0.81: nivel on rungon sisällä (by − 0,1) ja yläpäässä lihaksikas lapa/reisi, joka sulautuu kylkeen → jalka ei irtoa rungosta
  // (ennen nivel oli rungon alapuolella y = lh, jolloin peuralla jäi näkyvä rako). Polven korkeus maasta on ennallaan (lh/2).
  const legs=[],pivY=by-.1*s,up=pivY-lh*.5*s;for(const [x,z,fr] of [[-.17,.44,1],[.17,.44,1],[-.17,-.44,0],[.17,-.44,0]]){
    const p=new THREE.Group();p.position.set(x*s,pivY,z*s*L);g.add(p);const th=(k==='deer'?.06:k==='boar'?.09:k==='hare'?.06:k==='bear'?.13:.07)*(o.rein?1.25:o.fox?.8:1);
    rnd(p,0,-.05*s,0,(th+.075)*s,fr?mB:(o.rump?F(o.rump):mB),.8,1.75,1.3,8);   // lapa (edessä) / reisi (takana)
    tube(p,(th+.045)*s,th*s,up+.04*s,fr?mL:mB,0,-up/2,0,1,1,7);
    const kn=new THREE.Group();kn.position.set(0,-up,0);p.add(kn);rnd(kn,0,0,0,th*.9*s,mL,1,1,1,6);
    tube(kn,th*.8*s,th*.65*s,lh*.48*s,mL,0,-lh*.24*s,0,1,1,6);
    if(k==='wolf'||k==='hare'||k==='bear')rnd(kn,0,-lh*.49*s,.03*s,th*1.15*s,mD,1,.6,k==='hare'&&!fr?2.6:1.4,6);else tube(kn,th*.75*s,th*.9*s,.06*s,mHoof,0,-lh*.48*s,.01*s,1,1,6);
    p.userData.knee=kn;p.userData.front=fr;legs.push(p);}
  // häntä
  const tl=new THREE.Group();tl.position.set(0,by+.12*s,-.62*s*L);g.add(tl);
  if(k==='wolf'&&o.lynx){rnd(tl,0,-.02*s,-.06*s,.06*s,mB,1,1,1.5,6);rnd(tl,0,-.03*s,-.14*s,.045*s,F(0x151210),1,1,1,6);tl.rotation.x=.3;}   // töpöhäntä
  else if(k==='wolf'&&o.ahma){rnd(tl,0,-.04*s,-.12*s,.1*s,mD,1,1,1.8,7);tl.rotation.x=.6;}
  else if(k==='wolf'&&o.fox){for(let i=0;i<4;i++)rnd(tl,0,-i*.05*s,-.12*s-i*.13*s,(.1+(i===1?.03:i===2?.025:0))*s,i===3?F(o.tailTip||0xf4efe6):mB,1,1,1.7,7);tl.rotation.x=.75;}  // tuuhea ketunhäntä
  else if(k==='wolf'){for(let i=0;i<3;i++)rnd(tl,0,-i*.09*s,-.1*s-i*.1*s,(.09-i*.012)*s,i===2?F(o.tailTip||0x2a2a2c):mB,1,1,1.6,7);tl.rotation.x=.5;}
  else if(k==='hare'){rnd(tl,0,-.02*s,-.02*s,.09*s,F(0xf7f4ee),1,1,.9,7);}
  else if(k==='bear'){rnd(tl,0,-.04*s,0,.07*s,mB,1,1,1,6);rnd(g,0,by+.3*s,.3*s*L,.26*s,mB,1,.8,1.4,9);}   // töpöhäntä + lapojen kyttyrä
  else if(k==='boar'){tube(tl,.015*s,.02*s,.25*s,mD,0,-.12*s,-.03*s,1,1,5).rotation.x=.3;rnd(tl,0,-.25*s,-.07*s,.035*s,mD,1,1.4,1,5);}
  else{rnd(tl,0,0,-.04*s,.06*s,o.elk||o.rein?mD:F(0xf4efe6),1,1.3,.7,6);}
  if(o.chest)rnd(g,0,by+.04*s,bz+.02*s,.12*s,F(o.chest),.9,1.25,.7,8);
  // v0.88 pelottavat: hehkuvat silmät (additiivinen hehku), selkäpiikit/sammal, kalmasuden kylkiluut
  if(o.glow){const gm=new THREE.MeshBasicMaterial({color:o.glow,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
    for(const sd of [-1,1]){const hx=new THREE.Mesh(new THREE.SphereGeometry(.06*s,8,6),gm);hx.position.set(sd*.11*s,.13*s,.18*s);head.add(hx);}}
  if(o.spikes){const sp=F(o.spikes),ms=F(0x3e5a2a);for(let i=0;i<8;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.05*s,(.18+(i%3)*.08)*s,5),sp);c.position.set((i%2?.06:-.06)*s,by+.38*s-Math.abs(i-3)*.02*s,(.45-i*.13)*s*L);c.rotation.set(-.35,0,i%2?-.3:.3);c.castShadow=true;g.add(c);}
    for(const [x,z,r] of [[-.25,.1,.14],[.22,-.2,.12],[0,-.4,.13],[.2,.35,.1]])rnd(g,x*s,by+.22*s,z*s*L,r*s,ms,1.2,.5,1.2,6);}
  if(o.ribs){const rm=F(o.ribs);for(const sd of [-1,1])for(let i=0;i<5;i++){const r=rnd(g,sd*.255*s,by+.02*s,(.28-i*.1)*s*L,.03*s,rm,.4,3.2,.5,5);r.rotation.x=.15;}}
  if(o.spots){const sm=F(o.spots);const r=mulberry32(77);for(let i=0;i<16;i++){const a=r()*Math.PI-Math.PI/2,sd=r()<.5?-1:1,z=(r()-.5)*1.1*s*L;rnd(g,sd*.26*s*Math.cos(a*.6),by+.12*s*Math.sin(a),z,.028*s,sm,.4,1,1,5);}}   // ilveksen täplät
  if(o.stripes){const sm=F(o.stripes);for(const sd of [-1,0,1])rnd(g,sd*.12*s,by+.2*s-Math.abs(sd)*.06*s,0,.05*s,sm,.4,.4,5.5*L,6);}   // porsaan raidat
  if(o.band){const bm=F(o.band);for(const sd of [-1,1])rnd(g,sd*.245*s,by-.02*s,-.05*s*L,.075*s,bm,.35,.55,4*L,6);}   // ahman vaalea kylkijuova   // vaalea rinta (kettu)
  g.traverse(m=>{if(m.isMesh)m.castShadow=true;});
  // v2.24 kaulan nivel: siirretään kaula ja pää ryhmään nk (lepoasento ennallaan). Laskeutuessa kaula kääntyy eteen-alas (kulma a, enintään
  // 2,45 rad – kaula osoittaa levossa lähes ylös – ja korkeintaan ~16° pystysuoran eteen) ja pää kääntyy vastaan niin, että sen asento maailmassa on NK_HP (kuono kohti maata).
  // Kaula venyy enintään nkE (pitkäjalkaiset: peura, hirvi), jotta kuono ylettyy maahan – nkE on pienin venymä, jolla kärki ylettyy maahan.
  // nkTab: kuonon kärjen korkeus ja etäisyys (g:n koordinaatit) kaulan kulmille 0…2,45 rad täydellä venymällä – headDown (ai.js) valitsee kulman.
  const nk=new THREE.Group();nk.position.set(0,nkY,nkZ);g.add(nk);for(const q of nkO){g.remove(q);q.position.y-=nkY;q.position.z-=nkZ;nk.add(q);}
  const hy=head.position.y,hz=head.position.z,hl=Math.hypot(hy,hz),uy=hy/hl,uz=hz/hl,ty=-.03*s,tz=tip,ch=Math.cos(NK_HP),sh=Math.sin(NK_HP),wy=ty*ch-tz*sh,wz=ty*sh+tz*ch;
  const tipAt=(a,e)=>{const py=hy+uy*e,pz=hz+uz*e,c=Math.cos(a),si=Math.sin(a);return[nkY+py*c-pz*si+wy,nkZ+py*si+pz*c+wz];};
  const aMax=Math.min(2.45,2.85-Math.atan2(uz,uy));   // kaula enintään ~16° pystysuoran eteen (ei käänny etujalkojen alle)
  let nkE=hl*1.2;for(let e=0;e<=hl*1.2;e+=.02*s){let lo=9;for(let a=0;a<=aMax;a+=.05)lo=Math.min(lo,tipAt(a,e)[0]);if(lo<=.01){nkE=e;break;}}
  const nkTab=[];for(let a=0;a<=aMax+.001;a+=.05){const q=tipAt(a,nkE);nkTab.push([a,q[0],q[1]]);}
  const nt=nkO[1],nkRig={nt,hy,hz,uy,uz,E:nkE,ty0:nt.position.y,tz0:nt.position.z,len:nt.geometry.parameters.height};
  return{o,g,legs,head,body,tail:tl,s,quad:true,animal:true,hop:k==='hare',nk,nkTab,nkRig};
}
// v0.85 Metso (maassa kävelevä kanalintu): tumma runko, vihreähohtoinen rinta, punainen kulmanaru, vaalea nokka, viuhkapyrstö,
// siivet (ryhmät räpyttelyä varten) ja kaksi nivelletöntä jalkaa. Rajapinta: g, legs[2], head, body, wings[2], tail, bird:true.
function makeBird(o){const s=o.s||1,g=new THREE.Group(),F=c=>smat(c,{flatShading:true});
  const mB=F(o.body||0x2e3036),mC=F(o.chestC||0x1f4a3c),mW=F(o.wing||0x4a3e30),mL=F(0x6a5d4c),hy=.42*s;
  const body=new THREE.Group();g.add(body);
  rnd(body,0,hy,0,.22*s,mB,1,.85,1.45,10);rnd(body,0,hy-.02*s,.16*s,.16*s,mC,1,1.05,.9,8);rnd(body,0,hy-.09*s,-.05*s,.15*s,F(0x22252a),1.05,.6,1.2,8);
  const head=new THREE.Group();head.position.set(0,hy+.27*s,.3*s);g.add(head);
  tube(g,.06*s,.09*s,.26*s,mB,0,hy+.15*s,.24*s,1,1,7).rotation.x=.45;
  rnd(head,0,0,0,.085*s,mB,1,1,1.1,8);const bk=new THREE.Mesh(new THREE.ConeGeometry(.032*s,.1*s,5),F(0xe8dfc4));bk.rotation.x=Math.PI/2;bk.position.set(0,-.015*s,.11*s);head.add(bk);
  const em=new THREE.MeshBasicMaterial({color:0x0c0a08}),rd=F(0xd23a2a);for(const sd of [-1,1]){rnd(head,sd*.06*s,.02*s,.03*s,.016*s,em,1,1,1,5);rnd(head,sd*.055*s,.045*s,.02*s,.028*s,rd,.6,.45,1.2,6);}
  rnd(head,0,-.06*s,.04*s,.04*s,F(0x15161a),1,1.3,1,6);  // parta
  const wings=[];for(const sd of [-1,1]){const w=new THREE.Group();w.position.set(sd*.17*s,hy+.06*s,.04*s);g.add(w);const wm=rnd(w,sd*.04*s,-.03*s,-.06*s,.15*s,mW,.35,.7,1.6,7);wm.rotation.z=sd*.15;wings.push(w);}
  const tail=new THREE.Group();tail.position.set(0,hy+.04*s,-.28*s);g.add(tail);for(let i=0;i<7;i++){const a=(i-3)*.22,f=prt(tail,.07*s,.015*s,.3*s,i%2?mB:F(0x24262c),Math.sin(a)*.12*s,.0,-.14*s);f.rotation.y=a;}
  tail.rotation.x=.35;
  const legs=[];for(const sd of [-1,1]){const p=new THREE.Group();p.position.set(sd*.08*s,hy-.12*s,0);g.add(p);tube(p,.018*s,.014*s,.24*s,mL,0,-.12*s,0,1,1,5);
    for(const a of [-.5,0,.5]){const t=prt(p,.012*s,.012*s,.09*s,mL,Math.sin(a)*.03*s,-.24*s,.035*s);t.rotation.y=a;}legs.push(p);}
  g.traverse(m=>{if(m.isMesh)m.castShadow=true;});
  return{g,legs,head,body,wings,tail,s,bird:true};}
function makePlayer(sk){   /* v4.65 nivelet samat kaikille; osat ja värit ulkoasun mukaan (skins.js skinBuild, 0 = Erämies) */
  const g=new THREE.Group(),rig=new THREE.Group(),hip=.8,J=(par,x,y,z)=>{const o=new THREE.Group();o.position.set(x,y,z);par.add(o);return o;};g.add(rig);
  const legL=J(rig,-.12,hip,0),kneeL=J(legL,0,-.4,0),legR=J(rig,.12,hip,0),kneeR=J(legR,0,-.4,0);
  const armL=J(rig,.35,hip+.68,0),elbowL=J(armL,0,-.35,0),armR=J(rig,-.35,hip+.68,0),elbowR=J(armR,0,-.35,0);   // hahmo katsoo +z:aan, joten +x on vasen
  const hand=J(elbowR,0,-.33,.02),handL=J(elbowL,0,-.33,.02),head=J(rig,0,hip+.76,0);head.scale.setScalar(.93);
  return skinBuild({g,rig,legL,legR,kneeL,kneeR,armL,armR,elbowL,elbowR,head,torso:null,hand,handL,s:1,biped:true,cloth:[],hairTop:[],armorParts:[]},sk);
}
// v0.90 (kohta 7) painavat haarniskamallit kypärineen. Osat kiinnitetään hahmon nivelryhmiin (rig = vartalo, arm = olkavarsi, elbow =
// kyynärvarsi, leg = reisi, knee = sääri, head), joten ne liikkuvat animaation mukana. Vanhat osat poistetaan aina ensin.
// id: nahkavaatteet, karhuhaarniska, kuparipanssari, rautapanssari, hiidenpanssari (muu/ei mitään = pelkät vaatteet).
/* v3.88 koristeltu panssari: 1 turkisreunus (kaulus + hihansuut), 2 riimukoristeet (olkahihna, riimulaatat, amuletti), 3 kultakoristeet (viitta, kultaolkalevyt, otsarengas).
   Tasot kertyvät (orn 3 = kaikki). Lisätään minkä tahansa panssarin päälle. */
/* online 2.0: viitta 0 ei, 1 karhuntalja, 2 kultakoristeiden viitta (karhuntaljan päälle ei toista viittaa) */
const capeOf=(id,orn)=>id==='karhuhaarniska'?1:id&&+orn>=3?2:0;
function buildArmor(f,id,orn){f.rig.userData.cape=capeOf(id,orn);   /* viitta selässä: olkahihna kulkee viitan alla (state.js backStrap) */
  buildArmorBase(f,id);if(f.skX)for(const m of f.skX)m.visible=!id;if(f.skA)for(const m of f.skA)m.visible=!!id;if(f.skW)for(const m of f.skW)m.visible=!/panssari$/.test(id||'');if(f.torso)f.torso.visible=!(id==='nahkavaatteet'||id==='karhuhaarniska'||id==='rautapanssari');   /* v4.67 kokonaan haarniskan kuoren alla: ei piirretä */if(f.skB)for(const m of f.skB)m.visible=id!=='hiidenpanssari';if(f.skM)for(const m of f.skM)m.visible=!!id;if(f.skN)for(const m of f.skN)m.visible=id==='hiidenpanssari';if(f.skU)for(const m of f.skU)m.visible=id==='nahkavaatteet'||id==='karhuhaarniska';if(typeof skinHair==='function')skinHair(f);   /* v4.65 ulkoasun hihnat ja helmat pois haarniskan alta, hiukset yhtenä kappaleena */if(id&&orn)armorOrn(f,orn,id);if(id&&typeof zfightFix==='function'&&f.g){const A=new Set();for(const p of f.armorParts)p.traverse(o=>{if(o.isMesh)A.add(o);});if(A.size)zfightFix(f.g,null,{allow:A});}}   // v3.98 haarniskan päällekkäiset pinnat erilleen (vain haarniskan osat)
function armorOrn(f,orn,id){const RW=skRowsOf(f.rig.userData.fem),AS=(ARMOR_BACK[id]||{st:.02}).st,hip=.8,band=(m,L,w,l,th,sd,op)=>{const me=new THREE.Mesh(skBand(RW,L,w,l,th,sd,op,f.rig.userData.cape?(x,y,q)=>q<0&&y<.77:null),m);me.position.y=hip;return add(f.rig,me);},P=f.armorParts,M=(c,o)=>smat(c,Object.assign({flatShading:true},o||{}));
  const add=(par,me)=>{par.add(me);me.castShadow=true;P.push(me);return me;};
  const S=(par,r,m,x,y,z,sx=1,sy=1,sz=1,seg=8)=>{const me=new THREE.Mesh(new THREE.SphereGeometry(r,seg,Math.max(5,seg-2)),m);me.position.set(x,y,z);me.scale.set(sx,sy,sz);return add(par,me);};
  const B=(par,w,h,d,m,x,y,z,rx=0,ry=0,rz=0)=>{const me=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);me.position.set(x,y,z);me.rotation.set(rx,ry,rz);return add(par,me);};
  const T=(par,rt,rb,h,m,x,y,z,sx=1,sz=1)=>{const me=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,12),m);me.position.set(x,y,z);me.scale.set(sx,1,sz);return add(par,me);};
  {const fur=M(0xcbb996,{roughness:1}),fur2=M(0xb09c78,{roughness:1});for(let i=0;i<14;i++){const a=i/14*TAU;S(f.rig,.062,i%2?fur:fur2,Math.sin(a)*.235,hip+.765,Math.cos(a)*.135,1,.8,1).geometry.userData.goA=['tupsu','t',.062];}
    for(const e of [f.elbowL,f.elbowR])T(e,.082,.078,.07,fur,0,-.27,0).geometry.userData.goA=['karvar','t',.082,.078,.07];}
  if(orn>=2){const br=M(0xb0743a,{metalness:.6,roughness:.4}),dk=M(0x5a3a1e,{roughness:.8}),gl=M(0xe8c27a,{metalness:.7,roughness:.3});
    band(br,[.235,.1,-.225,.74],.066,AS,.01);for(let i=0;i<4;i++){const y=.2+i*.15,x=lerp(.235,-.225,(y-.1)/.64),z=skFrontZ(RW,x,y)+AS+.014,ry=Math.atan2(skFrontZ(RW,x-.03,y)-skFrontZ(RW,x+.03,y),.06),rx=-Math.atan2(skFrontZ(RW,x,y-.03)-skFrontZ(RW,x,y+.03),.06);for(const [w,hh,d,mm,rz,dz] of [[.056,.056,.012,dk,.62,0],[.008,.045,.013,gl,.62+(i%2?.5:-.5),.003]]){const me=B(f.rig,w,hh,d,mm,x,hip+y,z+dz);me.rotation.set(rx,ry,rz);}}   /* riimuhihna lenkkinä kehon ympäri, laatat hihnan pinnalla */
    for(let i=0;i<6;i++){const a=(i-2.5)*.42;B(f.rig,.06,.06,.02,br,Math.sin(a)*.31,hip+.12,Math.cos(a)*.2,0,a,0);}
    const am=new THREE.Mesh(new THREE.TorusGeometry(.045,.01,5,12),gl);{const z=skFrontZ(RW,0,.56)+AS+.016;am.position.set(0,hip+.56,z);add(f.rig,am);S(f.rig,.032,br,0,hip+.56,z,1,1,.4);}}
  if(orn>=3){const pd=P.some(m=>m.userData.pad);const red=M(0x8a2020,{roughness:.9}),gd=M(0xf0c850,{metalness:.35,roughness:.35,emissive:0x3a2a08});
    if(f.rig.userData.cape===2){const VT=(m,...a)=>{m.geometry.userData.goA=['viitta',...a];};VT(B(f.rig,.56,.95,.025,red,0,hip+.3,-.215,.1,0,0),'kangas');VT(B(f.rig,.59,.05,.034,gd,0,hip-.15,-.262,.1,0,0),'helma',0,0);for(const sd of [-1,1])VT(B(f.rig,.04,.9,.02,gd,sd*.275,hip+.3,-.236,.1,0,0),'reuna',sd);}   /* viitta kultareunuksin */
    for(const sd of [-1,1]){S(f.rig,.05,gd,sd*.17,hip+.7,skFrontZ(RW,.17,.7)+AS+.012,1,1,.5);band(gd,[sd*.06,.1,sd*.075,.75],.05,AS-.012,.008,1);}   /* soljet + kultaliuskat rinnassa */
    for(const [arm,sd] of [[f.armL,1],[f.armR,-1]]){const d=S(armorPad(f,sd),.1,gd,sd*.02,pd?.092:.052,0,1,.3,1,10);d.rotation.z=-sd*.25;}
    T(f.head,.262,.262,.04,gd,0,.38,0,1,1.08);S(f.head,.034,M(0xc0182a,{roughness:.3,emissive:0x300008}),0,.38,.285,1,1,.6);}
}
/* v4.67 olkasuojan paikka: ryhmä KEHOSSA olkanivelen kohdalla. Seuraa kättä vain hieman (PAD_X/PAD_Z), jottei paksu levy heilu. Kulma lasketaan matriisin päivityksessä, joten se toimii kaikissa asennoissa ja kaikilla pelaajilla. */
const PAD_X=.12,PAD_Z=.25;
function armorPad(f,sd){const arm=sd>0?f.armL:f.armR,g=new THREE.Group();g.position.copy(arm.position);g.userData.pad=1;g.updateMatrixWorld=function(force){const r=arm.rotation;this.rotation.set(clamp(r.x*PAD_X,-.25,.15),0,sd*clamp(sd*r.z*PAD_Z,-.05,.3));THREE.Object3D.prototype.updateMatrixWorld.call(this,force);};f.rig.add(g);f.armorParts.push(g);return g;}
function buildArmorBase(f,id){for(const m of f.armorParts)if(m.parent)m.parent.remove(m);f.armorParts.length=0;for(const h of f.hairTop)h.visible=true;if(!id)return;
  const F=(c,o)=>smat(c,Object.assign({flatShading:true},o||{})),M=(c,mt=.45,ro=.45)=>smat(c,{flatShading:true,metalness:mt,roughness:ro}),hip=.8,P=f.armorParts;
  const add=(par,me)=>{par.add(me);me.traverse(o=>{if(o.isMesh)o.castShadow=true;});P.push(me);return me;};
  const T=(par,rt,rb,h,m,x,y,z,sx=1,sz=1,seg=10)=>{const me=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),m);me.position.set(x,y,z);me.scale.set(sx,1,sz);return add(par,me);};
  const S=(par,r,m,x,y,z,sx=1,sy=1,sz=1,seg=10)=>{const me=new THREE.Mesh(new THREE.SphereGeometry(r,seg,Math.max(6,seg-2)),m);me.position.set(x,y,z);me.scale.set(sx,sy,sz);return add(par,me);};
  const B=(par,w,h,d,m,x,y,z,rx=0,ry=0,rz=0)=>{const me=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);me.position.set(x,y,z);me.rotation.set(rx,ry,rz);if(par===f.rig&&z>.09&&y>hip+.15)skFollow(me,skRowsOf(f.rig.userData.fem));   /* nyöritys, harja ja hehkuraita rinnan muotoon */return add(par,me);};
  /* v4.76 Gigan tarkka malli jokaiselle osalle (gigaarmor.js GAR_T): vain merkintä, tavallinen malli ennallaan */const tg=(me,k,...a)=>{me.geometry.userData.goA=[k,SY,...a];return me;},SY={nahkavaatteet:'lt',karhuhaarniska:'be',kuparipanssari:'cu',rautapanssari:'fe',hiidenpanssari:'hi'}[id]||'fe',fe_=f.rig.userData.fem?1:0;
  const helmHair=()=>{for(const h of f.hairTop)h.visible=false;};
  // v1.12: hupun alla hiukset jäävät näkyviin (otsalla ja sivuilla hupun aukosta); piiloon vain ne, jotka puhkaisisivat hupun
  const hoodHair=(r,y,sy)=>{for(const h of f.hairTop){const p=h.position,rr=(h.geometry.parameters.radius||.07)*Math.max(h.scale.x,h.scale.y,h.scale.z);
    h.visible=Math.hypot(p.x,(p.y-y)/sy,(p.z+.02)/1.06)+rr<r*.99&&!(h.material.flatShading&&rr>.05);}};   /* v4.67 neulepipo kokonaan pois hupun alta */
  // kupoli (yläosa otsalle asti) ja edestä avoin huppu/kaulus: kasvot jäävät näkyviin
  const cap=(r,m,y,th=.47)=>{const me=new THREE.Mesh(new THREE.SphereGeometry(r,14,8,0,TAU,0,Math.PI*th),m);me.position.set(0,y,-.01);me.scale.set(1,1.05,1.08);return add(f.head,me);};
  const openShell=(r,m,y,open=.3,sy=1.05)=>{const mm=m.clone();mm.side=THREE.DoubleSide;const me=new THREE.Mesh(new THREE.SphereGeometry(r,14,10,Math.PI/2+open*Math.PI,TAU*(1-open)),mm);me.position.set(0,y,-.02);me.scale.set(1,sy,1.06);me.geometry.userData.goA=['huppu',SY==='be'?'karhu':'nahka',r,open];return add(f.head,me);};
  const openRing=(rt,rb,h,m,y,open=.3)=>{const mm=m.clone();mm.side=THREE.DoubleSide;const me=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,14,1,true,open*Math.PI,TAU*(1-open)),mm);me.position.set(0,y,-.01);me.scale.set(1,1,1.06);return add(f.head,me);};
  /* v4.67 käyttäjä: olkalevyt eivät saa heilua käden mukana → kehossa kiinni (armorPad), kallistuvat vain hieman. Rintapanssarit kehon muodosta (skins.js skShell). */
  const G=(par,geo,m,x=0,y=0,z=0)=>{const me=new THREE.Mesh(geo,m);me.position.set(x,y,z);return add(par,me);},RW=skRowsOf(f.rig.userData.fem),shell=(m,off,y0,y1,max=9,fl=0,fr=0,k='tasa',n=0,g0=y0,g1=y1)=>{const me=G(f.rig,skShell(off,y0,y1,max,fl,fr,RW),m,0,hip);me.geometry.userData.goA=k==='tyhja'?['tyhja']:['shell',k,off,g0,g1,max,fl,fr,fe_,n];return me;};   /* online 2.0 naisella oma rinnan muoto */
  const wool=(par,m,r,t,x,y,z,n,sx=1,sz=1)=>{const me=G(par,skWoolGeo(r,t,n),m,x,y,z);me.rotation.x=Math.PI/2;me.scale.set(sx,sz,1);return me;},WL=F(SK_WOOL,{roughness:1});
  const pauldron=(m,m2,big,spike)=>{for(const sd of [1,-1]){const g=armorPad(f,sd);for(let i=0;i<3;i++){const k=big*(1-i*.07);const pl=new THREE.Mesh(new THREE.SphereGeometry(.112*k,10,5,0,TAU,0,Math.PI*.5),i%2?m2:m);pl.position.set(sd*(.004+i*.022),.012-i*.05,0);tg(pl,'olka',.112*k);pl.scale.set(.86,.82,1.12);pl.rotation.z=-sd*(.22+i*.16);add(g,pl);}
      if(spike){const c=tg(new THREE.Mesh(new THREE.ConeGeometry(.032,.13,5),spike),'piikki',.032,.13);c.position.set(sd*.05,.13*big,0);c.rotation.z=-sd*.45;add(g,c);}}};
  const greave=(m,m2,knee)=>{for(const k of [f.kneeL,f.kneeR]){tg(T(k,.088,.08,.3,m,0,-.2,.0,1,1,9),'putki',.088,.08,.3,'saari');if(knee)tg(S(k,.07,m2,0,-.02,.06,1,1,.8,8),'polvi',.07);}for(const l of [f.legL,f.legR])tg(T(l,.104,.094,.26,m2,0,-.16,0,1,1,9),'putki',.104,.094,.26,'reisi');};
  const bracer=(m,glove)=>{for(const e of [f.elbowL,f.elbowR]){tg(T(e,.068,.06,.22,m,0,-.18,0,1,1,9),'putki',.068,.06,.22,'ranne');}if(glove)for(const h of [f.hand,f.handL])tg(S(h,.075,glove,0,0,0,1,1.1,1,8),'koura',.075,h===f.hand?-1:1);};
  const tassets=(m,m2,n,len)=>{for(let i=0;i<n;i++){const a=i/n*TAU;tg(B(f.rig,.12,len,.03,i%2?m2:m,Math.sin(a)*.27,hip-len/2+.05,Math.cos(a)*.17,0,a,0),'helma',.12,len).rotation.x=Math.cos(a)*.18;}};
  if(id==='nahkavaatteet'||id==='karhuhaarniska'){const bear=id==='karhuhaarniska',lt=F(bear?0x5a3c26:0x7a5232),dk=F(0x4a3020),fur=bear?F(0x4a3424):WL,st=F(0x2e2016);
    shell(lt,.012,.02,.752,9,.012,0,'nahka');for(let i=0;i<4;i++)tg(B(f.rig,.018,.4,.016,st,-.075+i*.05,hip+.38,.153),'nyori',i);   // nahkatakki samassa muodossa kuin keho + nyöritys
    wool(f.rig,fur,.145,.056,0,hip+.785,-.005,9,1.18,.88);tg(T(f.rig,.238,.238,.07,dk,0,hip+.12,0,1.18,.68,10),'vyo',.238,.07);   // turkiskaulus, vyö
    bracer(lt,dk);for(const e of [f.elbowL,f.elbowR])wool(e,fur,.062,.022,0,-.085,0,6);for(const k of [f.kneeL,f.kneeR])T(k,.082,.08,.155,dk,0,-.3125,0,1,1,8);tassets(lt,dk,6,.22);
    openShell(.255,lt,.3,.36,1.08);B(f.head,.34,.2,.07,lt,0,.16,-.19,.3,0,0).geometry.userData.goA=['niska',bear?'karhu':'nahka',.34,.2,.07];hoodHair(.255,.3,1.08);   // huppu (edestä avoin) + niskaosa
    {const rim=G(f.head,skWoolGeo(.23,.04,11),fur,0,.305,.095);rim.scale.set(1,1.06,1);}   // villareunus hupun aukkoon
    if(bear){shell(WL,.03,.5,.6,9,0,0,'turkis',1);shell(fur,.036,.56,.763,9,0,0,'turkis',2);   // talja hartioilla, reunassa vaaleampi karva
      const mk=(m,rt,rb,h,y,z)=>{const q=m.clone();q.side=THREE.DoubleSide;const c=G(f.rig,new THREE.CylinderGeometry(rt,rb,h,8,1,true,Math.PI-1.3,2.6),q,0,y,z);c.scale.set(1.12,1,.62);c.geometry.userData.goA=['talja','k',rt,rb,h,Math.PI-1.3,2.6];return c;};mk(fur,.25,.31,.72,hip+.27,-.055);mk(WL,.31,.325,.07,hip-.115,-.058);   // talja selässä
      const kv=(m,r)=>{m.geometry.userData.goA=['karvap','k',r];return m;},bh=kv(S(f.head,.2,fur,0,.42,.02,1.1,.8,1.15,10),.2);kv(S(f.head,.09,fur,0,.37,.21,1,.8,1.2,8),.09);S(f.head,.04,F(0x1a120c),0,.38,.3,1,.8,1,6);   // karhun pää hupuksi
      for(const sd of [-1,1])kv(S(f.head,.06,fur,sd*.15,.55,-.02,1,1,.6,7),.06);const tm=F(0xeeeadd);for(const sd of [-1,1]){const t=new THREE.Mesh(new THREE.ConeGeometry(.015,.06,5),tm);t.position.set(sd*.05,.3,.27);t.rotation.x=Math.PI;add(f.head,t);}}
    return;}
  if(id==='kuparipanssari'){const cu=M(0xc07a40,.55,.4),cd=M(0x8a5228,.5,.5),lt=F(0x5e4026),gold=M(0xe0a050,.7,.3);
    shell(lt,.0115,.5,.752);for(let i=0;i<6;i++)shell(i%2?cd:cu,.014,.09+i*.092,.2+i*.092,.27,.014,0,'suomu',i);   // nahkapohja hartioilla, suomurivit
    tg(T(f.rig,.25,.25,.084,lt,0,hip+.12,0,1.2,.7,12),'vyo',.25,.084);tg(B(f.rig,.1,.07,.03,gold,0,hip+.12,.184),'solki',.1,.07);   // vyö + solki
    tg(T(f.rig,.125,.235,.09,cu,0,hip+.742,0,1.2,.6,12),'kaulus',.125,.235,.09);wool(f.rig,WL,.125,.04,0,hip+.8,0,8,1.15,.95);pauldron(cu,cd,1.1);tassets(cu,cd,8,.26);greave(cu,cd,true);bracer(cu,lt);for(const e of [f.elbowL,f.elbowR])wool(e,WL,.06,.02,0,-.085,0,6);   // villavuori kauluksessa ja hihoissa
    const hm=tg(T(f.head,.03,.235,.3,cu,0,.47,0,1,1.05,10),'kartio',.235,.3);tg(T(f.head,.24,.24,.06,cd,0,.33,0,1,1.05,12),'panta',.24,.06);tg(B(f.head,.04,.18,.04,cd,0,.27,.22),'nena',.04,.18);for(const h of f.hairTop){const rr=(h.geometry.parameters.radius||.07)*Math.max(h.scale.x,h.scale.y);h.visible=h.position.y+rr*.85<.36&&h.position.z<.03;}   /* v4.65 niskatukka jää näkyviin kypärän reunan alla */   // kartiokypärä, nenäsuoja
    for(const sd of [-1,1])tg(B(f.head,.08,.16,.03,cu,sd*.2,.22,.04,0,0,sd*.15),'poski',.08,.16);return;}   // poskisuojat
  if(id==='rautapanssari'){const fe=M(0x9aa6b3,.7,.32),fd=M(0x5e6670,.6,.45),mail=M(0x6c747c,.5,.6),lt=F(0x4a3422);
    shell(mail,.01,.02,.752,9,.012,0,'mail');shell(fe,.018,.2,.7,.262,0,.018,'levy');tg(B(f.rig,.022,.4,.02,fd,0,hip+.43,.166),'tyhja');   // rengaspaita, rintalevy ja sen harja
    tg(T(f.rig,.115,.16,.09,fe,0,hip+.785,0,1.12,.85,10),'kaulus',.115,.16,.09);tg(T(f.rig,.25,.25,.084,lt,0,hip+.12,0,1.2,.7,12),'vyo',.25,.084);   // kaulasuoja, vyö
    pauldron(fe,fd,1.2);tassets(fe,fd,8,.3);greave(fe,fd,true);bracer(fe,fd);wool(f.rig,WL,.12,.032,0,hip+.835,0,8,1.12,.9);   // villainen pehmuste kaulasuojassa
    tg(cap(.245,fe,.3,.42),'kupoli',.245,.42*Math.PI);tg(T(f.head,.25,.25,.05,fd,0,.37,0,1,1.08,12),'panta',.25,.05);helmHair();   // kypärä (kupoli otsaan asti)
    for(const sd of [-1,1]){const r=new THREE.Mesh(new THREE.TorusGeometry(.05,.012,5,10),fd);r.position.set(sd*.07,.31,.21);add(f.head,r);}tg(B(f.head,.035,.12,.03,fd,0,.29,.23),'nena',.035,.12);   /* v1.14 nenäpalkki ylemmäs (.26 → .29) */   // silmäsuojat
    tg(openRing(.252,.262,.25,mail,.215,.34),'verho',.252,.262,.25,.34);   /* online 2.0 käyttäjä: niskasuoja suoremmin alas ja hieman pidempi */return;}   // niskasuoja (rengasverho, edestä avoin); v1.14 nostettu 4 cm (y .2 → .24) käyttäjän toiveesta
  if(id==='hiidenpanssari'){const st=M(0x2a3036,.3,.6),sd2=M(0x3a434b,.35,.55),gl=new THREE.MeshBasicMaterial({color:0x5fe6d9});
    shell(sd2,.0115,.5,.752,9,0,0,'tasa',0,.695);for(let i=0;i<4;i++)shell(i%2?sd2:st,.022,.12+i*.148,.262+i*.148,.27,0,0,'kivi',i);for(let i=1;i<4;i++)shell(gl,.016,.105+i*.148,.135+i*.148,.27,0,0,i===1?'hohto':'tyhja');   // kivilevyt, saumoissa hehku
    tg(T(f.rig,.25,.25,.084,sd2,0,hip+.12,0,1.2,.7,8),'vyo',.25,.084);tg(B(f.rig,.012,.42,.02,gl,0,hip+.4,.155),'riimu','rinta');tg(T(f.rig,.13,.2,.1,st,0,hip+.775,0,1.15,.75,8),'kaulus',.13,.2,.1);
    pauldron(st,sd2,1.25,sd2);tassets(st,sd2,8,.3);greave(st,sd2,true);bracer(st,sd2);for(const k of [f.kneeL,f.kneeR])tg(B(k,.012,.22,.02,gl,0,-.2,.088),'riimu','saari',.22);
    tg(S(f.head,.245,st,0,.33,0,1,1.05,1.08,8),'hiisikypara');tg(B(f.head,.3,.03,.02,gl,0,.31,.235),'silmat');helmHair();   // kivikypärä + hehkuva visiiri
    for(let i=0;i<5;i++){const c=tg(new THREE.Mesh(new THREE.ConeGeometry(.03,.14+(i%2)*.06,5),sd2),'sarvi',.03,.14+(i%2)*.06,i-2);const a=(i-2)*.4;c.position.set(Math.sin(a)*.2,.55,Math.cos(a)*.08);c.rotation.z=-a*.4;add(f.head,c);}return;}
}
// Aseen osat pyöristetyillä varsilla ja muotoilluilla terillä. poly = sivuprofiili (z,y) pistetaulukko, paksuus x-suunnassa.
function poly(pts,thick,m){const sh=new THREE.Shape();sh.moveTo(pts[0][0],pts[0][1]);for(const q of pts.slice(1))sh.lineTo(q[0],q[1]);sh.closePath();
  const geo=new THREE.ExtrudeGeometry(sh,{depth:thick,bevelEnabled:false});geo.translate(0,0,-thick/2);geo.rotateY(-Math.PI/2);const me=new THREE.Mesh(geo,m);me.castShadow=true;return me;}
function shaft(g,len,m,r=.032,z0=-.1){const me=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.1,len,8),m);me.rotation.x=Math.PI/2;me.position.z=z0+len/2;me.castShadow=true;g.add(me);return me;}
function makeHeld(id,kgX){   /* v4.56 kgX = toisen pelaajan kalan paino (netplayers.js) */
  if(typeof FISH_DEF!=='undefined'&&FISH_DEF[id]&&typeof tkFishMesh==='function'){const w=typeof equipped==='function'?equipped('weapon'):null,kg=kgX>0?kgX:w&&w.id===id&&flTop(w)?flTop(w).kg:.4,L=Math.min(.95,.16+Math.cbrt(Math.max(.02,kg))*.24);
    const g=new THREE.Group(),f=tkFishMesh(id,L);f.rotation.set(Math.PI/2,0,Math.PI/2);f.position.set(0,-.02,L*.18);g.add(f);g.userData.fish=1;g.userData.mgC='esineet';g.userData.mgM='kala';return g;}   // v3.27 raaka kala kädessä painonsa kokoisena (tackle.js tkFishMesh)
  const T=(m,...a)=>{m.geometry.userData.goA=a;return m;};   /* v4.76 Gigan tarkka malli (gigacloth.js) */
  const g=new THREE.Group(),W=smat(0x7b4f2b),metalOf=(c,o)=>mat(c,Object.assign({metalness:.2,roughness:.55},o||{}));
  g.userData.mgC='esineet';   /* Mega-tekstuurien paikka (mega.js MG_WHERE) */
  if(typeof HELD!=='undefined'&&HELD[id]){heldTool(g,id);if(id==='keihas')g.position.z=-.3;}   /* v4.69 työkalut ja aseet: held.js */else switch(id){
    case 'nuija':{// v0.92 mailamainen nuija: kapea kahva nupilla ja käärityllä otteella, paksunee tasaisesti pyöreään päähän, kaksi rautavannetta
      const wd=smat(0x7b5434,{flatShading:true}),dk=smat(0x5a3a22),band=mat(0x4d535c,{metalness:.5,roughness:.5});
      const bat=new THREE.Mesh(new THREE.CylinderGeometry(.095,.034,.8,10),wd);   /* v1.06: paksu pää kärkeen (+z), ohut kahvaan; ennen toisin päin */bat.rotation.x=Math.PI/2;bat.position.z=.34;bat.castShadow=true;g.add(bat);T(bat,'nuija','p',.095,.034,.8);
      const tip=new THREE.Mesh(new THREE.SphereGeometry(.095,10,7),wd);tip.scale.z=.6;tip.position.z=.74;tip.castShadow=true;g.add(tip);T(tip,'tyhja');
      const knob=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.04,10),dk);knob.rotation.x=Math.PI/2;knob.position.z=-.07;g.add(knob);
      const grip=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.245,8),dk);grip.rotation.x=Math.PI/2;grip.position.z=.0575;   /* v2.95 ei samassa tasossa mailan pään kanssa */g.add(grip);T(grip,'ote','n',.04,.245);
      for(const z of [.5,.64]){const b=new THREE.Mesh(new THREE.CylinderGeometry(.088+(z-.5)*.06,.088+(z-.5)*.06,.03,10),band);b.rotation.x=Math.PI/2;b.position.z=z;g.add(b);T(b,'vanne','m',+(.088+(z-.5)*.06).toFixed(4),.03);}break;}
    case 'onki':case 'kuparivapa':case 'hiidenvapa':{   // v3.08 käyttäjä: 3-osainen taipuva vapa (tyvi → keski → kärki, nivelet userData.bend), koukku kärjen päässä
      const simple=id==='onki',c=id==='kuparivapa'?0xd98a4e:0x5fe6d9,wood=smat(simple?0x9a7a4a:0x5a3a22),L=rodLen(id),segs=[[0,1.15,.019,.014],[1.15,.5,.014,.009],[1.65,L-1.65-.1,.009,.004]];
      let parent=g;const bends=[];
      segs.forEach(([z0,len,r0,r1],k)=>{const sg=new THREE.Group();sg.position.z=k?segs[k-1][1]:-.1;parent.add(sg);if(k)bends.push(sg);
        const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,len,7),k===2&&!simple?mat(c,{metalness:.4,roughness:.4}):wood);m.rotation.x=Math.PI/2;m.position.z=len/2;m.castShadow=true;sg.add(m);parent=sg;});
      const tip=new THREE.Object3D();tip.position.z=segs[2][1];parent.add(tip);
      if(!simple){const grip=new THREE.Mesh(new THREE.CylinderGeometry(.024,.024,.3,8),mat(0xb08a5a,{roughness:1}));grip.rotation.x=Math.PI/2;grip.position.z=.05;g.add(grip);   // korkkikahva
        const reel=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.04,12),mat(c,{metalness:.55,roughness:.4}));reel.rotation.z=Math.PI/2;reel.position.set(0,-.07,.24);reel.userData.tkReel=1;g.add(reel);{const rs=bx(.012,.05,.012,mat(0x3a3a3a),0,-.035,.24);rs.userData.tkReel=1;g.add(rs);}   /* v3.14 kela riippuu vavan osista (tackle.js tkDressRod) */
        const ring=(sgi,z)=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.013,.003,4,8),mat(0xc8c8c8,{metalness:.7}));r.position.set(0,-.018,z);(sgi?bends[sgi-1]:g.children.find(o=>o.isGroup)).add(r);};
        ring(0,.75);ring(1,.25);ring(2,.12);if(id==='hiidenvapa'){ring(2,.26);for(const z of [.4,.9])g.children.find(o=>o.isGroup).add(bx(.03,.03,.03,mat(0x5fe6d9,{emissive:0x2a8a80,emissiveIntensity:.6}),0,0,z));}}
      else{const gp=new THREE.Mesh(new THREE.CylinderGeometry(.0235,.0245,.26,8),smat(0x4a2f18));gp.rotation.x=Math.PI/2;gp.position.z=.05;g.add(gp);const knot=new THREE.Mesh(new THREE.SphereGeometry(.012,6,4),mat(0xd8d0b8));tip.add(knot);}   // onki: siima sidottu suoraan kärkeen
      {const hk=new THREE.Group(),HL=.3,ln=new THREE.Mesh(new THREE.CylinderGeometry(.0022,.0022,HL,3),mat(0xe8e8e0));ln.position.y=-HL/2;hk.add(ln);   // koukku roikkuu kärjestä (pystyyn, fishTick)
       const sk=new THREE.Mesh(new THREE.SphereGeometry(.011,6,4),mat(0x5a5a5a,{metalness:.6}));sk.position.y=-HL*.6;hk.add(sk);
       const sh=new THREE.Mesh(new THREE.CylinderGeometry(.0022,.0022,.04,4),mat(0xb8bcc4,{metalness:.8,roughness:.25}));sh.position.y=-HL-.02;hk.add(sh);
       const bend=new THREE.Mesh(new THREE.TorusGeometry(.013,.0025,4,10,Math.PI),mat(0xb8bcc4,{metalness:.8,roughness:.25}));bend.position.set(.013,-HL-.04,0);bend.rotation.z=Math.PI;hk.add(bend);
       const pt=new THREE.Mesh(new THREE.ConeGeometry(.0035,.016,4),mat(0xd8dce4,{metalness:.8,roughness:.2}));pt.position.set(.026,-HL-.032,0);hk.add(pt);   // terävä kärki
       tip.add(hk);g.userData.hook=hk;}
      g.userData.bend=bends;g.userData.tip=tip;break;}
    case 'kulho':case 'vesikulho':{const BZ=.158;/* v4.76 reuna sormien edessä, ei ranteen läpi (ennen .08) */const bw=smat(0xa8743e,{flatShading:true});const b=new THREE.Mesh(new THREE.CylinderGeometry(.12,.075,.08,10,1,true),bw);b.material.side=THREE.DoubleSide;b.position.set(0,.03,BZ);g.add(b);T(b,'kulho','p');
      const bot=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.012,10),bw);bot.position.set(0,-.006,BZ);g.add(bot);T(bot,'tyhja');
      if(id==='vesikulho'){const w=new THREE.Mesh(new THREE.CylinderGeometry(.105,.105,.006,12),mat(0x44707c,{transparent:true,opacity:.66,roughness:.06}));w.position.set(0,.055,BZ);g.add(w);T(w,'vesi','v',.1055);}break;}
    /* v3.08 käyttäjä: istutettavat näkyvät vasemmassa kädessä (seedModel) */
    case 'kuusenkapy':case 'mannynkapy':case 'pihkakapy':case 'pihkamannynkapy':case 'koivunsiemen':case 'aarnisiemen':case 'puolukanvarpu':case 'sienirihma':case 'kauransiemen':seedModel(g,id);break;
    case 'kalakirja':{if(typeof fbBookMesh==='function'){const b=fbBookMesh(false);b.position.set(0,-.012,.155);b.rotation.set(0,0,-Math.PI/2);g.add(b);}break;}   /* v4.76 kansi ylöspäin ja kirja sormien edessä (ennen sivut ylöspäin ja nyrkki kirjan läpi) */   // v3.15 nahkakannet + kultainen kalakoriste
    case 'mato':{if(typeof tkWormMesh==='function'){const w=tkWormMesh(.1,7);w.position.set(0,.008,.06);w.rotation.y=.4;g.add(w);const w2=tkWormMesh(.07,19);w2.position.set(.015,.012,.075);w2.rotation.y=2.1;g.add(w2);const cr=mat(0x3a2818,{roughness:1});for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.SphereGeometry(.006+i*.002,5,4),cr);c.position.set(-.02+i*.018,.004,.04+i*.02);g.add(c);}break;}   /* kaksi matoa ja multamuruja kämmenellä */   /* v3.14 kaareva, rengastettu mato */const wm=mat(0xc07a78,{roughness:.55});for(let i=0;i<7;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.012-Math.abs(i-3)*.0012,6,5),wm);s.position.set(Math.sin(i*.9)*.018,.005,.03+i*.013);s.scale.z=1.4;g.add(s);}break;}   // v3.08 kastemato kämmenellä
    case 'naru':{const nm=smat(0xb09a6c);for(const [r,y] of [[.07,0],[.06,.018],[.05,-.018]]){const t=new THREE.Mesh(new THREE.TorusGeometry(r,.012,5,14),nm);t.position.set(0,y,.06);t.rotation.x=Math.PI/2;g.add(t);T(t,y?'tyhja':'naru','k');}break;}
    case 'soihtu':{T(shaft(g,.6,W,.034),'oksa','p',.034,.6);const wrap=new THREE.Mesh(new THREE.CylinderGeometry(.052,.04,.14,8),smat(0x3a2a1c));wrap.rotation.x=Math.PI/2;wrap.position.z=.56;g.add(wrap);T(wrap,'rievut','k',.052,.04,.14);
      const fa=new THREE.Mesh(new THREE.ConeGeometry(.095,.3,7),MAT.flame),fb=new THREE.Mesh(new THREE.ConeGeometry(.06,.22,7),MAT.flame2),fc=new THREE.Mesh(new THREE.ConeGeometry(.032,.14,6),new THREE.MeshBasicMaterial({color:0xfffbe0}));
      const glow=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),new THREE.MeshBasicMaterial({color:0xff9a3a,transparent:true,opacity:.22,depthWrite:false,fog:false}));
      // Liekit osoittavat aina ylös (kämmenen koordinaatistossa +y), sauva kärjestä eteen
      for(const [m,y] of[[fa,.2],[fb,.164],[fc,.128]]){m.position.set(0,y,.62);g.add(m);}   /* v2.95 kartioiden pohjat eri tasoissa */glow.position.set(0,.18,.62);g.add(glow);g.userData.flame=[fa,fb,fc,glow];FLAME_UP.add(g);break;}   // v2.43 liekit lukittu pystyyn
    // Jousi: runko kaareva (selkä +z eli ampumasuuntaan, kärjet ampujaa kohti), jänne kärkien välillä ja nuoli, joka vedetään taakse ampujaa kohti (updateBowMesh).
    // v0.68: poistettu aiempi 180° kääntö, joka käänsi kaaren ampujaan päin ja jänteen venymään eteenpäin.
    case 'jousi':case 'hiidenjousi':{const R=.62,arc=1.9,geo=new THREE.TorusGeometry(R,.032,6,16,arc);geo.rotateZ(-arc/2);geo.rotateY(-Math.PI/2);geo.translate(0,0,.12-R);
      const bm=new THREE.Mesh(geo,smat(id==='jousi'?0x8a5a32:0x5fe6d9));bm.castShadow=true;geo.userData.goA=['kaari',id,R,arc];g.add(bm);
      /* v4.69 sama henki kuin muissa: nahkaote keskellä ja sarvikärjet jänteen kohdalla */{const q=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.15,8),smat(0x4a2f18));q.position.set(0,0,.12);g.add(q);
       for(const s of [-1,1]){const q=new THREE.Mesh(new THREE.ConeGeometry(.034,.09,6),smat(0xd8caa6)),th=s*arc/2;q.position.set(0,s*(R*Math.sin(arc/2)+.034*Math.cos(th)),.12-R+R*Math.cos(th)-.034*Math.sin(arc/2));q.rotation.x=s>0?-arc/2:Math.PI+arc/2;g.add(q);}}
      const tipY=R*Math.sin(arc/2),tipZ=.12-R+R*Math.cos(arc/2),sm=mat(0xe7e1cf),s1=bx(.012,1,.012,sm,0,0,0,false),s2=bx(.012,1,.012,sm,0,0,0,false);g.add(s1,s2);
      const ar=new THREE.Group();ar.add(bx(.025,.025,.8,mat(0xc9b48a),0,0,.4,false),bx(.05,.05,.1,mat(0x4d535c),0,0,.82,false));ar.visible=false;g.add(ar);
      g.userData.bow={s1,s2,ar,tipY,tipZ};updateBowMesh(g,0);break;}
  }
  g.traverse(m=>{if(m.isMesh)m.castShadow=true;});if(g.userData.flame)for(const f of g.userData.flame)f.castShadow=false;
  if(!g.userData.bow&&typeof zfightFix==='function')zfightFix(g,'h|'+id);   // v3.98 päällekkäiset pinnat erilleen (zfight.js)
  return g;
}
// v3.08 siemenmallit kämmenessä (kämmenen +z = sormien suunta): kävyt suomuineen, pihkakävyissä pihkapisarat, koivun norkko, hehkuva aarnisiemen, puolukan varpu, sienirihma, kauran tähkä
function seedModel(g,id){const Z=.07,add=(geo,m,x,y,z,rx,rz)=>{const me=new THREE.Mesh(geo,m);me.position.set(x,y,z+Z);if(rx)me.rotation.x=rx;if(rz)me.rotation.z=rz;g.add(me);return me;};
  const cone=id==='kuusenkapy'||id==='pihkakapy'||id==='mannynkapy'||id==='pihkamannynkapy';
  if(cone){const spruce=id==='kuusenkapy'||id==='pihkakapy',L=spruce?.15:.08,R=spruce?.03:.034,bm=smat(spruce?0x7a4e2a:0x6a4a30),dm=smat(spruce?0x553419:0x4a321e);
    add(new THREE.CylinderGeometry(R*.45,R*.6,L,8),dm,0,0,0,Math.PI/2);   // ydin pitkittäin sormien suuntaan
    const N=spruce?7:4;for(let i=0;i<N;i++){const t=i/(N-1),r=R*(spruce?(.75+.35*Math.sin(Math.PI*(t*.85+.1))):(1-.35*Math.abs(t-.45)*2)),z=-L/2+L*(t*.92+.04);
      const sc=add(new THREE.CylinderGeometry(r*.55,r,L/N*1.05,8),i%2?bm:dm,0,0,z,Math.PI/2);sc.rotation.y=i*.4;}
    add(new THREE.CylinderGeometry(.005,.005,.03,5),smat(0x4a3420),0,0,-L/2-.015,Math.PI/2);   // varsi
    if(id==='pihkakapy'||id==='pihkamannynkapy'){const am=mat(0xe0a020,{roughness:.2,metalness:0,emissive:0x5a3600,emissiveIntensity:.35});
      for(const [x,y,z,r] of [[R*.8,.004,.01,.011],[-R*.6,R*.6,-.02,.009],[.0,-R*.85,.025,.008],[R*.4,R*.75,.04,.007]])add(new THREE.SphereGeometry(r,7,6),am,x,y,z*(L/.15));}
    return;}
  if(id==='koivunsiemen'){const m=smat(0x8a6a3e),m2=smat(0x6e5230);add(new THREE.CylinderGeometry(.009,.011,.11,7),m,0,0,0,Math.PI/2);
    for(let i=0;i<6;i++)add(new THREE.SphereGeometry(.0105,6,5),i%2?m2:m,Math.cos(i*2)*.006,Math.sin(i*2)*.006,-.045+i*.018);
    add(new THREE.CylinderGeometry(.002,.002,.04,4),smat(0x5a4028),0,.0,-.075,Math.PI/2);return;}
  if(id==='aarnisiemen'){const m=mat(0x3c5a2a,{roughness:.5,emissive:0x1f5a2a,emissiveIntensity:.55});add(new THREE.SphereGeometry(.04,12,10),m,0,0,0).scale.set(1,.85,1.25);
    const v=mat(0x9adf8a,{emissive:0x56c060,emissiveIntensity:.9});for(let i=0;i<3;i++){const b=add(new THREE.TorusGeometry(.041,.003,4,14,Math.PI),v,0,0,0,0,i*1.05);b.rotation.y=Math.PI/2;b.scale.set(1.25,.85,1);}
    add(new THREE.ConeGeometry(.012,.03,6),smat(0x2c4220),0,0,.055,Math.PI/2);return;}
  if(id==='puolukanvarpu'){const st=smat(0x5a3c22),lf=smat(0x2f6a2a),br=mat(0xc0182a,{roughness:.35});add(new THREE.CylinderGeometry(.004,.005,.14,5),st,0,0,0,Math.PI/2);
    for(let i=0;i<7;i++){const z=-.055+i*.017,sd=i%2?1:-1,l=add(new THREE.SphereGeometry(.014,6,4),lf,sd*.014,.004,z);l.scale.set(1,.35,.65);l.rotation.z=sd*.4;}
    for(const [x,y,z] of [[.006,.012,.06],[-.008,.008,.068],[.0,.016,.074],[.01,.004,.074]])add(new THREE.SphereGeometry(.0085,7,6),br,x,y,z);
    add(new THREE.BoxGeometry(.03,.012,.03),smat(0x3a2a1a),0,-.008,-.068);return;}   // multapaakku juurilla
  if(id==='sienirihma'){const so=smat(0x3a2a1a),wh=smat(0xe8e0cc);const b=add(new THREE.SphereGeometry(.035,9,7),so,0,0,0);b.scale.set(1.2,.7,1);
    for(let i=0;i<9;i++){const t=add(new THREE.TorusGeometry(.02+((i*7)%5)*.004,.0018,3,10),wh,Math.cos(i*1.7)*.018,.012+((i*3)%4)*.003,Math.sin(i*2.3)*.018);t.rotation.set(i*.7,i*1.3,i*.4);}
    add(new THREE.CylinderGeometry(.006,.008,.03,6),wh,.01,.03,.0);add(new THREE.SphereGeometry(.018,9,6,0,Math.PI*2,0,Math.PI/2),smat(0x8a5a2a),.01,.044,.0);return;}
  if(id==='kauransiemen'){const st=smat(0xc8b070),gr=smat(0xd8c488);add(new THREE.CylinderGeometry(.003,.004,.16,5),st,0,0,0,Math.PI/2);
    for(let i=0;i<8;i++){const sd=i%2?1:-1,z=.0+i*.012,k=add(new THREE.SphereGeometry(.009,6,5),gr,sd*(.012+i*.0015),.006,z);k.scale.set(.7,.7,1.6);k.rotation.y=sd*.5;}
    return;}}
// Jousen jänne ja nuoli: k = vedon määrä 0–1 (0 = ei vedossa, jänne suorana).
function updateBowMesh(g,k,nocked){const b=g.userData.bow;if(!b)return;const nz=b.tipZ-(k>0?.1+k*.32:0);   /* v1.22 veto .42 → .32 (käsi ylettyy, jänne posken kohdalle) */
  for(const [s,sy] of [[b.s1,1],[b.s2,-1]]){const dy=-sy*b.tipY,dz=nz-b.tipZ,L=Math.hypot(dy,dz);s.scale.y=L;s.position.set(0,sy*b.tipY+dy/2,b.tipZ+dz/2);s.rotation.x=Math.atan2(dz,dy);}   /* v1.57: etumerkki korjattu – ennen pätkät peilautuivat keskipisteensä ympäri (naru 180° väärin, kärki kahvalla) */
  b.ar.visible=k>0||!!nocked;b.ar.position.z=nz-.02;}
function makeShield(id){const g=new THREE.Group();g.userData.mgC='esineet';const wood=id==='kilpi',R=.4,
    base=wood?smat(0x8a5a32):smat(id==='rautakilpi'?0x8c97a4:0xc87a3e,{metalness:.35,roughness:.5}),
    rim=smat(wood?0x6e7680:id==='rautakilpi'?0xd0d8e2:0xe9b07a,{metalness:.5,roughness:.4}),dark=smat(0x2a2622),gold=smat(0xd9b24a,{metalness:.5,roughness:.4});
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(R,R,.07,20),base);disc.rotation.z=Math.PI/2;disc.position.set(.08,0,.1);g.add(disc);disc.geometry.userData.goA=['kilpi',wood?'lauta':'levy',R];
  const tg=new THREE.TorusGeometry(R,.035,6,24);tg.rotateY(Math.PI/2);const ring=new THREE.Mesh(tg,rim);ring.position.set(.115,0,.1);g.add(ring);
  if(wood){for(const z of[-.22,-.07,.07,.22]){const pl=bx(.01,2*Math.sqrt(R*R-z*z)-.03,.012,dark,.118,0,.1+z,false);pl.geometry.userData.goA=['tyhja'];g.add(pl);}/* v4.76 sauma päättyy vanteeseen (ennen reunan yli) */for(const y of[-.17,.17])g.add(bx(.02,.05,2*Math.sqrt(R*R-y*y)-.02,rim,.12,y,.1));}
  else{g.add(bx(.02,.8,.1,rim,.12,0,.1),bx(.02,.1,.8,rim,.12,0,.1));const rg=new THREE.Mesh((()=>{const t=new THREE.TorusGeometry(R*.62,.02,5,20);t.rotateY(Math.PI/2);return t;})(),gold);rg.position.set(.12,0,.1);g.add(rg);}
  for(let i=0;i<12;i++){const a=i/12*TAU;rnd(g,.125,Math.cos(a)*(R-.03),.1+Math.sin(a)*(R-.03),.018,gold,1,1,1,6);}
  const boss=new THREE.Mesh(new THREE.SphereGeometry(.12,12,8,0,TAU,0,Math.PI/2),gold);boss.rotation.z=-Math.PI/2;boss.position.set(.115,0,.1);g.add(boss);
  const sp=new THREE.Mesh(new THREE.ConeGeometry(.035,.12,6),rim);sp.rotation.z=-Math.PI/2;sp.position.set(.25,0,.1);g.add(sp);
  g.traverse(m=>{if(m.isMesh)m.castShadow=true;});return g;}
