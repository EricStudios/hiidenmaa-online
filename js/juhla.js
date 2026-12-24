/* Hiidenmaa – juhla.js (v4.77)
   KESKITALVEN JUHLA 20.12.–6.1. (käyttäjä: "yllätä mut"): päävalikossa sataa hiljaa lunta kaikkien taustojen päällä, ja aloituspaikkaa lähin kuusi on
   koristeltu tuikkivilla lyhdyillä ja tähdellä. Näkyy kaikilla grafiikoilla. Päivä laitteen kellosta; kokeilu muulloin osoitteella ?juhla=1.
   VAIN ULKONÄKÖ: lyhdyt eivät valaise, eivät tallennu eivätkä kulje verkossa; kuusi on tavallinen puu (kaadettu puu vie koristeet mukanaan). Yksi piirtokutsu. */
'use strict';
const JUH={force:/[?&]juhla=1/.test(location.search),day:'',on:false,n:null,m:null,L:null,t:0,N:54};
function juhlaDay(d){const m=d.getMonth()+1,q=d.getDate();return m===12&&q>=20||m===1&&q<=6;}
function juhlaOn(){const d=new Date(),k=d.getMonth()+'.'+d.getDate();if(k!==JUH.day){JUH.day=k;JUH.on=juhlaDay(d);}return JUH.on||JUH.force;}
/* kuusen latvuksen säde korkeudella y (resources.js NGEO.kuusi: kolme kartiota) */
const juhR=y=>Math.max(...[[1.7,1.45,3.95],[1.3,2.85,4.95],[.85,4.15,5.85]].map(([r,a,b])=>y<a||y>b?0:r*(b-y)/(b-a)));
function juhMesh(){if(JUH.m)return JUH.m;const r=mulberry32(2412),L=[],C=[[1,.72,.3],[1,.72,.3],[1,.3,.2],[.45,.85,1],[.5,1,.45]];
  for(let i=0;i<JUH.N;i++){const u=i/(JUH.N-1),y=1.5+4.15*Math.pow(u,.9),a=i*2.39996,q=juhR(y)+.05;L.push([Math.cos(a)*q,y,Math.sin(a)*q,C[r()*C.length|0],.17+r()*.05,r()*6.28]);}
  L.push([0,6.02,0,[1,.86,.45],.62,0]);JUH.L=L;
  const g=new THREE.BufferGeometry(),n=L.length,P_=new Float32Array(n*3),c=new Float32Array(n*3),s=new Float32Array(n*2);L.forEach((l,i)=>{c.set(l[3],i*3);s[i*2]=l[4];s[i*2+1]=i===n-1?1:0;});
  const pa=new THREE.BufferAttribute(P_,3);pa.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',pa);g.setAttribute('aC',new THREE.BufferAttribute(c,3));g.setAttribute('aS',new THREE.BufferAttribute(s,2));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uPS:{value:400},uT:{value:0},uN:{value:0},uFog:{value:new THREE.Vector2(20,160)}},
    vertexShader:'attribute vec3 aC;attribute vec2 aS;uniform float uPS,uT,uN;uniform vec2 uFog;varying vec4 vC;varying float vS;void main(){vec4 p=modelViewMatrix*vec4(position,1.);float d=max(-p.z,.1),tw=.78+.22*sin(uT*1.7+position.y*9.+position.x*13.);vC=vec4(aC*tw,1.-smoothstep(uFog.x+(uFog.y-uFog.x)*.35,uFog.y,d));vS=aS.y;gl_PointSize=clamp(aS.x*(1.+uN*1.1)*uPS/d,1.5,120.);gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform float uN;varying vec4 vC;varying float vS;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),k=1.+uN*1.1,q=r*k;float a=vS>.5?max(1.-smoothstep(.0,.16,abs(p.x)*k*(.35+q)),1.-smoothstep(0.,.16,abs(p.y)*k*(.35+q)))*(1.-smoothstep(.5,1.,r)):1.-smoothstep(.42,.6,q);float h=uN*.42*pow(max(0.,1.-r),2.);vec3 c=mix(vC.rgb,vec3(1.,.97,.88),(1.-smoothstep(0.,.45,q))*.75);a=max(a,h);if(a*vC.a<.01)discard;gl_FragColor=vec4(c,a*vC.a);}'});
  const o=new THREE.Points(g,m);o.frustumCulled=false;o.raycast=()=>{};o.renderOrder=3;o.visible=false;o.userData.go=1;scene.add(o);return JUH.m=o;}
/* lähin elävä kuusi aloituspaikasta (sama kaikilla pelaajilla, koska puut ovat samat) */
function juhTree(){const S=LOC.spawn;let b=null,bd=70*70;for(const n of nodes)if(n.type==='kuusi'&&!n.gst){const d=dist2(n.x,n.z,S.x,S.z);if(d<bd){bd=d;b=n;}}return b;}
function juhlaTick(dt){const vis=()=>{if(JUH.m)JUH.m.visible=false;};if(!juhlaOn()||typeof started==='undefined'||!started||P.inDun||typeof CAM_UW==='number'&&CAM_UW>0)return vis();
  if((JUH.t-=dt)<=0){JUH.t=2;if(JUH.w!==flags){JUH.w=flags;JUH.n=null;}if(!JUH.n||!nodes.includes(JUH.n))JUH.n=juhTree();
    /* kerran vuodessa ja vasta, kun kuusi on lähellä */
    if(JUH.n&&JUH.n.alive&&state==='play'&&dist2(P.pos.x,P.pos.z,JUH.n.x,JUH.n.z)<625){let y='';const Y=String(new Date().getFullYear()+(new Date().getMonth()<6?-1:0));try{y=localStorage.getItem('hmo_juhla')||'';if(y!==Y)localStorage.setItem('hmo_juhla',Y);}catch(e){y=Y;}if(y!==Y)msg('Keskitalven juhla: joku on koristellut kuusen. Hyvää juhlaa, kulkija!');}}
  const n=JUH.n;if(!n||!n.alive||dist2(camera.position.x,camera.position.z,n.x,n.z)>Math.pow(Math.min(170,scene.fog.far),2))return vis();
  const o=juhMesh(),p=o.geometry.attributes.position.array,U=o.material.uniforms,by=resinBase(n),r=n.rot||0,c=Math.cos(r),s=Math.sin(r),t=SWAY.uTime.value,uw=SWAY.uWind.value,ul=SWAY.uLean.value,W=SWAY.uWDir.value,ph=n.x*.13+n.z*.11,lx=W.x*c-W.z*s,lz=W.x*s+W.z*c,ll=Math.hypot(lx,lz)||1;
  /* sama huojunta kuin puun varjostimessa (resin.js resinSwayTick) → koristeet pysyvät oksilla */
  JUH.L.forEach((l,i)=>{const h=Math.max(0,l[1]-1.5),lean=ul*h*Math.min(h,5)*.016*(1+.35*Math.sin(t*1.9+ph)),x=l[0]+Math.sin(t*1.7+ph)*uw*h*.05+lx/ll*lean,z=l[2]+Math.cos(t*1.3+ph)*uw*h*.035+lz/ll*lean;p[i*3]=n.x+(x*c+z*s)*n.s;p[i*3+1]=by+l[1]*n.s;p[i*3+2]=n.z+(-x*s+z*c)*n.s;});
  o.geometry.attributes.position.needsUpdate=true;U.uT.value=playTime%1000;U.uN.value=1-clamp(lightK,0,1);U.uPS.value=(typeof GIGA!=='undefined'&&GIGA.on&&GIGA.h?GIGA.h:renderer.domElement.height)*.5*camera.projectionMatrix.elements[5];U.uFog.value.set(scene.fog.near,scene.fog.far);o.visible=true;}
