'use strict';
/* online 2.0 SHADER-EFEKTIT (BETA, käyttäjä 23.12.: "oikeen shader tyyppisiä asetuksia ja semmoista että blurraantuu muualta hieman paitsi siitä mihin katsoo, silmien efekti, ja kaikkea muitakin efektejä").
   Mega-grafiikka-välilehden osio Koko kuvan efektit (megamenu.js). Pääkytkin SET.fx, efektit FX_ROWS. Toimii ilman Mega-portaita ja Giga-grafiikan päällä (mega.js gigaRender piirtää silloin FX.a-puskuriin).
   SÄÄNNÖT: päälle vain käsin (MEGA_X: ei esiasetus, ei pikanapit, ei profiili). Vain kuva: peli ei lue näitä. REILUUS: mikään efekti ei vaalenna pimeää eikä piirrä mitään sumun läpi (yhdistelyn loppu, dk),
   eikä kuvan keskikohta (tähtäin) siirry (vääristymät häipyvät keskeltä, cen). HUD ja valikot ovat sivun omia osia, joten ne pysyvät aina terävinä.
   Ketju: kohtaus → tila 1×1 (tarkennus ja silmän kirkkaus, liukuu) → syväterävyys → liikesumennus → taidetyyli → yhdistely (vesi, reunat, hehku, silmä, sävy, rae) → ruutu. */
const FX_ROWS=[
 ['fxDof','Tarkennus katseeseen',[[0,'Pois'],[1,'Hento'],[2,'Kevyt'],[3,'Keski'],[4,'Vahva']],'kuten silmä: vain katsomasi kohta on terävä, lähempi ja kaukaisempi sumenee kevyesti. Voimakkuus = sumennuksen määrä'],
 ['fxEdge','Näkökentän reunat',[[0,'Pois'],[1,'Hieman'],[2,'Vahva']],'kuvan reunat pehmenevät ja tummuvat hieman'],
 ['fxEye','Silmien sopeutuminen',[[0,'Pois'],[1,'Päällä']],'kirkkaaseen tullessa häikäisee hetken, pimeään tullessa on hetken hämärämpää'],
 ['fxMb','Liikesumennus',[[0,'Pois'],[1,'Hieman'],[2,'Vahva']],'maisema sumenee, kun kamera kääntyy nopeasti'],
 ['fxBloom','Hehku',[[0,'Pois'],[1,'Hieman'],[2,'Vahva']],'tuli, aurinko ja kirkkaat pinnat hehkuvat'],
 ['fxLens','Vesi linssissä',[[0,'Pois'],[1,'Päällä']],'pisaroita sateessa ja vedestä noustessa, veden alla kuva väreilee'],
 ['fxTone','Värisävy',[[0,'Oma'],[1,'Elokuva'],[2,'Lämmin'],[3,'Kylmä'],[4,'Vanha saaga'],[5,'Mustavalko']],''],
 ['fxStyle','Taidetyyli',[[0,'Pois'],[1,'Piirros'],[2,'Maalaus'],[3,'Pikselit']],''],
 ['fxSharp','Terävöinti',[[0,'Pois'],[1,'Hieman'],[2,'Vahva']],''],
 ['fxGrain','Filmirae',[[0,'Pois'],[1,'Päällä']],'kuten vanhassa elokuvassa: pimeässä enemmän, valoisassa vähemmän']];
const FX={rt:null,w:0,h:0,M:null,err:0,st:0,t0:0,wet:0,uw:0,k:{},sw:{},uwO:0,has:false,pv:new THREE.Matrix4(),vp:new THREE.Matrix4(),iv:new THREE.Matrix4(),pc:new THREE.Vector3(),run:false};
const fxOn=()=>SET.fx===true&&MG2&&FX.err<3;
const fxV=k=>+SET[k]||0;
/* voimakkuus liukuu uuteen arvoon (ei hyppyä asetusta vaihtaessa); valinta (sävy, tyyli) häipyy pois ja uusi tulee tilalle */
function fxA(k,L,dt){const t=L[fxV(k)]||0,o=FX.k[k];FX.k[k]=o==null||!FX.has?t:Math.abs(o-t)<.002?t:lerp(o,t,kExp(5,dt));return FX.k[k];}
function fxSw(k,dt){const t=fxV(k),s=FX.sw[k]||(FX.sw[k]={v:t,k:1});if(!FX.has){s.v=t;s.k=1;}else if(s.v!==t){s.k-=dt*4;if(s.k<=0){s.k=0;s.v=t;}}else s.k=Math.min(1,s.k+dt*3);return s.v>0;}
function fxMats(){if(FX.M)return FX.M;gigaMats();const T=()=>({value:null}),N=(v=0)=>({value:v}),V=()=>({value:new THREE.Vector2()}),mk=(f,u,v)=>new THREE.ShaderMaterial({vertexShader:v||GQ_V,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false,fog:false,toneMapped:false});
  const Z='uniform sampler2D tD;uniform float uN,uF;float zAt(vec2 u){float d=texture2D(tD,u).r;return uN*uF/(uF-d*(uF-uN));}',R='float rnd(vec2 p){return fract(52.9829*fract(dot(p,vec2(.06711056,.00583715))));}',L='float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}',
    /* tila: 1/z (tarkennus) ja kirkkaus 16 bitin tarkkuudella kahdessa kanavassa, jotta liuku toimii myös 8-bittisessä puskurissa */
    P='vec2 pk(float v){v=clamp(v,0.,.9999)*255.;return vec2(floor(v)/255.,fract(v));}float up(vec2 p){return (floor(p.x*255.+.5)+p.y)/255.;}';
  return FX.M={
   /* katseen kohta: keskeltä 9 näytettä oman hahmon takaa; kirkkaus 64 näytettä koko kuvasta, nopea ja hidas liuku (nopea estää vilkkumisen kameran kääntyessä) */
   st:mk(`varying vec2 vU;uniform sampler2D tC,tS;${Z}${L}${P}uniform float uPl,uKf,uKl,uKq,uAs;void main(){bool A=gl_FragCoord.x<1.;vec4 o=texture2D(tS,vec2(A?.25:.75,.5));if(!A){float l=0.;for(int i=0;i<64;i++){vec2 u=vec2(fract(float(i)*.618034+.13),(float(i)+.5)/64.);l+=min(lum(texture2D(tC,u).rgb),1.);}l/=64.;gl_FragColor=vec4(pk(mix(up(o.rg),l,uKq)),pk(mix(up(o.ba),l,uKl)));return;}
     float s=0.,w=0.;for(int i=0;i<9;i++){float a=float(i)*2.4,r=float(i)*.0026;float z=zAt(vec2(.5)+vec2(cos(a)/uAs,sin(a))*r);if(z<uPl+.7)continue;float k=1./(1.+float(i)*.35);s+=k/z;w+=k;}
     float f=w>0.?clamp(s/w,.0,.99):up(o.rg);gl_FragColor=vec4(pk(mix(up(o.rg),f,uKf)),0.,1.);}`,{tC:T(),tS:T(),tD:T(),uN:N(.1),uF:N(100),uPl:N(3),uKf:N(1),uKl:N(1),uKq:N(1),uAs:N(1)}),
   /* syväterävyys: sumennus kasvaa 1/z-erosta kuten linssissä, tarkennuksen ympärillä terävä alue. v4.71 käyttäjä: terävä vain katsottu kohta – ei erillistä terävää aluetta pelaajan etäisyydellä (maa jalkojen alla), lähipuoli sumenee vain 0,6 × (oma hahmo jää selväksi). Näyte lasketaan mukaan vain, jos se on itse sumea tai takana → terävä kohde ei vuoda taustaan */
   dof:mk(`varying vec2 vU;uniform sampler2D tC,tS;${Z}${R}${P}uniform float uPl,uA,uAs;uniform vec2 uPx;float f;float coc(float z){float a=abs(1./z-f)/(f+.045),k=smoothstep(.25,1.7,a)*(1./z<f?1.:.6);return clamp(k,0.,1.)*uA;}
     void main(){f=up(texture2D(tS,vec2(.25,.5)).rg);float z=zAt(vU),c=coc(z);vec4 m=texture2D(tC,vU);vec3 s=m.rgb;float w=1.;
     for(int i=0;i<40;i++){float t=(float(i)+.5)/40.,g=float(i)*2.39996,r=sqrt(t)*uA;vec2 u=vU+vec2(cos(g),sin(g))*r*uPx;float q=zAt(u),k=coc(q);k=q>z-.35?min(k,c):k;k=smoothstep(r-1.2,r+.4,k)*step(.35,max(c,k));s+=texture2D(tC,u).rgb*k;w+=k;}gl_FragColor=vec4(s/w,c/max(uA,.01));}`,{tC:T(),tS:T(),tD:T(),uN:N(.1),uF:N(100),uPl:N(3),uA:N(6),uAs:N(1),uPx:V()}),
   /* tasoitus: 8 näytettä kolmasosan säteellä, painona sumeus → pehmeä pinta ilman kuviota, terävät kohdat eivät muutu */
   dof2:mk(`varying vec2 vU;uniform sampler2D tC;uniform vec2 uPx;uniform float uA;void main(){vec4 m=texture2D(tC,vU);vec3 s=m.rgb;float w=1.;for(int i=0;i<8;i++){float g=float(i)*.7854+.3;vec4 q=texture2D(tC,vU+vec2(cos(g),sin(g))*uPx*uA*m.a*.3);float k=min(q.a/max(m.a,.02),1.)*step(.02,m.a);s+=q.rgb*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`,{tC:T(),uPx:V(),uA:N(6)}),
   /* liikesumennus kameran liikkeestä (syvyys → edellisen ruudun paikka); oma hahmo ja kädet jätetään pois */
   mb:mk(`varying vec2 vU;uniform sampler2D tC;${Z}${R}uniform mat4 uI,uP0;uniform float uK,uPl;void main(){float d=texture2D(tD,vU).r,z=zAt(vU);vec4 w=uI*vec4(vec3(vU,d)*2.-1.,1.);w/=w.w;vec4 q=uP0*w;vec2 v=(vU-(q.xy/q.w*.5+.5))*uK*smoothstep(.5,1.4,z-uPl);float l=length(v);if(q.w<=0.||l<.0006){gl_FragColor=texture2D(tC,vU);return;}v*=min(1.,.03/l);
     float o=rnd(gl_FragCoord.xy)-.5;vec3 s=vec3(0.);float n=0.;for(int i=0;i<10;i++){vec2 u=vU+v*((float(i)+o+.5)/10.-.5);float k=step(uPl+.6,zAt(u));k=max(k,i==5?.05:0.);s+=texture2D(tC,u).rgb*k;n+=k;}gl_FragColor=vec4(s/n,1.);}`,{tC:T(),tD:T(),uN:N(.1),uF:N(100),uPl:N(3),uK:N(0),uI:{value:FX.iv},uP0:{value:FX.pv}}),
   /* taidetyylit: 1 piirros (ääriviiva syvyydestä vain tummentaa ja häipyy sumuun, värit portaittain), 2 maalaus (siveltimenvedot, Kuwahara), 3 pikselit */
   sty:mk(`varying vec2 vU;uniform sampler2D tC;${Z}${L}uniform vec2 uPx,uFg;uniform float uS,uH,uK;vec3 g(vec2 u){return texture2D(tC,u).rgb;}
     vec4 kw(vec2 a){vec3 m=vec3(0.),q=vec3(0.);for(int j=0;j<4;j++)for(int i=0;i<4;i++){vec3 c=g(vU+(a*vec2(float(i),float(j)))*uPx*uH);m+=c;q+=c*c;}m/=16.;q=abs(q/16.-m*m);return vec4(m,q.r+q.g+q.b);}
     void main(){vec3 c=g(vU),c0=c;if(uS<1.5){float z=zAt(vU),e=0.;vec2 p=uPx*uH;e=abs(1./zAt(vU+vec2(p.x,0.))+1./zAt(vU-vec2(p.x,0.))-2./z)+abs(1./zAt(vU+vec2(0.,p.y))+1./zAt(vU-vec2(0.,p.y))-2./z);e=smoothstep(.05,.16,e*z)*(1.-smoothstep(uFg.x*.6,uFg.x+(uFg.y-uFg.x)*.5,z))*(1.-smoothstep(35.,60.,z));
       float l=lum(c),q=l*9.,b=(floor(q)+smoothstep(.35,.65,fract(q)))/9.;c*=mix(1.,min(b/max(l,.001),1.15),smoothstep(.08,.2,l));c*=1.-e*.85;}
      else if(uS<2.5){vec4 b=kw(vec2(1.,1.)),k=kw(vec2(-1.,1.));if(k.a<b.a)b=k;k=kw(vec2(1.,-1.));if(k.a<b.a)b=k;k=kw(vec2(-1.,-1.));if(k.a<b.a)b=k;c=b.rgb;}
      else{vec2 n=vec2(uPx.y/uPx.x,1.)*270.,u=(floor(vU*n)+.5)/n,o=.25/n;c=(g(u+o)+g(u-o)+g(u+vec2(o.x,-o.y))+g(u+vec2(-o.x,o.y)))*.25;c=floor(c*31.+.5)/31.;}
      gl_FragColor=vec4(mix(c0,c,uK),1.);}`,{tC:T(),tD:T(),uN:N(.1),uF:N(100),uPx:V(),uFg:V(),uK:N(1),uS:N(1),uH:N(1)}),
   end:mk(`varying vec2 vU;uniform sampler2D tC,tB,tS;${R}${L}${P}uniform vec2 uPx;uniform float uEd,uEy,uBl,uWet,uUw,uTo,uSh,uGr,uT,uAs,uToK;
     float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
     /* v4.77 käyttäjä: "liian kuvioista ja toistuvaa, enemmän filmirakeen näköinen, ei rasittava": 24 filmiruutua sekunnissa, jokaisella oma satunnainen kenttä, suunta ja kohta (mikään kuvio ei toistu eikä liu'u).
        Pehmeät rakeet kahdessa koossa näytön korkeuden mukaan, aavistus väriä, vahvin varjoissa ja keskisävyissä, melkein pois kirkkaassa. */
     float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
     float gn(vec2 p,float t){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h3(vec3(i,t)),h3(vec3(i+vec2(1.,0.),t)),f.x),mix(h3(vec3(i+vec2(0.,1.),t)),h3(vec3(i+vec2(1.),t)),f.x),f.y)-.5;}
     vec3 grain(vec2 p,float l){float t=floor(uT*24.),a=h3(vec3(t,7.,3.))*6.2832,z=max(1.,1./uPx.y/800.);p=mat2(cos(a),sin(a),-sin(a),cos(a))*(p/z)+vec2(h3(vec3(t,1.,9.)),h3(vec3(t,5.,2.)))*517.+2000.;
       float n=gn(p/1.3,t),m=gn(p/2.7+41.,t+.5);return (vec3(n*.8+m*.5)+vec3(m,-m,n)*.12)*.075*smoothstep(0.,.1,l)*mix(1.,.3,smoothstep(.3,.95,l));}
     /* v4.79 käyttäjä: rakeen määrä pimeyden mukaan – pimeässä kuten ennen, valoisassa paikassa selvästi vähemmän. Koko kuvan kirkkaus liukuu (tS), joten määrä ei hypi */
     float grK(){return mix(1.,.35,smoothstep(.14,.46,up(texture2D(tS,vec2(.75,.5)).ba)));}
     vec2 drop(vec2 u,float n,float sl){vec2 p=u*vec2(uAs,1.)*n;p.y+=uT*sl;vec2 i=floor(p),f=fract(p)-.5;float a=h1(i),b=h1(i+7.3),t=fract(uT*(.1+.12*b)+a);vec2 d=f-vec2(a-.5,b-.5)*.5;d.y*=.8;float r=(.1+.16*b)*(1.-t*t)*smoothstep(0.,.12,t)*smoothstep(0.,.12,uWet*.55-h1(i+3.1)),l=length(d);return d*vec2(-1./uAs,-1.)*2.6/n*smoothstep(r,r*.72,l)*step(.001,r);}
     void main(){vec2 q=vU-.5,u=vU;float e2=dot(q*vec2(1.,.85),q*vec2(1.,.85)),cen=smoothstep(.004,.04,e2);
      if(uUw>0.)u+=vec2(sin(vU.y*17.+uT*1.7)+sin(vU.y*31.-uT*1.1)*.5,cos(vU.x*15.+uT*1.4))*.0026*uUw*cen;if(uWet>.01)u+=(drop(vU,4.5,.05)+drop(vU+.37,9.,.14))*cen;u=clamp(u,uPx*.5,1.-uPx*.5);
      vec3 c=texture2D(tC,u).rgb;float ed=smoothstep(.09,.42,e2)*uEd;
      if(ed>.004){vec2 k=q*ed*.0045;vec3 s=vec3(0.);for(int i=0;i<10;i++){float g=float(i)*2.4,r=sqrt((float(i)+.5)/10.)*ed*5.5;vec2 o=u+vec2(cos(g),sin(g))*r*uPx*max(1.,1./(uPx.y*1080.));s+=vec3(texture2D(tC,o+k).r,texture2D(tC,o).g,texture2D(tC,o-k).b);}c=s/10.;}
      if(uSh>0.){vec3 a=texture2D(tC,u+vec2(uPx.x,0.)).rgb,b=texture2D(tC,u-vec2(uPx.x,0.)).rgb,d=texture2D(tC,u+vec2(0.,uPx.y)).rgb,g=texture2D(tC,u-vec2(0.,uPx.y)).rgb,mn=min(min(a,b),min(d,g)),mx=max(max(a,b),max(d,g));c=clamp(c+(c-(a+b+d+g)*.25)*uSh*(1.-ed),min(mn,c),max(mx,c));}
      if(uBl>0.)c+=texture2D(tB,u).rgb*uBl*(1.-c*.6);float L0=lum(c);
      if(uEy>.003){vec4 e=texture2D(tS,vec2(.75,.5));float ad=up(e.ba),l=up(e.rg),r=clamp((l+.08)/(ad+.08),.45,2.2);c*=mix(1.,r>1.?mix(1.,min(r,1.7),smoothstep(.08,.4,L0)):mix(1.,r,.75),uEy);}
      if(uTo>.5){float l=lum(c);vec3 c0=c;if(uTo<1.5){vec3 t=mix(vec3(.82,1.,1.12),vec3(1.12,1.,.84),smoothstep(.1,.65,l));c=mix(vec3(l),c,1.08)*t;c=mix(c,c*c*(3.-2.*c),.35);}else if(uTo<2.5)c*=vec3(1.1,1.,.8);else if(uTo<3.5)c=mix(vec3(l),c,.78)*vec3(.88,1.,1.14);else if(uTo<4.5)c=mix(vec3(l)*vec3(1.12,.98,.74),c,.32);else{c=vec3(l);c=mix(c,c*c*(3.-2.*c),.3);}c=mix(c0,c,uToK);}
      c*=1.-e2*(.55*uEd);if(uTo>3.5&&uTo<4.5)c*=1.-e2*.7*uToK;
      float dk=mix(min(1.,L0/max(lum(c),.0001)),1.,smoothstep(.12,.35,L0));c*=dk;   /* pimeä ei vaalene missään sävyssä */
      if(uGr>0.)c+=grain(vU/uPx,lum(c))*uGr*grK();   /* v4.77 filmirae */
      gl_FragColor=vec4(clamp(c+(rnd(gl_FragCoord.xy)-.5)/255.,0.,1.),1.);}`,{tC:T(),tB:T(),tS:T(),uPx:V(),uEd:N(),uEy:N(),uBl:N(),uWet:N(),uUw:N(),uTo:N(),uSh:N(),uGr:N(),uT:N(),uToK:N(1),uAs:N(1)})};}
function fxFree(){const R=FX.rt;FX.has=false;if(!R)return;for(const t of [R.s,R.a,R.b,R.t0,R.t1,...R.dn,...R.up])if(t)t.dispose();if(R.d)R.d.dispose();FX.rt=null;}
/* omat puskurit; kohtauksen puskuri (syvyys + stencil) vain ilman Giga-grafiikkaa */
function fxRT(w,h,own){const R0=FX.rt;if(R0&&FX.w===w&&FX.h===h&&!!R0.s===own)return R0;fxFree();FX.w=w;FX.h=h;const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type:THREE.UnsignedByteType,depthBuffer:false,stencilBuffer:false},mk=(a,b,x)=>new THREE.WebGLRenderTarget(Math.max(1,a|0),Math.max(1,b|0),Object.assign({},o,x||{}));
  const R={s:null,d:null,a:mk(w,h),b:mk(w,h),t0:mk(2,1,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),t1:mk(2,1,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),dn:[],up:[]};
  if(own){const d=R.d=new THREE.DepthTexture(w,h,THREE.UnsignedInt248Type);d.format=THREE.DepthStencilFormat;d.minFilter=d.magFilter=THREE.NearestFilter;R.s=mk(w,h,{depthBuffer:true,stencilBuffer:true});R.s.depthTexture=d;for(let i=1;i<=5;i++){R.dn.push(mk(w>>i,h>>i));if(i<5)R.up.push(mk(w>>i,h>>i));}}return FX.rt=R;}
/* Giga-grafiikan viimeinen vaihe piirtää tähän, kun efektit ovat päällä (mega.js) */
function fxTarget(w,h){return fxOn()?fxRT(w,h,false).a:null;}
/* ilman Giga-grafiikkaa: koko kohtaus omaan puskuriin, reunojen pehmennys ja efektit. true = kuva on piirretty */
function fxRender(){if(!fxOn()){if(FX.rt)fxFree();return false;}const G=gigaMats(),ac=renderer.autoClear;renderer.getDrawingBufferSize(_gz);const w=_gz.x|0,h=_gz.y|0;if(w<8||h<8)return false;
  try{fxMats();const R=fxRT(w,h,true);renderer.setRenderTarget(R.s);renderer.clear();renderer.render(scene,camera);
    if(sunDisc.visible&&!P.inDun){G.copy.uniforms.tC.value=R.s.texture;gigaPass(G.copy,null);try{raysPeek();}catch(e){}}
    G.fxaa.uniforms.tC.value=R.s.texture;G.fxaa.uniforms.uPx.value.set(1/w,1/h);gigaPass(G.fxaa,R.a);let bl=null;
    if(fxV('fxBloom')){let src=R.s;for(let i=0;i<5;i++){const u=G.down.uniforms;u.tC.value=src.texture;u.uPx.value.set(1/src.width,1/src.height);u.uTh.value=i?0:.84;gigaPass(G.down,R.dn[i]);src=R.dn[i];}
      for(let i=3;i>=0;i--){const u=G.up.uniforms;u.tC.value=src.texture;u.tA.value=R.dn[i].texture;u.uPx.value.set(1/src.width,1/src.height);gigaPass(G.up,R.up[i]);src=R.up[i];}bl=src.texture;}
    fxPost(R.d,bl);return true;}
  catch(e){fxFail(e);return false;}finally{renderer.setRenderTarget(null);renderer.autoClear=ac;}}
function fxFail(e){console.error(e);if(++FX.err>2){SET.fx=false;saveSet();fxFree();msg('Shader-efektit eivät toimi tällä koneella. Ne laitettiin pois.');}}
/* efektit puskurista FX.rt.a ruudulle; D = kohtauksen syvyys, bl = hehku tai null */
function fxPost(D,bl){const M=fxMats(),R=FX.rt,w=FX.w,h=FX.h,now=performance.now(),dt=clamp((now-FX.t0)/1000,.001,.1),n=camera.near,f=camera.far,as=w/h,px=h/1080,first=!FX.has;FX.t0=now;
  const pl=Math.hypot(camera.position.x-P.pos.x,camera.position.y-P.pos.y-1.2,camera.position.z-P.pos.z),Zs=m=>{const u=m.uniforms;u.tD.value=D;u.uN.value=n;u.uF.value=f;if(u.uPl)u.uPl.value=pl;if(u.uPx)u.uPx.value.set(1/w,1/h);if(u.uAs)u.uAs.value=as;return u;};
  let cur=R.a,oth=R.b;const go=m=>{m.uniforms.tC.value=cur.texture;gigaPass(m,oth);const c=cur;cur=oth;oth=c;};
  if(fxV('fxDof')||fxV('fxEye')||fxV('fxGrain')||(FX.k.fxDof||0)>.05||(FX.k.fxEye||0)>.003||(FX.k.fxGrain||0)>.003){const u=Zs(M.st),s0=FX.st?R.t1:R.t0,s1=FX.st?R.t0:R.t1;u.tC.value=cur.texture;u.tS.value=s0.texture;u.uKf.value=first?1:kExp(2.6,dt);u.uKq.value=first?1:kExp(4,dt);u.uKl.value=first?1:kExp(.9,dt);gigaPass(M.st,s1);FX.st^=1;M.dof.uniforms.tS.value=M.end.uniforms.tS.value=s1.texture;}
  const uw=typeof CAM_UW==='number'&&!P.inDun?CAM_UW:0;
  FX.uw=lerp(FX.uw,uw>0?1:0,kExp(5,dt));const A=fxA('fxDof',[0,1.4,2.4,3.8,6],dt)*(1-FX.uw)*px;
  if(A>.4){const u=Zs(M.dof);u.uA.value=A;go(M.dof);const q=M.dof2.uniforms;q.uPx.value.set(1/w,1/h);q.uA.value=A;go(M.dof2);}
  camera.updateMatrixWorld();FX.vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  if(fxV('fxMb')){const mv=FX.pc.distanceTo(camera.position);if(!first&&FX.run&&mv<3){FX.iv.copy(FX.vp).invert();const u=Zs(M.mb);u.uK.value=fxA('fxMb',[0,.55,1.1],dt)*Math.min(1.5,1/60/dt);go(M.mb);}FX.run=true;}else FX.run=false;
  FX.pv.copy(FX.vp);FX.pc.copy(camera.position);
  if(fxSw('fxStyle',dt)){const u=Zs(M.sty);u.uS.value=FX.sw.fxStyle.v;u.uK.value=FX.sw.fxStyle.k;u.uH.value=Math.max(1,px*1.4);u.uFg.value.set(scene.fog?scene.fog.near:1e4,scene.fog?scene.fog.far:2e4);go(M.sty);}
  /* linssi kastuu sateessa ja vedestä noustessa, kuivuu itsestään */
  if(fxV('fxLens')){if(FX.uwO>.05&&uw<=.0)FX.wet=1;FX.uwO=uw;const cp=camera.position,rn=P.inDun||typeof wRain==='undefined'||coverH(cp.x,cp.z)>cp.y?0:clamp(seaR(),0,1)*.75;FX.wet=lerp(FX.wet,uw>0?0:rn,kExp(uw>0?8:rn>FX.wet?.5:.45,dt));}else FX.wet=lerp(FX.wet,0,kExp(4,dt));
  const u=M.end.uniforms;u.uPx.value.set(1/w,1/h);u.uAs.value=as;u.tB.value=bl;const b=fxA('fxBloom',[0,.3,.6],dt);u.uBl.value=bl?b:0;u.uEd.value=fxA('fxEdge',[0,.6,1.15],dt);u.uEy.value=fxA('fxEye',[0,1],dt);u.uWet.value=FX.wet<.01?0:FX.wet;u.uUw.value=fxV('fxLens')&&FX.uw>.01?FX.uw:0;u.uTo.value=fxSw('fxTone',dt)?FX.sw.fxTone.v:0;u.uToK.value=FX.sw.fxTone.k;u.uSh.value=fxA('fxSharp',[0,.45,.95],dt);u.uGr.value=fxA('fxGrain',[0,1],dt);u.uT.value=now/1000%1000;u.tC.value=cur.texture;gigaPass(M.end,null);FX.has=true;}

/* ================= ASETUKSET (valikko: megamenu.js fxHTML / megaBind) ================= */
function fxSet(k,v){if(k==='fx'){SET.fx=!!v;FX.err=0;if(!SET.fx)fxFree();}else if(FX_ROWS.some(r=>r[0]===k&&r[2].some(o=>o[0]===+v)))SET[k]=+v;else return;saveSet();gfxChanged();if(typeof pause3dDirty!=='undefined')pause3dDirty=true;}
