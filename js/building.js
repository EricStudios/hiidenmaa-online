/* Hiidenmaa – building.js
   Rakentamisen haamu, kohdistus ruudukkoon, sijoituksen tarkistus, purku */
'use strict';

/* ---------------- BUILDING ---------------- */
let buildSel=null,buildRot=0,buildPose=0,ghost=null,ghostOk=false,ghostPos=null;
const poseOf=t=>{const d=PIECES[t];return d&&(d.flip||d.poses)?buildPose%(d.poses||4):0;};
// Shift+R: kolmion/vinoseinän asento (normaali, peilattu, ylösalaisin, ylösalaisin peilattu).
// Rakennustila = vasara kädessä ja rakennusosa valittuna. R, Shift+R, G, H, Q/Z toimivat (ja ilmoittavat) vain silloin (v0.79).
function isBuilding(){const w=equipped('weapon');return !!(buildSel&&w&&w.id==='vasara');}
function cyclePose(){const d=buildSel&&PIECES[buildSel];if(!d||!(d.flip||d.poses)){msg('Asento vaihtuu kolmiolla, vinoseinällä, palkilla ja portailla.');return;}const n=d.poses||4;buildPose=(buildPose+1)%n;setBuildSel(buildSel);msg(`Asento ${buildPose%n+1}/${n}`);}
const raycaster=new THREE.Raycaster();
function setBuildSel(t){buildSel=t;if(ghost){scene.remove(ghost);ghost=null;}if(typeof gridHelper!=='undefined'&&gridHelper)gridHelper.visible=false;if(t){ghost=buildPieceMesh(t,poseOf(t));ghost.traverse(m=>{if(m.isMesh){m.material=MAT.ghostOk;m.castShadow=false;m.receiveShadow=false;}});scene.add(ghost);}}
function camRay(){const o=camera.position.clone(),d=new V3();camera.getWorldDirection(d);return{o,d};}
function marchTerrain(o,d,max){if(P.inDun){if(!P.realm||d.y>-.02)return null;const t=(DUN.y-o.y)/d.y;return t>0&&t<max?t:null;}   /* v1.99: ulottuvuudessa tähdätään tasaiseen lattiaan (työpenkki) */
  let prev=0;for(let t=0;t<max;t+=.25){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t;if(y<terrainH(x,z)){let a=prev,b=t;for(let i=0;i<8;i++){const m=(a+b)/2;if(o.y+d.y*m<terrainH(o.x+d.x*m,o.z+d.z*m))b=m;else a=m;}return b;}prev=t;}return null;}
function camRayPoint(max){const {o,d}=camRay();let t=marchTerrain(o,d,max);raycaster.set(o,d);raycaster.far=max;const hits=raycaster.intersectObjects(pieceRoots.concat(statics.children),true);if(hits.length&&(t===null||hits[0].distance<t))t=hits[0].distance;if(t===null)t=max;return o.addScaledVector(d,t);}
/* v4.65 käyttäjä: istutus, lapio, kuokka ja pakki tulevat juuri siihen kohtaan, johon katsot. Palauttaa osuman {x,y,z,p,ny} (p = rakennusosa, ny = pinnan
   normaalin y) tai null, jos katse ei osu maahan tai rakennelmaan AIM_R m päässä pelaajasta (ennen camRayPoint(6) antoi ilmassa olevan pisteen). */
const AIM_R=5;
function aimGround(R=AIM_R){const {o,d}=camRay(),max=camDist+R+3;let t=marchTerrain(o,d,max),p=null,ny=1;raycaster.set(o,d);raycaster.far=t===null?max:t;const H=raycaster.intersectObjects(pieceRoots,true);
  for(const h of H){if(!h.face)continue;const own=h.object.userData.piece;if(!own)continue;ny=h.face.normal.clone().transformDirection(h.object.matrixWorld).y;t=h.distance;p=own;break;}
  if(t===null)return null;const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t;return dist2(x,z,P.pos.x,P.pos.z)>R*R?null:{x,y,z,p,ny};}
function buildRaycast(){
  const {o,d}=camRay();const max=camDist+8;
  raycaster.set(o,d);raycaster.far=max;const hits=raycaster.intersectObjects(pieceRoots,true);
  const tt=marchTerrain(o,d,max);let res=null;
  if(hits.length&&(tt===null||hits[0].distance<tt+1)){const h=hits[0];const n=h.face.normal.clone().transformDirection(h.object.matrixWorld);let p=h.object;while(p&&!p.userData.piece)p=p.parent;res={pt:h.point,n,piece:h.object.userData.piece};}
  else if(tt!==null){res={pt:o.clone().addScaledVector(d,tt),n:new V3(0,1,0),piece:null};}
  return res;
}
// Kohdistustilat (vaihto G): ruudukko (G = 2,5 m), 1 m ruudukko, puoliruudukko, 3D (vaaka- ja pystyruudukko), vapaa, reunajatko.
// Ruudukkotiloissa kaikki osat kohdistuvat: lattiat ruutujen keskelle, seinät reunoille, pylväät kulmiin, muut ruudun keskelle.
// v4.65 käyttäjä: oletus reuna, toisena jatko; järjestys yleisimmästä harvinaisimpaan. SNAP_INFO = selitys G-palkissa (#snapBar).
const SNAP_NAMES=['reuna','jatko','ruudukko','puoli','1 m','3D','vapaa'];   // v2.13 jatko: tikkaat/portaat alemman jatkoksi laajalta (muut osat kuten ruudukko)
const SNAP_INFO={reuna:['Osa tarttuu katsomasi osan reunaan, päätyyn tai päälle. Tyhjällä maalla ruudukkoon.','talot, lattiat, seinät – lähes kaikki'],
  jatko:['Portaat, tikkaat ja katot jatkuvat edellisestä osasta itsestään.','portaikot, tikkaat, pitkät katot'],ruudukko:['Osat ruutujen keskelle ja reunoille.','suorat, tasakokoiset talot'],
  puoli:['Kuten ruudukko, mutta puolen ruudun askelin.','kalusteet, väliseinät'],'1 m':['Tasan metrin askelin.','aidat, polut, pylväsrivit'],
  '3D':['Myös korkeus portaittain. Nosta ja laske haamua.','ylemmät kerrokset, tornit'],vapaa:['Ei kohdistusta: osa menee juuri tähtäämääsi kohtaan.','koristeet, luonnollinen asettelu']};
let snapMode=0,ghostRot=0,gridHelper=null,gridDiv=0,gridHelper2=null,gridV=null;
// Pystykohdistus (H): auto, pysty (korkeus .65 m:n portain, Q/Z nostaa/laskee) ja 3D (myös seuraava kerros näkyy ruudukkona).
const VNAMES=['auto','pysty','3D'],VSTEP=WH/4;let vMode=0,buildLift=0;
function cycleVMode(){vMode=(vMode+1)%3;buildLift=0;msg(`Pystykohdistus: ${VNAMES[vMode]}${vMode?' (Q nostaa, Z laskee)':''}`);}
function liftBuild(d){if(!vMode&&SNAP_NAMES[snapMode]!=='3D')return;buildLift=clamp(buildLift+d,-8,12);}
function cycleSnap(d=1){snapMode=(snapMode+d+SNAP_NAMES.length)%SNAP_NAMES.length;snapBarShow();}
/* v4.65 G-palkki: kaikki tilat rivissä, valittu korostettuna, selitys ja mihin se sopii. Häipyy itsestään SNAP_BAR_T s:ssa. */
const SNAP_BAR_T=4.5;let snapBarT=null;
function snapBarShow(t=SNAP_BAR_T){let e=document.getElementById('snapBar');if(!e){e=document.createElement('div');e.id='snapBar';document.getElementById('hud').appendChild(e);}
  const n=SNAP_NAMES[snapMode],I=SNAP_INFO[n],mob=typeof MOB!=='undefined'&&MOB.on,kb=k=>mob?'':`<span class="kb">${keyLabel(BIND[k])}</span>`;
  e.innerHTML=`<div class="sbR">${kb('snap')}${SNAP_NAMES.map((x,i)=>`<i class="${i===snapMode?'on':''}">${x}</i>`).join('')}</div><div class="sbT">${I[0]}${n==='3D'&&!mob?` ${kb('up')} ylös ${kb('down')} alas.`:''}</div><div class="sbS">Sopii: ${I[1]}</div>`;
  e.classList.add('on');clearTimeout(snapBarT);snapBarT=setTimeout(()=>e.classList.remove('on'),t*1000);}
// Läpinäkyvä ruudukko haamun ympärillä (ruudukko- ja puolitilassa).
function updateGrid(on,cx,y,cz){const mode=SNAP_NAMES[snapMode],m1=mode==='1 m',m3=mode==='3D',div=m1?25:mode==='puoli'?20:10;
  // 3D-tilassa näkyvä 3D-hila haamun ympärillä (v0.69 selkeämmäksi): pystytolpat jokaisessa ruudukon kulmassa (7 × 7, kaksi kerrosta korkeita)
  // ja vaakaruudukot puolen kerroksen välein (WH/2) kahteen kerrokseen asti. Hila kohdistuu samaan ruudukkoon kuin lattiaruudukko.
  if(on&&m3&&!gridV){const pts=[],N=3,H=2*WH;for(let i=-N;i<=N;i++)for(let j=-N;j<=N;j++)pts.push(i*G,0,j*G,i*G,H,j*G);
    for(let l=1;l<=4;l++){const yy=l*WH/2;for(let i=-N;i<=N;i++){pts.push(-N*G,yy,i*G,N*G,yy,i*G);pts.push(i*G,yy,-N*G,i*G,yy,N*G);}}
    const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));gridV=new THREE.LineSegments(gg,new THREE.LineBasicMaterial({color:0x9fe3ff,transparent:true,opacity:.5,depthWrite:false}));gridV.renderOrder=3;scene.add(gridV);}
  if(gridV){gridV.visible=on&&m3;if(gridV.visible)gridV.position.set(cx,y+.03,cz);}
  if(on&&(vMode===2||m3)&&!gridHelper2){gridHelper2=new THREE.GridHelper(10*G,10,0xbfe6ff,0xbfe6ff);gridHelper2.material=new THREE.LineBasicMaterial({color:0xbfe6ff,transparent:true,opacity:.45,depthWrite:false});scene.add(gridHelper2);}
  if(gridHelper2){gridHelper2.visible=on&&(vMode===2||m3);if(gridHelper2.visible)gridHelper2.position.set(cx,y+WH+.04,cz);}
  if(on&&(!gridHelper||gridDiv!==div)){if(gridHelper){scene.remove(gridHelper);gridHelper.geometry.dispose();}
    gridHelper=new THREE.GridHelper(m1?25:10*G,div,0xffffff,0xffffff);gridHelper.material=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.42,depthWrite:false});gridDiv=div;scene.add(gridHelper);}
  if(gridHelper){gridHelper.visible=on;if(on)gridHelper.position.set(cx,y+.04,cz);}}
const isFloor=p=>{const b=bt(p.t);return b==='lattia'||b==='tervaslattia';};
// Yleinen reunakohdistus kaikille osille ja kaikissa G-tiloissa. Kohteen muoto = sen törmäyslaatikoiden yhteinen rajaus.
// Osumakohdasta päätellään alue:
//  • YLÄOSA (yläpinta tai sivun ylin kaista, 30 % korkeudesta, 0,12–0,5 m): uusi osa kohteen päälle. Suunta (dx,dz) = keskelle,
//    reunalle tai kulmaan: yläpinnalla osumakohdasta, sivulta katsottaessa katsottu sivu + vasen/oikea yläkulma.
//  • PÄÄTY (pitkän ohuen osan pääty tai sivun uloin 15 %): seinä/palkki jatkuu samaan linjaan.
//  • SIVU (vain reuna-tilassa): viereen ulospäin.
// Sijoitus akseleittain kokoeron mukaan: molemmat ohuita (alle 0,4 m) → keskitetty; ohut kohde isomman alla → kohteen
// keskilinja osan reunalle; ohut osa isomman päällä → osa kohteen reunalle/kulmaan; muuten reunat tasan.
// Lattia/katto ohuen kohteen päällä seuraa ruudukkoa: ruudukkoviivalla oleva pylväs/seinä → lattia katsotulle puolelle.
// Ruudukkotiloissa lattian yläpinta jätetään tavalliselle ruudukolle (reuna-tilassa myös lattiat kohdistuvat).
const THIN=.4,isFloorT=t=>{const b=bt(t);return b==='lattia'||b==='tervaslattia';};
function unionBox(bs){const u={minX:1e9,maxX:-1e9,minY:1e9,maxY:-1e9,minZ:1e9,maxZ:-1e9};for(const b of bs){u.minX=Math.min(u.minX,b.minX);u.maxX=Math.max(u.maxX,b.maxX);u.minY=Math.min(u.minY,b.minY);u.maxY=Math.max(u.maxY,b.maxY);u.minZ=Math.min(u.minZ,b.minZ);u.maxZ=Math.max(u.maxZ,b.maxZ);}return u;}
// Lähimmän lattian ruudukko (ox,oz) kohteen ympäriltä, jotta lattiat asettuvat samaan ruudukkoon kuin muu rakennus.
function gridOrigin(x,z){let best=null,bd=(3*G)**2;for(const p of pieces){if(!isFloor(p)||p.rot%2)continue;const d=dist2(p.x,p.z,x,z);if(d<bd){bd=d;best=p;}}return best?[best.x-G/2,best.z-G/2]:[0,0];}
function smartSnap(t,rot,pose,hit,strict,gcell){
  const T=hit.piece,TD=PIECES[T.t],tb=bt(T.t),def=PIECES[t];
  if(T.rot%2||TD.roof||/^portaat|tikkaat/.test(tb))return null;
  const tFloor=isFloorT(T.t),nFloor=isFloorT(t);if(!strict&&tFloor)return null;
  const tWall=TD.snap==='wall',nWall=def.snap==='wall',gridN=def.snap==='floor'||def.snap==='cell';
  const B=unionBox(worldBoxes(T.t,T.x,T.y,T.z,T.rot,T.f||0)),cx=(B.minX+B.maxX)/2,cz=(B.minZ+B.maxZ)/2,hx=(B.maxX-B.minX)/2,hz=(B.maxZ-B.minZ)/2,H=B.maxY-B.minY;
  const pt=hit.pt,n=hit.n,band=clamp(H*.3,.12,.5),u=(pt.x-cx)/Math.max(hx,.05),v=(pt.z-cz)/Math.max(hz,.05),dz0=h=>Math.max(.35,.12/Math.max(h,.05));
  const elong=Math.max(hx,hz)>=THIN&&Math.min(hx,hz)<THIN;
  let region=null,dx=0,dz=0,ax=null,s=0,ea=null,eg=0;
  if(n.y>.6){region='top';dx=Math.abs(u)>dz0(hx)?Math.sign(u):0;dz=Math.abs(v)>dz0(hz)?Math.sign(v):0;
    if(nWall&&tFloor&&!dx&&!dz){if(Math.abs(u)>Math.abs(v))dx=Math.sign(u)||1;else dz=Math.sign(v)||1;}}
  else if(Math.abs(n.y)<.5){ax=Math.abs(n.x)>Math.abs(n.z)?'x':'z';s=Math.sign(ax==='x'?n.x:n.z)||1;
    const a=ax==='x'?v:u,th=ax==='x'?hz:hx,hT=ax==='x'?hx:hz;
    if(H>=.35&&pt.y>B.maxY-band){region='top';const dt=Math.abs(a)>.4?Math.sign(a):0;if(ax==='x'){dx=s;dz=dt;}else{dz=s;dx=dt;}}
    else if(elong&&th<THIN&&hT>=THIN){region='end';ea=ax;eg=s;}
    else if(elong&&th>=THIN&&Math.abs(a)>.7){region='end';ea=ax==='x'?'z':'x';eg=Math.sign(a);}
    else if(strict)region='side';}
  if(!region||(region==='end'&&!nWall&&!strict))return null;
  // Seinät ja palkit: seinän päälle/jatkoksi samaan suuntaan, muuten katsotun reunan suuntaisesti.
  if(nWall){if(tWall)rot=T.rot;else if(region==='top'){if(ax)rot=ax==='x'?2:0;else if(dx&&!dz)rot=2;else if(dz&&!dx)rot=0;else if(dx&&dz)rot=Math.abs(u)>Math.abs(v)?2:0;}
    else if(region==='side')rot=ax==='x'?2:0;}
  if(rot%2)return null;
  if(nWall&&tWall&&region==='side')return null;
  const NB=unionBox(worldBoxes(t,0,0,0,rot,pose)),nhx=(NB.maxX-NB.minX)/2,nhz=(NB.maxZ-NB.minZ)/2,ncx=(NB.minX+NB.maxX)/2,ncz=(NB.minZ+NB.maxZ)/2,nb=nFloor||def.roof?0:NB.minY;
  const [ox,oz]=gridOrigin(cx,cz),frac=(c,o)=>(((c-o)/G)%1+1)%1;
  // Siirtymä kohteen keskeltä yhdellä akselilla (hT kohteen ja nh uuden osan puolikas, d suunta, po osuman puoli).
  const off=(hT,nh,d,c,o,po,axis)=>{
    if(gridN&&hT<THIN&&nh>=THIN){const f=frac(c,o);if(f<.12||f>.88)return(d||Math.sign(po)||1)*nh;if(Math.abs(f-.5)<.12)return 0;return d*nh;}
    if(hT<THIN&&nh<THIN)return 0;if(hT<THIN)return d*nh;if(nh<THIN)return d*hT;
    if(gridN&&!strict&&Math.abs(hT-nh)>.05)return gcell(axis)-c;return d*(hT-nh);};
  let x,y,z;
  if(region==='top'){
    if(nFloor&&tFloor&&n.y>.6&&(dx||dz)){if(dx&&dz){if(Math.abs(u)>Math.abs(v))dz=0;else dx=0;}x=cx+dx*(hx+nhx);z=cz+dz*(hz+nhz);y=T.y;}
    else{x=cx+off(hx,nhx,dx,cx,ox,pt.x-cx,'x');z=cz+off(hz,nhz,dz,cz,oz,pt.z-cz,'z');y=B.maxY-nb;}}
  else{const yb=tFloor?B.maxY:B.minY;y=yb-nb;
    if(region==='end'){const h=ea==='x'?hx:hz,nh=ea==='x'?nhx:nhz,o=nWall||nh>=THIN?eg*(h+nh):eg*h;
      if(ea==='x'){x=cx+o;z=cz+off(hz,nhz,0,cz,oz,pt.z-cz,'z');}else{z=cz+o;x=cx+off(hx,nhx,0,cx,ox,pt.x-cx,'x');}}
    else{const hT=ax==='x'?hx:hz,nh=ax==='x'?nhx:nhz,o=gridN&&hT<THIN&&nh>=THIN?s*nh:nh<THIN&&hT>=THIN?s*hT:s*(hT+nh);
      if(ax==='x'){x=cx+o;z=cz+off(hz,nhz,0,cz,oz,pt.z-cz,'z');}else{z=cz+o;x=cx+off(hx,nhx,0,cx,ox,pt.x-cx,'x');}}}
  return{x:x-ncx,y,z:z-ncz,rot};}
/* v2.13 JATKO: tikkaat ja portaat (raput, portaikko, kiviversiot) napsahtavat alemman saman perheen kappaleen yläpään jatkoksi.
   Automaattinen kaikissa tiloissa, kun tähtäät alle 1,3 m päähän yläpäästä; JATKO-tilassa (G) haku 3 m. Jatko kopioi alemman kulman
   (asento) ja suunnan, kun kohde vaihtuu; Shift+R vaihtaa kulmaa, R portailla 90° kerrallaan: suoraan / käännös (tasanne yläpään taakse,
   seuraava sivulle) / U-käännös (paluuportaat viereiseen ruutuun, puoli tähtäyksen mukaan). Tasanteeksi lisätään lattia itse. */
const JFAM=t=>{const b=bt(t);return b==='tikkaat'?'lad':b==='portaat'||b==='portaat_ontelo'?'stair':null;};
const JK={tgt:null,desc:'',t:-9};
function jRise(t,f){return bt(t)==='portaat_ontelo'?stairGeom(f%3).rise:WH;}
function jRun(t,f){const b=bt(t);return b==='tikkaat'?ladRun(f):b==='portaat'?G:stairGeom(f%3).run;}
function jRot(lx,lz,rot){const a=rot*Math.PI/4,c=Math.cos(a),s=Math.sin(a);return[lx*c+lz*s,-lx*s+lz*c];}
// yläpää: tikkailla yläpään keskikohta, portailla ylimmän reunan keskikohta
function jTop(p){const f=p.f||0,r=jRun(p.t,f),[ex,ez]=jRot(0,JFAM(p.t)==='lad'?-r:G/2-r,p.rot);return{x:p.x+ex,y:p.y+jRise(p.t,f),z:p.z+ez};}
function jPlace(p,t,f,rot,side){const E=jTop(p);if(JFAM(t)==='lad')return{x:E.x,y:E.y,z:E.z,d:'tikkaat jatkuvat'};
  const rel=((rot-p.rot)%8+8)%8;if(rel%2)return null;
  if(!rel){const[bx,bz]=jRot(0,G/2,rot);return{x:E.x-bx,y:E.y,z:E.z-bz,d:'suoraan'};}
  const[lx,lz]=jRot(0,-G/2,p.rot),Lx=E.x+lx,Lz=E.z+lz,[ax,az]=jRot(0,-G,rot);
  if(rel===2||rel===6)return{x:Lx+ax,y:E.y,z:Lz+az,d:'käännös 90° – lisää tasanteeksi lattia'};
  const[sx,sz]=jRot(side*G,0,p.rot);return{x:Lx+sx+ax,y:E.y,z:Lz+sz+az,d:'U-käännös – lisää tasanteeksi 2 lattiaa'};}
/* v3.85 KATON JATKO: kattoon tähdätessä uusi katto viereiseen ruutuun (katsottu sivu) niin, että yhteinen reuna on samalla korkeudella:
   sivulle samaan tasoon, yläreunasta ylös (sama suunta) tai harjaksi (vastakkainen), alareunasta alas. Korkeus ja kelpaavat kierrot
   lasketaan pintojen korkeudesta reunan kolmessa pisteessä (roofSurf). Käyttäjän kierto ensin; jatko-tilassa (G) muuten sopivin kierto. */
function roofSurf(t,lx,lz){const b=bt(t),r=roofRise(t);if(b==='harjakatto')return G/2-Math.abs(lz);if(b==='katto'||b==='katto_loiva')return r*(G/2-lz)/G;return roofCornerH(lx,lz,r,b.indexOf('sisa')>0);}
function roofHW(px,pz,t,rot,wx,wz){const a=rot*Math.PI/4,c=Math.cos(a),s=Math.sin(a),dx=wx-px,dz=wz-pz;return roofSurf(t,dx*c-dz*s,dx*s+dz*c);}
function roofJatko(t,hit,rot,auto){const T=hit.piece;if(!T||!PIECES[T.t]||!PIECES[T.t].roof||!PIECES[t].roof||T.rot%2)return null;
  const dx=hit.pt.x-T.x,dz=hit.pt.z-T.z,ax=Math.abs(dx)>=Math.abs(dz),sx=ax?Math.sign(dx)||1:0,sz=ax?0:Math.sign(dz)||1,Nx=T.x+sx*G,Nz=T.z+sz*G;
  const ks=[-.45,0,.45].map(k=>[T.x+sx*G/2+(ax?0:k*G),T.z+sz*G/2+(ax?k*G:0)]),hT=ks.map(([x,z])=>T.y+roofHW(T.x,T.z,T.t,T.rot,x,z));
  const fit=r=>{const d=ks.map(([x,z],i)=>hT[i]-roofHW(Nx,Nz,t,r,x,z)),m=(d[0]+d[1]+d[2])/3;return{r,y:m,err:Math.max(...d.map(v=>Math.abs(v-m)))};};
  const n8=r=>((r%8)+8)%8,order=[rot,...(auto?[T.rot,T.rot+4,T.rot+2,T.rot+6]:[])].map(n8);let f=null;
  for(const r of order){if(r%2)continue;const q=fit(r);if(q.err<.05){f=q;break;}}
  if(!f){if(rot%2)return null;f={r:rot,y:T.y};}if(roofAt(Nx,f.y,Nz))return null;
  const up=f.y>T.y+.05?'ylös':f.y<T.y-.05?'alas':n8(f.r-T.rot)===4?((hT[0]+hT[1]+hT[2])/3>T.y+.1?'harjaksi':'laaksoksi'):'samaan tasoon';return{x:Nx,y:f.y,z:Nz,rot:f.r,d:'katto jatkuu '+up};}
function jFree(p,fam){const E=jTop(p);return !pieces.some(q=>q!==p&&JFAM(q.t)===fam&&Math.abs(q.y-E.y)<.3&&dist2(q.x,q.z,E.x,E.z)<(fam==='lad'?.3:3)**2);}
function jatkoFind(t,hit,wide){const fam=JFAM(t);if(!fam)return null;let best=null,bd=(wide?3:1.3)**2;
  for(const p of pieces){if(JFAM(p.t)!==fam)continue;const E=jTop(p),d=(E.x-hit.pt.x)**2+.5*(E.y-hit.pt.y)**2+(E.z-hit.pt.z)**2;if(d<bd&&jFree(p,fam)){bd=d;best=p;}}
  return best;}
// v2.13 tikkaat seinään: seinän pintaa tähdätessä tikkaat asettuvat pinnan eteen seinän alareunaan, yläpää seinää vasten (kulman mukaan)
function ladderWall(t,hit,pose,free){const T=hit.piece;if(!T||JFAM(t)!=='lad'||Math.abs(hit.n.y)>.5||T.rot%2||PIECES[T.t].snap!=='wall'||JFAM(T.t))return null;
  const B=unionBox(worldBoxes(T.t,T.x,T.y,T.z,T.rot,T.f||0)),ax=Math.abs(hit.n.x)>Math.abs(hit.n.z),s=Math.sign(ax?hit.n.x:hit.n.z)||1,ht=ax?(B.maxX-B.minX)/2:(B.maxZ-B.minZ)/2;
  if((ax?(B.maxZ-B.minZ):(B.maxX-B.minX))<.8||B.maxY-B.minY<1.5)return null;const off=ht+.06+ladRun(pose),cx=(B.minX+B.maxX)/2,cz=(B.minZ+B.maxZ)/2;
  const rot=ax?(s>0?2:6):(s>0?0:4),along=free?(ax?hit.pt.z:hit.pt.x):(ax?cz:cx);return{x:ax?cx+s*off:along,z:ax?along:cz+s*off,y:B.minY,rot};}
/* v2.82 SEINÄSOIHDUN KOHDISTUS G:N MUKAAN (käyttäjä): seinäpinnalla paikka liikkuu vain seinän suuntaisesti (t) ja pystyyn.
   ruudukko/jatko: seinäosan keskelle soihtukorkeudelle (hc = alareuna + 60 % korkeudesta, 0,8–1,9 m); puoli: neljännekset + 0,5 m korkeus
   seinän alareunasta; 1 m: maailman 1 m ruudukko seinää pitkin + 0,5 m korkeus; 3D: 0,25 m molemmat; reuna: lähin reuna (0,2 m sisään),
   korkeus hc; vapaa: tähtäyspiste (ennen aina). Paikka pysyy seinäosan sisällä. y = soihdun kiinnityskohta − 0,35 (kuten ennen). */
function wallMountSnap(hit,rot,mode){const a=rot*Math.PI/4,nx=Math.sin(a),nz=Math.cos(a),tx=Math.cos(a),tz=-Math.sin(a),T=hit.piece;
  const B=unionBox(worldBoxes(T.t,T.x,T.y,T.z,T.rot,T.f||0)),cx=(B.minX+B.maxX)/2,cz=(B.minZ+B.maxZ)/2,H=B.maxY-B.minY;
  const half=Math.max(.05,Math.abs(tx)*(B.maxX-B.minX)/2+Math.abs(tz)*(B.maxZ-B.minZ)/2-.15),sh=(hit.pt.x-cx)*tx+(hit.pt.z-cz)*tz,hc=B.minY+clamp(H*.6,.8,1.9);
  let sv=sh,yv=hit.pt.y;
  if(mode==='ruudukko'||mode==='jatko'){sv=0;yv=hc;}
  else if(mode==='puoli'){const q=G/4;sv=Math.round(sh/q)*q;yv=B.minY+Math.round((hit.pt.y-B.minY)/.5)*.5;}
  else if(mode==='1 m'){const w=cx*tx+cz*tz,abs=w+sh;sv=Math.round(abs)-w;yv=Math.round(hit.pt.y*2)/2;}
  else if(mode==='3D'){sv=Math.round(sh*4)/4;yv=Math.round(hit.pt.y*4)/4;}
  else if(mode==='reuna'){sv=Math.abs(sh)<half*.4?0:sh<0?-half:half;yv=hc;}   /* v4.65 oletustila: myös keskelle */
  sv=clamp(sv,-half,half);yv=clamp(yv,B.minY+.45,B.maxY-.1);
  return {x:hit.pt.x+tx*(sv-sh)+nx*.02,z:hit.pt.z+tz*(sv-sh)+nz*.02,y:yv-.35};}
function updateGhost(){
  if(!ghost){updateGrid(false);return;}const hit=buildRaycast();
  if(!hit||dist2(hit.pt.x,hit.pt.z,P.pos.x,P.pos.z)>9*9){ghost.visible=false;ghostPos=null;updateGrid(false);return;}
  ghost.visible=true;const t=buildSel,def=PIECES[t],hx=hit.pt.x,hz=hit.pt.z,mode0=SNAP_NAMES[snapMode],mode=mode0==='jatko'?'ruudukko':mode0,hf=mode==='puoli',m1=mode==='1 m',m3=mode==='3D',r1=v=>Math.round(v);let x,y,z,rot=buildRot,ox=0,oz=0,yAlign=null;
  // Maahan tähdätessä viereinen lattia määrää ruudukon paikan ja korkeuden.
  if(!hit.piece){let best=null,bd=(1.6*G)**2;for(const p of pieces){if(!isFloor(p))continue;const d=dist2(p.x,p.z,hx,hz);if(d<bd&&Math.abs(terrainH(hx,hz)-p.y)<1.6){bd=d;best=p;}}if(best){ox=best.x-G/2;oz=best.z-G/2;yAlign=best.y;}}
  else if(isFloor(hit.piece)){ox=hit.piece.x-G/2;oz=hit.piece.z-G/2;}
  else{[ox,oz]=gridOrigin(hx,hz);}   // v3.85 seinään/kalusteeseen tähdätessä lähimmän lattian ruudukko (ennen maailman origo)
  const cell=(v,o)=>Math.floor((v-o)/G)*G+G/2+o,edge=(v,o)=>Math.round((v-o)/G)*G+o,half=(v,o)=>Math.round((v-o)/(G/2))*(G/2)+o,fr=v=>Math.round(v*4)/4;
  const baseY=hit.n.y>.6?hit.pt.y:(hit.piece?hit.piece.y:hit.pt.y);
  const gcell=a=>{const v=a==='x'?hx:hz,o=a==='x'?ox:oz;return m1?r1(v):hf?half(v,o):cell(v,o);};
  // v1.41: seinäsoihtu kiinnittyy osuman pystypintaan (normaali → kierto 45° portaissa), muuten paikka ei kelpaa
  if(def.wallMount){const okW=hit.piece&&Math.abs(hit.n.y)<.5;if(okW){rot=((Math.round(Math.atan2(hit.n.x,hit.n.z)/(Math.PI/4))%8)+8)%8;const wp=wallMountSnap(hit,rot,mode0);x=wp.x;z=wp.z;y=wp.y;}else{x=hx;z=hz;y=hit.pt.y;}
    ghost.position.set(x,y,z);ghost.rotation.y=rot*Math.PI/4;ghostPos={x,y,z};ghostRot=rot;ghostOk=okW&&validPlace(t,x,y,z,rot,0);if(!okW)lastInvalid='Seinäsoihtu kiinnitetään seinään – tähtää seinään.';
    const mw=ghostOk?MAT.ghostOk:MAT.ghostBad;ghost.traverse(o=>{if(o.isMesh)o.material=mw;});updateGrid(false);return;}
  // v2.13 jatko (tikkaat, portaat): kohteen vaihtuessa kopioidaan alemman suunta ja kulma
  const jt=P.inDun?null:jatkoFind(t,hit,mode0==='jatko');let jp=null;
  if(jt){if(JK.tgt!==jt){JK.tgt=jt;buildRot=rot=jt.rot;if(bt(jt.t)===bt(t)&&def.poses&&poseOf(t)!==(jt.f||0)){buildPose=jt.f||0;setBuildSel(t);ghost.visible=true;}}
    const E=jTop(jt),[sx,sz]=jRot(1,0,jt.rot),side=Math.sign((hx-E.x)*sx+(hz-E.z)*sz)||1;jp=jPlace(jt,t,poseOf(t),rot,side);if(jp)JK.desc=jp.d;}
  else JK.tgt=null;
  const rj=!jp&&!P.inDun&&def.roof&&hit.piece&&mode!=='vapaa'?roofJatko(t,hit,rot,mode0==='jatko'):null;if(rj){JK.tgt=hit.piece;JK.desc=rj.d;}
  const lw=!jp&&!rj&&hit.piece?ladderWall(t,hit,poseOf(t),mode==='vapaa'):null;
  const es=!jp&&!rj&&!lw&&hit.piece&&mode!=='vapaa'?smartSnap(t,rot,poseOf(t),hit,mode==='reuna'||(mode0==='jatko'&&isFloorT(t)&&isFloorT(hit.piece.t)),gcell):null;
  /* v4.65 reuna: kaluste lattialla seinää vasten kuten ruudukkotilassa (muuten lattian reuna olisi seinän sisällä) */
  if(es&&mode==='reuna'&&hit.piece&&isFloor(hit.piece)&&def.snap!=='wall'&&def.snap!=='floor'&&!def.col&&!def.roof&&!def.water&&!P.inDun){const fw=furnWallSnap(t,rot,poseOf(t),cell(hx,ox),es.y,cell(hz,oz),hx,hz);if(fw){es.x=fw.x;es.z=fw.z;}}
  if(jp){x=jp.x;z=jp.z;y=jp.y;}
  else if(rj){x=rj.x;z=rj.z;y=rj.y;rot=rj.rot;}
  else if(lw){x=lw.x;z=lw.z;y=lw.y;rot=lw.rot;}
  else if(es){x=es.x;z=es.z;y=es.y;if(es.rot!==undefined)rot=es.rot;}
  else if(mode==='vapaa'){x=fr(hx);z=fr(hz);y=hit.piece?baseY:def.snap==='floor'?Math.round(baseY*4)/4+.1:def.snap==='cell'?baseY:terrainH(x,z);}
  else if(def.snap==='floor'||def.snap==='cell'){x=m1?r1(hx):hf?half(hx,ox):cell(hx,ox);z=m1?r1(hz):hf?half(hz,oz):cell(hz,oz);
    y=hit.piece?baseY:def.snap==='floor'?(yAlign!==null?yAlign:Math.round(baseY*4)/4+.1):baseY;}
  else if(def.snap==='wall'){const diag=rot%2===1,alongX=!diag&&((rot>>1)&1)===0;
    if(m1){x=r1(hx);z=r1(hz);}
    else if(hf){x=half(hx,ox);z=half(hz,oz);}
    else if(diag){x=cell(hx,ox);z=cell(hz,oz);}
    else if(alongX){x=def.span2?edge(hx,ox):cell(hx,ox);z=edge(hz,oz);}
    else{x=edge(hx,ox);z=def.span2?edge(hz,oz):cell(hz,oz);}
    y=hit.piece?baseY:yAlign!==null?yAlign:Math.min(terrainH(x-G/2,z),terrainH(x+G/2,z),terrainH(x,z-G/2),terrainH(x,z+G/2))-.05;
    // Seinä ja ovi asettuvat viereisen lattian pintaan, ettei aukko jää lattiaa matalammaksi.
    const fl=floorAtEdge(x,z,y);if(fl!==null)y=fl;}
  else{if(m1){x=r1(hx);z=r1(hz);}else if(hf){x=half(hx,ox);z=half(hz,oz);}else if(def.col){x=edge(hx,ox);z=edge(hz,oz);}else{const pn=hit.piece&&Math.abs(hit.n.y)<.5?.3:0;x=cell(hx+hit.n.x*pn,ox);z=cell(hz+hit.n.z*pn,oz);}y=hit.piece?baseY:terrainH(x,z);
    if((mode==='ruudukko'||mode==='reuna')&&!def.col&&!def.water&&!P.inDun){const fw=furnWallSnap(t,rot,poseOf(t),x,y,z,hx,hz);if(fw){x=fw.x;z=fw.z;}}}
  if(P.inDun&&!hit.piece){x=Math.round(hx*4)/4;z=Math.round(hz*4)/4;y=DUN.y;}   // v1.99: ulottuvuudessa vapaa sijoitus lattialle
  if(!P.inDun&&!jp&&!rj&&!lw&&(vMode||m3)){const ref=hit.piece?hit.piece.y:0;y=es?y+buildLift*VSTEP:ref+Math.round((y-ref)/VSTEP)*VSTEP+buildLift*VSTEP;}
  ghost.position.set(x,y,z);ghost.rotation.y=rot*Math.PI/4;ghostPos={x,y,z};ghostRot=rot;
  ghostOk=validPlace(t,x,y,z,rot,poseOf(t));
  const m=ghostOk?MAT.ghostOk:MAT.ghostBad;ghost.traverse(o=>{if(o.isMesh)o.material=m;});
  const step=m1?1:hf?G/2:G,go=m1?0:1;updateGrid(mode==='ruudukko'||(mode==='reuna'&&!hit.piece)||hf||m1||m3,go*ox+Math.round((x-go*ox)/step)*step,y,go*oz+Math.round((z-go*oz)/step)*step);
}
// v3.85 kaluste seinää vasten: ruudukkotilassa ruudun reunaa (≤ FW_EDGE·G) tähdätessä osa siirtyy tasan reunan seinää vasten (nurkassa molempiin).
const FW_EDGE=.32,FW_GAP=.02;
function furnWallSnap(t,rot,pose,x,y,z,hx,hz){if(rot%2)return null;const NB=unionBox(worldBoxes(t,0,0,0,rot,pose)),out={x,z,n:0};
  for(const ax of ['x','z']){const c=ax==='x'?x:z,h=ax==='x'?hx:hz,s=h>=c?1:-1,E=c+s*G/2;if(Math.abs(h-E)>FW_EDGE*G)continue;
    const o=ax==='x'?z:x;let face=null;
    for(const p of pieces){const pd=PIECES[p.t];if(!pd||pd.snap!=='wall'||bt(p.t)==='ovi'||/^tikkaat/.test(bt(p.t))||Math.abs(p.y-y)>WH)continue;
      for(const b of worldBoxes(p.t,p.x,p.y,p.z,p.rot,p.f||0)){const lo=ax==='x'?b.minX:b.minZ,hi=ax==='x'?b.maxX:b.maxZ,ol=ax==='x'?[b.minZ,b.maxZ]:[b.minX,b.maxX];
        if(b.maxY<y+.3||b.minY>y+1)continue;if(Math.min(ol[1],o+G/2)-Math.max(ol[0],o-G/2)<.3)continue;
        const f=s>0?lo:hi;if(Math.abs(f-E)>.45||Math.abs((lo+hi)/2-E)>.45)continue;if(face===null||(s>0?f<face:f>face))face=f;}}
    if(face===null)continue;const v=s>0?face-NB[ax==='x'?'maxX':'maxZ']-FW_GAP:face-NB[ax==='x'?'minX':'minZ']+FW_GAP;
    if(Math.abs(v-c)>G/2)continue;out[ax]=v;out.n++;}
  return out.n?out:null;}
function floorAtEdge(x,z,y){let best=null;for(const p of pieces){if(!isFloor(p))continue;if(Math.abs(p.y-y)>1.3)continue;if(dist2(p.x,p.z,x,z)<=(G/2+.05)**2&&(best===null||p.y>best))best=p.y;}return best;}
let lastInvalid='';
function validPlace(t,x,y,z,rot,f=0){
  const def=PIECES[t];lastInvalid='';
  /* v1.99: ulottuvuuksissa saa rakentaa vain työpenkin: lattialle, vapaaseen ruutuun (ei seinän sisään tai taakse), ei päällekkäin minkään kanssa
     (marginaali 0,15 m) ja näköyhteys pelaajasta. Hautakummussa ei rakenneta lainkaan. */
  if(P.inDun){if(!P.realm){lastInvalid='Hautakummussa ei voi rakentaa.';return false;}
    if(t!=='tyopenkki'){lastInvalid='Ulottuvuuksissa ei voi rakentaa – vain työpenkin voi asettaa.';return false;}
    if(Math.abs(y-DUN.y)>.3){lastInvalid='Työpenkki asetetaan lattialle.';return false;}
    const RB=BUILT[P.realm],G2=RB&&RB.grid;if(!G2){lastInvalid='Täällä ei voi rakentaa.';return false;}
    for(const b of worldBoxes(t,x,y,z,rot,f)){for(const [cx,cz] of [[b.minX,b.minZ],[b.maxX,b.minZ],[b.minX,b.maxZ],[b.maxX,b.maxZ],[(b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2]]){const c=rCell(G2,cx,cz);if(rWall(G2,c[0],c[1])){lastInvalid='Työpenkki ei mahdu tähän – seinä on tiellä.';return false;}}
      gridQuery((b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2,Math.max(b.maxX-b.minX,b.maxZ-b.minZ)+.5,_cl);
      for(const c of _cl){if(c.maxY<=b.minY+.05||c.minY>=b.maxY)continue;
        if(c.t==='c'){const cx=clamp(c.x,b.minX-.15,b.maxX+.15),cz=clamp(c.z,b.minZ-.15,b.maxZ+.15);if(dist2(cx,cz,c.x,c.z)<c.r*c.r){lastInvalid='Tiellä on jotain.';return false;}}
        else if(c.minX<b.maxX+.15&&c.maxX>b.minX-.15&&c.minZ<b.maxZ+.15&&c.maxZ>b.minZ-.15){lastInvalid='Työpenkki ei mahdu tähän – tiellä on seinä tai esine.';return false;}}
      const px=clamp(P.pos.x,b.minX,b.maxX),pz=clamp(P.pos.z,b.minZ,b.maxZ);if(dist2(px,pz,P.pos.x,P.pos.z)<.16){lastInvalid='Seisot tiellä.';return false;}}
    if(!losClear(P.pos.x,P.pos.y+1.3,P.pos.z,x,y+.6,z,true)){lastInvalid='Työpenkki ei mahdu tähän – seinä on tiellä.';return false;}
    if(!devFree())for(const [id,n] of Object.entries(PIECES[t].req))if(invCount(id)<n){lastInvalid=`Tarvitset: ${reqText(PIECES[t].req)}`;return false;}
    return true;}
  if(!devFree())for(const [id,n] of Object.entries(def.req))if(invCount(id)<n){lastInvalid=`Tarvitset: ${reqText(def.req)}`;return false;}
  if(!def.noBench&&!nearPiece('tyopenkki',x,z,BENCH_R)){lastInvalid=pieces.some(p=>p.t==='tyopenkki')?'Rakenna työpenkin alueelle (oranssi raja).':'Rakenna ensin työpenkki.';return false;}
  if(def.water){if(y>-.25){lastInvalid='Katiska asetetaan veteen (vähintään 0,3 m syvään).';return false;}}   // v3.06
  else if(y<-.4&&bt(t)!=='lattia'&&bt(t)!=='tervaslattia'&&!def.col){lastInvalid='Liian syvällä vedessä.';return false;}
  if(def.roof){for(const p of pieces)if(PIECES[p.t].roof&&Math.abs(p.x-x)<.1&&Math.abs(p.z-z)<.1&&Math.abs(p.y-y)<.5){lastInvalid='Paikalla on jo katto.';return false;}
    for(const b of worldBoxes(t,x,y,z,rot,f)){const px=clamp(P.pos.x,b.minX,b.maxX),pz=clamp(P.pos.z,b.minZ,b.maxZ);if(dist2(px,pz,P.pos.x,P.pos.z)<.16&&b.maxY>P.pos.y+.3&&b.minY<P.pos.y+1.8){lastInvalid='Seisot tiellä.';return false;}}
    return true;}
  // Sama osa samaan paikkaan (myös kääntämällä) on kielletty.
  for(const p of pieces)if(p.t===t&&Math.abs(p.x-x)<.3&&Math.abs(p.z-z)<.3&&Math.abs(p.y-y)<.3&&(def.snap==='floor'||def.snap==='cell'||(p.rot-rot)%4===0)){lastInvalid='Paikalla on jo sama rakennus.';return false;}
  for(const b of worldBoxes(t,x,y,z,rot,f)){const s=.2;gridQuery((b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2,Math.max(b.maxX-b.minX,b.maxZ-b.minZ),_cl);
    for(const c of _cl){const sy=Math.min(s,(b.maxY-b.minY)*.3,(c.maxY-c.minY)*.3);if(c.maxY<=b.minY+sy||c.minY>=b.maxY-sy)continue;
      if(c.t==='c'){const cx=clamp(c.x,b.minX,b.maxX),cz=clamp(c.z,b.minZ,b.maxZ);if(dist2(cx,cz,c.x,c.z)<(c.r-.05)**2){lastInvalid='Tiellä on jotain.';return false;}}
      else if(c.minX<b.maxX-s&&c.maxX>b.minX+s&&c.minZ<b.maxZ-s&&c.maxZ>b.minZ+s){lastInvalid='Päällekkäin toisen rakenteen kanssa.';return false;}}
    const px=clamp(P.pos.x,b.minX,b.maxX),pz=clamp(P.pos.z,b.minZ,b.maxZ);if(dist2(px,pz,P.pos.x,P.pos.z)<.16&&b.maxY>P.pos.y+.3&&b.minY<P.pos.y+1.8){lastInvalid='Seisot tiellä.';return false;}}
  return true;
}
function placeBuild(){
  if(!buildSel){togglePanel('build');return;}
  if(P.inDun&&(!P.realm||buildSel!=='tyopenkki')){msg(P.realm?'Ulottuvuuksissa ei voi rakentaa – vain työpenkin voi asettaa.':'Hautakummussa ei voi rakentaa.','warn');return;}   // v1.99
  if(!ghostPos||!ghost||!ghost.visible){if(P.inDun)msg('Tähtää lattiaan – työpenkki asetetaan vapaalle lattialle.','warn');return;}
  if(!ghostOk){if(typeof oddNote==='function')oddNote('bad');msg(lastInvalid||'Ei voi rakentaa tähän.','warn');return;}
  const def=PIECES[buildSel];if(def.lvl&&playerLevel()<def.lvl){msg(`${def.n} aukeaa tasolla ${def.lvl}.`,'warn');return;}   // v3.02 rakennusosan tasovaatimus
  payReq(def.req);
  if(!(typeof netBuildG==='function'&&netBuildG(buildSel,ghostPos.x,ghostPos.y,ghostPos.z,ghostRot,poseOf(buildSel))))addPiece(buildSel,ghostPos.x,ghostPos.y,ghostPos.z,ghostRot,undefined,undefined,poseOf(buildSel));   /* v4.47 vieras: isäntä rakentaa (networld.js) */bump('built');xpFirst('b_'+buildSel,4);sfx('build');plSnd('rakentaminen','asetus',{pos:{x:ghostPos.x,y:ghostPos.y,z:ghostPos.z}});burst(ghostPos.x,ghostPos.y+.5,ghostPos.z,0x8a5a32,6,2);
}
// Vasaralla korjaus: kuluma pois, maksaa vauriota vastaavan osuuden rakennusaineista (vähintään 1).
function lookedPiece(){const {o,d}=camRay();raycaster.set(o,d);raycaster.far=camDist+7;const hits=raycaster.intersectObjects(pieceRoots,true);return hits.length?hits[0].object.userData.piece:null;}
/* v3.97 käyttäjä: "korjaa sen mihin kursori osoittaa" – kohde näkyy kaikilla alustoilla: vasara kädessä tähtäimen kohdalla oleva vaurioitunut
   rakennusosa saa ääriviivan (kulta = korjattavissa, punainen = aineet puuttuvat) ja #buildhint näyttää nimen, kunnon ja hinnan (ui.js repairHintHtml).
   Korjaus (F / Korjaa-nappi) kohdistuu aina samaan osaan kuin ääriviiva (lookedPiece = kameran keskisäde = tähtäin). */
const REP={p:null,t:0,line:null,ok:false,cost:null},REP_COL_OK=0xffd070,REP_COL_NO=0xff5a48,REP_DT=.1;
function repairCost(p){const max=PIECES[p.t].hp,frac=1-p.hp/max,cost={};for(const [id,n] of Object.entries(PIECES[p.t].req))cost[id]=Math.max(1,Math.ceil(n*frac));return cost;}
function repairNeed(p){return !!p&&p.hp<PIECES[p.t].hp-.5;}
function repairOutline(p){let L=REP.line;if(!L){const g=new THREE.EdgesGeometry(new THREE.BoxGeometry(1,1,1));L=REP.line=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:REP_COL_OK,transparent:true,opacity:.95,depthTest:false,depthWrite:false,fog:false}));
    L.renderOrder=999;L.frustumCulled=false;L.userData.noRay=1;scene.add(L);}
  if(!p){L.visible=false;return;}
  if(L.userData.p!==p||L.userData.hp!==p.hp){const m=p.mesh,q=m.quaternion.clone(),b=new THREE.Box3();m.quaternion.identity();m.updateMatrixWorld(true);b.setFromObject(m);m.quaternion.copy(q);m.updateMatrixWorld(true);
    const c=b.getCenter(new V3()).sub(m.position),sz=b.getSize(new V3());L.userData.p=p;L.userData.hp=p.hp;L.userData.c=c;L.scale.set(Math.max(.05,sz.x)+.06,Math.max(.05,sz.y)+.06,Math.max(.05,sz.z)+.06);}
  L.quaternion.copy(p.mesh.quaternion);L.position.copy(L.userData.c).applyQuaternion(p.mesh.quaternion).add(p.mesh.position);
  L.material.color.setHex(REP.ok?REP_COL_OK:REP_COL_NO);L.material.opacity=.7+.25*Math.sin(playTime*6);L.visible=true;}
function repairHintHtml(){const p=REP.p,k=Math.round(p.hp/PIECES[p.t].hp*100),kb=typeof MOB!=='undefined'&&MOB.on?'':`<span class="kb">${typeof keyLabel==='function'?keyLabel(BIND.repair):'F'}</span>`;
  return `<div class="repH">${kb}Korjaa <b>${PIECES[p.t].n}</b> (kunto ${k} %) · <span style="color:${REP.ok?'var(--gold,#e8c070)':'var(--bad)'}">${reqText(REP.cost)}</span></div>`;}
function repairTick(dt){const w=state==='play'&&!P.dead&&!openPanel?curWeapon():null,on=!!(w&&w.cat==='hammer');
  if(!on){REP.look=null;if(REP.p||REP.line&&REP.line.visible){REP.p=null;repairOutline(null);}return;}
  if((REP.t-=dt)<=0){REP.t=REP_DT;const p=lookedPiece();REP.look=p;REP.p=repairNeed(p)?p:null;if(REP.p){REP.cost=repairCost(REP.p);REP.ok=hasReq(REP.cost);}}
  if(REP.p&&!pieces.includes(REP.p))REP.p=null;if(REP.look&&!pieces.includes(REP.look))REP.look=null;repairOutline(REP.p);}
function repairLooked(){
  const w=curWeapon();if(w.cat!=='hammer')return;const p=lookedPiece();if(!p){msg('Osoita tähtäimellä korjattavaa rakennusta.','warn');return;}
  const max=PIECES[p.t].hp;if(p.hp>=max-.5){msg(`${PIECES[p.t].n} on ehjä.`);return;}
  const cost=repairCost(p);
  if(!hasReq(cost)){msg(`Korjaukseen tarvitaan: ${reqText(cost)}`,'warn');return;}
  payReq(cost);p.hp=max;setPieceDamage(p);if(typeof netFixG==='function')netFixG(p);   /* v4.47 */REP.t=0;sfx('build');plSnd('rakentaminen','korjaus');burst(p.x,p.y+1,p.z,0xe8c070,8,3);msg(`${PIECES[p.t].n} korjattu.`,'loot');}
function removeLooked(){
  const w=curWeapon();if(w.cat!=='hammer'){return;}
  const {o,d}=camRay();raycaster.set(o,d);raycaster.far=camDist+7;const hits=raycaster.intersectObjects(pieceRoots,true);if(!hits.length)return;
  const p=hits[0].object.userData.piece;if(!p)return;
  if(PIECES[p.t].store&&p.data.items.some(Boolean)){msg('Tyhjennä säiliö ensin.','warn');return;}
  if(p.t==='patanuotio'&&!p.data.spo&&potBusy(p)){msg('Ota ruoka padasta ensin.','warn');return;}   // v3.02
  if(typeof netRemoveG==='function'&&netRemoveG(p))return;   /* v4.47 vieras: isäntä purkaa ja vastaa (networld.js → pieceRefund + pieceRemoveFx) */
  pieceRefund(p);removePiece(p);pieceRemoveFx(p);
}
/* v4.47 purun palautukset ja tehosteet omina funktioinaan (moninpelissä vieras saa palautukset vasta isännän vahvistettua purun) */
function pieceRefund(p){for(const [id,n] of Object.entries(PIECES[p.t].req))giveOrDrop(id,n,p.x,p.y+1,p.z);
  if(p.data.lv)for(let i=1;i<=p.data.lv;i++)for(const [id,n] of Object.entries(STORE_UP[i]))giveOrDrop(id,n,p.x,p.y+1,p.z);
  if(p.t==='patanuotio'&&p.data.pot)giveOrDrop(p.data.spo?'pilapata':'keittopata',1,p.x,p.y+1,p.z);   // v3.02 asennettu pata takaisin
  if(p.t==='sulatin')smRefund(p);   // v3.06 jono, valmiit ja polttoaine takaisin
  if(typeof nauRefund==='function')nauRefund(p);}   // v3.27 naulakon kalat maahan (ei katoa)
function pieceRemoveFx(p){if(typeof rumble==='function')rumble('work');sfx(/^kivi/.test(p.t)?'crumble':'woodBreak');plSnd('rakentaminen','purku',{pos:{x:p.x,y:p.y,z:p.z}});burst(p.x,p.y+.5,p.z,0x8a5a32,8,3);}
function damagePiece(p,d,src){if(src==='mob'&&PIECES[p.t].mobProof)return;if(typeof netGuest==='function'&&netGuest())return;   /* v4.47 vieras: rakennusten kunto tulee isännältä */p.hp-=d;burst(p.x,p.y+1,p.z,0x8a5a32,4,2);if(p.hp>0)setPieceDamage(p);
  if(p.hp<=0&&PIECES[p.t].glass){shatterGlass(p);return;}
  if(p.hp<=0){removePiece(p);sfx(/^kivi/.test(p.t)?'crumble':'woodBreak',1,clamp(1.1-Math.hypot(P.pos.x-p.x,P.pos.z-p.z)/60,.15,1));msg(`${PIECES[p.t].n} tuhoutui!`,'warn');if(PIECES[p.t].store)p.data.items.forEach(s=>{if(!s)return;spawnDrop(s.id,s.n,p.x,p.y+.5,p.z,s.q);if(s.fl)drops[drops.length-1].ex={fl:s.fl};});if(typeof nauRefund==='function')nauRefund(p);}}   // v3.27 kalat yksilöinä
/* v2.07: lasi-ikkunan lasi särkyy (helinä, sinertävät sirpaleet), kehys jää aukkoikkunaksi täydellä kestävyydellä */
function shatterGlass(p){const to=PIECES[p.t].glass,{x,y,z,rot,f}=p;removePiece(p);const np=addPiece(to,x,y,z,rot,undefined,undefined,f);
  for(let i=0;i<3;i++)burst(x,y+1.5,z,0xbfe6f2,8,4);sfx('crumble',2.2,clamp(1.1-Math.hypot(P.pos.x-x,P.pos.z-z)/50,.15,1));sfx('pickup',2.6,clamp(.9-Math.hypot(P.pos.x-x,P.pos.z-z)/50,.1,.8));
  msg(`${PIECES[to===np.t?p.t:p.t].n}: lasi särkyi!`,'warn');return np;}
function reqText(req){return Object.entries(req).map(([id,n])=>`${n} ${ITEMS[id].n.toLowerCase()}`).join(', ');}
