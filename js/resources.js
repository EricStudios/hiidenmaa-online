/* Hiidenmaa – resources.js
   Kerättävät resurssit: puut, kivet, malmit, poimittavat; sijoittelu ja uusiutuminen */
'use strict';
// v2.20: kohteiden kallistus rinteessä (setNodeMatrix) – määritelty heti alussa, koska kohteet luodaan tiedoston ylimmällä tasolla
/* v4.93 KIVEN OSUMAMUOTO (collision.js colR/colTop, KORJAUKSET 384): lasketaan perusmallista NGEO ja kiven omasta matriisista vasta, kun joku on lähellä. ROCK_R = suurin mahdollinen säde (ruudukko), ROCK_TOP = korkein kohta,
   ROCK_H = korkeustasoja. rockVar = jokaisen kiven oma leveys, korkeus ja syvyys tunnisteesta (kaikilla grafiikoilla ja kaikilla pelaajilla sama; ennen vain Mega-varjostin muutti muotoa). Ei satunnaislukuja, ei SET-arvoja. */
const ROCK_R=1.72,ROCK_TOP=1.85,ROCK_H=24,SHG={},ROCK_V=[.08,.1,.08];
function rockVar(n){let h=Math.imul((n.id|0)+331,2654435761);const f=()=>{h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;return (h>>>0)/4294967296*2-1;};return n._rv||(n._rv=[1+f()*ROCK_V[0],1+f()*ROCK_V[1],1+f()*ROCK_V[2]]);}
function rockCol(n){const c=addCircle(n.x,n.z,ROCK_R*n.s,n.y-1,n.y+ROCK_TOP*n.s,n);c.ground=1;c.sh={H:ROCK_H,T:null,y0:0,dy:1};return c;}
function nodeShape(c){const n=c.owner,s=c.sh,H=s.H,G=SHG[n.type]||(SHG[n.type]=(NGEO[n.type].index?NGEO[n.type].toNonIndexed():NGEO[n.type]).attributes.position.array),E=nodeMat(n,true).elements,V=new Float32Array(G.length),T=new Float32Array(RS_N*H);
  let y0=1e9,y1=-1e9,rm=0;for(let i=0;i<G.length;i+=3){const x=G[i],y=G[i+1],z=G[i+2];V[i]=E[0]*x+E[4]*y+E[8]*z+E[12]-c.x;const Y=V[i+1]=E[1]*x+E[5]*y+E[9]*z+E[13];V[i+2]=E[2]*x+E[6]*y+E[10]*z+E[14]-c.z;if(Y<y0)y0=Y;if(Y>y1)y1=Y;}
  const dy=(y1-y0)/(H-1),q=TAU/RS_N,put=(x,z,k)=>{const r=Math.hypot(x,z);let w=Math.atan2(z,x)/q;if(w<0)w+=RS_N;const i=Math.floor(w)%RS_N,j=(i+1)%RS_N;if(r>T[i*H+k])T[i*H+k]=r;if(r>T[j*H+k])T[j*H+k]=r;if(r>rm)rm=r;};   /* kulmat eivät jää kahden suunnan väliin */
  for(let i=0;i<V.length;i+=3){const k=(V[i+1]-y0)/dy,k0=Math.floor(k);put(V[i],V[i+2],k0);if(k0<H-1&&k-k0>.02)put(V[i],V[i+2],k0+1);}
  for(let t=0;t<V.length;t+=9){const a=Math.min(V[t+1],V[t+4],V[t+7]),b=Math.max(V[t+1],V[t+4],V[t+7]);
    for(let k=Math.max(0,Math.ceil((a-y0)/dy));k<H&&y0+k*dy<=b;k++){const y=y0+k*dy;let m=0,ax=0,az=0,bx=0,bz=0;   /* kolmion leikkaus korkeudella y = jana A–B */
      for(let e=0;e<3;e++){const i=t+e*3,j=t+(e+1)%3*3,ya=V[i+1],yb=V[j+1];if((ya<y)===(yb<y))continue;const u=(y-ya)/(yb-ya),x=V[i]+(V[j]-V[i])*u,z=V[i+2]+(V[j+2]-V[i+2])*u;if(m++){bx=x;bz=z;}else{ax=x;az=z;}}
      if(m<2)continue;put(ax,az,k);put(bx,bz,k);let w0=Math.atan2(az,ax),d=Math.atan2(bz,bx)-w0;d-=Math.round(d/TAU)*TAU;if(d<0){w0+=d;d=-d;}const vx=bx-ax,vz=bz-az;
      for(let i=Math.ceil(w0/q-1e-6);i*q<=w0+d+1e-6;i++){const cx=Math.cos(i*q),cz=Math.sin(i*q),D=vx*cz-vz*cx;if(Math.abs(D)<1e-9)continue;const u=clamp((az*cx-ax*cz)/D,0,1),r=(ax+vx*u)*cx+(az+vz*u)*cz,o=(((i%RS_N)+RS_N)%RS_N)*H+k;if(r>T[o]){T[o]=r;if(r>rm)rm=r;}}}}
  s.y0=y0;s.dy=dy;s.T=T;s.V=V;c.maxY=y1;c.minY=Math.min(n.y-1,y0);c.rm=rm;}
/* etäisyys keskeltä pintaan pelaajan suunnassa (louhinnan ulottuma): kivelle näkyvä pinta, muille ennallaan */
function nodeRad(n,x,z){if(n.isLog)return n.rad;const c=n.col;return c&&c.sh?Math.max(n.def.r*n.s,colR(c,x-n.x,z-n.z,n.y,n.y+1.8)):n.def.r*n.s;}
const _ndQ=new THREE.Quaternion(),_ndS=new THREE.Vector3(),_ndP=new THREE.Vector3(),_ndE=new THREE.Euler(),_ndM=new THREE.Matrix4();   /* omat apumuuttujat: osumamuoto voidaan laskea kesken muun koodin */
const NTILT={rock:1,pick:1,deco:.8},_gtU=new THREE.Vector3(0,1,0),_gtN=new THREE.Vector3(),_gtQ=new THREE.Quaternion();

/* ---------------- SCENERY (resource nodes) ---------------- */
const rng=mulberry32(seedMix(20261003));   // v2.69 kasvillisuus maailman seedin mukaan (SEED 0 = vanha)
const NODE={
  kuusi:{kind:'tree',hp:30,drops:[['puu',3,5],['pihka',0,1]],r:.38,respawn:1500},
  koivu:{kind:'tree',hp:24,drops:[['puu',3,4]],r:.3,respawn:1500},
  kelo:{kind:'tree',hp:18,drops:[['puu',2,3]],r:.32,respawn:1500},
  manty:{kind:'tree',hp:28,drops:[['puu',4,6],['pihka',0,2]],r:.36,respawn:1500},
  aarnipuu:{kind:'tree',hp:220,drops:[['pihka',1,2]],r:.66,cr:1.15,respawn:3000,tier:3},   // v2.25 cr: törmäyssäde (runko 1,3 m laatikko: kulmat 0,92, juuret 1,1) – ennen pelaaja meni osin rungon sisään
  pensas:{kind:'deco',r:0},
  lampare:{kind:'deco',r:0},
  tukki:{kind:'log',hp:20,drops:[['puu',3,4]],r:0},
  lohkare:{kind:'rock',hp:45,drops:[['kivi',5,8]],r:1.05,respawn:1800,tier:1},
  kuparisuoni:{kind:'rock',hp:70,drops:[['malmi',3,5],['kivi',1,3]],r:1.1,respawn:2400,tier:1},
  rautasuoni:{kind:'rock',hp:120,drops:[['rautamalmi',2,4],['kivi',1,2]],r:1.15,respawn:3600,tier:2},
  oksa:{kind:'pick',item:'puu',n:[1,1],respawn:300,label:'Oksa'},
  hiekkakasa:{kind:'pick',item:'hiekka',n:[2,3],respawn:1200,label:'Hiekkakasa'},   // v2.07: harvinainen rannoilla (5–10 / kartta), uusiutuu 20 min
  kivikasa:{kind:'pick',item:'kivi',n:[1,1],respawn:300,label:'Kivi'},
  piikivi:{kind:'pick',item:'piikivi',n:[1,2],respawn:420,label:'Piikivi'},
  marjat:{kind:'pick',item:'marjat',n:[2,3],respawn:480,label:'Puolukkamätäs'},
  sieni:{kind:'pick',item:'sieni',n:[1,1],respawn:480,label:'Herkkutatti'},
  villikaura:{kind:'pick',item:'villikaura',n:[2,3],respawn:600,label:'Villikaura'},   // v3.02 niityt ja koivulehdot (oma satunnaislähde)
};
// Aarnipuu: paksu runko ja kerroksittain leveät havuoksat, jotka roikkuvat alaspäin; alimmat
// oksat ulottuvat ~3 m korkeuteen, joten niiden alla voi kävellä.
function aarniGeo(tipSeg=5){const P=[],r=mulberry32(4242);   /* v2.41 tipSeg: oksien kärkikartioiden sivut (kauko- ja varjomallissa vähemmän) */
  P.push(part(new THREE.BoxGeometry(1.3,21,1.3),0x4a3524,0,10.5,0));
  P.push(part(new THREE.BoxGeometry(2.2,1.4,.6),0x3e2c1e,0,.6,0,0,.4),part(new THREE.BoxGeometry(.6,1.4,2.2),0x3e2c1e,0,.6,0,0,.4));
  const tiers=[[5.8,6.2,8],[8,5.6,8],[10.2,4.8,7],[12.4,4,7],[14.6,3.2,6],[16.6,2.4,5],[18.4,1.6,4]];
  tiers.forEach(([y,len,n],ti)=>{for(let i=0;i<n;i++){const a=i/n*TAU+ti*.37+r()*.2,c=Math.cos(a),s=Math.sin(a),droop=.28+r()*.12,col=[0x1c3a22,0x22432a,0x1a3520,0x274b2e][(i+ti)%4];
    // oksa: kaltevasti alaspäin (paikallinen +x ulos), havukerros oksan päällä ja roikkuva kärki
    const bx0=Math.cos(droop)*len/2,by0=-Math.sin(droop)*len/2;
    P.push(part(new THREE.BoxGeometry(len*1.02,.35,len*.42),col,c*bx0,y+by0+.18,-s*bx0,0,a,-droop));
    const tx=Math.cos(droop)*len,ty=-Math.sin(droop)*len;P.push(part(new THREE.ConeGeometry(len*.2,len*.35,tipSeg),col,c*tx,y+ty-len*.1,-s*tx,Math.PI,0,0));}});
  P.push(part(new THREE.ConeGeometry(1.4,3.4,7),0x274b2e,0,21.5,0));
  return mergeParts(P);}
// Koivun oksat: sama asettelu pystyssä olevassa puussa ja kaatuvassa puussa (fallTree), joten kaatuessa irtoavat oksat ovat
// samat, jotka näkyivät pystypuussa. Rivi: [korkeus, kulma, pituus, kallistus ylöspäin] (koko s=1, ennen puun omaa kiertoa).
const TREE_BR={koivu:[[1.7,.3,1.45,.62],[2.15,2.4,1.6,.58],[2.6,4.3,1.5,.66],[3.0,1.3,1.35,.72],[3.4,3.4,1.25,.78],[3.8,5.4,1.1,.85],[2.35,5.9,1.0,.7]]},BR_COL={koivu:[0x4f4237,0x7aa641]};
/* v2.41 mode: 0 = täysi, 1 = ilman ohuita oksalaatikoita (kaukomalli), 2 = lehtitupsut oktaedreina ilman oksia (yksinkertainen varjo) */
function brParts(type,mode=0){const P=[],[bc,lc]=BR_COL[type];for(const [h,phi,L,t] of TREE_BR[type]){const c=Math.cos(t),s=Math.sin(t),cp=Math.cos(phi),sp=Math.sin(phi),x0=.12*cp,z0=-.12*sp;
  if(!mode)P.push(part(new THREE.BoxGeometry(L,.09,.09),bc,x0+L/2*c*cp,h+L/2*s,z0-L/2*c*sp,0,phi,t));
  P.push(part(mode===2?new THREE.OctahedronGeometry(L*.3,0):new THREE.IcosahedronGeometry(L*.3,0),lc,x0+L*.85*c*cp,h+L*.85*s,z0-L*.85*c*sp));}return P;}
// Runko jaettu 12 korkeussegmenttiin: huojunta (swH = max(0, y − 1,5)) ei ole lineaarinen, joten yksiosainen runko taipui eri tavalla
// kuin sen päällä olevat mustat täplät (täplät näyttivät pysyvän paikallaan). Segmentoitu runko seuraa samaa käyrää kuin täplät.
/* v4.71 käyttäjä: mustat palkit pois → tuohen kuvio tekstuurina (BIRCH), piirtyy vain rungon väriin 0xe9e6dc */
const koivuBase=(seg=12)=>[part(new THREE.BoxGeometry(.32,4.6,.32,1,seg,1),0xe9e6dc,0,2.3,0),part(new THREE.IcosahedronGeometry(1.7,0),0x7aa641,0,4.7,0),part(new THREE.IcosahedronGeometry(1.2,0),0x8bb84c,.6,5.5,.3)];
/* v2.41 mänty: seg = rungon korkeusjaot (huojunta lähellä), oct = latvatupsut oktaedreina (yksinkertainen varjo) */
function mantyGeo(seg=1,oct=false){const ico=(r)=>oct?new THREE.OctahedronGeometry(r,0):new THREE.IcosahedronGeometry(r,0),a=seg>1?4:1,b=seg>1?10:1;
  return mergeParts([part(new THREE.BoxGeometry(.36,2.6,.36,1,a,1),0x6e5a4a,0,1.3,0),part(new THREE.BoxGeometry(.32,4.4,.32,1,b,1),0xa8643a,0,4.8,0),
    part(new THREE.BoxGeometry(.12,1.2,.12),0xa8643a,.45,6.2,0,0,0,-.9),part(new THREE.BoxGeometry(.12,1,.12),0xa8643a,-.4,6.7,.2,0,0,.9),
    part(ico(1.25),0x2f5530,0,7.3,0,0,0,0,1.3,.55,1.2),part(ico(.95),0x386236,.9,6.6,.2,0,0,0,1.2,.5,1),
    part(ico(.9),0x2a4d2c,-.8,7,-.3,0,0,0,1.2,.5,1.1),part(ico(.7),0x386236,.1,8,.1,0,0,0,1.1,.6,1)]);}
const NGEO={
  kuusi:mergeParts([part(new THREE.BoxGeometry(.4,2.2,.4),0x5a3a22,0,1.1,0),part(new THREE.ConeGeometry(1.7,2.5,7),0x2e5a2e,0,2.7,0),part(new THREE.ConeGeometry(1.3,2.1,7),0x356836,0,3.9,0),part(new THREE.ConeGeometry(.85,1.7,7),0x3b7440,0,5,0)]),
  koivu:mergeParts([...koivuBase(),...brParts('koivu')]),
  kelo:mergeParts([part(new THREE.BoxGeometry(.36,4.2,.36),0x6d665c,0,2.1,0),part(new THREE.BoxGeometry(.16,1.4,.16),0x6d665c,.5,3,0,0,0,-.8),part(new THREE.BoxGeometry(.14,1.1,.14),0x6d665c,-.4,3.6,.1,0,0,.9)]),
  // v0.82 mänty (Jäkäläkangas): pitkä punaruskea runko (alaosa harmaampi), latvus vain ylhäällä litteinä havutupsuina
  manty:mantyGeo(4),
  aarnipuu:aarniGeo(),
  lampare:mergeParts([part(new THREE.CylinderGeometry(1.1,1.1,.12,9),0x141b16,0,-.03,0,0,0,0,1,1,.7),part(new THREE.CylinderGeometry(.7,.7,.13,8),0x1b2620,.45,-.02,.25)]),  // suon lätäkkö (painuu maahan)
  pensas:mergeParts([part(new THREE.IcosahedronGeometry(.9,0),0x2a4a2a,0,.55,0,0,0,0,1.3,.75,1.2),part(new THREE.IcosahedronGeometry(.65,0),0x335a30,.7,.45,.3,0,0,0,1,.8,1),part(new THREE.IcosahedronGeometry(.6,0),0x24412a,-.6,.4,-.35,0,0,0,1.1,.7,1)]),
  lohkare:mergeParts([part(new THREE.IcosahedronGeometry(1.2,0),0x85837d,0,.55,0,0,0,0,1,.75,1),part(new THREE.IcosahedronGeometry(.7,0),0x77756f,.7,.35,.3)]),
  kuparisuoni:mergeParts([part(new THREE.IcosahedronGeometry(1.25,0),0x66605a,0,.6,0,0,0,0,1,.8,1),part(new THREE.BoxGeometry(.3,.3,.3),0xd9874a,.6,.9,.6,.5,.5),part(new THREE.BoxGeometry(.28,.28,.28),0xd9874a,-.7,.6,.5,.3,.8),part(new THREE.BoxGeometry(.25,.25,.25),0xe39a5a,.1,1.3,-.5,.2,.4),part(new THREE.BoxGeometry(.3,.3,.3),0xd9874a,-.3,.8,-.8)]),
  rautasuoni:mergeParts([part(new THREE.IcosahedronGeometry(1.3,0),0x4f4a47,0,.6,0,0,0,0,1,.8,1),part(new THREE.BoxGeometry(.32,.32,.32),0x8a4f3c,.6,.9,.6,.5,.5),part(new THREE.BoxGeometry(.3,.3,.3),0x9a5c46,-.7,.6,.5,.3,.8),part(new THREE.BoxGeometry(.26,.26,.26),0x7d4636,.1,1.3,-.5,.2,.4),part(new THREE.BoxGeometry(.3,.3,.3),0x8a4f3c,-.3,.8,-.8)]),
  hiekkakasa:mergeParts([part(new THREE.SphereGeometry(.55,10,6,0,TAU,0,Math.PI/2),0xbf9f5e,0,-.02,0,0,0,0,1,.55,1),part(new THREE.SphereGeometry(.32,8,5,0,TAU,0,Math.PI/2),0xcdb06c,.38,-.02,.2,0,0,0,1,.6,1),part(new THREE.SphereGeometry(.22,8,5,0,TAU,0,Math.PI/2),0xcbb37a,-.3,-.02,-.25,0,0,0,1,.5,1),part(new THREE.BoxGeometry(.06,.04,.04),0xf2ecdf,.1,.28,.05,0,.6)]),   // v2.07 hiekkakasa (kasa + pikkukasat + simpukka)
  oksa:mergeParts([part(new THREE.BoxGeometry(.08,.08,1),0x6b4527,0,.05,0),part(new THREE.BoxGeometry(.05,.05,.4),0x6b4527,.12,.05,.2,0,.8)]),
  kivikasa:mergeParts([part(new THREE.IcosahedronGeometry(.22,0),0x8f8d86,0,.12,0),part(new THREE.IcosahedronGeometry(.15,0),0x7a7872,.25,.08,.1)]),
  piikivi:mergeParts([part(new THREE.TetrahedronGeometry(.22,0),0x40464f,0,.12,0),part(new THREE.TetrahedronGeometry(.16,0),0x50565f,.22,.08,-.1)]),
  marjat:mergeParts([part(new THREE.IcosahedronGeometry(.5,0),0x3f6a2c,0,.35,0,0,0,0,1,.7,1),part(new THREE.BoxGeometry(.1,.1,.1),0xc8263a,.3,.5,.2),part(new THREE.BoxGeometry(.1,.1,.1),0xc8263a,-.25,.45,.25),part(new THREE.BoxGeometry(.1,.1,.1),0xc8263a,.05,.62,-.25),part(new THREE.BoxGeometry(.1,.1,.1),0xc8263a,-.3,.4,-.2)]),
  sieni:mergeParts([part(new THREE.BoxGeometry(.12,.25,.12),0xefe6d2,0,.12,0),part(new THREE.ConeGeometry(.24,.18,6),0x9b6a3a,0,.3,0)]),
  villikaura:(()=>{const r=mulberry32(7741),P=[];   /* v3.06 (käyttäjä): vaaleampi ja tunnistettava kauratupsu – oljenkeltaiset korret, riippuvat tähkylät, lehdet tyvellä */
    for(let i=0;i<7;i++){const a=i/7*TAU+r()*.5,d=.04+r()*.1,x=Math.cos(a)*d,z=Math.sin(a)*d,h=.62+r()*.36,lz=(r()-.5)*.36,lx=(r()-.5)*.3,tx=x-Math.sin(lz)*h,ty=Math.cos(lz)*Math.cos(lx)*h,tz=z+Math.sin(lx)*h;
      P.push(part(new THREE.BoxGeometry(.018,h,.018),0xcdbd7a,x-Math.sin(lz)*h/2,h/2,z+Math.sin(lx)*h/2,lx,0,lz));
      for(let k=0;k<5;k++){const sa=a+k*1.3+r(),sr=.025+k*.012,sy=ty-.02-k*.035;P.push(part(new THREE.ConeGeometry(.018,.1,4),k%2?0xf0e3b4:0xe4d39a,tx+Math.cos(sa)*sr,sy-.04,tz+Math.sin(sa)*sr,Math.PI+.35*Math.cos(sa),0,.35*Math.sin(sa)));}}
    for(let i=0;i<4;i++){const a=i/4*TAU+.4;P.push(part(new THREE.BoxGeometry(.035,.32,.006),0xa9b064,Math.cos(a)*.05,.15,Math.sin(a)*.05,Math.sin(a)*.45,a,-Math.cos(a)*.45));}
    return mergeParts(P);})(),
};
// Kaatuvan puun runko ilman irtoavia oksia (oksat lisätään erikseen, jotta ne voivat irrota)
const NGEO_FALL={koivu:mergeParts(koivuBase())};
/* v2.41 OPTIMOINTI. NGEO_LOW = kaukomalli (ruudut, joiden lähin reuna on yli SET.treeLod m päässä): sama muoto ja värit, vain rungon
   huojuntajaot ja ohuet oksalaatikot pois (koivu 388 → 216 kolmiota, mänty 224 → 128), aarnipuun oksankärjet 3-sivuisina.
   NGEO_SHF = yksinkertainen varjomalli (varjokameran alueella yli SET.shLod m päässä pelaajasta): koivu 108, mänty 80, kuusi 42 kolmiota. */
const NGEO_LOW={koivu:mergeParts([...koivuBase(1),...brParts('koivu',1)]),manty:mantyGeo(1),aarnipuu:aarniGeo(3)};
const NGEO_SHF={koivu:mergeParts([...koivuBase(1),...brParts('koivu',2)]),manty:mantyGeo(1,true),aarnipuu:aarniGeo(3),
  kuusi:mergeParts([part(new THREE.BoxGeometry(.4,2.2,.4),0x5a3a22,0,1.1,0),part(new THREE.ConeGeometry(1.7,2.5,5),0x2e5a2e,0,2.7,0),part(new THREE.ConeGeometry(1.3,2.1,5),0x356836,0,3.9,0),part(new THREE.ConeGeometry(.85,1.7,5),0x3b7440,0,5,0)])};
const nodes=[]; const nodeIM={};
// Puiden latvat huojuvat tuulessa (vahvemmin tuulisella säällä ja myrskyssä).
let grassDirty=true;   // v1.00 ruoho rakennetaan uudelleen (määritelty ennen mudFlushia, ks. KORJAUKSET 1)
const SWAY={uTime:{value:0},uWind:{value:.15},uWDir:{value:new V3(0,0,1)},uLean:{value:0}}; // uWDir/uLean: tuulen suunta ja kallistus (v0.84)
/* v4.71 TUOHI: yksi 64 × 128 px kuvio (vaakajuovat, oksanarvet, hento pystysävy) koivun rungolle, tyvi tummuu. Yksi luku per pikseli vain koivun rungossa (kärkiväri tunnistaa);
   sama kuvio kaatuvassa puussa (barkMat) ja tukissa (logMatOf, map). Mega-malleilla oma kaarna → BIRCH.u.uBk 0 (settings.js applyGfx). */
const BIRCH={tex:null,W:64,H:128,u:{tBirch:{value:null},uBk:{value:1}}};
{const W=BIRCH.W,H=BIRCH.H,D=new Uint8Array(W*H*4),q=mulberry32(4711),A=new Float32Array(W*H).fill(1),put=(x,y,v)=>{const i=((y%H)+H)%H*W+((x%W)+W)%W;if(v<A[i])A[i]=v;};
 for(let x=0;x<W;x++){const v=.95+q()*.05;for(let y=0;y<H;y++)A[y*W+x]=v-(q()<.12?.04:0);}
 const dash=(x,y,w,h,v)=>{for(let i=0;i<w;i++){const t=Math.abs(i/(w-1||1)*2-1),hh=h*(1-t*t*.85)*(.75+q()*.5);for(let j=0;j<Math.max(1,Math.round(hh));j++)put(x+i,y+j-(hh/2|0),t>.86?v+.35:v+q()*.08);}};
 for(let i=0;i<34;i++)dash(q()*W|0,q()*H|0,4+q()*9|0,1,.42+q()*.25);for(let i=0;i<13;i++)dash(q()*W|0,(i+q()*.7)*H/13|0,12+q()*22|0,2+q()*2.2,.14+q()*.08);
 for(const [x,y] of [[14,30],[46,92]])for(let i=-9;i<=9;i++){const a=Math.abs(i),y0=Math.round(a*.75);for(let j=-1;j<=(a<4?4-a:1);j++)put(x+i,y-y0+j,.13+q()*.07);}
 for(let i=0;i<W*H;i++){const v=A[i];D[i*4]=255*v;D[i*4+1]=255*Math.min(1,v*.995);D[i*4+2]=255*Math.min(1,v*(v<.6?.94:.985));D[i*4+3]=255;}
 for(let y=0;y<4;y++)for(let x=0;x<4;x++)for(let c=0;c<3;c++)D[(y*W+x)*4+c]=246;   /* tukin päät: tasainen kohta */
 const t=BIRCH.tex=new THREE.DataTexture(D,W,H,THREE.RGBAFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;BIRCH.u.tBirch.value=t;}
function birchInj(sh){sh.uniforms.tBirch=BIRCH.u.tBirch;sh.uniforms.uBk=BIRCH.u.uBk;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec4 vBi;varying vec2 vBo;').replace('#include <begin_vertex>',`#include <begin_vertex>
  vec3 biN=abs(normal);vBi=vec4(biN.x>biN.z?position.z:position.x,position.y,biN.x>biN.z?.37:0.,color.b>.75&&abs(color.r-color.g-.0118)<.004&&abs(color.r-color.b-.051)<.006&&biN.y<.5?1.:0.);   /* mergeParts vaihtelee kirkkautta, sävyero pysyy */
  #ifdef USE_INSTANCING
  vBo=fract(instanceMatrix[3].xz*.37);
  #else
  vBo=vec2(0.);
  #endif`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tBirch;uniform float uBk;varying vec4 vBi;varying vec2 vBo;').replace('#include <color_fragment>',`#include <color_fragment>
  if(vBi.w>.99&&uBk>.5){vec3 biT=texture2D(tBirch,vec2(vBi.x*2.6+vBi.z+vBo.x,vBi.y*.72+vBi.z+vBo.y)).rgb;float biB=1.-smoothstep(.1,1.,vBi.y+(biT.g-.8)*.5);diffuseColor.rgb*=biT*mix(1.,.3,biB*.85);}`);}
const barkMat=vcMat.clone();barkMat.onBeforeCompile=sh=>birchInj(sh);   /* kaatuva koivu (state.js fallTree) */
const treeMat=vcMat.clone();
treeMat.onBeforeCompile=sh=>{birchInj(sh);sh.uniforms.uTime=SWAY.uTime;sh.uniforms.uWind=SWAY.uWind;sh.uniforms.uWDir=SWAY.uWDir;sh.uniforms.uLean=SWAY.uLean;
  sh.vertexShader='uniform float uTime;uniform float uWind;uniform vec3 uWDir;uniform float uLean;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  #ifdef USE_INSTANCING
  float swPh=instanceMatrix[3].x*.13+instanceMatrix[3].z*.11;
  #else
  float swPh=0.;
  #endif
  float swH=max(0.,position.y-1.5);
  transformed.x+=sin(uTime*1.7+swPh)*uWind*swH*.05;transformed.z+=cos(uTime*1.3+swPh)*uWind*swH*.035;
  // v0.84: kallistus tuulen suuntaan (maailman suunta muunnetaan instanssin paikalliseen kiertoon) + sykkivä puuska tuulen suunnassa.
  #ifdef USE_INSTANCING
  mat3 swM=mat3(instanceMatrix);vec3 swL=vec3(dot(swM[0],uWDir),dot(swM[1],uWDir),dot(swM[2],uWDir));swL/=max(length(swL),1e-4);
  #else
  vec3 swL=uWDir;
  #endif
  float swLean=uLean*swH*min(swH,5.)*.016*(1.+.35*sin(uTime*1.9+swPh));transformed.x+=swL.x*swLean;transformed.z+=swL.z*swLean;`);};
// Puiden korkeus kertoimella s=1 (tukkien pituutta varten).
const TREE_H={kuusi:5.8,koivu:6.2,kelo:4.8,manty:8.4,aarnipuu:21};
const POOL={kuusi:400,koivu:400,manty:200,aarnipuu:60,marjat:150,sieni:150,villikaura:150}; // varapaikat istutetuille (v3.06 farm.js: puut + marjat, sienet, kaura)
const treeS=()=>.6+Math.pow(rng(),1.6)*1.4;   // puun koko .6–2.0, pienet yleisimpiä
let nodeIdN=0,nodeIdX=0;
/* v3.03 (KORJAUKSET 77): uusien solmutyyppien (villikaura v3.02) id:t omalta alueeltaan NODE_ID_X+, jotta vanhojen tallennusten id:t (kaadetut, siirretyt,
   kasvaneet puut = perussolmujen jälkeen numeroidut) eivät siirry. */
const NODE_ID_X=1e6,NODE_ID_XT=new Set(['villikaura']);
const VK_REG=[],VK_N=3,VK_PER=26,VK_R=26*WS;   // v3.06 villikauran kasvualueet (kartalla vihjeenä ei näytetä – löydettävä)
const CHN=10,CHS=HALF*2/CHN,CHUNK_IMS=[];
const VIS_R={tree:130,rock:110,pick:60,deco:55}; // näkyvyysetäisyys lajeittain (sumu peittää kauempana)
function chunkOf(x,z){return clamp(Math.floor((z+HALF)/CHS),0,CHN-1)*CHN+clamp(Math.floor((x+HALF)/CHS),0,CHN-1);}
/* v2.69 seedin kasvillisuustiheys: pehmeä kohina (metsiköt ja aukeat) kertoo puiden todennäköisyyden 0,55–1,45; SEED 0 → 1 (vanha). */
const VEG_O=SEED?[(SEED%997)*1.37+11,(SEED%613)*2.11-7]:null;
function vegDens(x,z){return VEG_O?.55+.9*fbm(x*.018+VEG_O[0],z*.018+VEG_O[1],2):1;}
(function placeNodes(){
  const tmp={};for(const k in NGEO)tmp[k]=[];
  const add=(type,x,z,s=1,rot)=>{const y=terrainH(x,z);tmp[type].push({type,x,z,y,s,rot:rot??rng()*TAU});};
  const clear=(x,z)=>{for(const k in LOC){const L=LOC[k];if(dist2(x,z,L.x,L.z)<(k==='spawn'?14*14:(k.startsWith('rune')?4*4:20*20)))return false;}return true;};
  const E=HALF-4;
  for(let x=-E;x<E;x+=3.6)for(let z=-E;z<E;z+=3.6){
    const px=x+(rng()-.5)*3,pz=z+(rng()-.5)*3,h=terrainH(px,pz);if(h<.8)continue;if(!clear(px,pz))continue;
    const b=biomeAt(px,pz,h),r=rng()/vegDens(px,pz);   /* v2.69 seedin metsiköt ja aukeat */
    if(b==='forest'){if(r<.6)add(rng()<.8?'kuusi':'koivu',px,pz,treeS());if(rng()<.04)add('pensas',px+(rng()-.5)*2.5,pz+(rng()-.5)*2.5,.6+rng()*.5);}
    else if(b==='aarni'){if(r<.085)add('aarnipuu',px,pz,.8+rng()*.35);else if(r<.14)add('kuusi',px,pz,.6+rng()*.4);if(rng()<.55)add('pensas',px+(rng()-.5)*2.5,pz+(rng()-.5)*2.5,.7+rng()*.7);}
    else if(b==='meadow'){if(r<.035)add('koivu',px,pz,treeS());}
    else if(b==='moor'){if(r<.05)add('kelo',px,pz,.8+rng()*.4);}
    else if(b==='mountain'){if(h<31&&r<.14)add('kuusi',px,pz,.6+rng()*.6);}
    // v0.82 uudet biomit
    else if(b==='koivu'){if(r<.3)add('koivu',px,pz,treeS());else if(r<.34)add('kuusi',px,pz,treeS());if(rng()<.06)add('pensas',px+(rng()-.5)*2.5,pz+(rng()-.5)*2.5,.5+rng()*.5);}
    else if(b==='suo'){if(r<.035)add('kelo',px,pz,.6+rng()*.4);else if(r<.09)add('koivu',px,pz,.45+rng()*.35);else if(r<.11)add('kuusi',px,pz,.5+rng()*.3);if(rng()<.22)add('lampare',px+(rng()-.5)*2,pz+(rng()-.5)*2,.6+rng()*.8);if(rng()<.14)add('pensas',px+(rng()-.5)*2.5,pz+(rng()-.5)*2.5,.4+rng()*.4);}
    else if(b==='kangas'){if(r<.2)add('manty',px,pz,.7+rng()*.6);else if(r<.23)add('kuusi',px,pz,.6+rng()*.4);}
    else if(b==='tunturi'){if(r<.05)add('koivu',px,pz,.32+rng()*.2);if(rng()<.1)add('pensas',px+(rng()-.5)*2.5,pz+(rng()-.5)*2.5,.3+rng()*.3);}
  }
  const AR=(HALF-10)*2;
  for(let i=0;i<2600*WS*WS;i++){
    const px=(rng()-.5)*AR,pz=(rng()-.5)*AR,h=terrainH(px,pz);if(h<-.2||!clear(px,pz)&&Math.hypot(px,pz)>16)continue;
    const b=biomeAt(px,pz,h),r=rng();
    if(h>.2&&h<2.4&&r<.5){add('piikivi',px,pz);continue;}
    if(h<1)continue;
    if(b==='meadow'){if(r<.22)add('oksa',px,pz);else if(r<.42)add('kivikasa',px,pz);else if(r<.56)add('marjat',px,pz);else if(r<.6)add('lohkare',px,pz,.8+rng()*.5);}
    else if(b==='forest'||b==='aarni'){if(r<.2)add('oksa',px,pz);else if(r<.3)add('kivikasa',px,pz);else if(r<.42)add('sieni',px,pz);else if(r<.5)add('marjat',px,pz);else if(r<.58)add('lohkare',px,pz,.8+rng()*.6);else if(r<.625)add('kuparisuoni',px,pz,.9+rng()*.3);}
    else if(b==='mountain'){if(r<.3)add('lohkare',px,pz,1+rng()*.8);else if(r<.38)add('kuparisuoni',px,pz,1);else if(r<.5)add('kivikasa',px,pz);}
    else if(b==='moor'){if(r<.15)add('kivikasa',px,pz);else if(r<.25)add('lohkare',px,pz,.8+rng()*.4);}
    else if(b==='koivu'){if(r<.2)add('oksa',px,pz);else if(r<.27)add('kivikasa',px,pz);else if(r<.4)add('marjat',px,pz);else if(r<.5)add('sieni',px,pz);}
    else if(b==='suo'){if(r<.1)add('oksa',px,pz);else if(r<.3)add('marjat',px,pz);else if(r<.38)add('sieni',px,pz);else if(r<.41)add('lohkare',px,pz,.6+rng()*.4);}
    else if(b==='kangas'){if(r<.14)add('oksa',px,pz);else if(r<.34)add('kivikasa',px,pz);else if(r<.44)add('piikivi',px,pz);else if(r<.52)add('lohkare',px,pz,.8+rng()*.5);else if(r<.55)add('kuparisuoni',px,pz,1);}
    else if(b==='tunturi'){if(r<.18)add('kivikasa',px,pz);else if(r<.3)add('marjat',px,pz);else if(r<.42)add('lohkare',px,pz,.8+rng()*.6);}
    else if(b==='rakka'){if(r<.38)add('lohkare',px,pz,.9+rng()*.9);else if(r<.5)add('kuparisuoni',px,pz,1);else if(r<.62)add('kivikasa',px,pz);}
  }
  // rautasuonet: harvinaisia (~25) korkealla vuorilla
  for(let i=0,c=0;i<40000&&c<25;i++){const px=(rng()-.5)*AR,pz=(rng()-.5)*AR,h=terrainH(px,pz);if(h<=22||biomeAt(px,pz,h)!=='mountain'||!clear(px,pz))continue;add('rautasuoni',px,pz,1+rng()*.25);c++;}
  // varmistetaan aloitusalueelle tarvikkeet
  const S0=LOC.spawn;
  for(let i=0;i<14;i++){const a=rng()*TAU,d=7+rng()*14;add(i%2?'oksa':'kivikasa',S0.x+Math.cos(a)*d,S0.z+Math.sin(a)*d);}
  for(let i=0;i<4;i++){const a=rng()*TAU,d=12+rng()*12;add('marjat',S0.x+Math.cos(a)*d,S0.z+Math.sin(a)*d);}
  // v2.07: hiekkakasat rannoille, 5–10 per kartta (oma satunnaislähde ja viimeisinä → muiden solmujen id:t ja sijainnit eivät muutu)
  {const rs=mulberry32(seedMix(4242+MAP_ID*97)),want=5+Math.floor(rs()*6),pts=[];
   for(let i=0;i<60000&&pts.length<want;i++){const px=(rs()-.5)*AR,pz=(rs()-.5)*AR,h=terrainH(px,pz);if(h<.15||h>1.05||biomeAt(px,pz,h)!=='beach'||!clear(px,pz))continue;
     if(pts.some(q=>dist2(q[0],q[1],px,pz)<60*60))continue;pts.push([px,pz]);add('hiekkakasa',px,pz,1.2+rs()*.35);}}
  // v3.02 villikaura, v3.06 käyttäjä: harvinaisempi ja vain seedin mukaan arvotuilla kasvualueilla (VK_REG: 3 aluetta niityllä, koivikossa tai metsässä,
  // ensimmäinen 70–170 m päässä aloituksesta), oma satunnaislähde ja viimeisenä (muut solmut eivät muutu)
  {const rs=mulberry32(seedMix(9311+MAP_ID*53)),ok=b=>b==='meadow'||b==='koivu'||b==='forest';let c=0;
   for(let i=0,tries=0;VK_REG.length<VK_N&&tries<4000;tries++){const near=!VK_REG.length,a=rs()*TAU,d=70+rs()*100,px=near?S0.x+Math.cos(a)*d:(rs()-.5)*AR*.9,pz=near?S0.z+Math.sin(a)*d:(rs()-.5)*AR*.9,h=terrainH(px,pz);
     if(h<1.5||!ok(biomeAt(px,pz,h))||VK_REG.some(q=>dist2(q.x,q.z,px,pz)<160*160))continue;VK_REG.push({x:px,z:pz,r:VK_R});i++;}
   for(const R of VK_REG)for(let i=0;i<900&&c<VK_PER*(VK_REG.indexOf(R)+1);i++){const a=rs()*TAU,d=Math.sqrt(rs())*R.r,px=R.x+Math.cos(a)*d,pz=R.z+Math.sin(a)*d,h=terrainH(px,pz);
     if(h<1||!ok(biomeAt(px,pz,h))||!clear(px,pz))continue;add('villikaura',px,pz,.9+rs()*.3,rs()*TAU);c++;}}
  // Instanssit jaetaan CHN×CHN ruutuun: jokaisella oma rajauspallo, joten näkymättömät ruudut karsitaan.
  for(const type in tmp){const per=new Map();for(const n of tmp[type]){const k=chunkOf(n.x,n.z);if(!per.has(k))per.set(k,[]);per.get(k).push(n);}
    const pool=POOL[type]||0;nodeIM[type]=[];
    for(let k=0;k<CHN*CHN;k++){const list=per.get(k)||[],extra=pool?Math.ceil(pool/(CHN*CHN))*2:0;if(!list.length&&!extra)continue;
      const im=makeChunkIM(type,k,list.length+extra);im.userData.used=list.length;im.userData.base=list.length;im.count=list.length;im.visible=list.length>0;
      list.forEach((n,i)=>{n.idx=i;n.im=im;initNode(n);});im.instanceMatrix.needsUpdate=true;}}
})();
function makeChunkIM(type,k,cap){const cx=k%CHN,cz=(k/CHN)|0,x0=-HALF+cx*CHS,z0=-HALF+cz*CHS;
  const geo=NGEO[type].clone();geo.boundingSphere=new THREE.Sphere(new V3(x0+CHS/2,10,z0+CHS/2),CHS*.71+30);
  const im=new THREE.InstancedMesh(geo,NODE[type].kind==='tree'?treeMat:vcMat,cap);im.castShadow=NODE[type].kind!=='pick'&&NODE[type].kind!=='deco';im.userData.cs0=im.castShadow;im.receiveShadow=true;
  im.userData.cx=x0+CHS/2;im.userData.cz=z0+CHS/2;im.userData.k=k;im.userData.chunk=true;im.userData.type=type;im.userData.vis=VIS_R[NODE[type].kind]||140;scene.add(im);nodeIM[type].push(im);CHUNK_IMS.push(im);
  /* v2.41 kaukomalli: oma InstancedMesh, joka jakaa saman instanceMatrix-puskurin (sijainnit, kaadot ja kasvatukset näkyvät molemmissa) */
  if(NGEO_LOW[type]){const lg=NGEO_LOW[type].clone();lg.boundingSphere=geo.boundingSphere.clone();const low=new THREE.InstancedMesh(lg,im.material,1);low.instanceMatrix=im.instanceMatrix;
    low.count=0;low.visible=false;low.castShadow=im.castShadow;low.receiveShadow=true;low.userData.lowOf=im;scene.add(low);im.userData.low=low;}
  return im;}
// Kaukaiset ruudut piiloon (sumu peittää ne joka tapauksessa).
// Staattiset kohteet (riimukivet, rauniot, portaalit, kumpu, löytöpaikat): piirtoetäisyyden (sumun) takana olevia ei piirretä.
// Keskipiste ja säde lasketaan kerran (userData.cs). Luolaston sisätilat näkyvät vain kun pelaaja on siellä.
let statT=0;const _sb=new THREE.Box3(),_sv=new THREE.Vector3(),DUN_ST_PAD=40;
function cullStatics(){const cx=camera.position.x,cz=camera.position.z,f=farVis()+30;
  for(const o of statics.children){let c=o.userData.cs;if(!c){if(o.isInstancedMesh){_sb.makeEmpty();for(let i=0;i<o.count;i++){o.getMatrixAt(i,_m4);_sb.expandByPoint(_sv.setFromMatrixPosition(_m4));}}else _sb.setFromObject(o);if(_sb.isEmpty()){o.userData.cs=c={x:o.position.x,z:o.position.z,r:1,dun:false};}else{_sb.getCenter(_sv);c=o.userData.cs={x:_sv.x,z:_sv.z,r:Math.min(400,_sb.getSize(_sv).length()/2),dun:_sb.min.y>DUN.y-5&&_sb.max.y<DUN.y+20&&Math.abs(_sb.min.x)>HALF+50};}}
    /* v4.18 SUORITUSKYKY: ulottuvuuksien rakenteet piirrettiin kaikki aina luolastossa (myös muiden, aiemmin käytyjen ulottuvuuksien ja oman kaukaiset
       osat). Nyt sama etäisyysraja kuin maailmassa + DUN_ST_PAD (sumu peittää; tarkistus 0,5 s välein). */
    const vis=o.userData.mg?false:c.dun?(P.inDun&&dist2(cx,cz,c.x,c.z)<(scene.fog.far+30+c.r+DUN_ST_PAD)**2):(!P.inDun&&dist2(cx,cz,c.x,c.z)<(f+c.r)*(f+c.r));if(o.visible!==vis)o.visible=vis;}}
let statDim='';   // v4.18 tila vaihtui (maailma/luolasto/ulottuvuus) → rakenteiden näkyvyys heti
function updateChunkVis(){{const dk=P.inDun?'d'+(P.realm||'b'):'w';if(dk!==statDim){statDim=dk;statT=0;}}statT-=1/30;if(statT<=0){statT=.5;cullStatics();mergeTick();if(typeof bmTick==='function')bmTick();}else if(bmDirty&&typeof bmTick==='function')bmTick();terrLodTick();if(FT_P.length)ftLodTick();
  const ie=typeof introEdgeOn==='function'&&introEdgeOn(),cx=ie?P.pos.x:camera.position.x,cz=ie?P.pos.z:camera.position.z,f=ie?1e4:scene.fog.far;   // v3.10 intron pilvimatto: raja pelaajan ympäriltä
  const lod=(+SET.treeLod||0)*mdlK(),h=CHS/2,dy=typeof introLight==='function'&&introLight()?Math.max(0,camera.position.y-P.pos.y):0,dy2=dy*dy;   // v3.10 intro: LOD 3D-etäisyydestä (yläkamerassa kevyt)
  for(const im of CHUNK_IMS){const R=NOPT.on?1e9:Math.min(f,im.userData.vis*RDK*(im.userData.vis<80?DETK:1))+CHS*.72,on=im.count>0&&!P.inDun&&dist2(cx,cz,im.userData.cx,im.userData.cz)<R*R;im.userData.on=on;if(im.userData.mf)continue;   /* v4.78 Mega: puut piirtää megaforest.js */
    const low=im.userData.low;if(!low){im.visible=on;continue;}
    /* v4.76 gF = Gigan oma kaukomalli valmiina (mega.js mgChunks) → ei tavallista kaukomallia */
    /* v2.41 LOD: koko ruutu kaukomalliin, kun sen lähin reuna on yli SET.treeLod m kamerasta (kaikki sen puut ovat vähintään niin kaukana) */
    const ex=Math.max(0,Math.abs(cx-im.userData.cx)-h),ez=Math.max(0,Math.abs(cz-im.userData.cz)-h),far=on&&lod>0&&!im.userData.gF&&ex*ex+ez*ez+dy2>lod*lod;
    im.visible=on&&!far;low.visible=far;low.count=im.count;}
  if(typeof shpTick==='function')shpTick();}
/* v1.44 (lista 4, kohta 30): KAUKAISEN MAASTON LOD (asetus terrLod). Kärjet pysyvät samoina (lapion muokkaukset toimivat), vain
   indeksipuskuri vaihtuu: kameran 100 m säteellä täysi 2 m ruudukko, kauempana 8 m lohkot (4×4 ruutua). Karkea lohko piirretään
   viuhkana kulmasta, ja tarkan naapurin puoleiselle sivulle otetaan kaikki reunakärjet → ei rakoja. Rakennetaan uudelleen, kun kamera
   liikkuu 24 m. */
const TL_FULL=terrainMesh.geometry.index,TL_B=4,TL_R=100;let tlOn=false,tlCx=1e9,tlCz=1e9,tlAttr=null;
function terrLodTick(){const g=terrainMesh.geometry;
  if(!SET.terrLod){if(tlOn){g.setIndex(TL_FULL);g.setDrawRange(0,Infinity);tlOn=false;}return;}
  const cx=camera.position.x,cz=camera.position.z;if(tlOn&&dist2(cx,cz,tlCx,tlCz)<24*24)return;tlCx=cx;tlCz=cz;
  if(!tlAttr)tlAttr=new THREE.BufferAttribute(new Uint32Array(GN*GN*6),1);const I=tlAttr.array,NB=Math.ceil(GN/TL_B);let k=0;
  const near=(bx,bz)=>{if(bx<0||bz<0||bx>=NB||bz>=NB)return false;const x=-HALF+(bx+.5)*TL_B*GS,z=-HALF+(bz+.5)*TL_B*GS;return dist2(x,z,cx,cz)<TL_R*TL_R;};
  const V=(ix,iz)=>iz*HN+ix;
  for(let bz=0;bz<NB;bz++)for(let bx=0;bx<NB;bx++){const x0=bx*TL_B,z0=bz*TL_B,x1=Math.min(GN,x0+TL_B),z1=Math.min(GN,z0+TL_B);
    if(near(bx,bz)){for(let iz=z0;iz<z1;iz++)for(let ix=x0;ix<x1;ix++){const a=V(ix,iz),b=a+HN,c=a+1,d=b+1;I[k++]=a;I[k++]=b;I[k++]=c;I[k++]=c;I[k++]=b;I[k++]=d;}continue;}
    // reuna kulmasta (x0,z0): +z (x=x0) → +x (z=z1) → −z (x=x1) → −x (z=z0)
    const pr=[];const W=near(bx-1,bz),N=near(bx,bz+1),E=near(bx+1,bz),S=near(bx,bz-1);
    for(let iz=z0;iz<z1;iz+=(W?1:z1-z0))pr.push([x0,iz]);
    for(let ix=x0;ix<x1;ix+=(N?1:x1-x0))pr.push([ix,z1]);
    for(let iz=z1;iz>z0;iz-=(E?1:z1-z0))pr.push([x1,iz]);
    for(let ix=x1;ix>x0;ix-=(S?1:x1-x0))pr.push([ix,z0]);
    const a=V(x0,z0);for(let i=1;i<pr.length-1;i++){const p=pr[i],q=pr[i+1];if((p[0]===x0&&q[0]===x0)||(p[1]===z0&&q[1]===z0))continue;I[k++]=a;I[k++]=V(p[0],p[1]);I[k++]=V(q[0],q[1]);}
    }
  tlAttr.needsUpdate=true;tlAttr.updateRange.offset=0;tlAttr.updateRange.count=k;if(!tlOn){g.setIndex(tlAttr);tlOn=true;}g.setDrawRange(0,k);}
/* v1.44 (kohta 30): STAATTISTEN KOHTEIDEN YHDISTÄMINEN (asetus mergeSt). Pinnan kohteet (riimukivet, rauniot, linnakkeet…) yhdistetään
   64 m ruuduittain ja materiaaleittain yhdeksi meshiksi → paljon vähemmän piirtokutsuja. Materiaali on sama olio, joten sen muutokset
   (hehku, läpinäkyvyys) näkyvät edelleen. Ei yhdistetä: luolaston sisätiloja, instanssimeshejä, liikkuvia osia (arkun kansi, liekit),
   läpinäkyviä. Alkuperäiset piilotetaan (ylin taso `userData.mg` → cullStatics). Uusia kohteita tultua yhdistetään uudelleen. */
let MERGED=[],MG_HID=[],mergeN=-1;
function unmergeStatics(){for(const m of MERGED){statics.remove(m);m.geometry.dispose();}MERGED=[];for(const o of MG_HID){if(o.parent===statics)o.userData.mg=false;else o.visible=true;}MG_HID=[];mergeN=-1;}
function mergeStatics(){unmergeStatics();cullStatics();statics.updateMatrixWorld(true);const G=new Map(),_n3=new THREE.Matrix3(),_v=new THREE.Vector3();
  for(const top of statics.children){if(top.isInstancedMesh||top.userData.noMerge)continue;const c=top.userData.cs;if(!c||c.dun)continue;
    let skip=false;top.traverse(o=>{if(o.userData.lid||o.userData.flame)skip=true;});if(skip)continue;
    top.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||o.material.transparent||!o.geometry.attributes.position)return;
      for(let q=o;q&&q!==top;q=q.parent)if(!q.visible)return;
      const m=o.material,uv=!!(m.map&&o.geometry.attributes.uv),col=!!(m.vertexColors&&o.geometry.attributes.color);if(!o.geometry.attributes.position.count)return;
      const key=[Math.floor(c.x/64),Math.floor(c.z/64),m.uuid,o.castShadow?1:0,o.receiveShadow?1:0,uv?1:0,col?1:0].join('|');
      let e=G.get(key);if(!e){e={m,cast:o.castShadow,recv:o.receiveShadow,uv,col,list:[]};G.set(key,e);}e.list.push({o,top});});}
  for(const e of G.values()){if(e.list.length<2)continue;let n=0;const gs=e.list.map(({o})=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;n+=g.attributes.position.count;return g;});
    const P3=new Float32Array(n*3),N3=new Float32Array(n*3),U2=e.uv?new Float32Array(n*2):null,C3=e.col?new Float32Array(n*3):null,K1=gs.some(g=>g.attributes.mgK)?new Float32Array(n):null;let off=0;
    e.list.forEach(({o},i)=>{if(K1&&gs[i].attributes.mgK)K1.set(gs[i].attributes.mgK.array,off);const g=gs[i],pa=g.attributes.position,na=g.attributes.normal,ua=g.attributes.uv,ca=g.attributes.color;_n3.getNormalMatrix(o.matrixWorld);
      for(let j=0;j<pa.count;j++){_v.fromBufferAttribute(pa,j).applyMatrix4(o.matrixWorld);P3.set([_v.x,_v.y,_v.z],(off+j)*3);
        if(na){_v.fromBufferAttribute(na,j).applyMatrix3(_n3).normalize();N3.set([_v.x,_v.y,_v.z],(off+j)*3);}
        if(U2&&ua){U2[(off+j)*2]=ua.getX(j);U2[(off+j)*2+1]=ua.getY(j);}if(C3&&ca){C3[(off+j)*3]=ca.getX(j);C3[(off+j)*3+1]=ca.getY(j);C3[(off+j)*3+2]=ca.getZ(j);}}
      off+=pa.count;if(g!==o.geometry)g.dispose();});
    const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P3,3));bg.setAttribute('normal',new THREE.BufferAttribute(N3,3));if(U2)bg.setAttribute('uv',new THREE.BufferAttribute(U2,2));if(C3)bg.setAttribute('color',new THREE.BufferAttribute(C3,3));if(K1)bg.setAttribute('mgL',new THREE.BufferAttribute(K1,1));
    bg.computeBoundingSphere();const mm=new THREE.Mesh(bg,e.m);mm.castShadow=e.cast;mm.receiveShadow=e.recv;mm.matrixAutoUpdate=false;mm.userData.merged=1;mm.raycast=()=>{};   /* v4.67 tähtäyksen säde osuu alkuperäisiin (piilossa, yhä staticsissa) – yhdistetty voi olla Mega-mallista tehty (KORJAUKSET 257) */statics.add(mm);MERGED.push(mm);
    for(const {o,top} of e.list){if(o===top){o.userData.mg=true;MG_HID.push(o);}else{o.visible=false;MG_HID.push(o);}}}
  cullStatics();mergeN=statics.children.length;}
/* v4.81 KORJAUKSET 331: yhdistetty kopio tehtiin ennen Gigan tarkennusta → rauniot jäivät laatikoiksi. Kun tarkennus on valmis (tai se otetaan pois), yhdistetään uudelleen tarkoista malleista. */
let mergeR='';const mergeSig=()=>typeof MEGA==='undefined'?'':MEGA.q.length?mergeR:[MEGA.lvl,MEGA.wv,MEGA.lvl?MEGA.refS|0:0,gigaOn('gigaObj')].join();
function mergeTick(){if(!SET.mergeSt){if(MERGED.length)unmergeStatics();return;}const s=mergeSig();if(statics.children.length!==mergeN||s!==mergeR){mergeR=s;mergeStatics();}}
function initNode(n){n.ox=n.x;n.oz=n.z;n.s0=n.s;n.id=NODE_ID_XT.has(n.type)?NODE_ID_X+(nodeIdX++):nodeIdN++;n.def=NODE[n.type];n.maxHp=(n.def.hp||1)*(n.def.kind==='tree'?n.s*n.s*1.2:1);n.hp=n.maxHp;n.alive=true;n.respawnAt=0;
  setNodeMatrix(n,true);
  if(n.def.kind==='tree')n.col=addCircle(n.x,n.z,(n.def.cr||n.def.r)*n.s,n.y-1,n.y+6*n.s,n);
  else if(n.def.kind==='rock')n.col=rockCol(n);
  nodes.push(n);}
/* v2.20: kohteet mukailevat maan muotoa. Kivet, malmit, poimittavat ja koristeet kallistuvat maan normaalin mukaan (pensas 80 %), jotta ne
   eivät jyrkillä rinteillä näytä vinoilta (pystyssä y-akselilla). Puut pysyvät pystyssä, mutta tyvi upotetaan rinteeseen (ei kellu alamäen
   puolella); kivet upotetaan hieman rinteen mukaan. NTILT = kallistuksen osuus lajeittain. */
function groundSlope(x,z){const e=.8;return [(terrainH(x+e,z)-terrainH(x-e,z))/(2*e),(terrainH(x,z+e)-terrainH(x,z-e))/(2*e)];}
function nodeMat(n,vis){const _q=_ndQ,_s=_ndS,_p=_ndP;_q.setFromEuler(_ndE.set(0,n.rot,0));_s.setScalar(vis?n.s:0.0001);const kd=n.def.kind;let sink=kd==='pick'||kd==='deco'?0:.05;
  if(!n.dun&&!n.isLog){const [gx,gz]=groundSlope(n.x,n.z),sl=Math.hypot(gx,gz),tk=NTILT[kd]||0;
    if(tk>0&&sl>.02){_gtN.set(-gx,1,-gz).normalize();if(tk<1)_gtN.lerp(_gtU,1-tk).normalize();_q.premultiply(_gtQ.setFromUnitVectors(_gtU,_gtN));}
    if(kd==='tree')sink+=Math.min(.6,sl*(n.def.r||.3)*n.s*1.3);else if(kd==='rock')sink+=Math.min(.4,sl*(n.def.r||1)*n.s*.25);}
  if(kd==='rock'&&vis){const v=rockVar(n);_s.set(n.s*v[0],n.s*v[1],n.s*v[2]);}
  _p.set(n.x,n.y-sink,n.z);return _ndM.compose(_p,_q,_s);}
function setNodeMatrix(n,vis){if(!n.im)return;n.im.setMatrixAt(n.idx,nodeMat(n,vis));n.im.instanceMatrix.needsUpdate=true;if(vis&&n.col&&n.col.sh)n.col.sh.T=null;}   /* maa muuttui → osumamuoto uudelleen samasta matriisista */
const NGRID=new Map();
function ngridAdd(n){const k=ck(Math.floor(n.x/CELL),Math.floor(n.z/CELL));let a=NGRID.get(k);if(!a)NGRID.set(k,a=[]);a.push(n);n.gk=[k];}
function ngridRemove(n){for(const k of n.gk||[]){const a=NGRID.get(k);if(a){const i=a.indexOf(n);if(i>=0)a.splice(i,1);}}n.gk=[];}
/* v2.92 käyttäjä: oksia ja irtokiviä maassa 20 % harvemmin. Solmut luodaan kuten ennen (tunnisteet ja tallennukset säilyvät), mutta
   THIN_K osuus niistä on pysyvästi poissa (n.thin: ei näy, ei uusiudu, ei tallennu, restoreNode pitää poissa). Valinta seedin ja tunnisteen mukaan. */
const THIN_K=.2,THIN_T=new Set(['oksa','kivikasa']);
function thinHash(id){let h=Math.imul((id|0)+977,2246822519)^Math.imul(((typeof SEED==='number'?SEED:0)|0)+13,3266489917);h^=h>>>15;h=Math.imul(h,668265263);h^=h>>>13;return (h>>>0)/4294967296;}
function thinNode(n){n.thin=1;n.alive=false;n.respawnAt=Infinity;setNodeMatrix(n,false);if(n.col)n.col.off=true;}
for(const n of nodes)if(THIN_T.has(n.type)&&thinHash(n.id)<THIN_K)thinNode(n);
/* v2.92 käyttäjä: puut antavat 10 % enemmän puuta (myös tervaspuu), pihkaa kaadosta 20 % epätodennäköisemmin (jokainen pihka 80 %). */
const WOOD_K=1.1,RESIN_DROP_K=.8;
/* v2.95 käyttäjä: pihkaa kaadosta vain lajin suurimmista puista (koko ≥ lajin FELL_BIG_Q-kvantiili), enintään 1 ja todennäköisyydellä FELL_RESIN_P. */
const FELL_BIG_Q=.75,FELL_RESIN_P=.25,FELL_BIG={};
function fellBigS(type){if(FELL_BIG[type]===undefined){const a=nodes.filter(n=>n.type===type).map(n=>n.s0||n.s).sort((x,y)=>x-y);FELL_BIG[type]=a.length?a[Math.min(a.length-1,Math.floor(a.length*FELL_BIG_Q))]:99;}return FELL_BIG[type];}
function fellResin(n){if(n.type==='aarnipuu'&&typeof RESIN_P_AARNI!=='undefined'&&resinHash(n.id)<RESIN_P_AARNI)return 3+Math.floor(Math.random()*3);   /* v3.08 pihkainen aarnipuu */return n.s>=fellBigS(n.type)&&Math.random()<FELL_RESIN_P?1:0;}
function dropScale(id,c){if(id==='puu'||id==='tervaspuu'){const x=c*WOOD_K;return Math.floor(x)+(Math.random()<x-Math.floor(x)?1:0);}if(id==='pihka'){let k=0;for(let i=0;i<c;i++)if(Math.random()<RESIN_DROP_K)k++;return k;}return c;}
nodes.forEach(ngridAdd);
// Etäisyys solmuun: tukeille janan lähin piste, muille keskipiste.
function nodeDist(n,x,z){if(!n.isLog)return Math.hypot(x-n.x,z-n.z);const dx=n.bx-n.ax,dz=n.bz-n.az,t=clamp(((x-n.ax)*dx+(z-n.az)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-(n.ax+dx*t),z-(n.az+dz*t));}
function nodesNear(x,z,r,out){out.length=0;const x0=Math.floor((x-r)/CELL),x1=Math.floor((x+r)/CELL),z0=Math.floor((z-r)/CELL),z1=Math.floor((z+r)/CELL);for(let gx=x0;gx<=x1;gx++)for(let gz=z0;gz<=z1;gz++){const a=NGRID.get(ck(gx,gz));if(a)for(const n of a)if(n.alive&&!out.includes(n)&&nodeDist(n,x,z)<r)out.push(n);}return out;}
/* v2.99 käyttäjä: kivet ja malmisuonet uusiutuvat samaan kohtaan aikaisintaan ORE_DAYS (5) vuorokauden kuluttua (n.respD, päivälaskuri dayN + dayT – nukkuminen
   kuluttaa vuorokauden), eivät rakennusten (nearBase: työpenkki, sänky, kaikki osat, leirit) eivätkä löytöpaikkojen (siteBlocked) lähelle.
   v3.06 UUSIUTUMINEN (käyttäjä):
   - kivet: kun 5 vrk on kulunut, arvotaan seuraavalla nukkumisella REGROW_K (20 %) – ei enää ajastettuna kesken päivän
   - KAIKKI poimittavat (PICK_FAR = kind 'pick': oksa, marjat, sieni, kivikasa, piikivi, hiekkakasa, villikaura): vain poimitut; aikaisintaan PICK_T (10 min)
     poiminnasta, pelaaja yli PICK_FAR_D (60 m) päässä ja arpa PICK_K (20 %) – tarkistus kerran minuutissa (pickFarTick) ja kerran nukkuessa
   - istutetut (n.planted) eivät uusiudu koskaan (farm.js) */
const ORE_DAYS=5,PICK_FAR=new Set(Object.keys(NODE).filter(k=>NODE[k].kind==='pick')),PICK_FAR_D=60,PICK_FAR_T=60,PICK_T=600,PICK_K=.2,REGROW_K=.2;
function rockReady(n){return n.respD==null?n.respawnAt<=playTime:dayN+dayT>=n.respD;}
function pickReady(n){return !n.alive&&!n.thin&&!n.planted&&PICK_FAR.has(n.type)&&playTime-(n.deadT??-1e9)>=PICK_T&&dist2(n.ox,n.oz,P.pos.x,P.pos.z)>PICK_FAR_D*PICK_FAR_D&&!nearBase(n.x,n.z);}
function pickRoll(){let c=0;for(const n of nodes)if(pickReady(n)&&Math.random()<PICK_K&&respawnNode(n))c++;return c;}
function pickFarTick(dt){NODE_FAR.t-=dt;if(NODE_FAR.t>0)return;NODE_FAR.t=PICK_FAR_T;if(P.inDun||(typeof netGuest==='function'&&netGuest()))return;   /* v4.47 vieras: isäntä uusii marjat */pickRoll();}
const NODE_FAR={t:PICK_FAR_T};
function killNode(n){markShadowDirty();if(typeof resinKilled==='function')resinKilled(n);   /* v2.91 pihkapuun kulho putoaa */n.alive=false;n.deadT=playTime;n.respawnAt=playTime+n.def.respawn;if(PICK_FAR.has(n.type))n.respawnAt=Infinity;if(n.def.kind==='rock')n.respD=dayN+dayT+ORE_DAYS;setNodeMatrix(n,false);if(n.col)n.col.off=true;if(typeof netNodeEv==='function')netNodeEv(n);}   /* v4.47 isäntä kertoo vieraille */
function reviveNode(n){markShadowDirty();n.alive=true;n.hp=n.maxHp;setNodeMatrix(n,true);if(n.col)n.col.off=false;if(typeof netNodeEv==='function')netNodeEv(n);}
// Siirtää puun/kasvin uuteen paikkaan (törmäys, ruudukko, korkeus, koko).
function moveNode(n,x,z,s){n.x=x;n.z=z;n.s=s;n.y=terrainH(x,z);n.maxHp=(n.def.hp||1)*(n.def.kind==='tree'?s*s*1.2:1);
  if(n.col){gridRemove(n.col);const off=n.col.off;if(n.def.kind==='tree')n.col=addCircle(x,z,(n.def.cr||n.def.r)*s,n.y-1,n.y+6*s,n);else n.col=rockCol(n);n.col.off=off;}
  ngridRemove(n);ngridAdd(n);
  // Kuva siirtyy törmäyksen ja hakkuukohteen mukana (ennen latauksessa siirretyn puun kuva jäi alkuperäiselle paikalle → haamupuu)
  if(n.alive)setNodeMatrix(n,true);}
// v1.04 kohteiden suoja-alue (m): puut, kivet, poimittavat ja ruoho eivät kasva/uusiudu näiden päälle (vrt. rakennukset 15 m, kohteilla pienempi).
const SITE_CLEAR={camp:8,stash:6.5,rock:12,ruin:10,portal:9,rune:3.5};
function siteBlocked(x,z){for(const k in LOC){const L=LOC[k],r=SITE_CLEAR[L.kind]||(k==='barrow'?13:k==='circle'?15:k.startsWith('rune')?3.5:k.startsWith('ruin')?10:0);if(r&&dist2(x,z,L.x,L.z)<r*r)return true;}return false;}
function locMin(x,z){let m=1e9;for(const k in LOC)m=Math.min(m,Math.hypot(x-LOC[k].x,z-LOC[k].z));return m;}
// Kaadettu puu uusiutuu enintään 5 m (kasvi 3 m) alkuperäisestä paikastaan; muuten alkuperäiseen paikkaan.
function respawnNode(n){const kind=n.def.kind;
  if(kind==='tree'||kind==='pick'){const R=kind==='tree'?5:3,b0=biomeHere(n.ox,n.oz),lm=Math.min(20,locMin(n.ox,n.oz));let px=n.ox,pz=n.oz,ps=n.s0;
    const tmp=[];
    for(let t=0;t<10;t++){const a=rng()*TAU,d=Math.sqrt(rng())*R,x=n.ox+Math.cos(a)*d,z=n.oz+Math.sin(a)*d,h=terrainH(x,z);
      if(h<=1||biomeAt(x,z,h)!==b0||nearBase(x,z)||siteBlocked(x,z)||traceNear(x,z)||locMin(x,z)<lm)continue;if(nodesNear(x,z,kind==='tree'?2.5:1,tmp).length)continue;
      px=x;pz=z;ps=kind==='tree'?(n.type==='aarnipuu'?.8+rng()*.35:treeS()):1;break;}
    // Ei sopivaa paikkaa: alkuperäinenkään paikka ei kelpaa, jos se on rakennusalueella → yritetään myöhemmin uudelleen
    if(nearBase(px,pz)||siteBlocked(px,pz)||traceNear(px,pz)){n.respawnAt=playTime+60;return false;}
    moveNode(n,px,pz,ps);}
  else if(traceNear(n.x,n.z,n))return false;   /* v3.80 kivi: ei jäljen päälle */
  syncNodeY(n);reviveNode(n);return true;}
// Palauttaa solmun alkuperäiseen paikkaan ja kokoon (uusi peli / lataus).
function syncNodeY(n){if(n.isLog||!n.im)return;   /* v3.08 KORJAUKSET 82: maanmuokkaus kaadetun puun vieressä – tukeilla ei ole instanssia (n.im) → setMatrixAt-virhe */const y=terrainH(n.x,n.z);if(Math.abs(y-n.y)<.001)return;n.y=y;if(n.alive)setNodeMatrix(n,true);if(n.col){n.col.minY=y-1;n.col.maxY=n.def.kind==='tree'?y+6*n.s:y+ROCK_TOP*n.s;if(n.col.sh)n.col.sh.T=null;}}
// Maanmuokkaus (lapio): korkeuskartta, maastoverkko, solmujen korkeudet. Muokatut kärjet tallentuvat (`TERRA`).
function terraSetVertex(i,h){if(Math.abs(h-HGT0[i])<.005){delete TERRA[i];h=HGT0[i];}else TERRA[i]=h;HGT[i]=h;terrainMesh.geometry.attributes.position.array[i*3+1]=h;waterDepSet(i);}
function terraFlush(){terrainMesh.geometry.attributes.position.needsUpdate=true;WATER_DEP.needsUpdate=true;   /* v2.18: veden syvyyskartta seuraa lapiota */terrainMesh.geometry.computeBoundingSphere();}
function terraList(){return Object.entries(TERRA).map(([i,h])=>[+i,+h.toFixed(2)]);}
function applyTerra(list){for(const [i,h] of list)terraSetVertex(i,h);terraFlush();for(const n of nodes)syncNodeY(n);}
function resetTerra(){ftReset();for(const i in TERRA){HGT[i]=HGT0[i];terrainMesh.geometry.attributes.position.array[i*3+1]=HGT0[i];waterDepSet(+i);delete TERRA[i];}terraFlush();resetMud();}
// Multaisuus (0–1) maaston kärjissä: lapio lisää (tummat polut), kuokka vähentää. Väri sekoittuu alkuperäisestä kohti tummaa multaa.
const MUD=new Float32Array(HN*HN),TCOL0=terrainColors.slice(),MUDC=[.25,.18,.12];
function mudSet(i,v){v=clamp(v,0,1);if(v<.01)v=0;MUD[i]=v;const c=terrainMesh.geometry.attributes.color.array,j=((i*2654435761)>>>0)%100/100*.16+.92;for(let k=0;k<3;k++)c[i*3+k]=lerp(TCOL0[i*3+k],MUDC[k]*j,v);}
function mudFlush(){terrainMesh.geometry.attributes.color.needsUpdate=true;grassDirty=true;}
function mudList(){const o=[];for(let i=0;i<MUD.length;i++)if(MUD[i]>0)o.push([i,+MUD[i].toFixed(2)]);return o;}
function applyMud(list){for(const [i,v] of list)mudSet(i,v);mudFlush();}
function resetMud(){for(let i=0;i<MUD.length;i++)if(MUD[i]>0)mudSet(i,0);mudFlush();}
/* v2.65 TARKKA MAANMUOKKAUS (laikut, ks. world.js FT_*): lapio ja kuokka muokkaavat 1 m verkkoa (4× kärkiä). Laikku luodaan lohkolle, kun työkalun
   alue (+1 m) koskee sitä; alkuarvot = karkean verkon interpolointi (ei näkyvää muutosta). Yhteiset reunakärjet päivitetään kaikkiin laikkuihin,
   joten saumoja ei synny; uloimmat reunat jäävät työkalun säteen ulkopuolelle (= karkea interpolointi). Karkeat kärjet samoissa kohdissa
   päivitetään myös (vesi, ruoho, kartta, vanha tallennus). Karkeaa maastoa ei piirretä laikkujen kohdalla (render.js FTM-maski). */
/* v4.65 käyttäjä: MAALAJIT. Kalliota ei voi kaivaa alaspäin, mutta sen päälle voi nostaa maata ja tehdä polun; nostetun maan voi kaivaa pois.
   Laji luetaan alkuperäisestä maastosta (ei muutu muokatessa), joten tulos on sama kaikilla pelaajilla. SOIL_D = suurin kaivuusyvyys (m). */
const SOIL_D={multa:3,hiekka:2,turve:2,lumi:.6,sora:1,kallio:0},SOIL_C={multa:0x6b4e30,hiekka:0xc9b683,turve:0x3a2c1e,lumi:0xe4eaee,sora:0x7d776c,kallio:0x8f8d86};
function soilAt(x,z){const g=(a,b)=>ftTri(q=>HGT0[q],clamp((a+HALF)/GS,0,GN-.001),clamp((b+HALF)/GS,0,GN-.001)),h=g(x,z),sl=Math.hypot(g(x+1,z)-g(x-1,z),g(x,z+1)-g(x,z-1))/2,b=biomeAt(x,z,h);
  if(b==='rakka'||sl>1.05)return 'kallio';if(h>35)return 'lumi';if(b==='mountain')return sl>.6?'kallio':'sora';if(b==='beach'||b==='sea')return 'hiekka';if(b==='suo')return 'turve';if(b==='tunturi')return sl>.75?'kallio':'sora';return 'multa';}
/* alkuperäinen korkeus (tarkan verkon tarkkuudella) */
function groundH0(x,z){return ftTri(q=>HGT0[q],clamp((x+HALF)/GS,0,GN-.001),clamp((z+HALF)/GS,0,GN-.001));}
/* rakennusten suoja: maa ei liiku osan alla eikä aivan seinän vieressä (ennen koko työkalu esti 4 m säteellä) */
function terraBoxes(cx,cz,R){const o=[];for(const p of pieces){if(dist2(p.x,p.z,cx,cz)>(R+5)**2)continue;const b=unionBox(worldBoxes(p.t,p.x,p.y,p.z,p.rot||0,p.f||0));if(b.minY>terrainH(p.x,p.z)+1.4)continue;if(b.minX-R>cx||b.maxX+R<cx||b.minZ-R>cz||b.maxZ+R<cz)continue;o.push(b);}return o;}
function terraBoxD(B,x,z){let d=9;for(const b of B)d=Math.min(d,Math.hypot(Math.max(b.minX-x,0,x-b.maxX),Math.max(b.minZ-z,0,z-b.maxZ)));return d;}
const FT_MAT=(function(){const m=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1});const base=terrHook(false);
  /* v4.65 helma (aSk 1) varjostetaan reunakärjen normaalilla kuten maa, ei omalla pystypinnallaan (muuten tumma viiva) */
  /* v4.65 käyttäjä: ruskea värjäys hienommaksi. Polku (aMud) piirretään pikseleittäin: aaltoileva reuna, kostea tumma syrjä, kulunut vaalea keskiura, pikkukivet ja
     maalajin sävy (rannalla hiekkaisempi, lumessa harmaa). aCut = paljas maa kuopan tai kasan jyrkällä reunalla. Ennen väri vaihtui 1 m kolmioittain. */
  m.onBeforeCompile=sh=>{base(sh);sh.fragmentShader='varying float vMud,vCut;\n'+sh.fragmentShader.replace('  diffuseColor.rgb*=tcol;',`  {float ma=max(vMud,vCut*.8);if(ma>.01){float n1=tfN(vTW*.8),n2=tfN(vTW*3.1+9.),n3=tfN(vTW*10.+3.);
    float ed=smoothstep(.15,.36,ma+(n1-.5)*.14+(n2-.5)*.15),L=dot(tcol,vec3(.3333));vec3 so=mix(vec3(.225,.16,.105),vec3(.335,.245,.16),n1*.5+n2*.5);
    so=mix(so,mix(vec3(L),tcol,.35)*.72,.12+.45*smoothstep(.5,.85,L));so*=.88+.24*n3;so*=1.+.2*smoothstep(.65,1.,vMud)*(1.-vCut);
    so=mix(so,vec3(.41,.385,.34)*(.8+.4*n1),smoothstep(.84,.9,tfN(vTW*6.3+31.))*.55);tcol=mix(tcol,so,ed);tcol*=1.-ed*(1.-ed)*.5;}}
  diffuseColor.rgb*=tcol;`);
    sh.vertexShader='attribute float aSk,aMud,aCut;varying float vSk,vMud,vCut;varying vec3 vSkN;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSk=aSk;vMud=aMud;vCut=aCut;vSkN=normalMatrix*normal;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n#if defined(USE_SHADOWMAP)\nworldPosition.y+=aSk*'+FT_SKIRT.toFixed(2)+';\n#endif');   /* varjo reunakärjen korkeudelta */
    sh.fragmentShader='varying float vSk;varying vec3 vSkN;\n'+sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nif(vSk>0.){normal=normalize(vSkN);geometryNormal=normal;}');};
  m.customProgramCacheKey=()=>'terrFine3';return m;})();
const FT_HS=GS/FT_S;   // tarkan verkon väli (1 m)
function ftTri(get,gx,gz){const ix=Math.min(GN-1,gx|0),iz=Math.min(GN-1,gz|0),fx=gx-ix,fz=gz-iz,i=iz*HN+ix;const a=get(i),b=get(i+1),c=get(i+HN),d=get(i+HN+1);
  return fx+fz<1?a+(b-a)*fx+(c-a)*fz:d+(c-d)*(1-fx)+(b-d)*(1-fz);}
const ftOk=(cx,cz)=>cx>=0&&cz>=0&&(cx+1)*FT_CS<=GN&&(cz+1)*FT_CS<=GN;
function ftColors(p){const A=p.mesh.geometry.attributes,col=A.color.array,mu=A.aMud.array,cu=A.aCut.array,N=FT_NV,H=p.h;col.set(p.c0);mu.set(p.mud);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,dh=Math.abs(H[k]-p.h0[k]);if(dh<.2){cu[k]=0;continue;}const a=i?k-1:k,b=i<N-1?k+1:k,c=j?k-N:k,d=j<N-1?k+N:k,sl=Math.hypot((H[b]-H[a])/(b-a),(H[d]-H[c])/((d-c)/N))/FT_HS;cu[k]=sstep(.2,.7,dh)*sstep(.55,1.05,sl);}
  for(let q=0,n=H.length,M=FT_SK.length;q<M*2;q++){mu[n+q]=mu[FT_SK[q%M]];cu[n+q]=cu[FT_SK[q%M]];}A.aMud.needsUpdate=A.aCut.needsUpdate=true;
  for(let q=0,n=p.h.length,M=FT_SK.length;q<M*2;q++){const k=FT_SK[q%M]*3,t=(n+q)*3;col[t]=col[k];col[t+1]=col[k+1];col[t+2]=col[k+2];}p.mesh.geometry.attributes.color.needsUpdate=true;}
/* v4.65 käyttäjä: muokatun alueen ympärillä näkyi ohut sinertävä viiva. Laikun 1 m reunakärjet ja karkean maaston 2–8 m reunat eivät osu aina samaan
   pikseliin, joten raosta näkyi vesi. Nyt laikulla on helma: reunakärjistä FT_SKIRT m alaspäin menevä kaistale samalla värillä.
   FT_LOD = kolmiojaot etäisyyden mukaan (1, 2 ja 4 m; ftLodTick), kaikilla laikuilla yhteiset puskurit. Pystynormaalit korkeuseroista (halvempi). */
const FT_SKIRT=1.2,FT_LOD_R=[45,95],FT_SK=(()=>{const N=FT_NV,o=[];for(let i=0;i<N;i++)o.push(i);for(let j=1;j<N;j++)o.push(j*N+N-1);for(let i=N-2;i>=0;i--)o.push((N-1)*N+i);for(let j=N-2;j>=0;j--)o.push(j*N);return o;})();
const FT_LOD=[1,2,4].map(st=>{const N=FT_NV,n=N*N,I=[];for(let j=0;j<N-1;j+=st)for(let i=0;i<N-1;i+=st){const a=j*N+i,b=a+N*st,c=a+st,d=b+st;I.push(a,b,c,c,b,d);}
  for(let q=0;q+st<FT_SK.length;q+=st){const M=FT_SK.length,a=n+q,b=n+q+st,A=a+M,B=b+M;I.push(a,b,A,b,B,A,a,A,b,b,A,B);}return new THREE.BufferAttribute(new Uint16Array(I),1);});
const FT_SKA=(()=>{const n=FT_NV*FT_NV,M=FT_SK.length,a=new Float32Array(n+M*2);a.fill(.01,n,n+M);a.fill(1,n+M);return new THREE.BufferAttribute(a,1);})();
function ftLodTick(){const cx=camera.position.x,cz=camera.position.z,S=FT_CS*GS;for(const p of FT_P){const dx=Math.max(0,Math.abs(-HALF+(p.cx+.5)*S-cx)-S/2),dz=Math.max(0,Math.abs(-HALF+(p.cz+.5)*S-cz)-S/2),d=Math.hypot(dx,dz),l=!SET.terrLod||d<FT_LOD_R[0]*mdlK()?0:d<FT_LOD_R[1]*mdlK()?1:2;if(p.lod!==l){p.lod=l;p.mesh.geometry.setIndex(FT_LOD[l]);}}}
function ftGeo(p){const g=p.mesh.geometry,pos=g.attributes.position.array,nr=g.attributes.normal.array,N=FT_NV,H=p.h,n=H.length;for(let k=0;k<n;k++)pos[k*3+1]=H[k];
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,i0=i?k-1:k,i1=i<N-1?k+1:k,j0=j?k-N:k,j1=j<N-1?k+N:k,nx=(H[i0]-H[i1])/((i1-i0)*FT_HS),nz=(H[j0]-H[j1])/((j1-j0)/N*FT_HS),l=1/Math.hypot(nx,1,nz);nr[k*3]=nx*l;nr[k*3+1]=l;nr[k*3+2]=nz*l;}
  for(let q=0,M=FT_SK.length;q<M*2;q++){const k=FT_SK[q%M]*3,t=(n+q)*3;pos[t+1]=pos[k+1]-(q<M?.012:FT_SKIRT);nr[t]=nr[k];nr[t+1]=nr[k+1];nr[t+2]=nr[k+2];}
  g.attributes.position.needsUpdate=true;g.attributes.normal.needsUpdate=true;g.computeBoundingSphere();}
function ftEnsure(cx,cz){if(!ftOk(cx,cz))return null;const pi=FT_IDX[cz*FT_CN+cx];if(pi)return FT_P[pi-1];
  const N=FT_NV,n=N*N,p={cx,cz,h:new Float32Array(n),h0:new Float32Array(n),mud:new Float32Array(n),c0:new Float32Array(n*3),mesh:null},pos=new Float32Array(n*3);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,gx=cx*FT_CS+i/FT_S,gz=cz*FT_CS+j/FT_S;
    p.h[k]=ftTri(q=>HGT[q],gx,gz);p.h0[k]=ftTri(q=>HGT0[q],gx,gz);p.mud[k]=ftTri(q=>MUD[q],gx,gz);for(let c=0;c<3;c++)p.c0[k*3+c]=ftTri(q=>TCOL0[q*3+c],gx,gz);
    pos[k*3]=-HALF+gx*GS;pos[k*3+1]=p.h[k];pos[k*3+2]=-HALF+gz*GS;}
  const M=FT_SK.length,nA=n+M*2,pA=new Float32Array(nA*3);pA.set(pos);for(let q=0;q<M*2;q++){const k=FT_SK[q%M]*3,t=(n+q)*3;pA[t]=pos[k];pA[t+2]=pos[k+2];}   /* helman yläreuna (0…M) ja alareuna (M…2M) */
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pA,3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(nA*3),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(nA*3),3));g.setAttribute('aSk',FT_SKA);g.setAttribute('aMud',new THREE.BufferAttribute(new Float32Array(nA),1));g.setAttribute('aCut',new THREE.BufferAttribute(new Float32Array(nA),1));g.setIndex(FT_LOD[0]);
  p.mesh=new THREE.Mesh(g,FT_MAT);p.mesh.receiveShadow=true;scene.add(p.mesh);ftColors(p);ftGeo(p);
  FT_P.push(p);FT_IDX[cz*FT_CN+cx]=FT_P.length;FT_ANY=true;FTM.d[(cz*FT_CN+cx)*4]=255;FTM.t.needsUpdate=true;return p;}
// tarkan pisteen (GX, GZ = koko kartan 1 m indeksit) laikut: 1–4 (reunoilla jaettu)
function ftAt(GX,GZ,out){out.length=0;const S=FT_CS*FT_S,cx=Math.floor(GX/S),cz=Math.floor(GZ/S);
  for(const ax of (GX%S===0?[cx,cx-1]:[cx]))for(const az of (GZ%S===0?[cz,cz-1]:[cz])){if(ax<0||az<0||ax>=FT_CN||az>=FT_CN)continue;const pi=FT_IDX[az*FT_CN+ax];if(pi)out.push(FT_P[pi-1]);}return out;}
const _ftA=[];let FT_CHG=0;   /* v4.65 viimeisen käytön suurin muutos (0 = mitään ei tapahtunut) */
// työkalu tarkalla verkolla; palauttaa false, jos alue ulottuu kartan reunalohkoon (silloin ei muokata)
function ftTool(mode,cx0,cz0,R,h0){const m=1,S=FT_CS*FT_S,c0x=Math.floor((cx0-R-m+HALF)/GS/FT_CS),c1x=Math.floor((cx0+R+m+HALF)/GS/FT_CS),c0z=Math.floor((cz0-R-m+HALF)/GS/FT_CS),c1z=Math.floor((cz0+R+m+HALF)/GS/FT_CS);
  for(let cz=c0z;cz<=c1z;cz++)for(let cx=c0x;cx<=c1x;cx++)if(!ftOk(cx,cz))return false;
  for(let cz=c0z;cz<=c1z;cz++)for(let cx=c0x;cx<=c1x;cx++)ftEnsure(cx,cz);
  const BX=terraBoxes(cx0,cz0,R);FT_CHG=0;
  const dirty=new Set(),G0x=Math.ceil((cx0-R+HALF)/FT_HS),G1x=Math.floor((cx0+R+HALF)/FT_HS),G0z=Math.ceil((cz0-R+HALF)/FT_HS),G1z=Math.floor((cz0+R+HALF)/FT_HS);
  for(let GZ=G0z;GZ<=G1z;GZ++)for(let GX=G0x;GX<=G1x;GX++){const x=-HALF+GX*FT_HS,z=-HALF+GZ*FT_HS,d=Math.hypot(x-cx0,z-cz0);if(d>=R)continue;
    const L=ftAt(GX,GZ,_ftA);if(!L.length)continue;const p=L[0],k=(GZ-p.cz*S)*FT_NV+(GX-p.cx*S);let h=p.h[k],md=p.mud[k];const b0=p.h0[k],hv=h,mv=md,bw=BX.length?sstep(.1,1,terraBoxD(BX,x,z)):1,lo=Math.min(h,b0-SOIL_D[soilAt(x,z)]);   /* bw = rakennuksen suoja, lo = maalajin pohja */
    if(mode==='path'){const w=sstep(R,R*.4,d)*bw,dh=clamp((h0-h)*w,-.4,.4);if(Math.abs(dh)>.002)h=Math.max(lo,h+dh);if(d<R*.65)md+=.4*sstep(R*.65,R*.2,d);}
    else if(mode==='raise'){const w=sstep(R,R*.25,d);h=Math.max(h,Math.min(b0+3,h+.3*w*bw));md-=w;}   /* v4.65 ei enää pelaajan paikan mukaan: tulos sama kaikilla */
    else if(mode==='dig'){const w=sstep(R,R*.25,d);h=Math.max(lo,h-.3*w*bw);md-=w;}
    else if(mode==='restore'){md-=2*sstep(R,R*.5,d);}   // v2.78 kuokan oikea: väri ja kasvillisuus takaisin kerralla (lähes koko säteeltä)
    md=clamp(md,0,1);if(md<.01)md=0;if(Math.abs(h-b0)<.005)h=b0;FT_CHG=Math.max(FT_CHG,Math.abs(h-hv),Math.abs(md-mv));
    for(const q of L){const kk=(GZ-q.cz*S)*FT_NV+(GX-q.cx*S);q.h[kk]=h;q.mud[kk]=md;dirty.add(q);}
    if(!(GX%FT_S)&&!(GZ%FT_S)){const ck=(GZ/FT_S)*HN+GX/FT_S;terraSetVertex(ck,h);mudSet(ck,md);}}   // karkea kärki samassa kohdassa
  for(const q of dirty){ftGeo(q);ftColors(q);}return true;}
/* v2.78 multaisuus pisteessä: tarkka 1 m laikku, jos sellainen on (lapion polku, kuokan palautus), muuten lähin karkea kärki. Ruoho (rebuildGrass)
   käyttää tätä, joten polku poistaa ja kuokan oikea palauttaa kasvillisuuden täsmälleen muokatulta alueelta. */
function mudAt(x,z){const GX=(x+HALF)/FT_HS,GZ=(z+HALF)/FT_HS;
  if(FT_ANY){const S=FT_CS*FT_S,cx=Math.floor(GX/S),cz=Math.floor(GZ/S);if(cx>=0&&cz>=0&&cx<FT_CN&&cz<FT_CN){const pi=FT_IDX[cz*FT_CN+cx];
    if(pi){const p=FT_P[pi-1],lx=clamp(GX-cx*S,0,S-1e-4),lz=clamp(GZ-cz*S,0,S-1e-4),i=lx|0,j=lz|0,fx=lx-i,fz=lz-j,k=j*FT_NV+i,M=p.mud;
      return lerp(lerp(M[k],M[k+1],fx),lerp(M[k+FT_NV],M[k+FT_NV+1],fx),fz);}}}
  const gi=Math.round((x+HALF)/GS),gj=Math.round((z+HALF)/GS);return gi<0||gj<0||gi>=HN||gj>=HN?0:MUD[gj*HN+gi];}
function ftList(){const o=[];for(const p of FT_P){const e=[];for(let k=0;k<p.h.length;k++)if(Math.abs(p.h[k]-p.h0[k])>=.005||p.mud[k]>0)e.push([k,+p.h[k].toFixed(3),+p.mud[k].toFixed(2)]);if(e.length)o.push([p.cx,p.cz,e]);}return o;}
function ftApply(list){for(const [cx,cz,e] of list||[]){const p=ftEnsure(cx,cz);if(!p)continue;for(const [k,h,m] of e){if(k>=0&&k<p.h.length){p.h[k]=h;p.mud[k]=m;}}ftGeo(p);ftColors(p);}
  for(const n of nodes)syncNodeY(n);}
function ftReset(){for(const p of FT_P){scene.remove(p.mesh);p.mesh.geometry.dispose();}FT_P.length=0;FT_IDX.fill(0);FT_ANY=false;FTM.d.fill(0);FTM.t.needsUpdate=true;}
// biomien sekoituksen muutos → laikkujen pohjavärit uudelleen (render.js blendApply)
function ftRecolor(){for(const p of FT_P){for(let j=0;j<FT_NV;j++)for(let i=0;i<FT_NV;i++){const k=j*FT_NV+i,gx=p.cx*FT_CS+i/FT_S,gz=p.cz*FT_CS+j/FT_S;for(let c=0;c<3;c++)p.c0[k*3+c]=ftTri(q=>TCOL0[q*3+c],gx,gz);}ftColors(p);}}
function restoreNode(n){if(n.thin){thinNode(n);return;}   // v2.92
  if(n.x!==n.ox||n.z!==n.oz||n.s!==n.s0)moveNode(n,n.ox,n.oz,n.s0);syncNodeY(n);if(!n.alive)reviveNode(n);else setNodeMatrix(n,true);}

/* ---------------- TUKIT (kaatuneet puut) ---------------- */
const logs=[];
// Rungon kuoren väri puulajeittain (tukit ja oksat saavat alkuperäisen puun värin) ja kuoren sisäväri (lohkeamat ja kolot).
const TRUNK_C={kuusi:0x5a3a22,koivu:0xe9e6dc,kelo:0x6d665c,manty:0xa8643a,aarnipuu:0x4a3524},LEAF_C={kuusi:0x2e5a2e,koivu:0x7aa641,kelo:0,manty:0x2f5530,aarnipuu:0x1c3a22},WOOD_IN=0xc08a52;
const logMats={};const logMatOf=t=>logMats[t]||(logMats[t]=t==='koivu'?new THREE.MeshStandardMaterial({color:TRUNK_C[t],roughness:.92,metalness:0,flatShading:true,map:BIRCH.tex}):mat(TRUNK_C[t]||0x6b4a2e));
function spawnLogs(n,a){
  if(typeof netLogsSkip==='function'&&netLogsSkip(n))return;   /* v4.58 moninpelin vieras: isännän tukit (netLogsNew) ovat jo paikallaan */
  const H=(TREE_H[n.type]||5)*n.s,rad=(n.type==='aarnipuu'?.55:.2)*n.s,cnt=n.s>1.3||n.type==='aarnipuu'?2:1;
  const dx=Math.sin(a),dz=Math.cos(a),L0=.5,L1=H*.85,seg=(L1-L0)/cnt;
  for(let i=0;i<cnt;i++){const s0=L0+i*seg+.1,s1=L0+(i+1)*seg-.1;logAdd(n,i,n.id*4+i,n.x+dx*s0,n.z+dz*s0,n.x+dx*s1,n.z+dz*s1,rad,a);}
  if(typeof netLogsNew==='function')netLogsNew(n);}   /* v4.58 isäntä: tukkien tarkat tiedot vieraille (KORJAUKSET 230) */
/* v4.58 yksi tukki päätepisteistä (spawnLogs; moninpelissä vieras isännän tiedoista – sama tukki kaikilla) */
/* v4.93 tukin osuma on yhtenäinen (vinot laatikot LOG_SEG m välein, päältä voi kävellä). Ennen ympyröitä .9 m välein: jalat menivät tukin läpi (KORJAUKSET 384). */
const LOG_SEG=1;
function logAdd(n,i,key,ax,az,bx,bz,rad,a){const len=Math.hypot(bx-ax,bz-az),cx=(ax+bx)/2,cz=(az+bz)/2,y=terrainH(cx,cz),dx=(bx-ax)/(len||1),dz=(bz-az)/(len||1);
    const geo=new THREE.CylinderGeometry(rad,rad*1.08,len,7);geo.rotateX(Math.PI/2);
    const mesh=new THREE.Mesh(geo,logMatOf(n.type));const ya=terrainH(ax,az),yb=terrainH(bx,bz),ym=Math.max((ya+yb)/2,y-rad*.5);mesh.position.set(cx,ym+rad*.9,cz);mesh.rotation.order='YXZ';mesh.rotation.x=-Math.atan2(yb-ya,len);   /* v4.93 tukki makaa rinteen suuntaisesti (ennen vaakasuorassa: toinen pää ilmassa, toinen maan sisällä) */
    if(n.type==='koivu'){const u=geo.attributes.uv,nv=u.count,ns=16;for(let i=0;i<nv;i++)if(i<ns)u.setXY(i,Math.round(rad*TAU*2.6)*u.getX(i)||0,u.getY(i)*len*.72);else u.setXY(i,2/64,2/128);}   /* v4.71 tuohikuvio, päät tasaiset */mesh.rotation.y=a;mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);
    const lg={key,type:'tukki',def:NODE.tukki,isLog:true,x:cx,z:cz,y,ax,az,bx,bz,rad,s:n.s,hp:24*n.s*n.s,maxHp:24*n.s*n.s,alive:true,mesh,cols:[],len,a,notches:[],tier:n.def.tier||1,dropId:n.type==='aarnipuu'?'tervaspuu':'puu',src:n.type};
    for(let i=0,q=Math.max(1,Math.ceil(len/LOG_SEG));i<q;i++){const w=len/q,t=(i+.5)/q,hx=(Math.abs(dx)*w+Math.abs(dz)*rad*2)/2,hz=(Math.abs(dz)*w+Math.abs(dx)*rad*2)/2,px=ax+(bx-ax)*t,pz=az+(bz-az)*t,ty=ym+(yb-ya)*(t-.5)+rad*1.88;const c=boxTurn(addBox(px-hx,ty-rad*1.9-1,pz-hz,px+hx,ty,pz+hz,lg),px,pz,rad*2,w,a);if(!c.o)c.o={x:px,z:pz,w:rad,d:w/2,c:Math.cos(a),s:Math.sin(a)};c.thru=2;lg.cols.push(c);}
    lg.gk=[];const ks=new Set();for(let t=0;t<=len;t+=2){ks.add(ck(Math.floor((ax+(bx-ax)*t/len)/CELL),Math.floor((az+(bz-az)*t/len)/CELL)));}ks.add(ck(Math.floor(bx/CELL),Math.floor(bz/CELL)));
    for(const k of ks){let arr=NGRID.get(k);if(!arr)NGRID.set(k,arr=[]);arr.push(lg);lg.gk.push(k);}
    logs.push(lg);if(i===0&&typeof resinLogMark==='function')resinLogMark(n,a,lg);   // v2.96 kaiverruksen jälki tukkiin
    return lg;}
function removeLog(lg){if(typeof netLogEv==='function')netLogEv(lg);   /* v4.47 */lg.alive=false;scene.remove(lg.mesh);lg.mesh.geometry.dispose();for(const c of lg.cols)gridRemove(c);ngridRemove(lg);const i=logs.indexOf(lg);if(i>=0)logs.splice(i,1);}
function clearLogs(){for(const lg of [...logs])removeLog(lg);}

/* ---------------- METSÄ KASVAA ---------------- */
function plantTree(type,x,z,s){const k=chunkOf(x,z),im=(nodeIM[type]||[]).find(m=>m.userData.k===k);if(!im||im.userData.used>=im.instanceMatrix.count)return null;
  const n={type,x,z,y:terrainH(x,z),s,rot:rng()*TAU,idx:im.userData.used++,im,planted:true};im.count=im.userData.used;initNode(n);ngridAdd(n);return n;}
function unplantAll(){for(let i=nodes.length-1;i>=0;i--){const n=nodes[i];if(!n.planted)continue;setNodeMatrix(n,false);if(n.col)gridRemove(n.col);ngridRemove(n);nodes.splice(i,1);}
  for(const k in nodeIM)for(const im of nodeIM[k]){im.userData.used=im.userData.base;im.count=im.userData.base;}{let m=-1,mx=-1;for(const n of nodes){if(n.id<NODE_ID_X){if(n.id>m)m=n.id;}else if(n.id-NODE_ID_X>mx)mx=n.id-NODE_ID_X;}nodeIdN=m+1;nodeIdX=mx+1;}}   // v3.06 myös istutetun kauran id-alue
// Pelaajan rakentamien osien läheisyyteen ei uusiudu eikä kasva puita tai kasveja: 15 m jokaisesta rakennusosasta
// ja työpenkin rakennusalue + 30 % (BENCH_R × 1,3 = 26 m).
const BASE_PIECE_R=15;
// v1.04: hylättyjen leirien rakennelmat suojaavat vain 7 m (metsä saa olla lähempänä kuin pelaajan rakennuksissa, 15 m).
/* v3.80 käyttäjä: uusiutuva puu, kivi tai poimittava ei synny pelaajan toiminnan jäljen lähelle (TRACE_R m): pelaaja itse, maassa olevat esineet,
   haudat, lapiolla/kuokalla muokattu maa (TERRA, tarkat laikut FT_P) ja polut (MUD); kivelle myös pelaajan tekemä solmu (istutettu taimi, kaadettu tukki) samassa kohdassa – luonnolliset naapurit eivät estä. */
const TRACE_R=3;
function traceNear(x,z,self){const r=TRACE_R,r2=r*r;if(typeof STB!=='undefined'&&STB.ok&&dist2(STB.x,STB.z,x,z)<12||typeof LAU!=='undefined'&&LAU.ok&&dist2(LAU.x,LAU.z,x,z)<9)return true;   /* v4.86 kivikarhun (stonebear.js) ja v4.87 lautan (shore.js) kohta pysyy vapaana */if(dist2(P.pos.x,P.pos.z,x,z)<(r+2)*(r+2))return true;
  for(const d of drops)if(d.mesh&&(d.dim||'world')==='world'&&dist2(d.mesh.position.x,d.mesh.position.z,x,z)<r2)return true;
  for(const g of graves)if(g&&(g.dim||'world')==='world'&&dist2(g.x,g.z,x,z)<r2)return true;
  const i0=Math.max(0,Math.floor((x-r+HALF)/GS)),i1=Math.min(GN,Math.ceil((x+r+HALF)/GS)),j0=Math.max(0,Math.floor((z-r+HALF)/GS)),j1=Math.min(GN,Math.ceil((z+r+HALF)/GS));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*HN+i;if(MUD[k]>.05||(k in TERRA&&Math.abs(TERRA[k]-HGT0[k])>.05))return true;}
  if(FT_ANY){const cx=Math.floor((x+HALF)/GS/FT_CS),cz=Math.floor((z+HALF)/GS/FT_CS);for(let a=cx-1;a<=cx+1;a++)for(let b=cz-1;b<=cz+1;b++){if(!ftOk(a,b))continue;const pi=FT_IDX[b*FT_CN+a];if(!pi)continue;const q=FT_P[pi-1];
    for(let jj=0;jj<FT_NV;jj++)for(let ii=0;ii<FT_NV;ii++){const vx=-HALF+(a*FT_CS+ii/FT_S)*GS,vz=-HALF+(b*FT_CS+jj/FT_S)*GS;if(dist2(vx,vz,x,z)>=r2)continue;const k=jj*FT_NV+ii;if(q.mud[k]>.05||Math.abs(q.h[k]-q.h0[k])>.05)return true;}}}
  if(self&&self.def.kind==='rock'){const tmp=[];for(const o of nodesNear(x,z,Math.max(1.5,(self.def.r||1)*(self.s||1)+.5),tmp))if(o!==self&&(o.planted||o.isLog))return true;}
  return false;}
function nearBase(x,z){for(const p of pieces){const r=p.t==='tyopenkki'?BENCH_R*1.3:(typeof CAMPS!=='undefined'&&CAMPS.some(c=>dist2(c.x,c.z,p.x,p.z)<49))?7:BASE_PIECE_R;if(dist2(p.x,p.z,x,z)<r*r)return true;}return false;}
// v3.06 (käyttäjä) NUKKUESSA: kaadetut puut koko kartalla REGROW_K (20 %) / puu / uni (±5 m, sama biomi, ei rakennusten lähelle), kivet joiden 5 vrk on
// kulunut 20 %, poimittavat kerran (pickRoll) ja taimet + pellot (farmGrow, farm.js). Istutetut puut eivät uusiudu. (Ennen: puut kerran yössä 100 m säteellä, nightRegrow.)
function regrowForest(){let revived=0;
  for(const n of nodes){if(n.alive||n.thin||n.planted||n.isLog)continue;const k=n.def.kind;
    if(k==='tree'){if(Math.random()<REGROW_K&&!nearBase(n.x,n.z)&&respawnNode(n))revived++;}
    else if(k==='rock'){if(rockReady(n)&&Math.random()<REGROW_K&&!siteBlocked(n.x,n.z)&&!nearBase(n.x,n.z)&&respawnNode(n))revived++;}}
  flags.sleepC=(flags.sleepC|0)+1;   // v3.08 yhteinen unilaskuri (joka 5. uni: pihkan täyttyminen, istutettujen puiden kasvuvaiheet)
  revived+=pickRoll();const planted=typeof farmGrow==='function'?farmGrow():0;if(typeof treeStageSleep==='function')treeStageSleep();if(typeof resinRefillSleep==='function')resinRefillSleep();   // v3.08 pihkan uudelleentäyttyminen joka 5. uni
  return{revived,planted};}
// Yön tunnus: illan tunnit kuuluvat kuluvaan päivään, aamuyö edelliseen (sänky: flags.sleptN).
function nightId(){return dayN-(dayT<.5?1:0);}

/* ---------------- RUOHO (v1.00, kohta 15) ---------------- */
// Pystyheinätupsut pelaajan ympärillä (instanssit): tiheys, pituus ja väri biomin mukaan (TBIOME, render.js), ei poluilla (multa), vedessä,
// jyrkänteillä eikä rakennusten alla. Paikat ovat 2D-ruudukossa hajautettuja (sama kohta → sama tupsu), joten ruoho ei vaihdu liikkuessa;
// lista rakennetaan uudelleen, kun pelaaja on liikkunut 6 m. Asetus SET.grass: 0 pois, 1 normaali (32 m, väli 1,15 m), 2 täysi (44 m, 0,72 m).
// Heilunta: sama tuuli kuin puilla (SWAY.uWind/uWDir/uLean): kallistus tuulen suuntaan (korren korkeuden neliönä) + edestakainen heilunta.
//                     tiheys pituus  väri (tyvi → kärki); v4.22 niitty ja koivikko ~13 % tummemmat (ennen 0x3d6a22/0x9ccf52, 0x3a6624/0x8cc04a)
const GRASS_DEF=[[1,1,0x305c1d,0x7ab444],[.9,.95,0x2d5820,0x6ea83e],[.5,.8,0x2c4e1e,0x6e9a3a],[.75,1.35,0x40502a,0x9aa060],[.35,.55,0x5a6a3a,0xb8c08a],
  [.2,.9,0x1f3a1c,0x4f7a34],[.3,.75,0x4a4436,0x8a7f60],[.55,.55,0x5a5a30,0xa09a58],[.08,.5,0x5a5a3a,0x9a9a70],[.15,.6,0x50583a,0x8a9060],[.1,.8,0x8a8a5a,0xd0c890]];
let grassC={x:1e9,z:1e9},grassIM=null;const GRASS_FADE_W=8;
const GRASS_MAT=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.5,depthWrite:false});   // v1.02 läpikuultava, kevyt
const GRASS_U={uPl:{value:new V3(0,-999,0)},uGF:{value:new THREE.Vector2(1e4,1e4+1)}};   // v3.24 uGF: ruohon reunahäivytys (alku, loppu) m pelaajasta   // v3.06 pelaajan paikka: ruoho ja rikkaruohot taipuvat kulkijan tieltä
/* v4.15 pahuuden aalto (cycle.js): nummen ruoho harmaantuu aaltorintaman mukana kuten maa (HEAL_U), ei vihreää ruohoa harmaalla maalla */
const GRASS_CYC={uGW:{value:0},uSnw:{value:0},uSnD:{value:0}};   /* v4.81 uSnw = lumi korsissa (giganight.js) */
const grassCompile=sh=>{sh.uniforms.uGW=GRASS_CYC.uGW;sh.uniforms.uSnw=GRASS_CYC.uSnw;sh.uniforms.uSnD=GRASS_CYC.uSnD;sh.uniforms.uSeB=SEA_B1;sh.uniforms.tMoor=HEAL_U.tMoor;sh.uniforms.uGreyR=HEAL_U.uGreyR;sh.uniforms.uAltar=HEAL_U.uAltar;sh.uniforms.uTime=SWAY.uTime;sh.uniforms.uWind=SWAY.uWind;sh.uniforms.uWDir=SWAY.uWDir;sh.uniforms.uLean=SWAY.uLean;sh.uniforms.uPl=GRASS_U.uPl;sh.uniforms.uGF=GRASS_U.uGF;
  sh.fragmentShader='varying float vGF;varying vec2 vGP;uniform float uGW,uGreyR,uSnw;varying float vGh;uniform vec2 uAltar;uniform sampler2D tMoor;uniform vec4 uSeB;\n'+SEA_GLSL+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  ${SEA_BLADE('uSeB')}
  if(uSnw>.01)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.71,.79),uSnw*(.35+.6*smoothstep(.1,.8,vGh)));`).replace('#include <dithering_fragment>',`#include <dithering_fragment>
  gl_FragColor.a*=vGF;
  if(uGW>0.){float gw=texture2D(tMoor,((vGP+vec2(${HALF.toFixed(1)}))/${GS.toFixed(4)}+.5)/${HN.toFixed(1)}).r*uGW*(1.-clamp((distance(vGP,uAltar)-uGreyR)/14.,0.,1.));if(gw>0.){float gL=dot(gl_FragColor.rgb,vec3(.3333));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(gL)*vec3(1.08,1.,.84),gw);}}`);   // v3.24 reuna häipyy sisään
  sh.vertexShader='uniform float uTime;uniform float uWind;uniform vec3 uWDir;uniform float uLean;uniform vec3 uPl;uniform vec2 uGF;varying float vGF;varying vec2 vGP;uniform float uSnw,uSnD;varying float vGh;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  vGP=instanceMatrix[3].xz;vGF=1.-smoothstep(uGF.x,uGF.y,length(instanceMatrix[3].xz-uPl.xz));transformed.y*=(.3+.7*vGF)*(1.-.4*uSnw)*(1.-.55*uSnD);vGh=position.y;
  float gPh=instanceMatrix[3].x*.31+instanceMatrix[3].z*.27;float gh=max(0.,position.y);float gk=gh*gh;
  mat3 gM=mat3(instanceMatrix);vec3 gL=vec3(dot(gM[0],uWDir),dot(gM[1],uWDir),dot(gM[2],uWDir));gL/=max(length(gL),1e-4);
  float gs=(.1+uWind*.25)*sin(uTime*2.3+gPh)+min(uLean,1.2)*(.35+.12*sin(uTime*1.7+gPh*1.3));
  transformed.x+=gL.x*gs*gk;transformed.z+=gL.z*gs*gk;transformed.y-=abs(gs)*gk*.25;
  transformed.x+=sin(uTime*3.1+gPh*2.)*.025*gh*(.3+uWind);
  vec2 pd=instanceMatrix[3].xz-uPl.xz;float pl=length(pd);float pk=(1.-smoothstep(.2,1.25,pl))*(1.-step(2.2,abs(instanceMatrix[3].y-uPl.y)));
  vec3 pw=vec3(pd.x,0.,pd.y)/max(pl,.05);vec3 pL=vec3(dot(gM[0],pw),dot(gM[1],pw),dot(gM[2],pw));pL/=max(length(pL),1e-4);
  transformed.x+=pL.x*pk*gh*.95;transformed.z+=pL.z*pk*gh*.95;transformed.y-=pk*gk*.45;`);};
GRASS_MAT.onBeforeCompile=grassCompile;
// Tupsu: 7 kortta eri suuntiin ja pituuksiin (kolmio, tyvi tumma → kärki vaalea), kaarevuus pieni kallistus ulospäin.
const GRASS_GEO=grassGeoMake(4,1),GRASS_GEO_LOW=grassGeoMake(2,1.6);   // v3.25 kaukomalli: 2 leveämpää kortta
function grassGeoMake(nb,wk){const pos=[],col=[],r=mulberry32(4711);
  for(let i=0;i<nb;i++){const a=r()*TAU,h=.2+r()*.32,w=(.012+r()*.01)*wk,ox=(r()-.5)*.25,oz=(r()-.5)*.25,tx=Math.cos(a)*.12,tz=Math.sin(a)*.12,cx=Math.sin(a)*w,cz=-Math.cos(a)*w;
    pos.push(ox-cx,0,oz-cz, ox+cx,0,oz+cz, ox+tx,h,oz+tz);col.push(.82,.86,.74, .82,.86,.74, 1.25,1.25,1.18);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((v,i)=>i%3===1?1:0),3));   // normaalit ylös → valaistus kuin maastolla, ei mustaa kääntöpuolta
  g.boundingSphere=new THREE.Sphere(new V3(0,0,0),80);return g;}
// Värit: kärjen väri = vertex 1, tyvi = 0 → sekoitetaan instanssiväreillä (instanceColor = tyvi, kärki shaderissa ei erikseen: käytetään kahta
// geometrian väriä kertoimena ja instanssiväriä sävynä).
/* v3.02 käyttäjä: KORKEAT RUOHOTUPSUT (SET.tallGrass, High+ ja Ultra): samanlaista ruohoa kuin nyt, mutta 2–3× pidempää ja kasoissa
   (2–4 tupsua yhdessä), niityillä runsaasti, koivulehdoissa harvemmin, metsänreunoilla (metsä-biomin aukeilla laikuilla) vähän. Sama materiaali
   ja tuulivarjostin kuin ruoholla: pitkä korsi kallistuu ja huojuu tuulessa voimakkaammin (korkeuden neliö), kuten puut. */
const TALL_K={0:1,1:.55,2:.25},TALL_GEO=tallGeoMake(9,1),TALL_GEO_LOW=tallGeoMake(5,1.5);   // v3.25 kaukomalli
function tallGeoMake(nb,wk){const pos=[],col=[],r=mulberry32(9127);
  for(let i=0;i<nb;i++){const a=r()*TAU,h=.55+r()*.5,w=(.016+r()*.012)*wk,ox=(r()-.5)*.35,oz=(r()-.5)*.35,tx=Math.cos(a)*.22,tz=Math.sin(a)*.22,cx=Math.sin(a)*w,cz=-Math.cos(a)*w;
    pos.push(ox-cx,0,oz-cz, ox+cx,0,oz+cz, ox+tx,h,oz+tz);col.push(.78,.82,.7, .78,.82,.7, 1.3,1.28,1.12);
    if(i%3===0){const mx=ox+tx*.55,mz=oz+tz*.55,my=h*.62;pos.push(mx-cx*1.6,my,mz-cz*1.6, mx+cx*1.6,my,mz+cz*1.6, ox+tx*1.15,h*1.05,oz+tz*1.15);col.push(1.05,1.02,.85, 1.05,1.02,.85, 1.35,1.28,1.05);}}   // kukinto/röyhy
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((v,i)=>i%3===1?1:0),3));
  g.boundingSphere=new THREE.Sphere(new V3(0,0,0),80);return g;}
let tallIM=null;
/* v3.06 käyttäjä: ULTRA-RIKKARUOHOT (SET.weeds, vain Ultra): korret ruohon korkeudesta pelaajan korkeuteen; taipuvat pelaajan tieltä (GRASS_U.uPl) ja tuulessa.
   v3.07 käyttäjä: kolme lajia (WEED_GEOS: heinäkorsi röyhyineen, lehtevä putkikasvi valkoisella sarjalla, ohdakemainen violetilla mykerolla), korsien koko vaihtelee
   (leveys ja pituus erikseen), biomeittain eri korkeus (WEED_H: niitty korkein, metsänreuna matalin) ja lajisuhteet (WEED_MIX); värit hillityt, hohto pieni. */
const WEED_K={0:1,1:.5,2:.18,3:.4},WEED_H={0:1.85,1:1.35,2:.95,3:1.2},WEED_MIX={0:[.5,.3,.2],1:[.35,.55,.1],2:[.3,.6,.1],3:[.5,.2,.3]};
const WEED_MAT=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x0a0904,side:THREE.DoubleSide,transparent:true,opacity:.9,depthWrite:false});WEED_MAT.onBeforeCompile=grassCompile;
const WEED_COL=[[0xb8b07a,0x86904e],[0x8aa462,0x667f44],[0x8a9a66,0x6c7c4c]];
function weedGeo(kind,low){const pos=[],col=[],r=mulberry32(5531+kind*97);
  if(kind===0){for(let i=0;i<(low?3:6);i++){const a=r()*TAU,h=.6+r()*.4,w=.01+r()*.008,ox=(r()-.5)*.22,oz=(r()-.5)*.22,tx=Math.cos(a)*.12,tz=Math.sin(a)*.12,cx=Math.sin(a)*w,cz=-Math.cos(a)*w;   // heinäkorsi
      pos.push(ox-cx,0,oz-cz, ox+cx,0,oz+cz, ox+tx,h,oz+tz);col.push(.85,.85,.62, .85,.85,.62, 1.1,1.06,.78);
      if(i%2===0){const mx=ox+tx*.82,mz=oz+tz*.82,my=h*.8;for(let k=0;k<2;k++){const b=a+(k?1.2:-1.2);pos.push(mx,my,mz, mx+Math.cos(b)*.05,my+.03,mz+Math.sin(b)*.05, ox+tx*1.05+Math.cos(b)*.06,h*1.04,oz+tz*1.05+Math.sin(b)*.06);col.push(1.05,1,.75, 1.1,1.05,.78, 1.15,1.08,.8);}}}
    for(let i=0;i<3;i++){const a=r()*TAU,cx=Math.sin(a)*.03,cz=-Math.cos(a)*.03;pos.push(-cx,0,-cz, cx,0,cz, Math.cos(a)*.18,.28,Math.sin(a)*.18);col.push(.8,.86,.6, .8,.86,.6, .95,1,.7);}}
  else if(kind===1){for(let i=0;i<(low?2:3);i++){const a=r()*TAU,h=.7+r()*.3,ox=(r()-.5)*.2,oz=(r()-.5)*.2,cx=Math.sin(a)*.012,cz=-Math.cos(a)*.012;   // lehtevä putkikasvi
      pos.push(ox-cx,0,oz-cz, ox+cx,0,oz+cz, ox,h,oz);col.push(.75,.86,.55, .75,.86,.55, .9,1,.65);
      for(let k=0;k<(low?2:4);k++){const y=h*(.2+k*.17),b=a+k*2.1,L=.16-k*.025;pos.push(ox,y,oz, ox+Math.cos(b+.4)*.03,y+.04,oz+Math.sin(b+.4)*.03, ox+Math.cos(b)*L,y+.06,oz+Math.sin(b)*L);col.push(.7,.9,.5, .72,.92,.52, .85,1.02,.6);}
      for(let k=0;k<(low?3:6);k++){const b=k/(low?3:6)*TAU,R=.07;pos.push(ox,h,oz, ox+Math.cos(b)*R,h+.015,oz+Math.sin(b)*R, ox+Math.cos(b+.5)*R,h+.015,oz+Math.sin(b+.5)*R);col.push(1.2,1.2,1.1, 1.3,1.3,1.22, 1.3,1.3,1.22);}}}
  else{for(let i=0;i<(low?3:5);i++){const a=i/(low?3:5)*TAU+r()*.3;pos.push(0,.02,0, Math.cos(a+.25)*.05,.04,Math.sin(a+.25)*.05, Math.cos(a)*.22,.08,Math.sin(a)*.22);col.push(.7,.8,.55, .72,.82,.56, .8,.9,.6);}   // ohdake: ruusuke
    for(let i=0;i<2;i++){const a=r()*TAU,h=.55+r()*.3,ox=(r()-.5)*.12,oz=(r()-.5)*.12,cx=Math.sin(a)*.014,cz=-Math.cos(a)*.014;pos.push(ox-cx,0,oz-cz, ox+cx,0,oz+cz, ox,h,oz);col.push(.72,.82,.56, .72,.82,.56, .85,.92,.62);
      for(let k=0;k<(low?3:5);k++){const b=k/(low?3:5)*TAU;pos.push(ox,h-.02,oz, ox+Math.cos(b)*.045,h+.06,oz+Math.sin(b)*.045, ox+Math.cos(b+.6)*.045,h+.06,oz+Math.sin(b+.6)*.045);col.push(.9,.7,1, 1.05,.72,1.15, 1.05,.72,1.15);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((v,i)=>i%3===1?1:0),3));
  g.boundingSphere=new THREE.Sphere(new V3(0,0,0),80);return g;}
const WEED_GEOS=[weedGeo(0),weedGeo(1),weedGeo(2)];
const WEED_GEOS_LOW=[weedGeo(0,1),weedGeo(1,1),weedGeo(2,1)];   // v3.25 kaukomallit (Ultra)
let weedIM=null,weedIMs=[];   // weedIM = runsain laji (tarkistus), weedIMs = kaikki
const _grM=new THREE.Matrix4(),_grQ=new THREE.Quaternion(),_grS=new V3(),_grP=new V3(),_grC=new THREE.Color(),_grC2=new THREE.Color();
function grassHash(i,j){let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;}
// v1.04 (käyttäjän palaute: "kevyempi, ohuempi, vähemmän, kasoja, läpinäkyvä"): ruoho on harvaan sirottuneita pieniä **kasoja** – ruudukon
// solu (normaali 2,6 m, täysi 1,8 m) saa todennäköisyydellä tiheys × laikku × 0,6 yhden kasan, jossa 3–6 tupsua 0,5 m säteellä.
function siteBlockedG(x,z){for(const k in LOC){const L=LOC[k],r=(SITE_CLEAR[L.kind]||(k==='barrow'?13:k==='circle'?15:k.startsWith('rune')?3.5:k.startsWith('ruin')?10:0))*.6;if(r&&dist2(x,z,L.x,L.z)<r*r)return true;}return false;}
/* v3.25 käyttäjä: RUOHON OPTIMOINTI ilman näkyvää muutosta. Ennen jokainen ruoho-, korkean ruohon ja rikkaruohokerros oli yksi InstancedMesh ilman näkymärajausta
   (frustumCulled false) → myös kameran takana olevat piirrettiin. Nyt rakennuksen jälkeen instanssit jaetaan GRASS_SECT suuntasektoriin + lähialue (GRASS_NEAR m),
   kullakin oma rajauspallo (jaettu geometria GPOOL, vain pallo vaihtuu) → takana olevat sektorit jäävät piirtämättä. Ultra: kaukaiset (yli R·GRASS_LOD_K) kevyemmällä
   samannäköisellä mallilla (*_LOW) ja määrä −30 % (GRASS_ULTRA_C väli, GRASS_ULTRA_D rikka- ja korkea ruoho). grassIM/tallIM/weedIMs ovat ryhmiä (count = instanssit). */
const GRASS_SECT=8,GRASS_NEAR=12,GRASS_LOD_K=.5,GRASS_ULTRA_C=1.195,GRASS_ULTRA_D=.7,GPOOL={},_gsM=new THREE.Matrix4();
function gpoolGeo(src,key,c,r){let g=GPOOL[key];if(!g){g=new THREE.BufferGeometry();for(const a of ['position','color','normal'])if(src.attributes[a])g.setAttribute(a,src.attributes[a]);g.boundingSphere=new THREE.Sphere();GPOOL[key]=g;}
  g.boundingSphere.center.copy(c);g.boundingSphere.radius=r;return g;}
function grassSplit(im,n,key,low,cx,cz,LK){const grp=new THREE.Group();grp.count=n;grp.instanceColor=!!im.instanceColor;grp.isGrassGroup=1;
  const A=im.instanceMatrix.array,C=im.instanceColor&&im.instanceColor.array,B=new Map();
  for(let i=0;i<n;i++){const x=A[i*16+12],z=A[i*16+14],d=Math.hypot(x-cx,z-cz),lod=low&&d>LK?1:0,sec=d<GRASS_NEAR?GRASS_SECT:Math.floor((Math.atan2(z-cz,x-cx)+Math.PI)/TAU*GRASS_SECT)%GRASS_SECT,k=sec*2+lod;
    let b=B.get(k);if(!b){b={ix:[],x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9,lod,sec};B.set(k,b);}b.ix.push(i);const y=A[i*16+13];
    if(x<b.x0)b.x0=x;if(x>b.x1)b.x1=x;if(y<b.y0)b.y0=y;if(y>b.y1)b.y1=y;if(z<b.z0)b.z0=z;if(z>b.z1)b.z1=z;}
  const geo0=im.geometry,c=new V3();
  for(const b of B.values()){c.set((b.x0+b.x1)/2,(b.y0+b.y1)/2+1,(b.z0+b.z1)/2);const r=Math.hypot(b.x1-b.x0,b.y1-b.y0+2,b.z1-b.z0)/2+2.5;
    const m=new THREE.InstancedMesh(gpoolGeo(b.lod?low:geo0,key+':'+b.sec+':'+b.lod,c,r),im.material,b.ix.length);m.castShadow=false;m.receiveShadow=true;m.frustumCulled=true;
    const MA=m.instanceMatrix.array;b.ix.forEach((i,j)=>{for(let q=0;q<16;q++)MA[j*16+q]=A[i*16+q];});m.instanceMatrix.needsUpdate=true;
    if(C){m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(b.ix.length*3),3);const CA=m.instanceColor.array;b.ix.forEach((i,j)=>{CA[j*3]=C[i*3];CA[j*3+1]=C[i*3+1];CA[j*3+2]=C[i*3+2];});}
    grp.add(m);}
  scene.add(grp);return grp;}
function grassFree(g){if(!g)return;scene.remove(g);if(g.isGrassGroup){for(const m of g.children)m.dispose();g.clear();}else if(g.dispose)g.dispose();}
/* v3.25 käyttäjä (nykäys pelissä): ruohon uudelleenrakennus (Ultralla 13–24 ms 6 m välein) jaetaan ruuduille: generaattori grassGen tekee enintään GRASS_BUDGET ms
   kerrallaan (updateGrass), vanha ruoho näkyy kunnes uusi vaihdetaan valmiina. rebuildGrass() tekee kaiken heti (asetukset, testit). */
const GRASS_BUDGET=3,GB={gen:null};
function rebuildGrass(){GB.gen=null;const g=grassGen(0);while(!g.next().done){}}
/* v4.65 käyttäjä: ruohoa ei kasva siihen, mihin on rakennettu (ei läpi lattian). Jokainen korsi tarkistetaan: rakennusosan laatikko GRASS_PAD m varalla,
   jos osan pohja on alle GRASS_CLR m maasta. Ruudut, joissa ei ole osia, ohitetaan heti (GBC, 4 m ruudut). */
const GRASS_PAD=.16,GRASS_CLR=1.5,GBC=new Set(),gbKey=(x,z)=>Math.floor(x/4)*4096+Math.floor(z/4);
function grassCells(cx,cz,R){GBC.clear();for(const p of pieces){if(Math.abs(p.x-cx)>R+4||Math.abs(p.z-cz)>R+4)continue;for(const [a,b] of [[-2,-2],[2,-2],[-2,2],[2,2],[0,0]])GBC.add(gbKey(p.x+a,p.z+b));}}
const _gbL=[];function grassBuilt(x,z,y){if(!GBC.size||!GBC.has(gbKey(x,z)))return false;gridQuery(x,z,GRASS_PAD,_gbL);
  for(const c of _gbL){if(c.t!=='b'||!c.owner||!c.owner.t)continue;if(x>c.minX-GRASS_PAD&&x<c.maxX+GRASS_PAD&&z>c.minZ-GRASS_PAD&&z<c.maxZ+GRASS_PAD&&c.minY<y+GRASS_CLR&&c.maxY>y-.4)return true;}return false;}
function* grassGen(budget){let gT=performance.now();let lv=+(SET.grass??1);grassDirty=false;if(AUTO.fx>=2)lv=0;else if(AUTO.fx>=1&&lv>=2)lv=1;   /* v1.12 automaattisäätö */
  const freeOld=()=>{for(const g0 of [grassIM,tallIM,...weedIMs])grassFree(g0);grassIM=null;tallIM=null;weedIMs=[];weedIM=null;};if(!lv||P.inDun){freeOld();return;}
  const tall=!!SET.tallGrass&&!(AUTO.fx>=1),weed=!!SET.weeds&&!(AUTO.fx>=1);let tn=0,TI=null;const WN0=[0,0,0];let WIs=null;
  const NO=NOPT.on,R0=NO?NOPT_GRASS_R:lv>=3?54:lv>=2?40:30,mgK=NO||typeof mgV!=='function'||megaLvl()<1?0:mgV('R')/(mgMob()?MGO:MGOD).R[0],R=R0*(1+.35*mgK)/* v4.79 Mega ja Giga: ruoho kauemmas (R0 = tavallisen pelin säde), uusi reuna-alue harvempana */,C=lv>=3?1.45*(NO?1:GRASS_ULTRA_C):lv>=2?1.8:2.6,UD=lv>=3&&!NO?GRASS_ULTRA_D:1,cx=P.pos.x,cz=P.pos.z,N=Math.ceil(Math.PI*R*R/(C*C))*6+10;
  const im=new THREE.InstancedMesh(GRASS_GEO,GRASS_MAT,N);im.castShadow=false;im.receiveShadow=true;im.frustumCulled=false;const TN=tall?Math.ceil(N/3)+8:0;
  if(tall){TI=new THREE.InstancedMesh(TALL_GEO,GRASS_MAT,TN);TI.castShadow=false;TI.receiveShadow=true;TI.frustumCulled=false;}
  const WN=weed?Math.ceil(N/2)+8:0;if(weed)WIs=WEED_GEOS.map(g=>{const m=new THREE.InstancedMesh(g,WEED_MAT,WN);m.castShadow=false;m.receiveShadow=true;m.frustumCulled=false;return m;});
  grassCells(cx,cz,R);let n=0;const i0=Math.floor((cx-R)/C),i1=Math.ceil((cx+R)/C),j0=Math.floor((cz-R)/C),j1=Math.ceil((cz+R)/C);
  for(let j=j0;j<=j1&&n<N-6;j++){if(budget&&performance.now()-gT>budget){yield 0;gT=performance.now();}for(let i=i0;i<=i1&&n<N-6;i++){const ox=(i+grassHash(i,j))*C,oz=(j+grassHash(j+7919,i-104729))*C;{const d2=(ox-cx)**2+(oz-cz)**2;if(d2>R*R||mgK&&d2>R0*R0*.64&&grassHash(i+211,j-157)>.62)continue;}
    const gi=Math.round((ox+HALF)/GS),gj=Math.round((oz+HALF)/GS);if(gi<0||gj<0||gi>=HN||gj>=HN)continue;const k=gj*HN+gi,bi=TBIOME[k];if(bi===255)continue;const D=GRASS_DEF[bi];
    const pv=vnoise(ox*.06+13,oz*.06-7)*.7+vnoise(ox*.23,oz*.23)*.3,patch=sstep(.38,.64,pv);if(patch<=0||grassHash(i*3+1,j*5+2)>D[0]*patch*.82||mudAt(ox,oz)>.22)continue;   /* v3.06 käyttäjä: vähemmän kasoissa – enemmän pienempiä, harvempia ryhmiä */
    const nt=2+Math.floor(grassHash(i+11,j-13)*3);
    if(weed&&WEED_K[bi]&&grassHash(i*17+3,j*7-11)<WEED_K[bi]*.55*patch*UD){const mx=WEED_MIX[bi]||WEED_MIX[0],hr=grassHash(i+71,j-29),ty=hr<mx[0]?0:hr<mx[0]+mx[1]?1:2,WI=WIs[ty],Hm=WEED_H[bi]||1.2,m=(ty===2?1:2)+Math.floor(grassHash(i+5,j+41)*3);   // v3.06/v3.07 rikkaruohot
      for(let t=0;t<m&&WN0[ty]<WN;t++){const a=grassHash(i*3+t,j*13-t)*TAU,d=Math.sqrt(grassHash(i+t*7,j-t*3))*.9,x=ox+Math.cos(a)*d,z=oz+Math.sin(a)*d,y=terrainH(x,z);if(y<.35||mudAt(x,z)>.22||grassBuilt(x,z,y))continue;
        if(t===0&&(pointBlocked(x,y+.3,z)||siteBlockedG(x,z)))break;const q=grassHash(i+61+t,j+5),hgt=(ty===2?.3:.35)+(Hm*(ty===2?.55:1)-.35)*Math.pow(q,1.25)*(.6+.4*grassHash(t+2,i)),wd=.6+grassHash(i+t,j*3+t)*.7;
        _grQ.setFromAxisAngle(_up,grassHash(i-13+t,j+23)*TAU);_grS.set(wd*(.7+hgt*.3),hgt,wd*(.7+hgt*.3));_grP.set(x,y-.04,z);_grM.compose(_grP,_grQ,_grS);WI.setMatrixAt(WN0[ty],_grM);
        _grC.setHex(WEED_COL[ty][0]).lerp(_grC2.setHex(WEED_COL[ty][1]),grassHash(i+19,j-9+t)*.7);WI.setColorAt(WN0[ty],_grC);WN0[ty]++;}}
    if(tall&&TALL_K[bi]&&tn<TN-4&&grassHash(i*13+5,j*11-3)<TALL_K[bi]*.42*patch*UD){const m=2+Math.floor(grassHash(i+3,j+29)*3);   // v3.02 korkea kasa
      for(let t=0;t<m&&tn<TN;t++){const a=grassHash(i*5+t,j*9-t)*TAU,d=Math.sqrt(grassHash(i+t*3,j-t))*.6,x=ox+Math.cos(a)*d,z=oz+Math.sin(a)*d,y=terrainH(x,z);if(y<.35||mudAt(x,z)>.22||grassBuilt(x,z,y))continue;
        if(t===0&&(pointBlocked(x,y+.3,z)||siteBlockedG(x,z)))break;const s=(.8+grassHash(i+51+t,j+3)*.45)*D[1];_grQ.setFromAxisAngle(_up,grassHash(i-9+t,j+19)*TAU);_grS.set(s,s*(.9+grassHash(t,j)*.35),s);_grP.set(x,y-.04,z);_grM.compose(_grP,_grQ,_grS);TI.setMatrixAt(tn,_grM);
        _grC.setHex(D[3]).lerp(_grC2.setHex(D[2]),grassHash(i+97,j-7+t)*.5);TI.setColorAt(tn,_grC);tn++;}}
    for(let t=0;t<nt;t++){const a=grassHash(i*7+t,j*3-t)*TAU,d=Math.sqrt(grassHash(i-t,j+t*5))*1.05,x=ox+Math.cos(a)*d,z=oz+Math.sin(a)*d,y=terrainH(x,z);if(y<.35||grassBuilt(x,z,y))continue;
      if(t===0&&(Math.abs(terrainH(x+.8,z)-y)>.9||pointBlocked(x,y+.3,z)||siteBlockedG(x,z)))break;
      const s=(.55+grassHash(i+31+t,j+17)*.6)*D[1]*(t===0?1:.75+grassHash(t,i)*.35);_grQ.setFromAxisAngle(_up,grassHash(i-5+t,j+9)*TAU);_grS.set(s,s,s);_grP.set(x,y-.03,z);_grM.compose(_grP,_grQ,_grS);im.setMatrixAt(n,_grM);
      _grC.setHex(D[3]).lerp(_grC2.setHex(D[2]),grassHash(i+77,j-3+t)*.45);im.setColorAt(n,_grC);n++;}}}
  // v1.38 (KORJAUKSET 28): ruohoton alue (kivinen vuori, kohteen ympäristö) → n = 0 eikä setColorAt-kutsua → instanceColor = null. Sama
  // GRASS_MAT on jo käännetty instanssiväreillä, joten three.js r128 kaatui piirrossa ("Script error"). Tyhjää ei lisätä näkymään.
  freeOld();const LK=lv>=3&&!NO?R*GRASS_LOD_K:1e9;   // v3.25 Ultra: kaukaiset kevyemmällä mallilla
  if(WIs)WIs.forEach((WI,k)=>{const wn=WN0[k];if(wn){const g0=grassSplit(WI,wn,'w'+k,WEED_GEOS_LOW[k],cx,cz,LK);weedIMs.push(g0);if(!weedIM||wn>weedIM.count)weedIM=g0;}WI.dispose();});   // KORJAUKSET 28: tyhjää ei lisätä
  grassC={x:cx,z:cz};GRASS_U.uGF.value.set(R-GRASS_FADE_W*(1+mgK)-8,R-8);   /* v3.24 käyttäjä: uloin reuna (uudelleenrakennus 6 m välein) häipyy ja kasvaa näkyviin GRASS_FADE_W m:n matkalla – ei äkillistä ilmestymistä */if(TI){if(tn)tallIM=grassSplit(TI,tn,'t',TALL_GEO_LOW,cx,cz,LK);TI.dispose();}   // KORJAUKSET 28: tyhjää ei lisätä
  if(n)grassIM=grassSplit(im,n,'g',GRASS_GEO_LOW,cx,cz,LK);im.dispose();}
function updateGrass(){GRASS_U.uPl.value.set(P.pos.x,P.pos.y,P.pos.z);if(P.inDun){if(grassIM)grassIM.visible=false;if(tallIM)tallIM.visible=false;for(const w of weedIMs)w.visible=false;return;}if(grassIM)grassIM.visible=true;if(tallIM)tallIM.visible=true;for(const w of weedIMs)w.visible=true;
  if(grassDirty&&GB.gen)GB.gen=null;   // asetus muuttui kesken → aloitetaan alusta
  if(!GB.gen&&(grassDirty||dist2(P.pos.x,P.pos.z,grassC.x,grassC.z)>36)){if(grassC.x>1e8||grassDirty&&!grassIM){rebuildGrass();return;}GB.gen=grassGen(GRASS_BUDGET);}   // ensimmäinen kerta heti
  if(GB.gen&&GB.gen.next().done)GB.gen=null;}

/* ---------------- v2.41 VARJOJEN OPTIMOINTI (SET.shOpt) ----------------
   Ennen: jokainen puu- ja kiviruutu (70 × 70 m) piirrettiin kokonaan auringon varjokarttaan, jos se edes osin leikkasi varjokameran –
   3–5 × enemmän kolmioita kuin varjoalueella oli. Nyt ruutujen meshit eivät heitä varjoa, vaan varjon heittävät erilliset varjomallit:
   - SHP.near/far (auringon varjo): ne puut ja kivet, joiden pallo leikkaa varjokameran (+ SH_MARGIN) ja joiden ruutu
     on näkyvissä (sama joukko kuin ennen, mutta puu kerrallaan). Yli SET.shLod m päässä yksinkertainen varjomalli NGEO_SHF.
   - Näkymättömät: yli SH_OCC m päässä olevat puut, joiden latva ei näy maaston takaa (silmä SH_EYE m kameran yläpuolella → varjo latautuu
     ennen kuin harjanteen yli näkee), jätetään pois.
   - SHP.fire (tulien ja soihdun varjot): täydet mallit lähimmän tulen ja soihdun kantamalta.
   Varjomallit ovat aina piilossa (visible=false), joten pääpiirto ohittaa ne. Varjopassin kääre (renderer.shadowMap.render) näyttää
   auringon mallit vain auringon varjon ajan ja tulien mallit vain pistevalojen varjojen ajan (three r128 testaa kerrokset pääkameraa vasten,
   joten kerroksia ei voi käyttää). Matriisit kopioidaan ruudun instanssista (sama asento). */
const SH_MARGIN=10,SH_MOVE=5,SH_OCC=30,SH_EYE=4,SH_TYPES=Object.keys(nodeIM).filter(t=>{const k=NODE[t].kind;return k==='tree'||k==='rock';});
const SHP={near:{},far:{},fire:{},cx:1e9,cz:1e9,ex:1e9,ey:1e9,ez:1e9,t:-1e9,ver:-1,on:null,fx:1e9,fy:1e9,fz:1e9,tx:1e9,ty:1e9,tz:1e9,fver:-1,fon:'',fs:0,n:0,nf:0,occ:0};
(function(){const cnt={};for(const n of nodes)if(!n.isLog)cnt[n.type]=(cnt[n.type]||0)+1;
  const mk=(geo,t,cap)=>{const im=new THREE.InstancedMesh(geo,NODE[t].kind==='tree'?treeMat:vcMat,cap);im.count=0;im.castShadow=true;im.receiveShadow=false;
    im.frustumCulled=false;im.matrixAutoUpdate=false;im.visible=false;im.userData.shp=1;scene.add(im);return im;};
  for(const t of SH_TYPES){const cap=(cnt[t]||0)+(POOL[t]||0)+8;SHP.near[t]=mk(NGEO[t],t,cap);SHP.far[t]=mk(NGEO_SHF[t]||NGEO[t],t,cap);SHP.fire[t]=mk(NGEO[t],t,cap);}
  /* varjopassin kääre: aurinko omilla malleillaan, pistevalot omillaan; muulloin kaikki piilossa */
  const sm=renderer.shadowMap,orig=sm.render,show=k=>{for(const t of SH_TYPES){SHP.near[t].visible=SHP.far[t].visible=k===1&&SHP.near[t].count+SHP.far[t].count>0;SHP.fire[t].visible=k===2&&SHP.fire[t].count>0;}};
  sm.render=function(lights,sc,cam){if(!SHP.on)return orig.call(this,lights,sc,cam);const d=[],p=[];for(const l of lights)(l.isDirectionalLight?d:p).push(l);
    const nu=this.needsUpdate;try{show(1);if(d.length)orig.call(this,d,sc,cam);this.needsUpdate=nu;show(2);if(p.length)orig.call(this,p,sc,cam);}finally{show(0);}};})();
const _shArr=[],_shFr=new THREE.Frustum(),_shSp=new THREE.Sphere(),_shN={},_shF={},_shR={};
function shpVer(){let v=0;for(const im of CHUNK_IMS)v+=im.instanceMatrix.version;return v;}
function shpCopy(dst,i,n){dst.instanceMatrix.array.set(n.im.instanceMatrix.array.subarray(n.idx*16,n.idx*16+16),i*16);}
function shpH(n){return (TREE_H[n.type]||2.2)*n.s;}
/* näkyykö kohteen latva silmästä: 10 näytettä suoralla, maasto yli → piilossa */
function shpSeen(ex,ey,ez,x,y,z){for(let k=1;k<10;k++){const t=k/10,px=ex+(x-ex)*t,pz=ez+(z-ez)*t,py=ey+(y-ey)*t;if(terrainH(px,pz)>py+.4)return false;}return true;}
function shpUse(on){for(const im of CHUNK_IMS){const c=im.userData.cs0&&!(on&&SHP.near[im.userData.type]);im.castShadow=c;if(im.userData.low)im.userData.low.castShadow=c;}   /* pois: alkuperäinen; päällä: varjomallityypit eivät heitä ruudusta */
  if(!on)for(const t of SH_TYPES){SHP.near[t].count=0;SHP.far[t].count=0;SHP.fire[t].count=0;}SHP.on=on;SHP.t=-1e9;SHP.fver=-1;}
function shpTick(){const on=SET.shOpt!==false;if(on!==SHP.on)shpUse(on);if(!on)return;
  const ver=shpVer(),now=performance.now();shpFire(ver);
  const sh=renderer.shadowMap.enabled&&sun.castShadow&&!P.inDun&&sun.intensity>0;
  if(!sh){if(SHP.n){for(const t of SH_TYPES){SHP.near[t].count=0;SHP.far[t].count=0;}SHP.n=0;}SHP.t=-1e9;return;}
  const T=sun.target.position,cp=camera.position;
  const lodS=(+SET.shLod||0)*(typeof mgV==='function'?mgV('L'):1),due=lodS!==SHP.lod||ver!==SHP.ver||dist2(T.x,T.z,SHP.cx,SHP.cz)>SH_MOVE*SH_MOVE||(cp.x-SHP.ex)**2+(cp.y-SHP.ey)**2+(cp.z-SHP.ez)**2>SH_MOVE*SH_MOVE||now-SHP.t>1500;
  if(!due||(now-SHP.t<120&&ver===SHP.ver&&lodS===SHP.lod))return;
  SHP.lod=lodS;SHP.ver=ver;SHP.t=now;SHP.cx=T.x;SHP.cz=T.z;SHP.ex=cp.x;SHP.ey=cp.y;SHP.ez=cp.z;
  sun.updateMatrixWorld();sun.target.updateMatrixWorld();sun.shadow.updateMatrices(sun);_shFr.copy(sun.shadow.getFrustum());
  const W=Math.max(sun.shadow.camera.right,sun.shadow.camera.top),sy=Math.max(.2,(sun.position.y-T.y)/(sun.position.distanceTo(T)||1)),Rq=W*1.42/sy+30;
  const lod=lodS,eyY=cp.y+SH_EYE;for(const t of SH_TYPES){_shN[t]=0;_shF[t]=0;}let occ=0;
  const list=Rq>160?nodes:nodesNear(T.x,T.z,Rq,_shArr);   /* laaja varjoalue (Ultra 220 m): kaikki solmut, muuten ruudukkohaku */
  for(const n of list){if(n.isLog||!n.alive||!n.im||!n.im.userData.chunk||!n.im.userData.on||!SHP.near[n.type])continue;
    const h=shpH(n);_shSp.center.set(n.x,n.y+h*.5,n.z);_shSp.radius=h*.6+2*n.s+SH_MARGIN;if(!_shFr.intersectsSphere(_shSp))continue;
    const dc=dist2(n.x,n.z,cp.x,cp.z);if(!SHP.noOcc&&dc>SH_OCC*SH_OCC&&!shpSeen(cp.x,eyY,cp.z,n.x,n.y+h,n.z)&&!shpSeen(cp.x,eyY,cp.z,n.x,n.y+h*.6,n.z)){occ++;continue;}
    const far=lod>0&&dist2(n.x,n.z,T.x,T.z)>lod*lod,dst=far?SHP.far[n.type]:SHP.near[n.type],c=far?_shF:_shN,i=c[n.type];if(i>=dst.instanceMatrix.count)continue;shpCopy(dst,i,n);c[n.type]=i+1;}
  let tot=0;for(const t of SH_TYPES){const a=SHP.near[t],b=SHP.far[t];a.count=_shN[t];b.count=_shF[t];a.instanceMatrix.needsUpdate=true;b.instanceMatrix.needsUpdate=true;tot+=a.count+b.count;}
  SHP.n=tot;SHP.occ=occ;sun.shadow.needsUpdate=true;}
/* tulien ja soihdun varjot: täydet mallit valon kantamalta (päivitys, kun valo liikkuu yli 1 m tai puut muuttuvat) */
function shpFire(ver){const L=LIGHTS[0],tl=torchLight,a=L.castShadow&&L.intensity>0&&!P.inDun,b=tl.castShadow&&tl.intensity>0&&!P.inDun,key=(a?1:0)+(b?2:0)+'';
  if(!a&&!b){if(SHP.nf){for(const t of SH_TYPES)SHP.fire[t].count=0;SHP.nf=0;}SHP.fon=key;return;}
  const lp=L.position,tp=tl.position;
  if(key===SHP.fon&&ver===SHP.fver&&(!a||dist2(lp.x,lp.z,SHP.fx,SHP.fz)<1&&Math.abs(lp.y-SHP.fy)<1)&&(!b||dist2(tp.x,tp.z,SHP.tx,SHP.tz)<1&&Math.abs(tp.y-SHP.ty)<1))return;
  SHP.fon=key;SHP.fver=ver;SHP.fx=lp.x;SHP.fy=lp.y;SHP.fz=lp.z;SHP.tx=tp.x;SHP.ty=tp.y;SHP.tz=tp.z;for(const t of SH_TYPES)_shR[t]=0;
  const stamp=++SHP.fs;   /* sama puu kerran, vaikka kumpikin valo on lähellä */
  const add=(p,r)=>{nodesNear(p.x,p.z,r+6,_shArr);for(const n of _shArr){if(n.isLog||!n.im||!n.im.userData.chunk||!n.im.userData.on||!SHP.fire[n.type]||n._shf===stamp)continue;n._shf=stamp;
    const dst=SHP.fire[n.type],i=_shR[n.type];if(i>=dst.instanceMatrix.count)continue;shpCopy(dst,i,n);_shR[n.type]=i+1;}};
  if(a)add(lp,L.shadow.camera.far);if(b)add(tp,tl.shadow.camera.far);
  let tot=0;for(const t of SH_TYPES){const im=SHP.fire[t];im.count=_shR[t];im.instanceMatrix.needsUpdate=true;tot+=im.count;}SHP.nf=tot;
  if(typeof shDirty!=='undefined')shDirty=true;}
