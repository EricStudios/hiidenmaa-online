/* Hiidenmaa – collision.js
   Törmäysruudukko: laatikot ja ympyrät, maan korkeus, kattojen tarkistus */
'use strict';

/* ---------------- COLLISION GRID ---------------- */
const CELL=8, CG=new Map();
const ck=(cx,cz)=>(cx+600)*2000+(cz+600);
function gridAdd(c){const x0=Math.floor(c.minX/CELL),x1=Math.floor(c.maxX/CELL),z0=Math.floor(c.minZ/CELL),z1=Math.floor(c.maxZ/CELL);c.cells=[];for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const k=ck(x,z);let a=CG.get(k);if(!a){a=[];CG.set(k,a);}a.push(c);c.cells.push(k);}}
function gridRemove(c){for(const k of c.cells||[]){const a=CG.get(k);if(a){const i=a.indexOf(c);if(i>=0)a.splice(i,1);}}c.cells=[];}
let qid=0;
function gridQuery(x,z,r,out){out.length=0;qid++;const x0=Math.floor((x-r)/CELL),x1=Math.floor((x+r)/CELL),z0=Math.floor((z-r)/CELL),z1=Math.floor((z+r)/CELL);for(let gx=x0;gx<=x1;gx++)for(let gz=z0;gz<=z1;gz++){const a=CG.get(ck(gx,gz));if(a)for(const c of a){if(c.q!==qid&&!c.off){c.q=qid;out.push(c);}}}return out;}
function addCircle(x,z,r,y0,y1,owner){const c={t:'c',x,z,r,minX:x-r,maxX:x+r,minZ:z-r,maxZ:z+r,minY:y0,maxY:y1,owner};gridAdd(c);return c;}
function addBox(minX,minY,minZ,maxX,maxY,maxZ,owner){const c={t:'b',minX,minY,minZ,maxX,maxY,maxZ,owner};gridAdd(c);return c;}
const STEPUP=.55, _cl=[];
/* ---------- v4.93 OSUMAMUOTO = NÄKYVÄ MUOTO (käyttäjä: jalat menivät kiven läpi; ei saa riippua grafiikasta – KORJAUKSET 384) ----------
   c.sh (kivet ja malmisuonet, resources.js nodeShape): kiven todellinen muoto taulukkona – säde suunnan (RS_N kulmaa) ja korkeuden (s.H tasoa) mukaan, laskettu aina PERUSMALLISTA (NGEO),
     samalla matriisilla kuin piirto (koko, kierto, kallistus rinteeseen). Ei lue grafiikka-asetuksia: isäntä, vieras ja jokainen laatutaso saavat saman pinnan. Mega ja Giga sovittavat kuvansa tähän (mega.js mgRocks).
   c.o (vinot kiinteät kivet ja muurit, landmarks.js stoneBox): laatikko omassa kulmassaan. min/max on yhä koko ala (ruudukko ja karkea tarkistus) – ennen osuma oli koko tuo ala, siis näkymätön seinä kulmissa.
   c.thru (kaadetut tukit, leirin taljateline) = kiinteä, mutta näköyhteys, kamera ja lyönti kulkevat läpi kuten puista ja kivistä (pointBlocked ilman circ-ehtoa, mobrules.js sightBlocked).
   UUSI OSUMATARKISTUS: ympyrälle colR (ei c.r), laatikolle boxNear (ei suora clamp). */
const RS_N=48,_bn={x:0,z:0};
/* säde suuntaan (dx,dz) korkeusvälillä y0–y1; 0 = tällä korkeudella ei ole kiveä. Tavallinen ympyrä: c.r */
function colR(c,dx,dz,y0,y1){const s=c.sh;if(!s)return c.r;if(!s.T)nodeShape(c);const H=s.H,T=s.T;let k0=(y0-s.y0)/s.dy,k1=(y1-s.y0)/s.dy;if(k1<0||k0>H-1)return 0;if(k0<0)k0=0;if(k1>H-1)k1=H-1;
  let a=Math.atan2(dz,dx)*(RS_N/TAU);if(a<0)a+=RS_N;let i=Math.floor(a);const f=a-i;i%=RS_N;const p=i*H,q=((i+1)%RS_N)*H;let r=0;
  for(let e=0;e<2;e++){const k=e?k1:k0,j=Math.min(H-2,Math.floor(k)),u=k-j,v=(T[p+j]*(1-u)+T[p+j+1]*u)*(1-f)+(T[q+j]*(1-u)+T[q+j+1]*u)*f;if(v>r)r=v;}
  for(let k=Math.ceil(k0);k<=k1;k++){const v=T[p+k]*(1-f)+T[q+k]*f;if(v>r)r=v;}return r;}
/* kiven yläpinnan korkeus kohdassa (dx,dz) keskeltä, −Infinity = ei kiveä */
function colTop(c,dx,dz){const s=c.sh;if(!s.T)nodeShape(c);const H=s.H,T=s.T,d=Math.hypot(dx,dz);if(d>c.r)return -Infinity;let a=Math.atan2(dz,dx)*(RS_N/TAU);if(a<0)a+=RS_N;let i=Math.floor(a);const f=a-i;i%=RS_N;const p=i*H,q=((i+1)%RS_N)*H;let up=0;
  for(let k=H-1;k>=0;k--){const v=T[p+k]*(1-f)+T[q+k]*f;if(v>=d&&v>0){const t=s.y0+s.dy*(k===H-1?k:k+(v-d)/Math.max(1e-6,v-up));return Math.min(t,Math.max(shTop(s.V,dx,dz),t-COL_DIP));}up=v;}return -Infinity;}
/* pinta suoraan kolmioista: säde-taulukko täyttää kuopat (jalat leijuivat kuopan päällä enintään 0,7 m). Enintään COL_DIP alemmas, ettei kuopan reuna (yli STEPUP) työnnä seisojaa ulos kivestä */
const COL_DIP=.45;
function shTop(V,x,z){let y=-Infinity;for(let t=0;t<V.length;t+=9){const ax=V[t]-x,az=V[t+2]-z,bx=V[t+3]-x,bz=V[t+5]-z,cx=V[t+6]-x,cz=V[t+8]-z;if(ax>0&&bx>0&&cx>0||ax<0&&bx<0&&cx<0||az>0&&bz>0&&cz>0||az<0&&bz<0&&cz<0)continue;
  const u=bx*cz-bz*cx,v=cx*az-cz*ax,w=ax*bz-az*bx;if((u<0||v<0||w<0)&&(u>0||v>0||w>0))continue;const S=u+v+w;if(Math.abs(S)<1e-9)continue;const h=(V[t+1]*u+V[t+4]*v+V[t+7]*w)/S;if(h>y)y=h;}return y;}
/* laatikon lähin piste → _bn (sisällä: piste itse) */
function boxNear(c,x,z){const o=c.o;if(!o){_bn.x=clamp(x,c.minX,c.maxX);_bn.z=clamp(z,c.minZ,c.maxZ);return _bn;}
  const dx=x-o.x,dz=z-o.z,lx=clamp(dx*o.c-dz*o.s,-o.w,o.w),lz=clamp(dx*o.s+dz*o.c,-o.d,o.d);_bn.x=o.x+lx*o.c+lz*o.s;_bn.z=o.z-lx*o.s+lz*o.c;return _bn;}
/* laatikon sisällä: lyhin tie ulos → _bn = suunta (yksikkö), palauttaa matkan reunaan */
function boxOut(c,x,z){const o=c.o;let l,r,b,f;if(o){const dx=x-o.x,dz=z-o.z,lx=dx*o.c-dz*o.s,lz=dx*o.s+dz*o.c;l=lx+o.w;r=o.w-lx;b=lz+o.d;f=o.d-lz;}else{l=x-c.minX;r=c.maxX-x;b=z-c.minZ;f=c.maxZ-z;}
  if(c.thru===2)b=f=1e9;   /* tukin pala: ulos vain sivulle, ei viereisen palan sisään */
  const m=Math.min(l,r,b,f),ux=m===l?-1:m===r?1:0,uz=ux?0:m===b?-1:1;if(o){_bn.x=ux*o.c+uz*o.s;_bn.z=-ux*o.s+uz*o.c;}else{_bn.x=ux;_bn.z=uz;}return m;}
/* piste laatikossa, reuna laajennettuna e */
function boxIn(c,x,z,e){if(!(x>c.minX-e&&x<c.maxX+e&&z>c.minZ-e&&z<c.maxZ+e))return false;const o=c.o;if(!o)return true;const dx=x-o.x,dz=z-o.z;return Math.abs(dx*o.c-dz*o.s)<o.w+e&&Math.abs(dx*o.s+dz*o.c)<o.d+e;}
/* laatikko (addBox) kulmaan ry: w × d ovat laatikon omat mitat, keskipiste x, z */
function boxTurn(c,x,z,w,d,ry){const q=Math.abs(Math.sin(2*ry));if(q>1e-3)c.o={x,z,w:w/2,d:d/2,c:Math.cos(ry),s:Math.sin(ry)};return c;}
/* vino tai suora laatikko c ja rakennusosan ala b päällekkäin, kun sallitaan e metriä limitystä (rakentaminen) */
function boxOver(c,b,e){if(!(c.minX<b.maxX-e&&c.maxX>b.minX+e&&c.minZ<b.maxZ-e&&c.maxZ>b.minZ+e))return false;const o=c.o;if(!o)return true;const dx=(b.minX+b.maxX)/2-o.x,dz=(b.minZ+b.maxZ)/2-o.z,hx=(b.maxX-b.minX)/2-e,hz=(b.maxZ-b.minZ)/2-e,C=Math.abs(o.c),S=Math.abs(o.s);
  return Math.abs(dx*o.c-dz*o.s)<o.w+hx*C+hz*S&&Math.abs(dx*o.s+dz*o.c)<o.d+hx*S+hz*C;}
const COL_5X=[0,1,-1,0,0],COL_5Z=[0,0,0,1,-1];
function groundAt(x,z,r,feet){
  let g=terrainH(x,z);
  gridQuery(x,z,r+.1,_cl);
  for(const c of _cl){if(c.sh){if(c.maxY<=g)continue;const e=r*.35,n=e<.03?1:5;for(let i=0;i<n;i++){const y=colTop(c,x+COL_5X[i]*e-c.x,z+COL_5Z[i]*e-c.z);if(y>g&&y<=feet+STEPUP+.01)g=y;}continue;}   /* v4.93 kiven oma pinta */
    if(c.t==='c'&&c.ground){if(c.off||c.maxY>feet+STEPUP+.01||c.maxY<=g)continue;const d2=dist2(x,z,c.x,c.z),rr=c.r*(c.gr||1)+r*.35;if(d2<rr*rr){const gy=c.maxY-(c.dr?c.dr*Math.min(1,d2/(c.r*c.r)):0);if(gy>g)g=gy;}continue;}   // v2.04: ympyrä lattiana (linnakkeen muurin harja); v2.63 kivet (gr = kantava osuus säteestä, dr = pinnan lasku reunalle), tynnyrit
    if(c.t!=='b'||c.noGround)continue;if(c.maxY>feet+STEPUP+.01)continue;
    if(c.maxY>g){boxNear(c,x,z);if(dist2(x,z,_bn.x,_bn.z)<(r*.7)**2)g=c.maxY;}}
  return g;
}
/* v2.98 teltta: 'crouch'-laatikko on matala sisäkatto (seisova pelaaja ei mahdu, kyykyssä mahtuu). COL_CROUCH asetetaan pelaajan
   törmäyksen ajaksi (player.js). tentCeil = onko pelaajan kohdalla tällainen katto (pakotettu kyykky, olennot eivät näe, ei hyppyä). */
let COL_CROUCH=false;
function tentCeil(x,z,feet){gridQuery(x,z,.4,_cl);for(const c of _cl)if(c.crouchOk&&x>c.minX-.05&&x<c.maxX+.05&&z>c.minZ-.05&&z<c.maxZ+.05&&c.minY>feet+.6&&c.minY<feet+1.85){
    const o=c.owner;if(o&&o.t==='teltta'){const a=o.rot*Math.PI/4,dx=x-o.x,dz=z-o.z,lx=dx*Math.cos(a)-dz*Math.sin(a),lz=dx*Math.sin(a)+dz*Math.cos(a);if(Math.abs(lx)>TENT_IN+.05||Math.abs(lz)>TENT.L/2+.05)continue;}   // tarkka: teltan omissa koordinaateissa (vinossa laatikot ovat isompia)
    return c;}return null;}
function collideXZ(p,r,h,feet,hitList){
  gridQuery(p.x,p.z,r+1.5,_cl);
  for(const c of _cl){
    if(c.crouchOk&&COL_CROUCH)continue;   // v2.98 teltan matala katto: kyykyssä mahtuu alle
    if(c.maxY<=feet+STEPUP||c.minY>=feet+h)continue;
    if(c.t==='c'){const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz);let m=r+c.r;if(d<m&&d>1e-5){if(c.sh){m=colR(c,dx,dz,feet+STEPUP,feet+h);if(!m||d>=(m+=r))continue;}p.x+=dx/d*(m-d);p.z+=dz/d*(m-d);if(hitList)hitList.push(c);}}
    else{boxNear(c,p.x,p.z);const dx=p.x-_bn.x,dz=p.z-_bn.z,d2=dx*dx+dz*dz;
      if(d2<r*r){if(hitList)hitList.push(c);
        if(d2>1e-8){const d=Math.sqrt(d2);p.x+=dx/d*(r-d);p.z+=dz/d*(r-d);}
        else if(c.o){const m=boxOut(c,p.x,p.z)+r;p.x+=_bn.x*m;p.z+=_bn.z*m;}
        else{const l=p.x-c.minX,rr=c.maxX-p.x,b=p.z-c.minZ,f=c.maxZ-p.z,mn=Math.min(l,rr,b,f);if(mn===l)p.x=c.minX-r;else if(mn===rr)p.x=c.maxX+r;else if(mn===b)p.z=c.minZ-r;else p.z=c.maxZ+r;}}}
  }
}
function ceilingAt(x,z,r,head){let m=Infinity;gridQuery(x,z,r,_cl);for(const c of _cl){if(c.t!=='b'||c.crouchOk)continue;if(c.minY>=head-.3&&c.minY<m){boxNear(c,x,z);if(dist2(x,z,_bn.x,_bn.z)<r*r*.5)m=c.minY;}}return m;}
// Näköyhteys pisteestä A pisteeseen B: ei rakenteita välissä (päiden .4 m ohitetaan).
// doors=true: ovet (myös suljetut) estävät, esim. iskuissa. Ilman sitä ovet eivät estä näköyhteyttä.
function losClear(ax,ay,az,bx,by,bz,doors){const dx=bx-ax,dy=by-ay,dz=bz-az,L=Math.hypot(dx,dy,dz);
  for(let t=.4;t<L-.4;t+=.3){const k=t/L;if(pointBlocked(ax+dx*k,ay+dy*k,az+dz*k,doors,false,true))return false;}return true;}   // v2.07: lasi ei estä näkemistä
/* v4.14 PUDOTETUT ESINEET JA ULOTTUMA (käyttäjä 12.12.: esine ei saa mennä seinän läpi, KORJAUKSET 165).
   dropHit = esineen (säde DROP_R) kohdalla on rakenne: laatikot (seinät, ovet, katot, kalusteet) ja ympyrät (puut, kivet). Avoin ovi on `off`.
   reachClear = käden ulottuma A → B: rakennetun osan laatikko (ei kohteen omaa `ex`) tai linnakkeen muuri estää; lasi estää, kyykkykatto ei. */
const DROP_R=.15,REACH_END=.3;
/* piste kiven sisällä (reuna laajennettuna e) */
function shIn(c,x,y,z,e){const dx=x-c.x,dz=z-c.z,m=colR(c,dx,dz,y-e*.5,y+e*.5);return m>0&&Math.hypot(dx,dz)<m+e;}
function dropHit(x,y,z,r){r=r??DROP_R;gridQuery(x,z,r+.1,_cl);for(const c of _cl){if(c.t==='c'){if(y>c.minY-.05&&y<c.maxY+.05&&(x-c.x)**2+(z-c.z)**2<(c.r+r)**2&&(!c.sh||shIn(c,x,y,z,r)))return true;continue;}
    if(y>c.minY-.05&&y<c.maxY+.05&&boxIn(c,x,z,r))return true;}return false;}
function reachClear(ax,ay,az,bx,by,bz,ex){const dx=bx-ax,dy=by-ay,dz=bz-az,L=Math.hypot(dx,dy,dz);
  for(let t=.25;t<L-REACH_END;t+=.12){const k=t/L,x=ax+dx*k,y=ay+dy*k,z=az+dz*k;gridQuery(x,z,.1,_cl);
    for(const c of _cl){if(c.t==='c'){if(c.lw&&y>c.minY&&y<c.maxY&&(x-c.x)**2+(z-c.z)**2<c.r*c.r)return false;continue;}
      const o=c.owner;if(c.crouchOk||!o||o===ex||!o.t||!PIECES[o.t])continue;if(x>c.minX&&x<c.maxX&&z>c.minZ&&z<c.maxZ&&y>c.minY&&y<c.maxY)return false;}}
  return true;}
/* v1.98: nuolen tarkka osuma – laatikot ilman 15 cm:n marginaalia (2 cm), ympyrät (puut, kivet, tukit) tarkalleen, suljetut ovet estävät (avoin ovi on `off`).
   Nuoli pysähtyy siihen pintaan, johon kärki osuu (ei seinän sisään eikä sen läpi; liike pilkotaan askeliin, ks. state.js arrowStep). */
function arrowBlocked(x,y,z){gridQuery(x,z,.1,_cl);for(const c of _cl){if(c.t==='c'){if(y>c.minY&&y<c.maxY&&(x-c.x)**2+(z-c.z)**2<c.r*c.r&&(!c.sh||shIn(c,x,y,z,0)))return true;continue;}
  if(c.t==='b'&&y>c.minY-.02&&y<c.maxY+.02&&boxIn(c,x,z,.02))return true;}return false;}
// v1.39 (lista 4, extra 1): circ = myös ympyräosumat (puut, kivet, tukit, linnakkeen muuri) – nuolet ja veripisarat eivät mene niiden läpi
function pointBlocked(x,y,z,doors,circ,seeThru){gridQuery(x,z,.2,_cl);for(const c of _cl){if(c.t==='c'){if(!circ&&!c.lw)continue;   /* v2.63 lw = linnakkeen muuri estää aina (näköyhteys) */if(y>c.minY&&y<c.maxY&&(x-c.x)**2+(z-c.z)**2<(c.r+.05)**2&&(!c.sh||shIn(c,x,y,z,.05)))return true;continue;}if(c.t!=='b'||(c.door&&!doors)||(seeThru&&c.glass)||(c.thru&&!circ))continue;if(y>c.minY-.15&&y<c.maxY+.15&&boxIn(c,x,z,.15))return true;}return false;}
