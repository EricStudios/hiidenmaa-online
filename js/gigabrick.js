/* Hiidenmaa – gigabrick.js (v4.74)
   GIGAN MUURIT: ulottuvuuksien ja Hautakummun seinät, lattiat ja katot ladottuna oikean kokoisista tiilistä ja kivistä (SET.gigaRealm).
   Syvyys lasketaan varjostimessa (näkösäde seuraa kiven pintaa): saumat ovat oikeasti syvällä, kivet eri korkeudella, vinossa ja lohkeilleet. Kostea pinta, valumat, vesi lattian saumoissa.
   Lisäksi osa tiilistä työntyy muutaman sentin ulos seinästä (oikea malli samassa ladonnassa, gkLoose).
   VAIN ULKONÄKÖ: seinän taso, törmäyslaatikot, osumat ja valojen määrä ennallaan. Merkitty materiaali: userData.mgB (dungeons.js, landmarks.js) → mega.js laji 'bk'. */
'use strict';
/* tyyli: seinän kivi [leveys, korkeus] m, sauma m, epäsäännöllisyys 0…1, pyöreys m, syvyys m; lattian laatta [l, k], syvyys, vaaleus (mitattu: kirkkaus sama kuin tavallisessa pelissä) */
const GK_ST={dun:[.44,.2,.017,.9,.02,.06,.62,.5,.035,1],portal1:[.52,.23,.011,.4,.018,.045,.72,.56,.026,.56],portal2:[.28,.092,.011,.35,.013,.026,.44,.44,.024,1.2],portal3:[.4,.19,.02,1,.03,.07,.56,.47,.05,.66]};
Object.assign(MGU,{uMgBk:{value:new THREE.Vector4(0,0,16,0)},uMgBo:{value:new THREE.Vector3()},uMgBa:{value:new THREE.Vector4(.4,.2,.015,.5)},uMgBb:{value:new THREE.Vector4(.03,.05,.6,.5)},uMgBc:{value:0}});
const GK_GLSL=`uniform vec4 uMgBk,uMgBa,uMgBb;uniform vec3 uMgBo;uniform float uMgBc;
  vec2 gkB,gkLo;float gkMo,gkIr,gkR,gkId,gkI2,gkE,gkLd,gkW;
  /* kiven pinnan korkeus 0…1 (1 = seinän taso) */
  float gkH(vec2 p){float r=floor(p.y/gkB.y),fy=p.y/gkB.y-r,x=p.x/gkB.x+mod(r,2.)*.5,i=floor(x),f=x-i,j=.42*gkIr,a=(tlH(vec2(i,r))-.5)*j,b=1.+(tlH(vec2(i+1.,r))-.5)*j;
    if(f<a){b=a+1.;i-=1.;f+=1.;a=(tlH(vec2(i,r))-.5)*j;}else if(f>b){a=b-1.;i+=1.;f-=1.;b=1.+(tlH(vec2(i+1.,r))-.5)*j;}
    vec2 d=vec2(min(f-a,b-f)*gkB.x,min(fy,1.-fy)*gkB.y)-gkMo*.5;gkId=tlH(vec2(i+31.,r+17.));gkI2=tlH(vec2(i+7.,r+53.));gkLo=vec2((f-a)/(b-a),fy)-.5;
    float l=gkI2<.45?0.:gkI2<.8||gkW<.5?18.:16.,s=textureLod(tMg,vec3(p*(.85+.5*gkId)+gkId*7.3,l),gkLd).b,gr=textureLod(tMg,vec3(p*4.3+gkId*3.,0.),gkLd).b;d-=(.62-s)*.022*gkIr+max(0.,.42-gr)*.03;   /* lohkeillut reuna */
    float c=gkR*(.7+gkI2*.9);vec2 q=max(c-d,0.);float e=1.-clamp(length(q)/c,0.,1.);gkE=1.-(1.-e)*(1.-e);
    float m=.12+.16*textureLod(tMg,vec3(p*2.6,4.),gkLd).b;
    float t=.74+(gkId-.5)*.3+dot(gkLo,vec2(gkI2-.5,fract(gkId*9.7)-.5))*.42*gkIr+(s-.5)*.42+(gr-.5)*.2;if(gkId>.972&&gkW>.5)t=.16+s*.2;return clamp(mix(m,t,gkE),0.,1.);}
`;
/* mega.js mgInj('bk'): korvaa kuvion, kun ulottuvuuden muuri on päällä; muuten tavallinen kivi (old) */
const gkPick=old=>`if(uMgBk.x>.5){vec3 bp=mat3(uMgVI)*(-vViewPosition)+(uMgVI[3].xyz-uMgBo),bv=normalize(mat3(uMgVI)*(-vViewPosition)),bn=abs(mgN);float bd=length(vViewPosition);int ax=bn.y>max(bn.x,bn.z)?1:bn.x>bn.z?0:2;
      vec2 p=ax==0?bp.zy:ax==1?bp.xz:bp.xy,vt=ax==0?bv.zy:ax==1?bv.xz:bv.xy;float vn=max(ax==0?abs(bv.x):ax==1?abs(bv.y):abs(bv.z),.16),fl=ax==1?1.:0.;gkW=1.-fl;gkB=mix(uMgBa.xy,uMgBb.zw,fl);gkMo=uMgBa.z;gkIr=mix(uMgBa.w,uMgBa.w*.6,fl);gkR=uMgBb.x;gkLd=max(0.,log2(bd*.55));
      p+=(vec2(tlN(p*6.5),tlN(p*6.5+19.))-.5)*gkMo*2.2*gkIr;float dep=mix(uMgBb.y,uMgBc,fl),fk=1.-smoothstep(9.,17.,bd),t=0.,h=0.,hp=1.,tp=0.;vec2 dr=vt/vn*dep*fk;
      if(fk>.01){float st=1./uMgBk.z;for(int i=0;i<20;i++){h=gkH(p+dr*t);if(1.-h<=t||t>=1.)break;hp=1.-h-t;tp=t;t+=st;}float hc=t-(1.-h);t=mix(tp,t,clamp(hp/max(hp+hc,1e-4),0.,1.));}
      vec2 q=p+dr*t;h=gkH(q);float id=gkId,i2=gkI2,ed=gkE,e=max(.0035,.0013*bd),far=1.-smoothstep(13.,30.,bd);vec2 lo=gkLo,g=vec2(gkH(q+vec2(e,0.))-h,gkH(q+vec2(0.,e))-h)*dep/e;g*=min(1.,1.5/max(length(g),1e-3))*(.35+.65*far);
      vec4 sx=textureLod(tMg,vec3(q*(.85+.5*id)+id*7.3,i2<.45?0.:i2<.8||gkW<.5?18.:16.),gkLd),sf=textureLod(tMg,vec3(q*4.3+id*3.,0.),gkLd);
      vec3 bc=diffuse*.78*uMgBk.w;
      #if defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)
      bc*=vColor;
      #endif
      float sty=uMgBk.y,bl=dot(bc,vec3(.3,.59,.11));vec3 tone=sty<.5?mix(vec3(.86,.9,.92),vec3(1.1,1.,.86),id):sty<1.5?mix(vec3(.82,.95,1.08),vec3(1.02,1.04,1.06),id):sty<2.5?mix(vec3(1.2,.86,.66),vec3(.98,.92,.84),smoothstep(.25,.8,id)):mix(vec3(.86,1.02,.82),vec3(1.1,1.02,.84),id);
      vec3 st=mix(vec3(bl),bc,.55)*tone*(.66+.68*i2)*(.42+1.16*sx.b)*(.8+.4*sf.b);st*=1.-.35*smoothstep(.62,.8,tlN(q*3.3+id*11.));   /* kiven oma sävy, laikut */
      vec3 mo=vec3(bl)*vec3(.62,.58,.52)*(.6+.7*textureLod(tMg,vec3(q*2.6,4.),gkLd).b);
      vec3 col=mix(mix(mo,st*.86,.45),mix(mo,st,smoothstep(.12,.5,ed)),far);col*=mix(1.,mix(.2,1.,smoothstep(.05,.78,h)),far);   /* sauman varjo */
      col+=st*.35*smoothstep(.25,.55,ed)*(1.-smoothstep(.6,.95,ed))*smoothstep(.75,.95,h)*far;   /* kuluneet reunat */
      /* kosteus: laajat märät alueet, alhaalla ja saumoissa enemmän; ohuita noroja; lattialla vesi seisoo saumoissa ja kuopissa */
      float wl=tlN(p*.62+4.)*.62+tlN(p*2.1+13.)*.38,wm=clamp(smoothstep(.3,.66,wl+(fl<.5?.22*exp(-max(bp.y,0.)*.9):.1))*.85+.2,0.,1.);
      if(fl<.5){float nx=tlN(vec2(q.x*15.+tlN(q*2.3)*1.6,q.y*.8+5.)),bead=tlN(vec2(q.x*52.,q.y*7.+uMgT*.55)),no=smoothstep(.66,.8,nx)*smoothstep(.3,.6,wl);wm=max(wm,no);mGl=max(mGl,no*.42*far);g+=vec2(bead-.5,0.)*no*.35*far;}
      else if(bp.y<1.6){float lv=smoothstep(.36,.62,tlN(p*.55+21.))*.62*far,wa=smoothstep(.09,-.05,h-lv)*step(.02,lv);g*=1.-.75*smoothstep(.0,.3,lv);g*=1.-wa*.96;g+=(vec2(tlN(bp.xz*9.+uMgT*.5),tlN(bp.zx*9.-uMgT*.4))-.5)*.03*wa;col*=1.-.55*wa;mGl=max(mGl,wa*.85);wm=max(wm,wa);}
      g*=1.-.35*wm;col*=1.-.34*wm;diffuseColor.rgb=mix(col,col*vec3(.94,.98,1.),wm);
      mT=vec4(.5,.5,.5,max(.36,mix(.92,.42,wm)+.12*(1.-ed)-(sf.b-.5)*.2));mW=1.;mD=(ax==0?vec3(0.,-g.y,-g.x):ax==1?vec3(-g.x,0.,-g.y):vec3(-g.x,-g.y,0.));
      if(ax==1&&bp.y>1.6)mGl*=.4;}
     else if(mF>.004){${old}
      diffuseColor.rgb*=1.+(mT.b*2.-1.)*mK*mF;mD*=mF;}`;
/* gfUniforms kutsuu: tyyli ja ladonnan nollakohta ulottuvuuden mukaan */
const gkOrg=id=>{const R=id!=='dun'&&BUILT[id]&&BUILT[id].grid;return R?[R.cx,DUN.y,R.cz]:[DUN.x,DUN.y,DUN.z];};
function gkSet(){gkPortal();const id=GX.rl?(P.realm||'dun'):'',s=GK_ST[id];MGU.uMgBk.value.x=s?1:0;if(!s)return;MGU.uMgBk.value.set(1,['dun','portal1','portal2','portal3'].indexOf(id),mgPh()?MGO.B[mgOp()]:18,s[9]);MGU.uMgBo.value.set(...gkOrg(id));MGU.uMgBa.value.set(s[0],s[1],s[2],s[3]);MGU.uMgBb.value.set(s[4],s[5],s[6],s[7]);MGU.uMgBc.value=s[8];}
/* sama ladonta prosessorilla (tlH, gkH): ulos työntyvät tiilet osuvat täsmälleen kuvion tiilien kohdalle */
const gkF=v=>v-Math.floor(v),gkHs=(x,y)=>{let a=gkF(x*.1031),b=gkF(y*.1137);const d=a*(b+33.33)+b*(a+33.33);a+=d;b+=d;return gkF((a+b)*a*7.13);};
function gkCell(s,u,v){const r=Math.floor(v/s[1]),x=u/s[0]+(((r%2)+2)%2)*.5,j=.42*s[3],J=i=>i+(gkHs(i,r)-.5)*j;let i=Math.floor(x);if(x<J(i))i--;else if(x>J(i+1))i++;const o=(((r%2)+2)%2)*.5;return {a:(J(i)-o)*s[0],b:(J(i+1)-o)*s[0],y0:r*s[1],y1:(r+1)*s[1],id:gkHs(i+31,r+17)};}
/* megaobj.js goRealmBuild: löysät, ulos työntyneet tiilet. Etäisyys seinästä 1,5–5 cm (pelaajan säde 38 cm → ei näkyvää läpäisyä). */
function gkLoose(id,C,r){const s=GK_ST[id],O=gkOrg(id),L=[],mx=mgPh()?320:900;if(id==='portal3')return L;for(const [x,z,W,ent] of C.L)for(let i=0;i<4;i++){if(!W[i])continue;const [dx,dz]=GO_D[i],n=ent?1:2+(r()*4|0);for(let k=0;k<n&&L.length<mx;k++){const t=(r()-.5)*(DC-1),u=dx?z+t-O[2]:x+t-O[0],v=.3+Math.pow(r(),1.3)*3,c=gkCell(s,u,v);if(c.id>.96)continue;const m=s[2]*.5+.002,w=c.b-c.a-m*2,h=c.y1-c.y0-m*2,out=.015+r()*.035,dep=.09;if(w<.06||h<.04)continue;const cu=(c.a+c.b)/2,wall=DC/2+dep/2-out;
    L.push([dx?x+dx*wall:O[0]+cu,O[1]+(c.y0+c.y1)/2,dz?z+dz*wall:O[2]+cu,dx?dep:w,h,dz?dep:w]);}}return L;}

/* LOHKAREET JA TIPPUKIVET (mgB 2 / 3, vaihto gkPortal): sama koko ja paikka, mutta lohjennut kallio pyöreän möykyn tilalla ja kerroksittain kasvanut tippukivi kartion tilalla */
function gkGeo(g,k){const r=mulberry32(4711+k);let n;if(k===2){const P_=[],v=new THREE.Vector3();for(let i=0;i<26;i++){const y=1-2*(i+.5)/26,a=i*2.39996+r()*.5,q=Math.sqrt(1-y*y);P_.push([Math.cos(a)*q,y+(r()-.5)*.2,Math.sin(a)*q,.9+r()*.12]);}
    n=new THREE.IcosahedronGeometry(1,mgPh()?3:6);const p=n.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();let d=1.16;for(const [x,y,z,w] of P_){const t=v.x*x+v.y*y+v.z*z;if(t>.2)d=Math.min(d,w/t);}d+=(goN(v.x*4+9,v.y*4,v.z*4)-.5)*.05;p.setXYZ(i,v.x*d,v.y*d,v.z*d);}n.computeVertexNormals();n.setAttribute('mgL',new THREE.BufferAttribute(new Float32Array(p.count).fill(19),1));}
  else{const q=g.parameters||{},H=q.height||1,R=q.radius||.5;n=new THREE.CylinderGeometry(R*.06,R,H,mgPh()?8:14,mgPh()?8:20);const p=n.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=y/H+.5,a=Math.atan2(z,x),l=Math.hypot(x,z);if(l<1e-4)continue;const w=R*(Math.pow(1-t,1.5)*.94+.06)*(1+.13*Math.sin(t*31+Math.sin(a*2)*1.4)+.12*Math.sin(a*3+t*6)+.08*Math.sin(a*7-t*9));p.setXYZ(i,Math.cos(a)*Math.min(w,R*1.05)+R*.07*Math.sin(t*7),y,Math.sin(a)*Math.min(w,R*1.05));}n.computeVertexNormals();n.setAttribute('mgL',new THREE.BufferAttribute(new Float32Array(p.count).fill(1),1));}
  n.parameters=g.parameters;n.userData=Object.assign({},g.userData);MG_BACK.set(n,g);MG_FWD.set(n,null);return n;}

/* ULOSKÄYNTI: tasaisen paneelin tilalla hitaasti pyörivä valo samassa koossa ja värissä (mgP); pois heti, kun Giga tai gigaRealm sammuu */
const GK_GE=new WeakMap(),GK_RO=new Map(),GK_PO=new Set(),gkPoInj=sh=>{sh.uniforms.uMgT=MGU.uMgT;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGk;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGk=position;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGk;uniform float uMgT;\n'+TILE_GLSL).replace('#include <alphamap_fragment>',`{vec2 q=vGk.zy/vec2(.95,1.38);float r=length(q),a=atan(q.y,q.x),t=uMgT,s=a+1.1/(r+.5)-t*.22;vec2 w=vec2(cos(s),sin(s))*r;float wq=tlN(q*2.3+vec2(t*.15,-t*.22)),n=tlN(w*2.4+wq*1.6+vec2(t*.12,3.))*.5+tlN(w*6.+wq*3.-vec2(0.,t*.25))*.32+tlN(q*17.+vec2(t*.2,-t*.5))*.18,e=max(abs(q.x),abs(q.y)),rim=smoothstep(.72,1.,e+(n-.5)*.3),st=pow(smoothstep(.5,.78,n),1.6);
    vec3 b=diffuseColor.rgb;diffuseColor.rgb=b*b*(.1+.55*n)+b*st*.6+b*rim*.55+vec3(.9)*pow(st,3.)*.12;diffuseColor.a=max(diffuseColor.a,.94)*(1.-smoothstep(.95,1.01,e+(n-.5)*.09));if(diffuseColor.a<.02)discard;}
  #include <alphamap_fragment>`);};
let _gkId='';
function gkPortal(){const id=GX.rl?(P.realm||'dun')+((BUILT[P.realm]||{}).seed||''):'';if(id===_gkId){for(const [o,n] of GK_RO)if(o.geometry!==n)o.geometry=n;return;}gkPortalOff();_gkId=id;if(id)(P.realm?BUILT[P.realm].g:statics).traverse(o=>{const m=o.material;if(m&&m.userData&&m.userData.mgB===1&&MEGA.lvl>=3)mgMat(m);   /* muurit heti, ei jonossa (puhelin) */if(o.isInstancedMesh&&m.userData.mgB>1&&!MG_BACK.has(o.geometry)){let n=GK_GE.get(o.geometry);if(!n)GK_GE.set(o.geometry,n=gkGeo(o.geometry,m.userData.mgB));o.userData.gkG=o.geometry;o.geometry=n;GK_RO.set(o,n);}if(m&&m.userData&&m.userData.mgP&&!GK_PO.has(m)){GK_PO.add(m);m.__gt=m.transparent;m.transparent=true;matHook(m,'gkPo',gkPoInj);}});}
function gkPortalOff(){_gkId='';for(const m of GK_PO){m.transparent=m.__gt;matUnhook(m);}GK_PO.clear();for(const [o] of GK_RO){o.geometry=o.userData.gkG;delete o.userData.gkG;}GK_RO.clear();}
