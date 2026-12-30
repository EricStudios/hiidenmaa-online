/* Hiidenmaa – mobrules.js (v4.65)
   Olentojen säännöt yhdessä paikassa: päivä ja yö, jahtinopeudet, näkeminen, piirityksen raja, helpompi alku, määrät ja poistuminen.
   ai.js kutsuu näitä; samat säännöt yksin- ja moninpelissä (moninpelissä vain isäntä laskee olennot). */
'use strict';

/* ---------------- PÄIVÄ JA YÖ ----------------
   Päivällä vihollisia syntyy vain Aarnimetsässä (enint. 1) ja Kalmannummella (enint. 2), harvoin (DAY_FOE_P / yritys ≈ kerran minuutissa).
   Sudet ovat päivällä ulkona rauhallisia: eivät hyökkää, ellei niitä satuta. Aamulla kesken oleva jahti loppuu WOLF_CALM_T s viimeisestä osumasta. */
const DAY_FOE_BIOMES={moor:1,aarni:1},DAY_FOE_CAP={moor:2,aarni:1},DAY_FOE_P=.045,WOLF_CALM_T=15,DAY_CALM=new Set(['susi']);
function dayCalm(m){return DAY_CALM.has(m.type)&&!m.dun&&!m.guard&&!m.def.stalk&&!m.angry&&!isNight();}
function foeType(t,night){return MOBDEF[t].ai==='hostile'&&!(DAY_CALM.has(t)&&!night);}
/* jahtaava päiväsusi: rauhoittuu, kun viimeisestä osumasta tai lauman hälytyksestä on WOLF_CALM_T s */
function dayCalmTick(m){if(m.state!=='chase'||!DAY_CALM.has(m.type)||m.dun||m.guard||isNight())return;
  if(playTime-Math.max(m.lastHit??-99,m.alertT??-99,m.calm0??-99)<WOLF_CALM_T)return;
  if(m.calm0==null&&!(playTime-(m.lastHit??-99)<99)){m.calm0=playTime;return;}   /* yöllä alkanut jahti: vielä yksi jakso aamusta */
  mobCalm(m);}
function mobCalm(m){m.state='idle';m.siege=null;m.thru=0;m.breach=null;m.angry=false;m.wind=0;m.noLos=0;m.lastHit=-99;m.seenT=-99;m.calm0=null;m.wander=null;}
/* rauhallinen susi kääntyy hetkeksi katsomaan lähellä olevaa pelaajaa */
function dayWolfLook(m,dt,dx,dz,dist){if(m.state==='chase'||m.state==='flee'||dist>7||TP.crouch)return false;m.lookT=(m.lookT??2.5)-dt;if(m.lookT<-6)m.lookT=2+Math.random()*2;if(m.lookT<=0)return false;
  m.yaw=lerpAngle(m.yaw,Math.atan2(dx,dz),kExp(3,dt));moveMob(m,0,0,0,dt);animMob(m,dt);return true;}

/* ---------------- JAHTINOPEUDET (m/s tasamaalla, lopullinen) ----------------
   Tavalliset vihaiset = pelaajan kävely 4,6. Isot vähän nopeampia. Pelottavat, ylimys, kivivartija ja pomot ennallaan (eivät ole listassa). */
const WALK_V=4.6,CHASE_V={hiisi:WALK_V,kalmo:WALK_V,susi:WALK_V,routasusi:WALK_V,karju:WALK_V,emakko:WALK_V,ahma:WALK_V,ilves:5.2,hirvi:5.6,karhu:5.6};
function chaseV(m){return m.state==='chase'?CHASE_V[m.type]:undefined;}

/* ---------------- HELPOMPI ALKU ----------------
   Maailman kolme ensimmäistä yötä: ulkona olevat tavalliset olennot 20 % hitaampia ja vahinko −20 % (ei pomot, vartijat eikä luolastot). */
const EASY_NIGHTS=3,EASY_K=.8;
function easyStart(){return dayN<=EASY_NIGHTS||dayN===EASY_NIGHTS+1&&dayT<.21;}
function easyK(m){return !m.dun&&!m.guard&&!m.def.stalk&&m.def.ai!=='boss'&&m.def.ai!=='rboss'&&easyStart()?EASY_K:1;}

/* ---------------- VALVOMINEN (käyttäjä) ----------------
   Kolme yötä nukkumatta → seuraavana yönä olennot iskevät tähän pelaajaan 20 % kovempaa ja yön alussa tulee lyhyt ilmoitus. Laskuri nollautuu, kun
   nukkuu yön. Ei voimassa maailman viitenä ensimmäisenä yönä. Moninpelissä pelaajittain isännällä: flags.tir[uid] ('h' = isäntä). */
const TIRED_N=3,TIRED_K=1.2,TIRED_FREE=5;
const nightNo=()=>dayT>.5?dayN:dayN-1;
function tiredGet(u){const T=flags.tir;return (T&&T[u])|0;}
function tiredAdd(u,slept){const T=flags.tir||(flags.tir={});if(slept)delete T[u];else T[u]=Math.min(9,(T[u]|0)+1);}
function tiredOn(u){return isNight()&&nightNo()>TIRED_FREE&&tiredGet(u)>=TIRED_N;}
function tiredUid(T){return T===P||typeof nsUid!=='function'?'h':nsUid(T.id);}
function tiredK(T){return tiredOn(tiredUid(T))?TIRED_K:1;}
function tiredNote(T){if(!tiredOn(tiredUid(T))||T.dead)return;const o=TP;TP=T;try{tpMsg('Olet valvonut liian kauan. Olennot iskevät tänä yönä kovempaa.','warn');}finally{TP=o;}}

/* ---------------- NÄKEMINEN ----------------
   Olento huomaa pelaajan vain, jos sekä pään että vyötärön korkeudelle on vapaa linja. Ikkunat (myös lasittomat aukot) ovat umpinaisia ja osien
   ympärillä on SIGHT_PAD m varaa, joten katon ja seinän raoista tai nurkista ei näe. Jo jahtaava olento: yksi linja ja kapeampi vara. */
const SIGHT_PAD=.24;
function sightBlocked(x,y,z,pad){gridQuery(x,z,pad+.05,_cl);for(const c of _cl){if(c.t==='c'){if(c.lw&&y>c.minY&&y<c.maxY&&(x-c.x)**2+(z-c.z)**2<(c.r+.05)**2)return true;continue;}
    if(c.t!=='b'||c.crouchOk||c.thru)continue;if(!(x>c.minX-pad&&x<c.maxX+pad&&z>c.minZ-pad&&z<c.maxZ+pad))continue;
    if(c.o&&!boxIn(c,x,z,pad))continue;   /* v4.93 vino muuri */
    if(y>c.minY-pad&&y<c.maxY+pad)return true;
    const o=c.owner;if(o&&o.t&&PIECES[o.t]&&bt(o.t)==='ikkunaseina'&&y>o.y-pad&&y<o.y+WH+pad)return true;}return false;}
function sightClear(ax,ay,az,bx,by,bz,pad){const dx=bx-ax,dy=by-ay,dz=bz-az,L=Math.hypot(dx,dy,dz);
  for(let t=.4;t<L-.4;t+=.3){const k=t/L;if(sightBlocked(ax+dx*k,ay+dy*k,az+dz*k,pad))return false;}return true;}
function mobSees(m){const x=m.pos.x,y=mobEyeY(m),z=m.pos.z,p=TP.pos,cr=TP.crouch;
  if(m.state==='chase')return sightClear(x,y,z,p.x,p.y+(cr?.9:1.3),p.z,.13);
  const R=Math.max(28,(m.def.aggro||12)*1.45);if((p.x-x)**2+(p.z-z)**2>R*R)return false;   /* kauempaa ei huomata joka tapauksessa (säästää laskentaa) */
  return sightClear(x,y,z,p.x,p.y+(cr?1:1.55),p.z,SIGHT_PAD)&&sightClear(x,y,z,p.x,p.y+(cr?.6:.95),p.z,SIGHT_PAD);}

/* ---------------- PIIRITYS ----------------
   Seinää hakataan vain, jos pelaaja on nähty viimeisten SIEGE_SEE s aikana. Muuten hakkaus loppuu kesken ja olento luovuttaa. Jahti ilman seinää
   jatkuu kuten ennen (CHASE_MEM). */
const SIEGE_SEE=2;
function siegeSees(m){return playTime-(m.seenT??-99)<=SIEGE_SEE;}
function siegeGiveUp(m){m.siege=null;m.thru=0;m.breach=null;if(m.def.stalk){m.leaveT=5;m.stalkT=0;m.state='flee';return;}mobCalm(m);m.forgetT=0;}

/* ---------------- MÄÄRÄT JA POISTUMINEN ----------------
   Ryhmässä yksinpelin raja +10 % jokaista lisäpelaajaa kohden. Koko maailmassa enintään MOB_MAX_ALL ulko-olentoa: erillään olevat ryhmät jakavat sen.
   Poistuminen (0,5 s välein, ei koskaan alle DSP_NEAR m päässä kenestäkään):
   – tavallinen: yli DSP_FAR m, tai väärän ajan vihollinen (yöolento päivällä) yli DSP_DAY m ja kaikki ovat olleet DSP_BACK/2 s selin
   – vahingoitettu: vain yli DSP_HURT m ja kaikki selin DSP_BACK s
   – vartija, pomo, sinetin kantaja, luolaston olento ja jahtaava pelottava: ei koskaan täällä */
const MOB_MAX_ALL=44,MOB_MP_ADD=.1,DSP_NEAR=45,DSP_DAY=48,DSP_FAR=120,DSP_HURT=95,DSP_MAX=200,DSP_BACK=3;
function mobMpK(n){return 1+MOB_MP_ADD*(Math.max(1,n)-1);}
function mobKept(m){return !!(m.dun||m.dead||m===boss||m.guard||m.sinetti||m.def.ai==='boss'||m.def.ai==='rboss'||m.siteK!=null||m.dunIdx!=null);}
function playerFace(T){return T===P?camYaw+Math.PI:T.yaw;}
let dspT=0;
function mobDespawnTick(dt){dspT-=dt;if(dspT>0)return;const st=.5-dspT;dspT=.5;const L=(typeof netSpawnTargets==='function'&&netSpawnTargets())||[P],night=isNight();
  for(let i=mobs.length-1;i>=0;i--){const m=mobs[i];if(mobKept(m))continue;let d=1e9,seen=false,n=0;
    for(const T of L){if(T.inDun)continue;n++;const dx=m.pos.x-T.pos.x,dz=m.pos.z-T.pos.z,q=Math.hypot(dx,dz);if(q<d)d=q;if(q<DSP_FAR){const a=playerFace(T);if((Math.sin(a)*dx+Math.cos(a)*dz)/(q||1)>-.1)seen=true;}}
    if(!n)continue;m.bkT=seen?0:(m.bkT||0)+st;if(d<DSP_NEAR)continue;
    const hurt=m.hp<m.maxHp-.5||playTime-(m.pHit??-99)<60;
    if(d>DSP_MAX){mobRemove(m);continue;}
    if(hurt){if(d>DSP_HURT&&m.bkT>=DSP_BACK)mobRemove(m);continue;}
    if(d>DSP_FAR){mobRemove(m);continue;}
    if(m.state==='chase')continue;
    if(!night&&d>DSP_DAY&&m.bkT>=DSP_BACK/2&&m.def.ai==='hostile'&&!m.def.stalk){const b=biomeHere(m.pos.x,m.pos.z);if(DAY_CALM.has(m.type)?mobs.filter(o=>o.type===m.type&&!o.dun&&!o.dead&&!o.guard).length>2:!DAY_FOE_BIOMES[b])mobRemove(m);}}}
/* synnytyksen raja: ryhmän raja tai osuus koko maailman katosta */
function mobCapFor(cap,G,L){if(!L)return cap;const N=Math.max(1,L.filter(T=>!T.dead&&!T.inDun).length),n=G?G.n:1;return Math.min(cap*(G?G.kA:1),MOB_MAX_ALL*Math.min(1,n/N));}
function mobTotal(){let n=0;for(const m of mobs)if(!mobKept(m))n++;return n;}

/* ---------------- SUDET KIERTÄVÄT KIVEÄ (v4.86, käyttäjä, introvideosta) ----------------
   Kun pelaaja seisoo kiven päällä susien ulottumattomissa (WC_HOLD s), sudet lähtevät kiertämään kiveä jonossa (yksikin susi). WC_T s kuluttua ne kääntyvät yksi kerrallaan
   ja kävelevät WC_OUT s suoraan poispäin, sitten käyttäytyvät taas tavallisesti. Jos pelaaja tulee ulottuville, hyökkäys jatkuu heti; osuma poistumisen aikana suututtaa.
   Liike kulkee moveMob:n kautta (törmäykset ennallaan). Moninpelissä isäntä laskee; nukelle vain ex.w = pää katsoo pelaajaa. */
const WC_TYPES=new Set(['susi','routasusi']),WC_T=[20,30],WC_OUT=10,WC_HOLD=1.1,WC_V=2.7,WC_GAP=2.7,WC_H=1.15,WCG=new Map(),_wcL=[];
/* kivi pelaajan jalkojen alla: luonnonkivi tai rauniokivi (ei pelaajan rakennus) */
function wcRock(T){const x=T.pos.x,z=T.pos.z,y=T.pos.y;if(y-terrainH(x,z)<WC_H)return null;let b=null;gridQuery(x,z,.5,_wcL);
  for(const c of _wcL){const o=c.owner;if(o&&o!=='static'&&!(o.def&&o.def.kind==='rock'))continue;if(Math.abs(c.maxY-y)>.6&&!(c.t==='c'&&c.maxY>y-.8&&c.minY<y))continue;
    if(c.t==='c'){const q=c.rm||c.r;if(dist2(x,z,c.x,c.z)<(q+.45)**2&&(!b||q>b.r))b={x:c.x,z:c.z,r:q};}
    else if(x>c.minX-.4&&x<c.maxX+.4&&z>c.minZ-.4&&z<c.maxZ+.4){const w=(c.maxX-c.minX)/2,d=(c.maxZ-c.minZ)/2,r=Math.hypot(w,d);if(r<7&&(!b||r>b.r))b={x:(c.minX+c.maxX)/2,z:(c.minZ+c.maxZ)/2,r};}}
  return b;}
const wcEnd=m=>{m.wc=null;m.wcH=0;};
/* palauttaa true, kun ruutu on käsitelty */
function wolfCircle(m,dt,dx,dz,dist){if(!WC_TYPES.has(m.type)||m.dun||m.guard)return false;const d=m.def;
  if(m.wcOut>0){if(playTime-m.lastHit<.25&&m.wcOut<WC_OUT-.3){m.wcOut=0;m.state='chase';m.seenT=playTime;return false;}
    m.wcOut-=dt;m.state='flee';m.wind=0;m.wcV=lerp(m.wcV||WC_V,d.walk*1.15,kExp(1.2,dt));const l=dist||1;moveMob(m,-dx/l,-dz/l,m.wcV,dt);animMob(m,dt);wolfLook(m,dt,m.wcOut>WC_OUT-1.6);
    if(m.wcOut<=0){m.wcOut=0;m.state='idle';m.wander=null;m.t=2;m.seenT=-99;m.noLos=0;m.wcV=0;}return true;}
  if(m.state!=='chase'||TP.dead||m.siege||m.lunge){if(m.wc)wcEnd(m);if(m.wcY)wolfLook(m,dt,false);return false;}
  m.wcQ=(m.wcQ||0)-dt;if(m.wcQ<=0){m.wcQ=.15;m.wcR=dist<16&&TP.onGround!==false?wcRock(TP):null;}
  const K=m.wcR,reach=mobReach(m,dist)<d.range+.25;
  if(!m.wc){m.wcH=K&&!reach&&dist<K.r+5?(m.wcH||0)+dt:Math.max(0,(m.wcH||0)-dt*2);if(m.wcH<WC_HOLD){if(m.wcY)wolfLook(m,dt,false);return false;}
    let G=WCG.get(TP);if(!G||playTime>G.end+4||G.end-playTime>WC_T[1]+1||dist2(G.x,G.z,K.x,K.z)>9){G={x:K.x,z:K.z,r:K.r,dir:Math.random()<.5?-1:1,end:playTime+WC_T[0]+Math.random()*(WC_T[1]-WC_T[0]),out:0,fl:-9};WCG.set(TP,G);}m.wc=G;m.wcV=Math.max(1.5,m._spd||d.run*.8);m.wcX=0;}
  const G=m.wc;if(!K||reach){m.wcLost=reach?1:(m.wcLost||0)+dt;if(reach||m.wcLost>.9||TP.onGround&&TP.pos.y-terrainH(TP.pos.x,TP.pos.z)<.8){wcEnd(m);m.wcLost=0;return false;}}else m.wcLost=0;
  if(playTime>G.end+(m.wcN||0)*.75){wcEnd(m);m.wcOut=WC_OUT;G.out++;return true;}
  /* rata: kiven ympäri, edeltäjä määrää välin (jono) */
  const a=Math.atan2(m.pos.z-G.z,m.pos.x-G.x),R=G.r+1.7+(m.wcX||0);let gap=TAU,n=0,ah=0;for(const o of mobs){if(o===m||o.wc!==G||o.dead)continue;n++;let q=(Math.atan2(o.pos.z-G.z,o.pos.x-G.x)-a)*G.dir%TAU;if(q<0)q+=TAU;if(q<gap)gap=q;if(q<Math.PI)ah++;}
  m.wcN=n?ah:0;const want=WC_GAP/R,lead=!n||gap>TAU/(n+1)*1.35,k=lead?1:gap<want*.8?.45:gap>want*1.3?1.3:1,hit=playTime-m.lastHit<2?1.35:1;m.wcV=lerp(m.wcV,WC_V*k*hit,kExp(1.8,dt));
  const b=a+G.dir*Math.min(.9,1.7/R),ox=m.pos.x,oz=m.pos.z;m.wind=0;m.seenT=playTime;m.noLos=0;moveMob(m,G.x+Math.cos(b)*R-m.pos.x,G.z+Math.sin(b)*R-m.pos.z,m.wcV,dt);
  const mv=Math.hypot(m.pos.x-ox,m.pos.z-oz)/Math.max(dt,1e-4);m.wcS=mv<m.wcV*.35?(m.wcS||0)+dt:0;if(m.wcS>.5){m.wcS=0;if((m.wcX||0)<2.4)m.wcX=(m.wcX||0)+.8;else{m.wcX=0;if(playTime-G.fl>3){G.fl=playTime;G.dir=-G.dir;}}}   /* este radalla: leveämmälle, lopulta toiseen suuntaan */
  animMob(m,dt);wolfLook(m,dt,true);return true;}
/* pää kääntyy pehmeästi kohti pelaajaa (vain asento) */
function wolfLook(m,dt,on){const H=m.f.head;if(!H)return;let w=0;if(on){const T=m.doll?P:TP;w=clamp(((Math.atan2(T.pos.x-m.pos.x,T.pos.z-m.pos.z)-m.yaw)%TAU+TAU+Math.PI)%TAU-Math.PI,-1.05,1.05);}m.wcY=(m.wcY||0)+(w-(m.wcY||0))*kExp(4,dt);if(!on&&Math.abs(m.wcY)<.01)m.wcY=0;H.rotation.y=m.wcY;if(on)H.rotation.x+=.12;
  if(on&&(m.wcG=(m.wcG??1.5)-dt)<=0){m.wcG=4+(m.pos.x*7.3%1+1)%1*3;if(dist2(P.pos.x,P.pos.z,m.pos.x,m.pos.z)<20*20)plSnd('tarina','susi_kierto',{pos:{x:m.pos.x,y:m.pos.y+.6,z:m.pos.z},loc:1,v:.7});}}
