/* Hiidenmaa – shore.js (v4.87, käyttäjä, introvideosta)
   RANTA JA MERI – vain ulkonäkö, ei vaikuta sääntöihin.
   Lautta (LAU): lautta, jolla pelaaja tuli saarelle, makaa hiekalla lähimmällä merenrannalla. Sille ei voi tehdä mitään; katsottaessa näkyy arvoituksellinen teksti.
   Kultainen merisumu ja kimallus (MER, Mega ja Giga): auringon noustessa ja laskiessa vedestä nousee ohut kultainen usva ja aurinko piirtää veteen kimaltavan tien.
     Usva on vain veden päällä (syvyyskartta WATER_DEP), joten se ei peitä vihollisia maalla. Voimakkuus seuraa auringon korkeutta liukuen – ei kynnyksiä.
   Jättikäsi (HND): hyvin harvinainen. Ei mainita missään pelin tekstissä. */
'use strict';
/* ================= LAUTTA ================= */
const LAU_T='Sinut tänne tuonut lautta. Tulossa pian…';
const LAU=(function(){const S={ok:0,x:0,y:0,z:0,ry:0,g:null},L=LOC.spawn,tmp=[];let best=1e9;
  for(let i=0;i<96;i++){const a=i/96*TAU,ux=Math.sin(a),uz=Math.cos(a);for(let r=26;r<330;r+=2){if(terrainH(L.x+ux*r,L.z+uz*r)>.45)continue;
      let a0=r-2,b0=r;for(let k=0;k<6;k++){const q=(a0+b0)/2;if(terrainH(L.x+ux*q,L.z+uz*q)>.45)a0=q;else b0=q;}const x=L.x+ux*a0,z=L.z+uz*a0;if(inlandWater(x,z)||inlandWater(x+ux*12,z+uz*12)){r+=14;continue;}
      /* rannan kaltevuuden suunta = meri; vettä vähintään 34 m eteenpäin */
      const gx=terrainH(x+2.5,z)-terrainH(x-2.5,z),gz=terrainH(x,z+2.5)-terrainH(x,z-2.5),gl=Math.hypot(gx,gz),sx=-gx/(gl||1),sz=-gz/(gl||1);let ok=gl>.12&&gl<2.4&&locMin(x,z)>16;for(const d of [6,12,22,34])if(terrainH(x+sx*d,z+sz*d)>-.12-d*.02)ok=false;
      nodesNear(x-sx*1.2,z-sz*1.2,3.4,tmp);if(tmp.length)ok=false;if(typeof STB!=='undefined'&&STB.ok&&dist2(x,z,STB.x,STB.z)<900)ok=false;
      if(ok){const q=a0+gl*8;if(q<best){best=q;S.ok=1;S.x=x-sx*.7;S.z=z-sz*.7;S.ry=Math.atan2(sx,sz)+.32;S.r=a0;}}break;}}
  if(!S.ok)return S;S.y=terrainH(S.x,S.z);const c=Math.cos(S.ry),s=Math.sin(S.ry),at=(lx,lz)=>[S.x+lx*c+lz*s,S.z-lx*s+lz*c],H=(lx,lz)=>terrainH(...at(lx,lz));
  /* asento maan mukaan: keula (+z) vesirajassa, perä hiekan sisässä */
  const g=S.g=new THREE.Group(),px=Math.atan2(H(0,-1.5)-H(0,1.5),3)-.085,pz=Math.atan2(H(1,0)-H(-1,0),2);g.position.set(S.x,S.y+.04,S.z);g.rotation.order='YXZ';g.rotation.set(px,S.ry,pz);
  const wd=[0x7b6a53,0x6f604c,0x84725a].map(k=>mat(k)),dk=mat(0x4f4234),rp=mat(0xa08a5e),cl=mat(0xa3977c,{side:THREE.DoubleSide}),R=mulberry32(4411),put=o=>{o.castShadow=o.receiveShadow=true;g.add(o);return o;},tg=(o,k,D)=>{o.geometry.userData.goB=k;o.geometry.userData.goD=D;return o;};
  for(let i=0;i<7;i++){const len=[3.1,3.5,3.3,3.55,2.5,3.4,3.0][i],r=.15+R()*.025,o=put(tg(new THREE.Mesh(new THREE.CylinderGeometry(r,r*.94,len,7),wd[i%3]),'lttukki',[r,len,i+1]));o.rotation.x=Math.PI/2;o.rotation.y=0;o.rotation.z=(R()-.5)*.035;o.position.set((i-3)*.325,(R()-.5)*.03,[.02,-.05,.06,0,-.42,.1,-.06][i]);}
  for(const z of [-1.05,.95]){const o=put(bx(2.42,.1,.15,dk,0,.2,z,true));o.rotation.y=(R()-.5)*.05;}
  /* köydet: tavallisesti nauhoina, Gigassa punottuina */
  for(const z of [-1.05,.95])for(const x of [-.98,-.33,.33,.98])put(tg(bx(.11,.33,.2,rp,x,.115,z,false),'ltkoysi',[.11,.33,.2]));
  /* katkennut masto ja repeytynyt purje */
  const st=put(tg(new THREE.Mesh(new THREE.CylinderGeometry(.075,.09,.9,7),wd[1]),'ltmasto',[.083,.9,1]));st.position.set(.05,.52,.1);st.rotation.set(.16,0,-.12);
  const ms=put(tg(new THREE.Mesh(new THREE.CylinderGeometry(.055,.08,2.6,7),wd[2]),'ltmasto',[.068,2.6,2]));ms.position.set(-.55,.36,-.2);ms.rotation.set(1.5,0,.42);
  {const P_=[[-.2,.0,-1.0],[.95,-.05,-1.15],[1.25,.02,.05],[.55,.1,.35],[.72,.0,1.02],[-.1,.06,.9],[-.35,.03,.1]],v=[],ce=[.35,.13,-.1];for(let i=0;i<7;i++){v.push(...ce,...P_[i],...P_[(i+1)%7]);}const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(v,3));sg.setAttribute('uv',new THREE.Float32BufferAttribute(v.filter((q,i)=>i%3!==1),2));sg.computeVertexNormals();
    const o=put(tg(new THREE.Mesh(sg,cl),'ltpurje',[1.6,1.1,2.1]));o.position.set(-.32,.27,-.25);o.rotation.set(-.05,.4,.02);}
  /* airo nojaa laitaan, lankku irti hiekalla */
  {const o=put(tg(new THREE.Mesh(new THREE.CylinderGeometry(.028,.032,2.1,6),wd[0]),'ltmasto',[.03,2.1,3]));o.position.set(1.36,.32,-.5);o.rotation.set(1.22,0,-.22);const bl=put(bx(.2,.5,.03,wd[0],0,-1.2,0,true));o.add(bl);}
  {const o=put(bx(.26,.05,1.5,wd[2],-1.72,-.03,.5,true));o.rotation.set(.02,.7,.05);}
  g.traverse(o=>{o.userData.noMerge=true;});g.userData.noMerge=true;scene.add(g);
  /* törmäys: matala taso, jolle voi astua */
  for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++){const lx=i*.72,lz=j*.68,[x,z]=at(lx,lz),t=S.y+.04-lz*Math.sin(px)+lx*Math.sin(pz)+.2;addBox(x-.36,t-.9,z-.36,x+.36,t,z+.36,'static');}
  interactables.push({x:S.x,y:S.y+.5,z:S.z,r:2.9,info:true,label:()=>LAU_T,use:()=>{}});return S;})();
/* Kaukana ei piirretä (hiekkaranta ilman lauttaa näyttää samalta) */
function lauTick(){if(!LAU.ok)return;const v=!P.inDun&&dist2(camera.position.x,camera.position.z,LAU.x,LAU.z)<150*150;if(LAU.g.visible!==v)LAU.g.visible=v;}

/* ================= KULTAINEN MERISUMU JA KIMALLUS (Mega ja Giga) ================= */
const MER={k:0,m:null,U:null,sea:0,st:0,lvl:0};
/* ikkuna auringon korkeudesta (sd.y): nousee ja laskee pehmeästi, huippu auringon ollessa horisontissa */
const merWin=y=>sstep(-.1,.03,y)*(1-sstep(.14,.36,y));
function merDay(){const r=mulberry32(Math.imul((typeof dayN==='number'?dayN:0)*2+(dayT>.5?1:0)+311,2654435761)^0x3c6ef372);r();return .55+.45*r();}
function merBuild(){if(MER.m)return MER.m;const R=[44,78,130,215],H=[4.2,7,12,20],S=48,v=[],w=[],ix=[];
  for(let l=0;l<4;l++){const b=v.length/3;for(let i=0;i<=S;i++){const a=i/S*TAU;for(const q of [0,1]){v.push(Math.cos(a)*R[l],q*H[l],Math.sin(a)*R[l]);w.push(q,l);}}for(let i=0;i<S;i++){const a=b+i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3);}}
  /* takimmainen kerros ensin */
  const I=[];for(let l=3;l>=0;l--)I.push(...ix.slice(l*S*6,(l+1)*S*6));
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('aL',new THREE.Float32BufferAttribute(w,2));g.setIndex(I);
  const U=MER.U={uAw:{value:new THREE.Vector2()},uDep:WATER_U.uDep,uK:{value:0},uT:WATER_U.uT,uSun:WATER_U.uSun,uHor:WATER_U.uSkyHor,uG:{value:new THREE.Color(1,.66,.34)}};
  const m=MER.m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,   /* yläilmasta katsottuna lähimmät kerrokset häipyvät (muuten niiden alareuna näkyisi kaarena) */
    vertexShader:'attribute vec2 aL;varying vec2 vL;varying vec3 vW;void main(){vL=aL;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`uniform sampler2D uDep;uniform float uK,uT;uniform vec2 uAw;uniform vec3 uSun,uHor,uG;varying vec2 vL;varying vec3 vW;const float WH=${HALF.toFixed(1)},WGS=${GS.toFixed(4)},WHN=${HN.toFixed(1)};
      float wDep(vec2 p){vec2 uv=((p+WH)/WGS+.5)/WHN;float e=texture2D(uDep,uv).r;return e*e*64.-1.;}
      float ph(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float pn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ph(i),ph(i+vec2(1.,0.)),f.x),mix(ph(i+vec2(0.,1.)),ph(i+vec2(1.,1.)),f.x),f.y);}
      void main(){float hq=vL.y<.5?4.2:vL.y<1.5?7.:vL.y<2.5?12.:26.,cy=cameraPosition.y-vW.y+vL.x*hq;float sea=smoothstep(.15,2.6,wDep(vW.xz))*(1.-smoothstep(hq*.7,hq*1.7,cy));if(sea<.01)discard;vec2 p=(vW.xz-uAw)*(.055-.009*vL.y);float n=pn(p+vW.y*.07)*.6+pn(p*2.3-vec2(uT*.01,0.)+vW.y*.16)*.4;
        float h=vL.x,d=smoothstep(0.,.16,h)*pow(1.-h,1.6)*smoothstep(.2,.78,n*1.1-h*.25);vec2 r=normalize(vW.xz-cameraPosition.xz);float az=max(dot(r,normalize(uSun.xz)),0.);
        float s=pow(az,3.);vec3 c=mix(uHor*vec3(1.04,1.,.95),uG*(1.+.55*pow(az,14.)),.25+.7*s);gl_FragColor=vec4(c,d*sea*uK*(.3+.42*s));}`}));
  m.frustumCulled=false;m.renderOrder=2;m.raycast=()=>{};m.visible=false;m.userData.noMerge=true;m.userData.mg=1;scene.add(m);return m;}
function merTick(dt){const lv=typeof MEGA!=='undefined'?MEGA.lvl:0,y=SKY_U.uSun.value.y,ok=lv>=1&&started&&!P.inDun&&!(CAM_UW>0);
  /* onko merta lähellä: tarkistus 1/s */
  if(ok&&(MER.st-=dt)<=0){MER.st=1;const c=camera.position;let n=0;for(const r of [30,75,140])for(let i=0;i<8;i++){const a=i/8*TAU;if(terrainH(c.x+Math.cos(a)*r,c.z+Math.sin(a)*r)<-1)n++;}MER.sea=n>0?1:0;}
  const tg=ok&&MER.sea?merWin(y)*merDay()*(1-Math.min(1,wDark*1.9))*(1-sstep(.03,.25,wRain))*(1-.55*sstep(.4,.95,wCloud))*(1-moorK*.75):0;
  MER.k=ok?MER.k+(tg-MER.k)*kExp(.7,dt):0;const G=WATER_U.uGold.value;if(MER.k<.004&&tg<.004){if(MER.m&&MER.m.visible)MER.m.visible=false;if(G.w)G.w=0;MER.k=0;return;}
  const lo=1-sstep(0,.2,y);G.set(1,lerp(.78,.55,lo),lerp(.46,.24,lo),MER.k*(lv>=3?1.25:1));
  const m=merBuild();m.visible=true;m.position.set(camera.position.x,water.position.y-.1,camera.position.z);const U=MER.U;U.uAw.value.set(AIR.x,AIR.z);U.uK.value=MER.k*(lv>=3?1:.85);U.uG.value.setRGB(1,lerp(.74,.56,lo),lerp(.46,.3,lo)).multiplyScalar(.55+.5*clamp(sun.intensity,0,1));
  /* Gigassa irrallisia usvahattaroita veden päällä */
  if(lv>=3&&(MER.g=(MER.g||0)-dt)<=0){MER.g=.55;const a=_gfR()*TAU,r=gfN(9,46),x=camera.position.x+Math.cos(a)*r,z=camera.position.z+Math.sin(a)*r;if(terrainH(x,z)<-.6)gp({x,y:water.position.y+gfN(.35,1.1),z,vy:.01,w:.25,life:gfN(8,13),s:gfN(1.6,2.8),s1:4.6,c:[1,.8,.56],a:.15*MER.k,k:5});}}

/* ================= JÄTTIKÄSI ================= */
const HND={on:false,t:0,sw:0,n:-1,x:0,z:0,a:0,m:null,U:null,g:null,parts:[],J:null,snd:false,lv:-1},HND_P=.12,HND_T=17,HND_N=19;
/* arvonta kerran yössä, sama kaikilla samassa maailmassa */
function handRoll(){const n=dayN+(dayT<.5?-1:0);return {n,ok:mulberry32(seedMix(Math.imul(n+4021,40503)))()<HND_P};}
function handTick(dt){if(!HND.on){HND.ck=(HND.ck||0)-dt;if(HND.ck>0)return;HND.ck=.5;const c=!P.inDun&&!P.dead&&P.swim&&isNight()&&!P.flying&&terrainH(P.pos.x,P.pos.z)<-15&&!inlandWater(P.pos.x,P.pos.z);HND.sw=c?HND.sw+.5:Math.max(0,HND.sw-1);
    if(HND.sw>=20){const q=handRoll();if(q.n!==HND.n){HND.n=q.n;if(q.ok)handStart();}HND.sw=0;}return;}
  HND.t+=dt;if(HND.t>=HND_T||P.inDun||!started){handEnd();return;}handDraw(dt);}
function handStart(){handBuild();HND.on=true;HND.t=0;HND.snd=false;HND.a=Math.atan2(P.pos.x-camera.position.x,P.pos.z-camera.position.z);HND.x=P.pos.x+Math.sin(HND.a)*1.5;HND.z=P.pos.z+Math.cos(HND.a)*1.5;}
function handEnd(){HND.on=false;if(HND.m)HND.m.visible=HND.g.visible=false;}
/* nivelet: 19 kapselia [a, b, säde a, säde b] maailmassa. o = auki 0…1, c = koukistus 0…1, y = kämmenen korkeus */
const _hA=new V3(),_hB=new V3();
function handJoints(o,c,y,tw){const L=[],ca=Math.cos(HND.a),sa=Math.sin(HND.a),W=(x,h,z)=>[HND.x+x*ca+z*sa,y+h,HND.z-x*sa+z*ca],add=(p,q,r0,r1)=>L.push([W(...p),W(...q),r0,r1]);
  const F=[[-2.5,2.6,-.3,5.4],[-.85,3.15,-.1,6.7],[.85,3.1,.08,6.4],[2.4,2.5,.3,5.1]];
  F.forEach(([x,z,a,l],i)=>{let p=[x,0,z],e=.12;const s=a*(.45+o*1.05),cc=c*(1+.1*Math.sin(i*2.1))+tw*Math.sin(i*1.7+HND.t*9)*.03;[.44,.32,.24].forEach((k,j)=>{e+=[.62,1.05,.95][j]*cc+(j?0:.06);const d=l*k,q=[p[0]+Math.sin(s)*Math.cos(e)*d,p[1]+Math.sin(e)*d,p[2]+Math.cos(s)*Math.cos(e)*d];add(p,q,[.86,.74,.62][j],[.74,.62,.42][j]);p=q;});});
  {const s=1.05-.35*c,e=.25+c*.55,p=[2.6,-.1,-1.1],q=[p[0]+Math.sin(s)*Math.cos(e)*2.9,p[1]+Math.sin(e)*2.9,p[2]+Math.cos(s)*Math.cos(e)*2.9],s2=s-1.15*c,e2=e+.5*c,r=[q[0]+Math.sin(s2)*Math.cos(e2)*2.3,q[1]+Math.sin(e2)*2.3,q[2]+Math.cos(s2)*Math.cos(e2)*2.3];add(p,q,1.05,.82);add(q,r,.82,.5);}
  for(const [x,z] of F)add([x*.62,-.35,-2.7],[x,0,z],1.35,1.12);add([0,-.5,-3],[0,-7.5,-6.5],1.9,2.1);return L;}
/* kohta veden pinnalla, josta piste näkyy (taittuminen 1,33): kamera h pinnan yllä, piste syvyydessä d, vaakamatka s */
function handSurf(s,h,d){let a=0,b=s;for(let i=0;i<9;i++){const x=(a+b)/2;if(x/Math.hypot(x,h)<1.33*(s-x)/Math.hypot(s-x,d))a=x;else b=x;}return (a+b)/2;}
function handBuild(){if(HND.m)return;const N=HND_N,U=HND.U=Object.assign({uSc:{value:Array.from({length:N},()=>new THREE.Vector4())},uSr:{value:Array.from({length:N},()=>new THREE.Vector2())},uK:{value:0},uCn:{value:new THREE.Vector2()}},WATER_U);
  const g=new THREE.PlaneGeometry(64,64,40,40);g.rotateX(-Math.PI/2);const m=HND.m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,fog:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
    vertexShader:WATER_GLSL+'uniform float uFar;varying vec3 vW;varying vec2 vG;void main(){vec4 w=modelMatrix*vec4(position,1.);float d=wDep(w.xz),a=uAmp*smoothstep(.2,7.,d);vec3 v=wWave(w.xz,a);w.y+=v.x+.03;vW=w.xyz;vG=v.yz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`uniform vec4 uSc[${N}];uniform vec2 uSr[${N}],uCn;uniform float uK,uT;varying vec3 vW;varying vec2 vG;
      float ph(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float pn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ph(i),ph(i+vec2(1.,0.)),f.x),mix(ph(i+vec2(0.,1.)),ph(i+vec2(1.,1.)),f.x),f.y);}
      void main(){vec2 p=vW.xz+vG*.8+.2*vec2(pn(vW.xz*1.6+uT*.7)-.5,pn(vW.xz*1.6-uT*.6+7.)-.5);float D=1e3,S=0.;
        for(int i=0;i<${N};i++){vec2 a=uSc[i].xy,b=uSc[i].zw-a,q=p-a;float h=clamp(dot(q,b)/max(dot(b,b),1e-4),0.,1.),r=mix(uSr[i].x,uSr[i].y,h),d=length(q-b*h)-r;float k=.62*r+.02,t=clamp(.5+.5*(D-d)/k,0.,1.);D=mix(D,d,t)-k*t*(1.-t);S+=exp(-max(d,0.)*1.5)*.12;}
        float w=max(fwidth(D),.02),bd=1.-smoothstep(-.18-w,.1+w,D),rim=exp(-(D>0.?D*2.1:-D*4.6)),out_=exp(-max(D,0.)*.42);
        float ve=0.;
        #ifdef RICH
        float v0=abs(pn(p*1.1+3.)-.5)+abs(pn(p*2.7)-.5)*.4;ve=(1.-smoothstep(0.,.09,v0))*bd*(.6+.4*sin(uT*2.1));out_*=.75+.6*pn(p*.9-uT*.35);
        #endif
        float ed=1.-smoothstep(20.,30.,length(vW.xz-uCn));vec3 gc=vec3(.10,.95,.58);vec3 c=gc*(rim*.34+out_*.24*(1.-bd)+ve*.42+bd*.035)+vec3(.55,1.,.82)*rim*rim*.1;
        gl_FragColor=vec4(c,bd*.72)*uK*ed;}`}));
  m.frustumCulled=false;m.renderOrder=1;m.raycast=()=>{};m.visible=false;m.userData.noMerge=true;m.userData.mg=1;scene.add(m);
  /* veden alta katsottuna oikea kappale: 19 tylppää osaa */
  const G=HND.g=new THREE.Group(),mt=new THREE.MeshStandardMaterial({color:0x16241f,roughness:.95,flatShading:true,emissive:0x0e6b47,emissiveIntensity:.4});HND.mt=mt;
  for(let i=0;i<N;i++){const o=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,7,1),mt);o.userData.mg=1;const e=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),mt);e.userData.mg=1;G.add(o,e);HND.parts.push([o,e]);}
  G.traverse(o=>{o.userData.noMerge=true;o.frustumCulled=false;o.raycast=()=>{};});G.visible=false;scene.add(G);}
function handDraw(dt){const t=HND.t,up=sstep(0,5.2,t)*(1-sstep(HND_T-5,HND_T,t)),y=water.position.y+lerp(-25,-7.2,up)+Math.sin(t*.9)*.25,o=sstep(2,5.4,t),c=.1+.72*sstep(5.6,9.4,t)-.45*sstep(10.6,13,t),tw=sstep(8,9,t)*(1-sstep(10,11,t));
  const J=handJoints(o,c,y,tw),U=HND.U,C=camera.position,wy=water.position.y,uw=CAM_UW>0,k=sstep(.8,4.6,t)*(1-sstep(HND_T-3.6,HND_T-.3,t)),lv=typeof MEGA!=='undefined'?MEGA.lvl:0;
  if(!HND.snd&&t>.6){HND.snd=true;introSnd('jattikasi',{v:.95});}
  if(lv!==HND.lv){HND.lv=lv;HND.m.material.defines=lv>=1?{RICH:1}:{};HND.m.material.needsUpdate=true;}
  HND.m.visible=!uw&&k>.01;HND.g.visible=uw;U.uK.value=k*(.86+.14*Math.sin(t*2.6));U.uCn.value.set(HND.x,HND.z);HND.m.position.set(HND.x,wy,HND.z);
  if(HND.m.visible){const h=Math.max(.25,C.y-wy),pr=(P_,r)=>{const dx=P_[0]-C.x,dz=P_[2]-C.z,s=Math.hypot(dx,dz)||1e-3,d=Math.max(.2,wy-P_[1]),x=handSurf(s,h,d),a=Math.hypot(x,h),b=Math.hypot(s-x,d);return [C.x+dx*x/s,C.z+dz*x/s,r*clamp((a+.15)/(a+b/1.33),.12,1)];};
    J.forEach((q,i)=>{const a=pr(q[0],q[2]),b=pr(q[1],q[3]);U.uSc.value[i].set(a[0],a[1],b[0],b[1]);U.uSr.value[i].set(a[2],b[2]);});
    if(k>.4&&(HND.b=(HND.b||0)-dt)<=0){HND.b=lv>=3?.12:.5;const a=(lv?_gfR():Math.random())*TAU,r=(lv?_gfR():Math.random())*6,x=HND.x+Math.cos(a)*r,z=HND.z+Math.sin(a)*r;if(lv>=3)gp({x,y:wy+.05,z,vy:.25,life:gfN(.7,1.4),s:gfN(.05,.13),s1:.16,c:[.5,1,.8],a:.6,k:4});else burst(x,wy+.05,z,0x9fe8cc,2,.6);}}
  else if(uw){HND.mt.emissiveIntensity=k*(.45+.2*Math.sin(t*2.6));J.forEach((q,i)=>{const [m,e]=HND.parts[i];_hA.set(...q[0]);_hB.set(...q[1]);const l=_hA.distanceTo(_hB);m.position.copy(_hA).add(_hB).multiplyScalar(.5);m.scale.set((q[2]+q[3])/2,l,(q[2]+q[3])/2);e.position.copy(_hB);e.scale.setScalar(q[3]*1.03);m.quaternion.setFromUnitVectors(_hUp,_hB.sub(_hA).normalize());});}
  if(t>8.4&&t<9.6)shake(.05);}
const _hUp=new V3(0,1,0);
/* moorfx.js sagaTick */
function shoreTick(dt){lauTick();merTick(dt);handTick(dt);}
