'use strict';
/* Hiidenmaa Online – look.js (v4.65): oman hahmon muokkaus ja sen näkyminen muille (käyttäjä: ulkoasu, väri ja nimi; muuttuu heti myös pelissä, isäntä ja selain muistavat).
   - Valikko lookOpen(): iso pyörivä esikatselu, nimi, 6 ulkoasua kortteina, 8 väriä. Kaikki tulee voimaan heti, ei erillistä tallennusta. Toimii myös yksinpelissä.
   - Verkko: vieras kertoo toiveensa hello-viestissä ja {t:'look',s,c,g,set}, isäntä jakaa vapaat värit (lkAssign) ja lähettää kaikille listan {t:'look',l:[[id,ulkoasu,väri,nimetön]]}.
     Vain näkymä: ulkoasu ei vaikuta törmäyksiin, osumiin eikä nopeuteen (reilu kaikille).
   - Nimetön pelaaja (linkki tai QR ilman nimeä): arvottu "Nimetön kettu", näkyy harmaana. Selain pitää saman arvotun nimen, kunnes oma nimi annetaan. */
const NLK={m:new Map(),id:'',sent:''},LK_ANON=['kettu','jänis','orava','mäyrä','näätä','saukko','majava','siili','hiiri','kurki','korppi','varis','metso','joutsen','lokki','ahven','hauki','kiiski','peura','ilves'];
function lkAutoName(){let n='';try{n=localStorage.getItem('hmo_autoname')||'';}catch(e){}if(!/^Nimetön /.test(n)){n=lkRandName();try{localStorage.setItem('hmo_autoname',n);}catch(e){}}return n;}
function lkRandName(){return 'Nimetön '+LK_ANON[Math.random()*LK_ANON.length|0];}
const lkNamed=()=>!!netCleanName(pNameDef());
function lkMine(){return {s:LOOK.s,c:LOOK.c,g:lkNamed()?0:1,set:LOOK.set};}
function lkClean(o){o=o&&typeof o==='object'?o:{};return {s:SKINS[o.s|0]&&o.s>=0?o.s|0:0,c:PCOL[o.c]?o.c|0:-1,g:o.g?1:0,set:o.set?1:0};}
/* ---------------- isäntä ---------------- */
function lkSync(){if(NLK.id!==NET.id){NLK.id=NET.id;NLK.m.clear();NLK.sent='';}if(NET.mode==='host'&&!NLK.m.has(NET.id)){const w=lkMine();NLK.m.set(NET.id,{s:w.s,c:lkAssign(w.c,NET.id),g:w.g,w:w.c});}}
const _lkRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
/* toivottu väri, jos vapaa; muuten lähin vapaa sävy; ilman toivetta ensimmäinen vapaa */
function lkAssign(w,id){const used=new Set();for(const [k,q] of NLK.m)if(k!==id)used.add(q.c);if(w>=0&&!used.has(w))return w;let b=0,bd=1e9;const a=w>=0?_lkRgb(PCOL[w][1]):null;
  for(let i=0;i<PCOL.length;i++){if(used.has(i))continue;const c=_lkRgb(PCOL[i][1]),d=a?Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2]):i;if(d<bd){bd=d;b=i;}}return b;}
function lkUsed(n,pid,uid){n=String(n).toLowerCase();return n===String(NET.name||'').toLowerCase()||[...NET.conns.values()].some(o=>o.joined&&o.id!==pid&&o.uid!==uid&&String(o.name).toLowerCase()===n);}
/* liittyjä (net.js hello): nimetön saa vapaan nimen; isännän hahmorekisteri muistaa aiemman oman nimen ja ulkonäön */
function lkHello(d,pid,uid){const L=lkClean(d.lk),R=typeof NCHR!=='undefined'&&uid?NCHR[uid]:null;if(!d.lk)return;if(!L.set&&R&&R.lk){L.s=lkClean(R.lk).s;L.c=lkClean(R.lk).c;}
  if(L.g){if(R&&R.n&&R.an===0&&!lkUsed(R.n,pid,uid)){d.name=R.n;L.g=0;}else{let n=netCleanName(d.name)||lkRandName();for(let i=0;i<60&&lkUsed(n,pid,uid);i++)n=i<40?lkRandName():lkRandName()+' '+(i-38);d.name=n;}}d.lk=L;}
function lkJoin(g){lkSync();const w=g.lk||lkClean(null);NLK.m.set(g.id,{s:w.s,c:lkAssign(w.c,g.id),g:w.g,w:w.c});}
function lkData(g,d){lkSync();const w=lkClean(d),o=NLK.m.get(g.id),mem=typeof NCHR!=='undefined'&&NCHR[g.uid];g.lk=w;NLK.m.set(g.id,{s:w.s,c:o&&o.w===w.c&&w.c<0?o.c:lkAssign(w.c,g.id),g:w.g,w:w.c});if(mem){mem.lk={s:w.s,c:w.c};mem.an=w.g;}lkSend();}
function lkSend(){if(NET.mode!=='host')return;lkSync();const l=[...NLK.m].filter(([id])=>id===NET.id||NET.conns.has(id)).map(([id,q])=>[id,q.s,q.c,q.g]);for(const g of NET.conns.values())if(g.joined)netSend(g.r,{t:'look',l});lkApply();}
function lkGone(id){NLK.m.delete(id);}
/* ---------------- vieras ---------------- */
function lkDataG(d){if(!Array.isArray(d.l))return;NLK.id=NET.id;const M=new Map();for(const e of d.l.slice(0,NET_MAX*2)){if(!Array.isArray(e))continue;const q=lkClean({s:e[1],c:e[2],g:e[3]});M.set(String(e[0]),{s:q.s,c:Math.max(0,q.c),g:q.g});}NLK.m=M;
  const me=M.get(NET.id);if(me){if(!me.g&&!lkNamed()&&netCleanName(NET.name)&&!/^Nimetön /.test(NET.name)){pNameDef(NET.name);}   /* isäntä muisti oman nimen */
    if(!LOOK.set&&me.s!==LOOK.s){LOOK.s=me.s;lookSave();lookMeApply();}}lkApply();}
/* oma muutos: isäntä jakaa heti, vieras kertoo isännälle */
function lkPush(){if(!netOn())return;if(NET.mode==='host'){lkSync();const w=lkMine(),o=NLK.m.get(NET.id);NLK.m.set(NET.id,{s:w.s,c:w.c<0&&o?o.c:lkAssign(w.c,NET.id),g:w.g,w:w.c});lkSend();}else netSend(NET.r,Object.assign({t:'look'},lkMine()));}
/* ---------------- lukijat ---------------- */
function lkOf(id){if(typeof NET==='undefined'||NET.mode==='off')return null;const q=NLK.m.get(id);return q||(id===NET.id?{s:LOOK.s,c:Math.max(0,LOOK.c),g:lkNamed()?0:1}:null);}
function lkCol(id){const q=lkOf(id);return PCOL[q?q.c:Math.max(0,typeof ncoIds==='function'?ncoIds().indexOf(id):0)%PCOL.length][1];}
function lkSkin(id){const q=lkOf(id);return q?q.s:0;}
function lkAuto(id){const q=lkOf(id);return !!(q&&q.g);}
function lkByName(n){if(!netOn())return null;for(const [id,q] of NLK.m)if((id===NET.id?NET.name:NET.names.get(id))===n)return {c:PCOL[q.c][1],g:q.g};return null;}
/* mallit, kyltit, chat ja valikko ajan tasalle (vain muuttuneet) */
function lkApply(){if(typeof NP!=='undefined')for(const o of NP.values()){const q=NLK.m.get(o.id);if(!q)continue;const k=q.s+'|'+q.c+'|'+q.g;if(o.lkK===k)continue;o.lkK=k;npLook(o.id);}
  if(typeof chatRender==='function'&&typeof NETC!=='undefined'&&NETC.el)chatRender();if(typeof netMenuRender==='function')netMenuRender();if(LKD.on)lookDraw();}
function lookMeApply(){if(typeof fig==='undefined')return;const s=equipped('armor');skinSet(fig,LOOK.s,s&&s.id||null,s&&s.orn||0);lookFace();}

/* ---------------- muutokset valikosta ---------------- */
function lookSetSkin(i){if(!SKINS[i]||LOOK.s===i&&LOOK.set)return;LOOK.s=i;LOOK.set=1;lookSave();lookMeApply();lkPush();}
function lookSetCol(i){if(!PCOL[i])return;LOOK.c=i;LOOK.set=1;lookSave();lkPush();lookFace();}
function lookSetName(v){v=netCleanName(v);const o=pNameDef();if(v===o)return;pNameDef(v);if(typeof started!=='undefined'&&started&&NET.mode!=='guest'){if(v)flags.pname=v;else{delete flags.pname;delete flags.angler;}}
  if(typeof heroPlaqueRefresh==='function')try{heroPlaqueRefresh();}catch(e){}if(netOn()){const n=v||lkAutoName();netRename(n);}lookFace();}
/* nimi vaihtui muualta (asetukset, naulakko): valikon kortti ja moninpeli mukaan */
function lookRenamed(){lookFace();if(netOn())netRename(netMyName());}
/* minkä värin itse saa: pelissä isännän jakama, muuten oma valinta */
function lookMyCol(){const q=netOn()?NLK.m.get(NET.id):null;return q?q.c:Math.max(0,LOOK.c);}

/* ---------------- kuvat (pienet kortit): pelin omalla piirturilla, tulos muistissa ---------------- */
/* v4.77 käyttäjä: "hahmon vaihdossa hahmon tekstuurit grafiikka-asetusten mukaan". Mega- ja Giga-tasoilla sama tarkennus kuin pelissä (mega.js mgOne: muodot, pinnat, kankaat) osa kerrallaan,
   ja kuva piirretään pelin omalla piirturilla (samat tekstuurit, ei toista näytönohjaimen muistia). Tavallisessa pelissä oma kevyt piirturi kuten ennen. */
const lkMega=()=>typeof MEGA!=='undefined'?MEGA.lvl:0,lkKey=i=>i+'|'+lkMega()+(SET.surfTex?'t':'');
function lkParts(g){const L=[];if(lkMega())g.traverse(o=>{if(o.isMesh)L.push(o);});return L;}
function lkRefine(L,ms){const t=performance.now();while(L.length&&performance.now()-t<ms){try{mgOne(L.pop());}catch(e){}}return !L.length;}
const LKT=new Map(),LK_HY=1.9;   /* pään keskikorkeus */
function lookScene(w,h,fov){const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xe9eef2,0x5a4630,.8));const d=new THREE.DirectionalLight(0xffe6c4,1.05);d.position.set(2.5,5,5);sc.add(d);const r=new THREE.DirectionalLight(0x9fc4ff,.35);r.position.set(-4,3,-4);sc.add(r);return {sc,cam:new THREE.PerspectiveCamera(fov,w/h,.1,40)};}
/* fine = tarkennettuna (raskas, yksi kerrallaan lookFramesta); muuten valmis kuva tai tavallinen malli */
function lookThumb(i,fine){const k=fine?lkKey(i):LKT.has(lkKey(i))?lkKey(i):i;if(LKT.has(k))return LKT.get(k);const W=200,H=140;let url='';
  try{const {sc,cam}=lookScene(W,H,20),f=fine&&LKD.tf||makePlayer(i);f.g.rotation.y=-.42;f.armL.rotation.z=.1;f.armR.rotation.z=-.1;if(fine)lkRefine(lkParts(f.g),1e9);sc.add(f.g);cam.position.set(0,LK_HY-.2,4.1);cam.lookAt(0,LK_HY-.42,0);
    const S=2,rt=new THREE.WebGLRenderTarget(W*S,H*S,{encoding:renderer.outputEncoding}),old=renderer.getRenderTarget(),cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha(),sh=renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(sc,cam);const px=new Uint8Array(W*S*H*S*4);renderer.readRenderTargetPixels(rt,0,0,W*S,H*S,px);
    renderer.setRenderTarget(old);renderer.setClearColor(cc,ca);renderer.shadowMap.autoUpdate=sh;rt.dispose();
    const c=document.createElement('canvas');c.width=W*S;c.height=H*S;const g=c.getContext('2d'),im=g.createImageData(W*S,H*S);for(let y=0;y<H*S;y++)im.data.set(px.subarray((H*S-1-y)*W*S*4,(H*S-y)*W*S*4),y*W*S*4);g.putImageData(im,0,0);
    const o=document.createElement('canvas');o.width=W;o.height=H;const q=o.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0,W,H);url=o.toDataURL('image/png');}catch(e){}
  LKT.set(k,url);return url;}

/* ---------------- MUOKKAA HAHMOA ---------------- */
const LKD={on:false,r:null,sc:null,cam:null,f:null,ry:0,vy:0,sp:null,drag:0,raf:0,last:0,t:0,sk:-1};
/* v4.70 käyttäjä: hahmon vaihtuessa rauhallinen pyörähdys (pehmeä alku ja loppu), joka päättyy aina kasvot katsojaan; sen jälkeen hahmo pysyy etupuoli edessä.
   Vetämällä voi yhä kääntää itse. */
function lookSpin(){const r=((LKD.ry%TAU)+TAU)%TAU;let d=TAU-r;if(d<Math.PI*1.2)d+=TAU;LKD.ry=r;LKD.vy=0;LKD.sp={a:r,d,t:0,T:1.05+d*.12};}
function lookOpen(){let d=$('#lookDlg');if(!d){d=document.createElement('div');d.id='lookDlg';$('#menu').appendChild(d);   /* sama pohja, otsikko ja napit kuin muissa valikoissa */
    d.innerHTML=`<div class="mvHead"><button class="mBack" id="lkClose"><i>←</i> Takaisin</button><h2>Hahmo</h2><span class="mvRunes" aria-hidden="true">ᛗᛁᛖᛋ</span></div>
      <div class="lkMain"><div class="lkStage"><canvas id="lkCv"></canvas><div class="lkPl"><b id="lkPlN"></b></div></div>
      <div class="lkSide"><label class="netLbl" for="lkName">Nimi</label><input id="lkName" class="search" maxlength="${NET_NAME_MAX}" placeholder="${esc(lkAutoName())}" autocomplete="off" spellcheck="false" enterkeyhint="done">
        <div class="netLbl">Ulkonäkö</div><div class="lkSkins" id="lkSkins"></div><div class="netLbl">Väri</div><div class="lkCols" id="lkCols"></div><p class="note" id="lkColT"></p></div></div>`;
    $('#lkClose').onclick=lookClose;
    const n=$('#lkName');n.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();n.blur();if(e.key==='Escape')lookClose();}};n.oninput=()=>{const v=n.value.replace(/[<>&"]/g,'');if(v!==n.value)n.value=v;lookPlate(v);};n.onchange=()=>{lookSetName(n.value);lookDraw();};
    const cv=$('#lkCv'),dn=x=>{LKD.sp=null;LKD.drag=1;LKD.px=x;LKD.vy=0;},mv=x=>{if(!LKD.drag)return;const q=(x-LKD.px)*.012;LKD.px=x;LKD.ry+=q;LKD.vy=q*30;},up=()=>{LKD.drag=0;};
    cv.addEventListener('mousedown',e=>dn(e.clientX));cv.addEventListener('mousemove',e=>mv(e.clientX));cv.addEventListener('mouseup',up);cv.addEventListener('mouseleave',up);cv.addEventListener('touchstart',e=>dn(e.touches[0].clientX),{passive:true});cv.addEventListener('touchmove',e=>mv(e.touches[0].clientX),{passive:true});cv.addEventListener('touchend',up);}
  d.hidden=false;LKD.on=true;LKD.ry=0;LKD.vy=0;LKD.sp=null;$('#lkName').value=netCleanName(pNameDef());lookDraw();LKD.last=performance.now();cancelAnimationFrame(LKD.raf);LKD.raf=requestAnimationFrame(lookFrame);}
addEventListener('keydown',e=>{if(!LKD.on)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();lookClose();}else if(e.target.id!=='lkName')e.stopImmediatePropagation();},true);
function lookClose(){if(!LKD.on)return;const n=$('#lkName');if(n)lookSetName(n.value);LKD.on=false;cancelAnimationFrame(LKD.raf);$('#lookDlg').hidden=true;
  if(LKD.sc){if(LKD.r)try{LKD.r.dispose();LKD.r.forceContextLoss();}catch(e){}lookGpuFree();if(LKD.rt)LKD.rt.dispose();LKD.rt=LKD.tc=null;LKD.r=null;LKD.sc=null;LKD.f=null;LKD.sk=-1;const c=$('#lkCv');if(c){const dl=$('#lookDlg');if(dl)dl.remove();}}   /* piirtopinta vapaaksi (puhelimen muisti) */
  if(typeof netMenuRender==='function')netMenuRender();lookFace();}
/* väri varattu toiselle pelaajalle (vain pelissä) */
function lookTaken(i){if(!netOn())return '';for(const [id,q] of NLK.m)if(id!==NET.id&&q.c===i)return id===NET.hostId?NET.hostName:NET.names.get(id)||'toinen pelaaja';return '';}
function lookPlate(v){const e=$('#lkPlN');if(!e)return;v=netCleanName(v);e.textContent=v||lkAutoName();e.className=v?'':'anon';e.style.color=v?PCOL[lookMyCol()][1]:PCOL_GREY;$('#lkPlN').parentNode.style.setProperty('--pc',PCOL[lookMyCol()][1]);}
/* v4.81 käyttäjä: "hahmon vaihtovalikko aukeaa nopeammin, tekstuurit piirtyvät koneen nopeuden mukaan". Valikko aukeaa heti; korttien kuvat piirretään yksi kerrallaan näkymän jälkeen (lkThumbStep):
   ensin tavallinen kuva, sitten Mega-tasolla tarkennettu. Seuraava vasta, kun näytönohjain on tehnyt edellisen (gpuIdle). */
const lkImg=i=>{const u=LKT.get(lkKey(i))||LKT.get(i);return `<img alt="" class="${u?'':'w'}" src="${u||'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'}">`;};
const lkOrder=()=>[LOOK.s,...SKINS.keys()].filter((v,i,a)=>a.indexOf(v)===i);
function lkThumbStep(){if(LKD.tb)return;const mg=lkMega()>0,O=lkOrder();let i=O.find(j=>!LKT.has(j)&&!LKT.has(lkKey(j))),fine=false;if(i===undefined&&mg&&LKD.q&&!LKD.q.length&&!LKD.sp&&!LKD.drag){i=O.find(j=>!LKT.has(lkKey(j)));fine=true;}if(i===undefined)return;
  LKD.tb=true;const put=()=>{const u=lookThumb(i,fine),m=document.querySelector(`#lkSkins [data-i="${i}"] img`);if(m&&u){m.src=u;m.classList.remove('w');}gpuIdle(()=>{LKD.tb=false;});};
  if(!fine){put();return;}const f=makePlayer(i),L=lkParts(f.g),go=()=>{if(!LKD.on){LKD.tb=false;return;}if(!lkRefine(L,lkMs())){requestAnimationFrame(go);return;}LKD.tf=f;put();LKD.tf=null;};go();}
/* tarkennusta ruudussa koneen nopeuden mukaan */
const lkMs=()=>LKD.ms=clamp((LKD.ms||9)*(LKD.rw<.03?1.15:LKD.rw>.05?.8:1),4,40);
function lookDraw(){if(!LKD.on)return;const c=lookMyCol();lookPlate($('#lkName').value);
  const sk=$('#lkSkins'),co=$('#lkCols');sk.innerHTML=SKINS.map((q,i)=>`<button class="lkSk${i===LOOK.s?' on':''}" data-i="${i}" title="${esc(q.d)}">${lkImg(i)}<span>${q.n}</span></button>`).join('');
  co.innerHTML=PCOL.map((q,i)=>{const t=lookTaken(i);return `<button class="lkC${i===c?' on':''}${t?' tk':''}" data-i="${i}" style="--c:${q[1]}" title="${t?'Käytössä: '+esc(t):q[0]}" aria-label="${q[0]}"${t?' disabled':''}>${t?esc([...t][0].toUpperCase()):''}</button>`;}).join('');
  $('#lkColT').textContent='Värisi kartalla, nimikyltissä ja chatissa.';
  sk.querySelectorAll('button').forEach(b=>b.onclick=()=>{const o=LOOK.s;lookSetSkin(+b.dataset.i);if(LOOK.s!==o)lookSpin();lookDraw();});co.querySelectorAll('button').forEach(b=>b.onclick=()=>{lookSetCol(+b.dataset.i);lookDraw();});}
function lookFrame(now){if(!LKD.on)return;LKD.raf=requestAnimationFrame(lookFrame);LKD.rw=(now-LKD.last)/1000;const dt=clamp(LKD.rw,0,.05);LKD.last=now;   /* v4.77 ei koskaan negatiivinen (KORJAUKSET 311) */
  const cv=$('#lkCv');if(!cv)return;const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
  if(LKD.main&&now-(LKD.dt0||0)<28){LKD.last=now-dt*1000;return;}LKD.dt0=now;   /* tarkka hahmo: noin 30 kuvaa sekunnissa */
  if(!LKD.sc){LKD.main=lkMega()>0;if(!LKD.main){try{LKD.r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});}catch(e){LKD.on=true;return;}LKD.r.outputEncoding=renderer.outputEncoding;LKD.r.toneMapping=renderer.toneMapping;LKD.r.toneMappingExposure=renderer.toneMappingExposure;LKD.r.shadowMap.enabled=true;LKD.r.setPixelRatio(Math.min(2,devicePixelRatio||1));}
    const o=lookScene(1,1,24);LKD.sc=o.sc;LKD.cam=o.cam;const L=o.sc.children[1];L.castShadow=true;L.shadow.mapSize.set(1024,1024);L.shadow.camera.left=L.shadow.camera.bottom=-1.6;L.shadow.camera.right=L.shadow.camera.top=2.2;L.shadow.bias=-.002;L.shadow.normalBias=.02;
    LKD.ped=new THREE.Group();const st=new THREE.MeshStandardMaterial({color:0x6b665d,roughness:1,flatShading:true}),top=new THREE.Mesh(new THREE.CylinderGeometry(.78,.88,.16,14),st);top.position.y=-.08;top.receiveShadow=true;LKD.ring=new THREE.Mesh(new THREE.TorusGeometry(.8,.014,8,48),new THREE.MeshBasicMaterial({color:0xffffff}));LKD.ring.rotation.x=Math.PI/2;LKD.ring.position.y=.004;LKD.ped.add(top,LKD.ring);LKD.sc.add(LKD.ped);LKD.w=0;}
  if(LKD.w!==w||LKD.h!==h){LKD.w=w;LKD.h=h;if(LKD.r)LKD.r.setSize(w,h,false);LKD.cam.aspect=w/h;const dz=Math.max(6.9,5.2/Math.min(1,w/h));LKD.cam.position.set(0,1.6,dz);LKD.cam.lookAt(0,1.02,0);LKD.cam.updateProjectionMatrix();}
  if(LKD.sk!==LOOK.s){if(LKD.f)LKD.sc.remove(LKD.f.g);LKD.f=makePlayer(LOOK.s);LKD.f.g.traverse(o=>{if(o.isMesh)o.receiveShadow=false;});LKD.sc.add(LKD.f.g);LKD.q=lkParts(LKD.f.g);LKD.sk=LOOK.s;LKD.pop=0;}
  LKD.ring.material.color.set(PCOL[lookMyCol()][1]);LKD.t+=dt;LKD.pop=Math.min(1,(LKD.pop||0)+dt/.35);if(LKD.sp){const S=LKD.sp;S.t+=dt;LKD.ry=S.a+S.d*sstep5(S.t/S.T);if(S.t>=S.T){LKD.sp=null;LKD.ry=0;}}else if(!LKD.drag){LKD.vy=lerp(LKD.vy,0,kExp(2.5,dt));LKD.ry+=LKD.vy*dt;}
  const f=LKD.f,b=Math.sin(LKD.t*TAU/4.2),k=1-Math.pow(1-LKD.pop,3);f.g.rotation.y=LKD.ry;f.g.scale.setScalar(.9+.1*k);f.rig.position.y=b*.006;f.armL.rotation.z=.1+b*.035;f.armR.rotation.z=-.1-b*.035;f.armL.rotation.x=Math.sin(LKD.t*.9)*.06;f.armR.rotation.x=-f.armL.rotation.x;f.elbowL.rotation.x=f.elbowR.rotation.x=-.16;f.head.rotation.y=Math.sin(LKD.t*.55)*.3;LKD.ped.rotation.y=LKD.ry;if(LKD.r)LKD.r.render(LKD.sc,LKD.cam);else lookMain(cv,w,h);
  if(LKD.main&&LKD.q.length)lkRefine(LKD.q,lkMs());if((LKD.n=(LKD.n|0)+1)>2)lkThumbStep();}
/* pelin piirturi → kohdekuva → valikon kangas. Pelin näkymä, varjot ja tyhjennysväri jäävät ennalleen. */
function lookMain(cv,w,h){const S=Math.min(1.5,devicePixelRatio||1),W=Math.round(w*S),H=Math.round(h*S);if(!LKD.rt||LKD.rt.width!==W||LKD.rt.height!==H){if(LKD.rt)LKD.rt.dispose();const o={encoding:renderer.outputEncoding};LKD.rt=renderer.capabilities.isWebGL2?new THREE.WebGLMultisampleRenderTarget(W,H,o):new THREE.WebGLRenderTarget(W,H,o);cv.width=W;cv.height=H;LKD.tc=document.createElement('canvas');LKD.tc.width=W;LKD.tc.height=H;LKD.im=LKD.tc.getContext('2d').createImageData(W,H);}
  const old=renderer.getRenderTarget(),cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha(),M=renderer.shadowMap,sh=M.autoUpdate,sn=M.needsUpdate;
  /* v4.81 kuva luetaan näytönohjaimelta odottamatta (WebGL2-puskuri): edellinen ruutu näytetään, kun se on valmis → valikko ei nyi */
  const gl=renderer.getContext(),pb=!!gl.fenceSync;if(LKD.fs){if(gl.getSyncParameter(LKD.fs,gl.SYNC_STATUS)!==gl.SIGNALED){if(++LKD.fw<60)return;}gl.deleteSync(LKD.fs);LKD.fs=null;if(LKD.pw===W&&LKD.ph===H){gl.bindBuffer(gl.PIXEL_PACK_BUFFER,LKD.pbo);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,LKD.im.data);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);lookPut(cv,W,H);}}
  try{M.autoUpdate=false;M.needsUpdate=true;renderer.setRenderTarget(LKD.rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(LKD.sc,LKD.cam);
    if(!pb){renderer.readRenderTargetPixels(LKD.rt,0,0,W,H,LKD.im.data);lookPut(cv,W,H);}
    else{const f=renderer.properties.get(LKD.rt);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,f.__webglFramebuffer);if(!LKD.pbo)LKD.pbo=gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,LKD.pbo);if(LKD.pw!==W||LKD.ph!==H){gl.bufferData(gl.PIXEL_PACK_BUFFER,W*H*4,gl.STREAM_READ);LKD.pw=W;LKD.ph=H;}
      gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);renderer.state.bindFramebuffer(gl.FRAMEBUFFER,null);LKD.fs=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);LKD.fw=0;gl.flush();}}finally{renderer.setRenderTarget(old);renderer.setClearColor(cc,ca);M.autoUpdate=sh;M.needsUpdate=sn;}}
function lookPut(cv,W,H){LKD.tc.getContext('2d').putImageData(LKD.im,0,0);const g=cv.getContext('2d');g.setTransform(1,0,0,-1,0,H);g.clearRect(0,0,W,H);g.drawImage(LKD.tc,0,0);}
function lookGpuFree(){const gl=renderer.getContext();if(LKD.fs){gl.deleteSync(LKD.fs);LKD.fs=null;}if(LKD.pbo){gl.deleteBuffer(LKD.pbo);LKD.pbo=null;}LKD.pw=0;LKD.n=0;LKD.tb=false;}

/* ---------------- valikkojen napit ---------------- */
function lookCardHtml(id){return `<button class="btn lkCard" id="${id}" type="button" title="Nimi, ulkonäkö ja väri"><i style="background:${PCOL[lookMyCol()][1]}"></i>Muokkaa hahmoa</button>`;}
/* päävalikon Hahmo-nappi: alateksti = nimi ja ulkonäkö */
function lookFace(){const b=$('#bLook'),t=$('#bLookS');if(!b||!t)return;t.textContent=`${netCleanName(pNameDef())||lkAutoName()} · ${SKINS[LOOK.s].n}`;b.onclick=lookOpen;}
lookFace();
