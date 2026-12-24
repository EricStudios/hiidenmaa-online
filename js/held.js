'use strict';
/* Hiidenmaa Online – held.js (v4.69): TYÖKALUT JA ASEET YHDESSÄ HENGESSÄ (käyttäjä: "kirves ja muut työkalut samanhenkisiksi, jotkut erottuvat joukosta
   yksinkertaisina, mutta pelin yleiskuva ei muutu"). Mallina oli nuija ja piikivikirves: jokaisessa on nahkaote kahvassa, päätynuppi, pään kiinnitys (kivipäissä
   nahkasidos, metallipäissä holkki ja niitit) ja vaaleampi, teroitettu terän reuna.
   Osat kootaan kahteen geometriaan (puu, nahka ja kivi / metalli) kärkivärein, joten työkalu piirtyy enintään 2 kutsulla (ennen 3–6). Mitat, ote (z 0) ja pituudet samat kuin ennen → lyönnit, käsien IK,
   selkään ripustus ja pudotetut esineet ennallaan. Kolmioita enintään HELD_TRI (vanha nuija 312, hakku 248). Mega-mallit saavat saman työkalun tarkempana (userData.mgHi, mega.js).
   Uusi työkalu: rivi HELD-listaan (z = varren suunta, terä −y, leveys x). Kaikki kädessä pidettävät: tools/tarkistus.mjs 'v4.69 työkalut'. */
const HELD_TRI=320;
const HM={wood:0x7b4f2b,dark:0x5a3a22,lea:0x4a2f18,strap:0x6a4a2a,rivet:0x4d535c,stone:0x8f8d86,stoneE:0xb0aca2,flint:0x3e444c,flintE:0x69727d,cop:0xd98a4e,copE:0xf0b585,iron:0x8b96a2,ironE:0xc4ced8,hiisi:0x5fe6d9,hiisiE:0xb6fff6,brass:0xb0813c,sock:0x4b4f56};
/* 'w' = puu, nahka ja kivi (matta), 'm' = metalli; HL = Mega-tekstuurin kerros + 1 (mega.js MG_LAYERS) */
const HMM=new Set(['cop','copE','iron','ironE','hiisi','hiisiE','brass','sock','rivet']),HML={wood:6,dark:6,lea:10,strap:10,stone:1,stoneE:1,flint:1,flintE:1};
const heldMat=k=>k==='m'?smat(0xffffff,{vertexColors:true,metalness:.32,roughness:.5}):smat(0xffffff,{vertexColors:true,roughness:.88});
/* rakentaja: q 0 = peli, 1 = Mega-mallit (enemmän sivuja, viisteet) */
function heldKit(q){const M=new Map(),V=(x,y,z)=>new THREE.Vector3(x,y,z),a=V(),b=V(),c=V(),n=V();
  const _c=new THREE.Color(),CC={},L=k=>{const G=HMM.has(k)?'m':'w';let e=M.get(G);if(!e)M.set(G,e={P:[],N:[],C:[],K:[]});const c=CC[k]||(_c.set(HM[k]),CC[k]=[_c.r,_c.g,_c.b]);e.c=c;e.k=HML[k]||8;return e;},put=(e,x,y,z,u,v,w)=>{e.P.push(x,y,z);e.N.push(u,v,w);e.C.push(e.c[0],e.c[1],e.c[2]);e.K.push(e.k);};
  const tri=(k,A,B,C,na,nb,nc)=>{const e=L(k);if(!na){a.set(...B).sub(b.set(...A));c.set(...C).sub(b);n.crossVectors(a,c);if(n.lengthSq()<1e-14)return;n.normalize();na=nb=nc=[n.x,n.y,n.z];}
    for(const [p,m] of [[A,na],[B,nb],[C,nc]])put(e,p[0],p[1],p[2],m[0],m[1],m[2]);};
  const quad=(k,A,B,C,D)=>{tri(k,A,B,C);tri(k,A,C,D);};
  const K={q,M,tri,quad,
    /* pyöreä tanko z0→z1 (säteet r0, r1), päät umpeen */
    rod(k,z0,z1,r0,r1,s=8,x=0,y=0,cap=3){if(q)s=Math.max(16,s*2);const R=[];for(let i=0;i<=s;i++){const t=i/s*TAU;R.push([Math.cos(t),Math.sin(t)]);}const sl=(r0-r1)/(z1-z0||1e-6);
      for(let i=0;i<s;i++){const [c0,s0]=R[i],[c1,s1]=R[i+1],A=[x+c0*r0,y+s0*r0,z0],B=[x+c1*r0,y+s1*r0,z0],C=[x+c1*r1,y+s1*r1,z1],D=[x+c0*r1,y+s0*r1,z1],l=Math.hypot(1,sl),n0=[c0/l,s0/l,sl/l],n1=[c1/l,s1/l,sl/l];
        if(r0>0)tri(k,A,B,C,n0,n1,n1);if(r1>0)tri(k,A,C,D,n0,n1,n0);if(cap&1&&r0>0)tri(k,[x,y,z0],B,A);if(cap&2&&r1>0)tri(k,[x,y,z1],D,C);}},
    box(k,w,h,d,x,y,z,rx=0,rz=0,ry=0){const G=new THREE.BoxGeometry(w,h,d),g=q&&typeof mgBox==='function'&&mgBox(G)||G.toNonIndexed(),e=new THREE.Euler(rx,ry,rz),p=g.attributes.position,m=g.attributes.normal,E=L(k);
      for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i).applyEuler(e);n.fromBufferAttribute(m,i).applyEuler(e);put(E,a.x+x,a.y+y,a.z+z,n.x,n.y,n.z);}},
    ball(k,x,y,z,r,sz=1,s=8,h=5){if(q){s=16;h=10;}const g=new THREE.SphereGeometry(r,s,h).toNonIndexed(),p=g.attributes.position,m=g.attributes.normal,E=L(k);for(let i=0;i<p.count;i++)put(E,p.getX(i)+x,p.getY(i)+y,p.getZ(i)*sz+z,m.getX(i),m.getY(i),m.getZ(i)/sz);},
    /* levy: sivuprofiili [z,y] (myötä- tai vastapäivään), paksuus x-suunnassa */
    plate(k,pts,th){const S=pts.map(p=>new THREE.Vector2(p[0],p[1]));if(THREE.ShapeUtils.area(S)<0){S.reverse();}const F=THREE.ShapeUtils.triangulateShape(S,[]),h=th/2,at=(v,x)=>[x,v.y,v.x];
      for(const [i,j,l] of F){tri(k,at(S[i],-h),at(S[j],-h),at(S[l],-h));tri(k,at(S[i],h),at(S[l],h),at(S[j],h));}
      for(let i=0;i<S.length;i++){const A=S[i],B=S[(i+1)%S.length];quad(k,at(A,-h),at(A,h),at(B,h),at(B,-h));}},
    /* teroitettu reuna: sisäviiva levyn reunalla (paksuus th), ulkoviiva teräväksi */
    edge(k,inn,out,th){const h=th/2,P=(p,x)=>[x,p[1],p[0]];const s=Math.sign((inn[1][0]-inn[0][0])*(out[0][1]-inn[0][1])-(inn[1][1]-inn[0][1])*(out[0][0]-inn[0][0]))||1;
      const T=(A,B,C)=>s>0?tri(k,A,B,C):tri(k,A,C,B);for(let i=0;i<inn.length-1;i++){const a0=inn[i],a1=inn[i+1],o0=out[i],o1=out[i+1];T(P(a0,-h),P(a1,-h),P(o1,0));T(P(a0,-h),P(o1,0),P(o0,0));T(P(a1,h),P(a0,h),P(o1,0));T(P(a0,h),P(o0,0),P(o1,0));}
      const e=inn.length-1;T(P(inn[0],h),P(inn[0],-h),P(out[0],0));T(P(inn[e],-h),P(inn[e],h),P(out[e],0));},
    /* harjallinen terä: leikkaukset [z, y, puolileveys, puolipaksuus], viimeinen leveys 0 = kärki; e = terän reunan materiaali */
    /* fl90 (v4.71 käyttäjä): terän leveys x-suuntaan, samaan tasoon väistimen kanssa (miekat); ennen terä oli 90° väärin */
    blade(k,e,sec,f=.34,fl90){const turn=p=>[p[1],p[0],p[2]],quad=fl90?(m,A,B,C,D)=>K.quad(m,turn(D),turn(C),turn(B),turn(A)):K.quad,tri=fl90?(m,A,B,C)=>K.tri(m,turn(C),turn(B),turn(A)):K.tri,o=sec.map(([z,y,w,t])=>({z,y,w,t,i:w*(1-f)}));for(let i=0;i<o.length-1;i++){const A=o[i],B=o[i+1];for(const sx of [-1,1])for(const sy of [-1,1]){const R=(q,X,Y)=>[sx*X,q.y+sy*Y,q.z],fl=sx*sy>0;
          const Q=(m,p0,p1,p2,p3)=>{if(fl)quad(m,p0,p1,p2,p3);else quad(m,p3,p2,p1,p0);},tA=A.t*(1-A.i/(A.w||1)*.45),tB=B.t*(1-B.i/(B.w||1)*.45);
          Q(k,R(A,A.t,0),R(A,tA,A.i),R(B,tB,B.i),R(B,B.t,0));Q(e,R(A,tA,A.i),R(A,0,A.w),R(B,0,B.w),R(B,tB,B.i));}}
      const A=o[0];for(const sx of [-1,1])for(const sy of [-1,1]){const p0=[0,A.y,A.z],p1=[sx*A.t,A.y,A.z],p2=[0,A.y+sy*A.w,A.z];if(sx*sy>0)tri(k,p0,p2,p1);else tri(k,p0,p1,p2);}},
    /* kaareva, kärkiin kapeneva tanko: pisteet [z,y,puolikoko], poikkileikkaus vinoneliö; m = materiaali jakson mukaan */
    arc(pts,wx,m){const F=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dz=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dz,dy);return {p,nz:-dy/l,ny:dz/l,r:p[2]};});
      for(let i=0;i<F.length-1;i++){const A=F[i],B=F[i+1],k=m(i),C=f=>[[f.r*wx,f.p[1],f.p[0]],[0,f.p[1]+f.ny*f.r,f.p[0]+f.nz*f.r],[-f.r*wx,f.p[1],f.p[0]],[0,f.p[1]-f.ny*f.r,f.p[0]-f.nz*f.r]],a=C(A),b=C(B);for(let j=0;j<4;j++){const j2=(j+1)%4;quad(k,a[j],a[j2],b[j2],b[j]);}}},
    /* yhteiset osat: varsi, nahkaote kolmella nauhalla, päätynuppi */
    shaft(z1,r=.032,k='wood'){K.rod(k,-.1,z1,r*1.08,r*.94,8);},
    grip(z0,z1,r){K.rod('lea',z0,z1,r+.0055,r+.0045,8);K.rod('strap',z0-.007,z0+.007,r+.0105,r+.0105,8,0,0,1);K.rod('strap',z1-.007,z1+.007,r+.0105,r+.0105,8,0,0,2);},
    knob(z,r){K.rod('dark',z-.022,z+.014,r*.92,r*1.12,8);},
    /* nahkasidos ristiin (kivipäät) ja holkki niitteineen (metallipäät) */
    lash(z,h){for(const [y,rx] of [[h*.5,.45],[-h*.35,-.45],[h*.05,.1]])K.box('strap',.078,.02,.098,0,y,z,rx);},
    rivets(z,y,x){for(const s of [-1,1])K.box('rivet',.012,.024,.024,s*x,y,z);}};
  return K;}
/* terän paino: [runko, reuna] */
const HELD_MET={kirves:['stone','stoneE'],piikivikirves:['flint','flintE'],kuparikirves:['cop','copE'],rautakirves:['iron','ironE'],hakku:['stone','stoneE'],kuparihakku:['cop','copE'],rautahakku:['iron','ironE'],miekka:['cop','copE'],rautamiekka:['iron','ironE'],hiidenmiekka:['hiisi','hiisiE']};
function heldAxe(K,id){const [m,e]=HELD_MET[id],st=id==='kirves'||id==='piikivikirves';K.shaft(.86);K.grip(-.05,.15,.034);K.knob(-.095,.034);
  /* silmä varren ympärillä, kaula ja viikatteen tapaan alas levenevä terä; teräksinen reuna vaaleampi */
  const inn=st?[[.585,-.215],[.67,-.262],[.78,-.262],[.875,-.205]]:[[.56,-.2],[.66,-.245],[.78,-.25],[.885,-.2]],out=st?[[.565,-.25],[.665,-.312],[.79,-.312],[.9,-.236]]:[[.535,-.245],[.655,-.303],[.79,-.31],[.915,-.24]];
  if(st){K.plate(m,[[.64,.085],[.79,.095],[.835,.02],[.845,-.09],...inn.slice().reverse(),[.6,-.1],[.62,.0]],.052);K.edge(e,inn,out,.052);K.lash(.715,.075);K.rod('strap',.585,.622,.041,.041,8);}
  else{K.plate(m,[[.665,.058],[.795,.058],[.795,-.05],[.83,-.13],...inn.slice().reverse(),[.625,-.14],[.665,-.05]],.036);K.edge(e,inn,out,.036);K.box(m,.082,.112,.138,0,0,.73);K.box(e,.056,.03,.11,0,.071,.73);K.rivets(.73,-.02,.043);K.rod('strap',.6,.628,.038,.038,8);K.rod('dark',.86,.878,.03,.022,8,0,0,2);}}
function heldPick(K,id){const [m,e]=HELD_MET[id],R=.45,A=.98,n=K.q?14:8,P=[];K.shaft(.78);K.grip(-.05,.15,.034);K.knob(-.095,.034);
  for(let i=0;i<=n;i++){const t=-1+2*i/n,th=t*A,k=Math.abs(t);P.push([R*Math.cos(th)+.72-R,R*Math.sin(th),lerp(.05,k>.995?0:.02,Math.pow(k,1.25))]);}
  K.arc(P,.8,i=>{const c=Math.abs(-1+2*(i+.5)/n);return c>.72?e:m;});
  if(id==='hakku'){K.box('sock',.09,.1,.09,0,0,.715);K.lash(.715,.1);}else{K.box('sock',.096,.12,.11,0,0,.715);K.rivets(.715,0,.05);}K.rod('strap',.6,.63,.038,.038,8);}
function heldSword(K,id){const [m,e]=HELD_MET[id],L=id==='miekka'?.85:1,hi=id==='hiidenmiekka',g=hi?'sock':'brass';K.rod('lea',-.015,.142,.027,.029,8);for(const z of [.03,.095])K.rod('strap',z-.005,z+.005,.0335,.0335,8,0,0,3);
  K.rod(g,-.03,-.012,.036,.036,8);K.ball(g,0,0,-.045,.036,.7,8,4);K.box(g,.052,.2,.042,0,0,.163);for(const s of [-1,1]){K.box(g,.046,.075,.036,0,s*.127,.173,s*.3);}   /* v4.74 käyttäjä: terä ja väistin pystyyn (terän reuna ylös–alas, lyönti osuu terällä) */
  K.blade(m,e,[[.183,0,.05,.017],[.18+L*.55,0,.047,.0155],[.18+L-.15,0,.041,.013],[.18+L,0,0,0]],.36);if(hi)for(const [i,z] of [.34,.5,.66].entries())K.box('hiisiE',.036,.026,.05,0,0,z,i%2?.6:-.6);}
const HELD={
  kirves:heldAxe,piikivikirves:heldAxe,kuparikirves:heldAxe,rautakirves:heldAxe,hakku:heldPick,kuparihakku:heldPick,rautahakku:heldPick,miekka:heldSword,rautamiekka:heldSword,hiidenmiekka:heldSword,
  /* lehden muotoinen keihäänkärki putkessa, sidos ja nahkaote keskellä */
  keihas(K){K.rod('wood',-.1,1.55,.029,.024,8);K.grip(.2,.42,.0275);K.rod('dark',-.128,-.09,.024,.033,8);K.rod('strap',1.42,1.47,.031,.03,8);K.rod('iron',1.47,1.56,.032,.022,8);K.blade('iron','ironE',[[1.545,0,.016,.014],[1.62,0,.044,.013],[1.7,0,.034,.01],[1.8,0,0,0]],.4);},
  /* rautareunainen puulapio (T-kahva terän suuntaisena → selässä litteänä) */
  lapio(K){K.rod('wood',-.07,.86,.033,.03,8);K.grip(.36,.52,.032);K.box('wood',.042,.2,.046,0,0,-.085);for(const s of [-1,1])K.box('lea',.054,.044,.058,0,s*.084,-.085);
    const inn=[[.86,.112],[1.0,.106],[1.075,.055],[1.1,0],[1.075,-.055],[1.0,-.106],[.86,-.112]],out=[[.855,.132],[1.012,.126],[1.108,.066],[1.14,0],[1.108,-.066],[1.012,-.126],[.855,-.132]];
    K.plate('iron',[[.8,.09],...inn,[.8,-.09]],.024);K.edge('ironE',inn,out,.024);K.rod('sock',.76,.93,.039,.03,8);K.box('sock',.032,.026,.12,0,0,.955);},
  /* kuokka: holkki, kaula ja alaspäin levenevä terä poikittain varteen */
  kuokka(K){K.shaft(.86);K.grip(-.05,.15,.034);K.knob(-.095,.034);K.rod('strap',.7,.73,.038,.038,8);K.box('sock',.084,.088,.12,0,0,.82);K.rivets(.82,0,.043);K.box('sock',.05,.09,.036,0,-.07,.835,-.12);
    const F=(y,w,z,t)=>[[-w,y,z-t],[w,y,z-t],[w,y,z+t],[-w,y,z+t]],S=[F(-.1,.036,.845,.012),F(-.17,.056,.838,.011),F(-.275,.064,.815,.009),F(-.33,.066,.8,.0005)];
    for(let i=0;i<3;i++){const k=i<2?'iron':'ironE',A=S[i],B=S[i+1];for(let j=0;j<4;j++){const l=(j+1)%4;K.quad(k,A[l],A[j],B[j],B[l]);}}K.quad('iron',S[0][0],S[0][1],S[0][2],S[0][3]);},
  /* puunuija rautavantein (rakennusvasara). v4.76 käyttäjä: pää 90° ympäri → iskupinta ylös–alas eli lyönnin suuntaan (sama taso kuin kirveen terä) */
  vasara(K){K.shaft(.63);K.grip(-.05,.13,.034);K.knob(-.095,.034);K.box('wood',.14,.35,.15,0,0,.54);for(const s of [-1,1]){K.box('sock',.158,.036,.168,0,s*.118,.54);K.box('dark',.118,.018,.128,0,s*.18,.54);}K.box('strap',.154,.056,.164,0,0,.54);K.rod('strap',.42,.45,.038,.038,8);},
  puukko(K){K.rod('wood',-.062,.05,.027,.0235,8);K.rod('dark',-.078,-.06,.021,.0285,8);K.rod('strap',.002,.012,.0285,.028,8);K.rod('brass',.05,.066,.0265,.024,8);K.blade('iron','ironE',[[.066,-.001,.0165,.0045],[.2,-.001,.0155,.004],[.275,.004,0,0]],.42);}
};
const HELD_GEO=new Map();   /* 'id|q' → [['w'|'m', geometria]] (yhteinen kaikille: oma käsi, selkä, maa, muut pelaajat, olennot) */
function heldGeo(id,q){const k=id+'|'+(q?1:0);let L=HELD_GEO.get(k);if(L)return L;const K=heldKit(q?1:0);HELD[id](K,id);L=[...K.M].map(([m,e])=>{const g=new THREE.BufferGeometry(),A=(n,a,c)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,c));A('position',e.P,3);A('normal',e.N,3);A('color',e.C,3);A('mgL',e.K,1);
    if(!q)g.userData.mgHi=()=>{const h=heldGeo(id,1).find(x=>x[0]===m);return h?h[1]:null;};return [m,g];});HELD_GEO.set(k,L);return L;}
function heldTool(g,id){for(const [m,geo] of heldGeo(id,0)){const me=new THREE.Mesh(geo,heldMat(m));me.castShadow=true;g.add(me);}return g;}
