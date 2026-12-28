'use strict';
/* Hiidenmaa Online – runestone.js (v4.85) RIIMUKIVIEN RIIMUT (käyttäjä, introvideosta): kivessä on oikeat riimut (ennen tasainen hohtava levy). Kun pelaaja lukee kiven,
   hän nostaa käden kiveä vasten (gestures.js), riimut himmenevät hetkeksi ja syttyvät alhaalta ylös, ja teksti aukeaa vasta sitten (RST_TXT s).
   Luettu kivi hehkuu hieman kirkkaammin. Kevyt: sama laatikko kuin ennen, riimut piirtää materiaalin varjostin (yksi pieni kuvio) + yksi hehkulevy kiveä kohti.
   Uusi riimukivi: runeStone(avain, kivi, [riimulaatikot], etupuoli) + use → runeUse(avain, teksti). Riimut ovat oma merkistö, eivät oikea teksti. */
const RST=[],RST_TXT=1.05,RST_IGN=.5,RST_UP=.75,RST_VIS=90;
const RST_RU=[[.25,0,.25,1,.25,1,.8,.72,.25,.62,.8,.34],[.3,0,.3,1,.3,.78,.78,.5,.78,.5,.3,.22],[.5,0,.5,1,.5,1,.15,.68,.5,1,.85,.68],[.2,0,.2,1,.2,1,.75,.74,.75,.74,.2,.5,.2,.5,.8,0],[.5,0,.5,1,.2,.66,.8,.36],[.2,0,.2,1,.8,0,.8,1,.2,.62,.8,.38],[.8,1,.25,.5,.25,.5,.8,0],[.5,0,.5,1,.5,.5,.15,.86,.5,.5,.85,.86]];
/* kahdeksan riimua allekkain */
const RST_TEX=(()=>{const c=document.createElement('canvas');c.width=64;c.height=512;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,64,512);g.lineCap='round';
  RST_RU.forEach((R,k)=>{for(const [w,s] of [[9,'#555'],[5,'#fff']]){g.lineWidth=w;g.strokeStyle=s;g.beginPath();for(let j=0;j<R.length;j+=4){g.moveTo(10+R[j]*44,k*64+58-R[j+1]*52);g.lineTo(10+R[j+2]*44,k*64+58-R[j+3]*52);}g.stroke();}});
  const t=new THREE.CanvasTexture(c);t.anisotropy=2;return t;})();
const RST_HALO=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.42)');r.addColorStop(.7,'rgba(255,255,255,.1)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
/* v = (syttymisraja kiven y:ssä, sytytettyjen kirkkaus, sammuneiden kirkkaus, aika); y = riimulaatikon keskikohta kivessä; c = (ensimmäinen riimu, riimujen määrä) */
function rstMat(col,U,y,c){const m=new THREE.MeshBasicMaterial({color:col});m.userData.rst=1;m.onBeforeCompile=sh=>{sh.uniforms.uRs=U;sh.uniforms.uRy={value:y};sh.uniforms.uRc={value:new THREE.Vector2(c[0],c[1])};sh.uniforms.tRs={value:RST_TEX};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRp;varying vec3 vRn;varying vec2 vRu;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRp=position;vRn=normal;vRu=uv;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 uRs;uniform float uRy;uniform vec2 uRc;uniform sampler2D tRs;varying vec3 vRp;varying vec3 vRn;varying vec2 vRu;').replace('#include <color_fragment>',`#include <color_fragment>
{if(abs(vRn.z)<.5)discard;float rk=texture2D(tRs,vec2(clamp(vRu.x,.03,.97),fract((uRc.x+vRu.y*uRc.y)*.125))).r;if(rk<.3)discard;
float ry=vRp.y+uRy,li=1.-smoothstep(uRs.x-.08,uRs.x+.02,ry),fr=smoothstep(.2,.0,abs(ry-uRs.x))*step(ry,uRs.x+.05);
float br=mix(uRs.z,uRs.y+.07*sin(uRs.w*1.6+ry*5.),li)*(.72+.28*smoothstep(.45,.8,rk));diffuseColor.rgb=mix(diffuseColor.rgb*br,vec3(1.),clamp(fr*.85*step(.001,uRs.x+90.)+max(0.,br-1.)*.5,0.,.9));}`);};
  m.customProgramCacheKey=()=>'rst1';return m;}
/* key = flags.runes-avain; me = kivi, gl = riimulaatikot (kiven lapsia), o = {c väri, r tarttumismatka} */
function runeStone(key,me,gl,o={}){const c=o.c||0x8fffee,U={value:new THREE.Vector4(99,.82,.2,0)};let y0=1e9,y1=-1e9,w=0,n=0;
  gl.forEach((g,i)=>{const q=g.geometry.parameters,k=Math.max(1,Math.round(q.height/(q.width*(q.width>.35?.72:1.1))));g.material=rstMat(c,U,g.position.y,[(key.charCodeAt(4)*3+i*3)%8,Math.min(8,k)]);g.castShadow=false;y0=Math.min(y0,g.position.y-q.height/2);y1=Math.max(y1,g.position.y+q.height/2);w=Math.max(w,Math.abs(g.position.x)+q.width/2);n=Math.max(n,g.position.z);});
  const hm=new THREE.MeshBasicMaterial({color:c,map:RST_HALO,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),halo=new THREE.Mesh(new THREE.PlaneGeometry(w*2+1.1,(y1-y0)+1.1),hm);
  halo.position.set(0,(y0+y1)/2,n+.05);halo.renderOrder=3;me.add(halo);me.userData.noMerge=true;   /* oma materiaali ja lapset: ei yhdistämistä (resources.js mergeStatics) */
  const b=me.geometry.parameters,S={key,me,U,halo,y0,y1,w:b.width,h:b.height,d:b.depth,x:me.position.x,y:me.position.y,z:me.position.z,t:-1,lv:.82,k:0,c:new THREE.Color(c),L:null};
  S.L={x:S.x+Math.sin(me.rotation.y)*.8,y:S.y+.2,z:S.z+Math.cos(me.rotation.y)*.8,c,i:.9,on:()=>S.t>=0&&S.t<4};lightSources.push(S.L);RST.push(S);return S;}
const runeOf=k=>RST.find(s=>s.key===k)||null;
function runeNear(x,z,r=3.6){let b=null,bd=r*r;for(const S of RST){const d=dist2(S.x,S.z,x,z);if(d<bd){bd=d;b=S;}}return b;}
/* syttyminen alkaa: oma luku tai toinen pelaaja (vain näkymä) */
function runeIgnite(S){if(S.t>=0&&S.t<2)return;S.t=0;const q={x:S.x,y:S.y,z:S.z};if(typeof introSnd==='function')introSnd('riimut',{pos:q,v:.85});updateLights();}
/* E: käsi kiveen, riimut syttyvät ja teksti aukeaa RST_TXT s kuluttua. Luku ei jää kesken, vaikka pelaaja lähtisi: vain kuolema tai ulottuvuuteen siirto peruu sen. */
const RUT={on:null,t:0,cb:null};
function runeUse(key,cb){const S=runeOf(key);if(!S){cb();return;}if(RUT.on)return;RUT.on=S;RUT.t=0;RUT.cb=cb;RUT.n=(RUT.n|0)+1;runeIgnite(S);}
function rstTick(dt){
  if(RUT.on){RUT.t+=dt;if(P.dead||P.inDun){RUT.on=null;RUT.cb=null;}else{if(RUT.cb&&RUT.t>=RST_TXT){const f=RUT.cb;RUT.cb=null;f();}if(RUT.t>=2.1)RUT.on=null;}}
  if(P.inDun)return;const cx=camera.position.x,cz=camera.position.z,rd=flags.runes||{};
  for(const S of RST){const d2=dist2(S.x,S.z,cx,cz);if(d2>RST_VIS*RST_VIS){S.halo.visible=false;if(S.t>=0)S.t=-1;continue;}S.halo.visible=true;const read=!!rd[S.key],V=S.U.value;let front=99,lv=read?1.12:.82,hk=read?.34:.13;
    if(S.t>=0){S.t+=dt;const t=S.t,a=sstep(0,.4,t),u=clamp((t-RST_IGN)/RST_UP,0,1),e=1-sstep(1.6,3.6,t);
      if(t<RST_IGN){front=99;lv=lerp(S.lv,.16,a);hk=lerp(S.k,.03,a);}else{front=lerp(S.y0-.1,S.y1+.3,sstep(0,1,u));lv=lerp(lv,1.6,e);hk=lerp(hk,.85,e*sstep(0,.9,u));if(u<1)runeSparks(S,front,dt);else if(e>0&&Math.random()<dt*5*e)runeSparks(S,lerp(S.y0,S.y1,Math.random()),dt,1);}
      V.z=.16;if(t>4)S.t=-1;}
    else{S.lv=lerp(S.lv,lv,kExp(2,dt));S.k=lerp(S.k,hk,kExp(2,dt));lv=S.lv;hk=S.k;}
    if(S.t>=RST_IGN){S.lv=lv;S.k=hk;}V.x=front;V.y=lv;V.w=(playTime+S.x)%600;S.halo.material.opacity=hk*(.9+.1*Math.sin(playTime*1.7+S.x))*(1-sstep(RST_VIS*.6,RST_VIS,Math.sqrt(d2)));}}
/* valohiukkaset nousevat syttymisrajan kohdalta: tavallisessa muutama siru, Megassa sirut ja Gigassa hehkuvat hiukkaset */
const _rsV=new V3();
function runeSparks(S,y,dt,slow){const gg=typeof MEGA!=='undefined'&&MEGA.lvl>=3&&typeof gp==='function',n=slow?1:gg?dt*70:dt*(typeof MEGA!=='undefined'&&MEGA.lvl?22:9);let k=Math.floor(n)+(_gfR()<n%1?1:0);
  while(k-->0){_rsV.set((_gfR()-.5)*S.w*.7,y+(_gfR()-.5)*.12,S.d/2+.06);S.me.localToWorld(_rsV);const c=S.c,ry=S.me.rotation.y;
    if(gg)gp({x:_rsV.x,y:_rsV.y,z:_rsV.z,vx:Math.sin(ry)*gfN(.05,.4)+gfN(-.15,.15),vy:gfN(.15,.7),vz:Math.cos(ry)*gfN(.05,.4)+gfN(-.15,.15),life:gfN(.9,2.2),s:gfN(.03,.075),s1:.01,c:[c.r,c.g,c.b],a:.95,k:1,add:1,sw:.12,dr:.6,tw:7});
    else burst(_rsV.x,_rsV.y,_rsV.z,S.c.getHex(),1,.8);}}
