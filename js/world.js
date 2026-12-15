/* Hiidenmaa – world.js
   Maailman muoto: korkeusfunktio, biomit, paikkojen sijainnit (LOC) */
'use strict';

/* ---------------- WORLD LAYOUT ---------------- */
// Maailma on suunniteltu "yksikkökoordinaatteihin" (vanha ±200 m kartta) ja skaalataan kertoimella WS.
// Isot muodot (vuoret, nummi, järvi, biomit) skaalautuvat, pienet yksityiskohdat pysyvät metreinä.
const WS=1.75;
const HALF=350, GN=350, GS=HALF*2/GN, HN=GN+1;
const DUN={x:900,y:60,z:900}; // hautakummun sisätila (erillinen tila, kartan ulkopuolella)
// Kuusi karttaa. Kaikki mitat yksikkökoordinaateissa (kerrotaan WS:llä). Paikat voivat olla missä suunnassa tahansa:
// tarinatekstit laskevat ilmansuunnat (dirIn / dirText). Biomiparametrit (valinnaiset): moorR = nummen säde (68),
// mtnH = vuoribiomin alaraja metreinä (23), meadowT = niittyjen osuus metsän seassa (0,33). Kartalla on oltava vuoria
// (mtn tai peak, yli 23 m), jotta rautaa löytyy, ja nummi Hautakummun ympärillä.
const MAPS=[
  {name:'Hiidenmaa',ox:0,oz:0,
    loc:{spawn:[0,6],barrow:[-118,92],circle:[-92,138],ruinF:[52,-40],ruinM:[-34,-122],ruinC:[150,24],rune1:[5,0],rune2:[-64,48],rune3:[22,-92]},
    center:[0,0],mtn:{dx:0,dz:-1,a:55,b:125,h:36},moor:[-108,112],lakes:[[58,48,42,13]],east:1,aarni:[[95,-22,46],[-78,-12,40]]},
  {name:'Kalmansaaret',ox:57,oz:-23,
    loc:{spawn:[4,10],barrow:[-112,98],circle:[-86,140],ruinF:[88,-52],ruinM:[-40,-118],ruinC:[150,28],rune1:[9,4],rune2:[-80,92],rune3:[-34,-92]},
    mtn:null,peak:[-40,-128,48,34],moor:[-104,114],lakes:[[-71,118,13,7],[40,4,14,12],[85,-73,10,6]],east:0,aarni:[[88,-52,40]],
    islands:[[0,8,74],[-100,112,72],[88,-52,64],[-40,-118,64],[150,28,42],[40,110,50]],
    bars:[[0,8,-100,112],[0,8,88,-52],[0,8,-40,-118],[88,-52,150,28],[0,8,40,110]]},
  {name:'Tunturinniemi',ox:-41,oz:88,
    loc:{spawn:[6,40],barrow:[-116,118],circle:[-88,150],ruinF:[78,52],ruinM:[-30,-62],ruinC:[152,74],rune1:[11,34],rune2:[-62,92],rune3:[18,-22]},
    mtn:{dx:0,dz:-1,a:-5,b:70,h:52},moor:[-104,128],lakes:[[64,104,30,10]],east:1,aarni:[[95,40,42],[-80,40,38]]},
  // Routasaari: vuoristo idässä, pitkät tunturirinteet (matala vuoriraja), nummi ja kumpu luoteessa, vähän niittyjä
  {name:'Routasaari',ox:-73,oz:41,
    loc:{spawn:[-70,30],barrow:[-102,-100],circle:[-62,-128],ruinF:[-10,92],ruinM:[92,-24],ruinC:[-138,58],rune1:[-64,24],rune2:[-92,-56],rune3:[34,8]},
    center:[-70,30],mtn:{dx:1,dz:0,a:15,b:100,h:46},moor:[-100,-104],moorR:58,mtnH:18,meadowT:.24,lakes:[[-12,-40,30,10],[40,112,24,9]],east:0,aarni:[[-24,124,36]]},
  // Aarnikorpi: synkkiä aarnimetsiä joka puolella, keskellä pohjoisessa yksinäinen tunturi, kumpu idän nummella, niittyjä vähän
  {name:'Aarnikorpi',ox:119,oz:-67,
    loc:{spawn:[0,118],barrow:[112,46],circle:[142,8],ruinF:[-62,22],ruinM:[8,-96],ruinC:[-118,104],rune1:[6,112],rune2:[76,72],rune3:[2,-34]},
    center:[0,118],mtn:null,peak:[10,-66,58,52],moor:[112,42],meadowT:.14,lakes:[[64,104,26,10]],east:0,aarni:[[-92,0,62],[64,-108,46],[-34,64,40],[110,-50,30]]},
  // Nummiluodot: iso keskijärvi, laaja nummi pohjoisessa kummun ympärillä, tunturi kaakossa, paljon niittyjä lännessä
  {name:'Nummiluodot',ox:-29,oz:-131,
    loc:{spawn:[-112,4],barrow:[6,-118],circle:[52,-128],ruinF:[-82,-82],ruinM:[88,96],ruinC:[134,-24],rune1:[-106,8],rune2:[-48,-90],rune3:[58,62]},
    center:[-112,4],peak:[92,92,58,52],mtn:null,moor:[8,-112],moorR:88,meadowT:.46,lakes:[[0,0,66,14]],east:0,aarni:[[-92,92,40]]},
];
/* v4.44 ONLINE vieras: isännän kartta ja seed tulevat sessionStoragesta (hmo_netjoin, net.js netJoin) – vieraan omat asetukset (hmo_map/hmo_seed) eivät muutu */
const NET_JOIN0=(()=>{try{const j=JSON.parse(sessionStorage.getItem('hmo_netjoin')||'null');return j&&j.code&&j.mapId>=0&&j.mapId<MAPS.length?j:null;}catch(e){return null;}})();
const MAP_ID=(()=>{if(NET_JOIN0)return NET_JOIN0.mapId|0;try{const v=+localStorage.getItem('hmo_map');return v>=0&&v<MAPS.length?v|0:0;}catch(e){return 0;}})();
const MAP=MAPS[MAP_ID];
/* v2.69 MAAILMAN SEED: löytöpaikat (portit, rauniot, arkkukivet, riimukivet paitsi rannan aloituskivi, Avaimen kätkijä, leirit, kiviröykkiöt,
   kyltit) ja kasvillisuus arvotaan seedin mukaan; saaren muoto, aloituspaikka, Hautakumpu ja Kalmankehä pysyvät kartan mukaan. Seed valitaan
   ennen skriptien latausta (localStorage hmo_seed, kuten kartta) → vaihto = sivun uudelleenlataus (main.js switchMap). SEED 0 = vanhat
   kiinteät paikat (tallennukset ennen v2.69). Ensikäynnillä arvotaan heti uusi seed ja maailma merkitään tuoreeksi (hmo_fresh), jolloin
   ensimmäinen uusi maailma alkaa ilman uudelleenlatausta. */
const SEED_MAX=999999,newSeed=()=>1+Math.floor(Math.random()*SEED_MAX);
const SEED=(()=>{if(NET_JOIN0){const v=+NET_JOIN0.seed;return v>0&&v<=SEED_MAX?v|0:0;}try{const raw=localStorage.getItem('hmo_seed');if(raw===null&&/"name"/.test(localStorage.getItem('hmo_slots')||'')){localStorage.setItem('hmo_seed','0');return 0;}   /* vanha pelaaja: tallennukset ovat seed 0:ssa → ei turhaa uudelleenlatausta */
  if(raw===null){const v=newSeed();localStorage.setItem('hmo_seed',String(v));localStorage.setItem('hmo_fresh',MAP_ID+':'+v);return v;}
  const v=+raw;return v>0&&v<=SEED_MAX?v|0:0;}catch(e){return 0;}})();
// seedin sekoitus satunnaislukujen siemeneen: SEED 0 palauttaa alkuperäisen (vanhat tallennukset pysyvät ennallaan)
function seedMix(a){return SEED?(Math.imul((a^Math.imul(SEED,0x9E3779B1))>>>0,2654435761)^SEED)>>>0:a;}
const LOC={};
for(const k in MAP.loc){const [u,v]=MAP.loc[k];LOC[k]={x:u*WS,z:v*WS};}
// Ilmansuunta paikkaan k (oletuksena aloituspaikasta) olosijassa, esim. "lounaassa". Pohjoinen = −z.
const DIRS_IN=['pohjoisessa','koillisessa','idässä','kaakossa','etelässä','lounaassa','lännessä','luoteessa'];
function dirIn(k,from){const f=from||LOC.spawn,L=LOC[k],a=Math.atan2(L.x-f.x,-(L.z-f.z));return DIRS_IN[((Math.round(a/(Math.PI/4))%8)+8)%8];}
Object.assign(LOC.barrow,{name:'Hautakumpu'});Object.assign(LOC.circle,{name:'Kalmankehä'});
Object.assign(LOC.ruinF,{name:'Metsäraunio'});Object.assign(LOC.ruinM,{name:'Vuoriraunio'});Object.assign(LOC.ruinC,{name:'Rantaraunio'});
// Aarnimetsät (yksikkökoordinaatit): korkeat, tuuheat ja synkät metsät.
const AARNI=MAP.aarni.map(([x,z,r])=>({x,z,r}));
/* Hautakummun kohouma (lisätään litistetyn maan päälle). v2.43: kumpu jatkuu portin taakse (portti x + 10,5 m, landmarks.js): 5,2 m korkea
   kieleke, joka laskee nollaan juuri ennen porttia (bdx 8,5 → 10,2) → portin ja kummun väli umpeen; portin edusta ja portaat ennallaan.
   Leveys ±4,2 m, häivytys ±6,5 m:iin (portin kiviseinien takana). Väri (render.js) nurmi, kun kohouma > 0,2 m. */
const BARROW_EXT=5.2;
function barrowMound(x,z){const bdx=x-LOC.barrow.x,bdz=z-LOC.barrow.z,bd=Math.hypot(bdx,bdz);let mh=bd<10?6.5*(1-(bd/10)**2):0;
  if(bdx>0&&bdx<10.2){const ext=BARROW_EXT*sstep(10.2,8.5,bdx)*sstep(6.5,4.2,Math.abs(bdz));if(ext>mh)mh=ext;}
  if(bdx>6.4)mh*=1-sstep(6.4,8,bdx)*sstep(4.6,3.2,Math.abs(bdz));   // v2.49 lovi portin taakse (kivimassa täyttää) → maa aukon edessä tasainen
  return mh;}
const FLATS=[
  {x:LOC.barrow.x,z:LOC.barrow.z,r:18,h:4},
  {x:LOC.circle.x,z:LOC.circle.z,r:15,h:6},
];
function segDist(u,v,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,t=clamp(((u-ax)*dx+(v-az)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(u-(ax+dx*t),v-(az+dz*t));}
function baseHeight(x,z){
  const u=x/WS,v=z/WS,d=Math.hypot(u,v),M=MAP,ou=u+M.ox,ov=v+M.oz;
  let h=3.5+(fbm(ou*.011+31,ov*.011-17,5)-.5)*24;
  h+=(fbm(x*.045,z*.045,2)-.5)*2.5;
  if(M.mtn){const m=sstep(M.mtn.a,M.mtn.b,u*M.mtn.dx+v*M.mtn.dz);if(m>0)h+=m*(12+ridge(ou*.018+3,ov*.018)*M.mtn.h);}
  if(M.peak){const [px,pz,r,ph]=M.peak,m=sstep(r,r*.2,Math.hypot(u-px,v-pz));if(m>0)h+=m*(10+ridge(ou*.02+3,ov*.02)*ph);}
  const md=Math.hypot(u-M.moor[0],v-M.moor[1]);
  h=lerp(h,2.8+(fbm(ou*.03,ov*.03,3)-.5)*7,sstep(85,40,md)*.85);
  for(const [lx,lz,lr,dep] of M.lakes){const ld=Math.hypot(u-lx,v-lz);h-=sstep(lr,lr*.3,ld)*dep;}
  const C=M.center||M.loc.spawn,sd=Math.hypot(u-C[0],v-C[1]);
  h=lerp(h,5+(fbm(ou*.03,ov*.03,2)-.5)*3,sstep(46,14,sd));
  if(M.east)h-=sstep(110,175,u)*7;
  if(M.islands){
    // saaristo: maa vain saarilla, saaret yhdistetty matalilla hiekkasärkillä (kävellen kuljettavia)
    let land=0;const nz=(fbm(ou*.04+7,ov*.04,2)-.5)*28;
    for(const [ix,iz,ir] of M.islands)land=Math.max(land,sstep(ir,ir-28,Math.hypot(u-ix,v-iz)+nz));
    let bar=0;for(const [ax,az,bx,bz] of M.bars)bar=Math.max(bar,sstep(9,4,segDist(u,v,ax,az,bx,bz)));
    h=Math.max(lerp(-9,h,land),lerp(-9,.8,bar));
  }
  h=lerp(h,-14,sstep(170,198,d));
  return h;
}
for(const k of ['ruinF','ruinM','ruinC']){const L=LOC[k];FLATS.push({x:L.x,z:L.z,r:7,h:Math.max(2,baseHeight(L.x,L.z))});}
function heightFn(x,z){
  let h=baseHeight(x,z);
  for(const f of FLATS){const t=sstep(f.r+12,f.r,Math.hypot(x-f.x,z-f.z));if(t>0)h=lerp(h,f.h,t);}
  h+=barrowMound(x,z);
  if(h<-.6)h*=1+1.6*sstep(-.6,-6,h);   // v2.18: pohja syvenee jyrkästi rannan jälkeen (−9 → −23 m, −14 → −36 m); ranta ja maa ennallaan
  return h;
}
function inAarni(x,z){const u=x/WS,v=z/WS;for(const A of AARNI)if(Math.hypot(u-A.x,v-A.z)<A.r+(fbm(u*.06+5,v*.06,2)-.5)*16)return true;return false;}
function biomeAt(x,z,h){
  if(h<1.1)return h<-.4?'sea':'beach';
  const u=x/WS,v=z/WS;
  if(Math.hypot(u-MAP.moor[0],v-MAP.moor[1])<(MAP.moorR||68)+(fbm(u*.05,v*.05,2)-.5)*24)return 'moor';
  if(h>(MAP.mtnH||23))return 'mountain';
  if(h>1.6&&h<Math.min(20,(MAP.mtnH||23)-1)&&inAarni(x,z))return 'aarni';
  const C=MAP.center||MAP.loc.spawn,d=Math.hypot(u-C[0],v-C[1]),dn=(fbm(u*.04+9,v*.04,2)-.5)*26;
  if(d<40+dn)return 'meadow';                                   // aloitusniitty pysyy aina niittynä
  // v0.82: uudet biomit vievät tilaa metsältä ja niityltä (vuori, nummi, aarnimetsä ja ranta ennallaan)
  const mH=MAP.mtnH||23;
  if(h>mH-6){if(ridge(u*.035+11,v*.035-4)>.62)return 'rakka';return 'tunturi';}  // puurajan yläpuolinen rinne + louhikot
  let wet=fbm(u*.025+21,v*.025-8,3);for(const [lx,lz,lr] of MAP.lakes){const ld=Math.hypot(u-lx,v-lz);if(ld<lr*1.7)wet+=.18*(1-ld/(lr*1.7));}
  if(h<4.2&&wet>.6)return 'suo';
  if(h>6&&fbm(u*.022+77,v*.022-33,3)>.58)return 'kangas';       // kuivat harjut
  const mv=fbm(u*.02-40,v*.02+12,3),mt=MAP.meadowT??.33;
  if(d<52+dn)return 'koivu';                                    // aloitusniittyä kiertää koivulehto
  if(mv<mt)return 'meadow';
  if(mv<mt+.07)return 'koivu';                                  // niityn ja metsän välissä
  return 'forest';
}
// v0.82: biomien nimet ja ominaisuudet (näkyvät minikartan alla ja repussa). zoneAt = biomi + lumihuiput erikseen.
const BIOMES={
  meadow:{n:'Rantaniitty',temp:'Leuto',danger:1,life:'Peurat ja villikarjut',foe:'Öisin sudet ja hiidet',res:'Oksat, kivet, puolukat, yksittäiset koivut'},
  koivu:{n:'Koivulehto',temp:'Leuto',danger:1,life:'Peuroja tavallista enemmän',foe:'Vähän vihollisia',res:'Koivut, puolukat, sienet, oksat'},
  forest:{n:'Korpimetsä',temp:'Viileä',danger:2,life:'Peurat ja villikarjut',foe:'Sammalhiidet, öisin sudet ja Suonäkki',res:'Kuuset, koivut, sienet, kuparisuonet'},
  suo:{n:'Upposuo',temp:'Kostea ja viileä',danger:2,life:'Villikarjut',foe:'Sammalhiidet, öisin sudet ja Suonäkki',res:'Puolukat, kelot, sienet',note:'Upottava maa: liike 15 % hitaampaa'},
  kangas:{n:'Jäkäläkangas',temp:'Kuiva',danger:1,life:'Peurat',foe:'Öisin sudet',res:'Männyt (pihka), kivet, piikivi',note:'Piikiveä ja kiviä tavallista enemmän'},
  aarni:{n:'Aarnimetsä',temp:'Kolea',danger:3,life:'Harvinaisia',foe:'Sammalhiidet ja sudet',res:'Aarnipuut (vaatii rautakirveen), sienet'},
  moor:{n:'Kalmanummi',temp:'Kolea',danger:3,life:'Villikarjut',foe:'Kalmot',res:'Kelot, kivet'},
  tunturi:{n:'Tunturikangas',temp:'Kylmä',danger:2,life:'Peurat',foe:'Sudet',res:'Kääpiökoivut, variksenmarjat, kivet'},
  rakka:{n:'Rakka',temp:'Kylmä',danger:2,life:'Vähän eläimiä',foe:'Sudet',res:'Lohkareet, kuparisuonet',note:'Kuparisuonia tavallista enemmän'},
  mountain:{n:'Kivivuori',temp:'Kylmä',danger:2,life:'Peurat',foe:'Sudet',res:'Rautasuonet, lohkareet, kuuset'},
  peak:{n:'Routahuiput',temp:'Jäätävä',danger:3,life:'Ei juuri eläimiä',foe:'Sudet',res:'Rautasuonet',note:'Kylmä: lämmin varustus tarpeen'},
  beach:{n:'Hietaranta',temp:'Leuto',danger:1,life:'Peurat ja villikarjut',foe:'Öisin sudet ja hiidet',res:'Kivet, oksat'},
  sea:{n:'Meri',temp:'Kylmä vesi',danger:1,life:'–',foe:'–',res:'–',note:'Uiminen kuluttaa kestävyyttä'},
};
function zoneAt(x,z){const h=terrainH(x,z),b=biomeAt(x,z,h);return b==='mountain'&&h>33?'peak':b;}
const HGT=new Float32Array(HN*HN);
for(let iz=0;iz<HN;iz++)for(let ix=0;ix<HN;ix++)HGT[iz*HN+ix]=heightFn(-HALF+ix*GS,-HALF+iz*GS);
const HGT0=HGT.slice(),TERRA={}; // alkuperäinen korkeuskartta ja lapiolla muokatut kärjet (indeksi → korkeus)
/* v2.65 TARKKA MAANMUOKKAUS: lapion/kuokan koskemat 16 × 16 m lohkot (FT_CS × FT_CS ruutua) saavat oman 1 m verkon (FT_S = 2 → 4× kärkiä
   ruutua kohden). FT_IDX[lohko] = laikun indeksi + 1, FT_P = laikut {cx,cz,h,h0,mud,c0,mesh}. terrainH lukee laikun tarkat korkeudet (sama
   kolmiojako kuin karkeassa verkossa). Laikut ja niiden verkot: resources.js (ftEnsure, ftTool, ftList/ftApply/ftReset). */
const FT_CS=8,FT_S=2,FT_NV=FT_CS*FT_S+1,FT_CN=Math.ceil(GN/FT_CS),FT_IDX=new Int32Array(FT_CN*FT_CN),FT_P=[];let FT_ANY=false;
function ftH(p,gx,gz){const F=FT_S,lx=(gx-p.cx*FT_CS)*F,lz=(gz-p.cz*FT_CS)*F,ix=Math.min(FT_NV-2,lx|0),iz=Math.min(FT_NV-2,lz|0),fx=lx-ix,fz=lz-iz,i=iz*FT_NV+ix,H=p.h;
  const h00=H[i],h10=H[i+1],h01=H[i+FT_NV],h11=H[i+FT_NV+1];if(fx+fz<1)return h00+(h10-h00)*fx+(h01-h00)*fz;return h11+(h01-h11)*(1-fx)+(h10-h11)*(1-fz);}
function terrainH(x,z){
  const gx=(x+HALF)/GS,gz=(z+HALF)/GS;
  if(gx<0||gz<0||gx>=GN||gz>=GN)return SEA_FLOOR;
  if(FT_ANY){const pi=FT_IDX[((gz/FT_CS)|0)*FT_CN+((gx/FT_CS)|0)];if(pi)return ftH(FT_P[pi-1],gx,gz);}
  const ix=gx|0,iz=gz|0,fx=gx-ix,fz=gz-iz,i=iz*HN+ix;
  const h00=HGT[i],h10=HGT[i+1],h01=HGT[i+HN],h11=HGT[i+HN+1];
  if(fx+fz<1)return h00+(h10-h00)*fx+(h01-h00)*fz;
  return h11+(h01-h11)*(1-fx)+(h10-h11)*(1-fz);
}
function biomeHere(x,z){return biomeAt(x,z,terrainH(x,z));}
/* v2.20: ylämäen hidastus (pelaaja ja kaikki olennot). Rinteen kulma liikkeen suuntaan (0,6 m näyte): 0° = täysi nopeus, 90° = puolet,
   väliltä suoraan kulman mukaan (nopeus × (1 − 0,5 · kulma/90°)). Alamäki ei hidasta. (dx,dz) = liikesuunta (yksikkövektori). */
function uphillK(x,z,dx,dz){const sl=(terrainH(x+dx*.6,z+dz*.6)-terrainH(x,z))/.6;return sl>0?1-.5*Math.atan(sl)/(Math.PI/2):1;}
/* v2.18: MAAILMAN RAJA MERELLÄ. Raja on 3× kauempana rannasta kuin ennen (vanha raja HALF + 15 m). Jokaiseen suuntaan (360 lohkoa) haetaan
   uloin maa (korkeus > −0,4), raja = ranta + 3 × (vanha raja − ranta), rajattu 365…640 m ja pehmennetty naapurilohkoilla. seaBorder(x,z) = säde. */
const SEA_FLOOR=-40,SEA_OLD=HALF+15,SEA_B=(function(){const N=360,c=new Float32Array(N),o=new Float32Array(N);
  for(let i=0;i<N;i++){const a=i/N*Math.PI*2,sx=Math.sin(a),cz=Math.cos(a);let r0=0;for(let r=SEA_OLD;r>=0;r-=2)if(terrainH(sx*r,cz*r)>-.4){r0=r;break;}c[i]=r0;}
  for(let i=0;i<N;i++){let s=0;for(let j=-6;j<=6;j++)s+=c[(i+j+N)%N];const cr=s/13;o[i]=clamp(cr+3*(SEA_OLD-cr),SEA_OLD,640);}return o;})();
function seaBorder(x,z){const a=Math.atan2(x,z),f=((a/(Math.PI*2))*360+360)%360,i=f|0,t=f-i;return lerp(SEA_B[i],SEA_B[(i+1)%360],t);}

/* ---------------- LÖYTÖPAIKAT: portaalit, rauniot, arkkukivet, lisäriimukivet ---------------- */
// Sijainnit arvotaan kartan mukaan (sama joka kerta samalla kartalla), maasto tasoitetaan ja paikat lisätään LOC:iin,
// jolloin metsä ja kivet väistävät niitä (resources.js) ja kartta osaa näyttää ne löydettyään.
const SITE_MOVE=['ruinF','ruinM','ruinC','rune2','rune3'],SITE_MOVE_PREF={ruinF:'forestR',ruinM:'mountain',ruinC:'coast',rune2:'moorEdge',rune3:'mtnFoot'};
// v2.69 seedillä siirrettävien paikkojen teemaehto
function sitePrefOk(pref,x,z,h){const b=biomeAt(x,z,h),mH=MAP.mtnH||23;
  if(pref==='forestR')return b==='forest'||b==='koivu';
  if(pref==='mountain')return b==='mountain'||b==='tunturi'||b==='rakka';
  if(pref==='coast'){if(h>6)return false;for(let a=0;a<8;a++)if(terrainH(x+Math.cos(a*.785)*30,z+Math.sin(a*.785)*30)<-.4)return true;return false;}
  const near=(r,f)=>{for(let a=0;a<12;a++){const xx=x+Math.cos(a*.524)*r,zz=z+Math.sin(a*.524)*r,hh=terrainH(xx,zz);if(f(biomeAt(xx,zz,hh),hh))return true;}return false;};
  if(pref==='moorEdge')return b==='moor'?near(26,bb=>bb!=='moor'):near(24,bb=>bb==='moor');   // nummen laidalla (kummalla puolella tahansa)
  if(pref==='mtnFoot')return b!=='mountain'&&b!=='rakka'&&h>4&&near(42,(bb,hh)=>bb==='mountain'||bb==='rakka'||hh>mH-4);   // tunturin juurella
  return true;}
const SITE_DEFS=[
  {k:'portal1',kind:'portal',name:'Routaportti',pref:'mountain'},
  {k:'portal2',kind:'portal',name:'Kalmankammion portti',pref:'moor'},
  {k:'portal3',kind:'portal',name:'Aarnihaudan portti',pref:'aarni'},
  {k:'poiR1',kind:'ruin',name:'Sortunut talo'},{k:'poiR2',kind:'ruin',name:'Raunioitunut tupa'},
  {k:'poiR3',kind:'ruin',name:'Hylätty talonpohja'},{k:'poiR4',kind:'ruin',name:'Murtunut linnake'},
  {k:'poiK1',kind:'rock',name:'Arkkukivi'},{k:'poiK2',kind:'rock',name:'Hohtava arkkukivi'},{k:'poiK3',kind:'rock',name:'Sammaltunut arkkukivi'},
  {k:'runeA',kind:'rune',name:'Riimukivi'},{k:'runeB',kind:'rune',name:'Riimukivi'},{k:'runeC',kind:'rune',name:'Riimukivi'},
  {k:'runeD',kind:'rune',name:'Riimukivi'},{k:'runeE',kind:'rune',name:'Riimukivi'},{k:'runeF',kind:'rune',name:'Riimukivi'},
];
(function(){
  const rg=mulberry32(seedMix(9001+MAP_ID*77)),S0=LOC.spawn;
  const flatten=(x,z,r,h)=>{const R=r+10;for(let iz=Math.max(0,Math.floor((z-R+HALF)/GS));iz<=Math.min(GN,Math.ceil((z+R+HALF)/GS));iz++)for(let ix=Math.max(0,Math.floor((x-R+HALF)/GS));ix<=Math.min(GN,Math.ceil((x+R+HALF)/GS));ix++){
    const d=Math.hypot(-HALF+ix*GS-x,-HALF+iz*GS-z),t=sstep(R,r,d);if(t>0){const i=iz*HN+ix;HGT[i]=lerp(HGT[i],h,t);HGT0[i]=HGT[i];}}};
  /* v2.69: seedillä myös kartan nimetyt rauniot ja riimukivet 2–3 omille teemapaikoilleen (rannan aloituskivi rune1 pysyy). Vanha paikka varalla. */
  const DEFS=SEED?[...SITE_MOVE.map(k=>({k,kind:/^rune/.test(k)?'rune':'ruin',name:LOC[k].name,move:1,pref:SITE_MOVE_PREF[k]})),...SITE_DEFS]:SITE_DEFS;
  const OLD={};if(SEED)for(const k of SITE_MOVE){OLD[k]=LOC[k];delete LOC[k];}
  for(const D of DEFS){
    const rune=D.kind==='rune',minOther=rune?42:68,minSpawn=rune?(D.k==='runeA'?32:60):75;let best=null;
    for(let t=0;t<6000&&!best;t++){
      const x=(rg()*2-1)*HALF*.78,z=(rg()*2-1)*HALF*.78,h=terrainH(x,z);
      if(D.move&&t<4500&&!sitePrefOk(D.pref,x,z,h))continue;   /* v2.69 teemapaikka (metsä, vuori, ranta, nummen laita, tunturin juuri) */
      if(h<2.2||h>(D.pref==='mountain'&&t<2500?60:22))continue;
      if(Math.hypot(x-S0.x,z-S0.z)<minSpawn||(D.k==='runeA'&&Math.hypot(x-S0.x,z-S0.z)>110))continue;
      let bad=false;for(const k in LOC){const L=LOC[k],m=(k==='spawn'||k==='barrow'||k==='circle')?Math.max(minOther,k==='spawn'?minSpawn:(D.move&&rune?40:75)):minOther;const mm=D.pref==='mountain'&&!L.kind&&/^(ruin|rune)/.test(k)?30:(L.kind==='rune'&&!rune?55:m);if(Math.hypot(x-L.x,z-L.z)<mm){bad=true;break;}}
      if(bad)continue;
      let lo=h,hi=h;for(let a=0;a<8;a++){const hh=terrainH(x+Math.cos(a*.785)*8,z+Math.sin(a*.785)*8);lo=Math.min(lo,hh);hi=Math.max(hi,hh);}
      if(lo<1.3||hi-lo>(D.pref==="mountain"&&t<2500?10:(t<4000?4.5:7)))continue;
      if(D.pref&&!D.move&&t<2500){const b=biomeAt(x,z,h);if(b!==D.pref)continue;}
      best={x,z};
    }
    if(!best&&D.move)best={x:OLD[D.k].x,z:OLD[D.k].z};   // v2.69 varalla kartan oma paikka
    if(!best){const a=rg()*TAU;best={x:S0.x+Math.cos(a)*150,z:S0.z+Math.sin(a)*150};}
    const h=Math.max(2.2,terrainH(best.x,best.z));
    if(!rune)flatten(best.x,best.z,D.kind==='portal'?9:8,h);
    if(D.move){LOC[D.k]=Object.assign(OLD[D.k],{x:best.x,z:best.z});continue;}   // v2.69 nimetty kartan paikka (ei kind-kenttää, kuten ennen)
    LOC[D.k]={x:best.x,z:best.z,name:D.name,kind:D.kind,ax:rg()<.5?'x':'z'};
  }
})();
