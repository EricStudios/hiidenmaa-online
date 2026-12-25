'use strict';
/* Hiidenmaa Online – gigaperf.js (v4.81)
   Käyttäjä: "lisäoptimoinnit eivät toimineet, jos peli oli jo kesken, ei fps-muutoksia … kaikki maksimilla, 80 fps, ulottuvuudessa pomotaistelun aikana".
   SYY (KORJAUKSET 329): säätimet vähensivät pikseleitä ja metsää. Ulottuvuudessa jarru on prosessori: olentojen sadat pienet osat ja niiden varjot (344 piirtokutsua jokaisella asteella).
   KORJAUS: 1) olentojen ja pelaajien osat, joista näkyisi alle Z kuvapistettä, jätetään piirtämättä, 2) alle G metrin osat eivät heitä varjoa, 3) tulien ja soihdun varjot päivittyvät harvemmin (N, ai.js).
   Vaikuttaa heti kesken pelin. Aste 0: vain osat, joita ei voi erottaa (alle ½ kuvapistettä). "Ei optimointia" → ei mitään. Vain kuva: osumat ja liike eivät käytä näitä. */
/* MALLIEN TARKKUUS SET.mdl (käyttäjä: "asetuksista löytyy selvästi mallien tarkkuus, joka vaikuttaa kaikkialle"). Kerroin kaikille tarkkuuden etäisyyksille: puut, kivet, kasvit, varjot, rakennukset, maasto, pintojen kuviot,
   olentojen pienet osat. 1 = esiasetuksen mukaan. Lukijat: mdlK() suoraan (tavallinen peli) ja mgV:n H, T, L, R (Mega). */
const MDL_O=[[.5,'Kevyt'],[.75,'Kevyehkö'],[1,'Normaali'],[1.5,'Tarkka'],[2.2,'Erittäin tarkka'],[3.2,'Paras']];
const mdlK=(S=SET)=>clamp(+S.mdl||1,.4,3.5),MDL_P={H:.8,T:1,L:1,R:.45};
const GPF={on:false,F:new Map(),t:0,n:0,hid:0};
function gpfList(g){const L=[];g.traverse(o=>{if(!o.isMesh||!o.geometry||o.isInstancedMesh)return;const G=o.geometry;if(!G.boundingSphere)G.computeBoundingSphere();const s=o.matrixWorld.elements,k=Math.sqrt(s[0]*s[0]+s[1]*s[1]+s[2]*s[2])||1,r=G.boundingSphere?G.boundingSphere.radius*k:1;if(r<.4&&o.layers.mask<=1)L.push({o,r,c:o.castShadow,h:0,s:0,gl:o.material&&(o.material.emissiveIntensity>1||o.material.blending===THREE.AdditiveBlending)});});return L;}
function gpfPart(e,h,s){if(h!==e.h){if(h)e.o.layers.mask=0;else if(e.o.layers.mask===0)e.o.layers.mask=1;e.h=h;}if(s!==e.s){if(s){e.c=e.o.castShadow;e.o.castShadow=false;}else if(e.c)e.o.castShadow=true;e.s=s;}}
function gpfFree(q){for(const e of q.L)gpfPart(e,0,0);}
function gpfOff(){if(!GPF.on)return;GPF.on=false;for(const q of GPF.F.values())gpfFree(q);GPF.F.clear();}
function gpfTick(){const L=megaLvl();if(!L||NOPT.on){gpfOff();return;}GPF.on=true;GPF.n++;const c=camera.position,H=renderer.domElement.height*(MEGA.lvl>=3&&!mgPh()?mgV('K'):1),pz=mgV('Z')/Math.sqrt(mdlK())/(H*.5*camera.projectionMatrix.elements[5]),gr=mgV('G'),seen=new Set();
  const one=(k,g)=>{if(!g||!g.visible||!g.parent)return;seen.add(k);let q=GPF.F.get(k);if(!q||q.g!==g||GPF.n-q.n>45){if(q)gpfFree(q);const p=q?q.k:GPF.F.size;q={g,L:gpfList(g),n:GPF.n-(q?0:p*7%40),k:p};GPF.F.set(k,q);}
    const d=Math.max(.6,Math.hypot(g.position.x-c.x,g.position.y+1-c.y,g.position.z-c.z)-1),t=d*pz;for(const e of q.L)gpfPart(e,e.r<t&&!e.gl?1:0,e.r<gr?1:0);};
  for(const m of mobs)if(m.f)one(m,m.f.g);if(typeof NP!=='undefined')for(const o of NP.values())if(o.f)one(o,o.f.g);if(typeof fig!=='undefined')one(fig,fig.g);
  for(const [k,q] of GPF.F)if(!seen.has(k)){gpfFree(q);GPF.F.delete(k);}}
