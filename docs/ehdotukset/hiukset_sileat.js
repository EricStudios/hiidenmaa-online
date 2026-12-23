'use strict';
/* EHDOTUS (käyttäjä 23.12.: "hiuksien palloja enemmän keskelle, ettei niin kuhmuinen" – suunnitelma kaikille hahmoille). EI ladata pelissä.
   Ajetaan ulkoasun b(X):n jälkeen: jokainen hius- ja partapallo suuremmaksi ja keskemmälle päätä niin, että uloin kohta asettuu yhteiseen tasaiseen pintaan.
   Naapuripallot sulautuvat, joten kolmioita ja osia on yhtä monta kuin nyt. Käyttöönotto: skinGeo (js/skins.js) → SKINS[i].b(X);skSoft(X). */
window.skSoft=function(X,o={}){const k=o.k||.85;
  for(const role of ['h','b']){const g=role==='h'?o.g||1.55:o.gb||1.4,L=X.L.filter(m=>m.userData.j==='head'&&m.userData.r===role&&m.geometry.parameters.radius<.1&&m.geometry.parameters.radius>(role==='h'?.036:0));if(!L.length)continue;
    const c=role==='h'?new THREE.Vector3(0,.32,-.02):new THREE.Vector3(0,.2,.05),R=m=>m.geometry.parameters.radius*(m.scale.x+m.scale.y+m.scale.z)/3;
    const d=L.map(m=>{const v=m.position.clone().sub(c),l=v.length();v.divideScalar(l||1);return {m,v,r:R(m),out:l+R(m)};});
    for(const e of d){let s=0,w=0;for(const q of d){const z=Math.pow(Math.max(0,e.v.dot(q.v)),10);s+=z*q.out;w+=z;}e.to=e.out+(s/w-e.out)*k;}   /* naapurien keskipinta */
    for(const e of d){const p=e.m.position,z0=p.z,y0=p.y,add=e.r*(g-1);e.m.scale.multiplyScalar(g);p.copy(c).addScaledVector(e.v,e.to-e.r*g-.004);
      if(role==='h'){if(z0>.03&&y0<.4)p.z-=add*1.25;else if(z0>.03)p.y+=add*.55;}   /* kasvot vapaina: ohimot taaksepäin, otsatukka ylöspäin */
      else p.y-=add*(y0>.17?.75:.2);}}   /* parta ei nouse poskille */
  for(const m of X.L)if(m.userData.j==='head'&&(m.userData.r==='l'||m.userData.r==='m')&&m.geometry.type==='SphereGeometry')m.scale.y*=1.4;};   /* letit ja pitkä parta: pallot limittyvät */
