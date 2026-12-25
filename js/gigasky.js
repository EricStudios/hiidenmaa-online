/* Hiidenmaa – gigasky.js (v4.74)
   GIGAN TAIVAS (SET.gigaWx): elävät pilvet säästä (kumpu, untuva, sadepilvi, ukkospilvi), iltarusko ja aamun kulta, haarautuvat salamat ja pilven sisäinen välke,
   sekä päivän luonne GSK.mood: valonsäteiden määrä, valoisuus ja sävy vaihtelevat päivän, kellonajan, pilvien ja usvan mukaan.
   Kaikki lasketaan yhteisistä luvuista (päivän numero, sää, kellonaika, salaman paikka) → sama taivas kaikilla ilman verkkoviestejä.
   VAIN ULKONÄKÖ: sää, auringon valo, sumun etäisyys ja pimeys ovat pelin omat. Pois päältä tavalliset pilvet palaavat heti (gsOff). */
'use strict';
const GSK={tex:null,D:null,S:256,m:null,t:null,on:false,w:[0,0],cov:.2,st:0,ci:.4,fl:0,fo:0,fd:new THREE.Vector3(0,.5,1),b:null,bg:null,sc:0,mood:{ray:1,gr:[1,1,1]},hid:new Set()};
/* saumaton pilvikohina: R = pehmeä, G = kuohkea (kerran, noin 60 ms) */
function gsTex(){if(GSK.tex)return GSK.tex;const S=GSK.S,Q=mgNoiseP(5151),A=[new Float32Array(S*S),new Float32Array(S*S)];for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S,v=y/S,i=y*S+x;A[0][i]=Q.f(u*5,v*5,5,5,6);A[1][i]=(1-Math.min(1,Q.w(u*7,v*7,7)[0]))*.6+(1-Math.min(1,Q.w(u*16+3,v*16,16)[0]))*.27+(1-Math.min(1,Q.w(u*37+5,v*37,37)[0]))*.13;}
  const D=new Uint8Array(S*S*4);A.forEach((a,c)=>{let m=0,s=0;for(const v of a)m+=v;m/=a.length;for(const v of a)s+=(v-m)**2;s=Math.sqrt(s/a.length);for(let i=0;i<a.length;i++)D[i*4+c]=clamp(.5+(a[i]-m)/s*.18,0,1)*255;});for(let i=0;i<S*S;i++)D[i*4+3]=255;
  const t=new THREE.DataTexture(D,S,S,THREE.RGBAFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;GSK.D=D;return GSK.tex=t;}
const GS_V='varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99995;}',
 GS_N='float gsN(vec2 p){vec4 a=texture2D(tN,p*.052),b=texture2D(tN,p*.16+a.rg*.035+uT*.0005),c=texture2D(tN,p*.57+vec2(.3,uT*.0011));return a.r*.55+b.g*.3+c.g*.15;}',
 gsTh=c=>lerp(.7,.2,c);
function gsMake(){if(GSK.m)return;const sph=new THREE.SphereGeometry(455,40,20,0,TAU,0,Math.PI*.52),U=GSK.U={tN:{value:gsTex()},uW:{value:new THREE.Vector2()},uTh:{value:.6},uCi:{value:.4},uSt:{value:0},uL:{value:new THREE.Color()},uS:{value:new THREE.Color()},uSunC:{value:new THREE.Color()},uHor:SKY_U.uHor,uSun:SKY_U.uSun,uT:{value:0},uFl:{value:0},uFd:{value:GSK.fd},uGl:{value:0},uDu:{value:0},uDy:{value:1},uSn:{value:0}};
  const add=(fs,o,m)=>{const x=new THREE.Mesh(sph,new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,transparent:true,depthWrite:false,fog:false,vertexShader:GS_V,fragmentShader:fs}));x.renderOrder=o;x.frustumCulled=false;x.raycast=()=>{};x.visible=false;scene.add(x);return x;};
  GSK.t=add(`uniform vec3 uSun,uHor;uniform float uDu,uDy,uSt,uSn;varying vec3 vD;void main(){vec3 d=normalize(vD),s=normalize(uSun);float h=max(d.y,0.),az=dot(normalize(d.xz+1e-5),normalize(s.xz+1e-5))*.5+.5;
    /* päivä: taivaanlaki syvän sininen, horisontti vaalea */
    vec3 c=mix(vec3(.42,.6,.78),vec3(.1,.24,.5),pow(smoothstep(0.,.95,h),.6))*uDy;c=mix(c,mix(vec3(.66,.85,1.02),vec3(.2,.47,.88),pow(smoothstep(0.,.95,h),.7))*uDy,uSn);float a=(.5+.24*uSn)*smoothstep(.03,.5,h)*uDy;
    /* rusko: auringon puolella kulta → puna → liila, vastapuolella punertava vyö sinisen varjon päällä */
    vec3 w=mix(vec3(1.,.55,.2),vec3(.86,.32,.3),smoothstep(.03,.2,h));w=mix(w,vec3(.38,.25,.45),smoothstep(.16,.5,h));vec3 e=mix(vec3(.3,.34,.46),vec3(.62,.42,.48),smoothstep(.05,.16,h));e=mix(e,vec3(.24,.28,.44),smoothstep(.18,.5,h));
    vec3 r=mix(e,w,smoothstep(.25,.95,az));float ra=uDu*smoothstep(0.,.05,h)*(1.-smoothstep(.3,.95,h))*mix(.42,.75,az);c=mix(c,r,ra/max(ra+a*(1.-ra),1e-3));a=ra+a*(1.-ra);gl_FragColor=vec4(c,a*(1.-uSt));}`,-9.5);
  GSK.m=add(`uniform sampler2D tN;uniform vec2 uW;uniform vec3 uL,uS,uSunC,uHor,uSun,uFd;uniform float uTh,uCi,uSt,uT,uFl,uGl,uDu;varying vec3 vD;${GS_N}
    void main(){vec3 d=normalize(vD),s=normalize(uSun);if(d.y<.004)discard;float q=1./(d.y+.085);vec2 p=d.xz*q*1.7+uW;float sd=max(dot(d,s),0.);
     /* korkeat untuvapilvet */
     vec2 cp=(d.xz/(d.y+.16))*1.2+uW*.35;float wi=texture2D(tN,cp*vec2(.03,.05)+.4).r;float c0=texture2D(tN,vec2(cp.x*.05+cp.y*.03,cp.y*.21-cp.x*.06)+wi*.12).r*.6+texture2D(tN,vec2(cp.x*.13+cp.y*.05,cp.y*.63-cp.x*.16)+wi*.2).r*.4;float ci=smoothstep(.5,.86,c0*.6+wi*.45)*uCi*.75;vec3 cc=mix(uL,uSunC,.25+.4*uDu)*(1.+pow(sd,10.)*.35*uGl);
     /* kumpu- ja sadepilvet: tiheys, valo auringon suunnasta kahdella näytteellä, tumma pohja */
     float n=gsN(p),a=smoothstep(uTh,uTh+mix(.13,.2,uSt),n),t=smoothstep(uTh,uTh+.34,n);vec2 l=s.xz/(max(s.y,.0)+.28);float n2=gsN(p+l*.34),n3=gsN(p+l*.95),sh=clamp((n2-uTh)*3.2,0.,1.)*.62+clamp((n3-uTh)*2.4,0.,1.)*.45,li=exp(-sh*1.9);
     float ed=clamp((n-n2)*5.+.5,0.,1.);vec3 c=mix(uS,uL,clamp(li*(1.-t*.42)+(ed-.5)*.55,0.,1.));
     c+=uSunC*uGl*(pow(sd,14.)*(1.-t)*.9+pow(sd,60.)*.5*(1.-t));                                      /* hopeareuna auringon edessä */
     float bl=texture2D(tN,p*.11+vec2(.2,.6)).g,bb=texture2D(tN,p*.31+uT*.0008).g;c*=mix(1.,.62+.5*bl+.32*(bb-.5),uSt);                    /* ukkospilven möhkäleinen pohja */
     float fd=dot(d,normalize(uFd));c+=vec3(.72,.82,1.)*uFl*(smoothstep(.62,1.,fd)*(.1+.85*bb*bb)*(.35+t*.8)+pow(max(fd,0.),70.)*.45+.05*t);
     float hz=smoothstep(.0,.24,d.y);c=mix(uHor,c,mix(.12,1.,hz));cc=mix(uHor,cc,mix(.2,1.,hz));a*=smoothstep(.004,.1,d.y);ci*=smoothstep(.02,.22,d.y);
     float A=a+ci*(1.-a);if(A<.004)discard;gl_FragColor=vec4((c*a+cc*ci*(1.-a))/A,A);}`,-5.6);}
/* sama tiheys suorittimella: peittääkö pilvi auringon juuri nyt (0–1) */
function gsAt(px,py,c,o=0){const S=GSK.S,D=GSK.D,X=px*S-.5,Y=py*S-.5,x=Math.floor(X),y=Math.floor(Y),u=X-x,v=Y-y,g=(a,b)=>D[((((b%S)+S)%S)*S+((a%S)+S)%S)*4+c]/255;return lerp(lerp(g(x,y),g(x+1,y),u),lerp(g(x,y+1),g(x+1,y+1),u),v)+o;}
function gsSunCover(sd){if(!GSK.D||sd.y<.02)return GSK.cov;const q=1/(sd.y+.085),x=sd.x*q*1.7+GSK.w[0],y=sd.z*q*1.7+GSK.w[1],T=GSK.U.uT.value,ar=gsAt(x*.052,y*.052,0),ag=gsAt(x*.052,y*.052,1),n=ar*.55+gsAt(x*.16+ar*.035+T*.0005,y*.16+ag*.035+T*.0005,1)*.3+gsAt(x*.57+.3,y*.57+T*.0011,1)*.15,th=GSK.U.uTh.value;return sstep(th,th+.16,n);}
/* päivän luonne: jokaisella päivällä omat säteet, kirkkaus ja sävy; aamu, keskipäivä ja ilta eri tavalla; pilvien raoista enemmän säteitä, tasaisesta pilvestä ei */
const gsDay=k=>{const n=typeof dayN==='number'?dayN:0,t=typeof dayT==='number'?dayT:.5,h=i=>mulberry32(Math.imul(n+i+k*131,2654435761)^0x2f9b1d3)();return lerp(h(0),h(1),sstep(.88,1,t));};
/* v4.76 käyttäjä: "välillä pilvettömiä tai vähän pilvisiä päiviä, silloin aurinko kirkkaampi". Neljän päivän jakso arvotaan: aina vähintään yksi pilvetön ja yksi puolipilvinen päivä,
   yksi tavallinen ja yksi vapaa. [aurinkoisuus, pilvipeitto (−1 = tavallinen), untuvapilvet]. Päivän numerosta → sama kaikilla. Sää menee aina edelle (GSK.sn). */
const GS_KD=[[1,.03,.12],[.6,.17,.45],[0,-1,1]];
function gsKind(n){const b=Math.floor(n/4),r=mulberry32(Math.imul(b+91,2654435761)^0x51ab3c7);r();const L=[0,1,2,r()*3|0];for(let i=3;i>0;i--){const j=r()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]];}return GS_KD[L[((n%4)+4)%4]];}
function gsSunny(tc){const n=typeof dayN==='number'?dayN:0,k=sstep(.88,1,typeof dayT==='number'?dayT:.5),q=i=>{const K=gsKind(n+i);return [K[0],K[1]<0?tc:K[1],K[2]];},a=q(0),b=q(1),f=(1-sstep(.02,.2,wDark))*(1-sstep(0,.08,wRain))*(1-sstep(.02,.1,wFog-WEATHERS.selkea.fog))*(1-moorK)*(1-aarniK*.7);
  return [lerp(a[0],b[0],k)*f,lerp(tc,lerp(a[1],b[1],k),f),lerp(1,lerp(a[2],b[2],k),f)];}
function gsMood(dt,sd){const M=GSK.mood,k=kExp(.5,dt),lo=1-sstep(.18,.62,sd.y),wet=typeof GX!=='undefined'?GX.wet||0:0,mist=typeof GX!=='undefined'?Math.min(1,(GX.mist||0)*14):0;GSK.sc=lerp(GSK.sc,gsSunCover(sd),kExp(1.4,dt));
  const br=4*GSK.cov*(1-GSK.cov),day=.45+1.05*gsDay(1)**1.4;   /* rikkonainen pilvisyys → eniten säteitä */
  const ray=day*(.5+.75*lo)*(.7+.65*br)*(1+.55*mist+.3*wet)*(1-.82*GSK.sc)*(1-sstep(.75,.97,GSK.cov));M.ray=lerp(M.ray,clamp(ray,0,1.5),k);
  const L=lightK,du=GSK.du||0,ov=sstep(.55,.95,GSK.cov),v=(gsDay(2)-.5)*.09,ex=1+L*(v+.05*(1-GSK.sc)*(1-ov)-.05*GSK.sc-.04*ov);   /* yöllä 1: pimeä pysyy yhtä pimeänä kaikilla grafiikoilla */
  const w=(gsDay(3)-.5)*.05*L+du*.075*(1-ov),cl=ov*L*.03;M.gr[0]=lerp(M.gr[0],ex*(1+w-cl),k);M.gr[1]=lerp(M.gr[1],ex*(1+w*.12),k);M.gr[2]=lerp(M.gr[2],ex*(1-w*1.1+cl),k);}
const _gsV=new THREE.Vector3(),_gsC=new THREE.Color();
/* v4.77 Grafiikka › Pilvet: Kaikki 1, Vähemmän .6, Vähän .3, Pois 0 (sama merkitys kuin tavallisilla pilvillä) */
const gsCl=()=>clamp(+(SET.clouds??1),0,1);
function gsTick(dt){const on=gigaOn('gigaWx')&&!P.inDun&&!(CAM_UW>0);if(!on){if(GSK.on||GSK.hid.size)gsOff();GSK.on=false;if(GSK.bg)gsBoltFree();if(CAM_UW>0&&!P.inDun&&gigaOn('gigaWx'))for(const q of [...CLOUDS,cloudDeck])gsHide(q);   /* v4.76 veden alta ei näy vanhoja pilvipalloja pinnan läpi */
    return;}gsMake();const U=GSK.U,c=camera.position,first=!GSK.on;GSK.on=true;
  const sd=_gsV.copy(sun.position).sub(sun.target.position).normalize(),el=SKY_U.uSun.value.y,L=lightK,dk=Math.min(1,wDark/.65);
  /* peitto: sää, pilvipäivät ja päivän pilvimatto kuten tavallisessa pelissä; vaihtuu hitaasti */
  const tc=clamp(Math.max((wCloud-.02)*(.35+.65*cloudDayK),deckRnd*.8,wDark*1.55,Math.min(1,wRain*2)*.92)+(gsDay(5)-.5)*.16*(1-wDark),.03,1),k=first?1:kExp(.22,dt);const sn=gsSunny(tc);GSK.sn=lerp(GSK.sn||0,sn[0],k);GSK.cov=lerp(GSK.cov,sn[1],k);GSK.st=lerp(GSK.st,sstep(.28,.62,wDark),k);GSK.ci=lerp(GSK.ci,(.15+.85*gsDay(7))*sn[2]*(1-sstep(.5,.9,GSK.cov)),k);
  GSK.w[0]=(GSK.w[0]+dt*WIND.x*(.0035+WIND.spd*.0016))%1e4;GSK.w[1]=(GSK.w[1]+dt*WIND.z*(.0035+WIND.spd*.0016))%1e4;U.uW.value.set(GSK.w[0]+c.x*.0016,GSK.w[1]+c.z*.0016);U.uT.value=playTime%5000;U.uTh.value=gsTh(GSK.cov)+(1-gsCl())*.3+sstep(.7,1,GSK.sn)*(.03+.14*gsDay(9));   /* osa kirkkaista päivistä täysin pilvettömiä */
  U.uCi.value=GSK.ci*(.25+.75*L)*gsCl();U.uSt.value=GSK.st;U.uSn.value=GSK.sn;
  const du=GSK.du=sstep(.42,.04,el)*sstep(-.22,-.02,el)*(1-GSK.st)*(1-sstep(.8,1,GSK.cov)*.7);U.uDu.value=du*(1-moorK*.6)*(1-aarniK*.6);U.uDy.value=L*(1-du*.7)*(1-aarniK*.8)*(1-moorK*.8);
  /* valon ja varjon väri: päivä valkea / siniharmaa, ilta kulta / liila, yö tummansininen, myrsky lyijynharmaa */
  U.uL.value.setRGB(.055,.07,.1).lerp(_gsC.setRGB(.97,.97,.96),L);if(du>0)U.uL.value.lerp(_gsC.setRGB(1,.62,.4),du*.72);U.uL.value.lerp(_gsC.setRGB(.44*L+.03,.47*L+.035,.5*L+.05),dk*.9);U.uS.value.setRGB(.022,.028,.045).lerp(_gsC.setRGB(.5,.56,.65),L);if(du>0)U.uS.value.lerp(_gsC.setRGB(.36,.27,.38),du*.6);U.uS.value.lerp(_gsC.setRGB(.13*L+.012,.15*L+.015,.18*L+.024),dk*.92);
  const m=(1-aarniK*.5)*(1-moorK*.35);U.uL.value.multiplyScalar(m);U.uS.value.multiplyScalar(m);U.uSunC.value.copy(sun.color);U.uGl.value=SKY_U.uGlow.value*L;
  /* salama: pilven välke (flash = pelin oma ajoitus) ja haarautuva isku pelin salaman paikassa */
  if(boltGrp&&boltGrp!==GSK.b){GSK.b=boltGrp;gsBolt(boltGrp);}if(boltGrp)gsHide(boltGrp);
  if(flash>GSK.fo+.1&&!GSK.bg){const r=mulberry32((Math.round(playTime*3)*7919)>>>0),a=Math.atan2(camera.getWorldDirection(_gsV2).x,_gsV2.z)+(r()-.5)*2.4,e=.18+r()*.4;GSK.fd.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e));GSK.ft=0;}GSK.fo=flash;
  GSK.ft=(GSK.ft??9)+dt;const T=GSK.ft,fk=T<.9?Math.max(Math.exp(-T*13),T>.11?.8*Math.exp(-(T-.11)*11):0,T>.29?.6*Math.exp(-(T-.29)*7):0):0;U.uFl.value=fk*(.35+.65*Math.min(1,GSK.cov*1.2));
  if(GSK.bg){const B=GSK.bg,u=B.material.uniforms;B.userData.t+=dt;const t=B.userData.t;u.uG.value=Math.min(1,t/.05);u.uK.value=t<.05?.5:Math.max(Math.exp(-(t-.05)*9),t>.16?.85*Math.exp(-(t-.16)*9):0,t>.33?.7*Math.exp(-(t-.33)*6):0);if(t>.95)gsBoltFree();}
  GSK.t.visible=true;GSK.m.visible=gsCl()>0;GSK.m.position.copy(c);GSK.t.position.copy(c);for(const q of CLOUDS)gsHide(q);gsHide(cloudDeck);stars.renderOrder=-7;stars.material.opacity*=1-sstep(.6,.95,GSK.cov);gnStars(dt,stars.material.opacity);if(stars.material.opacity<.01)gsHide(stars);
  /* aurinkoinen päivä: auringonvalo kirkkaampi (pelin oma pilvimatto himmentää sitä muuten näkymättä). Kerran ruudussa: environment asettaa arvon uudelleen, tauolla ei kertaannu */
  if(sun.intensity!==GSK.si){GSK.s0=sun.intensity;const g=GSK.sn*(1-.7*GSK.sc)*L;sun.intensity*=(1+.1*g)*(1+g*(1/(1-deckRnd*.35)-1));GSK.si=sun.intensity;}
  gsMood(dt,sd);const q=1-.8*GSK.sc;RAYS.k*=q;RAYS.kf*=q;}
const _gsV2=new THREE.Vector3();
/* salama: murtoviiva puolitetaan 6 kertaa, haarat lyhenevät ja himmenevät; nauha katsojaa kohti, ydin ja hehku samassa varjostimessa. Muoto salaman paikasta → sama kaikilla. */
function gsBolt(g){gsBoltFree();const M=g.children;if(!M.length)return;const a=M[0].position,b=M[Math.min(13,M.length-1)].position,r=mulberry32((Math.round(a.x*7)*73856093^Math.round(a.z*7)*19349663)>>>0),top=new THREE.Vector3(a.x,a.y+22,a.z),bot=new THREE.Vector3(b.x,Math.max(terrainH(b.x,b.z),water.position.y),b.z),P_=[],U_=[],ix=[],c=camera.position,dist=Math.hypot(b.x-c.x,b.z-c.z),W=Math.max(1.6,dist*.017);
  const tw=new THREE.Vector3(),sd=new THREE.Vector3(),line=(p,q,lv,w,k,t0,t1)=>{let L=[p,q],am=p.distanceTo(q)*.16;for(let i=0;i<(lv?5:6);i++){const N=[L[0]];for(let j=1;j<L.length;j++){const m=L[j-1].clone().lerp(L[j],.42+r()*.16);m.x+=(r()-.5)*am;m.z+=(r()-.5)*am;m.y+=(r()-.5)*am*.35;N.push(m,L[j]);}L=N;am*=.53;}
    for(let j=1;j<L.length;j++){const s=L[j].clone().sub(L[j-1]),o=P_.length/3,k0=lv?k*(1-(j-1)/L.length*.8):k,k1=lv?k*(1-j/L.length*.8):k,tt=j/L.length*(t1-t0)+t0;sd.copy(s).cross(tw.copy(L[j]).sub(c)).normalize().multiplyScalar(w);for(const [v,e,kk] of [[L[j-1],-1,k0],[L[j-1],1,k0],[L[j],-1,k1],[L[j],1,k1]]){P_.push(v.x+sd.x*e,v.y+sd.y*e,v.z+sd.z*e);U_.push(e,kk,tt);}ix.push(o,o+1,o+2,o+1,o+3,o+2);}
    if(lv<2)for(let i=0;i<(lv?2:7);i++){const f=.12+r()*.7,j=Math.floor(f*(L.length-1)),s=L[j],d=(top.y-bot.y)*(lv?.12:.2+r()*.22)*(1-f*.5),an=r()*TAU;line(s,new THREE.Vector3(s.x+Math.cos(an)*d*.8,Math.max(bot.y+4,s.y-d*(.55+r()*.5)),s.z+Math.sin(an)*d*.8),lv+1,w*.62,k*.55,t0+(t1-t0)*f,Math.min(1,t0+(t1-t0)*f+.25));}};
  line(top,bot,0,W,1,0,1);const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));G.setAttribute('aU',new THREE.Float32BufferAttribute(U_,3));G.setIndex(ix);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uK:{value:0},uG:{value:0}},vertexShader:'attribute vec3 aU;varying vec3 vU;void main(){vU=aU;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float uK,uG;varying vec3 vU;void main(){if(vU.z>uG)discard;float x=vU.x*vU.x;float e=1.-smoothstep(.55,1.,abs(vU.x));gl_FragColor=vec4((vec3(1.)*exp(-x*170.)*1.6+vec3(.5,.62,1.)*exp(-x*16.)*.34*e+vec3(.4,.42,.95)*exp(-x*3.5)*.07*e)*vU.y*uK,1.);}'});
  const o=GSK.bg=new THREE.Mesh(G,m);o.frustumCulled=false;o.renderOrder=3;o.raycast=()=>{};o.userData.t=0;scene.add(o);GSK.fd.copy(top).sub(c).normalize();if(GSK.fd.y<.12)GSK.fd.y=.12;GSK.ft=0;
  if(dist<170&&typeof gp==='function'){for(let i=0;i<34;i++)gp({x:bot.x,y:bot.y+.2,z:bot.z,vx:gfN(-9,9),vy:gfN(3,14),vz:gfN(-9,9),life:gfN(.5,1.4),s:.16,s1:.03,c:[1,.86,.6],a:1,k:1,add:1,gr:9.8,in:0});for(let i=0;i<9;i++)gp({x:bot.x+gfN(-1,1),y:bot.y+.3,z:bot.z+gfN(-1,1),vx:gfN(-1,1),vy:gfN(1,2.6),vz:gfN(-1,1),life:gfN(3,5),s:1.4,s1:6,c:[.42,.42,.44],a:.34,k:5,dr:.6,w:.5});}}
function gsBoltFree(){const o=GSK.bg;if(!o)return;scene.remove(o);o.geometry.dispose();o.material.dispose();GSK.bg=null;}
/* piilotetut pelin osat muistiin: poiskytkentä palauttaa ne heti (myös tauolla, jolloin environment ei päivity) */
const gsHide=o=>{if(o.visible){GSK.hid.add(o);o.visible=false;}};
function gsOff(){gnOff();if(GSK.hid.size&&!P.inDun&&!(CAM_UW>0)){for(const o of GSK.hid)o.visible=true;GSK.hid.clear();}GSK.on=false;if(GSK.m)GSK.m.visible=GSK.t.visible=false;gsBoltFree();if(GSK.s0!==undefined&&sun.intensity===GSK.si)sun.intensity=GSK.s0;GSK.s0=GSK.si=undefined;GSK.sn=0;stars.renderOrder=0;GSK.mood.ray=1;GSK.mood.gr=[1,1,1];}
