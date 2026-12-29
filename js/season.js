'use strict';
/* Hiidenmaa Online – season.js (v4.88)
   VUODENAJAT (vain Mega- ja Giga-grafiikka, oma kytkin SET.season): kesä, syksy, talvi ja kevät. Jokainen kestää SEA_D pelipäivää, ja sen jälkeen seuraava
   tulee vähitellen SEA_X päivässä: lehdet kellastuvat ja ruskettuvat puu kerrallaan, putoavat, ensilumi kertyy, lumi sulaa laikuittain ja uudet lehdet kasvavat.
   VAIN ULKONÄKÖ: ei kylmää, ei liukkautta, ei muutoksia sateeseen, kasvuun tai olentoihin. Kaikki lasketaan päivän numerosta ja kellonajasta (yhteiset moninpelissä)
   → kaikilla sama vuodenaika ilman verkkoviestejä eikä mitään uutta tallennukseen. Talvella sade vain NÄYTTÄÄ ja kuulostaa lumelta (seaR, seaS); säännöt lukevat yhä wRain-arvoa. */
const SEA_N=['Kesä','Syksy','Talvi','Kevät'],SEA_D=10,SEA_X=2,SEA_L=SEA_D+SEA_X;
/* x = ruska, y = lehdet pudonneet, z = kevään vihreä, w = lumi (kaikki 0–1); i = vuodenaika, u = vaihtuminen seuraavaan 0–1, left = päiviä vaihtumisen alkuun */
const SEA={x:0,y:0,z:0,w:0,ice:0,fl:0,i:0,u:0,left:0,dev:null,on:false,snap:true,key:null};
const SEA_U=MGU.uSea={value:new THREE.Vector4(0,0,0,0)},SEA_B1={value:new THREE.Vector4(0,0,0,0)};   /* uSea = Mega-tekstuurit ja Giga, uSeB = Mega-mallit (kuviottomat varjostimet) */
function seaAt(d,o={}){const Y=SEA_L*4,p=((d%Y)+Y)%Y,i=Math.floor(p/SEA_L),q=p-i*SEA_L,s=(a,b)=>sstep(a,b,p),L=SEA_L,D=SEA_D;o.i=i;o.u=clamp((q-D)/SEA_X,0,1);o.left=Math.max(0,D-q);
  o.x=(.78*s(D,L)+.22*s(L,2*L))*(1-s(2*L+D+.2,3*L-.7));                                   /* ruska alkaa kesän lopussa, väistyy lumen sulaessa */
  o.y=.16*s(L-.6,L+2)*(1-s(2*L+D+1.1,3*L))+.84*s(L+D,2*L-.5)*(1-s(2*L+D+.8,3*L));   /* syksyllä harvempi latvus, talveksi paljaaksi */
  o.w=s(L+D+.35,2*L)*(1-s(2*L+D,3*L-.45));                              /* ensilumi → hanki → sulaa laikuittain */
  o.z=s(2*L+D+.9,3*L)*(1-s(3*L+D,4*L));return o;}
const seaDay=()=>(typeof dayN==='number'?dayN-1:0)+(typeof dayT==='number'?dayT:0);
const seaWant=()=>MEGA.lvl>=1&&SET.season!==false;
/* lumipeite talvella; giganight.js snwSee ottaa suuremman tästä ja lumisateen omasta peitteestä */
const seaSnow=()=>SEA.w*.97;
/* näkyvä ja kuuluva sade ja lumisade: vuodenaikojen ollessa pois täsmälleen wRain ja wSnow */
const seaR=()=>SEA.ice>0?wRain*(1-SEA.ice):wRain,seaS=()=>SEA.ice>0||SEA.fl>0?Math.max(wSnow,wRain*SEA.ice,SEA.fl):wSnow;
/* hiljainen lumisade ilman säätä: ensilumen aikaan aina, talvella osan päivistä (sama kaikilla) */
function seaFlurry(d,T){if(T.w<.05||wRain>.1||wSnow>.1)return 0;if(T.i===1&&T.u>0)return .34*sstep(0,.2,T.w);if(T.i!==2||T.u>0)return 0;const n=Math.floor(d*2),h=mulberry32(Math.imul(n+5501,2654435761)^0x51ab37)();return h<.36?(.16+h*.6)*Math.sin((d*2-n)*Math.PI):0;}
const SEA_T={};
/* paljaan koivun varjo: samasta varjomallista vain runko ja oksat (vihreät kolmiot pois) */
let _seaSh=null;
function seaBareGeo(){if(_seaSh)return _seaSh;const g=NGEO.koivu.index?NGEO.koivu.toNonIndexed():NGEO.koivu,c=g.attributes.color,o=new THREE.BufferGeometry(),K=[];for(let i=0;i<c.count;i+=3)if(!(c.getY(i)>Math.max(c.getX(i),c.getZ(i))*1.04))K.push(i,i+1,i+2);
  for(const n of ['position','normal','color']){const a=g.attributes[n];if(!a)continue;const z=a.itemSize,D=new Float32Array(K.length*z);K.forEach((i,j)=>{for(let q=0;q<z;q++)D[j*z+q]=a.array[i*z+q];});o.setAttribute(n,new THREE.BufferAttribute(D,z));}return _seaSh=o;}
function seaShadow(on){for(const k of ['near','far','fire']){const im=SHP[k].koivu;if(!im)continue;if(on){const b=seaBareGeo();if(im.geometry!==b){im.userData.seG=im.geometry;im.geometry=b;shDirty=true;}}else if(_seaSh&&im.geometry===_seaSh){im.geometry=im.userData.seG;im.userData.seG=null;shDirty=true;}}}
function seaTick(dt){const w=seaWant(),out=!P.inDun&&started;
  if(!MEGA.lvl||!w&&!SEA.on||!out){if(SEA.on||SEA.ice||SEA.fl){SEA.on=false;SEA.x=SEA.y=SEA.z=SEA.w=SEA.ice=SEA.fl=0;SEA_U.value.set(0,0,0,0);SEA_B1.value.set(0,0,0,0);seaShadow(false);}SEA.snap=true;if(!started)SEA.key=null;return;}
  const d=seaDay(),T=SEA.dev!=null?seaAt(SEA.dev*SEA_L+5,SEA_T):seaAt(d,SEA_T),k=SEA.snap||!dt?1:kExp(1.1,dt),off=!w;SEA.on=true;SEA.snap=false;SEA.i=T.i;SEA.u=T.u;SEA.left=T.left;
  let sum=0;for(const q of ['x','y','z','w']){SEA[q]+=((off?0:T[q])-SEA[q])*k;if(off&&SEA[q]<.004)SEA[q]=0;sum+=SEA[q];}
  SEA.ice=sstep(.4,.85,SEA.w);SEA.fl+=((off?0:seaFlurry(d,T))-SEA.fl)*kExp(.5,dt);if(SEA.fl<.004)SEA.fl=0;
  const L=MEGA.lvl;SEA_U.value.set(L>=2?SEA.x:0,L>=2?SEA.y:0,L>=2?SEA.z:0,L>=2?SEA.w:0);SEA_B1.value.set(L===1?SEA.x:0,L===1?SEA.y:0,L===1?SEA.z:0,L===1?snwPaint(seaSnow()):0);seaShadow(SEA.y>.6);
  if(off){if(!sum){SEA.on=false;SEA.ice=SEA.fl=0;}return;}
  /* vuodenajan vaihtuessa lyhyt ilmoitus ja ääni */
  /* v4.89 avain = vaihtumisen järjestysnumero: ilmoitus täsmälleen kerran. Unen, kuoleman tai valikon aikana se odottaa, eikä moninpelin kellon pieni korjaus taaksepäin toista sitä */
  if(SEA.dev==null){const key=Math.floor(d/SEA_L)+(T.u>0?.5:0),K=SEA.key;if(K===null||key<K-.5||key>K&&!T.u)SEA.key=key;else if(key>K&&state==='play'&&!P.dead&&!NEND.in){SEA.key=key;msgA(['Syksy saapuu saarelle.','Ensilumi leijailee saarelle.','Kevät saapuu, lumi sulaa.','Kesä saapuu saarelle.'][T.i],'',{bg:1,ttl:1e9,ok:()=>SEA.key===key});const s=['syksy',null,'kevat',null][T.i];if(s)introSnd(s,{v:.6});}}}
/* talvella hahmo hieroo välillä käsiään ulkona (gestures.js gesCold): vain ele, ei kylmyyttä */
const seaCold=()=>SEA.ice>.6&&!P.dead&&!P.inDun&&!shelterCache&&!P.swim&&!fireCache&&!(HOME.lvl===2&&HOME.inside);
const seaTxt=()=>{const T=seaAt(seaDay(),{}),n=Math.ceil(T.left);return T.u>0?`${SEA_N[T.i].toLowerCase()} vaihtuu: ${SEA_N[(T.i+1)%4].toLowerCase()}`:`nyt ${SEA_N[T.i].toLowerCase()}, vielä ${n} ${n===1?'päivä':'päivää'}`;};

/* ================= VARJOSTIMET ================= */
/* seaLeaf: lehden väri. v = puun oma arpa (jokainen puu vaihtuu omaan tahtiinsa ja omaan sävyynsä), r = punertava laji. seaGrs: ruoho ja maa, g = kuinka vihreä kohta on */
const SEA_GLSL=`
#ifndef SEA_DEF
#define SEA_DEF
float seaH(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float seaN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(seaH(i),seaH(i+vec2(1.,0.)),f.x),mix(seaH(i+vec2(0.,1.)),seaH(i+vec2(1.,1.)),f.x),f.y);}
vec3 seaLeaf(vec3 c,float v,float r,vec4 s){float L=dot(c,vec3(.3,.59,.11)),a=clamp(s.x*1.9-v*.6,0.,1.);vec3 g=mix(mix(vec3(1.46,1.13,.13),vec3(1.62,.8,.15),smoothstep(.45,.95,fract(v*7.3))),mix(vec3(1.5,.5,.24),vec3(1.4,.8,.26),fract(v*3.1)),r);
  c=mix(c,L*g,smoothstep(0.,.62,a));c=mix(c,L*vec3(1.1,.76,.4)*.95,smoothstep(.86,1.08,s.x+(v-.5)*.2)*(.4+.45*fract(v*5.7)));return mix(c,L*vec3(.98,1.3,.36)*1.1,s.z*.55*(1.-a));}
vec3 seaGrs(vec3 c,vec2 p,float g,vec4 s){float L=dot(c,vec3(.3,.59,.11)),n=seaN(p*.09)*.65+seaN(p*.6)*.35,a=clamp(s.x*1.6-n*.55,0.,1.)*g;c=mix(c,L*mix(vec3(1.06,1.03,.52),vec3(1.1,.9,.56),smoothstep(.3,.75,n)),a*(.62+.2*n));return mix(c,L*vec3(.86,1.2,.44)*1.08,s.z*.45*g*(1.-a));}
#endif
`;
/* Mega-tekstuurit ja Giga (mega.js mgInj). Kortti: lehtikuvion harmaat kohdat ovat lehtiä ja punaruskeat oksia → ruska värjää ja pudottaa vain lehdet, oksat jäävät */
const SEA_CARD=`if(uSea.x+uSea.y+uSea.z>.004&&(gi==1.||gi>2.5&&gi<6.5)){float sT=smoothstep(1.35,1.9,gt.r/max(gt.g,.02)),sV=mgVr;vec3 sl=gi==4.||gi==5.?seaGrs(diffuseColor.rgb,vec2(sV*90.),1.,uSea):seaLeaf(diffuseColor.rgb,sV,gi==1.?0.:1.,uSea);diffuseColor.rgb=mix(sl,diffuseColor.rgb,sT);
   if((gi==1.||gi==3.)&&uSea.y>.01){if(sT<.6&&seaH(floor(vGv.xy*vec2(17.,23.))+floor(vec2(vMgK+sV*61.,vGv.z*7.)))<uSea.y*1.06||sT>=.6&&gl>1.1&&uSea.y>.55+.4*sV)discard;}}`;
/* aluskasvit (megaobj.js goMat): saniaiset, heinät ja varvut; talvella lumi painaa ne matalaksi */
const SEA_GO=`if(uSea.x+uSea.z>.004){vec3 sW=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;float sT=1.;
  if(vGv.z>.5){float gi=floor(vGv.z-.5);if(gi<6.5)sT=gi==6.?2.:0.;}else if(vColor.g>max(vColor.r,vColor.b)*1.06)sT=0.;
  if(sT>1.5)diffuseColor.rgb=mix(diffuseColor.rgb,seaLeaf(diffuseColor.rgb,seaN(sW.xz*.35+2.),1.,uSea),.7);else if(sT<.5)diffuseColor.rgb=seaGrs(diffuseColor.rgb,sW.xz,1.,uSea);}`;
/* muut vihreät lehdet värisuhteen mukaan: koivu on keltavihreä, havupuut sinivihreitä */
const SEA_SOLID=`if(uSea.x+uSea.y+uSea.z>.004&&vColor.g>max(vColor.r,vColor.b)*1.04){float sq=vColor.r/vColor.g,sb=vColor.b/vColor.g,sk=smoothstep(.62,.68,sq)*(1.-step(.92,sq))*(1.-smoothstep(.5,.56,sb)),sm=(1.-sk)*(1.-smoothstep(.45,.5,sb))*smoothstep(.52,.55,sq);SEA_CUT
   if(sk+sm>.01)diffuseColor.rgb=mix(diffuseColor.rgb,seaLeaf(diffuseColor.rgb,SEA_V,sm*.7,uSea),max(sk,sm*.6));}`;
const SEA_CUT=`if(sk>.5&&uSea.y>.01){vec2 sp=SEA_W;float sh=seaN(sp*3.1)*.6+seaN(sp*8.7+4.)*.4;if(sh<uSea.y*1.02)discard;}`;
const seaSolid=(v,w,u)=>SEA_SOLID.replace('SEA_CUT',SEA_CUT).replace('SEA_V',v).replace('SEA_W',w).split('uSea').join(u);
/* Mega-mallit (porras 1): kuviottomat materiaalit, maa ja ruoho */
const SEA_WP='vec3 sW=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;';
const SEA_SNW=`if(uSeB.w>.01){
  #ifndef SN_LIVE
  #define SN_LIVE 0.
  #endif
   vec2 sLm=mix(vec2(mix(.34,.1,uSeB.w),mix(.74,.46,uSeB.w)),vec2(.55,1.1),SN_LIVE);float sLk=1.-.5*SN_LIVE;   /* olennot: vain huntu */
  #ifdef FLAT_SHADED
   vec3 sNn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
  #else
   vec3 sNn=normalize(vNormal);
  #endif
   float sU=dot(sNn,viewMatrix[1].xyz),sD=seaN(sW.xz*1.9+sW.y)*.6+seaN(sW.xz*7.3)*.4,sS=uSeB.w*snCov(sW)*smoothstep(sLm.x,sLm.y,sU+(sD-.5)*.4)*sLk*smoothstep(.1,.55,sD+uSeB.w*.75-.2);
  #ifdef USE_COLOR
   if(vColor.g<.16&&vColor.g>vColor.r&&vColor.b>vColor.g*.7)sS=0.;   /* suon silmäke jää avoimeksi */
  #endif
   diffuseColor.rgb=mix(diffuseColor.rgb,${SNW_C2}*(.9+.12*sD),sS*.94);}`;
/* talvella koivun runko suippenee latvaan (lehtien alta paljastuu muuten tylppä tolppa) */
const seaTrunk=u=>`#include <begin_vertex>
  #if defined(USE_INSTANCING)&&defined(USE_COLOR)
  if(${u}.y>.2&&position.y>1.6&&color.b>.8*color.r&&color.r>.8)transformed.xz*=mix(1.,clamp(1.-(position.y-1.6)/3.3,.12,1.),smoothstep(.2,.9,${u}.y));
  #endif`;
/* olennon oma pinta (userData.live, mobs.js) */
function seaInj1L(sh){seaInj1(sh);sh.uniforms.uLv=SN_LV[1];}
function seaInj1(sh){sh.uniforms.uSeB=SEA_B1;sh.uniforms.uLv=SN_LV[0];sh.uniforms.tSnC=SNW.T;sh.uniforms.uSnC=SNW.U;
  sh.vertexShader='uniform vec4 uSeB;\n'+sh.vertexShader.replace('#include <begin_vertex>',seaTrunk('uSeB'));
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 uSeB;uniform highp float uLv;\n#define SN_LIVE uLv\n'+SEA_GLSL+SNW_GLSL).replace('#include <color_fragment>',`#include <color_fragment>
  if(uSeB.x+uSeB.y+uSeB.z+uSeB.w>.004){${SEA_WP}
  #ifdef USE_COLOR
   ${seaSolid('seaN(sW.xz*.13+2.)','vec2(sW.x+sW.y*.7,sW.z-sW.y*.6)','uSeB')}
  #endif
   ${SEA_SNW}}`);}
/* render.js terrHook: maan väri (ennen kolmioiden valoa) */
const SEA_TERR=`if(uSeB.x+uSeB.z+uSeB.w>.004){${SEA_WP}diffuseColor.rgb=seaGrs(diffuseColor.rgb,vTW,smoothstep(.98,1.12,diffuseColor.g/max(max(diffuseColor.r,diffuseColor.b),.02)),uSeB);${SEA_SNW.replace('sS*.94','sS*uSnK')}}`;
/* ruohotupsut (resources.js grassCompile: porras 1; megafx.js mfxGrassInj: Mega-tekstuurit ja Giga). Lumen valkoista ei värjätä */
const SEA_BLADE=u=>`if(${u}.x+${u}.z>.004){float sM=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),sm=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));diffuseColor.rgb=seaGrs(diffuseColor.rgb,vGP,smoothstep(.06,.22,(sM-sm)/max(sM,.01)),${u});}`;
