'use strict';
/* Hiidenmaa Online – stonebear.js (v4.86) KIVIKARHU (käyttäjä, introvideosta): yksi saaren sammaleisista lohkareista on nukkuva Hiidenkarhu. Yksi kartassa, kaukana alkurannasta,
   ei merkkiä kartalla. Kivi hengittää hiljaa. Vieressä on seikkailijan säkki (pieni saalis). Karhu herää, kun joku tulee liian lähelle (hiipien pääsee lähemmäs) tai ottaa säkin.
   Kun karhu kaatuu, sen alta paljastuu arkku. Jos karhu jää henkiin ja pelaajat lähtevät, se palaa paikalleen kiveksi.
   Tila flags.sb = {s: 0 nukkuu / 1 hereillä / 2 kaadettu, l: säkki otettu}. Vain isäntä (tai yksinpeli) muuttaa sitä; vieras näyttää (networld.js NW_FLM.sb, NW_CL.sbl).
   Pelaajan omat: flags.sbS nähnyt heräämisen, flags.sbK ollut mukana kaatamassa (saavutus "Kivi joka hengittää", progress.js). */
const STB_WAKE={crouch:2.7,walk:4.9,run:6.6},STB_SHAKE=.95,STB_FALL=2.1,STB_FAR=42,STB_KEY='kivikarhu',STB_LURE=[['nuolet',8],['nahka',2],['parannusjuoma',1]],
  STB_LOOT=[['parannusjuoma',2],['elpymisjuoma',2],['sisujuoma',2],['tulinuolet',12],['pihka',6]];
/* kiven ja sammalen väri maaston mukaan (samat sävyt kuin tavallisilla lohkareilla) */
const STB_LOOK={forest:[0x85837d,0x4d6a30],aarni:[0x6f6e68,0x3d5a2a],koivu:[0x85837d,0x5a7434],suo:[0x74736a,0x55632f],kangas:[0x8a877e,0x8a8f6a],meadow:[0x85837d,0x5f7a38],moor:[0x5f605c,0x3f4a30],tunturi:[0x7c7d7c,0x8d9270],rakka:[0x7c7d7c,0x7f8566],mountain:[0x7a7b7a,0x6b7550]};
const STB=(function(){const S={ok:0,x:0,y:0,z:0,ry:0,bio:'forest',vs:-1,t:0,m:null,mT:0,ck:0,br:0,parts:[]},r=mulberry32(seedMix(51977+MAP_ID*104729)),tmp=[];let best=-1,n=0;
  for(let i=0;i<12000&&n<26;i++){const x=(r()-.5)*HALF*1.7,z=(r()-.5)*HALF*1.7,ry=r()*TAU,h=terrainH(x,z);if(h<3||h>(i<8000?30:42)||dist2(x,z,LOC.spawn.x,LOC.spawn.z)<150*150)continue;const b=biomeAt(x,z,h);if(!STB_LOOK[b])continue;
    let ok=true;for(const [ox,oz] of [[2.2,0],[-2.2,0],[0,2.2],[0,-2.2]])if(Math.abs(terrainH(x+ox,z+oz)-h)>.75){ok=false;break;}if(!ok)continue;
    for(const k in LOC){const L=LOC[k];if(dist2(x,z,L.x,L.z)<(i<8000?45:30)**2){ok=false;break;}}if(!ok)continue;
    nodesNear(x,z,3.6,tmp);if(tmp.some(o=>o.def.kind==='tree'||o.def.kind==='rock'))continue;
    n++;nodesNear(x,z,15,tmp);let tr=0,ro=0;for(const o of tmp)if(o.def.kind==='tree')tr++;else if(o.def.kind==='rock')ro++;   /* mieluiten puiden ja muiden kivien keskellä: ei erotu */
    const q=Math.min(tr,7)*.5+Math.min(ro,3)*1.1+r()*2;if(q>best){best=q;Object.assign(S,{ok:1,x,z,y:h,ry,bio:b});}}
  return S;})();
/* malli: matalia lohkareita, joista karhun (selkä, lavat, painunut pää, korvat, piikit) näkee vasta kun tietää */
(function(){if(!STB.ok)return;const [sc,mc]=STB_LOOK[STB.bio],g=new THREE.Group(),sm=mat(sc),sd=mat(new THREE.Color(sc).multiplyScalar(.86).getHex()),mo=mat(mc),R=mulberry32((STB.x*31^STB.z*17)|0);
  const L=(s,x,y,z,m,k,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(new THREE.IcosahedronGeometry(s,0),m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);o.rotation.set(k==='sammal'?0:R()*TAU,R()*TAU,k==='sammal'?0:R()*.6);o.castShadow=o.receiveShadow=true;if(k){o.geometry.userData.goB=k;o.geometry.userData.goD=[s*1.75,s*1.75,s*1.75];}g.add(o);return o;};
  L(1.05,0,.55,-.1,sm,'lohkare',1.12,.95,1.35);L(.85,-.05,.5,-1.15,sd,'lohkare',1.1,.95,1);L(.8,.08,.8,.85,sm,'lohkare',1.15,.9,1);L(.55,.32,.3,1.62,sd,'lohkare',.95,.85,1.15);L(.17,.02,.78,1.42,sd);L(.17,.66,.74,1.45,sm);
  for(let i=0;i<4;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.13,.42+R()*.2,4),i&1?sm:sd);c.position.set((R()-.5)*.25,1.42-Math.abs(i-1.2)*.13,.95-i*.62);c.rotation.set(-.35+R()*.3,R()*TAU,(R()-.5)*.4);c.castShadow=true;g.add(c);}
  L(.86,-.1,1.16,.05,mo,'sammal',1.05,.3,1.2);L(.62,.2,1.24,.95,mo,'sammal',1.05,.28,.9);L(.6,-.2,1.04,-1.2,mo,'sammal',1.05,.3,.95);L(.3,.36,.66,1.62,mo,'sammal',1,.3,.9);
  g.position.set(STB.x,STB.y-.12,STB.z);g.rotation.y=STB.ry;g.userData.noMerge=true;scene.add(g);STB.g=g;for(const o of g.children){o.userData.noMerge=true;STB.parts.push({o,p:o.position.clone(),r:o.rotation.clone(),s:o.scale.clone(),v:new V3(),w:new V3()});}
  /* pesä: painauma, luita ja arkku (näkyy vasta, kun karhu on noussut) */
  const den=new THREE.Group(),ch=makeChest('wood',.9,.62,.6),dirt=new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.95,.16,11),mat(0x3a3024));dirt.position.y=-.02;dirt.receiveShadow=true;den.add(dirt);ch.position.y=.05;den.add(ch);
  for(const [x,z,a] of [[1.1,.5,.4],[-1.2,-.3,1.9],[.7,-1.1,2.7]]){const b=bx(.07,.06,.5,mat(0xcfc6ae),x,.1,z,false);b.rotation.y=a;den.add(b);}
  den.position.set(STB.x,STB.y,STB.z);den.rotation.y=STB.ry;den.userData.noMerge=true;den.traverse(o=>{o.userData.noMerge=true;});den.visible=false;scene.add(den);STB.den=den;lidReg(STB_KEY,ch,'arkku');
  interactables.push({x:STB.x,y:STB.y+.5,z:STB.z,r:2.5,off:()=>STB.vs!==2,label:()=>stbF().s===1?'Karhun kätkö (karhu vartioi)':foundEmpty(STB_KEY)?'Arkku (tyhjä)':'Avaa karhun kätkö',use:()=>{if(stbF().s!==2){msg('Karhu ei päästä arkulle.','warn');return;}
    if(!fo('fc')[STB_KEY])introSnd('aarre',{pos:{x:STB.x,y:STB.y+.6,z:STB.z},v:.8});openFound(STB_KEY,'Karhun kätkö',STB_LOOT);}});
  /* houkutin: kaatuneen seikkailijan säkki kiven kyljessä */
  const a=STB.ry+1.15,bg=new THREE.Group(),lx=STB.x+Math.sin(a)*2.05,lz=STB.z+Math.cos(a)*2.05,ly=terrainH(lx,lz),sk=mat(0x8a6a42);
  const sack=new THREE.Mesh(new THREE.IcosahedronGeometry(.26,1),sk);sack.scale.set(1,.8,1.15);sack.position.y=.17;sack.castShadow=true;const tie=bx(.12,.1,.12,mat(0x5a4022),0,.4,.02,false);bg.add(sack,tie);STB.sack=[sack,tie];
  for(const [x,z,q] of [[.42,.1,.5],[.5,-.16,1.2],[-.4,.24,2.4]]){const b=bx(.05,.05,.36,mat(0xcfc6ae),x,.05,z,false);b.rotation.y=q;bg.add(b);}
  bg.position.set(lx,ly,lz);bg.rotation.y=a;bg.userData.noMerge=true;bg.traverse(o=>{o.userData.noMerge=true;});scene.add(bg);STB.lure=bg;
  interactables.push({x:lx,y:ly+.3,z:lz,r:1.9,off:()=>!!stbF().l,label:()=>'Tutki seikkailijan säkki',use:stbLure});})();
function stbF(){let f=flags.sb;if(!f||typeof f!=='object'||Array.isArray(f))f=flags.sb={s:0,l:0};if(f.s!==0&&f.s!==1&&f.s!==2)f.s=0;return f;}
const stbHost=()=>!(typeof netGuest==='function'&&netGuest());
/* säkki: vain ensimmäinen ottaja (moninpelissä lunastus isännältä, NW_CL.sbl); ottaminen herättää karhun */
function stbTake(){const f=stbF();if(f.l)return null;f.l=1;if(f.s===0)stbWake(null);return 1;}
function stbLure(){if(stbF().l)return;const give=()=>{stbF().l=1;for(const [id,n] of STB_LURE)giveOrDrop(id,n,P.pos.x,P.pos.y+1,P.pos.z);sfx('pickup');plSnd('kaytto','poiminta',{v:.7});};
  if(typeof netClaim==='function'&&netClaim('sbl','1',give))return;if(stbTake())give();}
/* herääminen (isäntä): T = pelaaja, joka tuli liian lähelle */
function stbWake(T){const f=stbF();if(f.s!==0||!STB.ok||!stbHost())return;f.s=1;STB.m=null;STB.mT=STB_SHAKE;stbSee(1);const o=TP;TP=T||P;try{if(TP===P?dist2(P.pos.x,P.pos.z,STB.x,STB.z)<900:true)tpMsg('Kivi liikkuu. Se on nukkuva Hiidenkarhu!','warn');}finally{TP=o;}}
function stbSpawn(){const m=spawnMob('hiidenkarhu',STB.x,STB.z,{});STB.m=m;m.stoneB=1;m.helloed=1;m.yaw=STB.ry;if(m.born!==undefined)m.born=BORN_FADE+.06;m.home={x:STB.x,z:STB.z};m.lastHit=playTime-6;stbTint(m);return m;}
/* kivinen ja sammaleinen turkki (vain väri; myös vieraan nukelle) */
const _stbC=new THREE.Color();
function stbTint(m){if(m._stb)return;m._stb=1;m.stoneB=1;_stbC.setHex((STB_LOOK[STB.bio]||STB_LOOK.forest)[0]);for(const mt of m.mats||[])if(mt.color)mt.color.lerp(_stbC,.68);
  const f=m.f,s=f.s||1,mo=mat((STB_LOOK[STB.bio]||STB_LOOK.forest)[1]);let top=0;f.g.updateMatrixWorld(true);const B=new THREE.Box3().setFromObject(f.g),k=f.g.scale.y||1;top=(B.max.y-f.g.position.y)/k;
  for(const [x,y,z,r] of [[.12,.8,.12,.3],[-.14,.78,-.2,.27],[.05,.8,-.02,.24]]){const o=new THREE.Mesh(new THREE.IcosahedronGeometry(r*s,0),mo);o.scale.y=.35;o.position.set(x*s,top*y,z*s);o.castShadow=true;f.g.add(o);}}
/* vaiheen vaihto näkymässä: 0 kivi, 1 tärisee, 2 hajonnut / pesä */
function stbSee(v){if(!STB.ok||STB.vs===v)return;const near=!P.inDun&&dist2(P.pos.x,P.pos.z,STB.x,STB.z)<70*70,o=STB.vs;STB.vs=v;STB.t=0;
  if(v===0||v===1){STB.g.visible=true;STB.den.visible=false;stbCol(1);if(o!==1&&o!==0||v===0)for(const q of STB.parts){q.o.position.copy(q.p);q.o.rotation.copy(q.r);q.o.scale.copy(q.s);}
    if(v===0&&o===2&&near)for(let i=0;i<5;i++)smokePuff(STB.x+(Math.random()-.5)*2.4,STB.y+.5+Math.random(),STB.z+(Math.random()-.5)*2.4,1.3,.35);
    if(v===1&&near){introSnd('kivikarhu',{pos:{x:STB.x,y:STB.y+.8,z:STB.z},big:1});if(dist2(P.pos.x,P.pos.z,STB.x,STB.z)<40*40)flags.sbS=1;}}
  else{stbCol(2);STB.den.visible=true;if(o===1&&near)stbBreak();else{STB.g.visible=false;STB.t=99;}}}
/* törmäys: kivi tai arkku */
function stbCol(k){if(STB.ck===k)return;STB.ck=k;for(const c of STB.cols||[])gridRemove(c);const y=STB.y,s=Math.sin(STB.ry),c=Math.cos(STB.ry);
  STB.cols=k===1?[[0,0,1.2,1.5],[0,-1.05,.95,1.2],[.1,.9,.95,1.45],[.3,1.6,.6,.8]].map(([a,b,r,h])=>addCircle(STB.x+a*c+b*s,STB.z-a*s+b*c,r,y-.5,y+h,'static')):[addBox(STB.x-.42,y-.3,STB.z-.42,STB.x+.42,y+.68,STB.z+.42,'static')];}
/* kivi halkeaa: lohkareet lentävät sivuun ja vajoavat */
function stbBreak(){const [sc,mc]=STB_LOOK[STB.bio],x=STB.x,y=STB.y,z=STB.z;STB.t=0;burst(x,y+.9,z,sc,26,6);burst(x,y+1.3,z,mc,14,5);burst(x,y+.2,z,0x4a3a28,16,4);for(let i=0;i<6;i++){const a=i/6*TAU;smokePuff(x+Math.cos(a)*1.4,y+.35,z+Math.sin(a)*1.4,1.5,.4);}
  if(dist2(P.pos.x,P.pos.z,x,z)<30*30)shake(.32);for(const q of STB.parts){const l=Math.hypot(q.p.x,q.p.z)||1;q.v.set(q.p.x/l*(2+Math.random()*2.4)+(Math.random()-.5)*1.5,2.6+Math.random()*2.6,q.p.z/l*(2+Math.random()*2.2)+(Math.random()-.5)*1.5);q.w.set((Math.random()-.5)*7,(Math.random()-.5)*5,(Math.random()-.5)*7);}
  if(typeof gaBurst==='function'&&typeof gp==='function'&&MEGA.lvl>=3)for(let i=0;i<34;i++){const a=_gfR()*TAU,v=1.5+_gfR()*4;gp({x:x+Math.cos(a),y:y+.3+_gfR()*.8,z:z+Math.sin(a),vx:Math.cos(a)*v,vy:.6+_gfR()*1.8,vz:Math.sin(a)*v,life:1.4+_gfR()*1.4,s:.5,s1:2.4,c:[.42,.38,.32],a:.24,dr:1.8,g:-.2});}}
/* tapettu: jokainen mukana ollut (actions.js mobKillStats) */
function stbKilled(m){if(!m.stoneB)return;if(!flags.sbK){flags.sbK=1;msg('Kivikarhu kaatui. Sen alla on jotain.','loot');ntEvent();}}
let stbT=0;
function stbTick(dt){if(!STB.ok)return;const f=stbF();
  if(stbHost()){
    if(f.s===0){stbT-=dt;if(stbT<=0){stbT=.12;for(const T of (typeof netSpawnTargets==='function'&&netSpawnTargets())||[P]){if(T.dead||T.inDun||T.spawnProt>0||(T===P?devOn('unseen')||devOn('noclip'):T.unseen))continue;
          const R=T.crouch?STB_WAKE.crouch:T.running?STB_WAKE.run:STB_WAKE.walk;if(dist2(T.pos.x,T.pos.z,STB.x,STB.z)<R*R&&Math.abs(T.pos.y-STB.y)<5){stbWake(T);break;}}}}
    else if(f.s===1){if(STB.mT>0){STB.mT-=dt;if(STB.mT<=0){stbSee(2);stbSpawn();}}
      else{const m=STB.m;if(m&&m.dead){f.s=2;STB.m=null;}
        else if(!m||!mobs.includes(m)){f.s=0;STB.m=null;}   /* poistui tai lataus kesken heräämisen → takaisin kiveksi */
        else if(m.state!=='chase'&&!(m.leaveT>0)&&m.born===undefined){let nr=1e9;for(const T of (typeof netSpawnTargets==='function'&&netSpawnTargets())||[P])if(!T.inDun)nr=Math.min(nr,dist2(T.pos.x,T.pos.z,m.pos.x,m.pos.z),dist2(T.pos.x,T.pos.z,STB.x,STB.z));if(nr>STB_FAR*STB_FAR){mobRemove(m);STB.m=null;f.s=0;}}}}}
  /* ---- näkymä (kaikki koneet) ---- */
  const d2=dist2(P.pos.x,P.pos.z,STB.x,STB.z);if(STB.vs<0){stbSee(f.s===0?0:2);}
  if(f.s===0&&STB.vs!==0&&(stbHost()||!(STB.vs===1&&STB.t<2)))stbSee(0);else if(f.s===2&&STB.vs!==2)stbSee(2);
  else if(f.s===1&&STB.vs===0)stbSee(1);
  if(STB.vs===1&&!stbHost()&&(STB.t>STB_SHAKE+1.2||mobs.some(m=>m.stoneB)))stbSee(2);
  STB.lure.visible=d2<60*60;STB.sack[0].visible=STB.sack[1].visible=!f.l;
  const vis=!P.inDun&&d2<farVis()*farVis();if(STB.vs===0){STB.g.visible=vis;if(!vis)return;if(d2<55*55){STB.br+=dt*TAU/4.8;const k=Math.sin(STB.br);STB.g.scale.set(1+k*.007,1+k*.014,1+k*.005);
      if(STB.br>TAU){STB.br-=TAU;if(d2<14*14)plSnd('tarina','kivikarhu_uni',{pos:{x:STB.x,y:STB.y+.6,z:STB.z},loc:1,v:.5});if(d2<30*30&&lightK<.6)smokePuff(STB.x+Math.sin(STB.ry)*2.1,STB.y+.3,STB.z+Math.cos(STB.ry)*2.1,.35,.14);}}}
  else if(STB.vs===1){STB.t+=dt;const k=Math.min(1,STB.t/STB_SHAKE);STB.g.scale.set(1,1+k*.06,1);STB.g.rotation.set(Math.sin(STB.t*47)*.022*k,STB.ry+Math.sin(STB.t*39)*.03*k,Math.sin(STB.t*53)*.022*k);if(d2<900&&Math.random()<dt*22)burst(STB.x+(Math.random()-.5)*2,STB.y+.6+Math.random()*.7,STB.z+(Math.random()-.5)*2.4,STB_LOOK[STB.bio][0],2,2);}
  else if(STB.g.visible){STB.t+=dt;STB.g.scale.set(1,1,1);STB.g.rotation.set(0,STB.ry,0);if(STB.t>STB_FALL){STB.g.visible=false;}else{const sink=Math.max(0,STB.t-1.2);
      for(const q of STB.parts){const o=q.o;q.v.y-=13*dt;o.position.addScaledVector(q.v,dt);const fl=.18-sink*1.1;if(o.position.y<fl){o.position.y=fl;q.v.set(q.v.x*.6,Math.abs(q.v.y)*.18,q.v.z*.6);q.w.multiplyScalar(.6);}o.rotation.x+=q.w.x*dt;o.rotation.z+=q.w.z*dt;const s=1-sstep(1.2,STB_FALL,STB.t)*.6;o.scale.copy(q.s).multiplyScalar(s);}}}}
