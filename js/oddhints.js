'use strict';
/* Hiidenmaa Online – oddhints.js (v4.65): PIENET KERTAOPASTEET OUTOIHIN TILANTEISIIN (käyttäjä).
   Kun pelaaja näyttää jumittuvan (kala siimassa mutta ei kävele, kävelee päin kiveä, hengästyi…), tähtäimen alle tulee hetkeksi pieni kuvake ja
   lyhyt neuvo. Kukin neuvo näkyy yhden kerran pelaajaa ja maailmaa kohti (flags.odd, netchar.js NCH_PF) ja häipyy heti, kun pelaaja tekee neuvotun
   asian. Noudattaa vinkkiasetuksia: ei näy, jos ohjetekstit on pois (settings.js hintL1). Vain näkymä – ei vaikuta pelin sääntöihin.
   ODDH: id, i = kuvake (ODD_ICO), t = kuinka kauan tilanteen pitää jatkua (s), c = tilanne päällä?, u = neuvo tehty?, d = teksti (enintään ~45 merkkiä). */
const ODD_SHOW=5.5,ODD_GAP=3,ODD_DONE=.5;
const ODD_ICO={
  back:'<path d="M12 4v14M6 12l6 7 6-7"/>',up:'<path d="M12 20V6M6 12l6-7 6 7"/>',reel:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.6"/><path d="M12 5V2.5M17 17l2.4 2.4"/>',
  wait:'<path d="M9 5v14M15 5v14"/>',hook:'<path d="M14 3v11a4.5 4.5 0 1 1-9 0v-2l3 2.5"/>',shield:'<path d="M12 3l7 2.5V12c0 4.6-3 7.6-7 9-4-1.4-7-4.4-7-9V5.5z"/>',
  turn:'<path d="M19 12a7 7 0 1 1-2.2-5.1M19 3.5V8h-4.5"/>',bag:'<path d="M6 9h12l1.2 11H4.8zM9 9V7a3 3 0 0 1 6 0v2"/>'};
const ODDH=[
  {id:'kalaKavele',i:'back',t:3.5,c:()=>oddPull()&&!FS.rod.reel&&!fpFxWait(FS.fx)&&oddV()<.8,u:()=>!oddPull()||oddV()>2,d:()=>'Kävele taaksepäin – kala tulee perässä'},
  {id:'kalaKela',i:'reel',t:3,c:()=>oddPull()&&!!FS.rod.reel&&!mouseL&&!fpFxWait(FS.fx),u:()=>!oddPull()||mouseL,d:()=>MOB.on?'Pidä lyöntinappia – kela tuo kalan':`Pidä ${kX('Hiiri V')} pohjassa – kela tuo kalan`},
  {id:'kalaOdota',i:'wait',t:.7,c:()=>oddPull()&&fpFxWait(FS.fx)&&FS.fx.T>.95,u:()=>!oddPull()||FS.fx.T<.6,d:()=>'Kala syöksyy – pysähdy hetkeksi'},
  {id:'koho',i:'hook',t:.05,c:()=>ODD.miss>=2,u:()=>FS.st==='pull',d:()=>MOB.on?'Kun koho uppoaa, paina lyöntinappia':`Kun koho uppoaa, paina ${kX('Hiiri V')}`},
  {id:'jumissa',i:'up',t:2.2,c:()=>kd('fwd')&&P.onGround&&!P.swim&&!P.sit&&!P.dead&&!openPanel&&oddV()<.35&&!overW(),u:()=>!P.onGround||oddV()>2,d:()=>`${kL('jump')} hyppää esteen yli`},
  {id:'hengastyi',i:'wait',t:2,c:()=>kd('run')&&oddV()>.5&&P.stam<4&&!P.swim&&!overW(),u:()=>P.stam>maxStam()*.35,d:()=>'Hengästyit – kävele, niin voimat palaavat'},
  {id:'happi',i:'up',t:1.6,c:()=>P.swim&&P.underT>1.5,u:()=>!(P.underT>0),d:()=>`Pidä ${kL('jump')} pohjassa – nouse pintaan`},
  {id:'kilpi',i:'shield',t:.05,c:()=>ODD.hits>=3&&!!equipped('shield'),u:()=>P.blocking,d:()=>MOB.on?'Kilpi torjuu: pidä kilpinappia':`Kilpi torjuu: pidä ${kX('Hiiri O')} pohjassa`},
  {id:'eiMahdu',i:'turn',t:.05,c:()=>ODD.bad>=3&&!!buildSel,u:()=>ghostOk,d:()=>`Ei mahdu: käännä ${kL('rot')} tai vaihda kohdistus ${kL('snap')}`},
  {id:'kuorma',i:'bag',t:2.5,c:()=>overW()&&oddV()>.5,u:()=>!overW(),d:()=>'Reppu on liian raskas – jätä tavaraa arkkuun'},
];
const ODD={el:null,T:{},cur:null,t:0,gap:0,ck:0,miss:0,hits:0,hitT:0,bad:0,hp:0};
const oddPull=()=>FS.st==='pull'&&!!FISH_B[FS.sp]&&!!FS.rod&&!!FS.fx&&!FS.fx.land;
const oddV=()=>ODD.v||0,overW=()=>typeof MAXW!=='undefined'&&invWeight()>MAXW;
function oddNote(k){if(k==='miss')ODD.miss++;else if(k==='bad')ODD.bad++;else if(k==='hit'){ODD.hits=playTime-ODD.hitT<12?ODD.hits+1:1;ODD.hitT=playTime;}}
function oddEl(){if(ODD.el)return ODD.el;const d=document.createElement('div');d.id='oddHint';d.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"></svg><span></span>';($('#hud')||document.body).appendChild(d);return ODD.el=d;}
function oddOff(now){if(!ODD.cur)return;ODD.cur=null;ODD.gap=ODD_GAP;ODD.el.classList.remove('on');}
function oddHintTick(dt){if(!flags)return;{const x=P.pos.x,z=P.pos.z;if(dt>1e-4&&ODD.px!=null)ODD.v=lerp(ODD.v||0,Math.min(12,Math.hypot(x-ODD.px,z-ODD.pz)/dt),kExp(6,dt));ODD.px=x;ODD.pz=z;}
  if(P.blocking)ODD.hits=0;if(ghostOk&&buildSel)ODD.bad=0;if(FS.st==='pull')ODD.miss=0;
  if(state!=='play'||P.dead||ENDG.mute||!hintL1()){oddOff();ODD.T={};return;}
  if(ODD.cur){ODD.t-=dt;let u=false;try{u=ODD.cur.u();}catch(e){}if(u&&ODD.t>ODD_DONE)ODD.t=ODD_DONE;if(ODD.t<=0)oddOff();return;}
  if(ODD.gap>0){ODD.gap-=dt;return;}
  ODD.ck+=dt;if(ODD.ck<.15)return;const st=ODD.ck;ODD.ck=0;const S=flags.odd||(flags.odd={});
  for(const H of ODDH){if(S[H.id])continue;let ok=false;try{ok=!!H.c();}catch(e){}const T=ODD.T[H.id]=ok?(ODD.T[H.id]||0)+st:0;if(!ok||T<H.t)continue;
    S[H.id]=1;ODD.T[H.id]=0;ODD.cur=H;ODD.t=ODD_SHOW;const el=oddEl();el.firstChild.innerHTML=ODD_ICO[H.i];el.lastChild.innerHTML=H.d();if(typeof mobFix==='function')mobFix(el.lastChild);el.classList.toggle('hi',!$('#buildhint').hidden);el.classList.add('on');return;}}
