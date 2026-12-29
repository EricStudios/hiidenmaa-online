'use strict';
/* Hiidenmaa Online – netpvp.js (v4.50 = m0.07, käyttäjä 17.12.): pelaajat voivat lyödä toisiaan ja kaikki toiseen pelaajaan liittyvä näkyy muille.
   PVP: lyönti tai nuoli toiseen pelaajaan toimii kuten olentoon (sama vahinko, tönäisyn matka, veri, osumaääni, numero, sytytys soihdulla/tulinuolella).
     Lyöjän kone tunnistaa osuman muiden hahmoihin (NP, sama kaari, ulottuma ja näköyhteys kuin olennoilla) → vieras {t:'pv'} isännälle → isäntä
     tarkistaa (etäisyys, nuolen lähtö, tahti, enimmäisvahinko) ja välittää kohteelle {t:'pvh'} → kohteen oma hurtPlayer (torjunta, panssari, kuolema).
     Tönäisy: olennon nopeus vaimenee 6/s, pelaajan P.kb 4,5/s → kerroin PV_KB_K = 4,5/7,5 (sama matka).
   SUOJA: PV_PROT_T 2 s pelaajia vastaan peliin tullessa ja herätessä (olennot voivat satuttaa kuten ennenkin), lippu 8192 → muut eivät näe osumaa.
   TEHOSTEET MUILLE: jatkuvat tilat sijaintiviestin lipuissa (net.js netMyState: 4096 palaa, 8192 suoja, 16384 jousi viritetty, 32768 istuu, 65536 kaivertaa,
     paikka 9 = kohon/vieheen paikka) → hahmolla liekit, soihdun valo, asennot ja onkisiima; kertatapahtumat {t:'pfx'} (osuma: veri, numero, ääni; syöminen;
     kaatuminen pelaajan iskuun) jonossa ja kerran ruudussa, isäntä välittää vain PV_FX_R säteellä oleville. Kuollut hahmo: verilammikko kuten omalla. */
const PV_PROT_T=2,PV_KB_K=.6,PV_DMG_MAX=150,PV_RATE=8,PV_FX_R=90,PV_R=.38;
const NETPV={mode:'off',protU:0,on:false,wasDead:false,q:[],qT:-1};

/* ---------------- oma tila ---------------- */
function pvOn(){return typeof NET!=='undefined'&&NET.mode!=='off'&&started;}
function pvNow(){return performance.now()/1000;}   // v4.51 suoja oikean kellon mukaan (taustavälilehdellä playTime ei kulu)
function pvProt(){return pvNow()<NETPV.protU;}
/* lisäliput ja kohon paikka sijaintiviestiin (net.js netMyState) */
function pvFlags(){return (P.burnT>0?4096:0)|(pvProt()?8192:0)|(P.drawing&&P.bowDraw>.1?16384:0)|(P.sit?32768:0)|(P.carve?65536:0);}
/* v4.65 käyttäjä: kalastus näkyy muille oikein – [x,y,z,vaihe,kireys,laji,kg] (poses.js NF_*). Väsytyksessä kala (ennen siima katosi, koska koho on silloin piilossa),
   kellunnassa paikka ilman aaltoja (ei viestiä joka ruudussa), saalis kädessä: siima piirtyy roikkuvan kalan mukana (netDangle). */
function pvFishEnd(){if(typeof FS==='undefined'||FS.st==='idle'||FS.st==='hang'||FS.st==='unhook'||P.dead)return 0;const r=v=>+v.toFixed(2),st=FS.st;
  if(st==='charge')return [r(P.pos.x),r(P.pos.y),r(P.pos.z),NF_CH,+clamp(fpChargeK(),0,1).toFixed(1)];if(!FS.bob||!FS.bob.parent||!FS.E)return 0;
  if(st==='pull'||st==='hooked'){const p=FS.fm?FS.fm.position:FS.E;return [r(p.x),r(p.y),r(p.z),NF_PULL,+clamp(FS.T||0,0,1.2).toFixed(1),FISH_B[FS.sp]?FS.sp:'',+(+FS.kg||0).toFixed(1)];}
  if(st==='wait'||st==='bite')return [r(FS.E.x),+(water.position.y-(st==='bite'&&FS.dip>0?Math.min(.3,Math.round(FS.dip*4)*.05):0)).toFixed(2),r(FS.E.z),NF_FLOAT,0];
  const p=FS.bob.position,rl=(st==='spin'||st==='retr')&&FS.spin&&typeof virvReeling==='function'&&virvReeling();return [r(p.x),r(p.y),r(p.z),st==='fly'?NF_FLY:st==='land'?NF_LAND:rl?NF_REEL:NF_SPIN,0];}
function netPvpTick(){if(NETPV.mode!==NET.mode){NETPV.mode=NET.mode;NETPV.on=false;}if(!pvOn()){NETPV.on=false;NETPV.q.length=0;return;}
  if(!NETPV.on){NETPV.on=true;NETPV.protU=pvNow()+PV_PROT_T;}   /* peliin tullessa */
  if(P.dead)NETPV.wasDead=true;else if(NETPV.wasDead){NETPV.wasDead=false;NETPV.protU=pvNow()+PV_PROT_T;}   /* herätessä */
  if(!NETPV.q.length)return;const l=NETPV.q.splice(0);
  if(NET.mode==='guest')nwUp({t:'pfx',l});else pvRelay(NET.id,P.pos,l);}
function netFxEv(e){if(pvOn()&&NETPV.q.length<12)NETPV.q.push(e);}
/* oma osuma (hurtPlayer): veri ja numero muille; osumaäänen laji tarkentuu samassa ruudussa (audio.js tgHit → netFxCat) */
function netFxHurt(d,hx,hz){if(!pvOn())return;NETPV.qT=playTime;netFxEv({k:'h',d:Math.round(d),hx:nwR(hx),hz:nwR(hz),by:NETPV.by||''});}
/* v4.58 käyttäjä ("miten kuoleminen toimii ja näkyy toisilla"): muutkin kuin PvP-kaatumiset kaikkien chattiin syyn kanssa ({k:'kd'}, PvP:llä oma 'k') */
const PV_DEATH_TXT={mob:n=>`kaatui – ${n} oli vahvempi`,boss:n=>`kaatui – ${n} oli vahvempi`,drown:()=>'hukkui',fire:()=>'paloi',fall:()=>'putosi kuoliaaksi',
  tree:()=>'jäi kaatuvan puun alle',hunger:()=>'nääntyi nälkään',void:()=>'putosi tyhjyyteen',hit:()=>'kaatui'};
function netDeathNote(c){if(!pvOn()||!c||c.k==='pvp'||NETPV.by)return;   /* PvP-iskun aikana (myös palaessa) vain 'k'-rivi */netFxEv({k:'kd',c:PV_DEATH_TXT[c.k]?c.k:'hit',n:String(c.n||'').slice(0,24)});}
function pvDeathTxt(id,e){const f=PV_DEATH_TXT[e.c]||PV_DEATH_TXT.hit,n=String(e.n||'').replace(/[<>]/g,'').slice(0,24)||'vihollinen';return `${pvName(id)} ${f(n)}.`.slice(0,90);}
function netFxCat(cat,x,z){if(!pvOn()||NETPV.qT!==playTime||Math.abs(x-P.pos.x)>.01||Math.abs(z-P.pos.z)>.01)return;const e=NETPV.q[NETPV.q.length-1];if(e&&e.k==='h')e.c=String(cat).slice(0,16);}

/* ---------------- PvP: lyöjä ---------------- */
function pvTargets(){const L=[];if(!pvOn()||typeof NP==='undefined'||(typeof ncoPvpOff==='function'&&ncoPvpOff()))return L;   /* v4.54 PvP-asetus (netcoop.js) */for(const o of NP.values()){const g=o.f.g,fl=o.fl|0;if(!g.visible||fl&16||fl&8192)continue;L.push(o);}return L;}
/* actions.js doMeleeHit: sama kaari, ulottuma ja näköyhteys kuin olennoilla */
function netPvpMelee(w,dmg,fx,fz){const L=pvTargets();let hit=false;
  for(const o of L){const p=o.f.g.position,dx=p.x-P.pos.x,dz=p.z-P.pos.z,d=Math.hypot(dx,dz);if(d>w.range+PV_R||Math.abs(p.y-P.pos.y)>3)continue;
    if(d>PV_R+.4&&(dx*fx+dz*fz)/d<.45)continue;if(!losClear(P.pos.x,P.pos.y+1.3,P.pos.z,p.x,p.y+1.5,p.z))continue;
    pvSend(o,dmg,w.dt,dx,dz,(w.kb||1.5)*KB_V*PCOMBAT,torchLit(),0);
    if(!hit)plSnd('osumat',w.dt==='blunt'?'osuma_murskaus':'osuma_isku',{pos:{x:p.x,y:p.y+1.3,z:p.z}});hit=true;}
  return hit;}
/* state.js updateProjs: oma nuoli osuu toisen hahmoon */
function netPvpArrow(p,pos){for(const o of pvTargets()){const g=o.f.g.position;if(dist2(pos.x,pos.z,g.x,g.z)<(PV_R+.3)**2&&pos.y>g.y-.2&&pos.y<g.y+2){
    const head=pos.y>g.y+1.5;pvSend(o,p.dmg*(head?1.1:1),'pierce',p.v.x,p.v.z,4,!!p.fire,1);hitMarker(pos.x,pos.y,pos.z,head);if(head)floatText('Pääosuma!',pos.x,pos.y+.4,pos.z,'#ff5a4a');return true;}}
  return false;}
/* 'vis'-nuoli (toisen ampuma) pysähtyy omaan hahmoon tai toisen hahmoon – vain kuva, osuman päättää ampuja */
function netPvpVisHit(pos){if(!pvOn())return false;if(!P.dead&&dist2(pos.x,pos.z,P.pos.x,P.pos.z)<(PV_R+.3)**2&&pos.y>P.pos.y-.2&&pos.y<P.pos.y+2)return true;
  for(const o of pvTargets()){const g=o.f.g.position;if(dist2(pos.x,pos.z,g.x,g.z)<(PV_R+.3)**2&&pos.y>g.y-.2&&pos.y<g.y+2)return true;}return false;}
function pvSend(o,dmg,dt,kx,kz,kb,fr,ar){const p=o.f.g.position,l=Math.hypot(kx,kz)||1;
  bleed(p.x,p.y+1.2,p.z,'blood',.45,dmg,P.inDun,kx/l,kz/l,kb);if(typeof rumble==='function')rumble('hit',.8);   /* heti oma palaute (numero tulee kohteelta) */
  const e={to:o.id,d:nwR(clamp(dmg,0,PV_DMG_MAX)),dt:String(dt||'blunt').slice(0,8),kx:nwR(kx),kz:nwR(kz),kb:nwR(clamp(kb,0,80)),fr:fr?1:0,ar:ar?1:0};
  if(NET.mode==='guest')nwUp(Object.assign({t:'pv'},e));else pvDeliver(NET.id,NET.name,P.pos.x,P.pos.z,e);}
/* isäntä: vieraan lyönti toiseen pelaajaan (palauttaa true, jos viesti kuului tänne) */
function netPvpData(pid,d){if(d.t==='pfx'){const T=NMOB.tg.get(pid);if(T&&Array.isArray(d.l))pvRelay(pid,T.pos,d.l.slice(0,12));return true;}
  if(d.t!=='pv')return false;const T=NMOB.tg.get(pid),g=NET.conns.get(pid);if((typeof ncoPvpOff==='function'&&ncoPvpOff())||!T||T.dead||!g||!nwFin(+d.d,+d.kx,+d.kz,+d.kb))return true;
  const now=performance.now()/1000;T.ptok=Math.min(PV_RATE,(T.ptok??PV_RATE)+(now-(T.ptokT||now))*PV_RATE);T.ptokT=now;if(T.ptok<1)return true;T.ptok-=1;
  const U=d.to===NET.id?P:NMOB.tg.get(d.to);if(!U||U.dead||U!==P&&netBusyProt(NET.conns.get(d.to))||(U===P?netDim():U.dim||'')!==(T.dim||''))return true;   /* v4.52 sama tila (ulkona / luolasto / ulottuvuus) */const dd=Math.hypot(U.pos.x-T.pos.x,U.pos.z-T.pos.z);
  if(d.ar?!(now-T.shotT<NM_SHOT_T&&dd<NM_ARROW_R):dd>NM_MELEE_R)return true;
  pvDeliver(pid,g.name,T.pos.x,T.pos.z,{to:d.to,d:clamp(+d.d,0,PV_DMG_MAX),dt:String(d.dt||'blunt').slice(0,8),kx:+d.kx,kz:+d.kz,kb:clamp(+d.kb,0,80),fr:d.fr?1:0});return true;}
function pvDeliver(by,name,x,z,e){if(typeof nawAway==='function'&&nawAway(e.to)){nawHit(e.to,clamp(+e.d,0,PV_DMG_MAX),{pv:1,k:'pvp',by,n:name,x,z,kb:clamp(+e.kb||0,0,80)*PV_KB_K,c:e.dt==='blunt'?'murskaus':e.dt==='pierce'?'nuoli':'isku'});return;}   /* v4.62 poissa */const o=Object.assign({t:'pvh',by,n:name,x:nwR(x),z:nwR(z)},e);if(e.to===NET.id)netPvpApply(o);else nwTo(e.to,o);}
/* kohde: oma hurtPlayer kuten olennon iskussa (vieras: {t:'pvh'} isännältä) */
function netPvpApply(e){if(!pvOn()||P.dead||pvProt()||!nwFin(+e.d,+e.x,+e.z,+e.kx,+e.kz,+e.kb))return;
  const hk=HURT_K,hp=P.hp,n=String(e.n||'Pelaaja').slice(0,20);P.lastMob={n,type:'pvp',boss:false,t:playTime};NETPV.by=String(e.by||'');
  HURT_K=1/Math.max(.01,cycDmgK());try{hurtPlayer(clamp(+e.d,0,PV_DMG_MAX),+e.x,+e.z);}finally{HURT_K=hk;NETPV.by='';}   /* kierroksen pomokerroin ei koske pelaajia */
  if(!(P.hp<hp||P.dead))return;tgHit(e.dt==='blunt'?'murskaus':e.dt==='pierce'?'nuoli':'isku',P.pos.x,P.pos.y+1.1,P.pos.z);
  const l=Math.hypot(+e.kx,+e.kz)||1,kb=clamp(+e.kb,0,80)*PV_KB_K;P.kbx=clamp((P.kbx||0)+e.kx/l*kb,-40,40);P.kbz=clamp((P.kbz||0)+e.kz/l*kb,-40,40);
  if(e.fr&&canIgnitePlayer()){P.burnT=4;P.igniteCd=playTime+3;}
  if(P.dead)netFxEv({k:'k',by:String(e.by||''),n});}

/* v4.51 käyttäjä: TAUSTAVÄLILEHTI. Kun ruutuja ei piirretä (välilehti taustalla tai peli jumissa), net.js:n ajastin kutsuu tätä
   oikean kellon mukaan: suoja-ajat kuluvat (muuten P.invul jää päälle → hahmo kuolematon, KORJAUKSET 214) ja tönäisy siirtää hahmoa
   heti koko matkansa (kb/4,5 m, seinät huomioiden). Vahinko ja kuolema tulevat jo hurtPlayer:sta. Muut näkevät uuden paikan netTickistä. */
function netBgStep(dt){if(typeof NET==='undefined'||NET.mode==='off'||!started||!(dt>0))return;dt=Math.min(dt,1);wakeBg(dt);   /* v4.85 herääminen ei jää kesken muiden silmissä */
  P.invul=Math.max(0,(P.invul||0)-dt);P.stagger=Math.max(0,(P.stagger||0)-dt);P.hurtFlash=Math.max(0,(P.hurtFlash||0)-dt);if(P.spawnProt>0)P.spawnProt=Math.max(0,P.spawnProt-dt);
  if(P.dead||!(P.kbx||P.kbz))return;const kx=P.kbx/4.5,kz=P.kbz/4.5,n=Math.max(1,Math.ceil(Math.hypot(kx,kz)/.25)),feet=P.pos.y;P.kbx=P.kbz=0;
  if(devOn('noclip')){P.pos.x+=kx;P.pos.z+=kz;return;}
  for(let i=0;i<n;i++){P.pos.x+=kx/n;P.pos.z+=kz/n;COL_CROUCH=!!P.crouch;collideXZ(P.pos,.38,P.crouch?1.5:1.8,feet);COL_CROUCH=false;}
  if(!P.swim){P.pos.y=groundAt(P.pos.x,P.pos.z,.38,feet);P.vy=0;P.onGround=true;}P.vel.set(0,0,0);}

/* ---------------- tapahtumat muille ---------------- */
/* isäntä: näytä itse ja välitä lähellä oleville (ei lähettäjälle) */
function pvRelay(id,pos,l){if(id!==NET.id)netPfxShow(id,l);
  const all=l.some(e=>e&&(e.k==='k'||e.k==='kd'));   /* kaatuminen chattiin kaikille (v4.58 myös muut syyt) */
  for(const g of NET.conns.values()){if(!g.joined||g.id===id)continue;const U=NMOB.tg.get(g.id);if(all||U&&dist2(U.pos.x,U.pos.z,pos.x,pos.z)<PV_FX_R*PV_FX_R)netSend(g.r,{t:'pfx',id,l});}}
function netPvpDataG(d){if(d.t==='pvh'){netPvpApply(d);return true;}if(d.t==='pfx'){if(Array.isArray(d.l))netPfxShow(String(d.id||''),d.l.slice(0,12));return true;}return false;}
function pvName(id){return id===NET.id?NET.name:NET.names.get(id)||(id===NET.hostId?NET.hostName:'')||'Pelaaja';}
function netPfxShow(id,l){const o=typeof NP!=='undefined'&&NP.get(id);
  for(const e of l){if(!e||typeof e!=='object')continue;
    if(e.k==='k'){const t=e.by===NET.id?`${pvName(id)} kaatui iskuusi.`:`${pvName(id)} kaatui pelaajan ${pvName(String(e.by||''))} iskuun.`;msg(t.slice(0,90));if(typeof chatAdd==='function')chatAdd('',t,true);npAwSnd(o,'kuolema');continue;}
    if(e.k==='kd'){const t=pvDeathTxt(id,e);msg(t);if(typeof chatAdd==='function')chatAdd('',t,true);npAwSnd(o,'kuolema');continue;}
    if(!o||!o.f.g.visible)continue;const p=o.f.g.position;
    if(e.k==='h'){const d=clamp(+e.d||0,0,999);if(!(d>=1))continue;if(e.by!==NET.id)bleed(p.x,p.y+1.2,p.z,'blood',.45,d,P.inDun,clamp(+e.hx||0,-1,1),clamp(+e.hz||0,-1,1),8);
      floatText('-'+Math.round(d),p.x,p.y+2.2,p.z,'#e0614f');tgHit(typeof e.c==='string'?e.c:'isku',p.x,p.y+1.1,p.z);o.hf=.35;npAwSnd(o,d>=20?'kipu_kova':'kipu');}
    else if(e.k==='e'){o.eatT=1.4;}   /* ääni tulee nyt toimintaäänenä (v4.52 k 's') */
    else if(e.k==='s'){npSnd(p,e,o.f.rig.userData.fem);if(typeof gaSee==='function')gaSee(o,e);}}}   /* v4.76 Mega/Giga: toimintoäänestä myös sen näkyvä efekti (gigaact.js) – ei uusia viestejä */
/* ---------- v4.52 käyttäjä: toisen pelaajan toimintaäänet kuuluvat (−30 %, NP_SND_K) ja suun äänet (huuto, kipu, hengästys …) vielä −30 % päälle (NP_VOICE_K);
   ääni sijoitetaan hahmoon (tai lähettäjän antamaan paikkaan), joten etäisyys vaimentaa kuten muutkin maailman äänet. Lähettäjä: audio.js plSnd → netSndOut. ---------- */
const NP_SND_K=.7,NP_VOICE_K=.7,NP_SND_RATE=10,NP_SND_R=70,NP_SND_SKIP=new Set(['valikot']),NP_SND_RX=/^[a-z0-9_]{1,24}$/;
function netSndOut(g,ev,o){if(g==='kipu'&&typeof NAW!=='undefined'&&NAW.qT>performance.now())return;   /* v4.63 poissaolon tulos: muut kuulivat äänet jo */
  if(NET.rx>0&&!o.tx||!pvOn()||NP_SND_SKIP.has(g)||!NP_SND_RX.test(g)||!NP_SND_RX.test(String(ev)))return;const n=pvNow();
  if(n-(NETPV.sndT||0)>1000){NETPV.sndT=n;NETPV.sndN=0;}if(++NETPV.sndN>NP_SND_RATE)return;
  const e={k:'s',g,ev:String(ev)};if(o.v!=null&&o.v!==1)e.v=+(+o.v||0).toFixed(2);if(o.p&&o.p!==1)e.p=+(+o.p).toFixed(2);if(o.until)e.u=+(+o.until).toFixed(2);if(o.lp)e.lp=Math.round(+o.lp);if(o.big)e.b=+(+o.big).toFixed(2);if(o.over)e.o=1;
  if(o.pos&&isFinite(o.pos.x)&&isFinite(o.pos.z))e.q=[nwR(o.pos.x),nwR(o.pos.y??P.pos.y),nwR(o.pos.z)];netFxEv(e);}
/* v4.63 käyttäjä: poissa olevan pelaajan (välilehti taustalla) kipu- ja kuolinäänet tuottaa jokainen kone itse hahmon kohdalla – hänen oma koneensa ei ehdi lähettää niitä */
function npAwSnd(o,ev){if(!o||!o.aw||!o.f.g.visible)return;const p=o.f.g.position;npSnd(p,ev==='kuolema'?{g:'kipu',ev,o:1}:{g:'kipu',ev},o.f.rig.userData.fem);}
function npSnd(p,e,fem){if(typeof plSnd!=='function'||!NP_SND_RX.test(String(e.g))||!NP_SND_RX.test(String(e.ev))||NP_SND_SKIP.has(e.g))return;
  const q=Array.isArray(e.q)&&e.q.length===3&&nwFin(+e.q[0],+e.q[1],+e.q[2])&&Math.hypot(+e.q[0]-p.x,+e.q[2]-p.z)<40?{x:+e.q[0],y:+e.q[1],z:+e.q[2]}:{x:p.x,y:p.y+1.2,z:p.z};
  if(Math.hypot(q.x-P.pos.x,q.z-P.pos.z)>NP_SND_R)return;const mo=typeof plMouth==='function'&&plMouth(e.g,e.ev);
  const o={pos:q,net:1,fem:!!fem,v:clamp(e.v==null?1:+e.v||0,0,3)*NP_SND_K*(mo?NP_VOICE_K:1)};if(e.p)o.p=clamp(+e.p||1,.25,4);if(e.u)o.until=clamp(+e.u||0,.05,30);if(e.lp)o.lp=clamp(+e.lp||0,100,22000);if(e.b)o.big=clamp(+e.b||0,0,3);if(e.o)o.over=1;
  try{plSnd(e.g,e.ev,o);}catch(er){}}

/* ---------------- muiden hahmojen tehosteet (netplayers.js npTick) ---------------- */
let PV_LINE_MAT=null;
function npFx(o,st,dt){const F=o.f,g=F.g,fl=st.f|0,dead=fl&16;o.fl=fl;
  /* palaminen */
  const burn=!!(fl&4096)&&!dead;if(burn&&!o.fire){const G=new THREE.Group();for(let i=0;i<7;i++){const a=i/7*TAU,c=new THREE.Mesh(new THREE.ConeGeometry(.12,.45+Math.random()*.25,6),i%2?MAT.flame2:MAT.flame);c.position.set(Math.cos(a)*.22,.5+Math.random()*.9,Math.sin(a)*.18);G.add(c);}g.add(G);o.fire=G;}
  else if(!burn&&o.fire){g.remove(o.fire);o.fire=null;}
  if(o.fire){o.fire.children.forEach((c,i)=>{c.scale.y=.7+.5*Math.abs(Math.sin(playTime*11+i*1.3));});if(Math.random()<dt*12)emitEmber(g.position.x+(Math.random()-.5)*.5,g.position.y+.4+Math.random()*1.4,g.position.z+(Math.random()-.5)*.5,'spark');}
  /* soihdun ja palamisen valo; v4.90 sammunut soihtu näkyy muillekin ilman liekkiä (ulottuvuudessa soihtu palaa aina, siellä ei sada) */
  if(o.off&&o.offId==='soihtu'){const v=!!(fl&32)||P.inDun;if(o.tfl!==v||o.tfm!==o.off){o.tfl=v;o.tfm=o.off;for(const f of o.off.userData.flame||[])f.visible=v;}}
  const lit=(fl&32||burn)&&!dead;if(lit&&!o.L){o.L={x:0,y:0,z:0,c:burn?0xff7a2a:0xffa24a,i:burn?2.2:1.7,on:()=>true,move:true};lightSources.push(o.L);updateLights();}
  else if(!lit&&o.L)npLightOff(o);if(o.L){o.L.x=g.position.x;o.L.y=g.position.y+1.6;o.L.z=g.position.z;}
  /* asennot muiden päälle (npAnim asetti perusliikkeen) */
  if(!dead){if(o.eatT>0){o.eatT-=dt;F.armR.rotation.x=-2.1+Math.sin(o.eatT*14)*.12;}
    npFishPose(o,st,dt);   /* v4.65 vavan pito, heitto ja väsytys (poses.js) */
    /* v4.93 jousen veto samalla asennolla kuin omalla (player.js bowAimFig): jousi edessä, jänne poskella, vartalo sivuttain */
    {const B=o.held&&o.held.userData.bow?o.held:null,k=o.bwK=lerp(o.bwK||0,B&&fl&16384?1:0,kExp(14,dt));if(B&&k>.01){const U=B.userData;if(!U.bq0){U.bq0=B.quaternion.clone();U.bp0=B.position.clone();}B.quaternion.copy(U.bq0);B.position.copy(U.bp0);updateBowMesh(B,k*.9);F.rig.rotation.y=-.55*k;bowAimFig(F,B,k,g.rotation.y,g.position);o.bwO=B;}
     else if(o.bwO){const U=o.bwO.userData;o.bwK=0;o.bwO.quaternion.copy(U.bq0);o.bwO.position.copy(U.bp0);updateBowMesh(o.bwO,0);o.bwO=null;}else if(!B)o.bwK=0;}
    if(fl&65536)F.armR.rotation.x=-1.2+Math.sin(playTime*9)*.35;
    if(fl&32768){o.sitW=1;const h=st.sh>0?st.sh:.35;F.legL.rotation.x=F.legR.rotation.x=-1.42;F.kneeL.rotation.x=F.kneeR.rotation.x=1.42;F.legL.rotation.z=.08;F.legR.rotation.z=-.08;F.rig.position.y=h+.05-.8;F.rig.rotation.x=-.03;F.armL.rotation.x=F.armR.rotation.x=-.5;F.armL.rotation.z=.1;F.armR.rotation.z=-.1;}   /* v4.58 sama kuin omalla (player.js sitHold/asento): istuimen korkeus tilasta (kohta 14) */
    else if(o.sitW){o.sitW=0;F.legL.rotation.z=F.legR.rotation.z=0;F.armL.rotation.z=F.armR.rotation.z=0;}}
  if(o.hf>0)o.hf-=dt;
  /* onkisiima ja koho */
  const fe=!dead&&Array.isArray(st.e)&&st.e.length>=5&&st.e[3]!==NF_CH&&nwFin(+st.e[0],+st.e[1],+st.e[2])?st.e:null;
  const bk=fe?npBobKey(o):'';if(fe&&o.fl3&&bk!==o.fbK)npFishOff(o);   /* v4.56 vapa vaihtui kesken */
  if(fe&&!o.fl3){if(!PV_LINE_MAT)PV_LINE_MAT=new THREE.LineBasicMaterial({color:0xe8e8e0,transparent:true,opacity:.75});const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(NPF_N*3),3));
    o.fl3=new THREE.Line(lg,PV_LINE_MAT);o.fl3.frustumCulled=false;scene.add(o.fl3);const b=npBobMesh(o);scene.add(b);o.fb=b;o.fbK=bk;}
  else if(!fe&&o.fl3)npFishOff(o);
  npDangle(o,!dead&&Array.isArray(st.fd)&&FISH_DEF[st.fd[0]]?st.fd:null,dt);   /* v4.56 saatu kala roikkuu siimassa */
  if(o.fl3)npLineTick(o,fe,dt);   /* v4.65 poses.js */
  /* kuolema: kaatuminen ja verilammikko netplayers.js npDeathStep (v4.52) */
  /* terveys nimen alla kuten olennoilla (5 %:n portain) */
  const hp=dead?1:clamp(+st.hp||1,0,1);if(hp!==o.hpS){o.hpS=hp;npTagHp(o,hp);}}
const _pvTip=new THREE.Vector3();
function npLightOff(o){if(!o.L)return;const i=lightSources.indexOf(o.L);if(i>=0)lightSources.splice(i,1);o.L=null;updateLights();}
function npFishOff(o){if(o.fl3){scene.remove(o.fl3);o.fl3.geometry.dispose();o.fl3=null;}if(o.fb){scene.remove(o.fb);o.fb.traverse(q=>{if(q.geometry)q.geometry.dispose();});o.fb=null;}o.fbK='';o.fbOn=0;npFightOff(o);}
/* v4.56 heitetty koho tai viehe vavan osien mukaan kuten omalla (tackle.js tkBobDress): virveli + viehe → viehe, muuten koho oman värisenä */
function npBobKey(o){const r=o.rig;return r?(r.reel&&r.lure?'l'+r.lure:'f'+(r.float||'puukoho')):'f';}
function npBobMesh(o){const r=o.rig;try{if(r&&r.reel&&r.lure&&TK_LURE[r.lure])return tkLureMesh(TK_LURE[r.lure],.7);return tkFloatMesh(TK_FLOAT[r&&r.float]||TK_FLOAT.puukoho,1);}catch(e){return new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),mat(0xd83a2a));}}
/* v4.56 saatu kala roikkuu toisen vavan kärjessä (sama koko ja liike kuin omalla, tackle.js tkDangle) */
const _pvTip2=new THREE.Vector3();
function npDangle(o,fd,dt){const k=fd?fd[0]+'#'+fd[1]:'';if(k!==(o.fdK||'')){npDangleOff(o);o.fdK=k;
    if(fd&&typeof tkFishMesh==='function'){const kg=clamp(+fd[1]||.4,.02,99),L=Math.min(.95,.16+Math.cbrt(kg)*.24),piv=new THREE.Group(),f=tkFishMesh(fd[0],L);f.position.y=-.04-L*.5;piv.add(f);
      const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(6),3));if(!PV_LINE_MAT)PV_LINE_MAT=new THREE.LineBasicMaterial({color:0xe8e8e0,transparent:true,opacity:.75});
      const ln=new THREE.Line(lg,PV_LINE_MAT);ln.frustumCulled=false;scene.add(piv,ln);{const b=npBobMesh(o),lu=!!(o.rig&&o.rig.reel&&o.rig.lure);b.position.y=lu?.02:.17;piv.add(b);}o.fdD={piv,fish:f,ln,t:0,sw:0,sv:2.5,ph:Math.random()*6};}}
  const D=o.fdD;if(!D)return;const tip=o.held&&o.held.userData.tip;if(!tip||!o.f.g.visible){D.piv.visible=D.ln.visible=false;return;}D.piv.visible=D.ln.visible=true;
  o.held.updateMatrixWorld(true);tip.getWorldPosition(_pvTip2);D.t+=dt;const kk=Math.max(.22,1-D.t/3);D.sv+=(-D.sw*9-D.sv*.6)*dt+(Math.random()-.5)*kk*14*dt;D.sw+=D.sv*dt;
  D.piv.position.set(_pvTip2.x,_pvTip2.y-.35,_pvTip2.z);D.piv.rotation.set(D.sw*.35,o.f.g.rotation.y,D.sw);D.fish.rotation.y=Math.sin(D.t*18+D.ph)*.55*kk;const tl=D.fish.userData.tail;if(tl)tl.rotation.x=Math.sin(D.t*22+D.ph)*.7*kk;
  const a=D.ln.geometry.attributes.position;a.setXYZ(0,_pvTip2.x,_pvTip2.y,_pvTip2.z);a.setXYZ(1,D.piv.position.x,D.piv.position.y-.06,D.piv.position.z);a.needsUpdate=true;}
function npDangleOff(o){if(o.fdD){scene.remove(o.fdD.piv,o.fdD.ln);o.fdD.piv.traverse(q=>{if(q.geometry)q.geometry.dispose();});o.fdD.ln.geometry.dispose();o.fdD=null;}o.fdK='';}
function npFxOff(o){npLightOff(o);npFishOff(o);npDangleOff(o);if(o.fire){o.f.g.remove(o.fire);o.fire=null;}}
function npTagHp(o,hp){const old=o.tag,n=old.userData.name;o.f.g.remove(old);npDisposeTag(old);o.tag=npTag(n,hp<.999?hp:null,o.aw,npLk(o.id));o.f.g.add(o.tag);}
