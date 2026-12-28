'use strict';
/* v4.72 MEGA-TEHOSTEET (käyttäjä: "realistisemmat … partikkelit ja kaikki elementit", "heijastumiset ja kaikki", "God rays"). Vain Mega-tekstuurit (taso 2) ja Giga (taso 3).
   Vain ulkonäkö: hiukkasten liike, määrä ja kesto tulevat pelin koodista; oma satunnaislähde _mfR, jotta pelin Math.random-jono ei muutu (tools/megatest.mjs). */
const _mfR=mulberry32(5151),mfxOnQ=()=>typeof megaLvl==='function'&&megaLvl()>=2;
/* ---- sirut (kivi, puu, multa) ja pisarat (vesi, veri) kuutioiden tilalle ---- */
let _mfSh=null,_mfDr=null;const _mfC=new THREE.Color();
function mfxShard(color){if(!mfxOnQ())return null;if(!_mfSh){_mfSh=[];for(let k=0;k<6;k++){const g=new THREE.TetrahedronGeometry(.1,k%2),p=g.attributes.position,s=[.6+_mfR()*.8,.35+_mfR()*.7,.6+_mfR()*.9];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+mgN3(x*31+k,y*31,z*31)*.9;p.setXYZ(i,x*s[0]*n,y*s[1]*n,z*s[2]*n);}g.computeVertexNormals();_mfSh.push(g);}_mfDr=new THREE.SphereGeometry(.05,8,6);_mfDr.scale(.8,1.35,.8);}
  _mfC.set(color);const M=Math.max(_mfC.r,_mfC.g,_mfC.b),wet=_mfC.b>=_mfC.r*1.02&&M>.6||_mfC.r>2.2*Math.max(_mfC.g,_mfC.b)&&_mfC.g<.25;return wet?_mfDr:_mfSh[_mfR()*6|0];}
function mfxTurn(m){if(m.geometry===_mfDr)return;m.rotation.set(_mfR()*6.3,_mfR()*6.3,_mfR()*6.3);m.userData.spin=(_mfR()-.5)*16;}
/* ---- savu, höyry ja kipinät: pallon reuna häipyy pehmeästi ja savu on epätasaista ---- */
function mfxSoft(m){m.userData.mg=1;m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSN,vSV,vSP;').replace('#include <project_vertex>','#include <project_vertex>\nvSP=position+modelMatrix[3].xyz*.7;vSN=normalMatrix*position;vSV=-mvPosition.xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSN,vSV,vSP;\n'+TILE_GLSL).replace('#include <alphamap_fragment>','{float sf=abs(dot(normalize(vSN),normalize(vSV)));diffuseColor.a*=sf*sf*(.7+1.1*tlN(vSP.xy*2.6+vSP.z*1.9));}\n#include <alphamap_fragment>');};m.customProgramCacheKey=()=>'mgSoft';return m;}
/* ---- liekit: juovat nousevat, kärki lepattaa ja repeytyy, tyvi vaalea ja kärki punainen ---- */
const mfxFlame=sh=>{sh.uniforms.uMgT=MGU.uMgT;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uMgT;varying vec3 vFW;varying vec2 vFk;varying float vFr;').replace('#include <begin_vertex>',`#include <begin_vertex>
   vFk=vec2(uv.y,max(max(abs(normal.x),abs(normal.y)),abs(normal.z))>.9995?0.:1.);vFW=(modelMatrix*vec4(position,1.)).xyz;transformed.xz+=vFk.y*vFk.x*vFk.x*vec2(sin(uMgT*7.3+vFW.y*9.+vFW.x),cos(uMgT*6.1+vFW.y*11.+vFW.z))*.045;{vec3 fm=(modelViewMatrix*vec4(position,1.)).xyz;vFr=abs(dot(normalize(normalMatrix*vec3(normal.x,0.,normal.z)+vec3(1e-4)),normalize(vec3(fm.x,0.,fm.z)+vec3(1e-4))));}`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uMgT;varying vec3 vFW;varying vec2 vFk;varying float vFr;\n'+TILE_GLSL).replace('#include <alphamap_fragment>',`if(vFk.y>.5){float n=tlN(vec2((vFW.x+vFW.z)*13.,vFW.y*8.-uMgT*5.))*.65+tlN(vec2((vFW.x-vFW.z)*29.,vFW.y*19.-uMgT*9.))*.35,h=vFk.x+(n-.5)*.6;if(h>.84||vFr*1.25+n*.75<.42+vFk.x*.5)discard;   /* reuna repeytyy kieliksi, ei kartion ääriviivaa */
     diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.1,1.12,1.15),diffuseColor.rgb*vec3(1.,.42,.14),smoothstep(.2,.8,h))*(.82+.36*n);}
   #include <alphamap_fragment>`);};
const mfxSnow=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <alphatest_fragment>','{float r=length(gl_PointCoord-.5);diffuseColor.a*=1.-smoothstep(.12,.5,r);}\n#include <alphatest_fragment>');};
/* ruoho samaan sävyyn kuin maa (mega.js MG_GRASS) */
const mfxGrassInj=sh=>{sh.uniforms.uSea=SEA_U;sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n#ifndef SEA_UN\n#define SEA_UN\nuniform vec4 uSea;\n#endif\n'+SEA_GLSL+TILE_GLSL+'\n'+MG_GRASS).replace('#include <alphamap_fragment>','diffuseColor.rgb=mgGrass(diffuseColor.rgb,vGP);'+SEA_BLADE('uSea')+'\n#include <alphamap_fragment>');};
const mfxMats=()=>[[MAT.flame,'mgF',mfxFlame],[MAT.flame2,'mgF',mfxFlame],[FLAME_CORE,'mgF',mfxFlame],[snow.material,'mgSn',mfxSnow],[GRASS_MAT,'mgGr',mfxGrassInj]];
function mfxOn(on){for(const [m,t,f] of mfxMats())if(on)matHook(m,t,f);else if(((MATH.get(m)||{}).tag||'')===t)matUnhook(m);if(typeof waterApply==='function')waterApply();}
function mfxTickM(){}

/* ---- valonsäteet (Giga): palauttaa voimakkuuden, 0 = aurinko ei näy eikä säteitä piirretä ---- */
const _mrG=new THREE.Vector3(),MG_RAY_K=.68;
function gigaRays(M,R,w,h,day){if(SET.shafts===false||P.inDun||!sunDisc.visible||day<=.02)return 0;_mrG.copy(sun.position).sub(sun.target.position).normalize().multiplyScalar(100).add(camera.position);const f=_mrG.clone().sub(camera.position).dot(camera.getWorldDirection(_gs.clone()));if(f<=8)return 0;_mrG.project(camera);
  const e=Math.max(Math.abs(_mrG.x),Math.abs(_mrG.y)),k=1-sstep(1,1.7,e);if(k<=0)return 0;const u=M.ray.uniforms;u.tC.value=R.s.texture;u.uSu.value.set(_mrG.x*.5+.5,_mrG.y*.5+.5);u.uAs.value=w/h;gigaPass(M.ray,R.r);
  const b=M.blur.uniforms;b.tC.value=R.r.texture;const q=.75*R.dv;b.uD.value.set(q/w,q/h);gigaPass(M.blur,R.r2);b.tC.value=R.r2.texture;b.uD.value.set(-q/w,q/h);gigaPass(M.blur,R.r);return MG_RAY_K*k*day*(typeof GSK!=='undefined'&&GSK.on?GSK.mood.ray:1);}

/* ---- peilikuva vedessä (Giga): maailma piirretään toisen kerran veden pinnan alta katsottuna ½-koossa. Kuva otetaan pääkuvan jälkeen → näkyy seuraavassa ruudussa oikeassa kohdassa (uRefM). ---- */
const MGR={sk:0,rt:null,cam:new THREE.PerspectiveCamera(),want:0,t:0,n:0},_mrP=new THREE.Plane(),_mrQ=new THREE.Vector4(),_mrV=new THREE.Vector3(),_mrT=new THREE.Vector3();
function mgReflFree(){if(MGR.rt){MGR.rt.dispose();MGR.rt=null;}WATER_U.uRef.value=null;WATER_U.uRefK.value=0;MGR.want=0;}
/* onko vettä näkyvissä: maa veden alla jossain katseen suunnassa */
function mgReflWant(){const c=camera.position;if(P.inDun||c.y<water.position.y+.15||typeof CAM_UW==='number'&&CAM_UW>0||!water.visible)return false;camera.getWorldDirection(_mrV);const a=Math.atan2(_mrV.x,_mrV.z);for(const r of [2,6,14,30,60,110,170])for(let i=-3;i<=3;i++){const b=a+i*.28;if(terrainH(c.x+Math.sin(b)*r,c.z+Math.cos(b)*r)<water.position.y-.05)return true;}return false;}
function mgReflRender(w,h){if(!SET.gigaRefl){if(MGR.rt||WATER_U.uRefK.value)mgReflFree();return;}   /* v4.73 oma asetus Giga-rivin alla */
  const now=performance.now();if(now-MGR.t>300){MGR.t=now;MGR.want=mgReflWant();}if(!MGR.want){WATER_U.uRefK.value=0;return;}
  if(MGR.rt&&WATER_U.uRefK.value&&++MGR.sk%mgV('N'))return;   /* lisäoptimointi: joka N. ruutu */
  const vd=mgV('V'),rw=Math.max(8,w/vd|0),rh=Math.max(8,h/vd|0);if(!MGR.rt||MGR.rt.width!==rw||MGR.rt.height!==rh){if(MGR.rt)MGR.rt.dispose();MGR.rt=new THREE.WebGLRenderTarget(rw,rh,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,stencilBuffer:true});}
  const y0=water.position.y,V=MGR.cam;V.near=camera.near;V.far=camera.far;V.fov=camera.fov;V.aspect=camera.aspect;V.position.set(camera.position.x,2*y0-camera.position.y,camera.position.z);camera.getWorldDirection(_mrV);_mrV.y*=-1;V.up.set(0,1,0).applyQuaternion(camera.quaternion);V.up.y*=-1;V.up.negate();V.lookAt(_mrT.copy(V.position).add(_mrV));V.updateMatrixWorld();V.projectionMatrix.copy(camera.projectionMatrix);
  WATER_U.uRefM.value.multiplyMatrices(V.projectionMatrix,V.matrixWorldInverse);
  /* vino lähitaso: veden alla olevaa ei piirretä */
  _mrP.setFromNormalAndCoplanarPoint(_mrV.set(0,1,0),_mrT.set(0,y0-.12,0)).applyMatrix4(V.matrixWorldInverse);const c=_mrQ.set(_mrP.normal.x,_mrP.normal.y,_mrP.normal.z,_mrP.constant),m=V.projectionMatrix.elements,qx=(Math.sign(c.x)+m[8])/m[0],qy=(Math.sign(c.y)+m[9])/m[5],qw=(1+m[10])/m[14];c.multiplyScalar(2/(c.x*qx+c.y*qy-c.z+c.w*qw));m[2]=c.x;m[6]=c.y;m[10]=c.z+1;m[14]=c.w;V.projectionMatrixInverse.copy(V.projectionMatrix).invert();
  const hid=[],off=o=>{if(o&&o.visible){hid.push(o);o.visible=false;}};off(water);off(sunDisc);off(seaFloor);if(typeof FR!=='undefined')off(FR.mesh);scene.traverse(o=>{if(o.material===GRASS_MAT)off(o);});
  const au=renderer.shadowMap.autoUpdate,rt=renderer.getRenderTarget();try{renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(MGR.rt);renderer.clear();renderer.render(scene,V);MGR.n++;WATER_U.uRef.value=MGR.rt.texture;WATER_U.uRefK.value=.92;}finally{for(const o of hid)o.visible=true;renderer.shadowMap.autoUpdate=au;renderer.setRenderTarget(rt);}}
