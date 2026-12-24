'use strict';
/* v4.20 METSÄN VALOPYLVÄÄT (käyttäjä 12.12.): harvinainen tunnelma metsässä. Kirkkaana (selkeä sää, ei pilvimattoa) ja tyynenä
   päivänä, kun aurinko on 45° ± 20° korkeudella (kirkkaimmillaan 45°:ssa), puiden latvusten reunoilta ja oksien väleistä laskeutuu
   kellertäviä valopylväitä vinosti auringon suunnasta maahan. Vain yhdessä lehtokeskittymässä (puuston tiheimmät kohdat metsäbiomeissa, ks. FR_BIO) (FR_N puuta, voimakkain keskellä,
   hiipuu reunoille). Läpinäkyvyys ja paksuus riippuvat etäisyydestä ja katsesuunnasta (vastavaloon katsoessa kirkkaampi ja leveämpi).
   Harvinaisuus: lehtokeskittymä vain puuston tiheimmissä kohdissa (FR_DENSE) ja vain osana päivistä (FR_DAY_P).
   Säteet ovat läpikuultavia, lähtevät kapeina latvuksen reunalta tai oksien/kerrosten välistä (FR_TREE) ja levenevät alaspäin.
   Suorituskyky: yksi instanssipiirto (enintään FR_N × 3 nelikulmiota), kääntö kameraa kohti ja pituus varjostimessa (ei matriisipäivityksiä);
   prosessorilla vain voimakkuudet ja 1,5 s välein lehdon puut. Asetus SET.forestRays (Grafiikka; v4.25 esiasetukset Medium … Ultra).
   Vain näkymä – ei vaikuta pelilogiikkaan. */
/* v4.25 käyttäjä ("en ole nähnyt vielä yhtäkään … toimii, selkeämpiä, voimakkaampia, useampia; DEV-lennossa myös; render distance 30 m"; "heti monta, erilaisia, sama kulma"):
   pylväät syntyvät PELAAJAN YMPÄRILLÄ olevista puista FR_RANGE m säteellä (ei enää yksi lehto jopa 100 m päässä). Enintään FR_N puuta, katseen
   suunnassa olevat ensin; kauempana FR_EDGE m matkalla häivytys (varjostimen uR), joten mikään ei ilmesty silmien eteen. Metsäbiomeissa (FR_BIO)
   aina, muualla puiden luona FR_ANY_P osassa 80 m ruuduista (seed), ei merelle/nummelle/huipuille (FR_NO). Vähintään FR_MIN_T puuta lähellä.
   Voimakkuus FR_A, useimpina kirkkaina päivinä (FR_DAY_P), aurinko FR_EL ± FR_EL_W, kohtalainen tuuli sallitaan.
   Korkeus: vain maan tasolla (FR_HI) – DEV-lennossa (P.flying) ei rajaa, ja haku/häivytysmatka kasvaa lentokorkeuden verran.
   Pimeys (käyttäjä: "näkyy selvemmin, jos olet itse pimeässä, kuten tiheässä metsässä tai Aarnimetsässä"): puiden määrä FR_DK_R m säteellä
   (FR_DK_N) ja Aarnimetsä (FR_DK_AARNI) → FR.dark 0…1, voimakkuus × (1 + FR_DK × FR.dark) – tiheikössä valo erottuu kirkkaampana. */
/* v4.26 käyttäjä ("puolet läpinäkyvämmäksi … lähtee oikeasta kohtaa puusta … läpinäkyvyys vaihtelee paljon, eri paksuisia, kellertävistä
   vaaleisiin … puiden reunojen kohdalta … reunaa mukailevia tai pitempiä kaarevia säteitä puun muodossa … sijainti ja kameran asento vaikuttaa
   paljon näkyvyyteen"): FR_A .6 → .38 (keskimäärin puolet himmeämpi), säteittäin läpinäkyvyys .12…1,6, leveys .3…2,2, väri kellertävä…vaalea
   (uCol → uCol2). Lajit (iC.x, FR_KIND_P): 0 suora; 1 reunaa mukaileva (alkaa latvuksen sisältä ylempää ja kaartuu reunalle, FR_HUG);
   2 pitkä kaareva (×FR_CURVE_L, kaari puun muodon mukaan: kuusi ulospäin kuten kartio, muut sisäänpäin rungolle, FR_BOW). Säde alkaa reunan
   kohdalta (ext .2, ennen .7) ja puun upotus rinteeseen huomioidaan (frBaseY). Näkyvyys: vastavalo voimakkaasti (pow 2) + jokaisella säteellä
   oma katselukulmansa (vaihe iP.w), joten liikkuessa ja kääntyessä säteet kirkastuvat ja himmenevät eri tahtiin. (v4.27: lajit korvattu ääriviivasäteillä, ks. alla) */
/* v4.27 käyttäjä ("puun outlinea, ihan sitä ulkoreunaa pitkin ja siitä tulee, ihan siinä kiinni, ja fadee hieman läpinäkyvämmäksi lähellä puuta;
   läpinäkyviäkin voi tulla puun keskeltä mutta huomaamattomampia; matalalta pois nopeammin, alhaalta 10° pois"; "ei pituussuunnassa kaareva
   vaan se profiili päästä katsottuna"; "kun niiden kohdalle kävelee tai lähelle, fadeaa läpinäkyvämmäksi paljon"):
   SÄDE = PUUN ÄÄRIVIIVAN PALA VENYTETTYNÄ AURINGON SUUNTAAN. Jokainen säde on suora pituussuunnassa, mutta sen poikkileikkaus (päästä katsottuna)
   on latvuksen ääriviivan kaari: koivun/männyn latvuksen ellipsin kaari tai kuusen kartion/aarnipuun oksakerroksen kylki (FR_PROF, puun
   mittakaavassa, r = etäisyys rungosta, h = korkeus). Säde alkaa kiinni ääriviivasta ja levenee alaspäin (FR_SPREAD); poikki pehmeä reuna.
   Pala ja sen pituus arvotaan (paksuus vaihtelee), puoli arvotaan. Osa puun keskeltä (FR_MID_P: ääriviiva × FR_MID_D, himmeä FR_MID_A).
   Läpikuultavampi puun luona (FR_NEAR_A → 1 matkalla FR_NEAR_T), ja paljon läpikuultavampi, kun kamera tai pelaaja on säteen kohdalla/lähellä
   (etäisyys säteen keskiviivaan, FR_WALK [täysin häivytetty, täysi] m, pohja FR_WALK_MIN). Lähes syrjittäin katsottu kaari näkyy ohuena
   kaistana (FR_THIN). Jaot: poikki FR_AC, pituus FR_SEG. */
/* v4.28 käyttäjä ("ei tarvitse olla kaareva päätyprofiili, puu ei ole pyörä, mutta mukailee puun outlinea: kaksisivuinen säde, jonka sivujen
   välinen kulma on sama kuin puun ääriviivassa, ja sivut hieman eri läpinäkyvät"): POIKKILEIKKAUS = V-KULMA. Kulma on low poly -puun ääriviivan
   nurkka (kuusen kartiokerroksen alareuna, koivun latvuksen ikosaedrin kärki, männyn latvustupsun reuna, aarnipuun oksan kärki) ja sivut kulkevat
   ääriviivan särmiä pitkin (FR_PROF [r, h, kulmaA, kulmaB, pituusA, pituusB], kulmat asteina ylhäältä ulospäin). Sivujen pituus arvotaan
   (FR_LEN_J), toinen sivu himmeämpi (FR_SIDE_A, kumpi arvotaan). Nurkka = kärkipiste (iC.x/iC.y = sivujen pituudet, iC.z = sivun himmennys). */
const FR_LEN_J=[.55,1],FR_SIDE_A=[.55,.85];
const FR_SEG=10,FR_AC=4,FR_SPREAD=.7,FR_THIN=.3,FR_MID_P=.15,FR_MID_D=.35,FR_MID_A=.35,FR_NEAR_A=.4,FR_NEAR_T=.3,FR_WALK=[1.2,7],FR_WALK_MIN=.08;
/* v4.28 ääriviivan nurkat [r, h, kulmaA°, kulmaB°, sivuA, sivuB] puun mittakaavassa (resources.js NGEO: kuusi ConeGeometry 1,7/2,5 · 1,3/2,1 ·
   0,85/1,7; koivu Icosahedron 1,7 @ 4,7; mänty litistetyt ikosaedrit; aarnipuu oksakerrokset [y, pituus], roikkuva kärki) */
const FR_PROF={koivu:[[1.7,4.7,-16,-164,.85,.85],[1.45,5.59,-45,164,.75,.85],[1.45,3.81,16,-135,.85,.75]],
  kuusi:[[1.7,1.45,-34,-90,1.35,.6],[1.3,2.85,-32,-90,1.1,.5],[.85,4.15,-27,-90,.85,.35]],
  manty:[[1.5,7.3,-45,-135,.9,.9],[1.87,6.6,-45,-135,.6,.6],[1.72,7,-45,-135,.6,.6],[.75,8,-50,-130,.45,.45]],
  aarnipuu:[[5.9,3.95,-71,-175,2.2,1],[5.3,6.25,-71,-175,2,.9],[4.5,8.65,-71,-175,1.7,.8],[3.8,11.2,-71,-175,1.4,.7]]};
/* v4.28 käyttäjä ("valopylväsefekti myös Kalmankehän pylväisiin, niiden päistä, jos sää sallii ja maailma ei ole harmaa – kun vartija on voitettu
   ja maa vihreä"): KIVIPAADET. Kehän 8 paatta (landmarks.js: leveys 1,2, korkeus 4,5/5,2/5,9, keskikohta y + 2) ovat näennäisiä puita (frStones,
   tyypit kivi0…2), joiden yläreunan nurkasta lähtee V-säde: sivu A ylätasoa pitkin sisään (−90°), sivu B paaden kylkeä alas (180°) = suorakulma kuten
   paaden ääriviiva. Ehto frStoneK: vartija voitettu (flags.boss), nummi parantunut (MOOR_HEAL ≥ FR_ST_HEAL), ei harmaata kierrosta (curseK);
   sää ja aurinko kuten metsässä (frCond). Avoimella paikalla voimakkuus kerrotaan FR_ST_K:lla, ettei niittyhimmennys (FR_OPEN) vie niitä. */
const FR_ST_H=[4.5,5.2,5.9],FR_ST_K=2.6,FR_ST_HEAL=.9;
for(let i=0;i<3;i++){const hh=FR_ST_H[i]/2;FR_PROF['kivi'+i]=[[.6,hh,-90,180,.55,1.4],[.6,hh,-90,180,.4,2],[.35,hh,-90,180,.3,1.1]];}
const FR_DK_R=12,FR_DK_N=[3,16],FR_DK_AARNI=.6,FR_DK=1.1,FR_DK_T=.8;
/* v4.27 käyttäjä ("todella huomaamattomia avoimella valoisalla paikalla, mutta puiden lähellä, tummassa metsässä tai kun auringon ja sinun
   välissä on jotain, näkyvät enemmän"): voimakkuus FR_OPEN (avoin) … 1 + FR_DK (pimeä). Pimeys = suurin seuraavista: puuston tiheys
   (FR_DK_N), Aarnimetsä, kameran varjo (frShade: latvus FR_CROWN tai este pointBlocked auringon suunnassa FR_SH_R m:n matkalla). */
const FR_OPEN=.12,FR_SH_R=30,FR_CROWN={koivu:[4.7,1.7],kuusi:[3.4,1.3],manty:[7.3,1.6],aarnipuu:[10,5],kelo:[0,0]};   // tiheyden säde, puita (alku/täysi), Aarnimetsän lisä, voimakkuuden lisä, pehmennys
const FR_N=40,FR_B=3,FR_CELL=80,FR_DAY_P=.7,FR_MIN_T=4,FR_RANGE=30,FR_EDGE=8,FR_FLY_MAX=150;   // puut, säteet/puu, ruutu (muut biomit), päivän todennäköisyys, vähintään puita, piirtomatka, häivytysmatka, DEV-lennon lisä enintään
/* v4.28 käyttäjä ("metsät voimakkaampia, paitsi harva mäntykangas; niityllä ei paljon tarvitse näkyä"): kangas .3, rantaniitty .15, muut .25 */
const FR_BIO={koivu:1,forest:1,aarni:1,kangas:.3,meadow:.15};
const FR_ANY_P=.3,FR_BIO_ANY=.25,FR_NO={sea:1,moor:1,peak:1,rakka:1};
const frBioK=b=>FR_BIO[b]||(FR_NO[b]?0:FR_BIO_ANY);
const FR_HI=[14,30];   // pelaaja enintään 14 m maanpinnan yläpuolella (häviää 30 m:ssä) – paitsi DEV-lennossa
/* aurinko 42° ± 28° = noin klo 6.20–10.30 ja 13.30–17.40, kirkkaimmillaan viistossa valossa; keskipäivän 75° jää pois */
/* v4.29 käyttäjä ("näkyisi matalammaltakin auringolta, puoli tuntia aikaisemmin aamulla ja myöhemmin illalla, alkaa näkyä 6.00 ja 18.00, uusi
   puolituntinen tosi haalea – ei lineaarisesti"; "säteet tarpeeksi pitkiä ettei jää kesken"; "matalalla lähes vaakaan → maata kohti fadeaa pois
   ennen maata, mutta ei kokonaan"): ESIJAKSO FR_EL_PRE 17° (≈ klo 6.00 / 18.00) … FR_EL_LO 24°: voimakkuus FR_EL_PRE_A × käyrä (potenssi
   FR_EL_PRE_P, alussa lähes näkymätön), josta nykyinen nousu jatkaa (24°: FR_EL_PRE_A → 36°: 1). Pituus: säde ulottuu aina maahan asti ja vähän alle
   (FR_LEN_G, vaihtelu FR_LEN_V; ennen .75–1,25 × matka → osa loppui ilmaan). Loppu: häivytys maan tasoa kohti (vG = osuus pudotuksesta maahan),
   maassa jäljellä FR_GND_HI; matalalla auringolla (FR_LOW_S sin-arvot) lisäksi maata kohti FR_GND_LOW (ei kokonaan pois). */
const FR_EL_PRE=17,FR_EL_PRE_A=.15,FR_EL_PRE_P=2.2,FR_LEN_G=1.12,FR_LEN_V=.12,FR_GND_HI=.3,FR_GND_LOW=.35,FR_LOW_S=[.3,.46];
const FR_EL=42,FR_EL_W=28,FR_EL_LO=24,FR_EL_UP=36,FR_EL_TOP=[50,68],FR_WIND=[7,5.5],FR_A=.38,FR_IN=1.2,FR_SLOT=2.5,FR_SCAN=.6;   // tuuli (häviää 7 m/s), huippuläpinäkyvyys, häivytysnopeudet, haku s välein
/* säteiden lähtökohdat puun mittakaavassa [korkeus, etäisyys rungosta, puoli]: valo kulkee muodon reunan ohi (auringosta katsottuna
   ääriviivalla, kohtisuoraan auringon suuntaa vasten) tai oksien/kerrosten välistä. Koivu: latvuspallo (keskipiste 4,7, säde 1,7) ja
   oksaryhmien väli latvuksen alla; kuusi: kerrosten alareunat (1,45 / 2,85 / 4,15 m, säteet 1,7 / 1,3 / 0,85). Puoli 0 = arvotaan.
   Mänty: latvus 7,3 m (leveys ~1,6) ja oksaryhmät sen alla; aarnipuu: oksakerrosten välit (5,8 / 8 / 10,2 / 12,4 m), leveämmät säteet (4. arvo). */
const FR_TREE={koivu:[[4.55,1.62,-1],[4.95,1.6,1],[3.2,1.35,0]],kuusi:[[1.5,1.65,0],[2.9,1.27,0],[4.2,.83,0]],
  manty:[[7.2,1.8,-1],[6.7,1.95,1],[6.1,1.05,0]],aarnipuu:[[6.9,5.5,-1,1.8],[9.1,4.9,1,1.8],[11.3,4.1,0,1.6]]};
const FR={iC:null,iD:null,k:0,want:0,vis:1,dark:0,darkT:0,grove:null,scanT:0,slots:[],dayN:-1,day:false,mesh:null,g:null,iB:null,iP:null,iA:null,U:null,force:false,fly:0};
/* v4.32 käyttäjä ("valopylväät esim. 70 % päivistä ja 20 % niistä päivistä tosi huomaamattomia"): FR_DAY_P 0,8 → 0,7, haalea päivä
   FR_FAINT_P osalla pylväspäivistä (voimakkuus × FR_FAINT, frCond). */
const FR_FAINT_P=.2,FR_FAINT=.28;
function frDay(){const n=typeof dayN==='number'?dayN:0;if(n!==FR.dayN){FR.dayN=n;const r=mulberry32(seedMix(Math.imul(n+4243,2654435761)^0x2f6b9a1d));r();FR.day=r()<FR_DAY_P;FR.dayK=FR.day&&r()<FR_FAINT_P?FR_FAINT:1;FR.lowK=lerp(FR_LOW_K[0],FR_LOW_K[1],r());}return FR.day;}   // v4.33 matalan auringon taso päivittäin
function frBuild(){if(FR.mesh)return;const N=FR_N*FR_B,pl=new THREE.PlaneGeometry(1,1,FR_AC,FR_SEG),g=new THREE.InstancedBufferGeometry();g.index=pl.index;g.setAttribute('position',pl.attributes.position);
  const A=(k,dyn)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(N*k),k);if(dyn)a.setUsage(THREE.DynamicDrawUsage);return a;};
  FR.iB=A(4,true);FR.iP=A(4,true);FR.iA=A(1,true);FR.iC=A(4,true);FR.iD=A(1,true);g.setAttribute('iB',FR.iB);g.setAttribute('iP',FR.iP);g.setAttribute('iA',FR.iA);g.setAttribute('iC',FR.iC);g.setAttribute('iD',FR.iD);g.instanceCount=N;
  FR.U={uSun:{value:new THREE.Vector3(0,1,0)},uK:{value:0},uCol:{value:new THREE.Color(1,.8,.48)},uCol2:{value:new THREE.Color(1,.97,.9)},uTime:{value:0},uFog:{value:new THREE.Vector2(60,160)},uR:{value:new THREE.Vector2(FR_RANGE-FR_EDGE,FR_RANGE)},uPl:{value:new THREE.Vector3()}};
  const mt=new THREE.ShaderMaterial({uniforms:FR.U,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    vertexShader:`attribute vec4 iB;attribute vec4 iP;attribute vec4 iC;attribute float iA;attribute float iD;uniform vec3 uSun;uniform float uK;uniform float uTime;uniform vec2 uFog;uniform vec2 uR;uniform vec3 uCol;uniform vec3 uCol2;uniform vec3 uPl;
varying float vA;varying float vU;varying float vT;varying float vS;varying float vB;varying float vG;varying float vLo;varying vec3 vC;
vec2 prof(float u){u=clamp(u,0.,1.);if(u<.5)return iP.xy+vec2(sin(iP.z),cos(iP.z))*(iC.x*(1.-2.*u));return iP.xy+vec2(sin(iP.w),cos(iP.w))*(iC.y*(2.*u-1.));}   /* v4.28 V-kulma: nurkka u = 0,5, sivu A ja sivu B */
float segD(vec3 p,vec3 a,vec3 b){vec3 ab=b-a;float h=clamp(dot(p-a,ab)/max(dot(ab,ab),1e-4),0.,1.);return length(p-a-ab*h);}
void main(){float s=iB.w,hs=iD;vec3 sh=vec3(uSun.x,0.,uSun.z);sh=length(sh)>1e-4?normalize(sh):vec3(0.,0.,1.);vec3 PO=vec3(-sh.z,0.,sh.x)*iC.w,AX=-uSun,UP=vec3(0.,1.,0.);   /* PO = ulospäin rungosta */
 float h1=fract(hs*5.17),h3=fract(hs*3.71),h5=fract(hs*17.93),h6=fract(hs*23.7);float sE=max(uSun.y,.25);
 float c=position.x+.5,t=.5-position.y;vec2 pc=prof(.5),pu=prof(c),pr=pc+(pu-pc)*(1.+${frF(FR_SPREAD)}*t);   /* poikkileikkaus = ääriviivan V-kulma, levenee alas */
 float L=max(pc.y,.6)*s/sE*(${frF(FR_LEN_G)}+${frF(FR_LEN_V)}*h1);   /* v4.29 aina maahan asti */vec3 o=iB.xyz+UP*(pr.y*s)+PO*(pr.x*s);vec3 p=o+AX*(t*L);
 vec3 a0=iB.xyz+UP*(pc.y*s)+PO*(pc.x*s),a1=a0+AX*L,mp=a0+AX*(L*.5);vec3 toC=cameraPosition-mp;float d=max(length(toC),.01);vec3 v=toC/d;
 vec2 dp=prof(c+.03)-prof(c-.03);vec3 dT=UP*dp.y+PO*dp.x;vec3 nn=cross(dT,AX);float fac=length(nn)>1e-5?abs(dot(normalize(nn),v)):1.;
 vec3 vp=normalize(cameraPosition-p),sd=cross(AX,vp);float sl=length(sd);sd/=max(sl,1e-3);p+=sd*((c-.5)*s*${frF(FR_THIN)}*(.4+t));   /* syrjittäin ohut kaista */
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 float sc=max(dot(-v,uSun),0.),ph=h6*6.2832,va=.5+.5*sin(dot(v.xz,vec2(cos(ph),sin(ph)))*4.+ph*3.),own=.4+.6*smoothstep(.15,.85,va);   /* oma katselukulma */
 float dw=min(segD(cameraPosition,a0,a1),segD(uPl,a0,a1)),walk=${frF(FR_WALK_MIN)}+${frF(1-FR_WALK_MIN)}*smoothstep(${frF(FR_WALK[0])},${frF(FR_WALK[1])},dw);   /* kohdalla/lähellä paljon läpikuultavampi */
 vA=iA*uK*(.12+1.5*h3*h3)*own*walk*(.45+.55*fac)*(1.-smoothstep(uR.x,uR.y,d))*(1.-smoothstep(mix(uFog.x,uFog.y,.45),uFog.y,d))*smoothstep(.05,.3,sl)*(.32+1.*pow(sc,1.6))*(.85+.15*sin(uTime*.45+hs*6.283));
 vU=c;vT=t;vS=hs;vB=iC.z;vG=t*L*max(uSun.y,.05)/max(max(pc.y,.6)*s,.1);vLo=1.-smoothstep(${frF(FR_LOW_S[0])},${frF(FR_LOW_S[1])},uSun.y);   /* v4.29 osuus pudotuksesta maahan, matala aurinko */vC=mix(uCol,uCol2,h5*h5*.4+h5*.6);}`,
    fragmentShader:`varying float vA;varying float vU;varying float vT;varying float vS;varying float vB;varying float vG;varying float vLo;varying vec3 vC;
void main(){float a=pow(sin(3.14159*vU),1.3);float sb=smoothstep(.44,.56,vU);a*=mix(1.,abs(vB),vB>0.?sb:1.-sb);   /* v4.28 toinen sivu himmeämpi */a*=smoothstep(0.,.04,vT)*(1.-${frF(1-FR_GND_HI)}*smoothstep(.45,1.,vG))*(1.-smoothstep(1.,1.08,vG));a*=mix(1.,${frF(FR_GND_LOW)},vLo*smoothstep(.35,.95,vG));   /* v4.29 maata kohti himmenee, matalalla auringolla lisää (ei kokonaan) */a*=${frF(FR_NEAR_A)}+${frF(1-FR_NEAR_A)}*smoothstep(0.,${frF(FR_NEAR_T)},vT);   /* pehmeä reuna, läpikuultavampi puun luona */
 a*=.8+.2*sin(vU*9.+vS*21.);gl_FragColor=vec4(vC,a*vA);}`});
  const m=new THREE.Mesh(g,mt);m.frustumCulled=false;m.visible=false;m.renderOrder=2;m.castShadow=m.receiveShadow=false;m.name='forestRays';scene.add(m);FR.mesh=m;FR.g=g;
  for(let i=0;i<FR_N;i++)FR.slots.push({n:null,a:0,t:0});}
const _frArr=[],_frF=new THREE.Vector3();
/* alueen kerroin puun kohdalla: metsäbiomi FR_BIO, muu biomi (ei FR_NO) vain FR_ANY_P osassa FR_CELL-ruutuja (seedin mukaan) */
function frAreaK(x,z){const b=biomeHere(x,z);if(FR_BIO[b])return FR_BIO[b];if(FR_NO[b])return 0;const gx=Math.floor(x/FR_CELL),gz=Math.floor(z/FR_CELL);
  const r=mulberry32(seedMix((Math.imul(gx,73856093)^Math.imul(gz,19349663)^0x0f0e57)>>>0));r();return r()<FR_ANY_P?FR_BIO_ANY:0;}
/* puut pelaajan ympärillä (vaakasuunnassa R m): katseen suuntaiset ensin, sitten lähimmät; FR_N parasta. DEV-lennossa R kasvaa korkeuden verran. */
/* v4.27 onko kamera varjossa: puun latvus (pallo FR_CROWN) tai este auringon suunnassa */
const _frC=new THREE.Vector3();
function frShade(){if(!FR.U)return 0;const S=FR.U.uSun.value,c=camera.position;if(S.y<=.05)return 0;nodesNear(c.x,c.z,FR_SH_R,_frArr);
  for(const n of _frArr){const C=FR_CROWN[n.type];if(!C||!C[1]||n.isLog||!n.alive)continue;_frC.set(n.x-c.x,n.y+C[0]*n.s-c.y,n.z-c.z);const tt=_frC.dot(S);if(tt<=0)continue;
    if(_frC.lengthSq()-tt*tt<(C[1]*n.s)*(C[1]*n.s))return 1;}
  if(typeof pointBlocked==='function')for(const r of [1.5,3,6,10,16,24])if(pointBlocked(c.x+S.x*r,c.y+S.y*r,c.z+S.z*r))return 1;return 0;}
let _frSt=null;
function frStones(){if(_frSt)return _frSt;_frSt=[];if(typeof LOC==='undefined'||!LOC.circle)return _frSt;const L=LOC.circle,y=6;   // samat paikat kuin landmarks.js (kehä)
  for(let i=0;i<8;i++){const a=i/8*TAU;_frSt.push({st:1,type:'kivi'+(i%3),x:L.x+Math.cos(a)*10,y:y+2,z:L.z+Math.sin(a)*10,s:1,id:900001+i,alive:true,isLog:false});}return _frSt;}
function frStoneK(){if(typeof flags==='undefined'||!flags.boss)return 0;const h=typeof MOOR_HEAL==='number'?MOOR_HEAL:0,c=typeof curseK==='number'?curseK:0;return sstep(FR_ST_HEAL-.3,FR_ST_HEAL,h)*(1-sstep(.02,.2,c));}
function frScan(){const px=P.pos.x,pz=P.pos.z,R=FR_RANGE+FR.fly;FR.grove=null;FR.darkT=0;if(typeof nodesNear!=='function')return;nodesNear(px,pz,Math.max(R,FR_DK_R),_frArr);let nd=0;
  camera.getWorldDirection(_frF);_frF.y=0;if(_frF.lengthSq()<1e-6)_frF.set(0,0,1);_frF.normalize();const L=[],ak=new Map();
  for(const n of _frArr){if(n.isLog||!n.alive||!FR_TREE[n.type]||!(n.s>=.7))continue;const dx=n.x-px,dz=n.z-pz,d=Math.hypot(dx,dz);if(d<FR_DK_R)nd+=n.type==='aarnipuu'?2:1;if(d>R)continue;
    const ck=Math.floor(n.x/FR_CELL)+','+Math.floor(n.z/FR_CELL)+':'+biomeHere(n.x,n.z);let k=ak.get(ck);if(k===undefined){k=frAreaK(n.x,n.z);ak.set(ck,k);}if(k<=0)continue;
    const fw=(dx*_frF.x+dz*_frF.z)/Math.max(d,1e-3);L.push({n,d,k,sc:d+(fw<-.2?R*1.5:fw<.35?R*.35:0)});}
  {const sk=frStoneK();if(sk>0)for(const n of frStones()){const dx=n.x-px,dz=n.z-pz,d=Math.hypot(dx,dz);if(d>R)continue;const fw=(dx*_frF.x+dz*_frF.z)/Math.max(d,1e-3);L.push({n,d,k:sk*FR_ST_K,sc:d+(fw<-.2?R*1.5:fw<.35?R*.35:0)});}}   // v4.28 Kalmankehän paadet
  FR.darkT=Math.max(frShade(),Math.min(1,sstep(FR_DK_N[0],FR_DK_N[1],nd)+(biomeHere(px,pz)==='aarni'?FR_DK_AARNI:0)));   // v4.25 pimeys: tiheikkö / Aarnimetsä; v4.27 + varjossa
  if(L.length<FR_MIN_T)return;L.sort((a,b)=>a.sc-b.sc);L.length=Math.min(L.length,FR_N);
  FR.grove={x:px,z:pz,y:terrainH(px,pz),T:L,dm:R};}
/* olosuhteet 0…1: kirkas päivä, ei kova tuuli, aurinko v4.27 FR_EL_LO…FR_EL_TOP[1] (täysi FR_EL_UP…FR_EL_TOP[0]) */
const FR_WX={selkea:1,pilvi:1};   // v4.22 sää, jossa voi syntyä (pilvisellä vain pilvien vähetessä, ks. clr)
function frCond(){if(!FR.U||!frDay()||typeof weather==='undefined'||!FR_WX[weather.cur])return 0;
  const sd=FR.U.uSun.value;if(sd.y<=0)return 0;const el=Math.asin(Math.min(1,sd.y))*180/Math.PI,ka=frElK(el);if(ka<=0)return 0;   // v4.27 matalalta pois nopeammin (alaraja 24°, ennen 14°)
  const clr=(1-sstep(.4,.75,wCloud))*(1-sstep(.12,.3,wDark))*(1-Math.min(1,wRain*10))*(1-deckRnd);   /* v4.22 kirkas päivä: selkeä täysin, puolipilvinen heikommin */
  const w=windState(),calm=sstep(FR_WIND[0],FR_WIND[1],w.spd);return ka*clr*calm*(FR.dayK||1);}
/* v4.29 auringon korkeuden kerroin: esijakso 17°–24° hyvin haalea (käyrä), 24°–36° nousu, 50°–68° lasku (ks. FR_EL_PRE) */
/* v4.33 käyttäjä ("valopylväät selkeämmin myös vaakatilanteissa: tyyliin 0 %, 10 %, 40 %, 43 %, 44 % – äkkiä näkyväksi, fade puolessa
   tunnissa, sitten näkyvyys 40–100 % nykyisestä maksimista päivän mukaan; vinot pylväät näkyviin, vaihtelee päivästä"): matalan auringon
   jakso 17°–24° (klo 6.00–6.30 / 17.30–18.00) nousee nopeasti (FR_EL_PRE_SH: suurin osa nousua alkupuolella) päivän matalan auringon
   tasoon FR.lowK (FR_LOW_K 0,4–1, frDay), sitten 24°–36° kohti täyttä. Ennen v4.33 esijakso oli hyvin haalea (FR_EL_PRE_A 0,15). */
const FR_LOW_K=[.4,1],FR_EL_PRE_SH=.65;
/* v4.34 käyttäjä ("nosta 5 % valopylväiden näkyvyyttä, kun päivällä ilmestyy ja kun menee piiloon – ennen niitä hetkiä"): nousu- ja laskujaksoilla
   (FR_EL_PRE…FR_EL_UP ja FR_EL_TOP) + FR_RAMP_ADD, pehmeästi alusta ja lopusta (FR_RAMP_E°); täysi taso ennallaan (enintään 1). */
const FR_RAMP_ADD=.05,FR_RAMP_E=1.5;
function frElK(el){return Math.min(1,frElK0(el)+FR_RAMP_ADD*sstep(FR_EL_PRE,FR_EL_PRE+FR_RAMP_E,el)*(1-sstep(FR_EL_TOP[1]-FR_RAMP_E,FR_EL_TOP[1],el)));}
function frElK0(el){const lo=typeof FR.lowK==='number'?FR.lowK:FR_EL_PRE_A;if(el<FR_EL_LO)return el<=FR_EL_PRE?0:lo*sstep(0,FR_EL_PRE_SH,(el-FR_EL_PRE)/(FR_EL_LO-FR_EL_PRE));
  return lerp(lo,1,sstep(FR_EL_LO,FR_EL_UP,el))*(1-sstep(FR_EL_TOP[0],FR_EL_TOP[1],el));}
function frOff(){if(FR.mesh){FR.mesh.visible=false;FR.U.uK.value=0;}FR.k=0;for(const s of FR.slots){s.a=0;s.t=0;s.n=null;}}
/* environment.js updateEnvironment kutsuu (kaikissa tiloissa) – sd = auringon suunta */
function fraysTick(dt,sd){const on=SET.forestRays===true&&!P.inDun&&(state==='play'||state==='ui'||state==='paused'||state==='dead')&&!(typeof CAM_UW==='number'&&CAM_UW>0)&&!(typeof ENDG!=='undefined'&&ENDG.lock);
  if(!on&&!FR.k){if(FR.mesh&&FR.mesh.visible)frOff();return;}
  frBuild();FR.U.uSun.value.copy(sd).normalize();
  const hg=P.pos.y-terrainH(P.pos.x,P.pos.z),fly=!!(P.flying&&typeof DEV!=='undefined'&&DEV);FR.fly=fly?clamp(hg,0,FR_FLY_MAX):0;   // v4.25 DEV-lento: ei korkeusrajaa
  if(on){FR.scanT-=dt;if(FR.scanT<=0){FR.scanT=FR_SCAN;frScan();}}
  const G=on?FR.grove:null,want=G?(FR.force?1:frCond())*(fly?1:1-sstep(FR_HI[0],FR_HI[1],hg)):0;FR.want=want;
  FR.k=lerp(FR.k,want,kExp(FR_IN,dt));if(FR.k<.003&&want<=0)FR.k=0;
  /* puut paikkoihin: poistuva puu häipyy ensin (t 0), uusi vapaaseen paikkaan */
  const T=G?G.T:[];for(const s of FR.slots)if(s.n){if(!s.n.alive){s.a=s.t=0;s.n=null;}else if(!T.some(o=>o.n===s.n))s.t=0;}   // kaadettu puu: säde pois heti
  for(const o of T){if(FR.slots.some(s=>s.n===o.n))continue;const f=FR.slots.find(s=>!s.n||s.a<.01&&s.t===0);if(!f)break;f.n=o.n;f.a=0;f.d=o.d;f.y=frBaseY(o.n);}
  const B=FR.iB.array,Pp=FR.iP.array,Aa=FR.iA.array,Cc=FR.iC.array;let dirty=false,mx=0;
  for(let i=0;i<FR_N;i++){const s=FR.slots[i];const o=s.n&&T.find(q=>q.n===s.n);if(o){s.d=o.d;s.t=o.k*(1-.35*Math.pow(Math.min(1,o.d/G.dm),1.5));}   // lähellä kirkkain, alueen kerroin
    s.a=lerp(s.a,s.t,kExp(FR_SLOT,dt));if(s.a<.004&&s.t===0){s.a=0;s.n=null;}mx=Math.max(mx,s.a);
    for(let b=0;b<FR_B;b++){const j=i*FR_B+b;const n=s.n;const av=n?s.a:0;if(!n){if(Aa[j]!==0){Aa[j]=0;dirty=true;}continue;}
      const PR=FR_PROF[n.type],sd0=(Math.imul(n.id|0,2654435761)>>>0)/4294967296,hr=k=>frFract(sd0*(b*7.31+k*1.913+3.17)*13.7),pi=(b+Math.floor(hr(1)*PR.length))%PR.length,F=PR[pi];
      const la=F[4]*lerp(FR_LEN_J[0],FR_LEN_J[1],hr(2)),lb=F[5]*lerp(FR_LEN_J[0],FR_LEN_J[1],hr(3)),side=hr(4)<.5?-1:1,mid=hr(5)<FR_MID_P,mk=mid?FR_MID_D:1;   // v4.28 nurkan sivujen pituus (paksuus), puoli, keskeltä
      const sa=lerp(FR_SIDE_A[0],FR_SIDE_A[1],hr(6))*(hr(7)<.5?-1:1);   // himmeämpi sivu (+ = B, − = A)
      const am=av*(mid?FR_MID_A:1);if(Aa[j]!==am){Aa[j]=am;dirty=true;}
      const vals=[n.x,s.y!==undefined?s.y:n.y,n.z,n.s],pv=[F[0]*mk,F[1],F[2]*Math.PI/180,F[3]*Math.PI/180],cv=[la*mk,lb*mk,sa,side],dv=frFract(sd0*31.7+b*.37);
      if(FR.iD.array[j]!==dv){FR.iD.array[j]=dv;dirty=true;}
      for(let q=0;q<4;q++){if(B[j*4+q]!==vals[q]){B[j*4+q]=vals[q];dirty=true;}if(Pp[j*4+q]!==pv[q]){Pp[j*4+q]=pv[q];dirty=true;}if(Cc[j*4+q]!==cv[q]){Cc[j*4+q]=cv[q];dirty=true;}}}}
  if(dirty){FR.iB.needsUpdate=FR.iP.needsUpdate=FR.iA.needsUpdate=FR.iC.needsUpdate=FR.iD.needsUpdate=true;}
  FR.dark=lerp(FR.dark,FR.fly>0?1:FR.darkT,kExp(FR_DK_T,dt));FR.U.uK.value=FR.k*FR_A*(typeof megaLvl==='function'&&megaLvl()>=2?1.35:1)*(typeof GSK!=='undefined'&&GSK.on?clamp(GSK.mood.ray,.35,1.5):1)*lerp(FR_OPEN,1+FR_DK,FR.dark);if(scene.fog)FR.U.uFog.value.set(scene.fog.near,scene.fog.far);FR.U.uTime.value=typeof playTime==='number'?playTime:0;   // v4.25 pimeässä kirkkaampi
  FR.U.uR.value.set(FR_RANGE-FR_EDGE+FR.fly,FR_RANGE+FR.fly);FR.U.uPl.value.set(P.pos.x,P.pos.y+1,P.pos.z);   // piirtomatka (DEV-lennossa + korkeus)
  FR.U.uCol.value.setRGB(1,.8,.48).lerp(sun.color,.3);FR.U.uCol2.value.setRGB(1,.97,.9).lerp(sun.color,.12);
  FR.mesh.visible=FR.k>.003&&mx>.004;}
function frFract(x){return x-Math.floor(x);}
function frF(x){const t=String(+(+x).toFixed(5));return /[.e]/.test(t)?t:t+'.0';}   // v4.27 GLSL-vakio aina liukulukuna (7 → 7.0; KORJAUKSET 173)
/* v4.26 puun tyven korkeus kuten resources.js setNodeMatrix (rinteessä puu upotetaan) */
function frBaseY(n){if(n.st)return n.y;let k=.05;if(!n.dun&&typeof groundSlope==='function'){const [gx,gz]=groundSlope(n.x,n.z);k+=Math.min(.6,Math.hypot(gx,gz)*(n.def&&n.def.r||.3)*n.s*1.3);}return n.y-k;}
