/* Hiidenmaa – circlefx.js (v4.87, käyttäjä, introvideosta)
   KALMANKEHÄN VALOPATSAS JA PAHUUDEN PURKAUS – vain ulkonäkö, ei osumia eikä vaikutusta sääntöihin.
   Valopatsas (PIL): vihreä valo nousee alttarin päältä taivaalle, kunnes Kalmanvartija kaatuu. Uusi kierros (cycle.js) sytyttää sen uudelleen.
     Näkyy kaikilla grafiikoilla, mutta vain Kalmannummen lähellä (PIL_NEAR…PIL_FAR m kehältä). Valon sisään voi kävellä: siellä on kuin sumupilvessä.
     Yksi varjostin laskee valon määrän katseen suunnassa (kaava, ei askelia), joten patsas näyttää oikealta ulkoa, sisältä ja ylhäältä.
     Kaukana kevyempi laskenta (uLod) ja ei hiukkasia; piilossa ei maksa mitään.
   Purkaus (BLA): Mega ja Giga. Kun pahuus herätetään, kehällä räjähtää ja pölyaalto kulkee harmaan aallon (CYC_W) reunassa. Ei vahinkoa. */
'use strict';
const PIL_NEAR=185,PIL_FAR=255,PIL_H=135,PIL_W=2.15,PIL_WALL=3.1,PIL_Y=6,PIL_UP=1.5,PIL_DN=6;
const PIL={g:null,m:null,gr:null,pt:null,ds:null,U:null,on:null,k:0,up:1,dn:0,fk:1,lvl:-1,L:null,ck:0,d:1e9,wait:0,gp:0};
const PIL_GLSL=`uniform float uT,uK,uTop,uBot,uLod;uniform vec3 uA,uC0,uC1;varying vec3 vW;
  float ph(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float pn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ph(i),ph(i+vec2(1.,0.)),f.x),mix(ph(i+vec2(0.,1.)),ph(i+vec2(1.,1.)),f.x),f.y);}`;
function pilBuild(){if(PIL.g)return;const L=LOC.circle,g=new THREE.Group();g.position.set(L.x,PIL_Y,L.z);
  const U=PIL.U={uT:{value:0},uK:{value:0},uTop:{value:PIL_H},uBot:{value:0},uLod:{value:0},uA:{value:new V3(L.x,PIL_Y,L.z)},uC0:{value:new THREE.Color(.05,.62,.34)},uC1:{value:new THREE.Color(.62,1,.8)}};
  /* seinä katsoo sisäänpäin + lattia: jokainen katse poistuu jommankumman läpi, joten edessä olevat kivet ja olennot peittävät valon oikein */
  const S=20,v=[],ix=[],R0=PIL_W*PIL_WALL,H=PIL_H+8,R1=R0*2;
  for(let i=0;i<=S;i++){const a=i/S*TAU,c=Math.cos(a),s=Math.sin(a);v.push(c*R0,.05,s*R0,c*R1,H,s*R1);}
  for(let i=0;i<S;i++){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3);}
  const n=v.length/3;v.push(0,.05,0);for(let i=0;i<S;i++)ix.push(n,i*2+2,i*2);
  const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(v,3));ge.setIndex(ix);
  const mt=PIL.mt=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,
    polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
    vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:PIL_GLSL+`
      float er(float x){float q=x*x;return sign(x)*sqrt(max(0.,1.-exp(-q*(1.2732+.14*q)/(1.+.14*q))));}
      void main(){vec3 rd=vW-cameraPosition;float tm=length(rd);rd/=max(tm,1e-4);vec2 o=cameraPosition.xz-uA.xz,dr=rd.xz;float A=max(dot(dr,dr),.012),lr=sqrt(A),t0=-dot(o,dr)/A;
        float tc=clamp(t0,0.,tm),tv=max(tc,min(2.2,tm)),y=cameraPosition.y+rd.y*tc-uA.y;vec3 X=cameraPosition+rd*tv;vec2 q=X.xz-uA.xz;float yv=X.y-uA.y;
        float w=${PIL_W.toFixed(2)}*(1.+max(y,0.)*.0072),r=length(o+dr*t0)/w;
        /* valon määrä katseen matkalla: Gaussin jakauman tarkka integraali kamerasta pintaan */
        float D=.886*w/lr*exp(-r*r)*(er((tm-t0)*lr/w)-er(-t0*lr/w));
        float an=atan(q.y,q.x),q0=length(q)/w;
        /* kuvio tasossa q: jatkuva myös akselin yli (kulmasta laskettu kuvio repeää keskeltä) */
        float yf=yv-uT*5.2;float n=pn(q*.42+vec2(.17,-.21)*yf);if(uLod<1.5)n=n*.58+.42*pn(q*.95+vec2(-.33,.29)*(yv-uT*7.));if(uLod<.5)n=n*.75+.25*pn(q*2.1+vec2(.7,.55)*(yv-uT*3.));
        #ifdef RICH
        if(uLod<1.5){float a2=an*2.-yv*.19+uT*1.7,h1=pow(.5+.5*sin(a2),7.),h2=pow(.5+.5*sin(-an*4.-yv*.12+uT*1.1),9.);n=mix(n,n*n*1.5,.55)+(h1*.6+h2*.38)*smoothstep(.25,1.1,q0)*(1.-smoothstep(1.5,2.6,q0));}
        #endif
        float fr=smoothstep(45.,115.,length(o)),up=smoothstep(uBot-1.-fr*2.,uBot+max(1.5+fr*13.,uBot*.35),y)*(1.-smoothstep(uTop*.42,uTop,y));
        float ins=1.-smoothstep(.6,2.1,length(o)/w);n=mix(n,smoothstep(.24,.8,n)*1.15,ins);
        float I=D*(.32+1.05*n)*up*uK;
        float a=1.-exp(-I*.34),core=exp(-r*r*2.4)*a;
        a=mix(a,min(.62,.12+a*.95),ins*uK);   /* sisällä sumupilvi: valoa joka suunnassa, mutta ympäristön ja olennot näkee läpi */
        vec3 c=mix(uC0,uC1,clamp(core*.85+n*(.16+.2*ins)-.05,0.,1.));
        gl_FragColor=vec4(c*a*1.12,a*.5);}`});
  const m=PIL.m=new THREE.Mesh(ge,mt);m.frustumCulled=false;m.renderOrder=6;m.raycast=()=>{};g.add(m);
  /* hehku maassa alttarin ympärillä (Megassa pyörivät säteet ja ulospäin kulkeva rengas) */
  const gm=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,vertexShader:mt.vertexShader,
    fragmentShader:PIL_GLSL+`void main(){vec2 q=vW.xz-uA.xz;float r=length(q),an=atan(q.y,q.x);float g=exp(-r*r*.045)*(.5+.2*sin(uT*1.3))*(.7+.6*pn(q*.55+uT*.3));
        #ifdef RICH
        float ry=pow(.5+.5*sin(an*8.+uT*.35+sin(r*.7-uT)*.5),5.);g+=ry*exp(-r*.34)*.5*smoothstep(1.4,3.,r);float z=fract(uT*.13)*13.;g+=exp(-pow((r-z)*1.5,2.))*.42*(1.-z/13.);
        #endif
        gl_FragColor=vec4(mix(uC0,uC1,g*.4)*g*uK*(1.-smoothstep(8.5,9.6,r))*(1.-smoothstep(0.,8.,uBot))*(1.-smoothstep(45.,95.,length(cameraPosition.xz-uA.xz))),1.);}`});
  const gr=PIL.gr=new THREE.Mesh(new THREE.CircleGeometry(9.6,28),gm);gr.rotation.x=-Math.PI/2;gr.position.y=.04;gr.renderOrder=5;gr.raycast=()=>{};g.add(gr);
  /* valon mukana nousevat hiukkaset: liike varjostimessa, ei laskentaa prosessorilla */
  const N=150,p=new Float32Array(N*3),b=new Float32Array(N*3),rr=mulberry32(8713);for(let i=0;i<N;i++){p[i*3]=rr()*TAU;p[i*3+1]=rr();p[i*3+2]=.35+rr()*rr()*2.7;b[i*3]=.5+rr();b[i*3+1]=rr();b[i*3+2]=rr();}
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(p,3));pg.setAttribute('aB',new THREE.BufferAttribute(b,3));pg.setDrawRange(0,46);
  const pu=PIL.PU=Object.assign({uPS:{value:400}},U),pm=new THREE.ShaderMaterial({uniforms:pu,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,
    vertexShader:`attribute vec3 aB;uniform float uT,uPS,uBot,uTop;uniform vec3 uA;varying float vA;void main(){float f=fract(position.y+uT*.055*aB.x),y=f*26.,a=position.x+uT*(.5+.5*aB.y)*(aB.z>.5?1.:-1.)+y*.12,r=position.z*(1.+y*.05);
      vec4 mv=viewMatrix*vec4(uA+vec3(cos(a)*r,y+.2,sin(a)*r),1.);gl_Position=projectionMatrix*mv;vA=smoothstep(0.,.08,f)*(1.-smoothstep(.6,1.,f))*(.55+.45*sin(uT*3.+aB.y*40.))*(1.-smoothstep(45.,85.,-mv.z))*smoothstep(.6,2.,-mv.z)*(1.-smoothstep(0.,10.,uBot));gl_PointSize=clamp(uPS*(.05+.07*aB.z)/max(.3,-mv.z),1.,34.);}`,
    fragmentShader:'uniform float uK;uniform vec3 uC1;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=(1.-smoothstep(.0,1.,d));gl_FragColor=vec4(uC1*a*a*vA*uK*1.3,1.);}'});
  const pt=PIL.pt=new THREE.Points(pg,pm);pt.frustumCulled=false;pt.renderOrder=7;pt.raycast=()=>{};g.add(pt);
  g.traverse(o=>{o.userData.noMerge=true;o.userData.mg=1;});g.visible=false;PIL.g=g;scene.add(g);
  /* valo ympäristöön kaikilla grafiikoilla samanlaisena (Mega ja Giga eivät valaise enempää) */
  PIL.L={x:L.x,y:PIL_Y+3.2,z:L.z,c:0x46ffa0,i:1.9,on:()=>!!PIL.on&&PIL.up>.4};lightSources.push(PIL.L);}
/* pyörivä pilvirengas patsaan yläpäässä (Mega ja Giga) */
function pilDisc(){if(PIL.ds)return PIL.ds;const m=new THREE.ShaderMaterial({uniforms:PIL.U,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,
    vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:PIL_GLSL+`float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*pn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
      void main(){vec2 q=vW.xz-uA.xz;float r=length(q),an=atan(q.y,q.x)+uT*.09+38./(r+13.);vec2 p=vec2(cos(an),sin(an))*r*.052;float f=fb(p+uT*.012),f2=fb(p*2.7+f*2.);float cl=smoothstep(.3,.78,f*.72+f2*.36);
        float ed=1.-smoothstep(38.,92.,r),eye=smoothstep(2.,15.,r),a=cl*ed*(.25+.75*eye)*.72,gl=exp(-r/17.)*1.25+exp(-r/46.)*.3;
        vec3 c=vec3(.035,.055,.06)*a+uC0*gl*(.3+cl)*ed*.8+uC1*exp(-r*r/70.)*.55;gl_FragColor=vec4(c,a*.8+min(.5,gl*.2)*ed)*uK*smoothstep(${(PIL_H*.55).toFixed(1)},${(PIL_H*.95).toFixed(1)},uTop);}`});
  const d=PIL.ds=new THREE.Mesh(new THREE.CircleGeometry(92,40),m);d.rotation.x=-Math.PI/2;d.position.y=PIL_H*.62;d.renderOrder=4;d.frustumCulled=false;d.raycast=()=>{};d.userData.noMerge=true;d.userData.mg=1;PIL.g.add(d);return d;}
/* patsas palaa, kunnes Kalmanvartija on kaatunut */
const pilLit=()=>!flags.boss;
function pilTick(dt){const L=LOC.circle;if(!L)return;const out=!P.inDun&&started&&state!=='menu';PIL.d=out?Math.hypot(camera.position.x-L.x,camera.position.z-L.z):1e9;
  const lit=pilLit();if(PIL.on===null||!started){PIL.on=lit;PIL.up=lit?1:0;PIL.dn=lit?0:1;PIL.wait=0;}
  if(lit!==PIL.on){PIL.on=lit;if(lit){PIL.up=0;PIL.dn=0;PIL.wait=CYC_W.on?1.15:0;}else PIL.dn=0;}
  if(PIL.on){if(PIL.wait>0)PIL.wait-=dt;else PIL.up=Math.min(1,PIL.up+dt/PIL_UP);}else if(PIL.dn<1)PIL.dn=Math.min(1,PIL.dn+dt/PIL_DN);
  const nr=1-sstep(PIL_NEAR,PIL_FAR,PIL.d),tg=nr*(PIL.on?1:1-sstep(.35,1,PIL.dn));
  if(tg<.002){if(PIL.g&&PIL.g.visible){PIL.g.visible=false;updateLights();}pilSnd(false);PIL.k=0;return;}
  pilBuild();if(!PIL.g.visible){PIL.g.visible=true;PIL.k=0;updateLights();}
  PIL.k+=(tg-PIL.k)*kExp(PIL.on?1.4:6,dt);const U=PIL.U,mg=typeof MEGA!=='undefined'?MEGA.lvl:0;
  /* pomotaistelussa himmeämpi, jotta iskut näkyvät */
  const f=boss&&!boss.dead&&boss.type==='vartija'?.42:1;PIL.fk+=(f-PIL.fk)*kExp(.9,dt);
  const day=clamp(sun.intensity,0,1);U.uK.value=PIL.k*PIL.fk*(1+.1*day);U.uT.value=(U.uT.value+dt)%3600;
  const e=PIL.up<1?1-(1-PIL.up)**3:1;U.uTop.value=PIL.on||PIL.up<1?Math.max(4,PIL_H*e):PIL_H;U.uBot.value=PIL.on?0:PIL_H*.85*PIL.dn*PIL.dn;
  U.uLod.value=PIL.d>120?2:PIL.d>60?1:0;PIL.gr.visible=PIL.d<96;PIL.pt.visible=PIL.d<85;PIL.PU.uPS.value=renderer.getDrawingBufferSize(_gz).y*.5*camera.projectionMatrix.elements[5];
  if(mg!==PIL.lvl){PIL.lvl=mg;for(const m of [PIL.mt,PIL.gr.material]){m.defines=mg>=1?{RICH:1}:{};m.needsUpdate=true;}PIL.pt.geometry.setDrawRange(0,mg>=2?150:mg?100:46);if(mg>=1)pilDisc();if(PIL.ds)PIL.ds.visible=mg>=1;}
  if(mg>=3&&PIL.on&&PIL.d<55&&PIL.up>=1){PIL.gp-=dt;if(PIL.gp<=0){PIL.gp=.09;const a=_gfR()*TAU,q=gfN(1,6.5);gp({x:L.x+Math.cos(a)*q,y:PIL_Y+.15,z:L.z+Math.sin(a)*q,vx:-Math.cos(a)*.35,vy:gfN(.5,1.3),vz:-Math.sin(a)*.35,life:gfN(2.4,4.4),s:gfN(.03,.07),s1:.01,c:[.4,1,.66],a:.85,k:1,add:1,sw:.5});
      if(_gfR()<.3)gp({x:L.x+Math.cos(a)*q,y:PIL_Y+.3,z:L.z+Math.sin(a)*q,vx:-Math.sin(a)*.4,vy:.28,vz:Math.cos(a)*.4,life:4.5,s:gfN(1.2,2),s1:3.2,c:[.2,.5,.36],a:.11,k:5});}}
  pilSnd(PIL.on&&PIL.up>.5);}
function pilSnd(on){const q=on&&PIL.d<60&&state!=='paused'?(1-PIL.d/60)**1.6:0;if(q>.01||PLV.loops.valopatsas)plLoop('valopatsas','tarina','valopatsas',q>.01,.55*q*PIL.k,1,1.2);}

/* ================= PURKAUS JA PÖLYAALTO (Mega ja Giga) ================= */
const BLA={on:false,seen:false,t:0,m:null,L:[],N:0,fl:null,H:new Float32Array(97),snd:false,hit:false,lv:0},BLA_N=[0,190,260,380],BLA_T=26;
function blaMesh(){if(BLA.m)return BLA.m;const N=BLA_N[3],pl=new THREE.PlaneGeometry(1,1),g=new THREE.InstancedBufferGeometry(),at=n=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(N*n),n);a.setUsage(THREE.DynamicDrawUsage);return a;};
  g.index=pl.index;g.setAttribute('position',pl.attributes.position);g.setAttribute('uv',pl.attributes.uv);BLA.ip=at(4);BLA.ia=at(4);g.setAttribute('iP',BLA.ip);g.setAttribute('iA',BLA.ia);g.instanceCount=0;
  /* pehmeä pölypilvi: kohinasta muotoiltu, valo ylhäältä, lähellä kameraa häipyy */
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uG:{value:new THREE.Vector4(LOC.circle.x,LOC.circle.z,0,0)},uL:{value:new THREE.Color(1,1,1)},uFC:{value:new THREE.Color(1,1,1)},uFN:{value:new THREE.Vector2(20,200)}},transparent:true,depthWrite:false,
    vertexShader:`attribute vec4 iP,iA;uniform vec2 uFN;uniform vec4 uG;varying vec2 vU;varying vec4 vA;varying float vF,vG;varying vec3 vP;void main(){vec2 qv=iP.xz-uG.xy;float qd=length(qv);vP=vec3((viewMatrix*vec4(-qv.x/max(qd,.5),0.,-qv.y/max(qd,.5),0.)).xy,exp(-qd/(iA.y>1.5?15.:9.)));vU=uv*2.-1.;vA=iA;vec4 mv=viewMatrix*vec4(iP.xyz,1.);float c=cos(iA.z),s=sin(iA.z);mv.xy+=mat2(c,s,-s,c)*(position.xy*vec2(iA.y>1.5?1.75:1.,1.))*iP.w;vF=smoothstep(1.5,9.,-mv.z);vG=smoothstep(uFN.x,uFN.y,-mv.z);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform vec3 uL,uFC;uniform vec4 uG;varying vec3 vP;varying vec2 vU;varying vec4 vA;varying float vF,vG;float ph(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float pn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ph(i),ph(i+vec2(1.,0.)),f.x),mix(ph(i+vec2(0.,1.)),ph(i+vec2(1.,1.)),f.x),f.y);}
      void main(){float r=length(vU);if(r>1.)discard;float g=vA.y>1.5?vA.y-2.:vA.y;vec2 q=vU*vec2(vA.y>1.5?2.6:1.5,1.5)+vA.w*17.;float n=pn(q)*.5+pn(q*2.2+4.)*.3+pn(q*5.1+9.)*.2,d=smoothstep(.02,.62,(1.-r)*1.35-(1.-n)*.72);float c=cos(-vA.z),s=sin(-vA.z),up=(mat2(c,s,-s,c)*vU).y;
        vec3 col=mix(vec3(.60,.56,.49),vec3(.22,.74,.5),g)*(.5+.3*clamp(up+.35,0.,1.)+.42*n)*uL;
        float ls=clamp(dot(mat2(c,s,-s,c)*vU,vP.xy)*.75+.5,0.,1.);col+=(vec3(.10,.78,.44)*uG.z+vec3(.62,1.,.8)*uG.w)*vP.z*ls*(.35+.8*n);   /* v4.90 patsaan ja leimahduksen valo osuu pölyyn patsaan puolelta */
        gl_FragColor=vec4(mix(col,uFC,vG*.85),d*vA.x*vF*(1.-vG*.7));}`}));
  m.frustumCulled=false;m.renderOrder=5;m.raycast=()=>{};m.visible=false;m.userData.noMerge=true;m.userData.mg=1;BLA.m=m;scene.add(m);
  const fm=new THREE.ShaderMaterial({uniforms:{uK:{value:0}},transparent:true,depthWrite:false,depthTest:true,fog:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 vU;void main(){vU=position.xy*2.;vec4 mv=modelViewMatrix*vec4(0.,0.,0.,1.);mv.xy+=position.xy*length(modelMatrix[0].xyz);mv.z+=4.;gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform float uK;varying vec2 vU;void main(){float r=length(vU);if(r>1.)discard;float a=pow(1.-r,2.2);gl_FragColor=vec4(mix(vec3(.12,.8,.45),vec3(.85,1.,.92),pow(1.-r,5.))*a*uK,1.);}'});
  const f=BLA.fl=new THREE.Mesh(pl,fm);f.frustumCulled=false;f.renderOrder=8;f.raycast=()=>{};f.visible=false;f.userData.noMerge=true;f.userData.mg=1;scene.add(f);return m;}
function blaStart(){BLA.lv=Math.min(3,MEGA.lvl);BLA.on=true;BLA.t=CYC_W.t;BLA.snd=BLA.hit=false;blaMesh();const L=BLA.L=[],r=_gfR,N=BLA_N[BLA.lv],nc=N*.5|0;
  /* patsas (0): pöly syöksyy ylös ja leviää sieneksi; aalto (1): pilvet harmaan reunan mukana */
  for(let i=0;i<nc;i++){const a=r()*TAU,u=Math.pow(r(),1.35);L.push({k:0,a,h:2+u*44,r:1+r()*2.6+u*u*12,d:r()*.42,s:5+r()*4.5+u*6,o:.55+r()*.35,g:u<.5?.5*r():.1,z:r()*TAU,w:(r()-.5)*.5,q:r()});}
  for(let i=nc;i<N;i++){L.push({k:1,a:(i-nc+r()*.9)/(N-nc)*TAU,j:(r()-.62)*13,h:r()*r()*5.5,s:5+r()*6,o:.34+r()*.26,g:2+(r()<.25?.45:.05),z:(r()-.5)*.3,w:0,q:r()});}
  shake(clamp(1.5-PIL.d/140,.1,1.3));}
function blaTick(dt){const w=CYC_W.on&&started&&!P.inDun;
  if(w&&!BLA.seen){BLA.seen=true;if(typeof MEGA!=='undefined'&&MEGA.lvl>=1&&CYC_W.t<2.5&&PIL.d<420)blaStart();}else if(!CYC_W.on)BLA.seen=false;
  if(!BLA.on)return;if(P.inDun||!started||MEGA.lvl<1||BLA.t>BLA_T){BLA.on=false;BLA.L.length=0;BLA.m.visible=BLA.fl.visible=false;HEAL_U.uGlo.value=0;return;}
  BLA.t+=dt;const T=BLA.t,C=LOC.circle,m=blaMesh(),ip=BLA.ip.array,ia=BLA.ia.array;
  if(!BLA.snd&&T>PIL.d/340){BLA.snd=true;introSnd('rajahdys',{v:clamp(1.15-PIL.d/420,.15,1),big:1});}
  /* leimahdus */
  {const k=T<.09?T/.09:Math.exp(-(T-.09)*2.1),f=BLA.fl;f.visible=k>.01;if(f.visible){f.position.set(C.x,PIL_Y+4+T*7,C.z);f.scale.setScalar(46+T*44);f.material.uniforms.uK.value=k*1.35;}}
  const p=sstep(0,1,Math.min(1,(CYC_W.on?CYC_W.t:CYC_W.T)/CYC_W.T)),R=p*CYC_W.R,HN_=96;
  /* maan korkeus renkaalla: 96 suuntaa, joka ruudussa kolmasosa */
  for(let i=(BLA.hi=((BLA.hi||0)+1)%3);i<HN_;i+=3){const a=i/HN_*TAU;BLA.H[i]=Math.max(water.position.y,terrainH(C.x+Math.cos(a)*(R+3),C.z+Math.sin(a)*(R+3)));}
  const gh=a=>{const u=((a/TAU)%1+1)%1*HN_,i=u|0;return lerp(BLA.H[i],BLA.H[(i+1)%HN_],u-i);};
  {const l=clamp(.16+sun.intensity*.62+hemi.intensity*.34,.12,1.05);const u=m.material.uniforms;u.uL.value.setRGB(l,l,l*1.01);u.uFC.value.copy(scene.fog.color);u.uFN.value.set(scene.fog.near,scene.fog.far*1.25);
    const nt=1-.72*sstep(.3,.95,l);u.uG.value.z=PIL.k*PIL.up*1.25*nt;u.uG.value.w=(T<.09?T/.09:Math.exp(-(T-.09)*1.7))*1.5*nt;}   /* päivällä auringon valo peittää patsaan */
  HEAL_U.uGlo.value=CYC_W.on?(BLA.lv>=3?1.15:BLA.lv>1?.85:.6)*sstep(1,5,R)*(1-sstep(70,185,R)):0;   /* valorintama maassa aallon mukana (render.js gloW) */
  const wk=sstep(0,.03,p)*(1-sstep(.8,1,p));let n=0;const cx=camera.position.x,cz=camera.position.z;
  for(const o of BLA.L){let x,y,z,s,al;if(o.k===0){const t=T-o.d;if(t<=0)continue;const e=1-Math.exp(-t*1.15),life=1-sstep(6.5,13,t);if(life<=0)continue;const rr=o.r*(.35+.65*e)*(1+t*.05)+Math.max(0,o.h-26)*.32*e;x=C.x+Math.cos(o.a+t*.1)*rr+WIND.x*t*.25;z=C.z+Math.sin(o.a+t*.1)*rr+WIND.z*t*.25;y=PIL_Y+o.h*e-t*.25;s=o.s*(.45+.9*e+t*.07);al=o.o*life*sstep(0,.18,t);}
    else{if(wk<=0)continue;const rr=Math.max(3,R+o.j);x=C.x+Math.cos(o.a)*rr;z=C.z+Math.sin(o.a)*rr;const q=Math.min(1,.45+R/60);y=gh(o.a)+o.h*q+o.s*.2+Math.sin(T*1.4+o.q*20)*.4;s=o.s*q*(1+.007*R);al=o.o*wk*(1-.45*sstep(20,200,R));if((x-cx)**2+(z-cz)**2>240*240)continue;}
    ip[n*4]=x;ip[n*4+1]=y;ip[n*4+2]=z;ip[n*4+3]=s;ia[n*4]=al;ia[n*4+1]=o.g;ia[n*4+2]=o.z+o.w*T;ia[n*4+3]=o.q;n++;}
  m.geometry.instanceCount=n;m.visible=n>0;BLA.ip.needsUpdate=BLA.ia.needsUpdate=true;BLA.N=n;
  /* aalto pyyhkii yli: tärähdys ja Gigassa irtopölyä kameran ympärillä */
  const dc=Math.hypot(cx-C.x,cz-C.z);if(!BLA.hit&&R>dc-2&&R>6){BLA.hit=true;shake(.32);if(MEGA.lvl>=3){const ux=(cx-C.x)/Math.max(dc,1),uz=(cz-C.z)/Math.max(dc,1);for(let i=0;i<46;i++){const x=cx+gfN(-9,9)-ux*4,z=cz+gfN(-9,9)-uz*4;gp({x,y:terrainH(x,z)+gfN(.1,1.8),z,vx:ux*gfN(4,9),vy:gfN(.6,2.4),vz:uz*gfN(4,9),life:gfN(.8,1.7),s:gfN(.03,.08),c:[.5,.5,.46],a:.85,k:2,gr:3});}}}}
/* ending.js healTick: jokaisessa tilassa, sama kello kuin harmaalla aallolla */
function circTick(dt){pilTick(dt);blaTick(dt);}
