'use strict';
/* Hiidenmaa Online – netplayers.js (v4.44, vaihe 1): muiden pelaajien hahmot. Malli makePlayer() (models.js) + nimikyltti (sprite),
   käsiesine makeHeld ja panssari buildArmor kuten omalla hahmolla. Sijainnit puskuroidaan ja piirretään NP_DELAY ms jäljessä interpoloiden
   (ei nykimistä 15/s päivityksillä). Oma hahmo piirtyy vain kerran: oman tunnisteen tila ei koskaan tule tänne (net.js suodattaa).
   Tila s = [x,y,z,suunta,liput,käsiesine,panssari,ulottuvuus] (net.js netMyState). Hahmo näkyy vain samassa paikassa (ulkona / sama ulottuvuus). */
const NP=new Map(),NP_DELAY=100,NP_BUF=24,NP_TAG_Y=2.25;
/* v4.50 hp 0–1 (tai null): terveyspalkki nimen alla kuten olennoilla (netpvp.js npTagHp). v4.51 lv = pelaajan taso nimen perässä (netchar.js) */
function npTag(name,hp,lv){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.font="700 30px 'Alegreya Sans',sans-serif";
  const t0=name||'Pelaaja',t=lv>0?t0+' · taso '+(lv|0):t0;if(lv>0)g.font="700 26px 'Alegreya Sans',sans-serif";const w=Math.min(248,g.measureText(t).width+28);g.fillStyle='rgba(12,9,6,.62)';g.beginPath();const x0=(256-w)/2;
  if(g.roundRect)g.roundRect(x0,10,w,44,12);else g.rect(x0,10,w,44);g.fill();g.fillStyle='#f3e6d8';g.textAlign='center';g.textBaseline='middle';g.fillText(t,128,33,240);
  if(hp!=null){const bw=Math.min(200,w-16),bx0=(256-bw)/2;g.fillStyle='rgba(0,0,0,.7)';g.fillRect(bx0,50,bw,7);g.fillStyle=hp>.5?'#7fbf4a':hp>.25?'#d8b23a':'#d0452f';g.fillRect(bx0+1,51,Math.max(0,(bw-2)*hp),5);}
  const tx=new THREE.CanvasTexture(c);const m=new THREE.SpriteMaterial({map:tx,depthTest:false,depthWrite:false,transparent:true});const s=new THREE.Sprite(m);
  s.scale.set(2.2,.55,1);s.position.y=NP_TAG_Y;s.renderOrder=999;s.userData.name=t0;s.userData.lv=lv|0;return s;}
const npLvOf=id=>typeof ncLv==='function'?ncLv(id):0;
function npGet(id,name){let o=NP.get(id);if(o){if(name&&o.tag.userData.name!==name){o.f.g.remove(o.tag);npDisposeTag(o.tag);o.tag=npTag(name,null,npLvOf(id));o.f.g.add(o.tag);o.hpS=undefined;}return o;}
  const f=makePlayer();f.g.userData.np=id;scene.add(f.g);const tag=npTag(name,null,npLvOf(id));f.g.add(tag);
  o={id,f,tag,buf:[],held:null,heldId:'',ar:'',ph:0,spd:0,px:null,pz:0,dead:0};NP.set(id,o);if(typeof ncPiNew==='function')ncPiNew(o);   /* v4.51 kilpi, selkäesineet (netchar.js) */return o;}
function npDisposeTag(t){if(t.material.map)t.material.map.dispose();t.material.dispose();}
function npState(id,s,name){if(!Array.isArray(s)||s.length<5||!isFinite(s[0])||!isFinite(s[1])||!isFinite(s[2]))return;const o=npGet(id,name),now=performance.now();
  /* v4.47 paikallaan ei lähetetä joka kerta: liikkeelle lähtiessä edellinen asento toistetaan juuri ennen uutta → ei nykäystä */
  const L=o.buf[o.buf.length-1];if(L&&now-L.t>2000/NET_HZ)o.buf.push(Object.assign({},L,{t:now-1000/NET_HZ}));
  o.buf.push({t:now,x:+s[0],y:+s[1],z:+s[2],r:+s[3]||0,f:s[4]|0,h:String(s[5]||''),a:String(s[6]||''),d:String(s[7]||''),hp:s[8],e:Array.isArray(s[9])?s[9]:null});if(o.buf.length>NP_BUF)o.buf.shift();}
function npRemove(id){const o=NP.get(id);if(!o)return;NP.delete(id);if(typeof npFxOff==='function')npFxOff(o);scene.remove(o.f.g);npDisposeTag(o.tag);}
function npClear(){for(const id of [...NP.keys()])npRemove(id);}
const npAng=(a,b,k)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return a+d*k;};
function npTick(dt,now){if(!NP.size)return;const T=now-NP_DELAY,myDim=P.inDun?String(P.realm||'dun'):'';
  for(const o of NP.values()){const B=o.buf;if(!B.length)continue;let a=B[0],b=B[0];
    for(let i=B.length-1;i>=0;i--)if(B[i].t<=T){a=B[i];b=B[Math.min(i+1,B.length-1)];break;}
    const k=b.t>a.t?clamp((T-a.t)/(b.t-a.t),0,1):1,x=lerp(a.x,b.x,k),y=lerp(a.y,b.y,k),z=lerp(a.z,b.z,k),st=k<.5?a:b,F=o.f,g=F.g;
    g.visible=st.d===myDim;if(!g.visible){if(typeof npFxOff==='function')npFxOff(o);continue;}
    if(o.px!==null&&dt>0){const v=Math.hypot(x-o.px,z-o.pz)/dt;o.spd+= (Math.min(v,12)-o.spd)*kExp(10,dt);}o.px=x;o.pz=z;
    g.position.set(x,(st.f&4)?y-.2:y,z);g.rotation.y=npAng(a.r,b.r,k);
    if(st.h!==o.heldId){if(o.held)o.held.parent.remove(o.held);o.held=null;o.heldId=st.h;if(st.h&&ITEMS[st.h]){try{o.held=makeHeld(st.h);(ITEMS[st.h].cat==='bow'?F.handL:F.hand).add(o.held);}catch(e){o.held=null;}}}
    if(st.a!==o.ar){o.ar=st.a;const [aid,ao]=st.a.split('#');try{buildArmor(F,ITEMS[aid]?aid:null,+ao||0);const cm=smat(armorCloth(aid));for(const m of F.cloth)m.material=cm;}catch(e){}}   /* v4.51 koristeltu panssari 'id#koriste' näkyi muille ilman panssaria (KORJAUKSET 211) */
    npAnim(o,st.f,dt);if(typeof npFx==='function')npFx(o,st,dt);}}   /* v4.50 tehosteet ja asennot (netpvp.js) */
/* yksinkertainen animaatio: kävely/juoksu (askeltahti nopeuden mukaan), kyykky, hyppy, uinti, kuollut */
function npAnim(o,fl,dt){const F=o.f,run=fl&1,cr=fl&2,sw=fl&4,air=fl&8,dead=fl&16,sp=o.spd;
  o.ph+=dt*sp*(run?1.45:1.9);const m=Math.min(1,sp/3.5)*(run?.95:.6),s=Math.sin(o.ph)*m;
  let hip=s,hipR=-s,kn=Math.max(0,-Math.sin(o.ph))*m*1.1,knR=Math.max(0,Math.sin(o.ph))*m*1.1,arm=-s*.8,ry=0,rx=0;
  if(cr){hip-=.75;hipR-=.75;kn+=1.25;knR+=1.25;ry=-.32;rx=.25;}
  if(air&&!sw){hip=-.45;hipR=.15;kn=.9;knR=.5;arm=-.5;}
  if(sw){const p=Math.sin(o.ph*1.4+performance.now()/400)*.5;hip=p;hipR=-p;kn=knR=.2;arm=p*1.4;rx=1.15;}
  F.legL.rotation.x=hip;F.legR.rotation.x=hipR;F.kneeL.rotation.x=kn;F.kneeR.rotation.x=knR;F.armL.rotation.x=arm;F.armR.rotation.x=-arm;
  /* v4.48 taistelu näkyy muille: lyönti (liput 512, käsi ylös → alas viistoon) ja torjunta (1024, kilpikäsi eteen) */
  o.at=(fl&512)&&!dead?(o.at||0)+dt:0;if(o.at>0){const k=Math.min(1,o.at/.5);F.armR.rotation.x=k<.45?-2.6*k/.45:lerp(-2.6,.35,(k-.45)/.55);}
  if((fl&1024)&&!dead)F.armL.rotation.x=-1.25;
  F.rig.position.y=ry;F.rig.rotation.x=rx;F.g.rotation.z=dead?Math.PI/2:0;if(dead)F.g.position.y+=.25;}
