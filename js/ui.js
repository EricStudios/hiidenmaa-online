/* Hiidenmaa – ui.js
   HUD, viestit, paneelit (reppu, valmistus, rakennus, arkku), kartta, tavoitteet */
'use strict';
if(DEV){const p=document.createElement('div');p.id='devP';p.className='panel';p.hidden=true;p.innerHTML='<button class="close" data-close="1" aria-label="Sulje">✕</button><h2>DEV-valikko</h2><div id="devBody"></div>';document.body.appendChild(p);p.querySelector('.close').addEventListener('click',()=>closePanels());}
if(DEV){const p=document.createElement('div');p.id='devMP';p.className='panel';p.hidden=true;p.innerHTML='<button class="close" data-close="1" aria-label="Sulje">✕</button><h2>Olennot ja pomot (DEV)</h2><div id="devMBody"></div>';document.body.appendChild(p);p.querySelector('.close').addEventListener('click',()=>closePanels());}   // v1.91: Ö-valikko
if(DEV){const p=document.createElement('div');p.id='devIP';p.className='panel';p.hidden=true;p.innerHTML='<button class="close" data-close="1" aria-label="Sulje">✕</button><h2>Esineet (DEV)</h2><div id="devIBody"></div>';document.body.appendChild(p);p.querySelector('.close').addEventListener('click',()=>closePanels());}   // v2.00: Å-valikko
if(DEV){const d=document.createElement('div');d.id='devBanner';d.textContent='DEV-tila · V = 10× nopeus · Ä = DEV-valikko · Ö = olennot ja pomot · Å = esineet';d.style.cssText='position:fixed;left:50%;top:4px;transform:translateX(-50%);z-index:50;font:700 12px sans-serif;color:#ffd36a;background:rgba(0,0,0,.55);padding:2px 7px;border-radius:3px;pointer-events:none';document.body.appendChild(d);}

/* ---------------- UI ---------------- */
// Viestin näkyvyysaika riippuu pituudesta: 3 s + 70 ms / merkki, rajattuna 4–13 s.
const msgEls=[],msgLog=[];
/* v2.53 ILMOITUSÄÄNET (sounds/ilmoitukset, avaimet i/<ryhmä>/<ääni>): viesti → ilmoitus (enintään MSG_SND_GAP s välein, ei löytöbannerin
   kanssa); uusi alue → biomi_<alue> tai biomi_yhteinen; ulottuvuus → ulottuvuus_<nimi> tai ulottuvuus_yhteinen. Valinnat ja taso: Äänet ja musiikki. */
const MSG_SND_GAP=.35,BIO_SND={meadow:'rantaniitty',koivu:'koivulehto',forest:'korpimetsa',suo:'upposuo',kangas:'jakalakangas',aarni:'aarnimetsa',moor:'kalmanummi',
  tunturi:'tunturikangas',rakka:'rakka',mountain:'kivivuori',peak:'routahuiput',beach:'hietaranta',sea:'meri'},REALM_SND={portal1:'routaluola',portal2:'kalmankammio',portal3:'aarnihauta'};
let msgSndT=-9,msgQuietT=-9;
function iSnd(g,ev,common){const o={pre:'i',cat:'notif'};return mSnd(g,ev,o)||(common?mSnd(g,common,o):false);}
/* v2.67 (käyttäjä): ilmoitusääni vain pitkistä (MSG_LONG merkkiä) tai erityisistä viesteistä (MSG_SPECIAL: löydöt, tehtävät, pomot) – tai mistä
   tahansa viestistä, kun on ollut hiljaista (ei pelaajan toimintaääntä MSG_QUIET s). Ei koskaan päällekkäin pelaajan toimintaäänen kanssa
   (hakkaaminen, lyönnit, käyttö …; askeleet eivät estä): jos toimintaääni soi juuri (MSG_BUSY s), pitkä/erityinen odottaa enintään MSG_WAIT s. */
const MSG_GAIN=/^\s*\+/,MSG_LONG=40,MSG_QUIET=1.5,MSG_BUSY=.8,MSG_WAIT=1.6,MSG_SPECIAL=new Set(['loot','boss','quest']);
function msgSnd(txt,cls,w){const t=performance.now()/1000;if(SET.notifSnd===false||t-msgSndT<MSG_SND_GAP||t<msgQuietT)return;if(MSG_GAIN.test(txt||''))return;   /* v2.69 poiminnat ja XP (+…) ilman ilmoitusääntä */const act=typeof plActT!=='undefined'?plActT:-9;
  const big=(txt||'').length>=MSG_LONG||MSG_SPECIAL.has(cls);if(!big&&t-act<MSG_QUIET)return;
  if(t-act<MSG_BUSY){if((w||0)<MSG_WAIT)setTimeout(()=>msgSnd(txt,cls,(w||0)+.4),400);return;}msgSndT=t;iSnd('ilmoitukset','ilmoitus');}
function biomeSnd(z){msgQuietT=performance.now()/1000+.4;if(SET.biomeSnd===false)return;iSnd('biomit','biomi_'+(BIO_SND[z]||z),'biomi_yhteinen');}
function realmSnd(id){msgQuietT=performance.now()/1000+.4;if(SET.realmSnd===false)return;const h=iSnd('ulottuvuudet','ulottuvuus_'+(REALM_SND[id]||id),'ulottuvuus_yhteinen');
  if(h&&h.src&&h.src.buffer&&window.__mus&&window.__mus.hold)window.__mus.hold(Math.min(MUS_HOLD_MAX,h.src.buffer.duration*.8)*1000);}   // v2.66 saapumisääni ensin, ulottuvuuden musiikki sen jälkeen
const MUS_HOLD_MAX=12;
/* v3.06 käyttäjä: asetus "Toimintojen ilmoitukset" (SET.actMsg, oletus päällä) – pois: keräykset, valmistukset, syömiset, polttoaineet, asettamiset ja XP-viestit
   piilotetaan (ACT_MSG); varoitukset, löydöt, tavoitteet, saavutukset, riimukivet ja kyltit näkyvät aina. */
const ACT_MSG=/^\s*\+|^Valmistit|^Söit|^Joit|^Sytytit|tuli palaa|^Uuniin|^Pataan|kiehuu padassa|paistuu|^Otit|^Irrotit|^Täytit kulhon|^Asensit|^Hiillos leimahti|^Laitoit|^Istutit|^Kylvit|^Poimit/;
function msgAct(t,cls){return SET.actMsg===false&&cls!=='warn'&&cls!=='boss'&&cls!=='quest'&&(cls==='xp'||ACT_MSG.test(t));}
function msg(t,cls=''){if(ENDG.mute){endMsgQ(t,cls);return;}if(msgAct(t,cls))return;msgLog.push({t,cls,at:playTime});msgSnd(t,cls);if(msgLog.length>10)msgLog.shift();const el=$('#msgs');const d=document.createElement('div');d.textContent=t;if(cls)d.className=cls;el.appendChild(d);d._life=clamp(3+t.length*.07,4,13);msgEls.push(d);while(msgEls.length>7){const o=msgEls.shift();o.remove();}}
// v3.27: värillinen ilmoitus – html on koottu omista teksteistä, text menee lokiin, äänen tunnistukseen ja kestoon
function msgH(html,text,cls=''){if(ENDG.mute){endMsgQ(text,cls);return;}if(msgAct(text,cls))return;msgLog.push({t:text,cls,at:playTime});msgSnd(text,cls);if(msgLog.length>10)msgLog.shift();const el=$('#msgs');const d=document.createElement('div');d.innerHTML=html;d.className=(cls?cls+' ':'')+'rich';el.appendChild(d);d._life=clamp(3+text.length*.07,4,13);msgEls.push(d);while(msgEls.length>7){const o=msgEls.shift();o.remove();}}
function updateMsgs(dt){for(let i=msgEls.length-1;i>=0;i--){const d=msgEls[i];d._life-=dt;if(d._life<1)d.style.opacity=Math.max(0,d._life);if(d._life<=0){d.remove();msgEls.splice(i,1);}}}
const floaters=[];
function floatText(t,x,y,z,color){const el=document.createElement('div');el.className='floater';el.textContent=t;el.style.color=color||'#eee';$('#floaters').appendChild(el);floaters.push({el,p:new V3(x,y,z),t:0});if(floaters.length>24){const o=floaters.shift();o.el.remove();}}
function updateFloaters(dt){for(let i=floaters.length-1;i>=0;i--){const f=floaters[i];f.t+=dt;f.p.y+=dt*1.2;_tmpV.copy(f.p).project(camera);if(_tmpV.z>1||f.t>1){f.el.remove();floaters.splice(i,1);continue;}f.el.style.left=((_tmpV.x+1)/2*innerWidth)+'px';f.el.style.top=((1-_tmpV.y)/2*innerHeight)+'px';f.el.style.opacity=1-f.t;}}
// v1.21 (lista 2, kohta 13): palkki = 100 hp, rivit päällekkäin (enint. 5), ylin tyhjenee ensin; yli 500 hp:n mobeilla toinen
// värikerros (oranssi) rivien päällä. Nimi ja kallot nousevat rivien mukana (pino kasvaa ylöspäin, ei peitä mobia).
// Pomot, joilla on ruudun yläreunan palkki (Kalmanvartija, ulottuvuuspomot), eivät saa palkkia pään päälle.
const mobBars=[];for(let i=0;i<8;i++){const d=document.createElement('div');d.className='mobbar';d.innerHTML='<div class="rows">'+'<div class="r"><i class="a"></i><i class="b"></i></div>'.repeat(5)+'</div><span class="nm"></span><span class="sk"></span>';d.hidden=true;$('#floaters').appendChild(d);mobBars.push(d);}
// Terveyspalkit (v2.25, käyttäjä): piilossa, kunnes katsot olentoa suoraan (tähtäin olennon päällä; alle 12 m, vaikeat ≥3 pääkalloa alle 70 m).
// Jos olento ei ole täysissä voimissa, palkki näkyy myös kun se on 10 % ruudun leveydestä tähtäimen ympärillä (~13°; alle 20 m, vaikeat 70 m).
// Vahingon jälkeen (m.hurtT) palkki näkyy 5 s katsomatta (ennen 10 s) – paitsi jos olento on tosi kaukana (yli 40 m) ja maaston tai esteiden takana.
// Yksi kerros = pelaajan perusterveys (60); useampikerroksinen palkki on pidempi ja kerrokset eri värisiä. Alla pääkallot vaikeustasosta.
const _prV=new V3();   // v2.41: tähtäysviivan projektio ilman uusia olioita
const HP_ROW=100,HP_ROWS=5,_cd=new V3(),BAR_HURT_T=5,BAR_AIM_K=.1,BAR_FAR=40;
// v2.25: näkyykö olento kameralle (maasto 10 pisteestä + esteet losClear), tulos muistissa 0,3 s
function barSeen(m){if(playTime-(m.bsT??-9)<.3)return m.bsV;m.bsT=playTime;const c=camera.position,ty=m.pos.y+m.barH*.6;let ok=true;
  for(let i=1;i<10&&ok&&!P.inDun;i++){const k=i/10,x=c.x+(m.pos.x-c.x)*k,z=c.z+(m.pos.z-c.z)*k;if(terrainH(x,z)>c.y+(ty-c.y)*k+.1)ok=false;}
  if(ok)ok=losClear(c.x,c.y,c.z,m.pos.x,ty,m.pos.z);return m.bsV=ok;}
const _mbB=new THREE.Box3();
function updateMobBars(){let k=0;camera.getWorldDirection(_cd);
  for(const m of mobs){if(k>=mobBars.length)break;if(m.dead||m===boss||m.def.ai==='rboss'||m.dun!==P.inDun)continue;
    const sk=MOB_SKULL[m.type]||0,d=Math.hypot(m.pos.x-P.pos.x,m.pos.z-P.pos.z),recent=playTime-m.hurtT<BAR_HURT_T,full=m.hp>=m.maxHp-.01;
    // Mallin todellinen korkeus (kerran mobia kohden): palkki 0,45 m pään/sarvien yläpuolelle (v0.73, ennen r × 2,8 + 0,8 → osui päähän).
    if(m.barH===undefined){m.f.g.updateMatrixWorld(true);_mbB.setFromObject(m.f.g);m.barH=Math.max(.6,_mbB.max.y-m.f.g.position.y);}
    // v2.25: suora katse = tähtäin olennon päällä; muut säännöt yllä (vahingoittunut 10 % ympärillä, vahingon jälkeen 5 s).
    const ex=m.pos.x-camera.position.x,ey=m.pos.y+m.barH*.55-camera.position.y,ez=m.pos.z-camera.position.z,el=Math.hypot(ex,ey,ez)||1,look=Math.acos(clamp((ex*_cd.x+ey*_cd.y+ez*_cd.z)/el,-1,1))<Math.max(.035,Math.atan2(Math.max((m.def.r||.5)*1.2,m.barH*.45)+.15,el));   /* v2.25: tähtäin olennon päällä (kulma koon mukaan, vähintään 2°) */
    let show=look&&(d<12||(sk>=3&&d<70));
    if(!show&&!full&&(d<20||(sk>=3&&d<70))){_tmpV.set(m.pos.x,m.pos.y+m.barH*.55,m.pos.z).project(camera);show=_tmpV.z<1&&Math.hypot(_tmpV.x*innerWidth/2,_tmpV.y*innerHeight/2)<innerWidth*BAR_AIM_K;}
    if(!show&&recent)show=d<=BAR_FAR||barSeen(m);
    if(!show)continue;
    _tmpV.set(m.pos.x,m.pos.y+m.barH+.45,m.pos.z).project(camera);if(_tmpV.z>1||Math.abs(_tmpV.x)>1.1||Math.abs(_tmpV.y)>1.1)continue;
    const b=mobBars[k++],cap=HP_ROW*HP_ROWS,n=Math.min(HP_ROWS,Math.ceil(Math.min(m.maxHp,cap)/HP_ROW)),hp=Math.max(0,m.hp),rows=b.firstChild.children;
    if(b.hidden)b.hidden=false;styIf(b,'left',Math.round((_tmpV.x+1)/2*innerWidth)+'px');styIf(b,'top',Math.round((1-_tmpV.y)/2*innerHeight)+'px');   /* v4.22 kirjoitus vain muuttuessa */
    for(let j=0;j<HP_ROWS;j++){const r=rows[HP_ROWS-1-j];if(j>=n){styIf(r,'display','none');continue;}styIf(r,'display','');   // j = rivi alhaalta
      const c=Math.min(HP_ROW,Math.min(m.maxHp,cap)-j*HP_ROW),c2=Math.min(HP_ROW,Math.max(0,m.maxHp-cap-j*HP_ROW));
      styIf(r.children[0],'width',+clamp((hp-j*HP_ROW)/c*100,0,100).toFixed(2)+'%');styIf(r.children[1],'width',c2>0?+clamp((hp-cap-j*HP_ROW)/HP_ROW*100,0,100).toFixed(2)+'%':'0%');}
    {const tx=`${m.def.n} ${Math.ceil(m.hp)}/${m.maxHp}`,sx='☠'.repeat(sk);if(b.children[1].textContent!==tx)b.children[1].textContent=tx;if(b.children[2].textContent!==sx)b.children[2].textContent=sx;}}
  for(;k<mobBars.length;k++)if(!mobBars[k].hidden)mobBars[k].hidden=true;}
/* v2.46: ruudun palkki (soihdun polttoaine, kilven kunto) – sama arvo HTML:ään ja paikallaan päivitykseen (invBarsTick) */
function slotBar(s){if(!s)return null;const d=ITEMS[s.id];if(d.cat==='shield'&&(s.shHit||s.shBrk!=null))return{off:s.shBrk!=null,w:s.shBrk!=null?Math.min(100,(playTime-s.shBrk)/SHIELD_FIX*100):100-(s.shHit||0)/(SHIELD_HITS[s.id]||15)*100};
  if(d.tk==='line'&&s.lu>0)return{off:false,w:100-s.lu/TK_LINE_USES*100};   // v3.33 siimakerän kulumismittari
  if(s.id==='soihtu')return{off:s.lit===false,w:Math.max(0,(s.fuel??torchMax(s))/torchMax(s)*100)};return null;}
/* v2.46: palkit päivitetään paikallaan – ennen koko reppu/arkku piirrettiin uudelleen sekunnin välein (soihtu kädessä), jolloin hiiren alla oleva
   korostus vilkkui ja kesken osunut uudelleenpiirto saattoi hukata valintaklikkauksen (painallus ja vapautus eri elementeissä). Jos palkki puuttuu
   tai on turha, tehdään täysi piirto. */
let invBarDirty=false,uiBtn=0,uiBtnT=0;
/* painallus kesken → taustalta tuleva täysi uudelleenpiirto odottaa vapautukseen (enintään 1,5 s), jotta klikkaus osuu samaan elementtiin */
addEventListener('mousedown',e=>{uiBtn|=1<<e.button;uiBtnT=performance.now();},true);addEventListener('mouseup',e=>{uiBtn&=~(1<<e.button);},true);addEventListener('blur',()=>{uiBtn=0;});
function uiBtnHeld(){return (uiBtn!==0&&performance.now()-uiBtnT<1500)||!!(typeof MOB!=='undefined'&&MOB.sd&&MOB.sd.on);}   // v3.92 sormiraahaus: ei uudelleenpiirtoa kesken vedon
function invBarsTick(){const els=[...document.querySelectorAll('#hotbar .slot')].map((el,i)=>[el,inv[i]]);
  for(const el of document.querySelectorAll('.panel:not([hidden]) .slot[data-g]')){const arr=typeof uxArr==='function'?uxArr(el.dataset.g):inv;els.push([el,arr&&arr[+el.dataset.i]]);}
  for(const [el,s] of els){const b=slotBar(s),f=el.querySelector('.fu');if(!b&&!f)continue;if(!b||!f||el.dataset.it!==(s&&s.id)){invDirty=true;return;}
    f.classList.toggle('off',!!b.off);const i=f.firstElementChild;if(i)i.style.width=b.w+'%';}}
function slotHTML(s,key){if(!s)return `<div class="slot">${key?`<span class="k">${key}</span>`:''}</div>`;const d=ITEMS[s.id];return `<div class="slot${s.eq||(AMMO.includes(s.id)&&ammoId()===s.id)?' eq':''}" style="background-image:url(${icon(s.id)})" title="${d.n}" data-it="${s.id}" data-q="${s.q||1}" data-n="${s.n}">${key?`<span class="k">${key}</span>`:''}${(s.q||1)>1?`<span class="q">★${s.q}</span>`:''}${(b=>b?`<span class="fu${b.off?' off':''}"><i style="width:${b.w}%"></i></span>`:'')(slotBar(s))}${s.n>1?`<span class="n">${s.n}</span>`:''}</div>`;}
let hudT=0,msgHidden=false;
/* v1.77: jousen nuoliteksti hotbarin yläpuolella: jousi käteen → 2,5 s, latauksen alku → 2 s pienempänä (häivytys). */
let ammoHeld=null,ammoTm=0;
function showAmmo(dur,small){const e=$('#ammoT');if(!e)return;const am=typeof ammoId==='function'?ammoId():null;
  e.innerHTML=am?`<span class="ic" style="background-image:url(${icon(am)})"></span>${ITEMS[am].n} <b>×${invCount(am)}</b>`:'Ei nuolia – valmista tai hae nuolia';
  e.className=(am?'':'none')+(small?' sm':'');e.hidden=false;void e.offsetWidth;e.classList.add('on');clearTimeout(ammoTm);ammoTm=setTimeout(()=>{e.classList.remove('on');ammoTm=setTimeout(()=>{e.hidden=true;},450);},dur*1000);}
/* v1.77: pikapaikan valinnassa esineen nimi valitun ruudun yläpuolelle ~1 s + häivytys. Väri harvinaisuuden mukaan: arvoesine / harvinainen
   = kulta, valmistustaso ≥ 6 = sininen, taso ≥ 3 tai laatu ≥ 2 = vihreä, muut vaaleat. Yksi elementti → vaihdettaessa vanha nimi pois heti. */
let hnSel=-1;
function itemRarity(s){const id=s.id,r=RECIPE_BY[id],lv=r&&r.lvl||0;return isValuable(id)?'leg':ITEMS[id].potion?'rare':ITEMS[id].rar?ITEMS[id].rar:lv>=6?'rare':(lv>=3||(s.q||1)>=2)?'unc':'com';}
const HN_GAP=6;   // v4.10 px nimen ja palkkien väli (puhelin)
function showHotName(i){const e=$('#hotName'),s=inv[i],sl=document.querySelectorAll('#hotbar .slot')[i];if(!e)return;e.className='';if(!s||!sl)return;
  const r=sl.getBoundingClientRect();e.textContent=ITEMS[s.id].n+((s.q||1)>1?' ★'.repeat(s.q-1):'')+(isFishSlot(s)&&flTop(s)?' '+fishKg(flTop(s).kg)+' kg':'');   /* v3.27 kalan paino (päällimmäinen) */{const k=hudK(),op=e.offsetParent,pr=op?op.getBoundingClientRect():null;e.style.left=((r.left+r.width/2-(pr?pr.left:0))/k)+'px';   /* v4.10 KORJAUKSET 162: suhteessa #hudiin (puhelimen turva-alue siirsi nimeä oikealle --sal verran) */
    e.style.bottom='';if(typeof MOB!=='undefined'&&MOB.on&&pr){let bt=1e9;for(const b of document.querySelectorAll('#bars .bar')){const q=b.getBoundingClientRect();if(q.width>0&&q.height>0)bt=Math.min(bt,q.top);}   // puhelimella palkit ovat pikapaikkojen yllä → nimi niiden yläpuolelle
      if(bt<1e9)e.style.bottom=((pr.bottom-bt)/k+HN_GAP)+'px';}}void e.offsetWidth;   /* v2.63 HUD-skaala */e.className='on r_'+itemRarity(s);e.onanimationend=()=>e.classList.remove('on');}   // v3.25: ei toistu valikosta palatessa
/* v4.22 optimointi: HUD-tekstit kirjoitetaan DOMiin vain muuttuessaan (ennen 10 kertaa sekunnissa uusi innerHTML → turha asettelu ja
   piirto, myös virtuaaliosoittimen elementFromPoint pakotti asettelun). Sama tulos ruudulla. */
function htmlIf(el,h){if(el&&el._h!==h){el._h=h;el.innerHTML=h;}}
function styIf(el,k,v){if(el&&el.style[k]!==v)el.style[k]=v;}
function updateHUD(dt){
  if(hotSel!==hnSel){if(hnSel>=0)showHotName(hotSel);hnSel=hotSel;}
  if(heldId!==ammoHeld){ammoHeld=heldId;if(heldId&&ITEMS[heldId].cat==='bow')showAmmo(2.5);}
  hudT-=dt;updateMsgs(dt);updateFloaters(dt);updateMobBars();
  styIf($('#hurt'),'opacity',String(+Math.min(1,P.hurtFlash*1.5+(P.hp<maxHp()*.25&&!P.dead?.35:0)).toFixed(3)));
  // prompt
  // v1.23 (kohta 17): tähtäysympyrä = nuolen hajonta: iso alussa, pienenee vedettäessä, keltainen → punainen, täysi veto = pieni + piste
  updDropRet(dt);
  // v2.01: tuulivaroitus jousta jännittäessä – kova tuuli (≥ 8 m/s, myrsky ≥ 15) kaartaa nuolta; nuoli näyttää tuulen suunnan ruudulla
  // v2.04: tuulimittari näkyy aina jousta jännittäessä (ulkona): suunta ruudulla ja nopeus reaaliajassa; kova tuuli (≥ 8 m/s) varoituksena
  {const ww=$('#windWarn');if(ww){const on=P.drawing&&!P.inDun&&state==='play';if(on!==!ww.hidden)ww.hidden=!on;
    if(on){const st=WIND.spd>=15,strong=WIND.spd>=WIND_WARN,rr=WIND.x*Math.cos(camYaw)-WIND.z*Math.sin(camYaw),ff=-(WIND.x*Math.sin(camYaw)+WIND.z*Math.cos(camYaw));
      ww.classList.toggle('storm',st);ww.classList.toggle('calm',!strong);const sp=WIND.spd.toFixed(1).replace('.',',');const t=strong?`${st?'Myrskytuuli':'Kova tuuli'} ${sp} m/s – nuoli kaartuu`:`Tuuli ${sp} m/s`;const b=ww.querySelector('b');if(b.textContent!==t)b.textContent=t;
      ww.querySelector('.wwArr').style.transform=`rotate(${Math.atan2(-ff,rr)}rad)`;}}}
  {const c=$('#cross');if(P.drawing){const sp=bowSpread(),k=Math.min(1,P.bowDraw||0),R=Math.max(k>=1?(bowCrouch()?2:3):4,Math.tan(sp*Math.PI/180)/Math.tan(camera.fov*Math.PI/360)*innerHeight/2);
      c.className='aim'+(sp<.35?' full':'');c.style.opacity=k>=1?aimBlinkOp():'';c.style.width=c.style.height=(R*2)+'px';c.style.margin=`${-R-2}px 0 0 ${-R-2}px`;
      c.style.borderColor=`rgb(${Math.round(lerp(232,224,k))},${Math.round(lerp(196,72,k))},${Math.round(lerp(90,60,k))})`;}
    else if(c.className){c.className='';c.style.width=c.style.height=c.style.margin=c.style.borderColor=c.style.opacity='';}}
  // Ruudun ilmoitukset piilotetaan kun jokin valikko/paneeli on auki (tai peli tauolla); ne säilyvät T-lokissa ja palaavat valikon sulkeuduttua.
  {const hide=!!openPanel||state!=='play';if(hide!==msgHidden){msgHidden=hide;$('#msgs').style.visibility=hide?'hidden':'';}}
  bossBarTick(dt);peaceTick();   // v1.94 eeppinen pomopalkki (joka ruudunpäivitys: sulava viivepalkki); rauhan ilmoitus 2 s voittoruudun sulkemisesta
  if(hudT>0)return;hudT=.1;
  if(((playTime*10)|0)%10===0)for(const x of inv)if(x&&x.shBrk!=null){if(shieldOk(x)===true)invDirty=true;else invBarDirty=true;}   /* v2.46: palkki paikallaan */   // v1.33: rikkinäisen kilven korjautuminen ja palkki
  const w=curWeapon();
  if(w.cat==='hammer'){const bh=$('#buildhint');bh.hidden=false;const h=buildSel?`<b>${PIECES[buildSel].n}</b> · ${reqText(PIECES[buildSel].req)} · <span class="kb">Hiiri V</span>rakenna <span class="kb">R</span>käännä 45° <span class="kb">Shift+R</span>asento <span class="kb">G</span>kohdistus: <b>${SNAP_NAMES[snapMode]}</b>${JK.tgt&&ghost&&ghost.visible?` · <b style="color:var(--frost)">Jatko</b>: ${JK.desc}`:''} <span class="kb">X</span>pura <span class="kb">F</span>korjaa <span class="kb">B</span>valikko`+(ghost&&ghost.visible&&!ghostOk&&lastInvalid?` · <span style="color:var(--bad)">${lastInvalid}</span>`:''):`<span class="kb">B</span> tai hiiren oikea: valitse rakennus`;let hh=h;if(!hintL2()){bh.hidden=!buildSel;if(buildSel)hh=`<b>${PIECES[buildSel].n}</b> · ${reqText(PIECES[buildSel].req)}`+(ghost&&ghost.visible&&!ghostOk&&lastInvalid?` · <span style="color:var(--bad)">${lastInvalid}</span>`:'');}   /* v3.08 porras 2: ei näppäinohjeita */else if(buildSel&&typeof MOB!=='undefined'&&MOB.on)hh=`<b>${PIECES[buildSel].n}</b> · ${reqText(PIECES[buildSel].req)} · kohdistus: <b>${SNAP_NAMES[snapMode]}</b>${JK.tgt&&ghost&&ghost.visible?` · <b style="color:var(--frost)">Jatko</b>: ${JK.desc}`:''}`+(ghost&&ghost.visible&&!ghostOk&&lastInvalid?` · <span style="color:var(--bad)">${lastInvalid}</span>`:'');   /* v4.65 puhelin: toiminnot ovat napeissa, rivi mahtuu painikkeiden väliin */{const sr=buildSel?snapRowHtml():'';if(sr){hh=sr;bh.hidden=false;}bh.classList.toggle('snp',!!sr);}if(REP.p){hh=repairHintHtml()+(bh.hidden?'':hh);bh.hidden=false;}   /* v3.97 korjattava kohde (building.js REP) */if(bh._h!==hh){bh._h=hh;bh.innerHTML=hh;}}else $('#buildhint').hidden=true;
  $('#lockhint').hidden=!(state==='play'&&!locked&&!lockFailed&&!P.dead&&!(typeof TUT!=='undefined'&&TUT.hold));
  const hp=$('.bar.hp'),st=$('.bar.st'),hu=$('.bar.hu');
  hp.firstChild.style.width=(P.hp/maxHp()*100)+'%';hp.lastChild.textContent=`TERVEYS ${Math.ceil(P.hp)}/${maxHp()}`;hp.classList.toggle('low',P.hp<maxHp()*.25);
  st.firstChild.style.width=(P.stam/maxStam()*100)+'%';st.lastChild.textContent=`KESTÄVYYS ${Math.floor(P.stam)}`;
  hu.firstChild.style.width=P.hunger+'%';hu.lastChild.textContent=`KYLLÄISYYS ${Math.floor(P.hunger)}`;hu.classList.toggle('low',P.hunger<15);
  {const li=lvlInfo(),h=`Taso ${li.L}<span class="track"><i style="width:${li.need?li.xp/li.need*100:100}%"></i></span>`;const lb=$('#lvlbox');if(lb._h!==h){lb._h=h;lb.innerHTML=h;}
   /* v3.28 käyttäjä: nimike + taso repun oikeaan alakulmaan (ennen HUD:n mittarin yläpuolella → iso reppu peitti sen koko näytöllä); mittari pysyy paikallaan */
   const il=$('#invLvl');if(il&&openPanel==='inv'){const t=`<i class="lvlT">${lvlTitle(li.L)}</i><b>Taso ${li.L}</b>`;if(il._h!==t){il._h=t;il.innerHTML=t;}}}
  const wt=invWeight();const we=$('#weight');we.textContent=`Paino ${wt.toFixed(0)}/${MAXW}`;we.classList.toggle('over',wt>MAXW);
  const t=lookTarget,pr=$('#prompt');
  if(t&&!P.dead&&hintL3()){const l=t.kind==='it'?t.it.label():t.label;htmlIf(pr,t.kind==='it'&&t.it.info?`<i>${l}</i>`:`<kbd>E</kbd>${l}`);}else htmlIf(pr,'');   // v3.08 porras 3: ei E-kehotteita
  // status chips
  const fxs=effects();htmlIf($('#status'),fxs.map(e=>`<div class="chip ${e.kind}" title="${e.desc}"><b></b>${e.name}${e.t?' '+fmtT(e.t):''}</div>`).join(''));
  if(openPanel==='inv'&&performance.now()-fxAt>400){fxAt=performance.now();renderEffects(fxs);}
  // clock
  const hh=Math.floor(dayT*24),mm=Math.floor((dayT*24-hh)*60/10)*10;htmlIf($('#clock'),`Päivä ${dayN} · ${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')} <span>· ${P.inDun?(P.realm?REALMS[P.realm].n:'Hautakumpu'):WEATHERS[weather.cur].n}${!P.inDun&&P.zone&&BIOMES[P.zone]?' · '+BIOMES[P.zone].n:''}</span>`);
  if(invBarDirty&&!invDirty){invBarDirty=false;invBarsTick();}   // v2.46
  if(invDirty&&!(openPanel&&uiBtnHeld())){invDirty=false;invBarDirty=false;updateBack();$('#hotbar').innerHTML=inv.slice(0,8).map((s,i)=>slotHTML(s,i+1).replace('class="slot','class="slot'+(i===hotSel?' hsel':''))).join('');if(openPanel==='inv')renderInv();if(openPanel==='chest')renderChest();if(openPanel==='build')renderBuild();}
  drawMinimap();
}
let openPanel=null,selSlot=-1,curChest=null;
let panelOpenedAt=0;
// Viimeiset 10 ilmoitusta (L, v1.18; ennen T): uusin ylimpänä, kellonaika pelin ajassa.
// DEV-valikko (Ä): sää, kellonaika, terveys ja kylläisyys – muutokset heti. Sää pysyy valittuna 10 min.
function renderDev(){const B=$('#devBody');if(!B)return;const clk=()=>{const h=dayT*24;return `${Math.floor(h)}:${String(Math.floor(h%1*60)).padStart(2,'0')}`;};
  const big=[['god','Kuolemattomuus','Ei kuole eikä ota vahinkoa'],['fly','Lento','V pohjassa 6× nopeampi'],['noclip','Seinien läpi','Seinät ja esineet eivät estä'],
    ['lockTW','Lukitse aika ja sää','Kello ja sää pysyvät'],['unseen','Näkymätön','Olennot eivät huomaa sinua (lyönti suututtaa)'],['freeze','Pysäytä maailma','Olennot, ammukset, aika ja nälkä seis'],['free','Ilmaiset materiaalit','Rakentaminen ja valmistus ilman aineita'],['perf','Suorituskykymittari','Piirtokutsut, kolmiot, ruudun aika ja optimoinnit (vasen yläkulma)']].filter(([k])=>!(netGuest()&&(k==='lockTW'||k==='freeze')));   /* v4.49 vieras: maailma ja kello isännältä */
  const gst=netGuest();
  B.innerHTML=`${devTabsHTML()}<div class="devSec" data-sec="yleiset"><div class="devBig">${big.map(([k,n,d])=>`<button class="btn devBigB${DEVF[k]?' on':''}" data-big="${k}"><b>${n}</b><span>${DEVF[k]?'PÄÄLLÄ':'pois'} · ${d}</span></button>`).join('')}
    <button class="btn devBigB act" data-heal="1"><b>Terveys täyteen</b><span>Terveys, kestävyys ja kylläisyys täyteen, palaminen pois</span></button>${typeof netDevRowHTML==='function'?netDevRowHTML():''}</div>
  </div><div class="devSec" data-sec="aika">${gst?'<div class="devRow"><small class="devNote">Vieraana kello, sää ja nopeudet tulevat isännältä (moninpeli).</small></div>':`<div class="devRow"><b>Sää</b><div class="devBtns">${Object.entries(WEATHERS).map(([k,w])=>`<button class="btn${weather.cur===k?' on':''}" data-w="${k}">${w.n}</button>`).join('')}</div></div>
  <div class="devRow"><b>Aika <span id="devClk">${clk()}</span></b>${sldHTML('devT',0,1,.005,dayT)}<div class="devBtns">${[['Aamu',.28],['Päivä',.5],['Ilta',.74],['Yö',.95]].map(([n,v])=>`<button class="btn" data-t="${v}">${n}</button>`).join('')}</div></div>
  ${MEGA.lvl>=1?`<div class="devRow"><b>Vuodenaika</b><div class="devBtns">${[['Kello',null],...SEA_N.map((n,i)=>[n,i])].map(([n,v])=>`<button class="btn${SEA.dev===v?' on':''}" data-sean="${v==null?'':v}">${n}</button>`).join('')}</div><small class="devNote">Vain näkymä (Mega ja Giga). Kello = päivän numeron mukaan.</small></div>`:''}
  <div class="devRow"><b>Maailman nopeus <span>${worldSpd()}×</span></b><div class="devBtns">${WSPD.map(v=>`<button class="btn${worldSpd()===v?' on':''}" data-spd="${v}">${String(v).replace('.',',')}×</button>`).join('')}</div></div>
  <div class="devRow"><b>Pelin ajan nopeus <span>${timeSpd()}×</span></b><div class="devBtns">${WSPD.map(v=>`<button class="btn${timeSpd()===v?' on':''}" data-tspd="${v}">${String(v).replace('.',',')}×</button>`).join('')}</div><small class="devNote">Vain kello ja siihen sidottu: vuorokausi, sää, nälkä ja tehosteet, tulet ja soihdut, ruoka, sulatus, pihka. Liike ja olennot normaalisti.</small></div>
  `}</div><div class="devSec" data-sec="pelaaja"><div class="devRow"><b>Terveys <span id="devHpV">${Math.round(P.hp)} / ${maxHp()}</span></b>${sldHTML('devHp',1,maxHp(),1,Math.round(P.hp))}</div>
  <div class="devRow"><b>Kylläisyys <span id="devHuV">${Math.round(P.hunger)}</span></b>${sldHTML('devHu',0,100,1,Math.round(P.hunger))}</div>
  <div class="devRow"><b>Jumalvoimat</b><div class="devChk">${[['food','Ei nälkää'],['stam','Rajaton kestävyys'],['lvl','Korkein taso'],['weight','Ei painorajaa']].map(([k,n])=>`<label class="tglRow">${tglHTML('dv_'+k,!!DEVF[k],`data-dv="${k}"`)} ${n}</label>`).join('')}</div>
    <div class="devBtns"><button class="btn" data-dvall="1">Kaikki päälle</button><button class="btn" data-dvall="0">Kaikki pois</button></div></div>
  <div class="devRow"><b>Kartta</b><div class="devBtns"><button class="btn" id="devMap">Paljasta kartta ja kohteet</button></div></div>
  <div class="devRow"><b>Musiikki</b><div class="devBtns"><button class="btn" id="devMusic">Soita sopiva musiikki nyt</button></div><small class="devNote">Ohittaa hiljaisuuden ja odotuksen: tähän paikkaan ja tilanteeseen sopiva kappale alkaa heti (soiva vaihtuu toiseen).</small></div>
  </div><div class="devSec" data-sec="kalastus"><div class="devRow"><b>Pikakalastus</b><div class="devChk"><label class="tglRow">${tglHTML('devFF',!!DEVF.fishFastOK)} Pikakalastus käytössä – U kytkee päälle/pois pelatessa${DEVF.fishFastOK?` (nyt ${DEVF.fishFast?'PÄÄLLÄ':'pois'})`:''}</label></div>
    <small class="devNote">Päällä: tärppi noin 3 s heitosta, virvelissä isku heti kelatessa, kenttävaihto 10× nopeammin. Fysiikka ja väsytys ennallaan. Ilman tätä täppää U ei tee mitään.</small></div>
  <div class="devRow"><b>Kalakirja</b><div class="devBtns"><button class="btn${DEVF.fishReveal?' on':''}" id="devFishRev">Paljasta kalakirja${DEVF.fishReveal?' (päällä)':''}</button><button class="btn" id="devWish">Uudet toivekalat</button></div></div>
  <div class="devRow"><b>Varusteet</b><div class="devBtns"><button class="btn" id="devTackle">Anna kaikki kalastusvarusteet</button></div><small class="devNote">Vavat, kaikki osat ja vieheet, pakki, kirja ja 50 matoa.</small></div>
  </div><div class="devSec" data-sec="anim"><div class="devRow"><b>Tarkasteluanimaatiot (F)</b><div class="devBtns">${INSP_ANIMS.map(a=>`<button class="btn devInsp" data-insp="${a.id}" title="Toimii parhaiten: ${a.best}">${a.n}<small>${a.best}</small></button>`).join('')}</div><small class="devNote">Käynnistyy 0,2 s kuluttua, kun valikko on suljettu. Pieni teksti = esine, jolle animaatio on tehty (toimii millä tahansa, ei vasara eikä jousi).</small></div></div>`;devTabsBind(B);
  B.querySelectorAll('[data-insp]').forEach(b=>b.onclick=()=>{const id=b.dataset.insp;closePanels();setTimeout(()=>{if(!inspectStart(id))msg('DEV: tarkastelu ei käynnisty.','warn');},200);});   // v2.98
  B.querySelectorAll('[data-sean]').forEach(b=>b.onclick=()=>{SEA.dev=b.dataset.sean===''?null:+b.dataset.sean;renderDev();});
  B.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{weather.cur=b.dataset.w;weather.until=playTime+600;renderDev();});
  B.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{dayT=+b.dataset.t;renderDev();});
  B.querySelectorAll('[data-spd]').forEach(b=>b.onclick=()=>{DEVF.spd=+b.dataset.spd;msg(`DEV: maailman nopeus ${String(DEVF.spd).replace('.',',')}×${DEVF.spd===1?' (normaali)':''}.`,'loot');renderDev();});   // v2.93
  B.querySelectorAll('[data-tspd]').forEach(b=>b.onclick=()=>{DEVF.tspd=+b.dataset.tspd;msg(`DEV: pelin ajan nopeus ${String(DEVF.tspd).replace('.',',')}×${DEVF.tspd===1?' (normaali)':''}.`,'loot');renderDev();});
  bindSld('devT',v=>{dayT=v;$('#devClk').textContent=clk();});
  bindSld('devHp',v=>{P.hp=v;$('#devHpV').textContent=`${P.hp} / ${maxHp()}`;});
  bindSld('devHu',v=>{P.hunger=v;$('#devHuV').textContent=P.hunger;});
  B.querySelectorAll('[data-dv]').forEach(c=>c.onclick=()=>{DEVF[c.dataset.dv]=DEVF[c.dataset.dv]?0:1;saveDevF();invDirty=true;renderDev();});
  B.querySelectorAll('[data-dvall]').forEach(b=>b.onclick=()=>{for(const k of ['food','stam','lvl','weight'])DEVF[k]=+b.dataset.dvall;saveDevF();invDirty=true;renderDev();});
  // v1.92: isot napit – lento alkaa heti päälle kytkettäessä (ei tarvitse tuplahypätä)
  B.querySelectorAll('[data-ndev]').forEach(b=>b.onclick=()=>{const on=!NDEV.all;keyDialog(on?'Annetaanko DEV-tila kaikille pelaajille?':'Otetaanko DEV-tila pois muilta pelaajilta?',[[on?'Anna kaikille':'Ota pois',()=>{netDevAll(on);renderDev();}],['Peruuta',null]],'Vieraat latautuvat hetkeksi ja palaavat samaan peliin (reppu ja paikka säilyvät).');});   /* v4.49 netdev.js */
  B.querySelectorAll('[data-big]').forEach(b=>b.onclick=()=>{const k=b.dataset.big;DEVF[k]=DEVF[k]?0:1;saveDevF();if(k==='fly'){P.flying=!!DEVF.fly;P.vy=0;}
    if(k==='noclip'&&!DEVF.noclip&&!P.flying)P.vy=0;msg(`DEV: ${b.querySelector('b').textContent} ${DEVF[k]?'päällä':'pois'}.`,'loot');invDirty=true;renderDev();});
  B.querySelectorAll('[data-heal]').forEach(b=>b.onclick=()=>{P.hp=maxHp();P.stam=100;P.hunger=100;P.burnT=0;P.dead=false;msg('DEV: terveys, kestävyys ja kylläisyys täynnä.','loot');renderDev();});
  $('#devFF').onclick=()=>{DEVF.fishFastOK=DEVF.fishFastOK?0:1;if(!DEVF.fishFastOK)DEVF.fishFast=0;saveDevF();renderDev();};   // v3.16
  $('#devWish').onclick=()=>{fbWishMake();msg('DEV: uudet toivekalat.','loot');};
  $('#devMusic').onclick=()=>{const M=window.__mus;const ok=!!(M&&M.now&&M.now());msg(ok?'DEV: musiikki alkaa.':'DEV: ei soitettavaa (äänet lukossa tai ei kappaletta).',ok?'loot':'warn');};   // v3.45
  $('#devTackle').onclick=()=>{for(const id of ['onki','kuparivapa','hiidenvapa',...Object.keys(TK_LINE),...Object.keys(TK_HOOK),...Object.keys(TK_REEL),...Object.keys(TK_FLOAT),...Object.keys(TK_LURE)])devGive(id,1,true);if(!invCount('kalapakki'))devGive('kalapakki',1,true);if(!invCount('kalakirja'))devGive('kalakirja',1,true);devGive('mato',50,true);msg('DEV: kalastusvarusteet annettu.','loot');};
  $('#devFishRev').onclick=()=>{DEVF.fishReveal=DEVF.fishReveal?0:1;saveDevF();msg(`DEV: kalakirja ${DEVF.fishReveal?'paljastettu':'normaali'}.`,'loot');renderDev();};   // v3.15
  $('#devMap').onclick=()=>{devRevealMap();msg('Kartta ja kaikki kohteet paljastettu.','loot');};}
/* v3.16 käyttäjä: DEV-valikko (Ä) sivuiksi – Yleiset, Aika ja sää, Pelaaja, Kalastus, Animaatiot (valittu sivu muistetaan istunnon ajan). */
const DEV_TABS=[['yleiset','Yleiset'],['aika','Aika ja sää'],['pelaaja','Pelaaja ja kartta'],['kalastus','Kalastus'],['anim','Animaatiot']];let devTab='yleiset';
function devTabsHTML(){return `<div class="devTabs">${DEV_TABS.map(([k,n])=>`<button class="btn${devTab===k?' on':''}" data-dtab="${k}">${n}</button>`).join('')}</div>`;}
function devTabsBind(B){const show=()=>{B.querySelectorAll('.devSec').forEach(s=>s.hidden=s.dataset.sec!==devTab);B.querySelectorAll('[data-dtab]').forEach(b=>b.classList.toggle('on',b.dataset.dtab===devTab));};
  B.querySelectorAll('[data-dtab]').forEach(b=>b.onclick=()=>{devTab=b.dataset.dtab;show();});show();}
/* v2.96 DEV-valikon elävät arvot: kello, terveys, kylläisyys, sää, nopeudet ja isot kytkimet seuraavat peliä (5×/s), paitsi juuri vedettävä liukusäädin. */
let devLiveT=0;
function devLiveTick(dt){if(openPanel!=='dev')return;devLiveT-=dt;if(devLiveT>0)return;devLiveT=.2;const B=$('#devBody');if(!B)return;
  const drag=id=>sldDrag&&sldDrag.el&&sldDrag.el.id===id,h=dayT*24,sl=(id,v,lab,txt,max)=>{const el=document.getElementById(id);if(!el||drag(id))return;if(max!==undefined)el.dataset.max=max;sldSet(el,v);const L=document.getElementById(lab);if(L)L.textContent=txt;};
  sl('devT',dayT,'devClk',`${Math.floor(h)}:${String(Math.floor(h%1*60)).padStart(2,'0')}`);
  sl('devHp',Math.round(P.hp),'devHpV',`${Math.round(P.hp)} / ${maxHp()}`,maxHp());
  sl('devHu',Math.round(P.hunger),'devHuV',`${Math.round(P.hunger)}`);
  B.querySelectorAll('[data-w]').forEach(b=>b.classList.toggle('on',b.dataset.w===weather.cur));
  B.querySelectorAll('[data-spd]').forEach(b=>b.classList.toggle('on',+b.dataset.spd===worldSpd()));B.querySelectorAll('[data-tspd]').forEach(b=>b.classList.toggle('on',+b.dataset.tspd===timeSpd()));
  B.querySelectorAll('[data-big]').forEach(b=>{const on=!!DEVF[b.dataset.big];b.classList.toggle('on',on);const sp=b.querySelector('span');if(sp)sp.textContent=sp.textContent.replace(/^(PÄÄLLÄ|pois)/,on?'PÄÄLLÄ':'pois');});}
let devQ='',devN=1,devCat='';
/* v3.25: esineen kategoria myös ilman reseptiä (kalat, materiaalit, avaimet) – käytetään DEV-haun painikkeissa ja hakusanoissa */
const DEV_ICATS=[['tyokalut','Työkalut'],['aseet','Aseet'],['nuolet','Nuolet'],['varusteet','Varusteet'],['ruoka','Ruoka'],['pata','Pataruoat'],['juomat','Juomat'],['kalastus','Kalastus'],['viljely','Viljely'],['materiaalit','Materiaalit'],['muut','Muut']];
function itemCat(id){const d=ITEMS[id];if(!d)return 'muut';if(d.potion)return 'juomat';if(typeof FISH_DEF!=='undefined'&&FISH_DEF[id])return 'kalastus';
  const c=recipeCat((RECIPE_BY&&RECIPE_BY[id])||{id});if(c!=='muut')return c;if(!d.cat&&RECIPES.some(r=>r.req&&r.req[id]))return 'materiaalit';return 'muut';}
const WIND_WARN=8;   // v2.01 tuulivaroituksen raja (m/s)
/* v2.00 DEV-valikko Å: esineet. Pikavalinnat (yksi painallus antaa ehdotetun määrän, "Anna kaikki" kaikki kerralla) + esinehaku määrällä. */
/* v3.16: pikavalinnat ryhmittäin (DEV_PICK_CATS); DEV_PICKS = kaikki yhdessä (Anna kaikki) */
const DEV_PICK_CATS=[['Taistelu',[['hiidenmiekka',1],['hiidenpanssari',1],['rautakilpi',1],['hiidenjousi',1],['sulkanuolet',100],['tulinuolet',100]]],
  ['Avaimet ja harvinaiset',[['hiidenkivi',3],['jaaavain',1],['sinetti',1],['luuavain',1],['aarniavain',1],['kruunusirpale',3]]],
  ['Juomat ja materiaalit',[['parannusjuoma',5],['elpymisjuoma',5],['sisujuoma',5],['pihka',100],['puu',100]]],
  ['Kalastus',[['hiidenvapa',1],['hiisikela',1],['hiidensiima',3],['vakakoukku',3],['hiidenhohtoviehe',1],['pohjolanlusikka',1],['kalapakki',1],['mato',30]]]];
const DEV_PICKS=DEV_PICK_CATS.flatMap(c=>c[1]);
function renderDevI(){const B=$('#devIBody');if(!B)return;
  B.innerHTML=`<div class="devRow"><b>Pikavalinnat</b>${DEV_PICK_CATS.map(([cn,L])=>`<h4 class="devCat">${cn}</h4><div class="devList devPicks">${L.map(([id,n])=>`<div class="devIt"><span class="ic" style="background-image:url(${icon(id)})"></span><span class="nm">${esc(ITEMS[id].n)} × ${n}</span><button class="btn" data-pick="${id}" data-n="${n}">Anna</button></div>`).join('')}</div>`).join('')}
    <div class="devBtns"><button class="btn" id="devPickAll">Anna kaikki</button></div></div>
  <div class="devRow"><b>Hae esine</b><div class="devGive"><input id="devQ" class="search" type="search" placeholder="Hae nimellä, yleissanalla tai kategorialla (esim. ase, kala, keitto)…" autocomplete="off" spellcheck="false" value="${esc(devQ)}">
    <input id="devN" type="text" inputmode="numeric" maxlength="3" placeholder="1" value="${devN>1?devN:''}" title="Määrä (tyhjä = 1)"><button class="btn" id="devGo">Hae</button></div><div class="devCats">${DEV_ICATS.map(([k,nm])=>`<button class="tab${devCat===k?' on':''}" data-dcat="${k}">${catLbl(nm,k)}</button>`).join('')}</div><div id="devList" class="devList"></div></div>`;
  B.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>devGive(b.dataset.pick,+b.dataset.n));
  $('#devPickAll').onclick=()=>{for(const [id,n] of DEV_PICKS)devGive(id,n,true);msg(`DEV: kaikki pikavalinnat annettu (${DEV_PICKS.length} esinettä).`,'loot');};
  // v1.05 DEV-esinehaku: hakusana + määrä hakunapin vieressä, osumalista "Anna"-napeilla (lähtee pois DEV-tilan mukana)
  const listGive=()=>{const q=fold($('#devQ').value.trim()),L=$('#devList');devQ=$('#devQ').value;devN=Math.max(1,Math.min(999,Math.round(+$('#devN').value||1)));
    // v3.25 käyttäjä: sama parannettu haku kuin repussa ja rakennusvalikossa (nimi, yleissanat srchTag, kategoria) + kategoriapainikkeet; nimiosumat ensin
    const rank=id=>{const n=fold(ITEMS[id].n);return n===q||id===q?0:n.startsWith(q)||id.startsWith(q)?1:searchHit(ITEMS[id].n,q)||id.includes(q)?2:3;};
  const ids=Object.keys(ITEMS).filter(id=>(!devCat||itemCat(id)===devCat)&&(!q||searchHit(ITEMS[id].n,q)||id.includes(q)||srchTag('i',id,q))).sort((a,b)=>(q?rank(a)-rank(b):0)||ITEMS[a].n.localeCompare(ITEMS[b].n,'fi')).slice(0,q?60:250);
    L.innerHTML=ids.map(id=>`<div class="devIt"><span class="ic" style="background-image:url(${icon(id)})"></span><span class="nm">${esc(ITEMS[id].n)}</span><button class="btn" data-give="${id}">Anna ${devN}</button></div>`).join('')||'<div class="note">Ei osumia.</div>';
    L.querySelectorAll('[data-give]').forEach(b=>b.onclick=()=>devGive(b.dataset.give));};
  B.querySelectorAll('[data-dcat]').forEach(b=>b.onclick=()=>{devCat=devCat===b.dataset.dcat?'':b.dataset.dcat;B.querySelectorAll('[data-dcat]').forEach(x=>x.classList.toggle('on',x.dataset.dcat===devCat));listGive();});
  $('#devGo').onclick=listGive;$('#devQ').oninput=listGive;$('#devN').oninput=listGive;$('#devQ').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const f=$('#devList [data-give]');if(f)devGive(f.dataset.give);}};listGive();}
/* v1.94 EEPPINEN POMOPALKKI (kaikki pomot, ainoa paikka joka ohjaa #bossbar-elementtiä): lähin herännyt pomo samassa ulottuvuudessa (< 70 m).
   Teema pomon mukaan (väri, riimu, alaotsikko, koriste palkin alla: kivisärö / jääpuikot / veripisarat / köynnös), vaihemerkit palkissa,
   viivepalkki (vaalea osa jää hetkeksi ja valuu alas osumien jälkeen), virtaava kuvio ja kiiltojuova. VAIHE VAIHTUU → palkki tärähtää ja
   välähtää, iso teksti "VAIHE II" / "VAIHE III" / "VIIMEINEN RAIVO", halkeamat ja syke voimistuvat, ruudun vinjetti välähtää teeman värissä.
   Pelottava vinjetti taistelun ajan, sydämenlyönti alle 25 %:ssa. Kuollessa "KUKISTETTU" ja palkki haalistuu 3,5 s:ssa. */
const BB_T={vartija:{t:'kivi',sub:'Kalmankehän muinainen vartija',rune:'ᛟ',marks:[.5]},jaajattari:{t:'jaa',sub:'Routaluolan valtiatar',rune:'ᛁ',marks:[2/3,1/3]},
  kalmaherra:{t:'kalma',sub:'Kalmankammion kuningas',rune:'ᛞ',marks:[2/3,1/3]},aarnihirvio:{t:'aarni',sub:'Aarnihaudan muinainen',rune:'ᛉ',marks:[2/3,1/3]}};
const BB_PH=['','','VAIHE II','VAIHE III','VIIMEINEN RAIVO'],BB_ROM=['','','II','III','IV'];
const BB={m:null,lag:1,lagT:0,lastK:1,ph:1,deadT:0,lowOn:false};
function bbPhaseOf(m){if(m.def.ai==='boss')return m.phase2?2:1;if(m.fin)return 4;return m.phase||1;}
function bbHit(bar,txt){bar.querySelector('.bbPhase').textContent=txt;bar.classList.remove('bbHit');void bar.offsetWidth;bar.classList.add('bbHit');
  const v=$('#bbVig');if(v){v.classList.remove('flash');void v.offsetWidth;v.classList.add('flash');}}
function bossBarTick(dt){const bar=$('#bossbar'),vig=$('#bbVig');if(!bar)return;
  let best=null,bd=70*70;for(const m of mobs){if((m.def.ai!=='boss'&&m.def.ai!=='rboss')||m.dead||m.state==='sleep'||m.state==='sink'||!!m.dun!==P.inDun)continue;const d=dist2(m.pos.x,m.pos.z,P.pos.x,P.pos.z);if(d<bd){bd=d;best=m;}}
  const cur=BB.m;
  if(cur&&cur.dead&&BB.deadT<3.5){BB.deadT+=dt;if(!bar.classList.contains('bbDead')){bar.classList.add('bbDead');bar.querySelector('i').style.width='0%';bar.querySelector('.bbPhase').textContent='KUKISTETTU';if(vig)vig.hidden=true;}
    if(BB.deadT>2.3)bar.classList.add('bbOut');if(BB.deadT>=3.5){bar.hidden=true;BB.m=null;}return;}
  if(!best){if(!bar.hidden){bar.hidden=true;if(vig)vig.hidden=true;}BB.m=null;return;}
  if(best!==cur){const T=BB_T[best.type]||BB_T.vartija;BB.m=best;BB.deadT=0;BB.ph=bbPhaseOf(best);BB.lag=BB.lastK=best.hp/best.maxHp;BB.lagT=0;BB.lowOn=false;
    bar.className='bbT-'+T.t+' bbIn';bar.querySelector('.name').textContent=best.def.n;bar.querySelectorAll('.bbRune').forEach(r=>r.textContent=T.rune);
    bar.querySelector('.bbMarks').innerHTML=T.marks.map(k=>`<span class="mk" data-k="${k}" style="left:${k*100}%"></span>`).join('');bar.querySelector('.bbPhase').textContent='';
    bar.hidden=false;if(vig){vig.className='bbT-'+T.t;vig.hidden=false;}}
  const T=BB_T[best.type]||BB_T.vartija,k=clamp(best.hp/best.maxHp,0,1);
  bar.querySelector('i').style.width=(k*100)+'%';
  if(k<BB.lastK-1e-4)BB.lagT=0;BB.lastK=k;if(BB.lag>k){BB.lagT+=dt;if(BB.lagT>.45)BB.lag=Math.max(k,BB.lag-dt*.32);}else BB.lag=k;
  bar.querySelector('.bbLag').style.width=(BB.lag*100)+'%';
  bar.querySelectorAll('.bbMarks .mk').forEach(e=>e.classList.toggle('past',k<+e.dataset.k));
  const ph=bbPhaseOf(best);if(ph>BB.ph){BB.ph=ph;bbHit(bar,BB_PH[ph]);if(typeof batmSurge==='function')batmSurge();}   // v4.18 pimeysaalto
  bar.classList.toggle('ph2',ph===2);bar.classList.toggle('ph3',ph===3);bar.classList.toggle('fin',ph===4);{const rg=!!best.rage;bar.classList.toggle('rage',rg);if(vig)vig.classList.toggle('rage',rg);}   // v2.55 Kalmanvartijan raivo: punainen mittari
  bar.querySelector('.bbSub').textContent=T.sub+(ph>1?` · vaihe ${BB_ROM[Math.min(ph,4)]}`:'')+(best.sinking?' · herää':'');
  const low=k<.25;if(vig&&low!==BB.lowOn){BB.lowOn=low;vig.classList.toggle('low',low);}}
/* v1.91 DEV-valikko Ö: olennon luonti 3 m eteen (katsesuuntaan), pomojen pikasiirrot (pomohuone, portin eteen, elvytys) ja pomohuoneen
   ääriviiva. Pomot syntyvät herätysanimaatiolla (nousevat maasta 3 m päähän); DEV-luotu pomo ei kirjaa voittoa eikä vajoa pois. */
function renderDevM(){const B=$('#devMBody');if(!B)return;
  const grp=[['Eläimet',['flee','neutral']],['Viholliset',['hostile']],['Pomot',['boss','rboss']]],ids=Object.keys(MOBDEF);
  const bossRow=id=>{const D=REALMS[id],b=MOBDEF[D.boss],dead=!!fo('rb')[id];return `<div class="devBoss"><b>${esc(b.n)}</b> <span class="note">${esc(D.n)}${dead?' · kukistettu':''}</span><div class="devBtns">
      <button class="btn" data-room="${id}">Pomohuoneeseen</button><button class="btn" data-port="${id}">Portin eteen</button>${dead?`<button class="btn" data-rev="${id}">Elvytä pomo</button>`:''}</div></div>`;};
  B.innerHTML=`<div class="devRow"><b>Luo olento 3 m eteen</b>${grp.map(([n,ais])=>`<div class="note">${n}</div><div class="devBtns">${ids.filter(k=>ais.includes(MOBDEF[k].ai)).map(k=>`<button class="btn" data-mob="${k}">${esc(MOBDEF[k].n)}</button>`).join('')}</div>`).join('')}</div>
  <div class="devRow"><b>Ulottuvuuksien pomot</b>${REALM_IDS.map(bossRow).join('')}
    <div class="devBoss"><b>${esc(MOBDEF.vartija.n)}</b> <span class="note">Kalmankehä</span><div class="devBtns"><button class="btn" data-circle="1">Kalmankehään</button><button class="btn" data-endp="1">Lopputekstit (esikatselu)</button><button class="btn" data-heal="1">${flags.moorHeal?'Nummi harmaaksi':'Paranna nummi'}</button></div></div></div>
  <div class="devRow"><b>Apuvälineet</b><div class="devChk"><label class="tglRow">${tglHTML('dv_bossLine',!!DEVF.bossLine,'data-dvm="bossLine"')}<span>Näytä pomohuoneen ääriviiva (ulottuvuudessa, seinien läpi)</span></label></div>
    <div class="note">Herätys alkaa, kun astut ääriviivan sisään tai olet keltaisen ympyrän sisällä (keskimääräinen matka keskeltä seinään).</div>
    <div class="devChk"><label class="tglRow">${tglHTML('dv_route',!!DEVF.route,'data-dvm="route"')}<span>Näytä reitti pomohuoneeseen (valkoinen viiva lattialla, lyhin reitti)</span></label></div>
    <div class="note">Reittiviiva toimii ulottuvuudessa. Maailmassa siirry ensin portin eteen ja astu portista sisään.</div></div>`;
  if(netGuest()){B.querySelectorAll('[data-mob]').forEach(b=>{if(MOBDEF[b.dataset.mob].ai==='rboss')b.remove();});const R=B.querySelectorAll(':scope>.devRow');for(let i=1;i<R.length;i++)R[i].remove();
    B.insertAdjacentHTML('beforeend','<div class="devRow"><small class="devNote">Vieraana olento syntyy isännän maailmaan. Pomot ja ulottuvuudet: vain isäntä.</small></div>');}   /* v4.49 */
  B.querySelectorAll('[data-mob]').forEach(b=>b.onclick=()=>devSpawnMob(b.dataset.mob));
  B.querySelectorAll('[data-endp]').forEach(b=>b.onclick=()=>{closePanels();setTimeout(endPreview,300);});   // v3.61 DEV
  B.querySelectorAll('[data-heal]').forEach(b=>b.onclick=()=>{flags.moorHeal=flags.moorHeal?0:1;renderDevM();});
  B.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>{devTpBossRoom(b.dataset.room);closePanels();});
  B.querySelectorAll('[data-port]').forEach(b=>b.onclick=()=>{devTpPortal(b.dataset.port);closePanels();});
  B.querySelectorAll('[data-rev]').forEach(b=>b.onclick=()=>{devReviveBoss(b.dataset.rev);renderDevM();});
  B.querySelectorAll('[data-circle]').forEach(b=>b.onclick=()=>{devLeaveDun();const L=LOC.circle;P.pos.set(L.x+10,terrainH(L.x+10,L.z),L.z);P.vy=0;P.vel.set(0,0,0);camYaw=Math.atan2(10,0);P.yaw=camYaw+Math.PI;msg('DEV: Kalmankehä.','loot');closePanels();});
  B.querySelectorAll('[data-dvm]').forEach(c=>c.onclick=()=>{DEVF[c.dataset.dvm]=DEVF[c.dataset.dvm]?0:1;saveDevF();renderDevM();});}
// luo olennon 3 m pelaajan eteen (kameran katsesuunta). Ulottuvuudessa ulottuvuusversio; pomot nousevat maasta herätysanimaatiolla.
function devSpawnMob(type){const d=MOBDEF[type];if(!d)return;if(typeof netDevSpawnG==='function'&&netDevSpawnG(type))return;   /* v4.49 vieras: isännän kautta */const fx=-Math.sin(camYaw),fz=-Math.cos(camYaw),x=P.pos.x+fx*3,z=P.pos.z+fz*3;
  const m=P.inDun?spawnMob(type,x,z,{y:DUN.y,dun:true}):spawnMob(type,x,z);m.devSpawn=1;m.yaw=Math.atan2(-fx,-fz);m.home={x,z};
  if(d.ai==='rboss'){m.realm=P.realm||REALM_IDS.find(id=>REALMS[id].boss===type)||REALM_IDS[0];m.riseY=m.pos.y;bossHide(m,(d.fh||4)+1.5);m.state='rise';m.t=0;m.woke=0;}
  else if(d.ai==='boss'){m.riseY=m.pos.y;bossHide(m,7.5);m.state='rise';m.t=0;m.woke=0;if(!boss||boss.dead)boss=m;}
  else{if(P.inDun&&P.realm&&typeof realmize==='function')realmize(m,P.realm);if(d.ai==='hostile')m.state='chase';}
  sfx('build',.8,.5);msg(`DEV: ${d.n} 3 m eteen${d.ai==='boss'||d.ai==='rboss'?' (herää 8 s)':''}.`,'loot');}
// DEV: antaa esinettä määrän verran (ei mahtuvat putoavat maahan); ilmoitus kertoo paljonko saatiin
function devGive(id,cnt,quiet){const n=cnt||devN||1,left=invAdd(id,n);if(left>0)spawnDrop(id,left,P.pos.x,P.pos.y+1,P.pos.z);invDirty=true;updateGear();if(quiet)return;sfx('pickup');msg(`DEV: +${n} ${ITEMS[id].n}${left>0?` (${left} maahan, reppu täynnä)`:''}`,'loot');}
// DEV: poistaa karttapilvet kokonaan ja merkitsee kaikki nimetyt paikat (rauniot, portaalit, riimukivet…) löydetyiksi.
function devRevealMap(){explored.fill(1);resetFog();for(const k in LOC){const L=LOC[k];if(k!=='spawn'&&L&&L.name)flags.disc[k]=1;}if(typeof WBS!=='undefined'){const F=fishF();for(const w of WBS)F.wb[w.id]=1;}}   // v3.08 myös kaikki vedet
// v0.82: alueet (biomit). Nykyinen alue P.zone tarkistetaan 0,4 s välein; ensimmäisellä kerralla "Uusi alue löydetty" (flags.bio).
let zoneT=0,zoneBanT=0;
function updateZone(dt){zoneT-=dt;if(zoneT>0)return;zoneT=.4;if(P.inDun||P.dead)return;
  const z=zoneAt(P.pos.x,P.pos.z);if(z==='sea'&&typeof inlandWater==='function'&&inlandWater(P.pos.x,P.pos.z))return;   /* v3.08 käyttäjä: järvi/lampi ei avaa Meri-aluetta eikä anna ilmoitusta */
  if(z===P.zone&&!zoneQuiet&&(flags.bio&&flags.bio[z]))return;const ch=z!==P.zone;P.zone=z;if(!flags.bio)flags.bio={meadow:1};
  if(!flags.bio[z]&&(zoneQuiet||zoneDeep(z))){flags.bio[z]=1;if(!zoneQuiet)showZoneBanner(BIOMES[z].n);}   // v1.43: löytyy vasta hieman syvemmältä
  if(ch&&z==='aarni'&&!zoneQuiet&&playTime-(flags.aarniMsg||-99)>60){flags.aarniMsg=playTime;setTimeout(()=>msg('Hirviöt ovat vihaisia Aarnimetsässä – ne liikkuvat täällä nopeammin.','warn'),flags.bio.aarni===1&&$('#zoneBan').classList.contains('on')?1500:0);}
  zoneQuiet=false;if(ch&&openPanel==='inv')renderBiome();}
// v1.43: alue löytyy vasta, kun vähintään 5/6 pistettä 6 m säteellä pelaajasta on samaa aluetta (ei heti rajalla).
function zoneDeep(z){let n=0;for(let i=0;i<6;i++){const a=i/6*TAU;if(zoneAt(P.pos.x+Math.cos(a)*6,P.pos.z+Math.sin(a)*6)===z)n++;}return n>=5;}
// v1.43: aluebannerit jonossa – pitkä häivytys sisään (2,2 s), näkyy 3 s, häivytys ulos (3 s), 1 s tauko ennen seuraavaa; ei päällekkäin.
const ZONE_IN=2200,ZONE_HOLD=3000,ZONE_OUT=3000,ZONE_GAP=1000,zoneQ=[];let zoneBusy=false;
/* v3.24 käyttäjä: aluebannerit ja vesistöjen nimet samassa jonossa (zoneQ) – eivät tule päällekkäin vaan viivästyttävät toisiaan. Alkio: nimi (alue) tai {wb,name,isNew}. */
const WB_NEW_MS=5600,WB_OLD_MS=4200,WB_GAP=900;
function showZoneBanner(name){if(ENDG.mute)return;zoneQ.push(name);if(!zoneBusy)nextZoneBanner();}
function showWbBanner(name,isNew){if(zoneQ.some(q=>q&&q.wb&&q.name===name))return;zoneQ.push({wb:1,name,isNew});if(!zoneBusy)nextZoneBanner();}
function nextZoneBanner(){const name=zoneQ.shift();if(!name){zoneBusy=false;return;}zoneBusy=true;
  if(name.wb){wbShow(name.name,name.isNew);clearTimeout(zoneBanT);zoneBanT=setTimeout(nextZoneBanner,(name.isNew?WB_NEW_MS:WB_OLD_MS)+WB_GAP);return;}
  const el=$('#zoneBan');$('#zoneBanN').textContent=name;
  el.classList.add('on');sfx('discover');biomeSnd(Object.keys(BIOMES).find(k=>BIOMES[k].n===name));msg(`Uusi alue löydetty: ${name}`,'loot');
  clearTimeout(zoneBanT);zoneBanT=setTimeout(()=>{el.classList.remove('on');zoneBanT=setTimeout(nextZoneBanner,ZONE_OUT+ZONE_GAP);},ZONE_IN+ZONE_HOLD);}
function renderBiome(){const B=$('#biomeBox');if(!B)return;if(P.inDun||!P.zone||!BIOMES[P.zone]){B.innerHTML='';return;}const b=BIOMES[P.zone],dg=['','Rauhallinen','Kohtalainen','Vaarallinen'][b.danger]||'';
  B.innerHTML=`<h3>Alue: ${b.n}</h3><div class="bRow"><span>Sää ja lämpö</span><span>${b.temp}</span></div><div class="bRow"><span>Vaarallisuus</span><span>${dg}</span></div>
  <div class="bRow"><span>Eläimet</span><span>${b.life}</span></div><div class="bRow"><span>Viholliset</span><span>${b.foe}</span></div><div class="bRow"><span>Resurssit</span><span>${b.res}</span></div>${b.note?`<div class="bNote">${b.note}</div>`:''}
  <div class="bRow" style="margin-top:4px"><span>Löydetyt alueet</span><span>${Object.keys(flags.bio||{}).filter(k=>BIOMES[k]).length} / ${Object.keys(BIOMES).length}</span></div>`;}
// v0.93 Shift-tietoikkuna: kun Shift on pohjassa, hiiren alla olevan esineen (reppu, pikapalkki, arkku, valmistuslista) tiedot näkyvät
// kursorin vieressä – Shift pohjassa voi selata tietoja pelkästään hiirellä esineiden yli liikkumalla.
let tipEv=null;
function updateItemTip(){const tip=$('#itemTip');if(!tip)return;const e=tipEv,el=e&&e.shiftKey&&document.elementFromPoint(e.clientX,e.clientY);const t=el&&el.closest&&el.closest('[data-it]');
  if(!t||!ITEMS[t.dataset.it]){tip.hidden=true;return;}const id=t.dataset.it,d=ITEMS[id],q=+t.dataset.q||1,s={id,n:+t.dataset.n||1,q};
  tip.innerHTML=`<div class="t">${d.n}${q>1?` <span class="qs">★${q}</span>`:''}${s.orn?` <span class="qs orn">${'✦'.repeat(s.orn)}</span>`:''}</div><div class="s">${d.d||''}</div><table class="props">${itemProps(s,q).map(([k,v])=>`<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</table>`;
  tip.hidden=false;const W=tip.offsetWidth,H=tip.offsetHeight;tip.style.left=Math.min(innerWidth-W-8,e.clientX+18)+'px';tip.style.top=Math.max(8,Math.min(innerHeight-H-8,e.clientY+14))+'px';}
addEventListener('mousemove',e=>{tipEv=e;updateItemTip();});
addEventListener('keydown',e=>{if(e.key==='Shift'&&tipEv){tipEv=Object.assign({},{clientX:tipEv.clientX,clientY:tipEv.clientY,shiftKey:true});updateItemTip();}});
addEventListener('keyup',e=>{if(e.key==='Shift'){const t=$('#itemTip');if(t)t.hidden=true;if(tipEv)tipEv={clientX:tipEv.clientX,clientY:tipEv.clientY,shiftKey:false};}});
function renderLog(){const fm=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
  $('#logBody').innerHTML=msgLog.length?[...msgLog].reverse().map(m=>`<div class="lg ${m.cls}"><span class="num">${fm(m.at)}</span>${m.t.replace(/</g,'&lt;')}</div>`).join(''):'<div class="note">Ei ilmoituksia vielä.</div>';}
// v1.32: kiinteän kokoinen reppu skaalataan pienelle näytölle sopivaksi.
function fitInv(){const el=$('#inv');if(!el)return;const z=typeof browserZoom==='function'?browserZoom():1;
  if(typeof MOB!=='undefined'&&MOB.on){const A=mobArea();el.style.setProperty('--invK',Math.min(1/z,(A.W-68)/1131,(A.H-16)/494).toFixed(3));el.style.setProperty('--invX',((A.s.l-A.s.r)/2+34).toFixed(0)+'px');return;}   /* v3.50 mobiili: turva-alueet + tila vasemman reunan Sulje/Pudota-napeille */
  el.style.setProperty('--invK',(Math.min(1/z,(innerWidth-16)/1131,((typeof MOB!=='undefined'&&MOB.on?mobVH():innerHeight)-16)/(typeof MOB!=='undefined'&&MOB.on?494:732))).toFixed(3));}   // v3.29 zoom kompensoidaan
addEventListener('resize',fitInv);
// v1.40 (lista 4, kohta 28): näppäinopasteet – paneelin oikeaan yläkulmaan "Sulje: P / Tab", pelinäkymän vasempaan alakulmaan "Päävalikko: P".
const PANEL_KEY={inv:['#inv','inv'],build:['#build','build'],chest:['#chest','interact'],smelt:['#smeltP','interact'],fish:['#fishP',null],pot:['#potP','interact'],prog:['#progP','prog'],log:['#logP','log'],map:['#mapP','map'],dev:['#devP',null],devm:['#devMP',null],devi:['#devIP',null]};
function refreshKeyHints(){const on=hintL2();for(const k in PANEL_KEY){const [sel,a]=PANEL_KEY[k],el=$(sel);if(!el)continue;let h=el.querySelector(':scope>.pHint');
    if(!h){h=document.createElement('span');h.className='pHint';el.appendChild(h);}h.hidden=!on;h.textContent=`Sulje: ${keyLabel(BIND.menu)}${a?' / '+keyLabel(BIND[a]):k==='dev'?' / Ä':k==='devm'?' / Ö':k==='devi'?' / Å':''}`;}
  let g=$('#gameHint');if(!g){g=document.createElement('div');g.id='gameHint';$('#hud').appendChild(g);}g.hidden=!on;g.textContent=`Päävalikko: ${keyLabel(BIND.menu)}`;}
let invCtx=null;   // v3.06 teemoitettu valikko: työpiste, josta reppu/valmistus avattiin (työpenkki, ahjo)
function togglePanel(name){if(ENDG.lock&&name!==openPanel)return;   /* v3.61 loppujaksossa valikot eivät aukea */if(typeof tipDismiss==='function')tipDismiss();if(openPanel===name){closePanels();return;}if(P.dead)return;{const ev={inv:'reppu',build:'rakennusvalikko',map:'kartta',fish:'kartta'}[name];if(ev)plSnd('valikot',ev);}   /* v3.15 kalakirja = kartan ääni */   /* v2.25 */panelOpenedAt=performance.now();closePanels(true);openPanel=name;state='ui';if(!locked)releaseLock();else{VC.x=innerWidth/2;VC.y=innerHeight/2;}mouseL=false;mouseR=false;P.drawing=false;
  if(name==='inv'){$('#inv').dataset.st=invCtx||'';invCtx=null;$('#inv').hidden=false;fitInv();{const cs=$('#craftSearch');if(cs)cs.value='';}renderInv();renderBiome();}if(name==='build'){$('#build').hidden=false;{const bs=$('#buildSearch');if(bs)bs.value='';}renderBuild();}if(name==='map'){$('#mapP').hidden=false;mapZ=1;mapCX=P.pos.x;mapCZ=P.pos.z;if(!mapRAF)mapRAF=requestAnimationFrame(mapLoop);}if(name==='chest')$('#chest').hidden=false;if(name==='pot'){$('#potP').hidden=false;potRefresh(true);}if(name==='smelt'){$('#smeltP').hidden=false;smRefresh(true);}if(name==='fish'){$('#fishP').hidden=false;fishBookRender();}if(name==='tk'){$('#tkP').hidden=false;tkRender();}   /* v3.14 Kalastajan pöytä */   /* v3.02 keittopata */if(name==='prog'){$('#progP').hidden=false;renderProg();}if(name==='log'){$('#logP').hidden=false;renderLog();}if(name==='dev'&&$('#devP')){$('#devP').hidden=false;renderDev();}if(name==='devi'&&$('#devIP')){devQ='';devN=1;$('#devIP').hidden=false;renderDevI();}if(name==='devm'&&$('#devMP')){$('#devMP').hidden=false;renderDevM();}refreshKeyHints();vcSync();}
const REPPU_CLOSE_P=1.3,ARKKU_CLOSE_P=1.15,ARKKU_CLOSE_V=.8;   // v2.50 repun sulkeminen: sama reppu-ääni 8 % korkeammalta
function closePanels(keep,skipLock){splitClose();if(openPanel&&typeof tipDismiss==='function')tipDismiss();if(typeof binfoHide==='function')binfoHide();upPrev=null;chestSel=null;if(openPanel){panelClosedAt=performance.now();if(!keep){const own=openPanel==='chest'&&curChest&&!curChest.found;   /* v2.28: reppu kiinni = sama ääni kuin auki, oma arkku oma sulkemisääni */
    if(!(openPanel==='inv'?plSnd('valikot','reppu',{p:REPPU_CLOSE_P}):openPanel==='fish'?plSnd('valikot','kartta',{p:1.35,v:.55}):openPanel==='chest'?((curChest&&curChest.pakki&&typeof tkSnd==='function'&&tkSnd('pakki_kiinni'))||plSnd('kaytto','arkku_auki',{p:ARKKU_CLOSE_P,v:ARKKU_CLOSE_V})):false))plSnd('valikot','sulje');   /* v2.56: kaikki arkut: avausääni hiljempaa ja korkeammalta */}}for(const id of ['#inv','#build','#mapP','#chest','#potP','#smeltP','#fishP','#tkP','#progP','#logP','#devP','#devMP','#devIP'])if($(id))$(id).hidden=true;openPanel=null;curChest=null;selSlot=-1;selHalf=false;selEq=null;slotDrag=null;hoverSlot=null;if(typeof updGhost==='function')updGhost();if(!keep){state='play';if(!skipLock&&!locked)requestLock();}vcSync();}
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>closePanels()));
function nearStations(){const s={};for(const p of pieces){const k=isFirePiece(p.t)?'nuotio':p.t;if(['tyopenkki','nuotio','ahjo','kalapoyta'].includes(k)&&dist2(p.x,p.z,P.pos.x,P.pos.z)<(k==='nuotio'?4:8)**2&&!P.inDun){if(k==='nuotio'&&p.data.fuel<=0)continue;s[k]=1;if(p.t==='grilli')s.grilli=1;if(p.t==='patanuotio'&&p.data.pot&&!p.data.spo&&fireLit(p))s.pata=1;}}return s;}   /* v3.02 pata: asennettu, ehjä, tuli palaa */   // v3.00 grilli = oma asema (varras, juhla-ateria) + kelpaa nuotioksi
let fxAt=0;
// Tilat repun vieressä: nimi, jäljellä oleva aika ja vaikutus (osoita hiirellä tai lue suoraan).
function renderEffects(fxs){fxs=fxs||effects();$('#effects').innerHTML=`<h3>Tilat</h3>`+(fxs.length?fxs.map(e=>`<div class="fx ${e.kind}" title="${e.desc}"><b>${e.name}${e.t?' · '+fmtT(e.t):''}</b><span>${e.desc}</span></div>`).join(''):'<div class="s">Ei erityisiä tiloja.</div>');}
let craftTab='suos';
function renderInv(){initSearch();renderEffects();
  const g=$('#invGrid');g.innerHTML=inv.map((s,i)=>slotHTML(s,i<8?i+1:'')).join('');
  // v0.75: napsautus valitsee; toinen napsautus toiseen paikkaan siirtää/vaihtaa paikat (sama esine pinotaan); sama paikka poistaa valinnan.
  // Hiiren oikea puolittaa pinon tyhjään paikkaan. Kaksoisnapsautus käyttää.
  // v1.32 (lista 3, kohta 30): napsautus valitsee siirtoon. Haarniska, vaate, kilpi, soihtu ja nuolet otetaan samalla käyttöön (keltainen).
  // Jos seuraava napsautus osuu toiseen ruutuun, esine siirtyy ja käyttöönotto perutaan (selEq.undo). Kaksoisnapsautus ei enää syö (kohta 3).
  [...g.children].forEach((el,i)=>{el.classList.toggle('sel',i===selSlot);el.onclick=()=>{
      if(selSlot>=0&&selSlot!==i&&inv[selSlot]){if(selEq&&selEq.i===selSlot)selEq.undo();selEq=null;(selHalf?moveHalf:moveSlot)(inv,selSlot,inv,i);selSlot=-1;selHalf=false;upPrev=null;invDirty=true;updateGear();renderInv();return;}
      upPrev=null;selHalf=false;selEq=null;if(selSlot===i){selSlot=-1;renderInv();return;}selSlot=inv[i]?i:-1;   /* v2.57: valinta hiljaa – siirtoääni vasta siirrossa */
      if(inv[i]&&clickEquips(inv[i]))selEq={i,undo:clickEquip(inv[i])};renderInv();};
    el.ondblclick=()=>{const s=inv[i];if(s&&!ITEMS[s.id].food&&!clickEquips(s))useSlot(i);selSlot=-1;renderInv();};el.oncontextmenu=e=>{e.preventDefault();if(dragEat)return;if(selSlot>=0&&selSlot!==i&&inv[selSlot]){if(selEq&&selEq.i===selSlot)selEq.undo();selEq=null;if(e.shiftKey&&splitOpen(inv,selSlot,inv,i,e.clientX,e.clientY))return;moveHalf(inv,selSlot,inv,i);   /* v1.40 (kohta 26): vasen tai oikea valinta → oikea toiseen ruutuun = puolet */selSlot=-1;selHalf=false;upPrev=null;invDirty=true;updateGear();renderInv();}   // v2.56 valinta pois siirron jälkeen
      else{const h=pickHalf(inv[i]);upPrev=null;selEq=null;if(selSlot===i&&selHalf===h){selSlot=-1;selHalf=false;}else{selSlot=inv[i]?i:-1;selHalf=h;}renderInv();}};   // v1.30: oikea = ota puolet valituksi
    slotUX(el,'i',i);});
  $('#invW').textContent=`Paino ${invWeight().toFixed(0)} / ${MAXW}`;updGhost();
  if(selSlot<0)selHalf=false;const det=$('#detail'),s=inv[selSlot];
  upBtn($('#invUp'),PACK_UP[P.packLv+1],`Isompi reppu (taso ${P.packLv+2})`,()=>{setPack(P.packLv+1);msg('Reppu kasvoi!','loot');},'pack',
    [['Paikkoja',invN(),invN()+8],['Kantokyky',MAXW,MAXW+W_PACK]],renderInv,'Reppu',det);
  if(upPrev==='pack'){}
  else if(!s&&typeof MOB!=='undefined'&&MOB.on){det.innerHTML='<h3>Tiedot</h3><div class="s">Napauta esinettä nähdäksesi sen tiedot. Napautus toiseen ruutuun siirtää, tai raahaa pino sormella (koko pino).<br><br><b>Puolet pinosta:</b> napauta pinoa ja pidä sitten kohderuutua pohjassa. Valitun ruudun pito jakaa puolet tyhjään ruutuun.<br><br>Haarniska, vaatteet, kilpi ja nuolet otetaan käyttöön yhdellä napautuksella (keltainen reuna).<br><br>Pudota: valitse esine ja paina vasemman reunan Pudota-nappia.</div>';}   /* v3.50 mobiili: kosketusohje */
  else if(!s){det.innerHTML='<h3>Tiedot</h3><div class="s">Napsauta esinettä nähdäksesi sen tiedot. Napsautus toiseen ruutuun siirtää, oikea napsautus ottaa puolet, voit myös raahata. Shift pohjassa oikean napin vapautus kohderuudussa: valitse siirrettävä määrä (1–9 heti).<br><br>Haarniska, vaatteet, kilpi ja nuolet otetaan käyttöön yhdellä napsautuksella (keltainen reunus).<br><br>Ruoka syödään pikapaikan numerolla (1–8).</div>';}
  else{const d=ITEMS[s.id];const q=s.q||1;
    const up=upgradeInfo(s),props=itemProps(s,q),open=up&&upPrev==='item'+selSlot;
    det.innerHTML=`<div class="selHint">${selHalf?`Puolet valittu (${Math.floor(s.n/2)} kpl) – napsauta ruutua siirtääksesi ne.`:'Valittu – napsauta toista ruutua siirtääksesi.'}</div><div class="t">${d.n}${q>1?` <span class="qs">★${q}</span>`:''}${s.orn?` <span class="qs orn">${'✦'.repeat(s.orn)}</span>`:''}</div>${open?'':`<div class="s">${d.d||''}</div>`}`+
      (open?upPreviewHTML(props,itemProps(s,q+1),up.req,`★${q} → ★${q+1}`):`<table class="props">${props.map(([k,v])=>`<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</table>`)+`<div class="btns"></div>`;
    const b=det.querySelector('.btns');
    if(d.food){const x=document.createElement('div');x.className='note';x.textContent=`Syö: siirrä pikapaikkaan ja paina sen numeroa.`;b.appendChild(x);}
    if(d.cat){const x=document.createElement('button');x.className='btn pri';x.textContent=s.eq?'Riisu':'Varusta';x.onclick=()=>{toggleEquip(s);renderInv();};b.appendChild(x);}
    // Paranna: ensimmäinen painallus näyttää mitä muuttuu, vasta "Päivitä nyt" tekee päivityksen.
    if(up){const x=document.createElement('button');x.className='btn'+(open?' on':'');x.textContent=open?`Piilota ★${q+1}`:`Paranna ★${q+1} …`;x.onclick=()=>{upPrev=open?null:'item'+selSlot;renderInv();};b.appendChild(x);
      if(open){const y=document.createElement('button');y.className='btn pri';y.textContent='Päivitä nyt';y.disabled=!up.ok;y.title=up.why||'';
        y.onclick=()=>{if(!upgradeInfo(s)||!upgradeInfo(s).ok)return;const m0=s.id==='soihtu'?torchMax(s):0;payReq(up.req);s.q=q+1;   /* v4.13 DEV-ilmaiset: ei kuluta (KORJAUKSET 164) */
          if(s.id==='soihtu')s.fuel=(s.fuel??m0)+torchMax(s)-m0;upPrev=null;sfx('craft');plSnd('rakentaminen','valmistus');msg(`${d.n} paranneltu tasolle ${q+1}.`,'loot');invDirty=true;renderInv();};
        det.querySelector('.upPrev').appendChild(y);if(up.why){const w=document.createElement('span');w.className='rq';w.innerHTML=` <span class="mat bad">${up.why}</span>`;det.querySelector('.upPrev').appendChild(w);}}}
    if(typeof capeSlot==='function'&&capeSlot(s)){const x=document.createElement('button');x.className='btn';x.textContent=`Viitan päällä: ${CAPE_BK[s.bk|0]||CAPE_BK[0]}`;x.title='Mitä selässä näkyy, kun päällä on viitta. Vain ulkonäkö.';x.onclick=()=>{capeBkNext(s);renderInv();};b.appendChild(x);}   /* online 2.0 */
    {const oi=ornInfo(s);if(oi){const x=document.createElement('button');x.className='btn'+(oi.ok?' pri':'');x.textContent=`Koristele: ${oi.def.n} ${'✦'.repeat(oi.o+1)}`;x.disabled=!oi.ok;x.title=oi.why||'';x.onclick=()=>{if(ornApply(s))renderInv();};b.appendChild(x);   /* v3.88 panssarin koristelu */
      const w=document.createElement('div');w.className='note';w.innerHTML=`${oi.why?`<span class="mat bad">${oi.why}</span> · `:''}${Object.entries(oi.def.req).map(([id,n])=>`<span class="${invCount(id)>=n||devFree()?'':'miss'}">${n} ${ITEMS[id].n.toLowerCase()}</span>`).join(', ')} · ${STATION_NAME[oi.def.st]}`;b.appendChild(w);}}
    if(s.id==='soihtu'&&(s.fuel??torchMax(s))<torchMax(s)){const x=document.createElement('button');x.className='btn';x.textContent=`Lisää pihkaa (+${fmtMin(TORCH_FUEL.pihka)})`;x.disabled=invCount('pihka')<1;x.onclick=()=>{if(invCount('pihka')<1)return;invRemove('pihka',1);s.fuel=Math.min(torchMax(s),(s.fuel??0)+TORCH_FUEL.pihka);sfx('build');renderInv();};b.appendChild(x);}
    // Ammus: valinta tai automaattinen (heikoimmasta parhaaseen); valitun napin uusi painallus palauttaa automaattiseen
    if(AMMO.includes(s.id)){const sel=flags.ammo===s.id,x=document.createElement('button');x.className='btn'+(sel?' on':'');x.textContent=sel?'Valittu ammus (paina: automaattinen)':'Käytä ammuksena';x.title='Automaattinen: heikoimmasta parhaaseen';x.onclick=()=>{flags.ammo=sel?null:s.id;invDirty=true;renderInv();};b.appendChild(x);}
    const dr=document.createElement('button');dr.className='btn';dr.textContent='Pudota (Q / Shift+Q)';dr.onclick=()=>{inv[selSlot]=null;if(s.eq){s.eq=false;}playerDrop(s.id,s.n,s.q,s);invDirty=true;updateGear();selSlot=-1;selEq=null;renderInv();};b.appendChild(dr);}
  // crafting
  const st=nearStations();
  $('#stationLine').textContent='Lähellä: '+(Object.keys(st).map(k=>STATION_NAME[k]).join(', ')||'ei työpisteitä')+(devFree()?'. DEV: ilmaiset materiaalit, kaikki ohjeet näkyvät.':'. Uusia ohjeita aukeaa, kun löydät uusia aineita.');
  const cl=$('#craftList');cl.innerHTML='';
  const tabs=$('#craftTabs');tabs.innerHTML='';
  // Haku ohittaa välilehdet ja hakee kaikista tunnetuista ohjeista; Ehdotukset = suggestCrafts().
  const qs=searchQ('#craftSearch'),sug=!qs&&craftTab==='suos'?suggestCrafts(st):null;
  for(const [id,nm] of [['suos','Ehdotukset'],...CRAFT_CATS]){const b=document.createElement('button');b.className='tab'+(id===craftTab&&!qs?' on':'')+(id==='suos'?' sug':'');b.innerHTML=catLbl(nm,id);b.onclick=()=>{craftTab=id;$('#craftSearch').value='';renderInv();};tabs.appendChild(b);}
  const sugL=sug?[...(sug.now.length?[{h:'Voit valmistaa nyt'}]:[]),...sug.now,...(sug.next.length?[{h:'Hyödyllistä seuraavaksi'}]:[]),...sug.next]:null;
  const rank=r=>{const n=fold(ITEMS[r.id].n);return n===qs||r.id===qs?0:n.startsWith(qs)||r.id.startsWith(qs)?1:n.includes(qs)||r.id.includes(qs)?2:3;};   // v1.65: kuten DEV-haku (nimi tai tunniste, järjestys)
  const list=qs?RECIPES.filter(r=>recipeKnown(r)&&(searchHit(ITEMS[r.id].n,qs)||r.id.includes(qs)||srchTag('i',r.id,qs))).sort((a,b)=>rank(a)-rank(b)||ITEMS[a.id].n.localeCompare(ITEMS[b.id].n,'fi')):sugL?sugL.map(x=>x.h?x:x.r):RECIPES.filter(r=>recipeKnown(r)&&(craftTab==='alku'?r.alku:recipeCat(r)===craftTab));
  if(!list.length)cl.innerHTML=`<div class="note keep">${qs?'Ei osumia haulle “'+esc(qs)+'”.':'Ei ehdotuksia juuri nyt.'}</div>`;
  for(let li=0;li<list.length;li++){const r=list[li];if(r.h){const h=document.createElement('div');h.className='sugH';h.textContent=r.h;cl.appendChild(h);continue;}
    const why=sugL?sugL[li].why:'';
    const open=recipeOpen(r);
    const okSt=!r.st||st[r.st];const okMat=hasReq(r.req);
    const el=document.createElement('div');el.className='rec'+(okSt&&okMat&&open?'':' na');
    el.dataset.it=r.id;el.dataset.n=r.n||1;
    el.innerHTML=`<div class="ic" style="background-image:url(${icon(r.id)})"></div><div><div class="nm">${ITEMS[r.id].n}${r.n?` ×${r.n}`:''}${why?` <span class="why">${why}</span>`:''}</div><div class="rq">${Object.entries(r.req).map(([id,n])=>`<span class="${invCount(id)>=n||devFree()?'':'miss'}">${n} ${ITEMS[id].n.toLowerCase()}</span>`).join(', ')}${r.st?` · <span class="${okSt?'':'miss'}">${STATION_NAME[r.st]}</span>`:''}${open?'':` · <span class="miss">Taso ${r.lvl}</span>`}</div></div>`;
    const b=document.createElement('button');b.className='btn pri';b.textContent=open?'Valmista':'Lukittu';b.disabled=!(okSt&&okMat&&open);b.onclick=()=>craft(r);el.appendChild(b);cl.appendChild(el);}
}
/* v3.88 panssarin koristelu: näkyy tasolta 80, tehdään tasolla ARMOR_ORN[o].lvl oikealla työpisteellä */
function ornInfo(s){if(!s||!ITEMS[s.id]||ITEMS[s.id].cat!=='armor')return null;const o=s.orn||0;if(o>=ARMOR_ORN.length)return null;const def=ARMOR_ORN[o],L=playerLevel();if(L<ARMOR_ORN[0].lvl-10)return null;
  const why=L<def.lvl?`Taso ${def.lvl}`:!nearStations()[def.st]?`Tarvitset: ${STATION_NAME[def.st]}`:!hasReq(def.req)?'Aineita puuttuu':'';return{o,def,ok:!why,why};}
function ornApply(s){const oi=ornInfo(s);if(!oi||!oi.ok)return false;payReq(oi.def.req);s.orn=oi.o+1;armorId=null;updateGear();sfx('craft');plSnd('rakentaminen',oi.def.st==='ahjo'?'ahjo_valmis':'valmistus');
  msg(`${ITEMS[s.id].n}: ${oi.def.n} ${'✦'.repeat(s.orn)}`,'loot');xpFirst('orn'+s.orn,40,'koristeltu panssari');invDirty=true;return true;}
function upgradeInfo(s){const d=ITEMS[s.id];if(!d.cat||d.cat==='hammer'||d.cat==='bowl'||s.id==='naru')return null;   /* v2.91 kulho ja naru: ei parannuksia */const q=s.q||1;if(q>=3)return null;const r=RECIPE_BY[s.id];if(!r)return null;
  const req={};for(const [id,n] of Object.entries(r.req))req[id]=Math.ceil(n/2)*q;const st=r.st||'tyopenkki',ns=nearStations(),near=ns[st]||(devFree()&&(ns.tyopenkki||ns.ahjo||ns.kalapoyta));   /* v4.13 DEV-ilmaiset: mikä tahansa työpiste käy (KORJAUKSET 164) */
  const ok=near&&hasReq(req);return{req,ok,why:near?'':`Parannus vaatii lähelle: ${STATION_NAME[st]}`};}
function craft(r){if(!recipeOpen(r))return;if(!hasReq(r.req)){msg('Aineita puuttuu.','warn');return;}if(r.st&&!nearStations()[r.st]){msg(`Tarvitset lähelle: ${STATION_NAME[r.st]}.`,'warn');return;}   /* v3.27 varmistus: ei koskaan ilman aineita (KORJAUKSET 97) */if(r.st==='pata'){if(potCraft(r))renderInv();return;}   /* v3.02 pataruoka kypsyy padassa */payReq(r.req);bump('crafted');xpFirst('c_'+r.id,6,'uusi esine');const left=invAdd(r.id,r.n||1);if(left)spawnDrop(r.id,left,P.pos.x,P.pos.y+1,P.pos.z);if(!((r.st||'tyopenkki')==='ahjo'&&plSnd('rakentaminen','ahjo_valmis')))plSnd('rakentaminen','valmistus');sfx('craft');msg(`Valmistit: ${ITEMS[r.id].n}`,'loot');   /* v2.99 ahjolla oma ääni (puuttuessa tavallinen) */
  if(ITEMS[r.id].cat&&!equipped(ITEMS[r.id].cat==='bow'||ITEMS[r.id].cat==='hammer'?'weapon':ITEMS[r.id].cat)){const s=inv.find(s=>s&&s.id===r.id&&!s.eq);if(s)toggleEquip(s);}
  invDirty=true;renderInv();}
let buildTab='suos';
// ---- Haku ja ehdotukset (rakennusvalikko ja valmistus) ----
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function searchQ(sel){const el=$(sel);return el?fold(el.value.trim()):'';}
const searchHit=(name,q)=>fold(name).includes(q);
/* v3.08 käyttäjä: haku löytää myös kategoriat ja yleissanat (kilpi, kala, keitto, kirves, siemen, valo, ruoka, ase …). Säännöt SRCH_RULES (tunniste + nimi)
   + esineen/osan ominaisuudet + kategorian nimi → hakusanat (srchTags, välimuisti). Nimiosumat ensin, yleissanaosumat niiden jälkeen (rank 3). */
const SRCH_RULES=[[/kirves/,'kirves työkalu puu hakkuu kaato metsä'],[/hakku/,'hakku työkalu kivi malmi louhinta kaivos'],[/lapio/,'lapio työkalu maa kaivaa maanmuokkaus'],[/kuokka/,'kuokka työkalu maa viljely kylvö puutarha'],
  [/vasara/,'vasara työkalu rakentaa korjata rakennus purku'],[/puukko/,'puukko veitsi ase työkalu pihka kaiverrus'],[/miekka|nuija|keihas/,'ase lähitaistelu taistelu terä hyökkäys'],[/jousi/,'jousi ase ammu kaukotaistelu taistelu metsästys'],
  [/nuol/,'nuoli nuolet ammus jousi ase metsästys'],[/kilpi/,'kilpi suoja puolustus torjunta varuste'],[/panssari|haarniska|vaatteet/,'haarniska panssari vaate vaatteet suoja varuste puku lämpö'],
  [/keitto|pata|puuro|risotto|hillo/,'keitto pata ruoka keittiö lusikka lämmin ateria'],[/kala|lohi|ahven|hauki|kuha|made|muikku|siika|sarki|kiiski|toutain|kampela|taimen|suutari|kukko/,'kala kalaruoka'],
  [/vapa|onki|katiska|kalakirja|savustin|kalanaulakko/,'kala kalastus onki saalis vesi'],[/kapy|siemen|varpu|rihma/,'siemen kylvö istutus viljely taimi puutarha'],[/pelto|kohopenkki|viljely/,'viljely pelto kylvö sato puutarha multa'],
  [/soihtu|nuotio|grilli/,'valo tuli lämpö'],[/nuotio|grilli|patanuotio|savustin|hiili|varras|juhla/,'tuli ruoanlaitto paisto kokkaus grilli'],[/marja|sieni|liha|kaura/,'ruoka raaka-aine'],
  [/arkku|tynnyri/,'säilytys tavara laatikko varasto arkku'],[/sanky|teltta|matto/,'lepo uni nukkua koti kalusto'],[/ruokapoyta|puupenkki|tuoli|varpuruukku|seinakilpi|seinaryijy|astiahylly|kangaspuut|kantele|hirvensarvet|tapionveistos|juhlapoyta|selkapenkki|kanervaruukku|juhlakilpi|juhlaryijy|astiakaappi|kanteleteline|hiidensarvet|ukonveistos|hiidentalja|sankarinlaatta/,'koriste sisustus kalusto huonekalu koti'],[/ovi/,'ovi kulku sisäänkäynti'],[/ikkuna/,'ikkuna valo lasi'],
  [/seina|lattia/,'seinä lattia rakennus talo koti'],[/katto/,'katto sade suoja rakennus talo'],[/portaat|raput|tikkaat/,'portaat tikkaat kerros kiipeä'],[/palkki|pylvas/,'palkki pylväs tuki rakennus'],
  [/aita|muuri/,'puolustus aita muuri suoja'],[/kivi/,'kivi'],[/rauta/,'rauta metalli'],[/kupari/,'kupari metalli'],[/hiiden/,'hiisi hiiden harvinainen'],[/ahjo|sulatin|tyopenkki/,'työpiste valmistus takoa sulattaa ahjo'],
  [/kulho|keraaja/,'vesi juoma kulho'],[/naru|nahka/,'materiaali tarvike'],[/pihka/,'pihka tuli'],[/juoma|parannus|elpyminen|sisu/,'juoma parannus terveys']];
const SRCH_CAT={weapon:'ase',bow:'ase jousi',shield:'kilpi suoja varuste',armor:'varuste suoja haarniska',shovel:'työkalu',hammer:'työkalu',rod:'kala kalastus',bowl:'kulho vesi',offhand:'toinen käsi'};
const _srch=new Map();
function srchTags(kind,id){const k=kind+id;let t=_srch.get(k);if(t!=null)return t;const isP=kind==='p',d=isP?PIECES[id]:ITEMS[id],base=fold(id+' '+(d?d.n:''));let w=[];
  for(const [re,ws] of SRCH_RULES)if(re.test(base))w.push(ws);
  if(isP){const c=BUILD_CATS.find(x=>x[0]===d.cat);if(c)w.push(c[1]);if(d.alku)w.push('alkupeli');w.push('rakennus');for(const m in d.req||{})if(ITEMS[m])w.push(ITEMS[m].n);}
  else{if(d.food)w.push('ruoka syötävä syödä');if(d.potion)w.push('juoma juoda');if(SRCH_CAT[d.cat])w.push(SRCH_CAT[d.cat]);const r=RECIPE_BY&&RECIPE_BY[id];if(r){const c=CRAFT_CATS.find(x=>x[0]===recipeCat(r));if(c)w.push(c[1]);if(r.alku)w.push('alkupeli');}else{const c=DEV_ICATS.find(x=>x[0]===itemCat(id));if(c&&c[0]!=='muut')w.push(c[1]);}if(d.tk)w.push('kalastus varuste');}
  t=fold(w.join(' '));_srch.set(k,t);return t;}
const srchTag=(kind,id,q)=>srchTags(kind,id).split(/\s+/).some(x=>x.startsWith(q))||(q.length>=4&&srchTags(kind,id).includes(q));
const recipeKnown=r=>devFree()||!recipeHidden(r)&&(Object.keys(r.req).some(id=>flags.seen[id])||!r.st);   // v3.90 myöhäiset ohjeet piilossa tasoon 35
// Varusteen vertailuryhmä ja teho: kirveet hakkuutehon, hakut louhinnan, aseet vahingon, haarniskat suojan, kilvet torjunnan mukaan.
function gearKey(d){return d.cat==='weapon'?(d.chop?'chop':d.pick?'pick':'weapon'):d.cat;}
function gearPow(d){return d.chop?d.chop*10+d.dmg*.01:d.pick?d.pick*10+d.dmg*.01:d.cat==='armor'?d.arm:d.cat==='shield'?d.block:d.dmg||1;}
function bestOwned(key){let b=-1;for(const s of inv)if(s&&ITEMS[s.id].cat&&gearKey(ITEMS[s.id])===key)b=Math.max(b,gearPow(ITEMS[s.id]));return b;}
// v1.16 (lista 2, kohta 7) Valmistusehdotukset kahdessa osiossa:
//  now  = "Voit valmistaa nyt": aineet repussa (enint. 6). Työpiste puuttuu läheltä → merkintä; jos työpistettä ei ole rakennettu
//         ollenkaan, esine näkyy myös next-osiossa.
//  next = "Hyödyllistä seuraavaksi": aineita puuttuu, mutta esine on hyödyllinen ja pelin vaiheeseen sopiva (enint. 4).
//  Järjestys kummassakin: 1) ei koskaan valmistettu, 2) usein tarvittavat (nuolet, soihdut, ruoka, hiili), 3) valmistettu ennen mutta ei
//  mukana, 4) välituotteet, joita tarvitaan sinulle uuden esineen valmistukseen. Tarpeettomia (huonompi/jo omistettu varuste) ei ehdoteta.
const SUG_REPEAT=['nuolet','sulkanuolet','tulinuolet','soihtu','hiili','varras'];
function suggestCrafts(st){const hasBow=inv.some(s=>s&&ITEMS[s.id].cat==='bow'),made=id=>!!(flags.first&&flags.first['c_'+id]),own=id=>invCount(id)>0;
  const stBuilt=k=>pieces.some(p=>k==='nuotio'?isFirePiece(p.t):k==='pata'?p.t==='patanuotio'&&p.data.pot:p.t===k||PIECES[p.t].base===k);   /* grilli: p.t==='grilli' */
  // pelin vaihe: korkein omistetun varusteen ohjetaso (keskeneräiset myöhemmät tasot eivät hyppää kärkeen)
  let stage=1;for(const x of inv)if(x&&RECIPE_BY[x.id]&&ITEMS[x.id].cat)stage=Math.max(stage,RECIPE_BY[x.id].lvl||1);
  const newUse=id=>RECIPES.some(r=>r.id!==id&&r.req[id]&&recipeKnown(r)&&recipeOpen(r)&&!made(r.id)&&invCount(id)<r.req[id]);
  const useful=r=>{const d=ITEMS[r.id];
    if(d.cat==='shovel'||d.cat==='hammer')return own(r.id)?null:'Sinulla ei ole vielä';
    if(r.id==='kulho'||r.id==='naru')return own(r.id)||(r.id==='kulho'&&own('vesikulho'))?null:'Pihkankeräykseen';   // v2.91
    if(d.cat==='offhand'||r.id==='soihtu')return own(r.id)?null:'Valoa öihin';
    if(d.cat){const k=gearKey(d),b=bestOwned(k);if(b<0)return 'Sinulla ei ole vielä';if(gearPow(d)>b)return 'Parempi kuin nykyinen';return null;}
    if(/nuolet$/.test(r.id))return hasBow&&invCount(r.id)<40?(invCount('nuolet')+invCount('sulkanuolet')+invCount('tulinuolet')<20?'Nuolet vähissä':'Lisää nuolia'):null;
    if(d.food)return P.hunger<70||!inv.some(x=>x&&ITEMS[x.id].food&&!ITEMS[x.id].food.raw)?'Ruokaa':null;
    if(newUse(r.id))return 'Tarvitaan uuteen esineeseen';return null;};
  const bucket=r=>{const d=ITEMS[r.id];if(!made(r.id)&&!own(r.id))return SUG_REPEAT.includes(r.id)?1:0;if(SUG_REPEAT.includes(r.id)||d.food)return 1;if(!own(r.id))return 2;return 3;};
  const now=[],next=[];
  for(const r of RECIPES){if(!recipeKnown(r)||!recipeOpen(r))continue;const u=useful(r);if(!u)continue;
    const okMat=hasReq(r.req),okSt=!r.st||st[r.st],built=!r.st||stBuilt(r.st);
    const have=Object.entries(r.req).reduce((a,[id,n])=>a+Math.min(1,invCount(id)/n),0)/Object.keys(r.req).length,b=newUse(r.id)&&!ITEMS[r.id].cat&&!ITEMS[r.id].food&&!SUG_REPEAT.includes(r.id)?3:bucket(r);
    const d0=ITEMS[r.id],pri=(d0.chop||d0.pick||d0.cat==='hammer'?0:d0.cat==='bow'||d0.cat==='weapon'?1:d0.cat==='armor'||d0.cat==='shield'?2:d0.cat==='shovel'?3:1.5)*.8;   // tasapelissä: keräystyökalut → aseet/jousi → suojat → lapio/kuokka
    const why=[u];if(!okSt)why.push('Tarvitset: '+STATION_NAME[r.st]+(built?'':' (rakenna ensin)'));
    if(okMat){now.push({r,b,sc:b*10+(okSt?0:5)+pri-have,why:why.join(' · ')});if(!built)next.push({r,b,sc:b*10+pri-have,why:why.join(' · ')});}
    else if((r.lvl||1)<=stage+2)next.push({r,b,sc:b*10+(1-have)*4+((r.lvl||1)-stage)*.6+pri,why:why.join(' · ')});}
  return{now:now.sort((a,b)=>a.sc-b.sc).slice(0,6),next:next.sort((a,b)=>a.sc-b.sc).slice(0,4)};}
// Rakennusehdotukset: puuttuvat perusasiat (työpenkki, nuotio, sänky, suoja, arkku, sulatin, ahjo), varaa rakentaa, ei vielä rakennettu. Enintään 10.
function suggestBuilds(hasBench){const out=[],has=t=>pieces.some(p=>p.t===t||PIECES[p.t].base===t),wallN=pieces.filter(p=>PIECES[p.t].snap==='wall'||isFloor(p)).length;
  const ore=invCount('malmi')+invCount('rautamalmi'),full=inv.filter(Boolean).length/inv.length;
  for(const [t,d] of Object.entries(PIECES)){let sc=0;const why=[];const okMat=hasReq(d.req),okB=d.noBench||hasBench;
    const base=bt(t),stone=!!d.stone;
    if(base==='tyopenkki'&&!has('tyopenkki')){sc+=10;why.push('Rakenna ensin');}
    if(base==='nuotio'&&!has('nuotio')&&!has('grilli')){sc+=6;why.push('Lämpöä ja ruoanlaittoa');}
    if(base==='sanky'&&!has('sanky')){sc+=5;why.push('Syntymispaikka ja lepo');}
    if(['lattia','seina','ovi','katto'].includes(base)&&!stone&&wallN<12){sc+=4;why.push('Suoja yöksi');}
    if(base==='arkku'&&full>.6&&!stone){sc+=4;why.push('Reppu täyttyy');}
    if(base==='sulatin'&&!has('sulatin')&&ore>0){sc+=7;why.push('Sulata malmi');}
    if(base==='ahjo'&&!has('ahjo')&&invCount('kupari')>0){sc+=6;why.push('Kupariaseet ja -varusteet');}
    if(stone&&invCount('kivi')>=30&&wallN>=12&&['kiviseina','kivilattia'].includes(t)){sc+=3;why.push('Kestävämpi kuin puu');}
    if(sc>0||(!has(base)&&okMat&&okB&&wallN>=12)){if(okMat&&okB)sc+=2;else if(!okMat)sc-=1;if(!has(base)&&!why.length){sc+=2.5;why.push('Uusi');}
      if(okMat&&okB)why.push('Varaa rakentaa');if(sc>=3)out.push({t,sc,why:why.join(' · ')});}}
  return out.sort((a,b)=>b.sc-a.sc).slice(0,10);}
let _srchInit=false;
function initSearch(){if(_srchInit)return;_srchInit=true;
  const cs=$('#craftSearch'),bs=$('#buildSearch');if(cs){cs.addEventListener('input',()=>renderInv());cs.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const b=$('#craftList .rec:not(.na) .btn.pri');if(b)b.click();}});}   /* v1.65: Enter valmistaa ensimmäisen osuman (kuten DEV-haku) */if(bs)bs.addEventListener('input',()=>renderBuild());
  for(const el of [cs,bs])if(el)el.addEventListener('keydown',e=>{if(e.key==='Escape'){if(el.value){el.value='';el.dispatchEvent(new Event('input'));}else el.blur();e.stopPropagation();}});}
const costChips=req=>Object.entries(req).map(([id,n])=>{const h=invCount(id),f=devFree()&&h<n;return `<span class="mat ${h>=n||f?'ok':'bad'}">${ITEMS[id].n} ${f?'DEV':Math.min(h,999)}/${n}</span>`;}).join('');   /* v4.13 DEV-ilmaiset vihreänä */
function renderBuild(){initSearch();const c=$('#buildCards');c.innerHTML='';const hasBench=!!nearPiece('tyopenkki',P.pos.x,P.pos.z,20);
  const tabs=$('#buildTabs');tabs.innerHTML='';const qs=searchQ('#buildSearch'),sug=!qs&&buildTab==='suos'?suggestBuilds(hasBench):null;
  for(const [id,nm] of [['suos','Ehdotukset'],...BUILD_CATS]){const b=document.createElement('button');b.className='tab'+(id===buildTab&&!qs?' on':'')+(id==='suos'?' sug':'');b.innerHTML=catLbl(nm,id);b.onclick=()=>{buildTab=id;$('#buildSearch').value='';renderBuild();};tabs.appendChild(b);}
  const pRank=t=>{const n=fold(PIECES[t].n);return n.startsWith(qs)?0:n.includes(qs)?1:2;};   // v3.08 nimiosumat ensin
  const list=qs?Object.keys(PIECES).filter(t=>searchHit(PIECES[t].n,qs)||srchTag('p',t,qs)).sort((a,b)=>pRank(a)-pRank(b)):sug?sug.map(x=>x.t):Object.keys(PIECES).filter(t=>buildTab==='alku'?PIECES[t].alku:PIECES[t].cat===buildTab);
  if(!list.length)c.innerHTML=`<div class="note keep">${qs?'Ei osumia haulle “'+esc(qs)+'”.':'Ei ehdotuksia juuri nyt.'}</div>`;
  for(const t of list){const d=PIECES[t],why=sug?sug.find(x=>x.t===t).why:'';
    const okMat=hasReq(d.req);const okB=d.noBench||hasBench,okL=!d.lvl||playerLevel()>=d.lvl;   // v3.02 tasovaatimus
    const b=document.createElement('button');b.className='card'+(okMat&&okB&&okL?'':' na');b.dataset.piece=t;b.innerHTML=`<div class="nm">${d.n}</div>${why?`<div class="why">${why}</div>`:''}<div class="rq">${costChips(d.req)}</div>${okB?'':'<div class="rq"><span class="mat bad">tarvitsee työpenkin</span></div>'}${okL?'':`<div class="rq"><span class="mat bad">taso ${d.lvl}</span></div>`}`;
    // Oikealla napilla avattu valikko ei saa valita korttia heti (hiiri on vielä alhaalla).
    b.onclick=()=>{if(performance.now()-panelOpenedAt<400||(typeof binfoEatClick==='function'&&binfoEatClick()))return;setBuildSel(t);closePanels();};binfoBind(b,t);c.appendChild(b);}}   // v3.02 tietoikkuna (buildinfo.js)
// Päivityspainike: näyttää hinnan (punainen = puuttuu) ja tekee päivityksen napsautuksesta.
// Päivityksen esikatselu: muuttuvat ominaisuudet (nykyinen → uusi), hinta ja "Päivitä nyt" -painikkeen paikka (.upPrev).
let upPrev=null;
function upPreviewHTML(a,b,cost,head){const rows=[];for(let i=0;i<b.length;i++){const o=a.find(r=>r[0]===b[i][0]);if(!o||o[1]!==b[i][1])rows.push([b[i][0],o?o[1]:'–',b[i][1]]);}
  return `<div class="upPrev"><div class="uh">Päivitys ${head}</div><table class="props">${rows.length?rows.map(([k,x,y])=>`<tr><td>${k}</td><td>${x} <span class="arr">→</span> <b>${y}</b></td></tr>`).join(''):'<tr><td colspan="2">Ei muutoksia ominaisuuksiin.</td></tr>'}</table><div class="rq">Hinta: ${costChips(cost)}</div></div>`;}
// Repun ja arkkujen laajennus: ensin "mitä muuttuu" (chg = [[nimi, nyt, uusi]]), sitten Päivitä nyt.
// v1.32: prevEl = paikka, johon esikatselu piirretään (repussa tietoalue, jottei ruudukko siirry).
function upBtn(el,cost,label,fn,key,chg,rerender,what,prevEl){if(!cost){el.innerHTML=`<div class="note">${what||label} on korkeimmalla tasollaan.</div>`;if(upPrev===key)upPrev=null;return;}
  const open=upPrev===key,ph=open?upPreviewHTML(chg.map(c=>[c[0],c[1]]),chg.map(c=>[c[0],c[2]]),cost,`– ${label}`):'';
  el.innerHTML=`<button class="btn${open?' on':''}">${open?'Piilota':label+' …'}</button>`+(prevEl?'':ph);if(prevEl&&open)prevEl.innerHTML=`<h3>${label}</h3>`+ph;
  el.firstChild.onclick=()=>{upPrev=open?null:key;if(!open){selSlot=-1;selEq=null;}rerender();};
  if(open){el=prevEl||el;const ok=hasReq(cost),y=document.createElement('button');y.className='btn pri';y.textContent='Päivitä nyt';y.disabled=!ok;
    y.onclick=()=>{if(!hasReq(cost))return;payReq(cost);upPrev=null;fn();sfx('craft');plSnd('rakentaminen','valmistus');invDirty=true;rerender();};el.querySelector('.upPrev').appendChild(y);}}
// Tavaran ominaisuudet listana [nimi, arvo] annetulla ★-tasolla (tietopaneeli ja päivityksen vertailu).
function itemProps(s,q){const d=ITEMS[s.id],o=[],f1=v=>v.toFixed(1).replace('.',','),pc=v=>Math.round(v*100)+' %',mss=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')} min`,mq=d.cat&&d.cat!=='hammer'&&RECIPE_BY[s.id];
  if(mq)o.push(['Taso','★'+q+' / ★3']);
  if(isFishSlot(s))fishStackInfo(s,o);   // v3.27 yksilö / pino (fish.js)
  if(d.cat==='weapon'){const w={...d,q};o.push(['Vahinko',weaponDmg(w).toFixed(0)],['Vahinkotyyppi',{slash:'viiltävä',blunt:'murskaava',pierce:'pistävä',fire:'tuli'}[d.dt]||'–'],['Kestävyyttä / isku',f1(d.st*matStamK(s.id))+(matStamK(s.id)<1?` (−${Math.round((1-matStamK(s.id))*100)} %)`:'')]);
    if(d.chop)o.push(['Hakkuuteho',chopDmg({chop:d.chop,q}).toFixed(0)]);if(d.pick)o.push(['Louhintateho',((9+d.pick*3)*(1+.25*(q-1))).toFixed(0)]);if(d.range)o.push(['Ulottuvuus',f1(d.range)+' m']);if(d.kb)o.push(['Tönäisy',String(d.kb).replace('.',',')+(d.kb>=5?' (vahva)':'')]);   /* v1.31: arvo ilman yksikköä, 10 = 5 m */}
  if(d.cat==='bow'){const b=bowStats(s);o.push(['Vahinko enintään',weaponDmg({...d,q}).toFixed(0)],['Jännitysaika',f1(b.draw/(1+.25*(q-1)))+' s'],['Nuolen nopeus',((14+36)*(1+.1*(q-1))*b.spd).toFixed(0)+' m/s'],
    ['Hajonta vajaalla vedolla','enint. '+f1(10*b.acc/(1+.3*(q-1)))+'°']);}
  if(d.cat==='shield')o.push(['Torjuu',pc(Math.min(.95,d.block*(1+.1*(q-1))))],['Kunto',s.shBrk!=null?`rikki – ehjä ${mss(Math.max(0,SHIELD_FIX-(playTime-s.shBrk)))} päästä`:`${(SHIELD_HITS[s.id]||15)-(s.shHit||0)} / ${SHIELD_HITS[s.id]||15} osumaa`],['Torjunnan kestävyys',pc(SHIELD_COST[s.id]||.9)+' iskusta']);
  // v1.23 (kohta 15): nuolten tiedot
  if(AMMO_STATS[s.id]){const a=AMMO_STATS[s.id],r=v=>v===1?'normaali':(v>1?'+':'−')+Math.round(Math.abs(v-1)*100)+' %';
    o.push(['Lentonopeus',r(a.spd)],['Kaaren pudotus',r(a.grav)],['Vahinko',r(a.dmg)],['Tuulen vaikutus',a.wind<1?'puolet':'normaali']);if(a.fire)o.push(['Sytyttää','5–10 s, '+FIRE_DPS_M+' terveyttä/s (sade sammuttaa)']);}
  if(d.cat==='shovel')o.push(...(s.id==='kuokka'?[['Vasen','nostaa maata 0,3 m'],['Oikea','palauttaa maan värin ja kasvillisuuden']]:[['Vasen','kaivaa kuoppaa 0,3 m'],['Oikea','ruskea polku']]),['Kestävyyttä / käyttö','6']);
  if(typeof tkProps==='function')tkProps(s,o);   // v3.14 vavan osat, siimat, koukut, kelat, kohot, vieheet ja pakki listana (tackle.js)
  // v2.98 pihkan keräys esinetiedoissa (resin.js)
  if(s.id==='puukko')o.push(['Pihkan keräys','kaiverra pihkapuuhun kuvio (E rungon vieressä, '+CARVE_T+' s)'],['Pihkapuut','männyt ja kuuset, joiden kuoressa näkyy hieman kellertävää pihkaa (n. 3 % puista)'],['Pihkaa / puu','10–50 puun koon mukaan, kertyy noin tunnissa'],['Kaiverrus ja valuma',q>1?'+'+Math.round((resinFlowK(q)-1)*100)+' % nopeampi (★'+q+')':'normaali (★2 +10 %, ★3 +20 %)']);
  if(s.id==='kulho')o.push(['Pihka','kiinnitä narulla kaiverrettuun pihkapuuhun (naru toisessa kädessä)'],['Vesi','täytä vedessä (vasen hiiri)']);
  if(s.id==='vesikulho')o.push(['Vesi','vasen hiiri: juo (helpottaa vatsakipua) – jos palat, kaadat veden päällesi'],['Varoitus','vesi ei ole kiinni kulhossa – kulhon kääntäminen kaataa sen']);   // v3.04
  if(s.id==='naru')o.push(['Käyttö','pidä toisessa kädessä, kun kiinnität kulhon pihkapuuhun']);
  if(d.cat==='armor'){const a=d.arm*armorK({q,orn:s.orn});o.push(['Suoja',a.toFixed(0)],['Vahinko pienenee',pc(1-20/(20+a))]);if(s.orn)o.push(['Koristelu',ARMOR_ORN.slice(0,s.orn).map(x=>x.n).join(', ')]);   /* v3.88 */if(d.warm)o.push(['Lämmin','kyllä']);}
  if(AMMO.includes(s.id))o.push(['Ammus',flags.ammo===s.id?'valittu':ammoId()===s.id?'käytössä (automaattinen)':flags.ammo?'ei käytössä':'automaattinen: heikoimmasta parhaaseen']);
  if(s.id==='soihtu'){const m=TORCH_T*(1+.5*(q-1));o.push(['Palamisaika (max)',mss(m)]);if(q===(s.q||1))o.push(['Jäljellä',`${mss(Math.max(0,Math.min(m,s.fuel??m)))} (${Math.round(Math.max(0,(s.fuel??m))/m*100)} %)`],['Tila',s.lit===false?'sammunut':'palaa kun pidät kädessä']);}
  else if(d.cat==='offhand')o.push(['Käsi','toinen käsi']);
  if(d.food)o.push(['Kylläisyys','+'+d.food.h],...(d.food.hp?[['Terveys','+'+d.food.hp]]:[]),...(d.food.st?[['Kestävyys','+'+d.food.st]]:[]),...(d.food.buff?[['Vaikutus','tehoruoka']]:[]),...(d.food.kyl?[['Kylläinen',Math.round(d.food.kyl/60)+' min (nälkä puolet hitaammin)']]:[]),...(d.food.raw?[['Raaka','voi aiheuttaa pahoinvointia']]:[]));
  if(d.fuel)o.push(['Polttoarvo',d.fuel+'× puu']);
  o.push(['Paino',f1(d.w*s.n)+(s.n>1?` (${f1(d.w)} / kpl)`:'')]);if(d.s>1)o.push(['Määrä',`${s.n} / ${d.s}`]);
  return o;}
function openChest(p){togglePanel('chest');curChest=p;plSnd('kaytto','arkku_auki');renderChest();}
// Löydetyt arkut, kirstut ja tynnyrit avautuvat arkkuikkunaan kuten omat arkut. Sisältö luodaan ensimmäisellä avauksella saalistaulukosta
// ja tallentuu flags.fc[avain] (myös pelaajan sinne jättämät esineet). Jos paikka on avattu vanhassa tallennuksessa (saalis jo annettu), se on tyhjä.
function foundItems(key,loot,slots=8){const fc=fo('fc');if(!fc[key]){const it=[];for(const [id,n,q] of loot||[])if(ITEMS[id])it.push({id,n,q:q||1});while(it.length<slots)it.push(null);fc[key]=it;}return fc[key];}
// v1.34: ensimmäisellä avauksella maailman saalissuunnitelma (wlLoot) ja Aarnihaudan sirpalearkut (flags.sirpC).
const POTIONS=['parannusjuoma','elpymisjuoma','sisujuoma'];   // v2.00: arkkuun (ei tynnyri/säkki) 10 % / juoma ensimmäisellä avauksella
function openFound(key,title,loot){if(typeof netFoundOpen==='function'&&netFoundOpen(key,title,loot))return;   /* v4.47 moninpeli: arkku varataan (networld.js) */if(loot&&!fo('fc')[key]){loot=wlLoot(key,loot).slice();const m=/^portal3:(\d+)$/.exec(key);if(m&&(flags.sirpC||[]).includes(+m[1]))loot.unshift(['kruunusirpale',1]);
    const hk=/^(portal[12]):(\d+)$/.exec(key);if(hk&&flags.hkC&&flags.hkC[hk[1]]===+hk[2])loot.unshift(['hiidenkivi',1]);   // v2.62 HK_PLAN
    const xa=flags.xadd&&flags.xadd[key];if(xa){for(const e of xa)loot.unshift([e[0],e[1]]);delete flags.xadd[key];}   // v2.62 hukatut arvoesineet ulottuvuuden arkkuun
    if(title!=='Tynnyri'&&title!=='Hylätty säkki')for(const id of POTIONS)if(Math.random()<.1&&loot.length<8)loot.push([id,1]);
    if(typeof nbScarceMul==='function')loot=nbScarceMul(loot);}   /* v4.57 moninpeli: niukat arvoesineet (hiidenkivi) × pelaajat */
  const items=foundItems(key,loot);if(openPanel)closePanels(true);togglePanel('chest');curChest={found:true,title,data:{items}};sfx('pickup');plSnd('kaytto','arkku_auki');renderChest();}
const foundEmpty=key=>{const it=fo('fc')[key];return !!it&&!it.some(Boolean);};
function renderChest(){{const el=$('#chest');if(el&&curChest)el.dataset.st=curChest.grave?'hauta':curChest.pakki?'pakki':curChest.found?'loyto':PIECES[curChest.t]&&PIECES[curChest.t].stone?'kivi':(curChest.t||'');}   /* v3.06 teemoitettu tausta avauspaikan mukaan */if(!curChest)return;const items=curChest.data.items;$('#chestTitle').textContent=curChest.found?curChest.title:PIECES[curChest.t].n+(curChest.data.lv?` (taso ${curChest.data.lv+1})`:'');
  if(curChest.pakki&&typeof tkPakkiFilter==='function')tkPakkiFilter();   // v3.14 kalastuspakki: vain kalastustarvikkeet
  if(curChest.found){$('#chestUp').innerHTML='';if(curChest.pakki&&typeof tkPakkiPanel==='function')tkPakkiPanel($('#chestUp'));}else if(PIECES[curChest.t]&&PIECES[curChest.t].trash){$('#chestUp').dataset.th='';trashPanel();}else   /* v4.59 roskakori: Tyhjennä, ei laajennusta (trash.js) */
  upBtn($('#chestUp'),STORE_UP[(curChest.data.lv||0)+1],`Laajenna (taso ${(curChest.data.lv||0)+2})`,()=>{curChest.data.lv=(curChest.data.lv||0)+1;while(items.length<storeSlots(curChest))items.push(null);msg('Säilytystila kasvoi.','loot');},'chest',
    [['Paikkoja',storeSlots(curChest),storeSlots(curChest)+8]],renderChest,PIECES[curChest.t].n);
  if(curChest.grave&&!items.some(Boolean)){const g=curChest.grave;closePanels();if(graves.includes(g)){graveVanish(g);msg('Hautakasa on tyhjä.','loot');}return;}
  $('#chestGrid').innerHTML=items.map(s=>slotHTML(s)).join('');$('#chestInv').innerHTML=inv.map(s=>slotHTML(s)).join('');
  // v0.75: napsautus valitsee esineen (arkusta tai repusta) ja seuraava napsautus siirtää/vaihtaa sen valittuun paikkaan;
  // Shift+napsautus siirtää heti toiselle puolelle (kuten ennen).
  const C=$('#chestGrid'),I=$('#chestInv');
  for(const [G,el0] of [['c',C],['i',I]])[...el0.children].forEach((el,i)=>{el.classList.toggle('sel',!!chestSel&&chestSel.g===G&&chestSel.i===i);el.onclick=e=>chestClick(G,i,e.shiftKey);
    el.oncontextmenu=ev=>{ev.preventDefault();const arr=G==='c'?items:inv;   // v1.08: valittuna oikea klikkaus siirtää puolet, muuten puolittaa pinon samalla puolella
      if(dragEat)return;if(chestSel&&!(chestSel.g===G&&chestSel.i===i)){const sa=chestSel.g==='c'?items:inv;if(ev.shiftKey&&splitOpen(sa,chestSel.i,arr,i,ev.clientX,ev.clientY))return;moveHalf(sa,chestSel.i,arr,i);chestSel=null;invDirty=true;updateGear();}   // v2.56 valinta pois
      else{const h=pickHalf(arr[i]);if(chestSel&&chestSel.g===G&&chestSel.i===i&&!!chestSel.half===h)chestSel=null;else{chestSel=arr[i]?{g:G,i,half:h}:null;}}renderChest();};
    slotUX(el,G,i);});
  const h=$('#chestHint');if(h)h.textContent=chestSel&&chestSel.half?'Puolet valittu – napsauta ruutua siirtääksesi ne.':chestSel?'Valittu – napsauta ruutua siirtääksesi (oikea: puolet, Shift + oikea: valitse määrä). Shift+napsautus siirtää heti toiselle puolelle.':'Napsauta tai raahaa esinettä siirtääksesi sen. Shift+napsautus siirtää heti toiselle puolelle.';updGhost();}
let chestSel=null;
function chestClick(g,i,shift){const items=curChest.data.items,arr=g==='c'?items:inv,s=arr[i];
  if(shift){chestSel=null;if(!s)return;if(g==='c'){const left=invAdd(s.id,s.n,s.q||1);if(left<s.n)invSnd('siirto');if(left===0){items[i]=null;if(s.fuel!==undefined){const t=[...inv].reverse().find(x=>x&&x.id===s.id&&x.fuel===undefined);if(t){t.fuel=s.fuel;t.lit=s.lit;}}}else s.n=left;}
    else{if(s.eq){s.eq=false;updateGear();}const j=items.findIndex(x=>!x);if(j<0){msg('Arkku on täynnä.','warn');return;}items[j]=s;inv[i]=null;invSnd('siirto');}   // v2.57 ääni vasta siirron jälkeen
    invDirty=true;renderChest();return;}
  if(!chestSel){if(s){chestSel={g,i};renderChest();}return;}
  if(chestSel.g===g&&chestSel.i===i){chestSel=null;renderChest();return;}
  const src=chestSel.g==='c'?items:inv;(chestSel.half?moveHalf:moveSlot)(src,chestSel.i,arr,i);chestSel=null;invDirty=true;updateGear();renderChest();}
// Siirto paikasta toiseen: tyhjään siirtyy, samaan pinottavaan esineeseen yhdistyy, muuten paikat vaihtuvat.
// Arkkuun siirtyvä varuste riisutaan.
/* v2.56 REPUN/ARKUN SIIRTOÄÄNET: 30 % hiljaisemmat (INV_SND_V) ja vaihtelevampi sävel (±INV_SND_PJ). Puolitusääni vain kun puolitus
   todella tapahtuu (puolet siirtyy kohteeseen); valinta (myös oikealla) soittaa siirtoäänen. */
const INV_SND_V=.7,INV_SND_PJ=.12;   // v2.57: siirto soi VAIN valmiissa tavallisessa siirrossa, puolitus vain puolituksessa (ei valinnassa, raahauksen alussa tai sliderin avauksessa)
function invSnd(ev){return plSnd('valikot',ev,{v:INV_SND_V,pj:INV_SND_PJ});}
function moveSlot(sa,si,da,di){const a=sa[si],b=da[di];if(!a||(sa===da&&si===di))return;invSnd('siirto');   /* v2.29 laskuääni */
  if(b&&b.id===a.id&&ITEMS[a.id].s>1&&(b.q||1)===(a.q||1)){const k=Math.min(a.n,ITEMS[a.id].s-b.n);if(isFishSlot(a)){flNorm(b);b.fl.push(...flTake(a,k));}b.n+=k;a.n-=k;if(a.n<=0)sa[si]=null;return;}   // v3.27 kalat siirtyvät yksilöinä
  da[di]=a;sa[si]=b;if(da!==inv&&a.eq)a.eq=false;if(sa!==inv&&b&&b.eq)b.eq=false;}
// Pinon puolitus (hiiren oikea): puolet tyhjään paikkaan.
function splitSlot(i){if(splitIn(inv,i)&&openPanel==='inv')renderInv();}
function splitIn(arr,i){const s=arr[i];if(!s||s.n<2)return false;const j=arr.findIndex(x=>!x);if(j<0){msg(arr===inv?'Repussa ei ole tyhjää paikkaa.':'Arkussa ei ole tyhjää paikkaa.','warn');return false;}
  const k=Math.floor(s.n/2),fl=flTake(s,k);s.n-=k;arr[j]={id:s.id,n:k,q:s.q};if(fl)arr[j].fl=fl;invDirty=true;return true;}
// v1.08 (lista 2, kohta 1): puolet pinosta toiseen ruutuun (tyhjään tai samaan esineeseen). Yksittäinen esine siirtyy kokonaan.
function moveHalf(sa,si,da,di){const a=sa[si];if(!a||(sa===da&&si===di))return;if(a.n<2){moveSlot(sa,si,da,di);return;}moveCount(sa,si,da,di,Math.floor(a.n/2),'puolitus');}
// v2.29: siirtää k kappaletta pinosta (puolitus = k puolet, Shift-slider = valittu määrä); k ≥ koko pino → tavallinen siirto
function moveCount(sa,si,da,di,k,snd='siirto'){const a=sa[si],b=da[di];if(!a||(sa===da&&si===di)||!(k>0))return;if(k>=a.n){moveSlot(sa,si,da,di);return;}
  if(!b){const fl=flTake(a,k);da[di]={id:a.id,n:k,q:a.q};if(fl)da[di].fl=fl;a.n-=k;invSnd(snd);return;}
  if(b.id===a.id&&ITEMS[a.id].s>1&&(b.q||1)===(a.q||1)){const m=Math.min(k,ITEMS[a.id].s-b.n);if(isFishSlot(a)){flNorm(b);b.fl.push(...flTake(a,m));}b.n+=m;a.n-=m;if(a.n<=0)sa[si]=null;if(m>0)invSnd(snd);return;}
  msg('Ruutu on varattu.','warn');}
/* v1.08 (lista 2, kohta 1) – valinnan selkeys ja raahaus repussa ja arkussa:
   valittu ruutu sykkii, sen kuvake seuraa hiirtä haamuna (#ghostIt), kohderuudussa vihje Siirrä / Pinoa / Vaihda,
   raahaus (hiiri pohjassa > 6 px) siirtää ruutuun jonka päällä päästetään irti; paneelin ulkopuolelle = pudota maahan. */
const GHOST=document.createElement('div');GHOST.id='ghostIt';document.body.appendChild(GHOST);
let mouseXY=[0,0],slotDrag=null,dragEat=false,selHalf=false,hoverSlot=null,selEq=null;
// v1.32 (kohta 30): yhdellä napsautuksella käyttöön otettavat: haarniskat/vaatteet, kilvet, soihtu ja nuolet. Palauttaa peruutusfunktion.
const clickEquips=s=>{const c=ITEMS[s.id].cat;return c==='armor'||c==='shield'||c==='offhand'||AMMO.includes(s.id);};
function clickEquip(s){if(AMMO.includes(s.id)){const pa=flags.ammo;flags.ammo=s.id;invDirty=true;sfx('pickup',1.2,.4);return()=>{flags.ammo=pa;invDirty=true;};}
  const snap=inv.map(o=>o&&[o,!!o.eq]);toggleEquip(s);return()=>{for(const x of snap)if(x)x[0].eq=x[1];invDirty=true;updateGear();};}
// v1.30: oikea napsautus / oikealla raahaus ottaa pinosta puolet (sama valintakorostus ja haamukuvake; haamussa siirrettävä määrä)
function pickHalf(s){return !!(s&&s.n>1);}
function uxArr(g){return g==='c'&&curChest?curChest.data.items:inv;}
function curSel(){if(openPanel==='inv'&&selSlot>=0&&inv[selSlot])return{g:'i',i:selSlot,half:selHalf};if(openPanel==='chest'&&chestSel&&uxArr(chestSel.g)[chestSel.i])return chestSel;return null;}
function updGhost(){const s=curSel(),it=s&&uxArr(s.g)[s.i];if(!it||!(slotDrag&&slotDrag.on)){GHOST.style.display='none';return;}   // v1.32 (kohta 1): haamukuva vain raahatessa
  const u=icon(it.id);if(GHOST.dataset.u!==u){GHOST.style.backgroundImage=`url(${u})`;GHOST.dataset.u=u;}
  {const n=s.half?Math.floor(it.n/2):it.n,t=n>1?String(n):'';if(GHOST.textContent!==t)GHOST.textContent=t;GHOST.classList.toggle('half',!!s.half);}
  GHOST.classList.toggle('drag',!!(slotDrag&&slotDrag.on));GHOST.style.display='flex';GHOST.style.left=mouseXY[0]+'px';GHOST.style.top=mouseXY[1]+'px';}
function slotHint(sg,si,dg,di,half){const a=uxArr(sg)[si],b=uxArr(dg)[di];if(!a||(sg===dg&&si===di))return '';const st=b&&b.id===a.id&&ITEMS[a.id].s>1&&(b.q||1)===(a.q||1);
  if(half)return !b?'Siirrä ½':st?'Pinoa ½':'Ei käy';if(!b)return 'Siirrä';return st?'Pinoa':'Vaihda';}
const DRAG_PX=10;   // v2.56 raahauksen raja (ennen 6 px – pieni liikahdus napsautuksessa aloitti raahauksen)
function slotUX(el,g,i){el.dataset.g=g;el.dataset.i=i;
  el.onmouseenter=()=>{hoverSlot={g,i};const s=curSel();const h=s?slotHint(s.g,s.i,g,i,s.half):'';el.classList.toggle('tgt',!!h);if(h)el.dataset.hint=h;};
  el.onmouseleave=()=>{el.classList.remove('tgt');if(hoverSlot&&hoverSlot.g===g&&hoverSlot.i===i)hoverSlot=null;};
  el.onmousedown=e=>{if((e.button!==0&&e.button!==2)||(e.shiftKey&&e.button===0)||!uxArr(g)[i])return;{const cs=curSel();if(cs&&!(cs.g===g&&cs.i===i))return;}   /* v2.56: kun toinen pino on valittuna, tämä ruutu on kohde – ei raahausta (liikahdus vei valinnan) */   /* v2.30: oikea raahaus alkaa myös Shift pohjassa (Shift ratkaistaan vasta vapautettaessa) */slotDrag={g,i,x:e.clientX,y:e.clientY,on:false,half:e.button===2&&pickHalf(uxArr(g)[i])};};}
function selectFor(g,i,half){if(openPanel==='inv'){selSlot=i;selHalf=!!half;upPrev=null;}else chestSel={g,i,half:!!half};}
function uxRerender(){if(openPanel==='inv')renderInv();else if(openPanel==='chest')renderChest();}
addEventListener('mousemove',e=>{mouseXY=[e.clientX,e.clientY];
  if(slotDrag&&!slotDrag.on&&Math.hypot(e.clientX-slotDrag.x,e.clientY-slotDrag.y)>DRAG_PX){slotDrag.on=true;selectFor(slotDrag.g,slotDrag.i,slotDrag.half);uxRerender();}   // v2.57: raahauksen alku hiljaa
  if(GHOST.style.display==='flex')updGhost();});
addEventListener('mouseup',e=>{const d=slotDrag;slotDrag=null;if(!d||!d.on)return;dragEat=true;setTimeout(()=>dragEat=false,0);slotDragDrop(d,e.clientX,e.clientY,e.shiftKey);});
/* v3.92 raahauksen pudotus: hiiri (mouseup) ja puhelimen sormi (mobile.js mobDragEnd) käyttävät samaa sääntöä */
function slotDragDrop(d,x,y,shift){
  const src=uxArr(d.g),a=src[d.i];if(!a){uxRerender();return;}
  const t=document.elementFromPoint(x,y),sl=t&&t.closest('.slot[data-g]'),pan=openPanel==='chest'?$('#chest'):$('#inv');
  const hb=t&&t.closest('#hotbar .slot');   /* pikapalkki = repun 8 ensimmäistä ruutua */
  const mv=d.half?moveHalf:moveSlot;
  /* v2.33: pieni liike napsautuksen aikana (>6 px) aloitti raahauksen, joka pudotti omaan ruutuun ja tyhjensi valinnan → valinta säilyy */
  if(sl&&sl.dataset.g===d.g&&+sl.dataset.i===d.i){selectFor(d.g,d.i,d.half);uxRerender();updGhost();return;}
  /* v2.29: oikealla raahattu ja Shift pohjassa vapautettaessa → slider (montako siirtyy kohderuutuun) */
  if((sl||hb)&&d.half&&shift){const da=sl?uxArr(sl.dataset.g):inv,di=sl?+sl.dataset.i:[...hb.parentNode.children].indexOf(hb);if(splitOpen(src,d.i,da,di,x,y))return;}
  if(sl){mv(src,d.i,uxArr(sl.dataset.g),+sl.dataset.i);}
  else if(hb){mv(src,d.i,inv,[...hb.parentNode.children].indexOf(hb));}
  else if(pan&&!pan.contains(t)){const k=d.half?Math.floor(a.n/2):a.n;if(a.eq&&k>=a.n){a.eq=false;}playerDrop(a.id,k,a.q,a);a.n-=k;if(a.n<=0)src[d.i]=null;sfx('pickup',.8,.5);msg(`Pudotit: ${ITEMS[a.id].n}${k>1?' ×'+k:''}`);}
  else{uxRerender();updGhost();return;}
  selSlot=-1;selHalf=false;chestSel=null;invDirty=true;updateGear();uxRerender();updGhost();}
addEventListener('click',e=>{if(dragEat){dragEat=false;e.stopPropagation();e.preventDefault();}},true);
addEventListener('contextmenu',e=>{if(dragEat){e.stopPropagation();e.preventDefault();}},true);   // v1.30: oikealla raahauksen jälkeinen contextmenu
// v1.31: Q pudottaa hiiren alla olevan esineen (repussa ja arkussa) ilman valintaa: Q yksi, Shift+Q koko pino.
// v1.40 (lista 4, kohdat 27 ja 29): napsautus paneelin reunojen ulkopuolelle – valittu esine pudotetaan (puolet jos puolikas valittu),
// muuten paneeli sulkeutuu.
addEventListener('mousedown',e=>{if(typeof state==='undefined'||!openPanel||state!=='ui'||performance.now()-panelOpenedAt<250||dragEat)return;const t=e.target;
  if(t.closest&&t.closest('.panel,#keyDlg,#hotbar,.dlg,#settings,#splitDlg,#binfo'))return;   // v2.30: sliderin napit eivät sulje reppua; v4.41 rakennusosan tietoikkuna (vieritys, lukitus, Miten toimii?) ei sulje valikkoa
  const cs=chestSel||(selSlot>=0&&inv[selSlot]?{g:'i',i:selSlot,half:selHalf}:null);
  if(cs){const arr=uxArr(cs.g),s=arr[cs.i];if(s){const n=cs.half?Math.max(1,Math.floor(s.n/2)):s.n;if(s.eq&&n>=s.n){s.eq=false;}playerDrop(s.id,n,s.q,s);s.n-=n;if(s.n<=0)arr[cs.i]=null;sfx('pickup',.8,.5);msg(`Pudotit: ${ITEMS[s.id].n}${n>1?' ×'+n:''}`);}
    selSlot=-1;selHalf=false;selEq=null;chestSel=null;invDirty=true;updateGear();uxRerender();updGhost();return;}
  closePanels(false);});
function dropAt(g,i,all){const arr=uxArr(g),s=arr[i];if(!s)return false;const n=all?s.n:1;if(s.eq&&(all||s.n<=1)){s.eq=false;updateGear();}
  playerDrop(s.id,n,s.q,s);s.n-=n;if(s.n<=0){arr[i]=null;if(g==='i'&&selSlot===i)selSlot=-1;if(chestSel&&chestSel.g===g&&chestSel.i===i)chestSel=null;}
  sfx('pickup',.8,.5);invDirty=true;uxRerender();updGhost();return true;}
// v1.57: pikapaikan pudotus pelissä (Q yksi, Shift+Q koko pino)
function dropHot(all){const s=inv[hotSel];if(!s){msg('Pikapaikka on tyhjä.');return;}const n=all?s.n:1;if(s.eq&&(all||s.n<=1)){s.eq=false;updateGear();}
  playerDrop(s.id,n,s.q,s);s.n-=n;if(s.n<=0)inv[hotSel]=null;sfx('pickup',.8,.5);invDirty=true;}
// Valitun esineen pudotus (Q yksi, Shift+Q kaikki).
function dropSel(all){const s=inv[selSlot];if(!s)return;const n=all?s.n:1;if(s.eq&&(all||s.n<=1)){s.eq=false;updateGear();}
  playerDrop(s.id,n,s.q,s);s.n-=n;if(s.n<=0){inv[selSlot]=null;selSlot=-1;selEq=null;}sfx('pickup',.8,.5);invDirty=true;renderInv();}

/* ---------------- MAP ---------------- */
const MAPW=HALF*2,MAPC=document.createElement('canvas');MAPC.width=MAPC.height=MAPW;
(function(){const g=MAPC.getContext('2d'),img=g.createImageData(MAPW,MAPW);
  for(let y=0;y<MAPW;y++)for(let x=0;x<MAPW;x++){const wx=x-HALF,wz=y-HALF,h=terrainH(wx,wz);let r,gg,b;
    if(h<0){const k=clamp(-h/14,0,1);r=lerp(70,28,k);gg=lerp(120,62,k);b=lerp(130,88,k);}
    else{const gx=Math.min(GN,Math.round((wx+HALF)/GS)),gz=Math.min(GN,Math.round((wz+HALF)/GS)),i=(gz*HN+gx)*3;r=terrainColors[i]*255;gg=terrainColors[i+1]*255;b=terrainColors[i+2]*255;const sh=clamp((terrainH(wx-1,wz-1)-h)*.12,-.25,.25);r*=1-sh;gg*=1-sh;b*=1-sh;}
    const o=(y*MAPW+x)*4;img.data[o]=r;img.data[o+1]=gg;img.data[o+2]=b;img.data[o+3]=255;}
  g.putImageData(img,0,0);})();
// Sumu (tuntematon alue): FOGC 2 m / pikseli. Paljastus tehdään pehmeillä säteittäisillä gradienteilla (sileä reuna), joten kartta ei ole kulmikas.
const FOGS=EXN*2,FOGK=FOGS/MAPW;
const FOGC=document.createElement('canvas');FOGC.width=FOGC.height=FOGS;const fogG=FOGC.getContext('2d');
// Tuntematon alue on pilviverhon peitossa (läpinäkymätön), joten maastoa ei erota.
const FOGIMG=(function(){const im=fogG.createImageData(FOGS,FOGS);for(let y=0;y<FOGS;y++)for(let x=0;x<FOGS;x++){const v=18+fbm(x*.045+3,y*.045-7,4)*40,o=(y*FOGS+x)*4;im.data[o]=v;im.data[o+1]=v*.97;im.data[o+2]=v*.93;im.data[o+3]=255;}return im;})();
function fogReveal(wx,wz,r){const x=(wx+HALF)*FOGK,y=(wz+HALF)*FOGK,rr=r*FOGK,gr=fogG.createRadialGradient(x,y,rr*.3,x,y,rr);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');
  fogG.globalCompositeOperation='destination-out';fogG.fillStyle=gr;fogG.beginPath();fogG.arc(x,y,rr,0,TAU);fogG.fill();fogG.globalCompositeOperation='source-over';}
function resetFog(){if(explored.every(v=>v)){fogG.clearRect(0,0,FOGS,FOGS);return;}fogG.putImageData(FOGIMG,0,0);for(let i=0;i<explored.length;i++)if(explored[i])fogReveal(((i%EXN)+.5)*4-HALF,(((i/EXN)|0)+.5)*4-HALF,7);}
// Tutkittu alue: 4 m ruudut, säde 3 ruutua (12 m, aiemmin 24 m)
/* v2.74: r = paljastuksen säde ruutuina (4 m); uuden maailman alussa aloituspaikalta 30 % isompi ympyrä (SPAWN_EXP: näkyvä säde 19 → 25 m) */
const SPAWN_EXP=4.4;
function exploreTick(r=3){if(P.inDun)return;const cx=Math.floor((P.pos.x+HALF)/4),cz=Math.floor((P.pos.z+HALF)/4),ri=Math.ceil(r);for(let z=cz-ri;z<=cz+ri;z++)for(let x=cx-ri;x<=cx+ri;x++){if(x<0||z<0||x>=EXN||z>=EXN)continue;if((x-cx)**2+(z-cz)**2>r*r)continue;const i=z*EXN+x;if(!explored[i]){explored[i]=1;fogReveal((x+.5)*4-HALF,(z+.5)*4-HALF,7);}}
  for(const k of ['ruinF','ruinM','ruinC','barrow','circle',...CAMPS.map(c=>c.k),...STASHES.map(c=>c.k)]){const L=LOC[k];if(!flags.disc[k]&&dist2(L.x,L.z,P.pos.x,P.pos.z)<30*30){flags.disc[k]=1;msg(`Löysit paikan: ${L.name}`,'loot');}}}
// Rakennukset kartalle ylhäältä: 1 pikseli / metri (BLDC), päivitetään kun rakennukset muuttuvat
const BLDC=document.createElement('canvas');BLDC.width=BLDC.height=MAPW;const bldG=BLDC.getContext('2d');
function drawBld(){bldDirty=false;bldG.clearRect(0,0,MAPW,MAPW);
  const col=p=>{const d=PIECES[p.t];return d.stone||p.t==='kiviseina'?'#a9a79f':/tervas/.test(p.t)?'#5a4030':d.roof?(d.stone?'#7a7870':'#d0ad4c'):'#a8723e';};
  const order=p=>PIECES[p.t].roof?3:PIECES[bt(p.t)]&&(bt(p.t)==='lattia'||bt(p.t)==='tervaslattia')?0:PIECES[p.t].snap==='wall'?1:2;
  for(const o of [0,1,2,3])for(const p of pieces){if(order(p)!==o)continue;const x=p.x+HALF,z=p.z+HALF;bldG.fillStyle=col(p);
    if(o===0||o===3)bldG.fillRect(Math.round(x-1.25),Math.round(z-1.25),3,3);
    else if(o===1){if(p.rot%4===0)bldG.fillRect(Math.round(x-1.25),Math.round(z-.5),3,1);else bldG.fillRect(Math.round(x-.5),Math.round(z-1.25),1,3);}
    else bldG.fillRect(Math.round(x-.5),Math.round(z-.5),2,2);}}
// Liikkuvat pilvet kartalla (vain kun kartta on auki). Kaksi saumatonta pilvikerrosta: jaksollinen arvokohina (fbm, 5 oktaavia)
// muotoillaan pyöreiksi kumpupilviksi (kynnys + pehmeä reuna), valaistaan luoteesta (vaalea yläreuna, harmaa pohja) ja
// alle piirretään pilven varjo. Kerrokset liukuvat eri nopeuksilla ja eri suuntiin, jolloin pilvet näyttävät muuttavan muotoaan.
function mkMapClouds(S,seed,cover,scale){const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),im=g.createImageData(S,S),r=mulberry32(seed);
  const oct=[];for(let o=0;o<5;o++){const n=(scale<<o),v=new Float32Array(n*n);for(let i=0;i<v.length;i++)v[i]=r();oct.push({n,v,a:Math.pow(.52,o)});}
  const val=(O,x,y)=>{const n=O.n,fx=x*n,fy=y*n,ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),
    i0=((ix%n)+n)%n,i1=(i0+1)%n,j0=((iy%n)+n)%n,j1=(j0+1)%n,v=O.v;return lerp(lerp(v[j0*n+i0],v[j0*n+i1],sx),lerp(v[j1*n+i0],v[j1*n+i1],sx),sy);};
  const fb=(x,y)=>{let s=0,w=0;for(const O of oct){s+=val(O,x,y)*O.a;w+=O.a;}return s/w;};
  const H=new Float32Array(S*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++)H[y*S+x]=fb(x/S,y/S);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const h=H[y*S+x],d=clamp((h-cover)/.14,0,1),dens=d*d*(3-2*d);
    const hs=H[((y+S-3)%S)*S+(x+S-3)%S],lit=clamp(.82+(h-hs)*5,.55,1.08),o=(y*S+x)*4;
    im.data[o]=235*lit;im.data[o+1]=238*lit;im.data[o+2]=246*Math.min(1,lit+.04);im.data[o+3]=dens*215;}
  g.putImageData(im,0,0);return c;}
const CLOUDC=mkMapClouds(256,911,.52,4),CLOUDC2=mkMapClouds(256,377,.56,3);
const CLOUDSH=(function(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.globalAlpha=.25;for(const [dx,dy] of [[0,0],[2,1],[-2,1],[1,-2],[-1,2]])for(const ox of [-256,0,256])for(const oy of [-256,0,256])g.drawImage(CLOUDC,dx+ox,dy+oy);g.globalAlpha=1;g.globalCompositeOperation='source-in';g.fillStyle='#000';g.fillRect(0,0,256,256);return c;})();
const FOGTMP=document.createElement('canvas');FOGTMP.width=FOGTMP.height=640;
const MAP_ZMIN=.8;   // v3.08 käyttäjä: avattu kartta zoomautuu hieman enemmän ulos
let mapZ=1,mapCX=0,mapCZ=0,mapRAF=0,mapDrag=null,mapMouse=null,mapWindA=.9;
function mapView(){const sw=MAPW/mapZ;if(sw>=MAPW){const o=(MAPW-sw)/2;return{sw,x0:o,y0:o};}   /* v3.08 ulos zoomattuna kartta keskellä */return{sw,x0:clamp(mapCX+HALF-sw/2,0,MAPW-sw),y0:clamp(mapCZ+HALF-sw/2,0,MAPW-sw)};}
/* v3.57 käyttäjä: puhelimella ison kartan tekstit 15 % isompina (MAPFK; minikartta ennallaan) */
let MAPFK=1;const mapFs=n=>+(n*MAPFK).toFixed(1);
function mapLoop(){if(openPanel!=='map'){mapRAF=0;return;}drawBigMap();mapRAF=requestAnimationFrame(mapLoop);}
// Onko kohta paljastettu kartalla (pelaaja on käynyt ~12 m säteellä). Löydetyn paikan merkki näkyy vain paljastetulla alueella,
// vaikka riimukivi tai tavoite olisi jo kertonut paikan (suunta näkyy silloin tehtävässä) – pilviverhon takana ei näy merkkejä.
function isExplored(x,z){const cx=Math.floor((x+HALF)/4),cz=Math.floor((z+HALF)/4);for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){const X=cx+dx,Z=cz+dz;if(X<0||Z<0||X>=EXN||Z>=EXN)continue;if(explored[Z*EXN+X])return true;}return false;}
function mapMarkers(g,sx,ox,oz){
  const pt=(x,z)=>[(x+ox)*sx,(z+oz)*sx];
  for(const k in flags.disc){const L=LOC[k];if(!L||!isExplored(L.x,L.z))continue;const [x,y]=pt(L.x,L.z);g.fillStyle='#8fd8cf';g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillRect(-4,-4,8,8);g.restore();if(sx>1&&L.name){g.save();g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=3;g.shadowOffsetX=1;g.shadowOffsetY=1;   /* v1.20 (kohta 11): pehmeä varjo, erottuu lumisilla vuorilla */
    g.fillStyle='#eee5d3';g.font=`600 ${mapFs(12)}px Alegreya Sans, sans-serif`;g.fillText(L.name,x+8,y+4);g.restore();}}
  fishMapLabels(g,pt,sx);   // v3.06 vesien nimet
  if(typeof netMapPlayers==='function')netMapPlayers(g,pt,sx);   /* v4.54 moninpeli: muut pelaajat kartalla ja minikartalla (netcoop.js) */
  for(const p of pieces)if(p.t==='tyopenkki'||p.t==='sanky'){const [x,y]=pt(p.x,p.z);g.fillStyle='#e8893b';g.fillRect(x-3,y-3,6,6);}
  // Pääkallo näkyy kunnes hautakasan tavarat on kerätty.
  for(const gr of graves){if((gr.dim||'world')!=='world'||(typeof ncGraveShown==='function'&&!ncGraveShown(gr)))continue;const [x,y]=pt(gr.x,gr.z),r=sx>1?8:6;g.save();g.translate(x,y);g.fillStyle='#f2ecdc';g.strokeStyle='#7a1a12';g.lineWidth=1.6;g.beginPath();g.arc(0,-r*.15,r*.8,0,TAU);g.fill();g.stroke();g.fillRect(-r*.45,r*.4,r*.9,r*.6);g.strokeRect(-r*.45,r*.4,r*.9,r*.6);g.fillStyle='#1a1410';g.beginPath();g.arc(-r*.33,-r*.2,r*.22,0,TAU);g.arc(r*.33,-r*.2,r*.22,0,TAU);g.fill();g.restore();}
}
// v0.84: tuulikompassi isolla kartalla (nuoli = puhallussuunta, kartan ylös = pohjoinen) + teksti "Tuuli: lounaasta 6 m/s".
const mapCO={x:0,y:0,t:0};
/* v2.99 käyttäjä: terävä nuoli (ennen pyöreäpäinen viiva): kapea varsi, terävä kärki, kaksi sulkaa, tumma ääriviiva, viisteet terävinä (miter) */
function windArrow(g,x,y,L,col){g.save();g.translate(x,y);g.rotate(Math.atan2(WIND.z,WIND.x));const w=Math.max(1.2,L*.045),hw=L*.17,hl=L*.3,tip=L*.5,tail=-L*.5;
  g.lineJoin='miter';g.lineCap='butt';g.beginPath();g.moveTo(tip,0);g.lineTo(tip-hl,-hw);g.lineTo(tip-hl*.78,-w);g.lineTo(tail+L*.08,-w);g.lineTo(tail,-L*.13);g.lineTo(tail+L*.16,-w*.4);
  g.lineTo(tail+L*.16,w*.4);g.lineTo(tail,L*.13);g.lineTo(tail+L*.08,w);g.lineTo(tip-hl*.78,w);g.lineTo(tip-hl,hw);g.closePath();
  g.fillStyle=col;g.fill();g.lineWidth=Math.max(1,L*.025);g.strokeStyle='rgba(12,10,8,.75)';g.stroke();
  g.beginPath();g.moveTo(tip-L*.02,0);g.lineTo(tip-hl*.85,-hw*.55);g.lineTo(tip-hl*.7,0);g.closePath();g.fillStyle='rgba(255,255,255,.35)';g.fill();g.restore();}
// v1.04 selkeämpi tuulinäyttö: isompi kompassi (r 46), paksu nuoli, "Tuuli lounaasta" + iso nopeus "6 m/s", voimakkuuspalkki (0–22 m/s)
function drawWindCompass(g,x,y,r){g.save();g.fillStyle='rgba(19,17,14,.42)';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.strokeStyle='rgba(232,164,74,.9)';g.lineWidth=2;g.stroke();
  g.strokeStyle='rgba(238,229,211,.25)';g.lineWidth=1;for(let i=0;i<16;i++){const a=i/16*TAU,l=i%4?5:9;g.beginPath();g.moveTo(x+Math.cos(a)*(r-2),y+Math.sin(a)*(r-2));g.lineTo(x+Math.cos(a)*(r-2-l),y+Math.sin(a)*(r-2-l));g.stroke();}
  g.fillStyle='#eee5d3';g.font=`800 ${mapFs(13)}px Alegreya Sans, sans-serif`;g.textAlign='center';g.textBaseline='middle';
  for(const [t,dx,dy] of [['P',0,-1],['I',1,0],['E',0,1],['L',-1,0]])g.fillText(t,x+dx*(r-17),y+dy*(r-17));
  windArrow(g,x,y,r*1.35,'#8fd8cf');g.textBaseline='alphabetic';
  const W=150,top=y+r+8;g.fillStyle='rgba(19,17,14,.5)';g.fillRect(x-W/2,top,W,50);g.strokeStyle='rgba(232,164,74,.6)';g.strokeRect(x-W/2+.5,top+.5,W-1,49);
  g.fillStyle='#d8cdb6';g.font=`700 ${mapFs(12)}px Alegreya Sans, sans-serif`;g.fillText(`Tuuli ${windFromText()}`,x,top+15);
  g.fillStyle='#8fd8cf';g.font=`800 ${mapFs(18)}px Alegreya Sans, sans-serif`;g.fillText(`${WIND.spd.toFixed(1).replace('.',',')} m/s`,x,top+35);
  const k=Math.min(1,WIND.spd/22);g.fillStyle='rgba(238,229,211,.15)';g.fillRect(x-W/2+10,top+41,W-20,4);g.fillStyle=k>.65?'#e0614f':k>.35?'#e8a44a':'#8fd8cf';g.fillRect(x-W/2+10,top+41,(W-20)*k,4);g.restore();}
// v1.04 tuuliviirut isolla kartalla: lyhyitä vaaleita viiruja, jotka liukuvat tuulen suuntaan (nopeus ja pituus tuulen voimakkuuden mukaan)
function drawWindStreaks(g,W){const t=performance.now()/1000,sp=12+WIND.spd*6,len=10+WIND.spd*2.2;g.save();g.lineCap='round';
  for(let i=0;i<34;i++){const h1=grassHash(i,7),h2=grassHash(3,i),ph=(t*sp/W+h1)%1,px=(h2*W+WIND.x*ph*W*1.3+W*2)%W,py=(grassHash(i,i+1)*W+WIND.z*ph*W*1.3+W*2)%W,al=Math.sin(ph*Math.PI)*.35;
    g.strokeStyle=`rgba(230,240,245,${al.toFixed(3)})`;g.lineWidth=1.6;g.beginPath();g.moveTo(px,py);g.lineTo(px-WIND.x*len,py-WIND.z*len);g.stroke();}g.restore();}
function drawPlayerArrow(g,x,y,s){g.save();g.translate(x,y);g.rotate(-camYaw);g.fillStyle=typeof NET!=='undefined'&&NET.mode!=='off'&&typeof lkCol==='function'?lkCol(NET.id):'#fff';g.strokeStyle='#000';g.lineWidth=1.5;g.beginPath();g.moveTo(0,-s);g.lineTo(s*.7,s*.8);g.lineTo(0,s*.4);g.lineTo(-s*.7,s*.8);g.closePath();g.fill();g.stroke();g.restore();}
function drawBigMap(){MAPFK=typeof MOB!=='undefined'&&MOB.on?1.15:1;const c=$('#bigmap'),g=c.getContext('2d'),W=c.width,v=mapView(),S=W/v.sw;
  /* v3.33 käyttäjä: ulos zoomattuna kartan ympärille jäi edellisten ruutujen tuuliviiruja ja pilviä (reunusta ei tyhjennetty) → reunus tyhjennetään
     joka ruutu, pilvet ja viirut rajataan kartan alueelle (mapClip) ja kartan ympärille piirretään kehys */
  const out=v.sw>MAPW,mx0=-v.x0*S,mx1=(MAPW-v.x0)*S,mapClip=()=>{if(out){g.beginPath();g.rect(mx0,mx0,mx1-mx0,mx1-mx0);g.clip();}};
  if(out){g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle='#12171c';g.fillRect(0,0,W,W);g.restore();}
  g.imageSmoothingEnabled=true;g.drawImage(MAPC,v.x0,v.y0,v.sw,v.sw,0,0,W,W);
  if(bldDirty)drawBld();g.imageSmoothingEnabled=false;g.drawImage(BLDC,v.x0,v.y0,v.sw,v.sw,0,0,W,W);g.imageSmoothingEnabled=true;
  const t=FOGTMP.getContext('2d');t.globalCompositeOperation='source-over';t.clearRect(0,0,W,W);t.drawImage(FOGC,v.x0*FOGK,v.y0*FOGK,v.sw*FOGK,v.sw*FOGK,0,0,W,W);
  t.globalCompositeOperation='source-atop';{const now=performance.now()/1000,dd=Math.min(.1,now-(mapCO.t||now));mapCO.t=now;const ws=.6+WIND.spd*.12;mapCO.x+=WIND.x*ws*dd;mapCO.y+=WIND.z*ws*dd;
    // v0.84: kartan pilvet liikkuvat tuulen suuntaan (kertynyt siirtymä, joten suunnan kääntyminen ei hyppää)
    const lay=(img,sp,dx,dy,sc,al)=>{t.save();t.globalAlpha=al;t.scale(sc,sc);t.translate((mapCO.x*sp*dx+mapCO.y*sp*(1-dx)*.3)%256,(mapCO.y*sp*dx-mapCO.x*sp*(1-dx)*.3)%256);t.fillStyle=t.createPattern(img,'repeat');t.fillRect(-256,-256,W/sc+512,W/sc+512);t.restore();};
    lay(CLOUDSH,6,1,.45,2.2,.22);lay(CLOUDC2,4,.8,.6,2.6,.55);lay(CLOUDC,7,1,.4,2,.85);}
  t.globalCompositeOperation='source-over';g.drawImage(FOGTMP,0,0);
  /* v1.20 (lista 2, kohta 10): ohuet pilvet liikkuvat tuulen mukana myös avatun alueen päällä (n. 20 % peitto) */
  {g.save();mapClip();g.globalAlpha=.2;g.scale(2.4,2.4);g.translate((mapCO.x*5+mapCO.y*.5)%256,(mapCO.y*5-mapCO.x*.5)%256);g.fillStyle=g.createPattern(CLOUDC,'repeat');g.fillRect(-256,-256,W/2.4+512,W/2.4+512);g.restore();}
  g.save();mapClip();drawWindStreaks(g,W);g.restore();
  if(out){g.save();g.strokeStyle='rgba(232,164,74,.55)';g.lineWidth=2;g.strokeRect(mx0-1,mx0-1,mx1-mx0+2,mx1-mx0+2);g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=1;g.strokeRect(mx0-3.5,mx0-3.5,mx1-mx0+7,mx1-mx0+7);g.restore();}   // v3.33 kehys
  /* v1.07 tuulikompassi kartan päällä oikeassa yläkulmassa, mutta ei peitä mitään: läpikuultava tausta, häipyy (alfa ~0,12) kun hiiri
     on sen kohdalla, ja kartan merkit + pelaajan nuoli piirretään sen PÄÄLLE (ennen v1.06 kompassi peitti ne) */
  {const hov=mapMouse&&mapMouse.x>W-175&&mapMouse.y<180;mapWindA+=((hov?.12:.9)-mapWindA)*.25;g.save();g.globalAlpha=mapWindA;drawWindCompass(g,W-90,62,46);g.restore();}
  mapMarkers(g,S,HALF-v.x0,HALF-v.y0);if(!P.inDun)drawPlayerArrow(g,(P.pos.x+HALF-v.x0)*S,(P.pos.z+HALF-v.y0)*S,9);
  g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=3;g.shadowOffsetX=1;g.shadowOffsetY=1;g.fillStyle='rgba(238,229,211,.8)';g.font=`700 ${mapFs(12)}px Alegreya Sans, sans-serif`;g.textAlign='left';{const mb=MAPFK>1;g.fillText(mapZ>1?`Zoom ×${mapZ.toFixed(1)} · vedä siirtääksesi · ${mb?'kaksoisnapautus':'kaksoisnapsautus'} keskittää`:mb?'Nipistys = zoom':'Rulla = zoom',10,630);}}
// Kartan zoom (rulla) ja siirto (vetäminen)
(function(){const c=$('#bigmap');
  c.addEventListener('wheel',e=>{e.preventDefault();const r=c.getBoundingClientRect(),W=c.width,v=mapView(),fx=(e.clientX-r.left)/r.width,fy=(e.clientY-r.top)/r.height,wx=v.x0+fx*v.sw-HALF,wz=v.y0+fy*v.sw-HALF;
    mapZ=clamp(mapZ*(e.deltaY<0?1.25:.8),MAP_ZMIN,6);const v2=MAPW/mapZ;mapCX=wx-(fx-.5)*v2;mapCZ=wz-(fy-.5)*v2;},{passive:false});
  c.addEventListener('mousedown',e=>{mapDrag={x:e.clientX,y:e.clientY};});
  /* v1.07 hiiren paikka kartan kankaan koordinaateissa (tuulikompassin häivytys) */
  c.addEventListener('mousemove',e=>{const r=c.getBoundingClientRect();mapMouse={x:(e.clientX-r.left)*c.width/r.width,y:(e.clientY-r.top)*c.height/r.height};});c.addEventListener('mouseleave',()=>{mapMouse=null;});
  addEventListener('mouseup',()=>{mapDrag=null;});
  addEventListener('mousemove',e=>{if(!mapDrag||openPanel!=='map')return;const r=c.getBoundingClientRect(),v=mapView(),k=v.sw/r.width;mapCX-=(e.clientX-mapDrag.x)*k;mapCZ-=(e.clientY-mapDrag.y)*k;mapDrag={x:e.clientX,y:e.clientY};});
  c.addEventListener('dblclick',()=>{mapCX=P.pos.x;mapCZ=P.pos.z;});})();
// Minikartan zoomitasot (näppäin BIND.minizoom): 60 m (oletus), 35 m, 110 m säde
const MINI_R=[60,35,110];let miniZ=0;
function cycleMiniZoom(){miniZ=(miniZ+1)%MINI_R.length;msg(`Minikartta: ${MINI_R[miniZ]} m säde (${keyLabel(BIND.minizoom)} vaihtaa)`);}
// Minikartan napsautus vaihtaa myös zoomia (toimii kun hiiri on vapaana, esim. Esc)
$('#mini').addEventListener('click',e=>{e.stopPropagation();cycleMiniZoom();});
function drawMinimap(){MAPFK=1;const c=$('#mini'),g=c.getContext('2d'),W=c.width,R=MINI_R[miniZ],S=W/(R*2);g.save();g.clearRect(0,0,W,W);g.beginPath();g.arc(W/2,W/2,W/2,0,TAU);g.clip();g.fillStyle='#1d1a16';g.fillRect(0,0,W,W);
  if(!P.inDun){const sx=P.pos.x+HALF-R,sz=P.pos.z+HALF-R;g.drawImage(MAPC,sx,sz,R*2,R*2,0,0,W,W);if(bldDirty)drawBld();g.imageSmoothingEnabled=false;g.drawImage(BLDC,sx,sz,R*2,R*2,0,0,W,W);g.imageSmoothingEnabled=true;g.drawImage(FOGC,sx*FOGK,sz*FOGK,R*2*FOGK,R*2*FOGK,0,0,W,W);mapMarkers(g,S,-(P.pos.x-R),-(P.pos.z-R));
    for(const m of mobs){if(m.dead||m.dun)continue;const x=(m.pos.x-P.pos.x+R)*S,y=(m.pos.z-P.pos.z+R)*S;if(m.state==='chase'||m===boss){g.fillStyle=m===boss?'#8fd8cf':'#c8463b';g.beginPath();g.arc(x,y,m===boss?5:2.5,0,TAU);g.fill();}}}
  else{g.fillStyle='#a99d89';g.font='700 12px Alegreya Sans, sans-serif';g.textAlign='center';g.fillText('Hautakumpu',W/2,W/2+30);}
  drawPlayerArrow(g,W/2,W/2,7);g.restore();
  g.fillStyle='#eee5d3';g.font='800 11px Alegreya Sans, sans-serif';g.textAlign='center';g.fillText('P',W/2,12);
  // v0.84: tuulinuoli minikartan reunalla – sijaitsee sillä puolella, josta tuuli tulee, ja osoittaa puhallussuuntaan; vieressä m/s
  if(!P.inDun){const ra=W/2-13,ax=W/2-WIND.x*ra,ay=W/2-WIND.z*ra;g.fillStyle='rgba(19,17,14,.7)';g.beginPath();g.arc(ax,ay,10,0,TAU);g.fill();windArrow(g,ax,ay,15,'#8fd8cf');
    g.font='700 9px Alegreya Sans, sans-serif';g.fillStyle='#d8cdb6';g.fillText(`${Math.round(WIND.spd)} m/s`,ax,ay+(ay>W/2?-12:19));}
  g.font='700 10px Alegreya Sans, sans-serif';g.fillStyle='rgba(19,17,14,.65)';g.fillRect(W/2-22,W-17,44,13);g.fillStyle='#d8cdb6';g.fillText(`${R} m · ${keyLabel(BIND.minizoom)}`,W/2,W-7);}

/* v1.18 (lista 2, kohta 8): tehtävän (oikealla) ja tavoitteen (vasemmalla) näkyvyys kiertää T:llä: molemmat → vain tehtävä →
   vain tavoite → ei kumpaakaan. Piilotettuna tavoitteen paikalla pieni teksti "… piilotettu / Näytä painamalla (T)". Muistetaan (SET). */
function applyHudMode(){const md=SET.hudMode|0,g=$('#goal'),q=$('#quest');if(!g||!q)return;g.style.display=md===1||md===3?'none':'';q.style.display=md===2||md===3?'none':'';
  let h=$('#hudHint');if(!h){h=document.createElement('div');h.id='hudHint';$('#hud').appendChild(h);}
  const what=md===3?'Tehtävä ja tavoite piilotettu':md===1?'Tavoite piilotettu':md===2?'Tehtävä piilotettu':'';
  h.style.display=what?'':'none';h.classList.toggle('below',md===2);if(what)h.innerHTML=`<b>${what}</b><span>Näytä painamalla (${keyLabel(BIND.hud)})</span>`;
  if(md===2)h.style.top=(g.offsetTop+g.offsetHeight+6)+'px';else h.style.top='';}
applyHudMode();

/* v1.49 (lista 5, kohta 3): tiputusristikko – vain kyykyssä täysin vedettynä. Vaakaviivat 40, 80 ja 120 m (v1.57, ennen 20–70 m) etäisyyksille: nuolen pudotus
   d:n matkalla ≈ ½·g·(d/v)², kulma atan(pudotus/d) → pikseleinä kameran näkökentän mukaan. Lyhyemmät viivat kauemmas, numerot oikealla. */
/* v2.03 KYYKKYTÄHTÄIN (täysi veto kyykyssä): lentorata projisoidaan ruudulle (bowTraj – katsekulma, painovoima, tuuli). Ohut viiva tähtäyspisteestä alas
   lentoradan merkkien kautta, merkit (leveys kapenee etäisyyden mukaan), pienet metrit sivussa (m vain viimeisessä) ja maahan osuma ▼. Z vaihtaa tyyliä:
   Viivasto / Pisteet / Kevyt / Pois (localStorage hmo_aimst). Vilkkuminen: ks. aimBlinkOp (v2.04). */
const AIM_ST=['Viivasto','Pisteet','Kevyt','Pois'];   /* v2.05: viimeinen = apuviivasto pois */let aimSt=0;try{aimSt=(+localStorage.getItem('hmo_aimst')||0)%AIM_ST.length;}catch(e){}
function aimStyleNext(){aimSt=(aimSt+1)%AIM_ST.length;try{localStorage.setItem('hmo_aimst',aimSt);}catch(e){}dropT=0;sfx('pickup',1.6,.3);}
let dropT=0;
/* v2.04 VILKKUMINEN (oletus pois, X kytkee jousta jännittäessä; localStorage hmo_aimblink): täydellä vedolla piste ja apuviivat himmenevät
   SAMAAN AIKAAN 3 s välein (3 s näkyvä, 3 s himmeä 0,55, pehmeä 0,4 s siirtymä) – yksi yhteinen ajastin, ei erillisiä CSS-animaatioita. */
let aimBlink=false;try{aimBlink=localStorage.getItem('hmo_aimblink')==='1';}catch(e){}
function aimBlinkToggle(){aimBlink=!aimBlink;try{localStorage.setItem('hmo_aimblink',aimBlink?'1':'0');}catch(e){}aimHintK='';sfx('pickup',1.6,.3);msg(`Tähtäimen vilkkuminen ${aimBlink?'päällä':'pois'}.`);}
function aimBlinkOp(){if(!aimBlink)return 1;const t=(performance.now()/1000)%6;return t<3?.55+.45*sstep(0,.4,t):1-.45*sstep(3,3.4,t);}
function updDropRet(dt){const el=$('#dropRet');if(!el)return;const on=P.drawing&&bowCrouch()&&(P.bowDraw||0)>=1&&state==='play'&&!P.dead&&!$('#hud').hidden;
  aimHint(on);if(!on){if(!el.hidden){el.hidden=true;el.innerHTML='';}return;}
  if(el.hidden){el.hidden=false;dropT=0;}el.style.opacity=aimBlinkOp();dropT-=dt||.016;if(dropT>0)return;dropT=1/30;
  const W=innerWidth,H=innerHeight,cx=W/2,cy=H/2,T=bowTraj(),pr=v=>{const q=_prV.copy(v).project(camera);return q.z>1?null:{x:(q.x+1)/2*W,y:(1-q.y)/2*H};};
  // v2.04: merkit suoraan tähtäyspisteen alla (x = keskikohta), korkeus todellisesta lentoradasta; viivasto symmetrinen
  const pts=[];let ly=-1e9;for(const m of T.marks){const s=pr(m.p);if(!s||s.y<cy+3||s.y>H)continue;if(s.y-ly<11)continue;ly=s.y;pts.push({d:m.d,x:cx,y:s.y});}
  const ld0=T.land&&pr(T.land.p),ld=ld0&&{x:cx,y:ld0.y},st=AIM_ST[aimSt];if(st==='Pois'){if(el.innerHTML)el.innerHTML='';return;}let h='',f=n=>n.toFixed(1);
  if(st==='Viivasto'&&(pts.length||ld)){const y2=Math.max(pts.length?pts[pts.length-1].y:cy,ld&&ld.y<H?ld.y-6:0);const pl=`${cx},${cy+4} ${cx},${f(y2)}`;h+=`<polyline class="sh" points="${pl}"/><polyline points="${pl}"/>`;}
  pts.forEach((p,i)=>{const w=Math.max(8,30-p.d*.17),last=i===pts.length-1,lab=`<text x="${f(p.x+w/2+5)}" y="${f(p.y+3.5)}">${p.d}${last?' m':''}</text>`;
    if(st==='Pisteet')h+=`<circle class="sh" cx="${f(p.x)}" cy="${f(p.y)}" r="2.4"/><circle cx="${f(p.x)}" cy="${f(p.y)}" r="1.6"/>`+lab;
    else{h+=`<line class="sh" x1="${f(p.x-w/2)}" y1="${f(p.y)}" x2="${f(p.x+w/2)}" y2="${f(p.y)}"/><line x1="${f(p.x-w/2)}" y1="${f(p.y)}" x2="${f(p.x+w/2)}" y2="${f(p.y)}"/>`;if(st!=='Kevyt'||last||i%2===1)h+=lab;}});
  if(ld&&ld.y>cy&&ld.y<H)h+=`<text class="land" x="${f(ld.x)}" y="${f(ld.y+4)}" text-anchor="middle">▼</text><text class="land s" x="${f(ld.x+9)}" y="${f(ld.y+4)}">${T.land.d} m</text>`;
  /* v3.93 #dropRet on #hudin ulkopuolella (ei CSS-zoomia, ei turva-aluesiirtymää): koordinaatit suoraan näytön pikseleinä kaikilla selaimilla (iPhonen Safari zoomaa eri tavalla, KORJAUKSET 151) */
  el.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${h}</svg>`;}
/* v3.91 #hud:n CSS-zoom (--hudK) sellaisenaan: sama arvo kuin tyylissä (hudScaleApply pyöristää) */
function hudZoomK(){return parseFloat(document.documentElement.style.getPropertyValue('--hudK'))||1;}
// täyden vedon ohjeet: C (kyykky / nouse); Z (vaihda tähtäin) vain kyykyssä
let aimHintK='';
function aimHint(crouchOn){const el=$('#aimHint');if(!el)return;const full=P.drawing&&(P.bowDraw||0)>=1&&state==='play'&&!P.dead&&hintL2();   /* v2.06: näppäinopasteet pois → ei ohjeita */
  const k=full?(bowCrouch()?'c'+aimSt:'s')+aimBlink:'';if(k===aimHintK)return;aimHintK=k;el.hidden=!full;if(!full)return;
  if(typeof MOB!=='undefined'&&MOB.on){const ic=n=>`<kbd class="mkI" data-mk="1">${mobSvg(n)}</kbd>`;   /* v3.92 puhelimella omat napit (Tähtäin/Vilkku yläreunassa, Kyykky) */
    el.innerHTML=bowCrouch()?`<span>${ic('crouch')}Nouse ylös</span><span>${ic('aim')}Tähtäin: ${AIM_ST[aimSt]} (${aimSt+1}/${AIM_ST.length})</span><span>${ic('blink')}Vilkkuminen: ${aimBlink?'päällä':'pois'}</span>`
      :`<span>${ic('crouch')}Kyykkyyn: tarkka laukaus ja lentorata</span>`;return;}
  el.innerHTML=bowCrouch()?`<span><kbd>${keyLabel(BIND.crouch)}</kbd>Nouse ylös</span><span><kbd>${keyLabel(BIND.down)}</kbd>Tähtäin: ${AIM_ST[aimSt]} (${aimSt+1}/${AIM_ST.length})</span><span><kbd>${keyLabel(BIND.remove)}</kbd>Vilkkuminen: ${aimBlink?'päällä':'pois'}</span>`
    :`<span><kbd>${keyLabel(BIND.crouch)}</kbd>Kyykkyyn: tarkka laukaus ja lentorata</span><span><kbd>${keyLabel(BIND.remove)}</kbd>Vilkkuminen: ${aimBlink?'päällä':'pois'}</span>`;}
/* v2.29 SIIRTOSLIDER (käyttäjä): oikealla raahattu tai valittu pino + Shift pohjassa oikean napin vapautuessa kohderuudun päällä → uusi ruutu,
   jossa slider 0 … pinon koko (alku puolet). Toimii pelin omalla osoittimella (VC: keinotekoiset tapahtumat → oma rata, ei <input type=range>).
   Rata: painallus ja veto asettaa määrän, rulla ja −/+ ±1, ←/→ ±1. Siirrä-nappi tai Enter siirtää valitun määrän kohteeseen; numerot 1–9 siirtävät
   heti niin monta (enintään koko pino). Hiiren paikka ei haittaa; napsautus ruudun ohi (tai Esc) peruu → pino puolittuu kohteeseen kuten ilman
   Shiftiä. Kohteessa toinen esine → ei slideria (tavallinen toiminta). Paneelin sulkeminen sulkee sliderin. */
const SPL={el:null,on:false,drag:false,eat:0};
function splitEl(){if(SPL.el)return SPL.el;const d=document.createElement('div');d.id='splitDlg';d.hidden=true;
  d.innerHTML='<div class="spT"></div><div class="spRow"><button class="btn spB" data-d="-1">−</button><div class="spTrack"><div class="spFill"></div><div class="spKnob"></div></div><button class="btn spB" data-d="1">+</button></div>'+
    '<div class="spV"></div><button class="btn spOk">Siirrä</button><div class="spH">1–9 siirtää heti · Enter siirtää · napsautus ohi: puolittaa</div>';
  document.body.appendChild(d);const tr=d.querySelector('.spTrack');
  tr.addEventListener('mousedown',e=>{if(e.button!==0)return;e.stopPropagation();SPL.drag=true;splitAt(e.clientX);});
  d.querySelectorAll('.spB').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();splitSet(SPL.v+ +b.dataset.d);}));
  d.querySelector('.spOk').addEventListener('click',e=>{e.stopPropagation();splitDo(SPL.v);});
  d.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();splitSet(SPL.v-Math.sign(e.deltaY));},{passive:false});
  d.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();});d.addEventListener('mousedown',e=>e.stopPropagation());   // v2.30: painallus ruudussa ei valu paneelin sulkijaan
  return SPL.el=d;}
function splitOpen(sa,si,da,di,x,y){const a=sa[si],b=da[di];if(!a||a.n<2||(sa===da&&si===di))return false;
  if(b&&!(b.id===a.id&&ITEMS[a.id].s>1&&(b.q||1)===(a.q||1)))return false;
  const d=splitEl();Object.assign(SPL,{on:true,drag:false,sa,si,da,di,n:a.n,v:Math.floor(a.n/2)});d.querySelector('.spT').textContent='Siirrä: '+ITEMS[a.id].n;d.hidden=false;
  const w=d.offsetWidth||260,h=d.offsetHeight||120;d.style.left=clamp(x-w/2,8,innerWidth-w-8)+'px';d.style.top=(y-h-14>=8?y-h-14:clamp(y+44,8,innerHeight-h-8))+'px';   /* yläpuolelle, ellei tilaa → kohderuudun alle (ei peitä kohdetta) */
  selSlot=-1;selHalf=false;selEq=null;chestSel=null;splitSet(SPL.v);uxRerender();updGhost();return true;}
function splitSet(v){if(!SPL.on)return;SPL.v=clamp(Math.round(v),0,SPL.n);const d=SPL.el,k=SPL.n?SPL.v/SPL.n:0;d.querySelector('.spFill').style.width=k*100+'%';d.querySelector('.spKnob').style.left=k*100+'%';
  d.querySelector('.spV').textContent=`${SPL.v} / ${SPL.n}`;d.querySelector('.spOk').textContent=SPL.v>0?`Siirrä ${SPL.v}`:'Siirrä 0 (ei mitään)';}
function splitAt(x){const r=SPL.el.querySelector('.spTrack').getBoundingClientRect();splitSet((x-r.left)/Math.max(1,r.width)*SPL.n);}
function splitClose(){if(!SPL.on)return;SPL.on=false;SPL.drag=false;if(SPL.el)SPL.el.hidden=true;}
function splitEnd(){invDirty=true;updateGear();uxRerender();updGhost();}
function splitDo(k){if(!SPL.on)return;const {sa,si,da,di}=SPL;splitClose();if(k>0)moveCount(sa,si,da,di,k,'puolitus');splitEnd();}
function splitCancel(){if(!SPL.on)return;const {sa,si,da,di}=SPL;splitClose();moveHalf(sa,si,da,di);splitEnd();}
addEventListener('mousemove',e=>{if(SPL.on&&SPL.drag)splitAt(e.clientX);});
addEventListener('mouseup',()=>{SPL.drag=false;});
// napsautus sliderin ruudun ohi → peru (puolitus); painalluksen loput (mouseup, click, contextmenu) eivät tee muuta
addEventListener('mousedown',e=>{if(!SPL.on||(typeof VC!=='undefined'&&VC.on&&e.isTrusted))return;if(SPL.el.contains(e.target))return;
  e.stopImmediatePropagation();e.preventDefault();SPL.eat=performance.now()+600;splitCancel();},true);
for(const ty of ['mouseup','click','contextmenu'])addEventListener(ty,e=>{if(performance.now()<SPL.eat&&!(typeof VC!=='undefined'&&VC.on&&e.isTrusted)){if(ty!=='mouseup'){e.stopImmediatePropagation();e.preventDefault();}if(ty==='click'||ty==='contextmenu')SPL.eat=0;}},true);
addEventListener('keydown',e=>{if(!SPL.on)return;const m=/^(?:Digit|Numpad)([1-9])$/.exec(e.code);let ok=true;
  if(m)splitDo(Math.min(+m[1],SPL.n));else if(e.code==='Enter'||e.code==='NumpadEnter')splitDo(SPL.v);else if(e.code==='Escape')splitCancel();
  else if(e.code==='ArrowLeft'||e.code==='ArrowDown')splitSet(SPL.v-1);else if(e.code==='ArrowRight'||e.code==='ArrowUp')splitSet(SPL.v+1);else ok=false;
  if(ok){e.preventDefault();e.stopImmediatePropagation();}},true);
// v3.24 käyttäjä: tähtäyspiste häipyy kuolinkameran alkaessa (0,9 s) ja palaa heti, kun pelaaja herää (main.js frame)
function crossDeathSync(){const cr=document.getElementById('cross');if(!cr)return;const dd=!!P.dead;if(cr._dd===dd)return;cr._dd=dd;cr.style.transition=dd?'opacity .9s ease':'none';cr.style.opacity=dd?'0':'';}
