'use strict';
/* Hiidenmaa Online – moorfx.js (v4.86) KALMANNUMMEN KOHTAUKSET (käyttäjä, introvideosta): kalmot kaivautuvat maasta käsi edellä ja porojen silmät hehkuvat vihreinä.
   Vain näkymä: synnytyspaikat, ajat (BORN_T 2,5 s) ja säännöt ovat ennallaan. sagaTick = näiden ja kivikarhun yhteinen kutsu (main.js, netmobs.js netDeadStep). */
function sagaTick(dt){stbTick(dt);graveTick(dt);deerEyesTick(dt);shoreTick(dt);}

/* ---------------- KALMO NOUSEE HAUDASTA ----------------
   effects.js: bornStart → graveStart, bornPose → gravePose, bornEnd → graveEnd. Malli laskeutuu maan alle ja nousee: käsi → toinen käsi ja pää → punnerrus → polvi → seisoo.
   Kaikilla grafiikoilla multakokkareet ja matala multakasa (GRV_N kierrätettyä), Mega sirpaleet (burst), Giga pöly, vihreä hehku ja kipinät. */
const GRV_N=6,GRV_KEEP=9,GRV_SOIL=0x46392b,GRV=[];let grvGeo=null;
const graveOk=m=>m.type==='kalmo'&&!m.dun&&!!m.f&&!!m.f.legL&&!!m.f.elbowL&&biomeHere(m.pos.x,m.pos.z)==='moor';
/* y = juuren syvyys (osuus pituudesta), a = kumarrus lonkasta, r/er = ensin nouseva (tyhjä) käsi, l/el = aseellinen käsi, kr = oikea polvi ylös, h = pää */
const GRV_K=[[0,{y:-1.2,a:0,r:-3.05,l:-.5,er:0,el:-.2,k:0,h:.5}],[.32,{y:-1.05,a:0,r:-3.1,l:-.6,er:0,el:-.3,k:0,h:.5}],[.72,{y:-.98,a:.02,r:-2.95,l:-1.2,er:-.35,el:-.5,k:0,h:.4}],[1.02,{y:-.86,a:.12,r:-1.75,l:-2.9,er:-.1,el:-.15,k:0,h:.1}],
  [1.3,{y:-.74,a:.3,r:-1.72,l:-1.75,er:-.12,el:-.12,k:0,h:-.35}],[1.72,{y:-.44,a:.52,r:-1.25,l:-1.25,er:-.25,el:-.25,k:.2,h:-.5}],[2.12,{y:-.17,a:.46,r:-.75,l:-.85,er:-.5,el:-.4,k:1,h:-.35}],[BORN_T,{y:0,a:0,r:0,l:0,er:-.25,el:-.25,k:0,h:0}]];
const GRV_EV=[[.16,5,2.6],[.3,7,3.4],[.62,4,2],[.98,8,3],[1.3,8,2.8],[1.72,7,2.2]];
function graveStart(m){m.grave=1;m.gvE=0;m.f.g.rotation.order='YXZ';graveMound(m);}
function graveMound(m){if(!grvGeo){const P0=[],r=mulberry32(97);for(let i=0;i<11;i++){const a=i/11*TAU+r()*.4,d=.42+r()*.34,s=.1+r()*.13,g=new THREE.IcosahedronGeometry(s,0);g.applyMatrix4(new THREE.Matrix4().makeRotationY(r()*TAU));g.scale(1.25,.72,1.25);g.translate(Math.cos(a)*d,s*.25,Math.sin(a)*d);P0.push(g);}
    let n=0;for(const g of P0)n+=g.attributes.position.count;const ps=new Float32Array(n*3),ns=new Float32Array(n*3);let o=0;for(const g of P0){ps.set(g.attributes.position.array,o);ns.set(g.attributes.normal.array,o);o+=g.attributes.position.count*3;g.dispose();}
    grvGeo=new THREE.BufferGeometry();grvGeo.setAttribute('position',new THREE.BufferAttribute(ps,3));grvGeo.setAttribute('normal',new THREE.BufferAttribute(ns,3));grvGeo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));}
  let G=GRV.length<GRV_N?null:GRV.reduce((a,b)=>b.t>a.t?b:a);if(!G){G={o:new THREE.Mesh(grvGeo,mat(GRV_SOIL)),t:0,k:0,m:null};G.o.receiveShadow=true;G.o.userData.noMerge=true;scene.add(G.o);GRV.push(G);}
  G.t=0;G.m=m;G.x=m.pos.x;G.z=m.pos.z;G.y=terrainH(G.x,G.z);G.o.position.set(G.x,G.y,G.z);G.o.rotation.y=Math.random()*TAU;G.o.scale.setScalar(.001);G.o.visible=true;return G;}
function graveTick(dt){for(const G of GRV){if(!G.o.visible)continue;G.t+=dt;const k=sstep(.05,1.1,G.t),e=1-sstep(GRV_KEEP-2.5,GRV_KEEP,G.t);if(e<=0){G.o.visible=false;G.m=null;continue;}const s=.3+.62*k;G.o.scale.set(s,s*(.35+.65*k)*Math.max(.02,e),s);G.o.position.y=G.y-(1-e)*.12;}}
function gravePose(m,t){const f=m.f,g=f.g,sc=g.scale.y,k=bornKey(GRV_K,t),H=1.85*(f.s||1)*sc,hip=f.legL.position.y*sc,sa=Math.sin(k.a),ca=Math.cos(k.a),yw=m.yaw,w=t<1?Math.sin(t*17)*.13*sstep(.2,.4,t)*(1-sstep(.75,1,t)):0;
  g.rotation.y=yw;g.rotation.x=k.a;g.position.set(m.pos.x-hip*sa*Math.sin(yw),m.pos.y+k.y*H+hip-hip*ca,m.pos.z-hip*sa*Math.cos(yw));
  const A=m.archer?[f.armR,f.elbowR,f.armL,f.elbowL]:[f.armL,f.elbowL,f.armR,f.elbowR];   /* tyhjä käsi ensin: vasen, jousikalmolla oikea */
  A[0].rotation.x=k.r+w;A[0].rotation.z=w*1.6;A[1].rotation.x=k.er-Math.abs(w)*1.5;A[2].rotation.x=k.l;A[2].rotation.z=0;A[3].rotation.x=k.el;f.legL.rotation.x=.12*k.a;f.legR.rotation.x=-1.25*k.k;f.kneeL.rotation.x=.4*k.a;f.kneeR.rotation.x=1.5*k.k;if(f.head){f.head.rotation.x=k.h;f.head.rotation.z=Math.sin(t*9)*.07*sstep(.9,1.3,t)*(1-sstep(2,BORN_T,t));}
  if(!g.visible)return;const d2=dist2(P.pos.x,P.pos.z,m.pos.x,m.pos.z);
  while((m.gvE|0)<GRV_EV.length&&t>=GRV_EV[m.gvE|0][0]){const [,n,v]=GRV_EV[m.gvE|0];if(!m.gvE&&d2<34*34)introSnd('kalmo_maasta',{pos:{x:m.pos.x,y:m.pos.y+.2,z:m.pos.z},v:.8});m.gvE=(m.gvE|0)+1;if(d2<50*50)graveSoil(m,n,v);}
  if(d2<40*40&&typeof MEGA!=='undefined'&&MEGA.lvl>=3&&typeof gp==='function')graveGiga(m,t);}
function graveSoil(m,n,v){const y=terrainH(m.pos.x,m.pos.z)+.08,a=Math.random()*TAU;burst(m.pos.x+Math.cos(a)*.2,y,m.pos.z+Math.sin(a)*.2,GRV_SOIL,n,v);burst(m.pos.x-Math.cos(a)*.2,y,m.pos.z-Math.sin(a)*.2,0x5a4a34,n>>1,v*.8);
  if(typeof MEGA!=='undefined'&&MEGA.lvl>=3&&typeof gp==='function')for(let i=0;i<n*2;i++){const b=_gfR()*TAU,q=.4+_gfR()*v*.5;gp({x:m.pos.x+Math.cos(b)*.3,y:y+.05,z:m.pos.z+Math.sin(b)*.3,vx:Math.cos(b)*q,vy:.5+_gfR()*1.1,vz:Math.sin(b)*q,life:.9+_gfR()*1.1,s:.22,s1:1.05,c:[.24,.2,.15],a:.26,dr:1.6,g:-.15});}}
/* Giga: vihreä valo raosta ja muutama nouseva kipinä */
function graveGiga(m,t){const u=sstep(.02,.3,t)*(1-sstep(1.7,BORN_T,t));if(u<=.02)return;const a=_gfR()*TAU,r=.15+_gfR()*.4,y=terrainH(m.pos.x,m.pos.z);
  gp({x:m.pos.x+Math.cos(a)*r,y:y+.05,z:m.pos.z+Math.sin(a)*r,vx:0,vy:.5+_gfR()*.9,vz:0,life:.7+_gfR()*.7,s:.05,s1:.01,c:[.45,1,.62],a:.95*u,k:1,add:1,tw:6});
  if(_gfR()<.45)gp({x:m.pos.x+gfN(-.2,.2),y:y+.1,z:m.pos.z+gfN(-.2,.2),vx:0,vy:gfN(.15,.6),vz:0,life:gfN(.5,.9),s:gfN(.45,.8),s1:gfN(1,1.7),c:[.16,.85,.42],a:.3*u,add:1});}
function graveEnd(m){const f=m.f;m.grave=0;f.armR.rotation.z=f.armL.rotation.z=0;if(f.head)f.head.rotation.x=0;}

/* ---------------- PORON VIHREÄT SILMÄT (Mega ja Giga) ----------------
   Yöllä Kalmannummella ja sen reunoilla (DEY_R m) poron silmät hehkuvat vihreinä. Poro käyttäytyy kuten ennen. */
const DEY_R=55,DEY_C=0x66ffa2;let deyTex=null,deyM=null;
function deerMoor(x,z){if(biomeHere(x,z)==='moor')return 1;let b=0;for(let i=0;i<8;i++){const a=i/8*TAU;for(const [r,v] of [[DEY_R*.5,.95],[DEY_R,.7]])if(v>b&&biomeHere(x+Math.cos(a)*r,z+Math.sin(a)*r)==='moor')b=v;}return b;}
function deerEyesOn(m){const H=m.f&&m.f.head;if(!H)return null;const E=[];H.traverse(o=>{if(o.isMesh&&o.material&&o.material.isMeshBasicMaterial&&!o.material.transparent&&Math.abs(o.position.x)>.05&&E.length<2)E.push(o);});if(!E.length)return null;
  if(!deyTex){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.16,'rgba(255,255,255,.85)');r.addColorStop(.34,'rgba(255,255,255,.26)');r.addColorStop(.7,'rgba(255,255,255,.05)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);deyTex=new THREE.CanvasTexture(c);}
  const mt=new THREE.SpriteMaterial({map:deyTex,color:DEY_C,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),L=[];
  for(const o of E){const p=new V3();o.updateMatrix();p.setFromMatrixPosition(o.matrix);let q=o.parent;while(q&&q!==H){q.updateMatrix();p.applyMatrix4(q.matrix);q=q.parent;}const s=new THREE.Sprite(mt);s.position.set(p.x*1.3,p.y+.005,p.z+.03);s.scale.setScalar(.25);s.renderOrder=4;s.raycast=()=>{};H.add(s);L.push(s);}
  return m.dey={L,mt,k:0,p:_gfR()*9};}
function deerEyesOff(m){const D=m.dey;if(!D)return;for(const s of D.L)if(s.parent)s.parent.remove(s);D.mt.dispose();m.dey=null;}
let deyT=0;
function deerEyesTick(dt){const on=typeof MEGA!=='undefined'&&MEGA.lvl>=1&&!P.inDun;deyT-=dt;const ck=deyT<=0;if(ck)deyT=.6;
  for(const m of mobs){if(m.type!=='poro')continue;if(ck)m.deyW=on&&!m.dead&&isNight()&&m.f.g.visible&&dist2(P.pos.x,P.pos.z,m.pos.x,m.pos.z)<90*90?deerMoor(m.pos.x,m.pos.z):0;const w=m.dead||!on?0:m.deyW||0;let D=m.dey;if(!D){if(w<=0)continue;D=deerEyesOn(m);if(!D){m.deyW=0;continue;}}
    D.k+=(w-D.k)*kExp(w>D.k?.9:2.4,dt);if(D.k<.01&&w<=0){deerEyesOff(m);continue;}const bl=Math.sin(playTime*.9+D.p)>.985?.1:1;D.mt.opacity=D.k*bl*(.82+.12*Math.sin(playTime*2.1+D.p));}}
