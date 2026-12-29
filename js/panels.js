'use strict';
/* Hiidenmaa Online – panels.js (v4.91): pelin sisäiset paneelit yksinkertaisiksi (käyttäjä: "helppoja ja ei sekavia").
   - pnlSync: paneelin ollessa auki muu näyttö (tavoite, tehtävä, vihjekortit) häipyy taustalta (body.pnl, css). Palkit ja viestit jäävät näkyviin.
   - hlpFold(id, sisältö): pitkä ohje suljettuna kohtana "Ohjeet" (muistaa avoinna olon istunnon ajan). Uusi selitysteksti paneeliin → aina tähän, ei näkyvään.
   - gearNowHtml: repun tyhjä tietoalue näyttää, mitä on käytössä. pthFill: rakennusvalikon kuvat (yksi kuva per ruutu, vain näkyvät kortit, välimuisti).
   Paneelit ovat vain ulkoasua: valmistus, siirrot ja ehdot tulevat samoista funktioista kuin ennen. */
const PNL={help:{},on:''};
function pnlSync(){const n=openPanel||'';if(n===PNL.on)return;PNL.on=n;document.body.classList.toggle('pnl',!!n);document.body.dataset.pnl=n;}
function hlpFold(id,html,name){return `<details class="hlp" data-hlp="${id}"${PNL.help[id]?' open':''}><summary>${name||'Ohjeet'}</summary><div>${html}</div></details>`;}
document.addEventListener('toggle',e=>{const k=e.target&&e.target.dataset&&e.target.dataset.hlp;if(k)PNL.help[k]=e.target.open;},true);
const pMob=()=>typeof MOB!=='undefined'&&MOB.on;

/* ---------------- reppu: käytössä nyt ---------------- */
function gearVal(s){if(!s)return '';const v=itemProps(s,s.q||1).find(r=>/^(Vahinko|Suoja|Torjuu|Vahinko enintään)$/.test(r[0]));return v?`${v[0].replace(' enintään','')} ${v[1]}`:'';}
function gearNow(){const am=inv.findIndex(s=>s&&AMMO.includes(s.id)&&(!flags.ammo||flags.ammo===s.id)),ix=c=>inv.findIndex(s=>s&&s.eq&&ITEMS[s.id]&&c(ITEMS[s.id].cat));
  return [['Kädessä',ix(c=>!!c&&!['armor','shield','offhand'].includes(c))],['Kilpi',ix(c=>c==='shield')],['Toinen käsi',ix(c=>c==='offhand')],['Haarniska',ix(c=>c==='armor')],['Nuolet',am]];}
function gearNowHtml(){return `<h3>Käytössä nyt</h3><div class="gearL">`+gearNow().map(([n,i])=>{const s=inv[i];if(!s)return '';const v=n==='Nuolet'?`${invCount(s.id)} kpl`:gearVal(s);
    return `<button class="gearR" type="button" data-gear="${i}"><i style="background-image:url(${icon(s.id)})"></i><span><small>${n}</small>${ITEMS[s.id].n}${(s.q||1)>1?` ★${s.q}`:''}</span>${v?`<em>${v}</em>`:''}</button>`;}).join('')+'</div>'+(gearNow().some(g=>inv[g[1]])?'':'<p class="note">Et käytä vielä varusteita.</p>')
  +`<p class="note">${pMob()?'Napauta':'Napsauta'} esinettä, niin näet sen tiedot.</p>`
  +hlpFold('inv',pMob()?'<ul><li><b>Siirrä:</b> napauta esinettä ja sitten toista ruutua, tai raahaa sormella.</li><li><b>Puolet pinosta:</b> napauta pinoa ja pidä kohderuutua pohjassa.</li><li><b>Varusta:</b> haarniska, vaatteet, kilpi ja nuolet yhdellä napautuksella (keltainen reuna).</li><li><b>Pudota:</b> valitse esine ja paina Pudota.</li></ul>'
    :'<ul><li><b>Siirrä:</b> napsauta esinettä ja sitten toista ruutua, tai raahaa.</li><li><b>Puolet pinosta:</b> oikea napsautus.</li><li><b>Valitse määrä:</b> Shift pohjassa oikean napin vapautus kohderuudussa (1–9 heti).</li><li><b>Varusta:</b> haarniska, vaatteet, kilpi ja nuolet yhdellä napsautuksella (keltainen reuna).</li><li><b>Syö:</b> pikapaikan numero 1–8.</li></ul>');}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-gear]');if(!b||openPanel!=='inv')return;const i=+b.dataset.gear;if(!inv[i])return;selSlot=i;selHalf=false;selEq=null;upPrev=null;renderInv();});

/* ---------------- rakennusvalikon kuvat ----------------
   Sama piirturi kuin tietoikkunassa (buildinfo.js BI.r), mutta kevyet pinnat ilman varjostinkoukkuja: kuva on sama kaikilla grafiikoilla ja nopea puhelimessakin. */
const PTH={c:new Map(),q:[],raf:0,sc:null,cam:null,mat:new Map(),W:176,H:120};
function pthMat(m){let k=PTH.mat.get(m);if(!k){const o={color:m.color?m.color.clone():new THREE.Color(0xffffff),map:m.map||null,transparent:!!m.transparent,opacity:m.opacity==null?1:m.opacity,side:m.side,vertexColors:!!m.vertexColors,alphaTest:m.alphaTest||0};
    k=m.isShaderMaterial?null:m.isMeshBasicMaterial?new THREE.MeshBasicMaterial(o):new THREE.MeshLambertMaterial(m.emissive?Object.assign(o,{emissive:m.emissive.clone(),emissiveIntensity:m.emissiveIntensity}):o);PTH.mat.set(m,k||false);}return k;}
function pthShot(t){let c=null;if(typeof biRenderer!=='function'||!biRenderer())return null;
  if(!PTH.sc){PTH.sc=new THREE.Scene();PTH.sc.add(new THREE.HemisphereLight(0xfff1dc,0x3a2a1a,.95));const d=new THREE.DirectionalLight(0xffe0b0,.95);d.position.set(3,5,4);PTH.sc.add(d);PTH.cam=new THREE.PerspectiveCamera(30,PTH.W/PTH.H,.05,200);}
  const hp=typeof HERO_PLAQ!=='undefined'?HERO_PLAQ.length:0,o=buildPieceMesh(t,0),bad=[];if(typeof HERO_PLAQ!=='undefined')HERO_PLAQ.length=Math.min(HERO_PLAQ.length,hp);   /* kuvan laatta ei jää rekisteriin */if(o.userData.coal)o.userData.coal.visible=isFirePiece(t);if(o.userData.flame)for(const f of o.userData.flame)f.visible=true;
  o.traverse(m=>{if(!m.isMesh)return;m.castShadow=false;const mm=Array.isArray(m.material)?m.material.map(pthMat):pthMat(m.material);if(!mm||(Array.isArray(mm)&&mm.some(x=>!x)))bad.push(m);else m.material=mm;});for(const m of bad)m.visible=false;
  const pv=new THREE.Group();pv.add(o);const bb=new THREE.Box3().setFromObject(o),s=bb.getSize(new V3()),R=Math.max(s.length()*.5,.25);o.position.sub(bb.getCenter(new V3()));pv.rotation.y=.62;PTH.sc.add(pv);
  const D=R/Math.sin(PTH.cam.fov*Math.PI/360)*.92;PTH.cam.position.set(0,D*.36,D*.93);PTH.cam.lookAt(0,0,0);
  const r=BI.r;   /* sama kuvasuhde (220 × 150) → piirtopintaa ei tarvitse muuttaa */
  try{r.render(PTH.sc,PTH.cam);c=document.createElement('canvas');c.width=PTH.W;c.height=PTH.H;c.getContext('2d').drawImage(r.domElement,0,0,PTH.W,PTH.H);}
  finally{PTH.sc.remove(pv);pv.traverse(m=>{if(m.isMesh&&m.geometry)m.geometry.dispose();});if(BI.cur&&BI.obj&&BI.sc)r.render(BI.sc,BI.cam);}
  return c;}
function pthDraw(cv,src){const g=cv.getContext('2d');cv.width=src.width;cv.height=src.height;g.drawImage(src,0,0);cv.classList.add('on');}
function pthFill(root){PTH.q=[];for(const cv of root.querySelectorAll('canvas[data-pth]')){const s=PTH.c.get(cv.dataset.pth);if(s)pthDraw(cv,s);else if(s!==null)PTH.q.push(cv);}if(PTH.q.length&&!PTH.raf)PTH.raf=requestAnimationFrame(pthStep);}
function pthStep(){PTH.raf=0;if(openPanel!=='build'){PTH.q=[];return;}const cv=PTH.q.shift();if(!cv)return;if(cv.isConnected){const t=cv.dataset.pth;let s=null;try{s=pthShot(t);}catch(e){console.warn('rakennuskuva',t,e);}PTH.c.set(t,s);if(s)pthDraw(cv,s);}if(PTH.q.length)PTH.raf=requestAnimationFrame(pthStep);}
