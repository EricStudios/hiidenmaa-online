/* Hiidenmaa – gigaflame.js (v4.76)
   GIGAN LIEKIT (käyttäjä: "liekistä hieno ja tosi optimoitu", "kaikissa palavassa, myös ruokapadassa"; SET.gigaObj): nuotio, grilli, keittopata, soihdut (kädessä, selässä, seinällä),
   tulimaljat, uunien suut, tulinuolet ja palavat. Pelin omat kartiot jäävät paikoilleen, mutta niitä ei piirretä (layers 0) – paikka, koko ja syttyminen luetaan niistä.
   YKSI PIIRTOKUTSU: kaikki liekit samassa instanssiverkossa (neljä pistettä per liekki), muoto varjostimessa kahdesta kohinanäytteestä. Prosessori laskee vain lähimmät (GFL.N).
   Jokaisella oma tahti (seed), kielet irtoavat kärjestä, tuuli ja liike taivuttavat. Hiillos ja tuhka toisella kutsulla. Pois kytkettynä kartiot palaavat (gflOff).
   VAIN ULKONÄKÖ: valo, lämpö, osumat ja sammuminen kuten ennen; ei verkkoviestejä; oma satunnaislähde (paikasta). */
'use strict';
const GFL={N:96,R2:120*120,S:new Map(),m:null,cm:null,on:false,n:0,fr:0,pc:[],pt:0,bn:[]},_gflV=new THREE.Vector3(),_gflL=[];
const gflMat=m=>m===MAT.flame||m===MAT.flame2||m===FLAME_CORE,gflCone=o=>{const g=mgBase(o.geometry);return g.type==='ConeGeometry'?g.parameters:null;};
const GFL_U={tN:{value:null},uT:{value:0},uFog:GP.U.uFog,uG:{value:1}},GFC_U={uT:GFL_U.uT,uFog:GP.U.uFog,uL:{value:1}};

function gflMesh(){if(GFL.m)return GFL.m;GFL_U.tN.value=gsTex();const g=new THREE.InstancedBufferGeometry(),at=(k,s)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(GFL.N*s),s);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);};
  g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,2,1,3]);at('iP',4);at('iS',4);at('iK',2);g.instanceCount=0;
  const m=new THREE.ShaderMaterial({uniforms:GFL_U,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,
    vertexShader:`attribute vec4 iP,iS;attribute vec2 iK;uniform vec2 uFog;varying vec2 v;varying vec3 vK;void main(){vec4 c=viewMatrix*vec4(iP.xyz+vec3(0.,iS.y*.4,0.),1.);vec3 d=normalize(c.xyz),up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;
     up=normalize(mix(up,vec3(0.,1.,0.),smoothstep(.55,.95,abs(dot(up,d)))));   /* suoraan ylhäältä katsottuna liekki ei litisty viivaksi */vec3 rt=normalize(cross(d,up));
     v=vec2(position.x,position.y);vec4 b=viewMatrix*vec4(iP.xyz,1.);b.xyz+=rt*position.x*iS.x+up*position.y*iS.y+(viewMatrix*vec4(iS.z,0.,iS.w,0.)).xyz*position.y*position.y-d*iS.x*.35;
     float z=-c.z;vK=vec3(iP.w,iK.x*(1.-smoothstep(uFog.x,uFog.y,z))*smoothstep(.12,.5,z),iK.y);gl_Position=projectionMatrix*b;}`,
    fragmentShader:`uniform sampler2D tN;uniform float uT,uG;varying vec2 v;varying vec3 vK;void main(){float s=vK.x,y=v.y,t=uT*(.85+.3*fract(s*7.3))+s*41.;
     vec4 a=texture2D(tN,vec2(v.x*.10+s*.73,y*.17*vK.z-t*.30));                       /* iso, hidas aalto taivuttaa koko liekin */
     float x=v.x+(a.r-.5)*2.1*y*(.35+y)+sin(t*4.1+y*3.2)*.10*y;
     vec4 b=texture2D(tN,vec2(x*.15+s*.31,y*.24*vK.z-t*.62)+a.rg*.05);                 /* nopeat kielet */
     float w=.80*smoothstep(-.10,.20,y)*pow(max(0.,1.-y),.62)+.02,f=1.-abs(x)/w;
     f+=(b.g-.52)*(.9+3.4*y)+(b.r-.5)*1.1*y-y*.46;
     float al=smoothstep(.0,.30,f)*smoothstep(0.,.07,y)*(1.-smoothstep(.86,1.,y))*(1.-smoothstep(.88,1.,abs(v.x)));if(al<.004)discard;
     float h=clamp(f*(1.12-y*.62),0.,1.25);vec3 c=mix(vec3(.50,.045,.004),vec3(1.,.27,.03),smoothstep(.02,.34,h));c=mix(c,vec3(1.,.62,.14),smoothstep(.28,.66,h));c=mix(c,vec3(1.,.88,.55),smoothstep(.66,1.15,h));
     al*=vK.y*mix(.55,1.,smoothstep(.0,.16,y));gl_FragColor=vec4(c*al*uG,al*mix(.42,.82,h));}`});
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=3;o.raycast=()=>{};o.visible=false;o.userData.fl=1;scene.add(o);return GFL.m=o;}

/* hiillos: rosoisia hiiliä tuhkakeon päällä; hehku elää raoissa. Sama verkko kaikille nuotioille */
function gflCoalGeo(){const r=mulberry32(77),P_=[],N_=[],A=[],v=new THREE.Vector3(),n=new THREE.Vector3(),put=(g,x,y,z,s,sy,k)=>{const h=g.index?g.toNonIndexed():g,p=h.attributes.position,q=[];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const w=k?1+.45*mgN3(v.x*3+x*40,v.y*3,v.z*3+z*40):1;q.push(new THREE.Vector3(x+v.x*s*w,y+v.y*s*sy*w,z+v.z*s*w));}
    for(let i=0;i<q.length;i+=3){n.copy(q[i+1]).sub(q[i]).cross(v.copy(q[i+2]).sub(q[i])).normalize();for(let j=0;j<3;j++){const c=q[i+j];P_.push(c.x,c.y,c.z);N_.push(n.x,n.y,n.z);A.push(k);}}};
  put(new THREE.ConeGeometry(.47,.07,18,1,true),0,.035,0,1,1,0);for(let i=0;i<30;i++){const a=i*2.4,d=.36*Math.sqrt((i+.5)/30),s=.034+r()*.03;put(new THREE.IcosahedronGeometry(1,0),Math.cos(a)*d,.075-d*.12+r()*.02,Math.sin(a)*d,s,.7,.5+r()*.5);}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N_,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(A,1));return g;}
function gflCoal(){if(GFL.cm)return GFL.cm;const g=gflCoalGeo(),a=new THREE.InstancedBufferAttribute(new Float32Array(16*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iC',a);g.instanceCount=0;
  const m=new THREE.ShaderMaterial({uniforms:GFC_U,vertexShader:`attribute vec4 iC;attribute float aK;varying vec3 vP,vN;varying vec2 vK;void main(){vP=position;vN=normal;vK=vec2(aK,iC.w);gl_Position=projectionMatrix*viewMatrix*vec4(position+iC.xyz,1.);}`,
    fragmentShader:`uniform float uT,uL;varying vec3 vP,vN;varying vec2 vK;float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1)),f.x),f.y),f.z);}
     void main(){float n=n3(vP*46.),b=n3(vP*7.+vec3(0.,uT*.22,uT*.13)),l=.35+.65*max(0.,vN.y),e=vK.y;vec3 c;if(vK.x<.01){c=mix(vec3(.30,.28,.26),vec3(.11,.10,.09),smoothstep(.12,.42,length(vP.xz))*.7+n*.3)*l*uL+vec3(.9,.20,.03)*e*.35*smoothstep(.34,.0,length(vP.xz));}
      else{float g=smoothstep(.30,.72,b*.75+n*.45-(vK.x-.75)*.6)*e;c=mix(vec3(.035,.031,.03),vec3(.34,.32,.30),smoothstep(.55,.9,n)*.55*max(0.,vN.y))*l*uL;c=mix(c,mix(vec3(.75,.07,.01),vec3(1.,.50,.12),g),g*(.55+.45*n))+vec3(.55,.09,.01)*e*(1.-max(0.,vN.y))*.7;}gl_FragColor=vec4(c,1.);}`});
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.raycast=()=>{};o.visible=false;scene.add(o);return GFL.cm=o;}

/* tulen valo ei polta kuvaa puhki keskipäivällä (ulkona Gigassa); yöllä, hämärässä ja luolissa täysin ennallaan */
const gflDay=()=>GFL.on&&!P.inDun?1-.62*sstep(.45,1,lightK):1;
/* mgScan (mega.js) näyttää jokaisen kappaleen kahdesti sekunnissa → uudet liekit löytyvät itsestään, myös myöhemmin lisätyt lajit */
function gflSee(o){if(!gflMat(o.material)||GFL.S.has(o)||!o.parent||!gflCone(o))return;const L=[];for(const c of o.parent.children)if(c.isMesh&&gflMat(c.material)&&!GFL.S.has(c)){const p=gflCone(c);if(p)L.push([c,p.radius*c.scale.x,p.height]);}
  L.sort((a,b)=>b[1]-a[1]);const G=[];for(const [c,r,h] of L){const q=G.find(q=>Math.hypot(q.o.position.x-c.position.x,q.o.position.z-c.position.z)<q.r*.75&&Math.abs(q.o.position.y-c.position.y)<q.h);if(q){q.hid.push(c);GFL.S.set(c,q);}else{const e={o:c,r,h,hid:[c],sd:((c.id*.6180339)%1),px:null,vx:0,vz:0};G.push(e);GFL.S.set(c,e);}}
  const F=o.parent.userData.flame;if(F&&G.length)for(const c of F)if(!GFL.S.has(c)){G[0].hid.push(c);GFL.S.set(c,G[0]);}for(const e of G)for(const c of e.hid)c.layers.mask=0;}
function gflFree(e){for(const c of e.hid){c.layers.mask=1;GFL.S.delete(c);}}
function gflOff(){if(!GFL.on)return;GFL.on=false;for(const e of new Set(GFL.S.values()))gflFree(e);GFL.S.clear();GFL.pc.length=GFL.bn.length=0;GFL.pt=0;GFL.n=0;for(const m of [GFL.m,GFL.cm])if(m)m.visible=false;for(const p of pieces){const c=p.mesh&&p.mesh.userData.coal;if(c)c.traverse(q=>{q.layers.mask=1;});}}

/* main.js: heti flameUpTickin jälkeen (liikkuvan soihdun kärki on jo oikeassa paikassa) */
function gflTick(dt){if(!gigaOn('gigaObj')||state==='menu'){gflOff();return;}GFL.on=true;const M=gflMesh(),C=camera.position,E=camera.matrixWorld.elements,fx=-E[8],fy=-E[9],fz=-E[10],L=_gflL;L.length=0;GFL_U.uT.value=(GFL_U.uT.value+Math.min(.1,dt))%4096;GFL_U.uG.value=1.05+.18*lightK*(P.inDun?0:1);   /* päivällä kirkkaampi, muuten liekki haalistuu */
  const out=!P.inDun,wx=out?WIND.x*Math.min(1,WIND.spd*.08):0,wz=out?WIND.z*Math.min(1,WIND.spd*.08):0,cap=mgPh()?Math.round(40*MGO.P[mgOp()]):GFL.N;
  const add=(x,y,z,w,h,k,sd,lx,lz)=>{const dx=x-C.x,dy=y-C.y,dz=z-C.z,d=dx*dx+dy*dy+dz*dz;if(d>GFL.R2||d>9&&dx*fx+dy*fy+dz*fz<-h)return;L.push([d,x,y,z,sd,w,h,lx,lz,k,h/(w*2)]);};
  for(const [c,e] of GFL.S){if(e.o!==c)continue;let r=c,v=c.visible;while(r.parent){r=r.parent;if(!r.visible)v=false;}if(r!==scene){gflFree(e);continue;}if(!v){e.px=null;continue;}
    const m=c.matrixWorld.elements;if(FLAME_UP.has(c.parent))c.updateWorldMatrix(true,false);const x=m[12],z=m[14];if((x-C.x)**2+(z-C.z)**2>GFL.R2)continue;
    const sy=Math.hypot(m[4],m[5],m[6]),sx=Math.hypot(m[0],m[1],m[2]),h=e.h*sy,w=e.r*sx/(c.scale.x||1);if(e.px!==null&&dt>0){const k=kExp(9,dt),q=1/Math.max(dt,.004);e.vx=lerp(e.vx,clamp((x-e.px)*q,-9,9),k);e.vz=lerp(e.vz,clamp((z-e.pz)*q,-9,9),k);}e.px=x;e.pz=z;
    const y=m[13]-e.h*.5-(FLAME_UP.has(c.parent)?.07:0),H=e.h*(1.12+.42*sy/1.05),W=w*2.15,lx=(wx*.55-e.vx*.10)*H,lz=(wz*.55-e.vz*.10)*H;
    if(w>.2){const s=e.sd*6.28;for(let i=0;i<3;i++){const a=s+i*2.094,q=w*.42;add(x+Math.cos(a)*q,y-.02,z+Math.sin(a)*q,W*(i?.62:.74),H*[1.12,.80,.66][i],i?.8:1,(e.sd+i*.37)%1,lx,lz);}}else add(x,y,z,W,H,1,e.sd,lx,lz);}
  /* palavat (olento, oma hahmo, muut pelaajat): liekkiseppele ruumiin ympärillä alhaalta ylös, koko olennon mukaan (gigafight.js ftBurn) */
  const B=GFL.bn;for(let i=0;i<B.length;i+=6){const [x,y,z,H,r,k]=B.slice(i,i+6),n=Math.min(12,Math.round(6+r*5)),cd=Math.hypot(C.x-x,C.z-z)||1,cx=(C.x-x)/cd*r*.55,cz=(C.z-z)/cd*r*.55;   /* kameran puolelle: pitkän olennon kylki ei peitä liekkejä */for(let j=0;j<n;j++){const a=j*2.4+Math.sin(playTime*.9+j*1.7)*.25,u=(j+.5)/n,q=r*(1.02-.55*u*u);add(x+cx+Math.cos(a)*q*1.15,y+H*(.04+.74*u),z+cz+Math.sin(a)*q*1.15,(.20+.17*r)*(1.15-.35*u),H*(.34+.16*((j*.618)%1))*(.7+.3*k),.95,(j*.381)%1,wx*.4*H,wz*.4*H);}}B.length=0;
  /* tulisijat 2×/s: hiillos kaikille, uunien suuhun pienet lieskat */
  if((GFL.pt-=dt)<=0){GFL.pt=.5;GFL.pc=out?pieces.filter(p=>p.mesh&&(isFirePiece(p.t)||p.t==='sulatin'||p.t==='savustin')&&dist2(p.x,p.z,C.x,C.z)<3600):[];}
  let nc=0;const Q=gflCoal(),ca=Q.geometry.attributes.iC;for(const p of GFL.pc){const u=p.mesh.userData;if(isFirePiece(p.t)){const c=u.coal;if(!c)continue;if(c.layers.mask)c.traverse(q=>{q.layers.mask=0;});if(c.visible&&nc<16)ca.setXYZW(nc++,p.x,p.y,p.z,fireLit(p)?1:clamp(.3+.7*(p.data.ember||0)/EMBER_T,0,1));}
    else if(u.glow&&u.glow.visible&&u.glow.material===u.glow.userData.gm&&(p.data.heat||0)>.25){const k=clamp((p.data.heat-.25)*2,0,1),g=u.glow;g.updateWorldMatrix(true,false);const s=p.t==='sulatin'?1:.62;for(let i=0;i<3;i++){_gflV.set((i-1)*.15*s,-.21*s,.04);g.localToWorld(_gflV);add(_gflV.x,_gflV.y,_gflV.z,.15*s,(.36+.1*(i===1))*s*(.5+.5*k),k,(p.x*.37+i*.29+100)%1,0,0);}}}
  Q.geometry.instanceCount=nc;Q.visible=nc>0;if(nc){ca.updateRange.count=nc*4;ca.needsUpdate=true;GFC_U.uL.value=.08+.92*lightK;}
  L.sort((a,b)=>a[0]-b[0]);const n=Math.min(L.length,cap),A=M.geometry.attributes,p=A.iP.array,s=A.iS.array,k=A.iK.array;for(let i=0;i<n;i++){const q=L[n-1-i],j=i*4;p[j]=q[1];p[j+1]=q[2];p[j+2]=q[3];p[j+3]=q[4];s[j]=q[5];s[j+1]=q[6];s[j+2]=q[7];s[j+3]=q[8];k[i*2]=q[9];k[i*2+1]=q[10];}   /* kaukaisin ensin */
  M.geometry.instanceCount=n;M.visible=n>0;GFL.n=n;if(n)for(const [a,c] of [[A.iP,4],[A.iS,4],[A.iK,2]]){a.updateRange.count=n*c;a.needsUpdate=true;}}
