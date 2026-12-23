'use strict';
/* v4.57 LIITTYMISLINKKI JA QR-KOODI (käyttäjä 16.–17.12.: "QR-koodin haluan, jos on mahdollisuus ja toimii hienosti").
   - Linkki: pelin oma osoite + ?liity=KOODI. Avaus → Moninpeli-näkymä, koodi valmiina; jos nimi on jo asetettu, liitytään heti (isäntä paikalla,
     koodi voimassa, ei lukittu – muuten tavallinen selkeä syy). Parametri poistetaan osoiteriviltä heti, ettei uudelleenlataus liity uudestaan.
   - QR: oma kooderi (tavutila, virheenkorjaus M, versiot 1–10), ei ulkoisia tai maksullisia palveluja. Isäntäkortin oikeassa reunassa tummanruskea
     pergamentilla (kontrasti riittää puhelimen kameralle), napautus vaihtaa mustavalkoiseksi, Moninpeli-näkymään palatessa takaisin teemaan.
   - Rajoitus: linkki toimii vain, kun isäntä on pelissä (suora yhteys selaimesta toiseen); koodi on maailmakohtainen. */
const NETQ={bw:0,pend:'',t:0};
const QR_ECM=[null,[10,[[1,16]]],[16,[[1,28]]],[26,[[1,44]]],[18,[[2,32]]],[24,[[2,43]]],[16,[[4,27]]],[18,[[4,31]]],[22,[[2,38],[2,39]]],[22,[[3,36],[2,37]]],[26,[[4,43],[1,44]]]];
const QR_AL=[null,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
function qrMul(x,y){let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x;}return z&255;}
function qrDiv(n){const r=new Array(n).fill(0);r[n-1]=1;let root=1;for(let i=0;i<n;i++){for(let j=0;j<n;j++){r[j]=qrMul(r[j],root);if(j+1<n)r[j]^=r[j+1];}root=qrMul(root,2);}return r;}
function qrRem(data,dv){const r=new Array(dv.length).fill(0);for(const b of data){const f=b^r.shift();r.push(0);for(let i=0;i<dv.length;i++)r[i]^=qrMul(dv[i],f);}return r;}
function qrBytes(s){return Array.from(new TextEncoder().encode(String(s)));}
/* matriisi (true = tumma) tai null, jos teksti on liian pitkä (yli versio 10 / M = 213 tavua) */
function qrMake(text){const B=qrBytes(text);let v=1;
  for(;v<=10;v++){const E=QR_ECM[v],cap=E[1].reduce((a,g)=>a+g[0]*g[1],0);if(4+(v<10?8:16)+B.length*8<=cap*8)break;}if(v>10)return null;
  const E=QR_ECM[v],cap=E[1].reduce((a,g)=>a+g[0]*g[1],0),bits=[];const put=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push((x>>>i)&1);};
  put(4,4);put(B.length,v<10?8:16);for(const b of B)put(b,8);put(0,Math.min(4,cap*8-bits.length));while(bits.length%8)bits.push(0);
  const dat=[];for(let i=0;i<bits.length;i+=8){let b=0;for(let k=0;k<8;k++)b=b<<1|bits[i+k];dat.push(b);}for(let p=0;dat.length<cap;p++)dat.push(p%2?0x11:0xEC);
  const blocks=[];let o=0;for(const [n,len] of E[1])for(let k=0;k<n;k++){blocks.push(dat.slice(o,o+len));o+=len;}
  const dv=qrDiv(E[0]),ecc=blocks.map(b=>qrRem(b,dv)),cw=[],mx=Math.max(...blocks.map(b=>b.length));
  for(let i=0;i<mx;i++)for(const b of blocks)if(i<b.length)cw.push(b[i]);for(let i=0;i<E[0];i++)for(const e of ecc)cw.push(e[i]);
  const N=17+4*v,M=[],F=[];for(let y=0;y<N;y++){M.push(new Array(N).fill(false));F.push(new Array(N).fill(false));}
  const set=(x,y,d)=>{M[y][x]=!!d;F[y][x]=true;};
  for(let i=0;i<N;i++){set(6,i,i%2===0);set(i,6,i%2===0);}
  const fin=(cx,cy)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const x=cx+dx,y=cy+dy;if(x<0||y<0||x>=N||y>=N)continue;const d=Math.max(Math.abs(dx),Math.abs(dy));set(x,y,d!==2&&d!==4);}};
  fin(3,3);fin(N-4,3);fin(3,N-4);
  const A=QR_AL[v],L=A.length;for(let i=0;i<L;i++)for(let j=0;j<L;j++){if(i===0&&j===0||i===0&&j===L-1||i===L-1&&j===0)continue;
    for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(A[i]+dx,A[j]+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);}
  const fmt=mask=>{const d=0<<3|mask;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=((d<<10|r)^0x5412)>>>0,g=i=>(b>>>i)&1;
    for(let i=0;i<=5;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));
    for(let i=0;i<8;i++)set(N-1-i,8,g(i));for(let i=8;i<15;i++)set(8,N-15+i,g(i));set(8,N-8,1);};
  fmt(0);
  if(v>=7){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=v<<12|r;for(let i=0;i<18;i++){const c=(b>>>i)&1,a=N-11+i%3,bb=Math.floor(i/3);set(a,bb,c);set(bb,a,c);}}
  let k=0;for(let right=N-1;right>=1;right-=2){if(right===6)right=5;for(let vert=0;vert<N;vert++)for(let j=0;j<2;j++){const x=right-j,up=((right+1)&2)===0,y=up?N-1-vert:vert;
    if(!F[y][x]&&k<cw.length*8){M[y][x]=((cw[k>>>3]>>>(7-(k&7)))&1)===1;k++;}}}
  const mf=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
  const apply=m=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!F[y][x]&&mf[m](x,y))M[y][x]=!M[y][x];};
  let best=0,bp=Infinity;for(let m=0;m<8;m++){apply(m);fmt(m);const p=qrPen(M);if(p<bp){bp=p;best=m;}apply(m);}
  apply(best);fmt(best);return M;}
/* sakkopisteet maskin valintaan (ISO 18004: juoksut, 2×2, löytökuvion kaltaiset, tasapaino) */
function qrPen(M){const N=M.length;let p=0,dark=0;const row=(get)=>{let run=1;for(let i=1;i<N;i++){if(get(i)===get(i-1)){run++;if(run===5)p+=3;else if(run>5)p++;}else run=1;}
    const s=[];for(let i=0;i<N;i++)s.push(get(i)?1:0);const t=s.join('');let q=t.indexOf('1011101');while(q>=0){const a=t.slice(Math.max(0,q-4),q),b=t.slice(q+7,q+11);if(q<4||/^0000$/.test(a)||q+11>N||/^0000$/.test(b))p+=40;q=t.indexOf('1011101',q+1);}};
  for(let y=0;y<N;y++){row(i=>M[y][i]);row(i=>M[i][y]);for(let x=0;x<N;x++){if(M[y][x])dark++;if(x<N-1&&y<N-1){const c=M[y][x];if(M[y][x+1]===c&&M[y+1][x]===c&&M[y+1][x+1]===c)p+=3;}}}
  return p+10*Math.floor(Math.abs(dark*20/(N*N)-10));}
/* SVG: hiljainen reuna 4 moduulia.
   v4.58 käyttäjä: teeman koodi pyöristetyistä neliöistä, ruskea muste "leimattuna" pergamenttiin (musteen kuviointi + painauma, paperin syy,
   kuluneet reunat vain hiljaisella alueella – moduulien muoto ja paikka eivät muutu, joten lukeminen säilyy). bw = perinteinen terävä musta/valkoinen. */
function qrFinderD(x,y){const r=(X,Y,w,R)=>`M${X+R} ${Y}h${w-2*R}a${R} ${R} 0 0 1 ${R} ${R}v${w-2*R}a${R} ${R} 0 0 1 -${R} ${R}h-${w-2*R}a${R} ${R} 0 0 1 -${R} -${R}v-${w-2*R}a${R} ${R} 0 0 1 ${R} -${R}z`;
  return r(x,y,7,1.6)+r(x+1,y+1,5,1)+r(x+2,y+2,3,.8);}   /* evenodd: rengas + keskus */
function qrSvg(text,bw){const M=qrMake(text);if(!M)return '';const N=M.length,S=N+8;
  if(bw){let d='';for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(M[y][x])d+=`M${x+4} ${y+4}h1v1h-1z`;
    return `<svg class="qrB" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" shape-rendering="crispEdges" role="img" aria-label="QR-koodi liittymislinkkiin"><rect width="${S}" height="${S}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;}
  const inF=(x,y)=>x<7&&y<7||x>=N-7&&y<7||x<7&&y>=N-7;let d='';
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(M[y][x]&&!inF(x,y)){const X=x+4.04,Y=y+4.04;d+=`M${X+.26} ${Y}h.4a.26 .26 0 0 1 .26 .26v.4a.26 .26 0 0 1 -.26 .26h-.4a.26 .26 0 0 1 -.26 -.26v-.4a.26 .26 0 0 1 .26 -.26z`;}
  const f=qrFinderD(4,4)+qrFinderD(N-3,4)+qrFinderD(4,N-3),id='q'+(qrSvg.n=(qrSvg.n||0)+1);
  return `<svg class="qrT" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" role="img" aria-label="QR-koodi liittymislinkkiin"><defs>`
    +`<filter id="${id}p" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" seed="7" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="1.6"/></filter>`
    +`<filter id="${id}g"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .42  0 0 0 0 .3  0 0 0 0 .16  0 0 0 .22 -.04"/><feComposite in2="SourceGraphic" operator="in"/></filter>`
    +`<filter id="${id}i" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="3" result="n"/>`
    +`<feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -.45 1.2" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="ink"/>`
    +`<feGaussianBlur in="SourceAlpha" stdDeviation=".12" result="b"/><feOffset in="b" dx="-.1" dy="-.12" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="e"/>`
    +`<feFlood flood-color="#1e0d03" flood-opacity=".55"/><feComposite in2="e" operator="in" result="sh"/>`
    +`<feGaussianBlur in="SourceAlpha" stdDeviation=".22" result="b2"/><feOffset in="b2" dx=".08" dy=".1" result="o2"/><feComposite in="o2" in2="SourceAlpha" operator="out" result="e2"/>`
    +`<feFlood flood-color="#fff4d8" flood-opacity=".38"/><feComposite in2="e2" operator="in" result="hl"/><feMerge><feMergeNode in="hl"/><feMergeNode in="ink"/><feMergeNode in="sh"/></feMerge></filter></defs>`
    +`<rect x=".8" y=".8" width="${S-1.6}" height="${S-1.6}" rx="2.4" fill="#e4cf9f" filter="url(#${id}p)"/>`
    +`<rect x=".8" y=".8" width="${S-1.6}" height="${S-1.6}" rx="2.4" fill="#000" filter="url(#${id}g)"/>`
    +`<g fill="#55301a" filter="url(#${id}i)"><path d="${d}"/><path d="${f}" fill-rule="evenodd"/></g></svg>`;}

/* ---------------- liittymislinkki ---------------- */
function netJoinUrl(code){let u;try{u=new URL(location.href);}catch(e){return '';}u.hash='';const q=new URLSearchParams();
  for(const k of ['peerHost','peerPort','peerPath'])if(u.searchParams.get(k))q.set(k,u.searchParams.get(k));   /* oma yhteyspalvelin mukaan */
  q.set('liity',netCleanCode(code));u.search='?'+q.toString();return u.toString();}
/* osoitteen ?liity=KOODI talteen (ennen valikkoa) ja pois osoiteriviltä */
function netLiityGrab(){try{const u=new URL(location.href);if(!u.searchParams.has('liity')){const k=netCleanCode(sessionStorage.getItem('hmo_liity')||'');if(k.length===NET_CODE_N)NETQ.pend=k;return k;}   /* uudelleenlataus ennen valikkoa (esim. ensikäynnin aloitusjakso) */
    const c=netCleanCode(u.searchParams.get('liity')||'');u.searchParams.delete('liity');history.replaceState(history.state,'',u.pathname+(u.searchParams.toString()?'?'+u.searchParams.toString():'')+u.hash);
    if(c.length===NET_CODE_N){NETQ.pend=c;try{localStorage.setItem('hmo_netlast',c);sessionStorage.setItem('hmo_liity',c);}catch(e){}}return c;}catch(e){return '';}}
/* valikon ollessa valmis: Moninpeli-näkymä, koodi kenttään, nimellä liitytään heti */
function netLiityTick(){if(!NETQ.pend)return;if(typeof state==='undefined'||state!=='menu'||started||NET.mode!=='off'||NET.busy)return;
  const L=document.getElementById('loadScr');if(window.__splashOn||L&&!L.classList.contains('done'))return;const G=document.getElementById('mobGate');if(G&&!G.hidden&&G.getClientRects().length)return;
  try{if(sessionStorage.getItem('hmo_netjoin'))return;}catch(e){}
  const c=NETQ.pend;NETQ.pend='';try{sessionStorage.removeItem('hmo_liity');}catch(e){}setMenuView('net');netMenuRender();const inp=$('#netJoinC');if(inp)inp.value=c;
  /* v4.65 käyttäjä: linkillä tai QR-koodilla ilman nimeä liitytään suoraan arvotulla nimellä (harmaana; look.js lkAutoName). Nimen voi antaa pelissä. */
  netStatus(`Liitytään peliin ${c}…`+(netLiityIosTab()?` Pelaatko kotinäytön sovelluksella? Avaa se ja syötä koodi ${c}.`:''));if(netCleanName(pNameDef())){const b=$('#bNetJoin');if(b){b.click();return;}}
  netJoin(c,(ok,err)=>{if(!ok)netStatus(err);netMenuRender();});netMenuRender();}
/* v4.58 iPhone/iPad: koodin skannaus avaa aina Safarin, ei kotinäytön sovellusta (iOS ei anna verkkosovelluksen kaapata linkkejä, ja sovelluksella on
   oma tallennus) → selaimessa ohje syöttää koodi sovelluksessa. Androidilla asennettu sovellus (WebAPK) avautuu linkistä itse, kun osoite on scopen sisällä. */
function netLiityIosTab(){const ios=/iPhone|iPad|iPod/.test(navigator.userAgent||'')||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
  return ios&&!(typeof MOB!=='undefined'&&MOB.pwa);}
function netQrHtml(){if(NET.mode!=='host'||!NET.code)return '';const url=netJoinUrl(NET.code),t=qrSvg(url,0),b=qrSvg(url,1);if(!t||!b)return '';
  return `<div class="netQr${NETQ.bw?' bw':''}" id="netQr" role="button" tabindex="0" title="${qrTip()}">${t}${b}</div>`;}
function qrTip(){return NETQ.bw?'Napauta: teeman värit':'Napauta: perinteinen mustavalkoinen ja suurempi (jos puhelin ei lue)';}
/* v4.58 vaihto ilman näkymän uudelleenpiirtoa (käyttäjä: kortit liikahtivat): luokka vaihtuu, CSS-siirtymä kasvattaa koodin 1,5-kertaiseksi
   ja kortti venyy sulavasti molempiin suuntiin (netmenu.js lisää huoneelle qrBig-luokan NETQ.bw:n mukaan) */
function netQrToggle(q){NETQ.bw=NETQ.bw?0:1;q.classList.toggle('bw',!!NETQ.bw);for(const r of [q.closest('.netRoom'),q.closest('.netTop')])if(r)r.classList.toggle('qrBig',!!NETQ.bw);q.title=qrTip();}
function netQrBind(el){const q=el.querySelector('#netQr');if(q){q.onclick=()=>netQrToggle(q);q.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();netQrToggle(q);}};}
  const b=el.querySelector('#bNetLink');if(b)b.onclick=()=>{const u=netJoinUrl(NET.code);
    if(typeof MOB!=='undefined'&&MOB.on&&navigator.share){navigator.share({title:'Hiidenmaa Online',text:'Liity peliini Hiidenmaassa:',url:u}).catch(()=>{});return;}   /* puhelimella jakovalikko */
    try{navigator.clipboard.writeText(u).then(()=>netStatus('Liittymislinkki kopioitu – lähetä se kaverille.'),()=>netStatus('Linkki: '+u));}catch(e){netStatus('Linkki: '+u);}};}
netLiityGrab();
setInterval(()=>{try{netLiityTick();}catch(e){}},400);
