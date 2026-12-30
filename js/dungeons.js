/* Hiidenmaa – dungeons.js
   Ulottuvuudet: portaalit, arvotut sisätilat (sokkelo, kammiot, luola), lukitut portit, vaiheittaiset pomot ja portaalisuoja */
'use strict';

const fo=k=>flags[k]||(flags[k]={});
const REALMS={
  portal1:{n:'Routaluola',gen:'maze',W:31,H:31,wall:0x9fb4c6,floor:0x6a7c8c,tc:0x8fd0ff,fog:0x08121a,glow:0x7fd0ff,mist:0xb8d8f0,boss:'jaajattari',mobs:['routasusi','routasusi','kalmo'],dens:.04,spw:'routasusi',lock:'jaaavain',key:'luuavain',alt:()=>!!(flags.wl&&flags.wl._key&&fo('fc')[flags.wl._key])||!!fo('poi').poiR1&&!(flags.wl&&flags.wl._key),hint:()=>keyHint(),reveal:null,
    locks:[{it:'jaaavain',alt:()=>REALMS.portal1.alt(),hint:()=>keyHint()},{it:'sinetti',alt:()=>!!flags.sinetti||ylimysDead(),hint:()=>sinettiHint()}]},   // v2.62 kaksi lukkoa
  portal2:{n:'Kalmankammio',gen:'rooms',W:43,H:35,wall:0x9a8f7e,floor:0x5c554a,tc:0xff8a36,fog:0x0d0806,glow:0xe6e0cf,mist:0xcfc4b0,boss:'kalmaherra',mobs:['kalmo','kalmo','kalmo','ylimys'],dens:.035,spw:'kalmo',lock:'luuavain',key:'aarniavain',alt:()=>!!fo('rb').portal1,hint:()=>'Luuavain on Jäättärellä Routaluolan perimmäisessä kammiossa.',reveal:'portal1'},
  portal3:{n:'Aarnihauta',gen:'cave',W:47,H:47,wall:0x6f8a5a,floor:0x4a5a3a,tc:0x9aff7a,fog:0x050c06,glow:0x7aff9a,mist:0x9fd8a0,boss:'aarnihirvio',mobs:['hiisi','hiisi','susi','kivivartija'],dens:.03,spw:'hiisi',lock:'aarniavain',key:'kruunusirpale',alt:()=>!!fo('rb').portal2,hint:()=>'Aarniavain on Kalmaherralla Kalmankammiossa.',reveal:'portal2'},
};
for(const id in REALMS){const D=REALMS[id];if(!D.locks&&D.lock)D.locks=[{it:D.lock,alt:()=>D.alt(),hint:()=>D.hint()}];}   // v2.62 yksi lukko
const SPW_T=20; // spawnerin tauko (s) sen jälkeen, kun sen kaikki viholliset ovat kuolleet
const SPW_HP=240; // Kalmanpesän kestävyys: murskataan hakulla (louhintateho per isku), tuhottu pesä tallentuu (flags.sd[ulottuvuus])
const RCH=7.6; // sisätilan kattokorkeus (pomojen pää ei osu kattoon)
const REALM_IDS=Object.keys(REALMS);
REALM_IDS.forEach((id,k)=>{REALMS[id].cx=DUN.x+(k+1)*230;REALMS[id].cz=DUN.z;});
const BUILT={}, PORTALS=[], VENTS=[];
// v1.42 (lista 4, kohdat 12–13): Kalmankammiossa arkkujen saalis 2×; Kalmankammiossa ja Aarnihaudassa 30 % mahdollisuus harvinaiseen:
// metson sulkia, karhuntalja, sulkanuolia tai ★2-ase/-kilpi (v2.62: hiidenkivi pois – tasan 9 kätkettyä, ks. HK_PLAN).
const RARE_LOOT=[()=>['sulka',3+(Math.random()*3|0)],()=>['karhuntalja',1],()=>['sulkanuolet',8+(Math.random()*6|0)],   /* v2.62 hiidenkivi pois */
  ()=>[['rautamiekka','rautakirves','miekka','keihas','kuparikilpi','rautakilpi','jousi'][Math.random()*7|0],1,2]];
function realmLoot(id,base){const L=base.map(([k,n])=>[k,id==='portal2'?n*2:n]);
  if((id==='portal2'||id==='portal3')&&Math.random()<.3){const r=RARE_LOOT[Math.random()*RARE_LOOT.length|0]();if(ITEMS[r[0]])L.push(r);}return L;}
const CHEST_LOOT=[[['rauta',3],['kupari',3],['nuolet',12]],[['rautamalmi',4],['pihka',3],['nahka',3]],[['rautamalmi',3],['luu',4]],[['kupari',5],['kivi',6],['nuolet',10]],[['rauta',2],['hiili',4],['liha',3]]];

/* ---------------- GENERAATTORIT: ruudukko, jossa '#' on seinä ja '.' lattia ---------------- */
function carve(g,x0,z0,x1,z1){for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)if(x>0&&z>0&&x<g[0].length-1&&z<g.length-1)g[z][x]='.';}
function genMaze(W,H,r){
  const g=Array.from({length:H},()=>Array(W).fill('#')),st=[[1,1]];g[1][1]='.';
  while(st.length){const [x,z]=st[st.length-1];
    const nb=[[2,0],[-2,0],[0,2],[0,-2]].map(([a,b])=>[x+a,z+b,a/2,b/2]).filter(([nx,nz])=>nx>0&&nz>0&&nx<W-1&&nz<H-1&&g[nz][nx]==='#');
    if(!nb.length){st.pop();continue;}
    const [nx,nz,hx,hz]=nb[(r()*nb.length)|0];g[z+hz][x+hx]='.';g[nz][nx]='.';st.push([nx,nz]);}
  for(let i=0;i<W*H/10;i++){const x=1+((r()*(W-2))|0),z=1+((r()*(H-2))|0);
    if(g[z][x]==='#'&&((g[z][x-1]==='.'&&g[z][x+1]==='.')!==(g[z-1][x]==='.'&&g[z+1][x]==='.')))g[z][x]='.';}
  for(let k=0;k<4;k++){const w=3+((r()*2)|0)*2,x=1+((r()*((W-w-2)/2))|0)*2,z=1+((r()*((H-w-2)/2))|0)*2;carve(g,x,z,x+w-1,z+w-1);}
  return g;
}
function genRooms(W,H,r){
  const g=Array.from({length:H},()=>Array(W).fill('#')),rooms=[];
  for(let t=0;t<300&&rooms.length<11;t++){const w=4+((r()*5)|0),h=4+((r()*4)|0),x=2+((r()*(W-w-4))|0),z=2+((r()*(H-h-4))|0);
    if(rooms.some(o=>x<o.x+o.w+2&&x+w+2>o.x&&z<o.z+o.h+2&&z+h+2>o.z))continue;rooms.push({x,z,w,h});carve(g,x,z,x+w-1,z+h-1);}
  rooms.sort((a,b)=>a.x-b.x);
  const link=(a,b)=>{const ax=a.x+(a.w>>1),az=a.z+(a.h>>1),cx=b.x+(b.w>>1),cz=b.z+(b.h>>1),wd=r()<.3?1:0;carve(g,Math.min(ax,cx),az,Math.max(ax,cx),az+wd);carve(g,cx,Math.min(az,cz),cx+wd,Math.max(az,cz));};
  for(let i=1;i<rooms.length;i++)link(rooms[i-1],rooms[i]);
  for(let k=0;k<3&&rooms.length>3;k++)link(rooms[(r()*rooms.length)|0],rooms[(r()*rooms.length)|0]);
  return g;
}
function bfsGrid(g,sx,sz){const H=g.length,W=g[0].length,d=new Int16Array(W*H).fill(-1),q=[[sx,sz]];d[sz*W+sx]=0;
  for(let i=0;i<q.length;i++){const [x,z]=q[i];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,nz=z+b;if(nx<0||nz<0||nx>=W||nz>=H||g[nz][nx]==='#'||d[nz*W+nx]>=0)continue;d[nz*W+nx]=d[z*W+x]+1;q.push([nx,nz]);}}
  return d;}
function genCave(W,H,r){
  for(let tr=0;tr<8;tr++){
    let g=Array.from({length:H},(_,z)=>Array.from({length:W},(_,x)=>x<2||z<2||x>W-3||z>H-3?'#':(r()<.46?'#':'.')));
    for(let it=0;it<5;it++){const n=g.map(row=>row.slice());for(let z=1;z<H-1;z++)for(let x=1;x<W-1;x++){let c=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(g[z+a][x+b]==='#')c++;n[z][x]=c>=5?'#':'.';}g=n;}
    let best=null,seen=new Int16Array(W*H);
    for(let z=1;z<H-1;z++)for(let x=1;x<W-1;x++){if(g[z][x]!=='.'||seen[z*W+x])continue;const d=bfsGrid(g,x,z),cells=[];for(let i=0;i<d.length;i++)if(d[i]>=0){cells.push(i);seen[i]=1;}if(!best||cells.length>best.length)best=cells;}
    if(!best)continue;const keep=new Set(best);
    for(let z=0;z<H;z++)for(let x=0;x<W;x++)if(g[z][x]==='.'&&!keep.has(z*W+x))g[z][x]='#';
    if(best.length>W*H*.28||tr===7)return g;
  }
}
// Yhteinen viimeistely: sisäänkäynti vasempaan reunaan, pomo kauimmaiseen kohtaan (avarrettu areena), spawnerihuone puoliväliin,
// vihollisten, soihtujen, arkkujen, tynnyrien ja höyrypuhurien paikat sekä koristeet. Luolassa lattia saa korkeuseroja (≤0,45 m, alle STEPUP).
function finishRealm(g,r,D){
  const H=g.length,W=g[0].length,cheb=(a,b,c,e)=>Math.max(Math.abs(a-c),Math.abs(b-e));let ent=null;
  for(let x=1;x<W-1&&!ent;x++){const zs=[];for(let z=1;z<H-1;z++)if(g[z][x]==='.')zs.push(z);if(zs.length){const z=zs[(r()*zs.length)|0];g[z][x+1]='.';ent={ix:x,iz:z};}}
  let d=bfsGrid(g,ent.ix,ent.iz),far=0,bs={ix:ent.ix,iz:ent.iz};
  for(let z=1;z<H-1;z++)for(let x=1;x<W-1;x++)if(d[z*W+x]>far){far=d[z*W+x];bs={ix:x,iz:z};}
  carve(g,bs.ix-3,bs.iz-3,bs.ix+3,bs.iz+3);d=bfsGrid(g,ent.ix,ent.iz);
  let spw=null;{let f2=0;for(const v of d)f2=Math.max(f2,v);const cand=[];
    for(let z=3;z<H-3;z++)for(let x=3;x<W-3;x++){const v=d[z*W+x];if(v>f2*.35&&v<f2*.72&&cheb(x,z,bs.ix,bs.iz)>8&&cheb(x,z,ent.ix,ent.iz)>6)cand.push([x,z]);}
    if(cand.length){const [x,z]=cand[(r()*cand.length)|0];carve(g,x-2,z-2,x+2,z+2);spw={ix:x,iz:z};d=bfsGrid(g,ent.ix,ent.iz);}}
  const floors=[];for(let z=1;z<H-1;z++)for(let x=1;x<W-1;x++)if(g[z][x]==='.')floors.push([x,z]);
  const shuf=floors.slice();for(let i=shuf.length-1;i>0;i--){const j=(r()*(i+1))|0;[shuf[i],shuf[j]]=[shuf[j],shuf[i]];}
  const wallN=(x,z)=>(g[z][x-1]==='#')+(g[z][x+1]==='#')+(g[z-1][x]==='#')+(g[z+1][x]==='#');
  const wallDir=(x,z)=>{const ds=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>g[z+b][x+a]==='#');return ds.length?ds[(r()*ds.length)|0]:null;};
  const nearSpw=(x,z,k)=>spw&&cheb(x,z,spw.ix,spw.iz)<k,nearBoss=(x,z,k)=>cheb(x,z,bs.ix,bs.iz)<k,near=(a,b,k)=>Math.hypot(a[0]-b[0],a[1]-b[1])<k;
  const mobs=[];let mi=0;
  for(const [x,z] of shuf){if(mobs.length>=34)break;if(d[z*W+x]<10||nearBoss(x,z,5)||nearSpw(x,z,4))continue;if(r()<D.dens)mobs.push({ix:x,iz:z,type:D.mobs[mi++%D.mobs.length]});}
  const torches=[];
  for(const [x,z] of shuf){if(torches.length>=48)break;if(wallN(x,z)>0&&r()<.25&&!torches.some(t=>near(t,[x,z],4.5)))torches.push([x,z,wallDir(x,z)]);}
  for(const [dx,dz] of [[-3,-3],[3,-3],[-3,3],[3,3]])torches.push([bs.ix+dx,bs.iz+dz,null]);
  const chests=[],dead=shuf.filter(([x,z])=>wallN(x,z)>=3&&d[z*W+x]>10&&!nearBoss(x,z,5));
  for(const c of dead){if(chests.length>=4)break;if(r()<.6&&!chests.some(t=>near(t,c,6)))chests.push(c);}
  if(chests.length<2){for(const c of shuf){if(chests.length>=3)break;if(wallN(c[0],c[1])>=1&&d[c[1]*W+c[0]]>14&&!nearBoss(c[0],c[1],5)&&r()<.05)chests.push(c);}}
  const used=new Set(chests.map(([x,z])=>x+','+z));
  const barrels=[];for(const [x,z] of shuf){if(barrels.length>=8)break;const wn=wallN(x,z);if(wn<1||wn>2||d[z*W+x]<4||nearBoss(x,z,5)||nearSpw(x,z,3)||used.has(x+','+z))continue;
    if(r()<.08&&!barrels.some(t=>near(t,[x,z],5))){barrels.push([x,z,wallDir(x,z),1+((r()*2)|0)]);used.add(x+','+z);}}
  const vents=[];for(const [x,z] of shuf){if(vents.length>=8)break;if(wallN(x,z)>=1&&d[z*W+x]>6&&!used.has(x+','+z)&&r()<.04&&!vents.some(t=>near(t,[x,z],6))){vents.push([x,z]);used.add(x+','+z);}}
  // Lattian korkeus (vain luola): kvantisoitu kohina 0 / 0,15 / 0,3 / 0,45 m; tasainen sisäänkäynnillä, areenalla, spawnerilla ja esineiden kohdalla
  const hgt=new Float32Array(W*H),so=(r()*100)|0;
  if(D.gen==='cave')for(const [x,z] of floors){if(cheb(x,z,ent.ix,ent.iz)<=1||nearBoss(x,z,4)||nearSpw(x,z,3)||used.has(x+','+z))continue;
    hgt[z*W+x]=clamp(Math.round((fbm(x*.21+so,z*.21-so,2)-.42)*7),0,3)*.15;}
  return{ent,boss:bs,spw,mobs,torches,vents,barrels,hgt,floors,wallN,chests:chests.map(([ix,iz])=>({ix,iz}))};
}

/* ---------------- KORISTEET: luut, kallot, tippukivet ja -pisarat, lätäköt ---------------- */
const BONE_M=mat(0xd9d2bf),PUDDLE_M=new THREE.MeshStandardMaterial({color:0x0e1418,roughness:.05,metalness:.7,transparent:true,opacity:.78}),DRIPS=[];
const _q4=new THREE.Quaternion(),_e4=new THREE.Euler(),_s4=new THREE.Vector3(),_p4=new THREE.Vector3(),_c4=new THREE.Color();
// Monta samaa kappaletta yhtenä InstancedMeshinä: rivi = [x,y,z, rx,ry,rz, sx,sy,sz, väri?]
function instM(geo,m,list,add,shadow){if(!list.length)return null;const im=new THREE.InstancedMesh(geo,m,list.length);im.frustumCulled=false;im.receiveShadow=true;im.castShadow=!!shadow;
  list.forEach((t,i)=>{_p4.set(t[0],t[1],t[2]);_e4.set(t[3],t[4],t[5]);_q4.setFromEuler(_e4);_s4.set(t[6],t[7],t[8]);_m4.compose(_p4,_q4,_s4);im.setMatrixAt(i,_m4);im.setColorAt(i,_c4.setHex(t[9]!==undefined?t[9]:0xffffff));});   // v1.38: aina instanssivärit (jaettu materiaali, KORJAUKSET 28)
  im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;add(im);return im;}
// o: {r, add, cell(ix,iz), y0, ceil, cells:[[ix,iz,h,seiniä]], bones, stal, puddles, cave, rk, stalM}
function dressFloor(o){const {r,y0}=o,bones=[],skulls=[],jaws=[],stal=[],mites=[],pud=[];
  for(const [ix,iz,h,wn] of o.cells){const c=o.cell(ix,iz),fy=y0+h;
    if(r()<o.bones){const n=1+((r()*3)|0);for(let k=0;k<n;k++){const x=c.x+(r()-.5)*2.4,z=c.z+(r()-.5)*2.4,ry=r()*TAU;
      if(r()<.35){skulls.push([x,fy+.12,z,(r()-.5)*.4,ry,(r()-.5)*.5,.24,.22,.27]);jaws.push([x+Math.sin(ry)*.06,fy+.03,z+Math.cos(ry)*.06,0,ry,0,.2,.06,.17]);}
      else bones.push([x,fy+.04,z,0,ry,(r()-.5)*.3,.07,.07,.35+r()*.35]);}}
    if(r()<o.stal){const n=1+((r()*3)|0);for(let k=0;k<n;k++){const x=c.x+(r()-.5)*2.2,z=c.z+(r()-.5)*2.2,len=.5+r()*(o.cave?1.6:1),rad=.1+r()*(o.cave?.32:.2);
      stal.push([x,y0+o.ceil-len/2+.05,z,Math.PI,r()*3,0,rad,len,rad]);if(r()<.55)DRIPS.push({x,y:y0+o.ceil-len,z,fy,rk:o.rk});}}
    if(o.cave&&wn>0&&r()<.2){const len=.3+r()*.8,rad=.14+r()*.25;mites.push([c.x+(r()-.5)*2.2,fy+len/2,c.z+(r()-.5)*2.2,0,r()*3,0,rad,len,rad]);}
    if(r()<o.puddles)pud.push([c.x+(r()-.5)*1.4,fy+.025,c.z+(r()-.5)*1.4,-Math.PI/2,0,r()*3,.6+r()*.9,.4+r()*.6,1]);}
  const bg=new THREE.BoxGeometry(1,1,1),cg=new THREE.ConeGeometry(1,1,6);
  instM(bg,BONE_M,bones,o.add);instM(bg,BONE_M,skulls,o.add,true);instM(bg,BONE_M,jaws,o.add);
  instM(cg,o.stalM,stal,o.add);instM(cg,o.stalM,mites,o.add);instM(new THREE.CircleGeometry(1,12),PUDDLE_M,pud,o.add);}
// Tynnyri: puulieriö kahdella rautavanteella, kansi irtoaa avattaessa. Sisältö satunnainen, avaus tallentuu flags.rc[key].
const BARREL_LOOT=[[['liha',2]],[['nuolet',10]],[['pihka',3]],[['hiili',4]],[['marjat',4]],[['kupari',2]],[['rautamalmi',2]],[['nahka',2]],[['sieni',3]]];
function buildBarrel(add,cols,its,x,y,z,key,li){
  const g=new THREE.Group();g.position.set(x,y,z);const wd=mat(0x6b4527),ir=mat(0x3a3836,{metalness:.5});
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.4,.36,1,10),wd);body.position.y=.5;body.castShadow=true;body.geometry.userData.goB='dBody'+(Math.abs(Math.round(x*3+z*5))%3);g.add(body);
  for(const yy of [.22,.78]){const b=new THREE.Mesh(new THREE.CylinderGeometry(.415,.415,.06,10),ir);b.position.y=yy;b.geometry.userData.goB=yy<.5?'dH0':'dH1';g.add(b);}
  const lid=new THREE.Mesh(new THREE.CylinderGeometry(.37,.37,.06,10),mat(0x5a3a20));lid.position.y=1.02;lid.geometry.userData.goB='dLid';g.add(lid);add(g);
  {const bc=addCircle(x,z,.44,y,y+1.05,'static');bc.ground=1;cols.push(bc);}   // v2.63 tynnyrin päällä voi seistä
  g.userData.lid=lid;lidReg(key,g,'tynnyri');   /* v4.70 kansi sisällön mukaan (landmarks.js) */
  const it={x,y:y+.8,z,r:2.2,label:()=>foundEmpty(key)?'Tynnyri (tyhjä)':'Avaa tynnyri',use:()=>{const first=!fo('rc')[key];
    openFound(key,'Tynnyri',first?BARREL_LOOT[li%BARREL_LOOT.length]:null);if(first){fo('rc')[key]=1;burst(x,y+1,z,0x8a5a32,8,2);}}};
  interactables.push(it);its.push(it);}

/* ---------------- SISÄTILAN RAKENTAMINEN (laiska: vasta ensimmäisellä käynnillä) ---------------- */
function disposeRealm(id){const R=BUILT[id];if(!R)return;
  for(const k of [...LIDS.keys()])if(k.startsWith(id+':'))LIDS.delete(k);
  scene.remove(R.g);R.g.traverse(o=>{if(o.geometry)o.geometry.dispose();});
  for(const c of R.cols)gridRemove(c);
  for(const it of R.its){const i=interactables.indexOf(it);if(i>=0)interactables.splice(i,1);}
  for(const v of R.vl||[]){const i=VENTS.indexOf(v);if(i>=0)VENTS.splice(i,1);}
  for(let i=DRIPS.length-1;i>=0;i--)if(DRIPS[i].rk===id)DRIPS.splice(i,1);
  for(const l of R.ls){const i=lightSources.indexOf(l);if(i>=0)lightSources.splice(i,1);}
  delete BUILT[id];}
function resetRealms(){for(const id of Object.keys(BUILT))disposeRealm(id);}
// v4.39 arkun etupuolen kulma (paikallinen +z → avoin naapuriruutu, seinä selän takana); tasapelissä vanha suunta (+z) säilyy
function chestFace(g,ix,iz){const wl=(x,z)=>!g[z]||g[z][x]===undefined||g[z][x]==='#';let best=0,bs=-1;
  for(const [dx,dz,a] of [[0,1,0],[1,0,Math.PI/2],[0,-1,Math.PI],[-1,0,-Math.PI/2]]){if(wl(ix+dx,iz+dz))continue;const s=(wl(ix-dx,iz-dz)?2:0)+(dz===1?.5:0);if(s>bs){bs=s;best=a;}}return best;}
function ensureRealm(id){
  const seeds=fo('rs');if(!seeds[id])seeds[id]=1+((Math.random()*1e9)|0);
  if(BUILT[id]&&BUILT[id].seed!==seeds[id])disposeRealm(id);
  if(BUILT[id])return BUILT[id];
  const D=REALMS[id],seed=seeds[id],r=mulberry32(seed),gen=D.gen==='maze'?genMaze:D.gen==='rooms'?genRooms:genCave,cave=D.gen==='cave';
  const g=gen(D.W,D.H,r),L=finishRealm(g,r,D),W=D.W,H=D.H,y0=DUN.y,hg=(ix,iz)=>L.hgt[iz*W+ix];
  const R=BUILT[id]={seed,g:new THREE.Group(),objs:[],cols:[],its:[],ls:[],mobs:[],boss:null,entry:null,spw:null};scene.add(R.g);
  const cell=(ix,iz)=>({x:D.cx+(ix-W/2+.5)*DC,z:D.cz+(iz-H/2+.5)*DC});
  const add=o=>{R.g.add(o);return o;};
  const box=(a,b,c,d,e,f)=>{const o=addBox(a,b,c,d,e,f,'static');R.cols.push(o);return o;};
  const lit=(x,y,z,c,i)=>{const l={x,y,z,c,i,on:()=>true,dun:true};lightSources.push(l);R.ls.push(l);return l;};
  const isW=(x,z)=>x<0||z<0||x>=W||z>=H||g[z][x]==='#';
  const vis=(x,z)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(!isW(x+b,z+a))return true;return false;};
  const wallsV=[];for(let z=0;z<H;z++)for(let x=0;x<W;x++)if(g[z][x]==='#'&&vis(x,z))wallsV.push([x,z]);
  const wallM=new THREE.MeshStandardMaterial({map:TEX.stone,roughness:cave?.5:.72,metalness:.05,color:D.wall,flatShading:cave}),boxM=wallM.clone();boxM.userData.mgB=1;if(cave)wallM.userData.mgB=2;   /* v4.74 mgB = ladottu muuri vain Gigassa (gigabrick.js) */
  // Luolassa seinät ovat epäsäännöllisiä kivimöhkäleitä (törmäys silti ruutulaatikoina); sisäänkäynnin seinä on tasainen, jotta portti näkyy
  const nearEnt=(x,z)=>Math.max(Math.abs(x-(L.ent.ix-1)),Math.abs(z-L.ent.iz))<=1,boxW=cave?wallsV.filter(([x,z])=>nearEnt(x,z)):wallsV;
  instM(new THREE.BoxGeometry(DC,RCH,DC),boxM,boxW.map(([x,z])=>{const p=cell(x,z);return[p.x,y0+RCH/2,p.z,0,0,0,1,1,1];}),add);
  if(cave){const rocks=[],shade=t=>rockC(D.wall,t);
    for(const [x,z] of wallsV){if(nearEnt(x,z))continue;const p=cell(x,z);
      for(let k=0;k<3;k++){const sh=1.55+r()*.45;rocks.push([p.x+(r()-.5)*.3,y0+.9+k*2.6+r()*.6,p.z+(r()-.5)*.3,(r()-.5)*.3,r()*TAU,(r()-.5)*.3,sh,1.6+r()*.9,sh*(.85+r()*.2),shade(r())]);}}
    for(const [x,z] of L.floors){const p=cell(x,z);if(r()<.45){const s=1.2+r()*1.3;rocks.push([p.x+(r()-.5)*1.5,y0+RCH+.35,p.z+(r()-.5)*1.5,r(),r()*TAU,r(),s,.6+r()*.7,s,shade(r()*.6)]);}
      if(L.wallN(x,z)>0&&r()<.35){const s=.25+r()*.35;rocks.push([p.x+(r()-.5)*2.2,y0+hg(x,z)+s*.4,p.z+(r()-.5)*2.2,r(),r()*TAU,r(),s,s*.7,s,shade(r())]);}}
    instM(new THREE.IcosahedronGeometry(1,1),wallM,rocks,add);
    const fM=new THREE.MeshStandardMaterial({map:TEX.stone,color:0xffffff,roughness:.45,metalness:.08,flatShading:true});fM.userData.mgB=1;
    instM(new THREE.BoxGeometry(DC,1,DC),fM,L.floors.map(([x,z])=>{const p=cell(x,z),h=hg(x,z);return[p.x,y0-.2+h/2,p.z,(r()-.5)*.03,0,(r()-.5)*.03,1,.4+h,1,rockC(D.floor,r())];}),add);
    for(let z=0;z<H;z++){let x=0;while(x<W){const h=g[z][x]==='.'?hg(x,z):0;if(h>0){let e=x;while(e+1<W&&g[z][e+1]==='.'&&hg(e+1,z)===h)e++;const a=cell(x,z),b=cell(e,z);box(a.x-DC/2,y0,a.z-DC/2,b.x+DC/2,y0+h,b.z+DC/2);x=e+1;}else x++;}}}
  for(let z=0;z<H;z++){let x=0;while(x<W){if(g[z][x]==='#'&&vis(x,z)){let e=x;while(e+1<W&&g[z][e+1]==='#'&&vis(e+1,z))e++;const a=cell(x,z),b=cell(e,z);box(a.x-DC/2,y0,a.z-DC/2,b.x+DC/2,y0+RCH,b.z+DC/2);x=e+1;}else x++;}}
  const fw=W*DC,fh=H*DC;
  const fl=bx(fw,.4,fh,new THREE.MeshStandardMaterial({map:TEX.stone.clone(),color:D.floor,roughness:.6,metalness:.05}),D.cx,y0-.21,D.cz,false);fl.material.map.repeat.set(W,H);fl.material.map.needsUpdate=true;fl.material.userData.mgB=1;add(fl);
  box(D.cx-fw/2,y0-1,D.cz-fh/2,D.cx+fw/2,y0,D.cz+fh/2);
  const ceM=mat(0x1d1a17).clone();ceM.userData.mgB=1;add(bx(fw,.4,fh,ceM,D.cx,y0+RCH+.2,D.cz,false));
  box(D.cx-fw/2,y0+RCH,D.cz-fh/2,D.cx+fw/2,y0+RCH+.8,D.cz+fh/2).noGround=true;
  for(const [ix,iz,dir] of L.torches){const p=cell(ix,iz),fy=y0+hg(ix,iz),T=dir?wallTorch(R.g,p.x,fy,p.z,dir,cave?DC/2-.55:DC/2-.04):brazier(R.g,p.x,fy,p.z);lit(T.x,T.y,T.z,D.tc,1.8);FLAMES.push({x:T.x,y:T.y,z:T.z,dim:id});
    // v1.41 (kohta 20): luolassa (Aarnihauta) soihdun teline kiinni kivessä – kivilohkare telineen takana seinään asti
    if(dir&&cave){const [dx,dz]=dir,tb=bx(dx?.62:.7,1.1,dz?.62:.7,mat(rockC(D.wall,Math.random())),p.x+dx*(DC/2-.24),fy+2.2,p.z+dz*(DC/2-.24));tb.userData.mgC='paikat';tb.userData.mgM='kivi';R.g.add(tb);}}
  R.vl=[];for(const [ix,iz] of L.vents){const p=cell(ix,iz);add(bx(.9,.08,.9,mat(0x1a1714),p.x,y0+.04,p.z,false));const v={x:p.x,y:y0+.1,z:p.z,col:D.mist,rate:3.5,dun:true,acc:0};VENTS.push(v);R.vl.push(v);}
  dressFloor({r,add,cell,y0,ceil:RCH,cells:L.floors.filter(([x,z])=>!(x===L.ent.ix&&z===L.ent.iz)).map(([x,z])=>[x,z,hg(x,z),L.wallN(x,z)]),
    bones:D.gen==='rooms'?.32:.2,stal:cave?.38:.14,puddles:cave?.09:.035,cave,rk:id,stalM:new THREE.MeshStandardMaterial({color:rockC(D.wall,.3),roughness:.35,metalness:.1,flatShading:true,userData:{mgB:3}})});
  L.barrels.forEach(([ix,iz,dir,n],i)=>{const p=cell(ix,iz);for(let k=0;k<n;k++){const off=(k-(n-1)/2)*.95,ox=dir?dir[0]*1.05+(dir[1]?off:0):off,oz=dir?dir[1]*1.05+(dir[0]?off:0):0;
    buildBarrel(add,R.cols,R.its,p.x+ox,y0,p.z+oz,`${id}:b${i}:${k}`,i*3+k+(seed&15));}});
  if(L.spw){const p=cell(L.spw.ix,L.spw.iz);
    if(fo('sd')[id])spwRubble(R,p.x,y0,p.z);
    else{const gm=new THREE.MeshBasicMaterial({color:D.glow}),sg=add(new THREE.Group()),sc=[],sb=(a,b,c,d,e,f)=>{const o=addBox(a,b,c,d,e,f,'static');sc.push(o);R.cols.push(o);};
      sg.add(bx(1.8,.5,1.8,mat(0x3a3632),p.x,y0+.25,p.z));sg.add(bx(.7,1.5,.7,mat(0x2a2622),p.x,y0+1.2,p.z));sb(p.x-.9,y0,p.z-.9,p.x+.9,y0+.5,p.z+.9);sb(p.x-.35,y0,p.z-.35,p.x+.35,y0+1.95,p.z+.35);
      for(let k=0;k<8;k++){const a=k/8*TAU;sg.add(bx(.24,.22,.27,BONE_M,p.x+Math.cos(a)*1.3,y0+.62,p.z+Math.sin(a)*1.3,false));}
      const cr=new THREE.Mesh(new THREE.OctahedronGeometry(.45,0),gm);cr.position.set(p.x,y0+2.6,p.z);sg.add(cr);
      R.spw={x:p.x,z:p.z,y:y0+2.6,y0,cr,t:SPW_T-2,list:[],hp:SPW_HP,g:sg,cols:sc,light:lit(p.x,y0+2.8,p.z,D.glow,2)};}}
  R.entry=cell(L.ent.ix,L.ent.iz);R.boss=cell(L.boss.ix,L.boss.iz);
  /* v1.91: POMOHUONE – 48 sädettä pomon paikalta lähimpään seinään (enintään 5,5 ruutua = 17,6 m, ettei käytävä venytä huonetta).
     R.room.rays = huoneen ääriviiva, R.room.avg = keskimääräinen etäisyys keskeltä seinään (herätyksen varaetäisyys). Ks. inBossRoom. */
  {const isWc=(x,z)=>isW(Math.round((x-D.cx)/DC+W/2-.5),Math.round((z-D.cz)/DC+H/2-.5)),N=48,cap=5.5*DC,rays=[];
    for(let i=0;i<N;i++){const a=i/N*TAU,c=Math.cos(a),s=Math.sin(a);let d=0;while(d<cap&&!isWc(R.boss.x+c*(d+.25),R.boss.z+s*(d+.25)))d+=.25;rays.push(d);}
    R.room={x:R.boss.x,z:R.boss.z,rays,avg:rays.reduce((a,b)=>a+b,0)/N};}
  if(id==='portal1')iceBuild(R,g,W,H,cell,y0,r,L);   // v3.06 jäälätäköt käytäviin
  R.grid={g,W,H,cx:D.cx,cz:D.cz};   // v1.92: ruudukko talteen (DEV-reittiviiva bossRoute)
  R.mobs=L.mobs.map(m=>({...cell(m.ix,m.iz),type:m.type}));
  fo('rnc')[id]=L.chests.length;R.nChest=L.chests.length;   // v2.62 arkkujen määrä (hukattujen arvoesineiden siirto)
  if((id==='portal1'||id==='portal2')&&!(flags.hkC&&flags.hkC[id]!=null)&&L.chests.length){const a=[...L.chests.keys()].filter(i=>!fo('rc')[id+':'+i]);if(a.length)(flags.hkC=flags.hkC||{})[id]=a[Math.random()*a.length|0];}   // v2.62 HK_PLAN: 1 hiidenkivi Routaluolan ja Kalmankammion arkkuun
  if(id==='portal3'&&!flags.sirpC&&L.chests.length){const a=[...L.chests.keys()].sort(()=>Math.random()-.5);flags.sirpC=a.slice(0,Math.min(2,a.length));}   // v1.34: 2 sirpaletta satunnaisiin arkkuihin
  L.chests.forEach((c,i)=>{const p=cell(c.ix,c.iz),key=id+':'+i,sarc=D.gen==='rooms',a=chestFace(g,c.ix,c.iz),q=Math.abs(Math.sin(a))>.5;   // v4.39 etupuoli avoimeen suuntaan (q = käännetty 90°)
    let b;if(sarc){b=makeSarc();b.position.set(p.x,y0+.4,p.z);}else{b=makeChest('wood',1,.7,.65);b.position.set(p.x,y0,p.z);}b.rotation.y=a;add(b);   // v1.41 lankkuarkku
    const hl=sarc?1.1:.33,hw=.5,hx=q?hl:hw,hz=q?hw:hl;R.cols.push(addBox(p.x-hx,y0,p.z-hz,p.x+hx,y0+.7,p.z+hz,'static'));
    lidReg(key,b,sarc?'kirstu':'arkku');   /* v4.70 kansi sisällön mukaan, myös muilla pelaajilla (landmarks.js) */
    const it={x:p.x,y:y0+.8,z:p.z,r:2.6,label:()=>(sarc?'Hautakirstu':'Arkku')+(foundEmpty(key)?' (tyhjä)':'')+' – avaa',use:()=>{const first=!fo('rc')[key];
      openFound(key,sarc?'Hautakirstu':'Arkku',first?realmLoot(id,CHEST_LOOT[(i+(seed&7))%CHEST_LOOT.length]):null);if(first){fo('rc')[key]=1;burst(p.x,y0+1,p.z,D.glow,12,3);}}};
    interactables.push(it);R.its.push(it);});
  const ex=R.entry.x-DC/2+.15;
  const pm=new THREE.MeshBasicMaterial({color:D.glow,transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false});pm.userData.mgP=1;
  add(bx(.1,2.8,1.9,pm,ex,y0+1.4,R.entry.z,false));lit(ex+1,y0+2,R.entry.z,D.glow,1.6);
  const xit={x:ex+.3,y:y0+1,z:R.entry.z,r:2.4,label:()=>'Palaa ulos',use:()=>exitRealm()};interactables.push(xit);R.its.push(xit);
  R.hgt=L.hgt;R.W=W;R.cell=cell;R.floors=L.floors;
  R.g.visible=false;
  return R;
}

/* ---------------- PORTAALIT MAAILMASSA ---------------- */
function portalFront(id){const L=LOC[id],S=LOC.spawn,perp=L.ax==='x'?'z':'x',s=Math.sign(perp==='z'?S.z-L.z:S.x-L.x)||1;
  const fx=perp==='x'?s:0,fz=perp==='z'?s:0;return{x:L.x+fx*4.2,z:L.z+fz*4.2,fx,fz};}
function buildPortal(id){
  const L=LOC[id],D=REALMS[id],y=terrainH(L.x,L.z),ax=L.ax,along=ax==='x'?[1,0]:[0,1],perp=ax==='x'?[0,1]:[1,0];
  const P3=(u,v)=>[L.x+along[0]*u+perp[0]*v,L.z+along[1]*u+perp[1]*v],dims=(a,p)=>ax==='x'?[a,p]:[p,a];
  const part=(a,h,p,u,v,yy,m,tg)=>{const [x,z]=P3(u,v),[w,d]=dims(a,p),o=stoneBox(w,h,d,x,yy,z,0,m||MAT.stone);return tg?goSt(o,tg):o;};   /* v4.81 tg = Gigan malli (gigasite.js) */
  const dark=mat(0x6a665e);
  part(1.1,4.6,1.1,-2.4,0,y+2.3,dark,'pilari');part(1.1,4.6,1.1,2.4,0,y+2.3,dark,'pilari');part(6.4,.95,1.4,0,0,y+5.1,dark,'otsa');
  part(8,.3,3,0,0,y+.15,mat(0x5b5853),'laatta');part(1.5,.5,1.5,-2.4,0,y+4.8,mat(0x6f6c66));part(1.5,.5,1.5,2.4,0,y+4.8,mat(0x6f6c66));
  for(const sgn of [-1,1]){part(.5,1.6,.5,sgn*4.4,sgn*.6,y+.8,mat(0x5b5853),'pilari');const [bx0,bz0]=P3(sgn*4.4,sgn*.6);const f=flameM(.22,.38,MAT.flame,bx0,y+1.8,bz0);statics.add(f);}
  // v1.37 (lista 3, kohta 41): koristelu – hehkuvat riimut pylväissä, lakikivi sarvineen, kivikulhot liekeillä, riimupaadet polun varrella,
  // portaat ja ulottuvuuden teema (Routa: jääpuikot, Kalma: kallot, Aarni: sammal ja köynnökset).
  {const gl=new THREE.MeshBasicMaterial({color:D.glow}),deco=(a,h,p,u,v,yy,m)=>{const [x,z]=P3(u,v),[w,d]=dims(a,p);const o=goSt(bx(w,h,d,m,x,yy,z,false),'riimu');statics.add(o);return o;};
   for(const su of [-2.4,2.4])for(const sv of [-.57,.57])for(let i=0;i<3;i++)deco(.34-(i%2)*.12,.22,.04,su+(i%2?.08:-.05),sv,y+1.4+i*.85,gl);
   part(1.2,1.1,1.7,0,0,y+5.95,mat(0x77736b),'laki');deco(.5,.5,.06,0,.87,y+5.95,gl);deco(.5,.5,.06,0,-.87,y+5.95,gl);
   for(const su of [-3.1,3.1]){const [hx,hz]=P3(su,0),hn=goTag(new THREE.Mesh(new THREE.ConeGeometry(.28,1.3,6),dark),'kivisarvi');hn.position.set(hx,y+5.9,hz);hn.rotation.z=ax==='x'?-Math.sign(su)*.7:0;hn.rotation.x=ax==='x'?0:Math.sign(su)*.7;statics.add(hn);}
   for(const sv of [-2.1,2.1]){part(3.6,.22,1,0,sv,y+.11,mat(0x5f5c56),'laatta');part(2.8,.2,.8,0,sv+Math.sign(sv)*.85,y+.05,mat(0x56534e),'laatta');}
   for(const [u,v] of [[-3.8,-2.6],[3.8,2.6],[3.8,-2.6],[-3.8,2.6]]){const h=1.9+Math.abs(u+v)*.12;part(.75,h,.35,u,v,y+h/2-.1,mat(0x6a6c70),'paasij');deco(.36,.9,.04,u,v+(v>0?-.19:.19),y+h*.55,gl);}
   for(const sgn of [-1,1]){const [bx1,bz1]=P3(sgn*4.4,sgn*.6),bowl=new THREE.Mesh(new THREE.CylinderGeometry(.42,.26,.32,10),mat(0x4a4744));bowl.position.set(bx1,y+1.75,bz1);statics.add(bowl);
     for(let i=0;i<4;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(.13,.55+i*.06,6),i%2?MAT.flame2:MAT.flame);const a2=i/4*TAU;f.position.set(bx1+Math.cos(a2)*.16,y+2.15,bz1+Math.sin(a2)*.16);statics.add(f);}}
   if(id==='portal1')for(let i=0;i<9;i++){const u=-2.9+i*.72,ic=new THREE.Mesh(new THREE.ConeGeometry(.09+Math.random()*.06,.5+Math.random()*.7,5),mat(0xcfe8ff,{roughness:.2}));const [ix,iz]=P3(u,(i%2?.55:-.55));ic.position.set(ix,y+4.35,iz);ic.rotation.x=Math.PI;statics.add(ic);}
   if(id==='portal2')for(const [u,v] of [[-2.4,.62],[2.4,.62],[-2.4,-.62],[2.4,-.62],[0,.75],[0,-.75]]){const [kx,kz]=P3(u,v),sk=new THREE.Group();sk.add(goSt(bx(.3,.26,.28,mat(0xe6e0cf),0,0,0,false),'kallo'),...[bx(.2,.08,.2,mat(0xd8d0bc),0,-.15,0,false),bx(.07,.07,.02,mat(0x1a1612),-.07,.03,.14,false),bx(.07,.07,.02,mat(0x1a1612),.07,.03,.14,false)].map(q=>goTag(q,'tyhja')));sk.position.set(kx,u===0?y+5.4:y+3.9,kz);sk.rotation.y=(ax==='x'?0:Math.PI/2)+(v<0?Math.PI:0);statics.add(sk);}
   if(id==='portal3'){for(const su of [-2.4,2.4])for(let i=0;i<6;i++){const [mx,mz]=P3(su+(Math.random()-.5)*.6,(Math.random()<.5?-.6:.6)),m2=new THREE.Mesh(new THREE.SphereGeometry(.18+Math.random()*.14,6,5),mat(0x4d6a3a));m2.position.set(mx,y+.4+Math.random()*4,mz);m2.scale.y=.5;statics.add(m2);}
     for(let i=0;i<7;i++){const u=-2.6+i*.86,[vx,vz]=P3(u,.62),vn=bx(.06,.8+Math.random()*1.4,.06,mat(0x3e5a2a),vx,y+4.2-(.4+Math.random()*.6),vz,false);statics.add(vn);}}}
  const [px,pz]=P3(0,0),gm=new THREE.MeshBasicMaterial({color:D.glow,transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false});
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(3.7,4.3),gm);plane.position.set(px,y+2.4,pz);plane.rotation.y=ax==='x'?0:Math.PI/2;statics.add(plane);
  const [w2,d2]=dims(3.7,.5);addBox(px-w2/2,y,pz-d2/2,px+w2/2,y+4.4,pz+d2/2,'static');
  const lock=new THREE.Group();lock.position.set(px,y+2.4,pz);lock.rotation.y=ax==='x'?0:Math.PI/2;
  const iron=mat(0x3a3a3a,{metalness:.6}),pads={};
  // v2.62 jokaisella lukolla oma riippulukko (Routaportissa kaksi: Jääavain ja Kalmon sinetti); avattu lukko katoaa
  D.locks.forEach((L,i)=>{const n=D.locks.length,u=n>1?(i-(n-1)/2)*1.25:0,pg=new THREE.Group();pg.position.x=u;pg.add(goSt(bx(.8,1,.3,iron,0,0,0),'lukko'),goSt(bx(.5,.5,.3,iron,0,.7,0),'lukkosanka'));
    if(n>1)pg.add(bx(.3,.3,.04,mat(ITEMS[L.it]?parseInt(ITEMS[L.it].c.slice(1),16):0x888888,{emissive:ITEMS[L.it]?parseInt(ITEMS[L.it].c.slice(1),16):0,emissiveIntensity:.5}),0,0,.17,false));
    lock.add(pg);pads[L.it]=pg;});
  for(const a of [-.55,.55]){const c=goSt(bx(4.2,.14,.14,iron,0,0,0,false),'ketju');c.rotation.z=a;lock.add(c);}statics.add(lock);
  lightSources.push({x:px,y:y+3,z:pz,c:D.glow,i:1.7,on:()=>true});
  const o={id,plane,lock,pads,ph:Math.random()*6};PORTALS.push(o);
  interactables.push({x:px,y:y+2,z:pz,r:3.2,label:()=>portalLocked(id)?portalLabel(id):`Astu portaaliin: ${D.n}`,use:()=>portalUse(id)});
}
const portalLocked=id=>!!REALMS[id].lock&&!fo('rl')[id]&&!fo('rs')[id];
/* v2.62 lukot: D.locks = [{it, alt, hint}] (Routaportissa kaksi). Avattu lukko fo('lk')[id][it]; kun kaikki auki → fo('rl')[id] (portti auki).
   Kummankin lukon voi avata ensin; vajaa tila tallentuu. Varmistus jumittumista vastaan (alt): lähde käyty (arkku avattu, ylimys tai
   edellinen pomo kaadettu) tai ulottuvuudessa jo käyty → lukko aukeaa ilman esinettä. */
const lockOpen=(id,it)=>!!(fo('lk')[id]&&fo('lk')[id][it]);
function lockSet(id,it){(fo('lk')[id]=fo('lk')[id]||{})[it]=1;}
const portalNeed=id=>REALMS[id].locks.filter(L=>!lockOpen(id,L.it));
const itNames=a=>a.map(it=>ITEMS[it].n).join(' ja ');
function portalLabel(id){const D=REALMS[id];if(D.locks.length<2)return `Lukittu portti – vaatii: ${ITEMS[D.lock].n}`;return 'Lukittu portti – vaatii: '+D.locks.map(L=>ITEMS[L.it].n+(lockOpen(id,L.it)?' ✓':' ✗')).join(', ');}
/* v3.79 käyttäjä: jos lukon avain on todella kadonnut (ei repussa, arkuissa, haudoissa eikä maassa – countAll 0) ja varareitti (alt) on täyttynyt,
   lukko avataan heti, jolloin portti myös näyttää avoimelta (ennen se näytti lukitulta ja aukesi vasta käytettäessä). Kutsu: story.js valuableCensus. */
function portalAutoOpen(){for(const id in REALMS){const D=REALMS[id];if(!D.locks||!portalLocked(id))continue;let opened=false;
    for(const L of portalNeed(id))if(countAll(L.it)===0&&(L.alt()||fo('rs')[id])){lockSet(id,L.it);opened=true;}
    if(opened&&!portalNeed(id).length){fo('rl')[id]=1;setPortalLook(id);msgA(`${D.n}: portti tunnistaa tekosi – se on nyt auki.`,'loot');}else if(opened)setPortalLook(id);}}
function setPortalLook(id){const p=PORTALS.find(q=>q.id===id);if(!p)return;const lk=portalLocked(id);p.lock.visible=lk;p.plane.material.color.setHex(lk?0x7a1a14:REALMS[id].glow);
  if(p.pads)for(const it in p.pads)p.pads[it].visible=!lockOpen(id,it);}
/* v4.52 portti kahdessa osassa: portalCore muuttaa maailman tilaa (lukot) ja kertoo tuloksen, portalShow näyttää sen pelaajalle.
   Moninpelissä isäntä ajaa portalCore:n vieraan avaimilla (netdun.js netPortalG → {t:'pu'}), vieras portalShow:n. Yksinpelissä kuten ennen. */
function portalCore(id,has,take){const D=REALMS[id];
  if(!portalLocked(id))return {r:'enter'};
  const put=[];let alt=false;
  for(const L of portalNeed(id)){if(has(L.it)){take(L.it);lockSet(id,L.it);put.push(L.it);}else if(L.alt()||fo('rs')[id]){lockSet(id,L.it);alt=true;}}
  const need=portalNeed(id);
  if(!need.length){fo('rl')[id]=1;setPortalLook(id);return {r:'open',put};}
  setPortalLook(id);
  if(put.length||alt)return {r:'part',put,need:need.map(L=>L.it)};
  return {r:'locked',put,need:need.map(L=>L.it),hint:need.map(L=>L.hint()).join(' ')};}
function portalShow(id,o){const D=REALMS[id],put=o.put||[],need=(o.need||[]).filter(it=>ITEMS[it]);setPortalLook(id);
  if(o.r==='enter'){enterRealm(id);return;}
  if(o.r==='open'){msg(put.length?`${itNames(put)} ${put.length>1?'sopivat lukkoihin':'sopii lukkoon'} – portti aukeaa!`:'Portti tunnistaa tekosi ja aukeaa.','loot');sfx('craft');shake(.15);return;}
  if(o.r==='part'){msg(`${put.length?itNames(put)+' sopii lukkoon':'Yksi lukoista tunnistaa tekosi ja aukeaa'}. Vielä puuttuu: ${itNames(need)}.`,'loot');sfx('craft');return;}
  if(D.reveal&&!flags.disc[D.reveal]){flags.disc[D.reveal]=1;msg(`${LOC[D.reveal].name} merkittiin karttaan.`,'loot');}
  msg(`Portti on lukittu. Tarvitset: ${itNames(need)}. ${String(o.hint||'')}`,'warn');sfx('hit');
}
function portalUse(id){if(typeof netPortalG==='function'&&netPortalG(id))return;   /* v4.52 vieras: isäntä päättää lukoista (netdun.js) */
  portalShow(id,portalCore(id,it=>invCount(it)>0,it=>invRemove(it,1)));}
for(const id of REALM_IDS)buildPortal(id);

/* ---------------- MATKUSTUS ---------------- */
function enterRealm(id){fadeTo(()=>{
  const R=ensureRealm(id);P.inDun=true;P.realm=id;P.pos.set(R.entry.x+.6,DUN.y+.05,R.entry.z);P.vy=0;P.vel.set(0,0,0);camYaw=-Math.PI/2;P.yaw=Math.PI/2;P.spawnProt=3.2;
  if(!(typeof netDunMobs==='function'&&netDunMobs())){   /* v4.52 moninpeli: isäntä lataa ulottuvuuden olennot, kun joku on siellä (netdun.js); vieraalla nuket */
  for(const m of [...mobs])if(m.dun)mobRemove(m);
  if(R.spw){R.spw.t=SPW_T-2;R.spw.list=[];}
  spawnRealmMobs(id);}ntEvent();msg(`${REALMS[id].n}. Portin suoja: et ole haavoittuva 3 sekuntiin.`);realmIntro(id);});}
// v1.42 (lista 4, kohta 17): ensimmäisellä käynnillä iso animoitu otsikko (ulottuvuuden värein, riimut, värinä); myöhemmin vain sivuviesti.
const RUNE_ROW='ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ ᚷ ᚹ ᚺ ᚾ ᛁ ᛃ ᛇ ᛈ ᛉ ᛊ ᛏ ᛒ ᛖ ᛗ ᛚ ᛜ ᛞ ᛟ'.split(' ');
let realmBanT=0;
function realmGoalText(id){const R=REALMS[id],b=MOBDEF[R.boss],it=ITEMS[R.key];return fo('rb')[id]?`${b.n} on kukistettu. Tutki rauhassa.`:`Kukista ${b.n} ja ota ${it?it.n:'sen aarre'}.`;}
function realmIntro(id){const t=realmGoalText(id),W={ok:()=>P.inDun&&P.realm===id&&realmGoalText(id)===t};   /* v4.92 odottava ohje jää pois, jos pomo ehti kaatua tai pelaaja lähti */
  if(fo('ri')[id]){msgA(t,'',W);return;}   /* v4.92 vasta hetken kuluttua saapumisesta (notices.js) */fo('ri')[id]=1;
  const el=$('#realmBan');if(!el){msgA(t,'',W);return;}const c='#'+REALMS[id].glow.toString(16).padStart(6,'0');el.style.setProperty('--rc',c);
  const rr=()=>Array.from({length:13},()=>RUNE_ROW[Math.random()*RUNE_ROW.length|0]).join('');$('#realmBanR1').textContent=rr();$('#realmBanR2').textContent=rr();
  $('#realmBanN').textContent=REALMS[id].n;$('#realmBanT').textContent=t;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');sfx('roar');realmSnd(id);shake(.35);
  clearTimeout(realmBanT);realmBanT=setTimeout(()=>el.classList.remove('on'),6500);msgA(t,'warn',W);}
function exitRealm(){fadeTo(()=>{ntEvent();for(const f of FIRELINES)f.t=0;
  const id=P.realm,F=portalFront(id);P.inDun=false;P.realm=null;{const S=safeSpot(F.x,F.z);P.pos.set(S.x,S.y,S.z);}P.vy=0;   /* v4.15 ei kiven sisään */P.vel.set(0,0,0);camYaw=Math.atan2(-F.fx,-F.fz);P.spawnProt=3.2;
  if(!(typeof netDunMobs==='function'&&netDunMobs()))for(const m of [...mobs])if(m.dun){if(m.def.ai==='rboss'&&!m.dead)delete fo('rbHp')[m.realm];mobRemove(m);}   /* v4.52 netdun.js */
  if(fo('rb')[id]&&typeof musDuskExit==='function')musDuskExit();});}// v1.33 (kohta 7): poistuminen parantaa pomon täyteen
function spawnRealmMobs(id){const R=BUILT[id],dk=fo('rm')[id]||(fo('rm')[id]={});
  R.mobs.forEach((s,i)=>{if(dk[i])return;const m=realmize(spawnMob(s.type,s.x,s.z,{y:DUN.y,dun:true,noBorn:1}),id);m.rmIdx=i;});
  if(!fo('rb')[id]){const b=spawnMob(REALMS[id].boss,R.boss.x,R.boss.z,{y:DUN.y,dun:true});b.realm=id;b.rmIdx='B';b.state='sleep';bossHide(b,(b.def.fh||4)+1.5);const hp=fo('rbHp')[id];if(hp)b.hp=Math.min(b.maxHp,hp);}}
// Kutsutaan, kun mobi kuolee: tallentaa vartijoiden, sisätilojen vihollisten ja pomojen kaatumisen.
function onMobKilled(m){
  if(m.siteK)fo('gk')[m.siteK+':'+m.gi]=1;
  if(m.realm&&m.rmIdx!==undefined){if(m.rmIdx==='B'){fo('rb')[m.realm]=1;const me=rbHere(m);if(me)msg(`${m.def.n} on kaatunut!`,'loot');bossVictory(m.type);   /* v1.94: viimeinen pomo → rauha */sfx('roar');if(me)shake(.4);const k=REALMS[m.realm].key;
    if(k){if(typeof ndKeyDrop==='function'&&ndKeyDrop(k,m)){if(me)msg(`${ITEMS[k].n} putosi – se avaa seuraavan portin.`,'loot');}else{giveOrDrop(k,1,m.pos.x,m.pos.y+1.2,m.pos.z);msg(`${ITEMS[k].n} – se avaa seuraavan portin.`,'loot');}}   /* v4.52 moninpelissä avain maahan pomon kohdalle (netdun.js) */
    if(typeof ndBossDown==='function')ndBossDown(m);}else{(fo('rm')[m.realm]||(fo('rm')[m.realm]={}))[m.rmIdx]=1;mobRespQueue(m.realm,m.rmIdx,m.type);}}
}

/* ---------------- ULOTTUVUUSVERSIOT (v0.91, kohta 8) ---------------- */
// Ulottuvuudessa syntyvä tavallinen mobi saa teeman mukaiset lisäosat, liekkimäisesti sykkivät silmät (ulottuvuuden väri, kirkastuvat
// jahdatessa) ja satunnaiset räpäytykset, +10 % terveyttä ja lisäsaaliin (REALM_LOOT). Ulkomaailman saman lajin mobit ennallaan.
const REALM_LOOT={portal1:[['luu',1,2],['rauta',0,1]],portal2:[['kupari',1,2],['luu',1,2]],portal3:[['pihka',1,2],['kupari',0,1]]};
const REALM_EYE={portal1:0x8fe6ff,portal2:0xff8a36,portal3:0x9aff7a};
/* v1.42 (lista 4, kohta 16): Kalmankammion kalmoista 10 % on jousikalmoja. v1.89: kirves pois, jousi VASEMPAAN käteen ja miekka oikeaan
   täsmälleen kuten pelaajalla (state.js: cat==='bow' → fig.handL). Lähellä se lyö miekalla, kauempana ampuu (ai.js: archerAI). */
function makeArcher(m){if(m.archer||m.type!=='kalmo')return m;m.archer=true;const h=m.f.hand,ch=h.children;for(let i=ch.length-2;i<ch.length;i++)if(ch[i])ch[i].visible=false;
  const b=makeHeld('jousi');b.rotation.set(-.15,0,0);m.f.handL.add(b);m.bow=b;
  const sw=makeHeld('miekka');sw.rotation.set(-.15,0,0);h.add(sw);m.sword=sw;return m;}
function realmize(m,id,doll){m.realm=id;if(m.def.ai==='rboss'||m.rv)return m;m.rv=1;if(!doll&&id==='portal2'&&m.type==='kalmo'&&Math.random()<.1)makeArcher(m);   /* v4.52 doll = vieraan nukke (jousi isännältä) */m.maxHp=Math.round(m.maxHp*1.1);m.hp=m.maxHp;
  const f=m.f,base=f.biped?f.torso:f.body,H=f.head,s=f.s||1,col=REALM_EYE[id];
  const add=(par,me)=>{me.castShadow=true;par.add(me);return me;};
  const sph=(par,r,mt,x,y,z,sx=1,sy=1,sz=1)=>{const me=new THREE.Mesh(new THREE.SphereGeometry(r,7,5),mt);me.position.set(x,y,z);me.scale.set(sx,sy,sz);return add(par,me);};
  const cn=(par,r,h,mt,x,y,z,rx=0,rz=0)=>{const me=new THREE.Mesh(new THREE.ConeGeometry(r,h,5),mt);me.position.set(x,y,z);me.rotation.set(rx,0,rz);return add(par,me);};
  // vartalon pinnan apupisteet: kaksijalkaisilla torso-mesh (paikallinen), nelijalkaisilla body-ryhmä (rungon korkeus by)
  const by=f.biped?0:(f.body.children[0]?f.body.children[0].position.y:.7*s),R=f.biped?.2*s:.3*s;
  if(id==='portal1'){const ice=smat(0xdff6ff,{flatShading:true,emissive:0x2a6080,emissiveIntensity:.5}),fr=smat(0xeef8ff,{flatShading:true});
    for(let i=0;i<7;i++){const a=i/7*TAU;sph(base,.06*s,fr,Math.sin(a)*R*.9,by+(f.biped?.15:.1*s)+(i%3)*.06*s,Math.cos(a)*R*.7,1.4,.5,1.2);}   // huurrekuori
    for(let i=0;i<6;i++){const a=i/6*TAU;cn(base,.025*s,(.14+(i%2)*.08)*s,ice,Math.sin(a)*R*.85,by+(f.biped?-.3*s:-.2*s),Math.cos(a)*R*.6,Math.PI);}   // jääpuikot
    for(let i=0;i<3;i++)cn(H,.02*s,.1*s,ice,(i-1)*.08*s,.42*s,-.02*s,0,(i-1)*.3);}
  else if(id==='portal2'){const robe=smat(0x3a1e1a,{flatShading:true,side:THREE.DoubleSide}),robe2=smat(0x2a1612,{flatShading:true}),br=smat(0xb07a3a,{flatShading:true,metalness:.6,roughness:.35});
    if(f.biped){const sk=new THREE.Mesh(new THREE.CylinderGeometry(.2*s,.3*s,.55*s,9,1,true),robe);sk.position.set(0,-.42*s,0);add(base,sk);
      const tc=new THREE.Mesh(new THREE.TorusGeometry(.1*s,.018*s,5,10),br);tc.rotation.x=Math.PI/2;tc.position.set(0,.06*s,0);add(H,tc);   // kaulakoru
      for(const a of [f.armL,f.armR]){const ring=new THREE.Mesh(new THREE.TorusGeometry(.06*s,.014*s,5,8),br);ring.rotation.x=Math.PI/2;ring.position.y=-.12*s;add(a,ring);}
      for(let i=0;i<3;i++)swayAdd(f,prt(base,.12*s,.5*s,.02*s,robe2,(i-1)*.13*s,-.15*s,-.17*s),.1,1.2+i*.3);   // selkäriepu
      if(m.type==='ylimys'){for(let i=0;i<6;i++){const a=i/6*TAU;cn(H,.03*s,.12*s,br,Math.sin(a)*.17*s,.5*s,Math.cos(a)*.17*s);}const cr=new THREE.Mesh(new THREE.TorusGeometry(.18*s,.025*s,5,12),br);cr.rotation.x=Math.PI/2;cr.position.y=.45*s;add(H,cr);
        swayAdd(f,prt(base,.5*s,.9*s,.03*s,robe,0,-.15*s,-.2*s),.06,.9);}}
    else for(let i=0;i<4;i++)sph(base,.05*s,br,(i-1.5)*.1*s,by+.25*s,.3*s,1,1,1);}
  else if(id==='portal3'){const moss=smat(0x3e6a2a,{flatShading:true}),vine=smat(0x2e5a22,{flatShading:true}),mush=smat(0x9aff7a,{flatShading:true,emissive:0x3a9a3a,emissiveIntensity:.8}),stem=smat(0xe8e0c8,{flatShading:true});
    for(let i=0;i<6;i++){const a=i/6*TAU;sph(base,.07*s,moss,Math.sin(a)*R*.85,by+(f.biped?.2*s:.18*s)+(i%2)*.05*s,Math.cos(a)*R*.6,1.3,.5,1.1);}
    for(let i=0;i<4;i++){const a=i/4*TAU+.4,x=Math.sin(a)*R*.7,z=Math.cos(a)*R*.5,y=by+(f.biped?.32*s:.28*s);cn(base,.012*s,.06*s,stem,x,y,z);const cp=sph(base,.04*s,mush,x,y+.04*s,z,1.2,.6,1.2);cp.castShadow=false;}   // hohtavat sienet
    for(let i=0;i<4;i++)swayAdd(f,prt(base,.025*s,.4*s,.025*s,vine,(i-1.5)*.1*s,by+(f.biped?-.25*s:-.1*s),(f.biped?.15:.25)*s),.15,1+i*.25);}
  // silmät: etsitään pään kirkkaat MeshBasic-pallot ja lisätään liekkimäinen hehku (halo + ylös venyvä kieli)
  const eyes=[];for(const c of H.children){if(c.isMesh&&c.material&&c.material.isMeshBasicMaterial){const cc=c.material.color;if(cc.r+cc.g+cc.b>.9&&c.position.z>0)eyes.push(c);}}
  m.eyeFx=[];const gm=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
  for(const e of eyes){const g=new THREE.Group();g.position.copy(e.position);g.position.z+=.01*s;H.add(g);const r=Math.max(.03,(e.geometry.parameters.radius||.03)*Math.max(e.scale.x,1));
    const halo=new THREE.Mesh(new THREE.SphereGeometry(r*1.6,8,6),gm);g.add(halo);const tongue=new THREE.Mesh(new THREE.ConeGeometry(r*1.1,r*4,6),gm);tongue.position.y=r*2;g.add(tongue);
    m.eyeFx.push({g,base:g.scale.clone(),tongue,ph:Math.random()*6});}
  m.blinkT=2+Math.random()*5;m.living=!f.biped||m.type==='hiisi';
  return m;}
// Silmien liekkimäinen sykintä (nopea epäsäännöllinen välke + hidas sykkimiskaari, kirkkaampi jahdatessa) ja räpäytykset 3–8 s välein.
function animEyes(m,dt){const chase=m.state==='chase',t=playTime;m.blinkT-=dt;const blink=m.blinkT<0&&m.blinkT>-.13;if(m.blinkT<-.13)m.blinkT=3+Math.random()*5;
  for(const e of m.eyeFx){const fl=.75+.25*Math.sin(t*17+e.ph)*Math.sin(t*6.3+e.ph*2)+.15*Math.sin(t*2.1+e.ph),k=(chase?1.35:1)*fl;
    e.g.scale.set(k,blink?.08:k*(1+.25*Math.sin(t*11+e.ph)),k);e.tongue.scale.y=.6+.6*Math.abs(Math.sin(t*9+e.ph))*(chase?1.4:1);e.tongue.visible=!blink;}}
/* ---------------- VAIHEITTAINEN POMO ---------------- */
function summonMinions(m,n,cap=4){const R=REALMS[m.realm],cnt=mobs.filter(o=>o.boss===m&&!o.dead).length;
  for(let i=0;i<n&&cnt+i<cap;i++){const a=i/n*TAU+Math.random(),k=realmize(spawnMob(R.mobs[0],m.pos.x+Math.cos(a)*4.5,m.pos.z+Math.sin(a)*4.5,{y:DUN.y,dun:true}),m.realm);k.boss=m;k.state='chase';}
  shockwave(m.pos.x,m.pos.y,m.pos.z,6,REALMS[m.realm].glow);if(typeof nbFx==='function')nbFx(m,{k:'sw',x:nwRf(m.pos.x),y:nwRf(m.pos.y),z:nwRf(m.pos.z),r:6,c:REALMS[m.realm].glow});}
// v1.42 (lista 4, kohta 14): tulilinja – 8 m liekkivana pomosta pelaajaa kohti (pysähtyy seinään), 20 vahinkoa kerran + palaminen 4 s, kestää 5 s.
const FIRELINES=[];
function fireLine(m,T){T=T||TP;const R=BUILT[m.realm];if(!R)return;const A=typeof nbLineAim==='function'?nbLineAim(m,T):null,a=Math.atan2((A?A.x:T.pos.x)-m.pos.x,(A?A.z:T.pos.z)-m.pos.z),sx=Math.sin(a),sz=Math.cos(a),y=m.pos.y;   /* v4.52 kohdepelaajaa (TP) kohti */
  let len=0;for(let s=1;s<=8;s+=.25){if(pointBlocked(m.pos.x+sx*s,y+.6,m.pos.z+sz*s,false,true))break;len=s;}
  if(rbHere(m)){shake(.35);if(typeof rumble==='function')rumble('slam',rumbleK(m.pos.x,m.pos.z,6,30));}
  if(typeof nbFx==='function')nbFx(m,{k:'fl',x:nwRf(m.pos.x),y:nwRf(y),z:nwRf(m.pos.z),a:nwRf(a),l:len});
  fireLineAdd(R,m.pos.x,y,m.pos.z,a,len,false);}
/* v4.52 tulilinjan kuva ja vahinkoalue; vis = vieraan näkemä isännän linja (vahinko tulee isännältä) */
function fireLineAdd(R,mx,y,mz,a,len,vis){const sx=Math.sin(a),sz=Math.cos(a),g=new THREE.Group();
  const fl=[];for(let s=1;s<=len;s+=.5){const c=new THREE.Mesh(new THREE.ConeGeometry(.22,.9,6),(s*2)%2?MAT.flame2:MAT.flame);c.position.set(mx+sx*s+(Math.random()-.5)*.25,y+.4,mz+sz*s+(Math.random()-.5)*.25);g.add(c);fl.push(c);}
  R.g.add(g);sfx('slam');if(typeof gfiFireLine==='function')gfiFireLine(mx,y,mz,a,len);burst(mx+sx*2,y+.3,mz+sz*2,0xff7a2a,14,5);
  const L={x:mx+sx*(1+len)/2,y:y+1,z:mz+sz*(1+len)/2,c:0xff7a2a,i:1.6,on:()=>true};lightSources.push(L);updateLights();
  FIRELINES.push({x0:mx+sx,z0:mz+sz,x1:mx+sx*len,z1:mz+sz*len,y,t:5,hit:false,g,fl,R,L,vis:!!vis});}
function updateFireLines(dt){for(let i=FIRELINES.length-1;i>=0;i--){const f=FIRELINES[i];f.t-=dt;
    f.fl.forEach((c,j)=>{const k=Math.min(1,f.t/1);c.scale.set(k,k*(.6+.6*Math.abs(Math.sin(playTime*12+j*1.7))),k);});
    if(typeof nbFireHit==='function')nbFireHit(f);   /* v4.52 isäntä: vieraat linjalla (netboss.js) */
    if(!f.vis&&P.inDun&&P.realm&&f.R===BUILT[P.realm]&&!P.dead&&Math.abs(P.pos.y-f.y)<1.5){const vx=f.x1-f.x0,vz=f.z1-f.z0,l2=vx*vx+vz*vz||1,u=clamp(((P.pos.x-f.x0)*vx+(P.pos.z-f.z0)*vz)/l2,0,1);
      if(dist2(P.pos.x,P.pos.z,f.x0+vx*u,f.z0+vz*u)<.75*.75){if(!f.hit){f.hit=true;HURT_K=1;hurtPlayer(20,f.x0,f.z0);msg('Tulilinja polttaa!','warn');}P.burnT=Math.max(P.burnT||0,4);}}
    if(f.t<=0){f.R.g.remove(f.g);const j=lightSources.indexOf(f.L);if(j>=0)lightSources.splice(j,1);updateLights();FIRELINES.splice(i,1);}}}
// v1.42 (kohta 15): loppuvaihe alle 30 %: pomo hehkuu punaisena (materiaalit kopioidaan), vain ryntäyksiä ~1,5 s välein, 5 kalmoa 20 s välein.
function bossFinalGlow(m){m.f.g.traverse(o=>{if(o.isMesh&&o.material&&o.material.emissive){o.material=o.material.clone();o.material.userData.fin=1;}});m.finMats=[];m.f.g.traverse(o=>{if(o.isMesh&&o.material&&o.material.userData&&o.material.userData.fin)m.finMats.push(o.material);});}
// v1.91: onko piste pomohuoneessa? Säteiden väliin interpoloitu ääriviiva tai varaetäisyys (keskim. keskeltä seinään).
/* v4.52 onko oma pelaaja pomon tilassa (yksinpelissä aina): moninpelin isäntä ei näe toisen ulottuvuuden tärinää ja ilmoituksia */
function rbHere(m){return !m.dun||P.inDun&&String(P.realm||'dun')===String(m.realm||'dun');}
function inBossRoom(R,x,z){const Q=R&&R.room;if(!Q)return false;const dx=x-Q.x,dz=z-Q.z,d=Math.hypot(dx,dz);
  if(d<Q.avg)return true;const N=Q.rays.length,f=((Math.atan2(dz,dx)/TAU)%1+1)%1*N,i=Math.floor(f)%N,j=(i+1)%N;return d<=lerp(Q.rays[i],Q.rays[j],f-Math.floor(f));}
function realmBossAI(m,dt,dx,dz,dist){
  const d=m.def,f=m.f;
  if(f.sway)for(const w of f.sway){w.m.rotation.z=w.bz+Math.sin(playTime*w.f+w.p)*w.a;w.m.rotation.x=w.bxr+Math.cos(playTime*w.f*.8+w.p)*w.a*.6;}
  if(m.chPose&&!(m.act&&m.act.k==='charge'))bossChargeReset(m);   // v1.90: keskeytynyt ryntäys ei jätä etukenoa
  /* v1.90: nukkuva pomo odottaa NÄKYMÄTTÖMÄNÄ maan alla (bossHide) eikä vilahda näkyviin. Herää vasta kun pelaaja astuu huoneeseen:
     etäisyys + näköyhteys pomon paikalta (seinät estävät). 8 s herätys (effects.js bossRisePose); pomo huomaa pelaajan nostaessaan päänsä. */
  if(m.state==='sleep'){const gy=m.riseY??DUN.y;f.g.visible=false;m.sinking=1;
    // v1.91: herätys kun pelaaja astuu pomohuoneeseen (inBossRoom: huoneen ääriviiva tai varaetäisyys = keskim. matka keskeltä seinään)
    const wk=typeof nbWakeBy==='function'?nbWakeBy(m,gy,dist):null;   /* v4.52 moninpeli: kuka tahansa samassa ulottuvuudessa (netboss.js); yksinpelissä null */
    if(wk!==null?wk:!P.dead&&!devOn('unseen')&&(P.spawnProt||0)<=0&&Math.abs(P.pos.y-gy)<4&&P.inDun===!!m.dun&&(m.devSpawn?dist<10:P.realm===m.realm&&inBossRoom(BUILT[m.realm],P.pos.x,P.pos.z))){m.state='rise';m.t=0;m.woke=0;sfx('slam',.45,.6);}
    return;}
  if(m.state==='rise'||m.state==='intro'){m.t+=dt;if(m.t>5.9)m.yaw=lerpAngle(m.yaw,Math.atan2(dx,dz),kExp(3,dt));   // nukkuu kunnes nostaa päänsä
    if(bossRisePose(m,dt,m.riseY??DUN.y,(d.fh||4)+1.5))return;
    m.pos.y=m.riseY??DUN.y;m.sinking=0;m.state='chase';m.phase=1;m.t=0;if(rbHere(m))bossWakeRoar(m);else Object.assign(m,{woke:1,angerDone:1,angerTry:99,inChase:1,chT:3});return;}   /* v4.52 isäntä muualla: ei ilmoitusta (vieraan nukke karjaisee itse) */
  const ph=m.hp>m.maxHp*.66?1:m.hp>m.maxHp*.33?2:3;
  if(ph>(m.phase||1)){m.phase=ph;m.act=null;sfx('roar');bossRoar(m);rbHere(m)&&shake(.6);if(typeof nbFx==='function'){nbFx(m,{k:'roar'});nbFx(m,{k:'msg',m:`${d.n} raivostuu!`});nbFx(m,{k:'sw',x:nwRf(m.pos.x),y:nwRf(m.pos.y),z:nwRf(m.pos.z),r:10,c:REALMS[m.realm].glow});}if(typeof rumble==='function'&&rbHere(m))rumble('slam',rumbleK(m.pos.x,m.pos.z,6,30));shockwave(m.pos.x,m.pos.y,m.pos.z,10,REALMS[m.realm].glow);rbHere(m)&&msg(`${d.n} raivostuu!`,'warn');if(d.sum.includes(ph))summonMinions(m,ph===2?2:3);}
  if(TP.dead){m.state='sleep';m.woke=0;m.act=null;bossChargeReset(m);m.pos.x=m.home.x;m.pos.z=m.home.z;bossHide(m,(d.fh||4)+1.5);return;}// v0.75: ei parane; v1.90: vajoaa piiloon kotipaikalleen ja herää uudelleen kun pelaaja palaa
  const sp=ph===3?1.25:ph===2?1.1:1,pr=TP.spawnProt>0;   /* v4.52 kohdepelaaja (TP); kaikki kuolleet → TP.dead */
  const slow=d.kit.includes('throw')?BOSS_SLOW:1;   // v0.89: kiviä heittävä ulottuvuuspomo +10 % viive
  if(d.fireLine&&m.hp<=m.maxHp*.5&&!m.fin)m.flT=(m.flT??4)-dt;   // tulilinjan ajastin kulkee myös hyökkäysten aikana
  if(m.act){const a=m.act;a.t+=dt/slow;
    if(a.k==='swipe'){f.armR.rotation.x=a.t<.8?-2.6*a.t/.8:lerp(-2.6,-.2,Math.min(1,(a.t-.8)/.2));if(a.t>=.8&&!a.hit){a.hit=1;sfx('swing');if(dist<d.range+.8&&(Math.sin(m.yaw)*dx+Math.cos(m.yaw)*dz)/(dist||1)>.1)mobHurtP(m,d.dmg,m.pos.x,m.pos.z);}if(a.t>1.4)m.act=null;}
    else if(a.k==='slam'){slamArms(f,a.t,1.1);if(a.t>=1.1&&!a.hit){a.hit=1;sfx('slam');rbHere(m)&&shake(.6);if(typeof rumble==='function'&&rbHere(m))rumble('slam',rumbleK(m.pos.x,m.pos.z,6,30));const fx=m.pos.x+Math.sin(m.yaw)*2.5,fz=m.pos.z+Math.cos(m.yaw)*2.5;slamZone(fx,m.pos.y,fz,SLAM_R,REALMS[m.realm].glow);burst(fx,m.pos.y+.3,fz,REALMS[m.realm].wall,16,7);if(typeof nbFx==='function')nbFx(m,{k:'slam',x:nwRf(fx),y:nwRf(m.pos.y),z:nwRf(fz),c:REALMS[m.realm].glow,w:REALMS[m.realm].wall});
      for(const T of bossTgts(m,40))if(dist2(fx,fz,T.pos.x,T.pos.z)<SLAM_R*SLAM_R&&T.pos.y-m.pos.y<1.5){if(T===P)hurtPlayer(stompDmg(d.dmg*1.2),fx,fz);else bossHurt(T,m,stompDmgT(T,d.dmg*1.2),fx,fz);}}   /* v4.52 kaikki alueella (bossTgts) */if(a.t>1.9)m.act=null;}
    else if(a.k==='charge'){bossChargePose(m,a);if(!a.s1){a.s1=1;tgSnd(m,'ryntays_lataus');}if(a.t>=.6&&!a.s2){a.s2=1;tgSnd(m,'ryntays');}   /* v2.17 ryntäyksen äänet */const CT=a.tg&&!a.tg.dead?a.tg:null;   /* v4.54 moninpeli: ryntäyksen kohde (netboss.js nbChargeTgt) */
      if(a.t<.6){m.yaw=lerpAngle(m.yaw,CT?Math.atan2(CT.pos.x-m.pos.x,CT.pos.z-m.pos.z):Math.atan2(dx,dz),dt*6);}else{moveMob(m,Math.sin(m.yaw),Math.cos(m.yaw),14*sp,dt);if(typeof nbChargeStep==='function')nbChargeStep(m,a,CT,dt);if(CT&&typeof bossTgts==='function'){a.hs=a.hs||new Set();for(const T of bossTgts(m,40)){if(a.hs.has(T)||Math.hypot(T.pos.x-m.pos.x,T.pos.z-m.pos.z)>=2.8)continue;a.hs.add(T);bossHurt(T,m,d.dmg*1.1,m.pos.x,m.pos.z);if(T===P){P.vel.x+=Math.sin(m.yaw)*10;P.vel.z+=Math.cos(m.yaw)*10;}else{T.kbx+=Math.sin(m.yaw)*10;T.kbz+=Math.cos(m.yaw)*10;}}}else if(!a.hit&&dist<2.8){a.hit=1;mobHurtP(m,d.dmg*1.1,m.pos.x,m.pos.z);if(TP===P){P.vel.x+=Math.sin(m.yaw)*10;P.vel.z+=Math.cos(m.yaw)*10;}else{TP.kbx+=Math.sin(m.yaw)*10;TP.kbz+=Math.cos(m.yaw)*10;}}}if(a.t>1.6){m.act=null;bossChargeReset(m);if(typeof nbAfterCharge==='function')nbAfterCharge(m);}}
    else if(a.k==='throw'){f.armR.rotation.x=-2.8*Math.min(1,a.t/.8);if(a.t>=.8&&!a.hit){a.hit=1;const hp=new V3();f.hand.getWorldPosition(hp);
        const TL=typeof nbThrowTgts==='function'?nbThrowTgts(m,a,TP):[TP];   /* v4.55 moninpeli: yksi arvottu pelaaja (kauempi hieman todennäköisemmin) tai 5 % kaikkiin, loppuraivossa ennakko (netboss.js) */
        for(const T of TL){const lk=.6+(typeof nbLead==='function'?nbLead(m,T):0),to=new V3(T.pos.x+T.vel.x*lk,T.pos.y,T.pos.z+T.vel.z*lk);throwRock(hp,to,22);if(typeof nbFx==='function')nbFx(m,{k:'rock',f:[hp.x,hp.y,hp.z].map(nwRf),to:[to.x,to.y,to.z].map(nwRf)});}}if(a.t>1.3)m.act=null;}
    else if(a.k==='nova'){f.armR.rotation.x=f.armL.rotation.x=-2.9*Math.min(1,a.t/1.2);if(a.t>=1.2&&!a.hit){a.hit=1;sfx('slam');rbHere(m)&&shake(.7);if(typeof rumble==='function'&&rbHere(m))rumble('slam',rumbleK(m.pos.x,m.pos.z,6,30));slamZone(m.pos.x,m.pos.y,m.pos.z,NOVA_R,REALMS[m.realm].glow);burst(m.pos.x,m.pos.y+.4,m.pos.z,REALMS[m.realm].glow,22,8);if(typeof nbFx==='function')nbFx(m,{k:'slam',x:nwRf(m.pos.x),y:nwRf(m.pos.y),z:nwRf(m.pos.z),r:NOVA_R,c:REALMS[m.realm].glow,w:REALMS[m.realm].glow});
      for(const T of bossTgts(m,40))if(Math.hypot(T.pos.x-m.pos.x,T.pos.z-m.pos.z)<NOVA_R&&T.pos.y-m.pos.y<.9){if(T===P)hurtPlayer(stompDmg(d.dmg*1.1),m.pos.x,m.pos.z);else bossHurt(T,m,stompDmgT(T,d.dmg*1.1),m.pos.x,m.pos.z);}}if(a.t>1.8)m.act=null;}
    else if(a.k==='fireline'){const st=a.t%1.05;f.armR.rotation.x=f.armL.rotation.x=st<.7?-2.8*st/.7:lerp(-2.8,-.3,Math.min(1,(st-.7)/.15));if(st<.7)m.yaw=lerpAngle(m.yaw,Math.atan2(dx,dz),dt*5);
      const k=Math.floor(a.t/1.05);if(st>=.7&&a.done<=k&&k<a.n){a.done=k+1;fireLine(m,a.mp&&typeof nbNearest==='function'?nbNearest(m,40):null);}   /* v4.54 moninpeli: lähin juuri silloin */if(a.t>a.n*1.05)m.act=null;}   // 1–3 iskua, 0,7 s ennakko kukin
    else if(a.k==='summon'){f.armR.rotation.x=f.armL.rotation.x=-2.6*Math.min(1,a.t/1);if(a.t>=1&&!a.hit){a.hit=1;sfx('roar');bossRoar(m,{p:1.08,v:.85});if(typeof nbFx==='function')nbFx(m,{k:'roar',p:1.08,v:.85});summonMinions(m,2);m.sumT=22;}if(a.t>1.6)m.act=null;}
    f.g.position.copy(m.pos);f.g.rotation.y=m.yaw;return;}
  m.sumT=(m.sumT||0)-dt;
  if(d.final&&!m.fin&&m.hp<m.maxHp*.3){m.fin=true;m.finSum=0;bossFinalGlow(m);sfx('roar');bossRoar(m,{p:.88});rbHere(m)&&shake(.8);if(typeof rumble==='function'&&rbHere(m))rumble('slam',rumbleK(m.pos.x,m.pos.z,6,30));shockwave(m.pos.x,m.pos.y,m.pos.z,12,0xff3020);rbHere(m)&&msg(`${d.n} hehkuu punaisena – viimeinen raivo!`,'warn');
    if(typeof nbFx==='function'){nbFx(m,{k:'roar',p:.88});nbFx(m,{k:'sw',x:nwRf(m.pos.x),y:nwRf(m.pos.y),z:nwRf(m.pos.z),r:12,c:0xff3020});nbFx(m,{k:'msg',m:`${d.n} hehkuu punaisena – viimeinen raivo!`});}}
  if(m.fin){const p=.6+.4*Math.sin(playTime*6);for(const mt of m.finMats)mt.emissive.setRGB(.9*p,.08*p,.03*p);
    m.finSum-=dt;if(m.finSum<=0&&!pr){m.finSum=20;summonMinions(m,5,12);}
    if(m.atkCd<=0&&!pr){m.act={k:'charge',t:0,tg:typeof nbChargeTgt==='function'?nbChargeTgt(m,null):null};m.chargeT=playTime;m.atkCd=1.5+1.6;}   // ryntäys kestää 1,6 s + 1,5 s väli
  }
  else if(d.fireLine&&m.hp<=m.maxHp*.5&&!pr&&m.flT<=0){m.flT=20;{const pn=typeof nbLineN==='function'?nbLineN(m,40):1;m.act={k:'fireline',t:0,n:1+(Math.random()*3|0)+pn-1,done:0,mp:pn>1};}   /* v4.54 moninpeli: +1 isku jokaista lisäpelaajaa kohden */m.atkCd=.8;}
  else if(m.atkCd<=0&&!pr){
    const nm=mobs.filter(o=>o.boss===m&&!o.dead).length;
    const kit=d.kit.filter(k=>k!=='nova'||ph>=3).filter(k=>k!=='summon'||(ph>=2&&nm<3&&m.sumT<=0));
    const near=dist<6;let pool=kit.filter(k=>near?(k==='swipe'||k==='slam'||k==='nova'):(k==='charge'||k==='throw'||k==='summon'||k==='nova'));
    if(playTime-(m.chargeT||-99)<(d.chargeGap||BOSS_CHARGE_GAP))pool=pool.filter(k=>k!=='charge');   // v1.17 ryntäys max 1 / 10 s
    if(!pool.length)pool=kit.filter(k=>k!=='charge'||playTime-(m.chargeT||-99)>=(d.chargeGap||BOSS_CHARGE_GAP));
    if(d.noAir)pool=pool.filter(k=>k!=='swipe'||dist<d.range+.6);   // v1.42: ei huitaise ilmaa
    if(!pool.length&&d.noAir)m.atkCd=.25;else{if(!pool.length)pool=['swipe'];m.act={k:pool[(Math.random()*pool.length)|0],t:0};if(m.act.k==='charge'){m.chargeT=playTime;if(typeof nbChargeTgt==='function')m.act.tg=nbChargeTgt(m,null);}m.atkCd=(ph===1?1.9:ph===2?1.4:1)*slow;}
  }
  if(!m.act){moveMob(m,dx,dz,dist>d.range*.9?d.run*sp:0,dt);if(dist<=d.range+1)m.yaw=lerpAngle(m.yaw,Math.atan2(dx,dz),dt*4);animMob(m,dt);}
  else{f.g.position.copy(m.pos);f.g.rotation.y=m.yaw;}
}

/* ---------------- PÄIVITYS ---------------- */
// Kalmanpesän murskaus hakulla. Palauttaa true, jos isku osui pesään (muut aseet eivät tee vahinkoa).
let spwWarnT=0;
function hitSpawner(w){if(!P.inDun||!P.realm)return false;const R=BUILT[P.realm],S=R&&R.spw;if(!S)return false;
  const dx=S.x-P.pos.x,dz=S.z-P.pos.z,d=Math.hypot(dx,dz),fx=Math.sin(P.yaw),fz=Math.cos(P.yaw);
  if(d>w.range+1.1||(d>1.2&&(dx*fx+dz*fz)/d<.4))return false;
  // v0.93: pesän voi murskata millä tahansa (myös nyrkillä); muulla kuin hakulla isku tekee puolet kivihakun vahingosta (2× aika)
  const dmg=w.pick?(9+w.pick*3)*(1+.25*((w.q||1)-1)):6;if(!w.pick&&playTime>spwWarnT){spwWarnT=playTime+8;msg('Hakulla Kalmanpesä murskautuu kaksi kertaa nopeammin.');}
  if(typeof netSpwHitG==='function'&&netSpwHitG(P.realm,dmg)){const D=REALMS[P.realm];shake(.1);burst(S.x,S.y0+1.4,S.z,0x6e665c,8,4);burst(S.x,S.y,S.z,D.glow,5,3);sfx('pick');return true;}   /* v4.52 vieras: isäntä murskaa (netdun.js) */
  return spwDamage(P.realm,dmg,null);}
/* v4.52 isku pesään (yksinpeli: oma isku; moninpelin isäntä: myös vieraan isku, by = vieraan tunniste → XP ja viesti hänelle) */
function spwDamage(id,dmg,by){const R=BUILT[id],S=R&&R.spw;if(!S)return false;const me=P.inDun&&P.realm===id,D=REALMS[id];
  S.hp-=dmg;if(me){shake(.1);burst(S.x,S.y0+1.4,S.z,0x6e665c,8,4);burst(S.x,S.y,S.z,D.glow,5,3);}
  if(S.hp>0){if(me){sfx('pick');floatText(Math.ceil(S.hp/SPW_HP*100)+' %',S.x,S.y0+3.3,S.z,'#d9d2c3');}if(typeof ndFx==='function')ndFx(id,{k:'sph',x:S.x,z:S.z,p:Math.ceil(S.hp/SPW_HP*100)});return true;}
  // tuhoutui
  spwBreak(id);fo('sd')[id]=1;
  {const dk=fo('rm')[id]||(fo('rm')[id]={});R.mobs.forEach((q,i)=>{if(dist2(q.x,q.z,S.x,S.z)<12*12)dk[i]=1;});}   /* v0.93: pesän ympärille ei enää synny huoneen mobeja */
  if(me){sfx('crumble');shake(.5);}shockwave(S.x,S.y0+.2,S.z,4,D.glow);burst(S.x,S.y0+1,S.z,0x6e665c,24,7);
  for(const [it,n] of [['luu',4],['kivi',4],...(id==='portal2'?[['kupari',3]]:id==='portal3'?[['pihka',3]]:[])])if(ITEMS[it])for(let j=0;j<n;j++)spawnDrop(it,1,S.x+(Math.random()-.5)*1.6,S.y0+1,S.z+(Math.random()-.5)*1.6);
  if(by&&typeof ndXpTo==='function')ndXpTo(by,40,'Kalmanpesä murskattu','Murskasit Kalmanpesän – se ei enää nostata vihollisia.');
  else{addXp(40,'Kalmanpesä murskattu');msg('Murskasit Kalmanpesän – se ei enää nostata vihollisia.','loot');}return true;}
/* v4.52 pesän rakenteet pois ja rauniot tilalle (isäntä murskatessa, vieras isännän tiedosta flags.sd) */
function spwBreak(id){const R=BUILT[id],S=R&&R.spw;if(!S)return;R.g.remove(S.g);for(const c of S.cols){gridRemove(c);const i=R.cols.indexOf(c);if(i>=0)R.cols.splice(i,1);}if(S.light)S.light.on=()=>false;
  spwRubble(R,S.x,S.y0,S.z);R.spw=null;}
// Murskatun pesän rauniot: matalia kiviä ja luita (ei törmäystä)
function spwRubble(R,x,y0,z){const r=mulberry32(((x*73)^(z*37))|0);for(let k=0;k<9;k++){const a=r()*TAU,d=r()*1.1,s=.25+r()*.35;const m=bx(s,.12+r()*.25,s*(.7+r()*.6),mat(k%3?0x3a3632:0x2a2622),x+Math.cos(a)*d,y0+.08,z+Math.sin(a)*d,false);m.rotation.y=r()*3;R.g.add(m);}
  for(let k=0;k<5;k++){const a=r()*TAU,d=.6+r()*.9;const m=bx(.22,.2,.25,BONE_M,x+Math.cos(a)*d,y0+.1,z+Math.sin(a)*d,false);m.rotation.set(r(),r()*3,r());R.g.add(m);}}
function updateDungeons(dt){
  if(P.spawnProt>0)P.spawnProt-=dt;
  updateMist(dt);updateDrips(dt);updateFireLines(dt);
  for(const id in BUILT)BUILT[id].g.visible=P.inDun&&P.realm===id;
  const RR=P.inDun&&P.realm?BUILT[P.realm]:null,S=RR&&RR.spw;
  if(S){S.cr.rotation.y+=dt*1.5;S.cr.position.y=S.y+Math.sin(playTime*2)*.15;S.list=S.list.filter(m=>!m.dead&&mobs.includes(m));S.cr.scale.setScalar(S.list.length?.8:1+S.t/SPW_T*.6);
    if(!(typeof netDunSpw==='function'&&netDunSpw(dt)))spwStep(P.realm,S,dt,!P.dead&&!(P.spawnProt>0)&&dist2(S.x,S.z,P.pos.x,P.pos.z)<26*26);}   /* v4.52 moninpeli: isäntä kaikissa ulottuvuuksissa, vieras ei synnytä (netdun.js) */
  for(const p of PORTALS){const lk=portalLocked(p.id);if(p.lk!==lk){p.lk=lk;setPortalLook(p.id);}p.plane.material.opacity=lk?.28:.5+.2*Math.sin(playTime*2.2+p.ph);}
  if(DEV){devRoomOutline();devRouteLine(dt);}
  // v1.94: pomopalkki hoidetaan yhdessä paikassa (ui.js bossBarTick) kaikille pomoille
}
/* v4.52 Kalmanpesän herätys omaksi funktioksi (moninpelissä isäntä ajaa sen jokaiselle ulottuvuudelle, jossa joku on): near = pelaaja lähellä */
function spwStep(id,S,dt,near){S.list=S.list.filter(m=>!m.dead&&mobs.includes(m));
  if(!S.list.length&&near&&!devOn('freeze')){S.t+=dt;if(S.t>=SPW_T){S.t=0;const D=REALMS[id];
      for(let i=0;i<3;i++){const a=i/3*TAU+Math.random(),m=realmize(spawnMob(D.spw,S.x+Math.cos(a)*3.2,S.z+Math.sin(a)*3.2,{y:DUN.y,dun:true}),id);m.state='chase';S.list.push(m);}
      if(typeof ndFx==='function')ndFx(id,{k:'spw',x:S.x,y:S.y,z:S.z,c:D.glow,m:S.seen?'':'Kalmanpesä herää – murskaa se!'});
      if(P.inDun&&P.realm===id){shockwave(S.x,DUN.y+.2,S.z,5,D.glow);burst(S.x,S.y,S.z,D.glow,16,5);sfx('roar');if(!S.seen)msg('Kalmanpesä herää – murskaa se!','warn');}S.seen=1;}}}
/* ---------------- DEV (v1.91): pomohuoneen ääriviiva ja siirrot (Ö-valikko, ui.js renderDevM) ---------------- */
// Ääriviiva näkyy seinien läpi, kun DEV-täppä bossLine on päällä ja olet ulottuvuudessa: huoneen reuna lattialla ja 2,5 m korkeudella,
// pystytolpat, pomon paikka (pylväs) ja varaetäisyyden ympyrä (himmeämpi). Pelaajan ollessa huoneessa viiva kirkastuu.
let ROOMLINE=null;
function devRoomOutline(){const on=devOn('bossLine')&&P.inDun&&P.realm&&BUILT[P.realm]&&BUILT[P.realm].room;
  if(!on){if(ROOMLINE)ROOMLINE.g.visible=false;return;}
  if(!ROOMLINE||ROOMLINE.id!==P.realm){if(ROOMLINE){scene.remove(ROOMLINE.g);ROOMLINE.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});}
    const Q=BUILT[P.realm].room,col=REALMS[P.realm].glow,g=new THREE.Group(),y=DUN.y,N=Q.rays.length,mk=(c,o)=>new THREE.LineBasicMaterial({color:c,transparent:true,opacity:o,depthTest:false,depthWrite:false,fog:false});
    const ln=(pts,m,loop)=>{const L=new (loop?THREE.LineLoop:THREE.LineSegments)(new THREE.BufferGeometry().setFromPoints(pts),m);L.renderOrder=999;L.frustumCulled=false;g.add(L);return L;};
    const edge=mk(col,.95),post=mk(0xffffff,.6),fb=mk(0xffd36a,.45),P2=(i,h)=>new THREE.Vector3(Q.x+Math.cos(i/N*TAU)*Q.rays[i],y+h,Q.z+Math.sin(i/N*TAU)*Q.rays[i]);
    const lo=[],hi=[],ps=[];for(let i=0;i<N;i++){lo.push(P2(i,.12));hi.push(P2(i,2.5));if(i%4===0)ps.push(P2(i,.12),P2(i,2.5));}
    ln(lo,edge,1);ln(hi,edge,1);ln(ps,post,0);
    const cc=[];for(let i=0;i<64;i++){const a=i/64*TAU;cc.push(new THREE.Vector3(Q.x+Math.cos(a)*Q.avg,y+.2,Q.z+Math.sin(a)*Q.avg));}ln(cc,fb,1);
    ln([new THREE.Vector3(Q.x,y,Q.z),new THREE.Vector3(Q.x,y+RCH,Q.z)],mk(0xff5a4a,.9),0);
    scene.add(g);ROOMLINE={g,id:P.realm,edge};}
  ROOMLINE.g.visible=true;ROOMLINE.edge.opacity=inBossRoom(BUILT[P.realm],P.pos.x,P.pos.z)?1:.55+.25*Math.sin(playTime*4);}
/* v1.92 DEV: valkoinen reittiviiva lyhintä reittiä pomohuoneeseen (täppä route, Ö-valikko). Leveyshaku ulottuvuuden ruudukossa pelaajan ruudusta
   ensimmäiseen pomohuoneen ruutuun (inBossRoom), sitten suoristus: hypätään niin pitkälle kuin suora mahtuu (0,6 m väli seiniin).
   Viiva on lattialla, näkyy seinien läpi, päivittyy kun ruutu vaihtuu (ensimmäinen pätkä seuraa pelaajaa joka ruudussa); huoneessa se katoaa. */
let ROUTE=null;
/* v3.06 käyttäjä: JÄÄTÄREN ULOTTUVUUDEN (Routaluola) JÄÄLÄTÄKÖT – pitkiä, lähes kitkattomia jääkaistaleita käytävissä (ICE_N kpl, 3–7 ruutua).
   Pelaaja ja olennot liukuvat (ICE_GRIP: liike muuttuu hitaasti, vauhti säilyy; seinä pysäyttää). Ei sisäänkäynnin, pomohuoneen eikä spawnerin päällä. */
const ICE_GRIP=.55,ICE_N=9,ICE={list:[]};
function iceAt(x,z){if(!P.inDun||P.realm!=='portal1')return false;const R=BUILT.portal1;if(!R||!R.ice)return false;for(const q of R.ice)if(x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1)return true;return false;}
function iceBuild(R,g,W,H,cell,y0,r,L){R.ice=[];const isF=(x,z)=>x>=0&&z>=0&&x<W&&z<H&&g[z][x]!=='#',runs=[];
  const ok=(x,z)=>!(Math.abs(x-L.ent.ix)<=2&&Math.abs(z-L.ent.iz)<=2)&&Math.hypot(x-L.boss.ix,z-L.boss.iz)>6&&!(L.spw&&Math.abs(x-L.spw.ix)<=1&&Math.abs(z-L.spw.iz)<=1);
  for(const hz of [0,1])for(let a=0;a<(hz?W:H);a++){let run=[];for(let b=0;b<=(hz?H:W);b++){const x=hz?a:b,z=hz?b:a;   /* hz 0: vaakakäytävät, 1: pystykäytävät */
      const cor=isF(x,z)&&ok(x,z)&&(hz?!isF(x-1,z)&&!isF(x+1,z):!isF(x,z-1)&&!isF(x,z+1));if(cor)run.push([x,z]);else{if(run.length>=3)runs.push(run);run=[];}}}
  for(let i=runs.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[runs[i],runs[j]]=[runs[j],runs[i]];}
  const mat=new THREE.MeshStandardMaterial({color:0xcfeeff,roughness:.06,metalness:.35,transparent:true,opacity:.82,emissive:0x2a5a78,emissiveIntensity:.35});
  for(const run of runs.slice(0,ICE_N)){const n=Math.min(run.length,3+Math.floor(r()*5)),s=Math.floor(r()*(run.length-n+1)),seg=run.slice(s,s+n),a=cell(...seg[0]),b=cell(...seg[seg.length-1]);
    const hw=DC*.42,x0=Math.min(a.x,b.x)-(a.x===b.x?hw:DC*.5),x1=Math.max(a.x,b.x)+(a.x===b.x?hw:DC*.5),z0=Math.min(a.z,b.z)-(a.z===b.z?hw:DC*.5),z1=Math.max(a.z,b.z)+(a.z===b.z?hw:DC*.5);
    R.ice.push({x0,x1,z0,z1});const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,.04,z1-z0),mat);m.position.set((x0+x1)/2,y0+.02,(z0+z1)/2);m.receiveShadow=true;R.g.add(m);
    for(let k=0;k<6;k++){const c=new THREE.Mesh(new THREE.BoxGeometry(.03,.012,.4+r()*.9),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35}));c.position.set(x0+r()*(x1-x0),y0+.045,z0+r()*(z1-z0));c.rotation.y=r()*TAU;R.g.add(c);}}}   // halkeamat
function rCell(G,x,z){return [Math.round((x-G.cx)/DC+G.W/2-.5),Math.round((z-G.cz)/DC+G.H/2-.5)];}
function rPos(G,ix,iz){return {x:G.cx+(ix-G.W/2+.5)*DC,z:G.cz+(iz-G.H/2+.5)*DC};}
function rWall(G,ix,iz){return ix<0||iz<0||ix>=G.W||iz>=G.H||G.g[iz][ix]==='#';}
function rClear(G,a,b){const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(d/.4));
  for(let i=0;i<=n;i++){const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;for(const [ox,oz] of [[0,0],[.6,0],[-.6,0],[0,.6],[0,-.6]]){const c=rCell(G,x+ox,z+oz);if(rWall(G,c[0],c[1]))return false;}}return true;}
function bossRoute(R,x,z){const G=R&&R.grid;if(!G)return null;const [sx,sz]=rCell(G,x,z);if(rWall(G,sx,sz))return null;
  const W=G.W,H=G.H,prev=new Int32Array(W*H).fill(-1),s0=sz*W+sx,q=[s0];prev[s0]=s0;let goal=-1;
  for(let i=0;i<q.length;i++){const c=q[i],cx=c%W,cz=(c-cx)/W,p=rPos(G,cx,cz);if(inBossRoom(R,p.x,p.z)){goal=c;break;}
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+a,nz=cz+b;if(rWall(G,nx,nz))continue;const k=nz*W+nx;if(prev[k]>=0)continue;prev[k]=c;q.push(k);}}
  if(goal<0)return null;const cells=[];for(let c=goal;;c=prev[c]){cells.push(rPos(G,c%W,(c-c%W)/W));if(c===prev[c])break;}cells.reverse();
  const all=[{x,z},...cells.slice(1)],pts=[all[0]];let i=0;
  while(i<all.length-1){let j=all.length-1;while(j>i+1&&!rClear(G,all[i],all[j]))j--;pts.push(all[j]);i=j;}
  return pts;}
function devRouteSeg(me,a,b,y){const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)||.01;me.position.set((a.x+b.x)/2,y,(a.z+b.z)/2);me.rotation.set(-Math.PI/2,Math.atan2(dx,dz),0,'YXZ');me.scale.set(.24,L,1);}
function devRouteLine(dt){const on=devOn('route')&&P.inDun&&P.realm&&BUILT[P.realm]&&BUILT[P.realm].grid;
  if(!on){if(ROUTE)ROUTE.g.visible=false;return;}
  if(!ROUTE){const mt=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthTest:false,depthWrite:false,fog:false,side:THREE.DoubleSide});
    ROUTE={g:new THREE.Group(),mt,geo:new THREE.PlaneGeometry(1,1),key:'',pts:null,segs:[]};ROUTE.g.renderOrder=998;scene.add(ROUTE.g);}
  const R=BUILT[P.realm],c=rCell(R.grid,P.pos.x,P.pos.z),key=P.realm+':'+c[0]+':'+c[1],y=DUN.y+.12;
  if(ROUTE.key!==key){ROUTE.key=key;ROUTE.pts=inBossRoom(R,P.pos.x,P.pos.z)?null:bossRoute(R,P.pos.x,P.pos.z);
    for(const s of ROUTE.segs)ROUTE.g.remove(s);ROUTE.segs=[];
    if(ROUTE.pts)for(let i=0;i<ROUTE.pts.length-1;i++){const me=new THREE.Mesh(ROUTE.geo,ROUTE.mt);me.renderOrder=998;me.frustumCulled=false;devRouteSeg(me,ROUTE.pts[i],ROUTE.pts[i+1],y);ROUTE.g.add(me);ROUTE.segs.push(me);}}
  if(ROUTE.pts&&ROUTE.segs.length){ROUTE.pts[0]={x:P.pos.x,z:P.pos.z};devRouteSeg(ROUTE.segs[0],ROUTE.pts[0],ROUTE.pts[1],y);}
  ROUTE.g.visible=!!ROUTE.pts;ROUTE.mt.opacity=.72+.2*Math.sin(playTime*5);}
// poistuu luolastosta / ulottuvuudesta ilman häivytystä (sama siivous kuin exitRealm/exitDungeon)
function devLeaveDun(){if(!P.inDun)return;for(const f of FIRELINES)f.t=0;for(const m of [...mobs])if(m.dun){if(m.def.ai==='rboss'&&!m.dead)delete fo('rbHp')[m.realm];mobRemove(m);}P.inDun=false;P.realm=null;}
// siirtyy ulottuvuuteen heti (kuten enterRealm ilman häivytystä ja otsikkoa); pomo luodaan nukkumaan maan alle, jos sitä ei ole kukistettu
function devEnterRealm(id){if(P.inDun&&P.realm===id)return BUILT[id];if(P.inDun)devLeaveDun();const R=ensureRealm(id);P.inDun=true;P.realm=id;
  for(const m of [...mobs])if(m.dun)mobRemove(m);if(R.spw){R.spw.t=SPW_T-2;R.spw.list=[];}spawnRealmMobs(id);return R;}
// pomohuoneeseen: pisin vapaa suunta pomon paikalta, 75 % seinään → olet huoneessa ja herätys alkaa heti (pomo katsoo sinua)
function devTpBossRoom(id){const R=devEnterRealm(id),Q=R.room;let bi=0;for(let i=1;i<Q.rays.length;i++)if(Q.rays[i]>Q.rays[bi])bi=i;
  const a=bi/Q.rays.length*TAU,d=Math.max(2.5,Q.rays[bi]*.75),x=Q.x+Math.cos(a)*d,z=Q.z+Math.sin(a)*d;
  P.pos.set(x,DUN.y+.05,z);P.vy=0;P.vel.set(0,0,0);P.spawnProt=0;camYaw=Math.atan2(x-Q.x,z-Q.z);P.yaw=camYaw+Math.PI;
  msg(fo('rb')[id]?`DEV: ${MOBDEF[REALMS[id].boss].n} on jo kukistettu – elvytä se Ö-valikosta.`:`DEV: ${REALMS[id].n}, pomohuone.`,'loot');}
// ulottuvuuden portin eteen maailmassa
function devTpPortal(id){devLeaveDun();const F=portalFront(id);P.pos.set(F.x,terrainH(F.x,F.z),F.z);P.vy=0;P.vel.set(0,0,0);camYaw=Math.atan2(F.fx,F.fz);P.yaw=camYaw+Math.PI;msg(`DEV: ${REALMS[id].n} – portin edessä.`,'loot');}
// pomo takaisin henkiin (kukistus- ja terveysmerkintä pois); jos olet sen ulottuvuudessa, se luodaan heti nukkumaan
function devReviveBoss(id){delete fo('rb')[id];delete fo('rbHp')[id];if(P.inDun&&P.realm===id&&!mobs.some(m=>m.def.ai==='rboss'&&m.realm===id&&!m.dead)){const R=BUILT[id],b=spawnMob(REALMS[id].boss,R.boss.x,R.boss.z,{y:DUN.y,dun:true});b.realm=id;b.rmIdx='B';b.state='sleep';bossHide(b,(b.def.fh||4)+1.5);}
  msg(`DEV: ${MOBDEF[REALMS[id].boss].n} elvytetty.`,'loot');}
function nearSite(x,z,r){for(const k in LOC){const L=LOC[k];if((L.kind==='portal'||L.kind==='ruin'||L.kind==='rock')&&dist2(x,z,L.x,L.z)<r*r)return true;}return false;}

/* ---------------- USVA JA HÖYRY ---------------- */
// Matala usva leijuu pelaajan ympärillä ulottuvuuksissa, Hautakummussa ja löytöpaikkojen lähellä; höyrypuhurit (VENTS) työntävät höyryä ylös.
const MIST_TEX=(function(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.5,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
const mkSprite=()=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:MIST_TEX,transparent:true,depthWrite:false,opacity:0,fog:false}));m.visible=false;scene.add(m);return{m,life:0,max:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,size:4,op:.1};};
const MIST=Array.from({length:72},mkSprite), STEAM=Array.from({length:48},mkSprite), WISP=Array.from({length:48},mkSprite);for(const s of MIST)s.mist=1;   // v4.17 smkDraw: usva ohenee pomohuoneessa
/* v2.43 SAVUJEN OPTIMOINTI (oletus; Extra-grafiikka › Ultra-savut = SET.smokeUltra palauttaa v2.42:n): usva ja höyry piirretään yhdellä
   instanssimeshillä (kamerapäin kääntyvät tasot, sama varjostin kuin SpriteMaterial: väri × tekstuuri, alfa × peitto, ei sumua) – ennen jopa
   120 erillistä spriteä (kutsua). Simulaatio on sama; vain piirto vaihtuu. Normaalissa maailmassa savut alkavat ilmestyä vasta SMK_R0 m
   päässä löytöpaikasta (ennen 60 m) ja ovat täysimääräisiä SMK_R1 m:ssä; määrä SMK_K (80 %) entisestä. Instanssit lajitellaan kaukaa lähelle. */
const SMK_R0=28,SMK_R1=18,SMK_K=.8;
const SMK=(function(){const N=MIST.length+STEAM.length,pl=new THREE.PlaneGeometry(1,1),g=new THREE.InstancedBufferGeometry();g.index=pl.index;g.setAttribute('position',pl.attributes.position);g.setAttribute('uv',pl.attributes.uv);
  const A=(n,k)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(n*k),k);a.setUsage(THREE.DynamicDrawUsage);return a;};
  const ip=A(N,3),is=A(N,1),ia=A(N,1),ic=A(N,3);g.setAttribute('iPos',ip);g.setAttribute('iSc',is);g.setAttribute('iA',ia);g.setAttribute('iCol',ic);g.instanceCount=0;
  const mt=new THREE.ShaderMaterial({uniforms:{map:{value:MIST_TEX}},transparent:true,depthWrite:false,
    vertexShader:'attribute vec3 iPos;attribute float iSc;attribute float iA;attribute vec3 iCol;varying vec2 vUv;varying float vA;varying vec3 vC;void main(){vUv=uv;vA=iA;vC=iCol;vec4 mv=modelViewMatrix*vec4(iPos,1.0);mv.xy+=position.xy*iSc;gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform sampler2D map;varying vec2 vUv;varying float vA;varying vec3 vC;void main(){vec4 t=texture2D(map,vUv);gl_FragColor=vec4(vC*t.rgb,t.a*vA);}'});
  const m=new THREE.Mesh(g,mt);m.frustumCulled=false;m.visible=false;scene.add(m);return{m,g,ip,is,ia,ic,N,list:[]};})();
const _smV=new THREE.Vector3();
function smkDraw(){const L=SMK.list;L.length=0;for(const pool of [MIST,STEAM])for(const s of pool)if(s.m.visible){s.m.visible=false;L.push(s);}
  if(!L.length){SMK.m.visible=false;SMK.g.instanceCount=0;return;}
  let cx=0,cy=0,cz=0;for(const s of L){const p=s.m.position;cx+=p.x;cy+=p.y;cz+=p.z;s._d=_smV.copy(p).applyMatrix4(camera.matrixWorldInverse).z;}cx/=L.length;cy/=L.length;cz/=L.length;
  L.sort((a,b)=>a._d-b._d);   /* kaukaa lähelle (näkymän z negatiivinen) */
  const P3=SMK.ip.array,S1=SMK.is.array,A1=SMK.ia.array,C3=SMK.ic.array,mk=typeof bossFogCut==='function'?1-bossFogCut():1,rk=P.inDun&&P.realm&&typeof REALM_MIST==='number'?REALM_MIST:1;   /* v4.33 ulottuvuuksissa usva tummempi (valot heikommat) */
  L.forEach((s,i)=>{const p=s.m.position,c=s.m.material.color;P3[i*3]=p.x-cx;P3[i*3+1]=p.y-cy;P3[i*3+2]=p.z-cz;S1[i]=s.m.scale.x;A1[i]=s.m.material.opacity*(s.mist?mk:1);C3[i*3]=c.r*rk;C3[i*3+1]=c.g*rk;C3[i*3+2]=c.b*rk;});
  for(const a of [SMK.ip,SMK.is,SMK.ia,SMK.ic])a.needsUpdate=true;SMK.g.instanceCount=L.length;SMK.m.position.set(cx,cy,cz);SMK.m.updateMatrixWorld();SMK.m.visible=true;}
// Ulkona höyryävät paikat: kummun portti, arkkukivet ja portaalien juuret
for(const k in LOC){const L=LOC[k];if(L.kind==='rock')VENTS.push({x:L.x+1.5,y:terrainH(L.x,L.z)+.1,z:L.z+2.5,col:0xdfe8ea,rate:1.2,acc:0});if(L.kind==='portal'){const y=terrainH(L.x,L.z);for(const s of [-1,1])VENTS.push({x:L.x+(L.ax==='x'?s*4.4:.6),y:y+.1,z:L.z+(L.ax==='x'?.6:s*4.4),col:0xdfe8ea,rate:1.4,acc:0});}}
VENTS.push({x:LOC.barrow.x+9.6,y:terrainH(LOC.barrow.x+10.5,LOC.barrow.z)+.1,z:LOC.barrow.z-1,col:0xcfd4d0,rate:2.5,acc:0},{x:LOC.barrow.x+9.6,y:terrainH(LOC.barrow.x+10.5,LOC.barrow.z)+.1,z:LOC.barrow.z+1,col:0xcfd4d0,rate:2.5,acc:0});
[[5,6],[12,10],[16,2],[8,10],[17,5]].forEach(([ix,iz])=>{const p=dunCell(ix,iz);VENTS.push({x:p.x,y:DUN.y+.1,z:p.z,col:0xb8b2a6,rate:3,dun:true,acc:0});});
function updateMist(dt){
  /* v1.10 (lista 2, kohta 3): SET.mist 2 = Korkea (entinen ulkonäkö), 1 = Normaali (oletus), .5 = Matala, 0 = Pois.
     Normaalilla höyryä ja sisäkiehkuroita on puolet vähemmän, mutta haituvat ovat 1,2× isompia ja 1,39× tiheämpiä
     (määrä × koko² × peitto ≈ sama), joten ne näyttävät yhtä paksuilta. Maanpinnan usva pysyy täysimääräisenä Normaalilla. */
  const dun=P.inDun,D=dun&&P.realm?REALMS[P.realm]:null,ML=SET.mist??1,hi=ML>=2,q0=AUTO_K.fx[AUTO.fx],q=q0*Math.min(1,ML),fxN=q0*(hi?1:ML>=1?.5:ML*.5),szK=hi?1:1.2,opK=hi?1:1.39;
  let ax=P.pos.x,az=P.pos.z,on=dun,col=D?D.mist:0xa8a49a;const ult=!!SET.smokeUltra;let near=1;
  if(!dun){const R0=NOPT.on?NOPT_SMALL_R:ult?60:SMK_R0;let bd=R0*R0;for(const k in LOC){const L=LOC[k];if(L.kind!=='portal'&&k!=='barrow')continue;   /* v3.38 käyttäjä: usva vain erityisissä paikoissa (portit, Hautakumpu) – ei tavallisilla raunioilla (talonpohjat) eikä arkkukivillä */const d2=dist2(L.x,L.z,P.pos.x,P.pos.z);if(d2<bd){bd=d2;ax=L.x;az=L.z;on=true;}}col=0xc9d6da;
    if(!ult)near=on?SMK_K*sstep(SMK_R0,SMK_R1,Math.sqrt(bd)):0;}   /* v2.43: ilmestyy lähestyttäessä, 80 % */
  const n=MIST.length*q*near,mv=airV(.4)*.6,mk=mistK();   /* v4.93 usva ajelehtii ilman mukana ja ohenee tuulessa ja sateessa (environment.js airV) */
  MIST.forEach((s,i)=>{
    if(i>=n||(!on&&s.life<=0)){s.m.visible=false;return;}
    if(s.life<=0){if(!on)return;const a=Math.random()*TAU,rr=Math.random()*(dun?15:10);s.x=ax+Math.cos(a)*rr;s.z=az+Math.sin(a)*rr;s.y=(dun?DUN.y:terrainH(s.x,s.z))+.3+Math.random()*1.1;const sp=dun?.08:.06;s.vx=(Math.random()-.5)*sp;s.vz=(Math.random()-.5)*sp;s.max=s.life=14+Math.random()*12;s.size=dun?4+Math.random()*3.5:5+Math.random()*4;s.op=dun?.17:.11;s.ph=Math.random()*6;}
    s.life-=dt;const k=s.life/s.max,f=Math.sin(Math.PI*(1-k));s.x+=(s.vx+Math.sin(playTime*.17+s.ph)*.03+WIND.x*mv)*dt;s.z+=(s.vz+Math.cos(playTime*.15+s.ph)*.03+WIND.z*mv)*dt;s.y+=Math.sin(playTime*.3+s.ph)*.012*dt;
    s.m.position.set(s.x,s.y,s.z);s.m.scale.setScalar(s.size*(1+.25*(1-k)));s.m.material.opacity=s.op*f*mk;s.m.material.color.setHex(col);s.m.visible=true;});
  for(const v of VENTS){const vd2=dist2(v.x,v.z,P.pos.x,P.pos.z),vr=NOPT.on&&!dun?60:ult||dun?30:SMK_R0-4;if(!!v.dun!==dun||vd2>vr*vr)continue;v.acc+=dt*v.rate*.46*fxN*(ult||dun?1:SMK_K*sstep(vr,SMK_R1-6,Math.sqrt(vd2)));
    while(v.acc>=1){v.acc--;const s=STEAM.find(o=>o.life<=0);if(!s)break;s.x=v.x+(Math.random()-.5)*.5;s.y=v.y;s.z=v.z+(Math.random()-.5)*.5;s.vx=(Math.random()-.5)*.1;s.vz=(Math.random()-.5)*.1;s.vy=.36+Math.random()*.28;s.y0=v.y;s.max=s.life=5.2+Math.random()*2.6;s.col=v.col;s.szK=szK;s.opK=opK;}}
  // Usvakiehkurat: pienet, nopeammin kiertelevät hattarat sisätiloissa (lattiasta noin 3,5 m korkeuteen)
  WISP.forEach((s,i)=>{if(!dun||i>=WISP.length*fxN){if(s.life>0)s.life-=dt*3;s.m.visible=s.life>0&&dun;return;}
    if(s.life<=0){const a=Math.random()*TAU,rr=2+Math.random()*12;s.x=P.pos.x+Math.cos(a)*rr;s.z=P.pos.z+Math.sin(a)*rr;s.y=DUN.y+.2+Math.random()*3.3;s.ang=Math.random()*TAU;s.spd=.05+Math.random()*.11;s.turn=(Math.random()-.5)*.4;s.max=s.life=10+Math.random()*9;s.size=1+Math.random()*1.4;}
    s.life-=dt;s.ang+=s.turn*dt;const k=s.life/s.max;s.x+=Math.cos(s.ang)*s.spd*dt;s.z+=Math.sin(s.ang)*s.spd*dt;s.y+=Math.sin(playTime*.35+s.ang)*.02*dt;
    s.m.position.set(s.x,s.y,s.z);s.m.scale.setScalar(s.size*szK*(1+.4*(1-k)));s.m.material.opacity=Math.min(.6,.2*opK)*Math.sin(Math.PI*(1-k));s.m.material.color.setHex(col);s.m.visible=true;});
  for(const s of STEAM){if(s.life<=0){s.m.visible=false;continue;}
    s.life-=dt;const k=s.life/s.max,w=dun?0:airV(s.y-(s.y0??s.y))*Math.min(1,s.max-s.life);s.x+=(s.vx+WIND.x*w)*dt;s.y+=s.vy*(.55+.45*k)*dt;s.z+=(s.vz+WIND.z*w)*dt;
    s.m.position.set(s.x,s.y,s.z);s.m.scale.setScalar((.7+(1-k)*2.8)*(s.szK||1));s.m.material.opacity=.3*(s.opK||1)*Math.sin(Math.PI*(1-k));s.m.material.color.setHex(s.col);s.m.visible=true;}
  if(dun&&typeof GX!=='undefined'&&GX.rl){for(const L of [MIST,STEAM,WISP])for(const s of L)s.m.visible=false;SMK.m.visible=false;SMK.g.instanceCount=0;return;}   /* v4.74 käyttäjä: Gigan ulottuvuuksissa ei vaaleita liikkuvia sumuja (simulointi kulkee silti, sama satunnaisjono) */
  if(!dun&&typeof GX!=='undefined'&&GX.wx){for(const L of [MIST,STEAM])for(const s of L)s.m.visible=false;SMK.m.visible=false;SMK.g.instanceCount=0;return;}   /* v4.81 käyttäjä: portin ympärillä ei vaaleaa sumukasaa huippugrafiikassa (giganight.js gnPortals) */
  if(!ult)smkDraw();else if(SMK.m.visible){SMK.m.visible=false;SMK.g.instanceCount=0;}   /* v2.43: yksi piirtokutsu */
}

/* ---------------- TIPPUVAT PISARAT ---------------- */
// Tippukivien kärjistä (DRIPS, rk = ulottuvuuden id tai 'barrow') putoaa pisaroita, jotka roiskahtavat lattiaan renkaana.
const DROPS=Array.from({length:28},()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.035,.13,.035),new THREE.MeshBasicMaterial({color:0xbfe6ff,transparent:true,opacity:.8}));m.visible=false;scene.add(m);return{m,v:0,fy:0,on:false};});
const SPLASH=Array.from({length:18},()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.5,.7,12),new THREE.MeshBasicMaterial({color:0xcfefff,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.visible=false;scene.add(m);return{m,t:0};});
let dripAcc=0,dripT=0,dripNear=[];
function updateDrips(dt){const rk=P.inDun?(P.realm||'barrow'):null;
  dripT-=dt;if(dripT<=0){dripT=.5;dripNear=rk?DRIPS.filter(d=>d.rk===rk&&dist2(d.x,d.z,P.pos.x,P.pos.z)<20*20):[];}
  if(rk&&dripNear.length){dripAcc+=dt*Math.min(9,dripNear.length*.8);while(dripAcc>=1){dripAcc--;const src=dripNear[(Math.random()*dripNear.length)|0],d=DROPS.find(o=>!o.on);if(!d)break;d.on=true;d.v=0;d.fy=src.fy;d.m.position.set(src.x,src.y,src.z);d.m.visible=true;}}
  for(const d of DROPS){if(!d.on)continue;if(!rk){d.on=false;d.m.visible=false;continue;}d.v+=9.8*dt;d.m.position.y-=d.v*dt;
    if(d.m.position.y<=d.fy){d.on=false;d.m.visible=false;const s=SPLASH.find(o=>o.t<=0);if(s){s.t=.45;s.m.position.set(d.m.position.x,d.fy+.03,d.m.position.z);s.m.visible=true;}}}
  for(const s of SPLASH){if(s.t<=0)continue;s.t-=dt;const k=1-s.t/.45;s.m.scale.setScalar(.12+k*.45);s.m.material.opacity=.7*(1-k);if(s.t<=0)s.m.visible=false;}}

/* ---------------- HAUTAKUMMUN KORISTEET ---------------- */
// Luut, kallot, tippukivet, lätäköt ja kolme tynnyriä kiinteään DMAP-pohjaan (pysyvät aina samoina).
(function(){const r=mulberry32(4711),cells=[];
  DMAP.forEach((row,iz)=>[...row].forEach((ch,ix)=>{if(ch==='#'||ch==='E')return;const wn=['#'===DMAP[iz][ix-1],'#'===DMAP[iz][ix+1],'#'===(DMAP[iz-1]||'')[ix],'#'===(DMAP[iz+1]||'')[ix]].filter(Boolean).length;if(ch!=='C')cells.push([ix,iz,0,wn]);}));
  dressFloor({r,add:o=>statics.add(o),cell:dunCell,y0:DUN.y,ceil:4.2,cells,bones:.3,stal:.12,puddles:.05,cave:false,rk:'barrow',stalM:new THREE.MeshStandardMaterial({color:0x7a746a,roughness:.35,metalness:.1,flatShading:true,userData:{mgB:3}})});
  const its=[],cols=[];[[7,6],[13,7],[1,11]].forEach(([ix,iz],i)=>{const p=dunCell(ix,iz),dirs=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>(DMAP[iz+b]||'')[ix+a]==='#'),dv=dirs[0]||[0,0];
    if(DMAP[iz][ix]==='#')return;buildBarrel(o=>statics.add(o),cols,its,p.x+dv[0]*1.05,DUN.y,p.z+dv[1]*1.05,'barrow:b'+i,i*5+2);});})();

/* v3.00 käyttäjä: ULOTTUVUUKSIEN JA HAUTAKUMMUN OLENNOT UUSIUTUVAT. Kuollut tavallinen olento (ei pomot, ei Kalmon ylimys MOB_RESP_NO) menee alueen
   jonoon (flags.mq[alue] = {L: [indeksit kuolinjärjestyksessä], t: seuraavan paluun playTime}). Yksi kerrallaan: ensimmäinen palaa MOB_RESP_T (20 min)
   kuoleman jälkeen, seuraava taas 20 min myöhemmin jne. Paluu = kuolinmerkintä pois (dunKilled / fo('rm')); jos pelaaja on alueella, olento syntyy
   heti paikalleen syntyanimaatiolla (ei alle MOB_RESP_NEAR m pelaajasta – silloin 30 s myöhemmin). Pesän murskaamisen tyhjentämät paikat eivät palaa. */
const MOB_RESP_T=1200,MOB_RESP_NEAR=14,MOB_RESP_NO=new Set(['ylimys','vartija']);
function mobRespQueue(area,i,type){if(MOB_RESP_NO.has(type)||MOBDEF[type]&&(MOBDEF[type].ai==='boss'||MOBDEF[type].ai==='rboss'))return;
  const Q=fo('mq'),q=Q[area]||(Q[area]={L:[],t:null});if(!q.L.includes(i))q.L.push(i);if(q.t==null)q.t=playTime+MOB_RESP_T;}
function mobRespawnTick(){const Q=flags.mq;if(!Q)return;
  for(const area in Q){const q=Q[area];if(!q.L.length){q.t=null;continue;}if(q.t==null)q.t=playTime+MOB_RESP_T;if(playTime<q.t)continue;
    const i=q.L[0],here=P.inDun&&(area==='barrow'?!P.realm:P.realm===area)||typeof ndAreaLive==='function'&&ndAreaLive(area);let s=null;   /* v4.57 moninpeli: myös vieraan lataama tila */
    if(area==='barrow')s=dunSpawns[i];else{const R=BUILT[area];s=R&&R.mobs[i];}
    if(here&&s&&(typeof ndAreaNear==='function'?ndAreaNear(area,s.x,s.z,MOB_RESP_NEAR):dist2(s.x,s.z,P.pos.x,P.pos.z)<MOB_RESP_NEAR*MOB_RESP_NEAR)){q.t=playTime+30;continue;}
    q.L.shift();q.t=q.L.length?playTime+MOB_RESP_T:null;
    if(area==='barrow'){delete dunKilled[i];if(here&&s&&!mobs.some(m=>m.dunIdx===i&&!m.dead)){const m=spawnMob(s.type,s.x,s.z,{y:DUN.y,dun:true});m.dunIdx=i;}}
    else{const dk=fo('rm')[area];if(dk)delete dk[i];if(here&&s&&!mobs.some(m=>m.rmIdx===i&&m.realm===area&&!m.dead)){const m=realmize(spawnMob(s.type,s.x,s.z,{y:DUN.y,dun:true}),area);m.rmIdx=i;}}}}
