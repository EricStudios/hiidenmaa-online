/* Hiidenmaa – gigabub.js (v4.76)
   GIGAN KUPLAT (SET.gigaWater): pienet ilmakuplat veden alla. Isompi nousee nopeammin, kiertää ja heiluu, hajoaa välillä pienemmiksi; pinnalla kupla
   jää hetkeksi vaahdoksi ja poksahtaa. Lähteet: pohjan rakoset (samat paikat aina), pelaajien ja olentojen hengitys ja liike, veteen putoava.
   VAIN ULKONÄKÖ: oma satunnaislähde (_gfR), ei verkkoviestejä, yksi piirtokutsu. Pelin omat isot kuplat (effects.js UWF.bub/mouth) piiloon sen ajaksi. */
'use strict';
const GBU={N:460,L:[],m:null,on:false,U:{uPS:GP.U.uPS,uFog:GP.U.uFog,uC:{value:new THREE.Color(1,1,1)},uSf:{value:0}},CELL:6,RMAX:.021};
function gbMesh(){if(GBU.m)return GBU.m;const g=new THREE.BufferGeometry(),n=GBU.N;for(const [k,s] of [['position',3],['aB',4]]){const a=new THREE.BufferAttribute(new Float32Array(n*s),s);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);}
  /* aB: säde (m), peitto, vaahto (0 = vapaa, 1 = pinnalla), litistys. Alle 1,6 pikselin kupla piirtyy himmeämpänä eikä isompana → ei välkettä kaukana. */
  const m=new THREE.ShaderMaterial({uniforms:GBU.U,transparent:true,depthWrite:false,vertexShader:`attribute vec4 aB;uniform float uPS;uniform vec2 uFog;varying vec3 vB;void main(){vec4 p=modelViewMatrix*vec4(position,1.);float d=max(-p.z,.05),s=aB.x*2.*uPS/d;vB=vec3(aB.y*(1.-smoothstep(uFog.x*.5,uFog.y*.8,d))*smoothstep(.12,.4,d)*min(1.,s*s/2.56),aB.z,aB.w);gl_PointSize=clamp(s,1.6,90.);gl_Position=projectionMatrix*p;}`,
    fragmentShader:`uniform vec3 uC;varying vec3 vB;void main(){if(vB.x<.004)discard;vec2 p=gl_PointCoord*2.-1.;p.y=-p.y;p.y/=1.-vB.z;float r=length(p);if(r>1.)discard;float rim=smoothstep(.55,.93,r)*(1.-smoothstep(.93,1.,r)),up=.5+.5*p.y;
      float hi=1.-smoothstep(.05,.3,length(p-vec2(-.34,.42))),lo=(1.-smoothstep(.0,.35,abs(r-.7)))*smoothstep(-.2,-.9,p.y)*.35;   /* kirkas piste ja pohjan heijastus */
      float a=rim*(.35+.65*up)+hi*.95+lo+.05+vB.y*(.16+.3*rim);vec3 c=uC*(.62+.38*up+hi*.7+vB.y*.15);gl_FragColor=vec4(c,clamp(a,0.,1.)*vB.x);}`});
  const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=4;o.raycast=()=>{};o.visible=false;scene.add(o);return GBU.m=o;}
const gbRad=k=>.0022+Math.pow(_gfR(),2.2)*GBU.RMAX*k;   /* enimmäkseen hyvin pieniä, harvoin iso */
function gbAdd(x,y,z,r,o){if(PF<1&&(PF<=0||_gfR()>PF))return null;   /* v4.77 Grafiikka › Hiukkaset */
  if(GBU.L.length>=(mgPh()?GBU.N*.45*MGO.P[mgOp()]:GBU.N))return null;const b={x,y,z,r,t:0,s:0,vx:0,vy:.05,vz:0,ph:_gfR()*6.28,w:gfN(5,10)*(_gfR()<.5?-1:1),am:gfN(.12,.4),nx:0,nz:0,a:gfN(.65,1)};if(o)Object.assign(b,o);GBU.L.push(b);return b;}
/* ryöppy: n kuplaa pisteestä, q = leveys, k = koko, v = alkunopeus [x,y,z] */
function gbPuff(x,y,z,n,q,k,v){if(!GBU.on)return;n=Math.round(n*gaK());for(let i=0;i<n;i++)gbAdd(x+gfN(-q,q),y+gfN(-q,q),z+gfN(-q,q),gbRad(k),v?{vx:v[0]*gfN(.4,1.1)+gfN(-.15,.15),vy:v[1]*gfN(.4,1.1),vz:v[2]*gfN(.4,1.1)+gfN(-.15,.15)}:null);}
/* vedessä oleva hahmo tai olento (gigaact.js gaTrack): uloshengitys rytmissä, uidessa pieniä kuplia raajoista. e = sen oma tila */
function gbBody(dt,o,e,x,y,z,h,r,kind){if(!GBU.on||kind>1||dist2(x,z,camera.position.x,camera.position.z)>400)return;const wy=water.position.y,me=o===P;if(y>wy-.25)return;
  const hd=y+h*(kind?.75:.88),yaw=me?P.yaw:kind?o.yaw||0:o.f.g.rotation.y,fx=Math.sin(yaw)*r*.75,fz=Math.cos(yaw)*r*.75;
  if(hd<wy-.05){const dr=me&&(P.drownT||0)>0;e.bb=(e.bb??gfN(.4,2))-dt;if(e.bb<0){e.bb=dr?gfN(.15,.35):gfN(2.4,4.2);e.bq=dr?.12:gfN(.3,.7);}
    if(e.bq>0){e.bq-=dt;const n=dt*(dr?90:44);gbPuff(x+fx,hd,z+fz,(n|0)+(gfP(n%1)?1:0),.03,dr?1.25:.8,[fx*1.2,.1,fz*1.2]);}}
  if(e.sp>.8&&gfP(dt*e.sp*5)){const s=gfP(.5)?1:-1,q=gfN(.1,.75)*h;if(y+q<wy-.05)gbPuff(x-fx+fz*s,y+q,z-fz-fx*s,1+(gfP(.4)?1:0),.05,.42,[0,0,0]);}}
/* putoaminen veteen: ilma painuu alas ja nousee takaisin */
function gbPlunge(x,z,k){const wy=water.position.y,q=Math.sqrt(k),n=(30+120*k)*gaK();if(!GBU.on)return;for(let i=0;i<n;i++)gbAdd(x+gfN(-.3,.3)*q,wy-gfN(.1,.5)*q,z+gfN(-.3,.3)*q,gbRad(1),{vx:gfN(-.5,.5)*q,vy:-gfN(.3,2.4)*q,vz:gfN(-.5,.5)*q});}
function gbHide(h){if(h){UWF.bub.m.visible=UWF.mouth.m.visible=false;}else for(const L of [UWF.bub,UWF.mouth])L.m.visible=L.a.length>0;}
function gbTick(dt){const on=gigaOn('gigaWater')&&!P.inDun&&state!=='menu';if(!on){if(GBU.on)gbOff();return;}GBU.on=true;const L=GBU.L,uw=CAM_UW>0,wy=water.position.y,c=camera.position;gbHide(true);if(!L.length&&!uw){if(GBU.m)GBU.m.visible=false;return;}
  /* pohjan rakoset: joka seitsemännessä 6 m ruudussa helminauha, joka tulee ja menee */
  if(uw&&dt>0){const C=GBU.CELL,ci=Math.floor(c.x/C),cj=Math.floor(c.z/C);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const a=ci+i,b=cj+j,h=grassHash(a*3+1,b*5+2);if(h>.2)continue;const k=h/.2,s=Math.sin(playTime*(.22+k*.2)+k*40);if(s<.15||!gfP(dt*(6+10*k)*s))continue;const x=(a+.2+.6*k)*C,z=(b+.2+.6*grassHash(b,a))*C,g=terrainH(x,z);if(g<wy-.8)gbAdd(x+gfN(-.03,.03),g+.03,z+gfN(-.03,.03),gbRad(.62+.4*k));}}
  dt=Math.min(dt,.05);const dx=P.vel.x,dz=P.vel.z,pv=Math.hypot(dx,dz)+Math.abs(P.vy||0)*.5;
  for(let i=L.length-1;i>=0;i--){const b=L[i];b.t+=dt;if(b.s){b.s-=dt;b.x+=b.nx*dt;b.z+=b.nz*dt;const e=Math.exp(-1.5*dt);b.nx*=e;b.nz*=e;if((i+GBU.fr&3)===0)b.y=wy+waveAt(b.x,b.z)+b.r*.25;
      if(b.s<=0){if(b.r>.007&&dist2(b.x,b.z,c.x,c.z)<90){const l=gaL();for(let q=0;q<3;q++)gp({x:b.x,y:b.y+.01,z:b.z,vx:gfN(-.25,.25),vy:gfN(.35,.9),vz:gfN(-.25,.25),life:.5,s:gfN(.006,.012),c:[.85*l,.93*l,.97*l],a:.8,k:10,gr:9.8,in:0,fl:wy-.01});if(b.r>.011)gaRing(b.x,b.z,.07);}L[i]=L[L.length-1];L.pop();}continue;}
    const q=Math.min(1,b.r/.011),V=.09+.27*Math.pow(q,.6),d=Math.exp(-(9-5*q)*dt),n=Math.exp(-1.2*dt);b.nx=b.nx*n+gfN(-1,1)*.5*Math.sqrt(dt)*.35;b.nz=b.nz*n+gfN(-1,1)*.5*Math.sqrt(dt)*.35;
    const an=b.ph+b.w*b.t,am=V*b.am*(.35+q);let tx=Math.cos(an)*am+b.nx,tz=Math.sin(an)*am+b.nz,ty=V*(1+.18*Math.sin(an*2));
    if(pv>1){const ex=b.x-P.pos.x,ey=b.y-P.pos.y-.9,ez=b.z-P.pos.z,D=ex*ex+ey*ey*.5+ez*ez;if(D<1.7){const f=(1.7-D)*.35;tx+=dx*f+ez*f*.8;tz+=dz*f-ex*f*.8;ty+=(P.vy||0)*f*.4;}}   /* uijan vana vie mukanaan */
    b.vx=tx+(b.vx-tx)*d;b.vy=ty+(b.vy-ty)*d;b.vz=tz+(b.vz-tz)*d;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
    if(b.r>.0085&&gfP(dt*.55)){const k=gfN(.55,.8),r=b.r;b.r=r*Math.cbrt(k);gbAdd(b.x+r,b.y-r,b.z,r*Math.cbrt(1-k)*.9,{vx:b.vx+gfN(-.12,.12),vy:b.vy*.7,vz:b.vz+gfN(-.12,.12)});if(gfP(.6))gbAdd(b.x,b.y-r*1.5,b.z,.0018);}
    if(b.y>wy-1.6){if((i+GBU.fr&3)===0||b.wv===undefined)b.wv=waveAt(b.x,b.z);if(b.y>=wy+b.wv-b.r*.6){b.y=wy+b.wv+b.r*.25;b.s=b.r>.004?gfN(.5,2.4):gfN(.15,.8);b.nx=gfN(-.12,.12)+b.vx*.3;b.nz=gfN(-.12,.12)+b.vz*.3;b.r*=1.12;continue;}}
    if(b.t>30||dist2(b.x,b.z,c.x,c.z)>330){L[i]=L[L.length-1];L.pop();}}
  GBU.fr=(GBU.fr||0)+1&1023;
  const m=gbMesh(),A=m.geometry.attributes,p=A.position.array,a=A.aB.array;let k=0;for(const b of L){if(!uw&&!b.s&&b.y<wy-.9)continue;p[k*3]=b.x;p[k*3+1]=b.y;p[k*3+2]=b.z;a[k*4]=b.r;a[k*4+1]=b.a*(b.s?Math.min(1,b.s*5):Math.min(1,b.t*6)*(uw?1:.45));a[k*4+2]=b.s?1:0;a[k*4+3]=b.s?(uw?.1:.28):Math.min(.34,b.r*22)*(.75+.25*Math.sin(b.t*11+b.ph));k++;}
  A.position.needsUpdate=A.aB.needsUpdate=true;m.geometry.setDrawRange(0,k);m.visible=k>0;const l=.22+.78*lightK*(1-.5*wDark)*(1-.55*sstep(4,22,CAM_UW));GBU.U.uC.value.setRGB(.8*l,.96*l,1.02*l);}
function gbOff(){if(!GBU.on)return;GBU.on=false;GBU.L.length=0;if(GBU.m)GBU.m.visible=false;gbHide(false);}
