'use strict';
/* Hiidenmaa Online – gestures.js (v4.85) HAHMON ELEET (käyttäjä, introvideosta). Vain näkymä ja oma liikelukko heräämisen ajaksi – ei muuta vahinkoa, nopeuksia eikä arvontoja.
     1) riimukiven kosketus (runestone.js), 2) kylmän eleet (P.cold: kädet kehon ympärille, tärinä, myrskyssä käsi kasvojen eteen),
     3) säikähdys, kun salama iskee, 4) herääminen sängystä ja kuoleman jälkeen: silmät aukeavat, hahmo nousee makuulta seisomaan.
   Sama koodi omalle ja muiden hahmoille. Muille kulkee vain neljä lippubittiä (net.js netMyState): GS_COLD kylmä, GS_WAKE herää, GS_BED sängystä, GS_TOUCH käsi kivessä.
   Asento lisätään viimeisenä (player.js limbCapturen jälkeen, joten raajojen törmäys ei näe sitä) ja puretaan seuraavan ruudun alussa (gesRestore, KORJAUKSET 266). */
const GS_COLD=1<<27,GS_WAKE=1<<28,GS_BED=1<<29,GS_TOUCH=1<<30;
const GSM={},WK={on:false,t:0,wait:0,G:null},WK_PV=1.5,WK_UP=2.6,WK_T=WK_PV+WK_UP;
const _geA=new V3(),_geB=new V3(),_geC=new V3(),_geP=new V3(-.7,-1,.1),_gePL=new V3(.7,-1,.1),_gePF=new V3(.9,-.15,-.1),_geQ=new THREE.Quaternion();
/* ---------- tallennus ja palautus ---------- */
function gesSave(F,S){if(S.sv)return;const b=S.b||(S.b={q:[new THREE.Quaternion(),new THREE.Quaternion(),new THREE.Quaternion()],v:new Float32Array(16)}),v=b.v,R=F.rig;b.q[0].copy(F.armR.quaternion);b.q[1].copy(F.armL.quaternion);b.q[2].copy(F.head.quaternion);
  v[0]=F.elbowR.rotation.x;v[1]=F.elbowL.rotation.x;v[2]=F.armR.position.y;v[3]=F.armL.position.y;v[4]=F.head.position.y;v[5]=R.position.y;v[6]=R.position.z;v[7]=R.rotation.x;v[8]=R.rotation.z;v[9]=F.legL.rotation.x;v[10]=F.legR.rotation.x;v[11]=F.kneeL.rotation.x;v[12]=F.kneeR.rotation.x;v[13]=R.rotation.y;S.sv=b;}
function gesRestore(F,S){const b=S&&S.sv;if(!b)return;const v=b.v,R=F.rig;F.armR.quaternion.copy(b.q[0]);F.armL.quaternion.copy(b.q[1]);F.head.quaternion.copy(b.q[2]);F.elbowR.rotation.x=v[0];F.elbowL.rotation.x=v[1];F.armR.position.y=v[2];F.armL.position.y=v[3];F.head.position.y=v[4];
  R.position.y=v[5];R.position.z=v[6];R.rotation.x=v[7];R.rotation.z=v[8];F.legL.rotation.x=v[9];F.legR.rotation.x=v[10];F.kneeL.rotation.x=v[11];F.kneeR.rotation.x=v[12];R.rotation.y=v[13];S.sv=null;}
/* jalka: jalkapohja kohtaan (fy, fz) hahmon koordinaateissa (kuten workpose.js wpLeg, mutta jalka saa olla ilmassa tai sängyn päällä) */
function gesLeg(leg,knee,rig,fy,fz,w){const l1=Math.abs(knee.position.y)||.4,l2=Math.max(.2,.8-l1),r=rig.rotation.x,c=Math.cos(r),s=Math.sin(r),ly=leg.position.y,hy=rig.position.y+ly*c,hz=rig.position.z+ly*s,vy=fy-hy,vz=fz-hz,D=clamp(Math.hypot(vy,vz),.14,l1+l2-.002);
  const a=Math.atan2(vz,-vy),al=Math.acos(clamp((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1)),be=Math.acos(clamp((l1*l1+l2*l2-D*D)/(2*l1*l2),-1,1));leg.rotation.x=lerp(leg.rotation.x,-(a+al)-r,w);knee.rotation.x=lerp(knee.rotation.x,Math.PI-be,w);}

/* ================= KYLMÄ, SÄIKÄHDYS JA KOSKETUS =================
   I = {cold 0/1, spd, storm 0/1, R ja L käsi vapaa, ok asento sallittu, T kosketuskohta maailmassa tai null, fl säikähdyksen voima, fa katseen suunta salamaan (rad) tai null} */
const GS_HUG=[[7.5,4.5],[9,5]],GS_FACE=[4.5,5.5];
function gesPose(F,S,I,dt){const mv=I.spd>.6?1:0;
  S.ct=I.cold&&I.ok?(S.ct||0)+dt:0;S.c=lerp(S.c||0,S.ct>1.5?1:0,kExp(S.ct>1.5?1.6:4,dt));if(S.c<.004)S.c=0;
  S.ph=(S.ph||0)+dt;const cy=GS_HUG[mv],hu=S.ct>2.4&&(S.ct-2.4)%(cy[0]+cy[1])<cy[0]&&!I.T,fc=I.storm&&mv&&I.L&&S.ct>1.5&&S.ct%(GS_FACE[0]+GS_FACE[1])<GS_FACE[0];
  S.hR=lerp(S.hR||0,hu&&I.R?1:0,kExp(hu?3.2:5,dt));S.hL=lerp(S.hL||0,hu&&I.L&&!fc?1:0,kExp(hu?2.8:5,dt));S.f=lerp(S.f||0,fc?1:0,kExp(4,dt));
  S.t=lerp(S.t||0,I.T?1:0,kExp(I.T?5.5:4.5,dt));if(I.T)(S.tp||(S.tp=new V3())).copy(I.T);
  if(I.fl>0&&S.ft===undefined||I.fl>0&&S.ft>.5){S.ft=0;S.fs=I.fl;S.fa=I.fa;}let q=0,lk=0;if(S.ft!==undefined){S.ft+=dt;const t=S.ft;q=S.fs*Math.min(1,t/.07)*Math.exp(-Math.max(0,t-.17)*4.2);lk=S.fa==null?0:sstep(.3,.65,t)*(1-sstep(1.3,1.9,t))*Math.min(1,S.fs*1.4);if(t>2)S.ft=undefined;}
  const c=S.c,hR=S.hR*c,hL=S.hL*c,f=S.f*c,t=S.t;if(c<.004&&t<.004&&q<.004&&lk<.004){S.hR=S.hL=S.f=S.t=0;return false;}
  gesSave(F,S);const R=F.rig,sh=c*(.45+.55*Math.max(0,Math.sin(S.ph*.9)))*(mv?.55:1),j=Math.sin(S.ph*43)*sh,j2=Math.sin(S.ph*37+1)*sh;
  /* kylmä: hartiat ylös, leuka alas, pieni etukeno ja hytinä; säikähdys: nopea kyyristys */
  const up=.028*c+.05*q;F.armL.position.y+=up;F.armR.position.y+=up;F.head.position.y-=.012*c+.03*q;R.rotation.x+=.05*c+.13*q;R.rotation.z+=j*.007;_geQ.setFromEuler(new THREE.Euler(.13*c+.26*q-.24*lk+j2*.014,lk*clamp(S.fa||0,-.95,.95)+j*.012,0));F.head.quaternion.multiply(_geQ);
  if(I.ok&&q>.01){const a=.42*q;R.position.y-=.8*(1-Math.cos(a));F.legL.rotation.x-=a;F.legR.rotation.x-=a*.8;F.kneeL.rotation.x+=a*2;F.kneeR.rotation.x+=a*1.8;}
  F.g.updateMatrixWorld(true);const rub=Math.sin(S.ph*4.6)*.035*(1-mv)*sstep(.7,1,Math.sin(S.ph*.55)*.5+.6),at=(x,y,z)=>R.localToWorld(_geA.set(x,y,z));
  /* kädet: halaus (vastakkaiset olkavarret), käsi kasvojen edessä, säikähdyksessä eteen suojaksi */
  if(hL>.01)armIK(F.armL,F.elbowL,at(-.25,1.2+rub,.2),hL,_gePL);if(hR>.01)armIK(F.armR,F.elbowR,at(.24,1.11-rub,.26),hR,_geP);
  if(f>.01)armIK(F.armL,F.elbowL,at(.02,1.66+j*.004,.33),f,_gePF);
  if(q>.02&&I.ok){if(I.L)armIK(F.armL,F.elbowL,at(.16,1.36,.34),q*.75*(1-hL),_gePL);if(I.R)armIK(F.armR,F.elbowR,at(-.17,1.33,.34),q*.75*(1-hR),_geP);}
  if(t>.01&&S.tp){const L=S.tL;if(I.T)S.tL=!I.R&&I.L;armIK(L?F.armL:F.armR,L?F.elbowL:F.elbowR,_geA.copy(S.tp),t,L?_gePL:_geP);F.g.updateMatrixWorld(true);_geB.copy(S.tp);R.worldToLocal(_geB);_geQ.setFromEuler(new THREE.Euler(clamp((1.56-_geB.y)*.8,-.3,.45)*t,0,0));F.head.quaternion.multiply(_geQ);}
  F.g.updateMatrixWorld(true);return true;}
/* käden paikka kivessä: lähin kohta kiven pinnalla rinnan korkeudella, pieni matka riimujen sivussa */
function gesTouchPt(S,x,y,z,out){const m=S.me;m.updateMatrixWorld(true);_geC.set(x,clamp(y+1.32,S.y-S.h/2+.4,S.y+S.h/2-.25),z);m.worldToLocal(_geC);const hx=S.w/2,hz=S.d/2;
  if(Math.abs(_geC.z)>=hz-.02)out.set(clamp(_geC.x,-hx*.7,hx*.7),_geC.y,Math.sign(_geC.z)*(hz+.035));else out.set(Math.sign(_geC.x)*(hx+.035),_geC.y,clamp(_geC.z,-hz*.6,hz*.6));return m.localToWorld(out);}

/* ---------- salama: välähdys huomataan flash-arvosta (environment.js), iskun paikka strikeBoltista ---------- */
const GSB={x:0,z:0,at:-9,pf:0,n:0,a:0,id:0};
function gesBolt(x,z){GSB.x=x;GSB.z=z;GSB.at=playTime;}
/* voima hahmolle kohdassa x, z: lähellä iskenyt säikäyttää aina, kaukainen välähdys joka toisella kerralla ja vain vähän */
function gesFlinch(x,z){const nb=playTime-GSB.at<.12;if(!nb&&GSB.id%2)return 0;return nb?clamp(1.2-Math.hypot(GSB.x-x,GSB.z-z)/300,.5,1):.34;}
function gesBoltDir(x,z,yaw){if(playTime-GSB.at>=.12)return null;let a=Math.atan2(GSB.x-x,GSB.z-z)-yaw;a=Math.atan2(Math.sin(a),Math.cos(a));return Math.abs(a)>2.3?null:a;}
let _geHit=false;
function gesTick(dt){_geHit=false;if(!P.inDun&&flash-GSB.pf>.15){_geHit=true;GSB.id++;}GSB.pf=flash;rstTick(dt);wakeLids();}

/* ---------- OMA HAHMO ---------- */
const _geT=new V3(),_geI={cold:0,spd:0,storm:0,R:false,L:false,ok:false,T:null,fl:0,fa:null};
const gesStorm=()=>(wRain>.5||wSnow>.45)&&wWind>.35&&!shelterCache&&!P.inDun?1:0;
const gesCold=()=>P.cold&&!P.dead&&!P.inDun||typeof seaCold==='function'&&seaCold()?1:0;
function gesPoseMe(dt){
  if(WK.on){const v=clamp((WK.t-WK_PV)/WK_UP,0,1);wakePose(fig,GSM,WK.G,v,WK.t);wakeHands(heldMesh,offMesh,v,true);return;}
  const I=_geI,fs=typeof FS!=='undefined'&&FS.st&&FS.st!=='idle',busy=P.atk||P.blocking||P.drawing||P.swim||P.insp||P.work||P.carve||P.flying||P.crouch||fs||P.gripK>.2||P.drawK>.05||P.chopW>.05||!P.onGround||typeof NEND!=='undefined'&&NEND.in||heldId&&ITEMS[heldId]&&(ITEMS[heldId].cat==='bow'||ITEMS[heldId].cat==='rod');
  I.cold=gesCold();I.spd=Math.hypot(P.vel.x,P.vel.z);I.storm=gesStorm();I.ok=!busy&&!P.sit&&!P.running&&!P.dead;I.R=!heldId;I.L=!offId;
  const u=RUT.on&&RUT.t<1.7&&!busy&&I.spd<1.2;I.T=u&&(I.R||I.L)?gesTouchPt(RUT.on,P.pos.x,P.pos.y,P.pos.z,_geT):null;if(u&&RUT.t<.6&&I.spd<.4)P.yaw=lerpAngle(P.yaw,Math.atan2(RUT.on.x-P.pos.x,RUT.on.z-P.pos.z),kExp(7,dt));
  I.fl=_geHit&&!busy?gesFlinch(P.pos.x,P.pos.z)*(shelterCache?.5:1):0;I.fa=I.fl>0?gesBoltDir(P.pos.x,P.pos.z,P.yaw):null;gesPose(fig,GSM,I,dt);}
/* gigaanim.js: kädet eivät heilu omilla jousillaan, kun ele ohjaa niitä */
const gesArms=S=>!!S&&((S.hR||0)*(S.c||0)>.15||(S.hL||0)*(S.c||0)>.15||(S.f||0)*(S.c||0)>.15||(S.t||0)>.1);
const gesFlags=()=>(gesCold()?GS_COLD:0)|(WK.on?GS_WAKE|(WK.G&&WK.G.b?GS_BED:0):0)|(RUT.on&&RUT.t<1.7?GS_TOUCH:0);

/* ---------- MUUT PELAAJAT (netplayers.js npTick, asentojen lopuksi) ---------- */
const _geNT=new V3(),_geN={cold:0,spd:0,storm:0,R:false,L:false,ok:false,T:null,fl:0,fa:null};
function npGesture(o,st,dt){const fl=st.f,S=o.gS||(o.gS={}),F=o.f,g=F.g,p=g.position;if(fl&16){S.sv=null;o.wkT=null;o.gT=null;return;}
  if(fl&GS_WAKE){if(o.wkT==null){o.wkT=0;const b=fl&GS_BED?wakeBedAt(p.x,p.z):null;o.wkG=wakeGeo(b,p.x,p.y,p.z,g.rotation.y);}else o.wkT+=dt;g.userData.wk=1;const v=clamp((o.wkT-WK_PV)/WK_UP,0,1);wakePose(F,S,o.wkG,v,o.wkT);wakeHands(o.held,o.off,v,true);o.wkH=1;o.wkE=0;return;}
  /* v4.90 pelaaja ehti jo ylös, mutta tämä kone on jäljessä (matala FPS tai verkko): nousu viedään nopeasti loppuun hänen kohdallaan, ei hypätä seisomaan (KORJAUKSET 363) */
  if(o.wkH&&o.wkT!=null&&WK_T-o.wkT>.06&&dist2(p.x,p.z,o.wkG.x,o.wkG.z)<9){if(!o.wkE)o.wkE=Math.max(1,(WK_T-Math.max(o.wkT,WK_PV))/.95);o.wkT=Math.max(o.wkT,WK_PV)+dt*o.wkE;const x=p.x-o.wkG.x,y=p.y-o.wkG.y,z=p.z-o.wkG.z,v=clamp((o.wkT-WK_PV)/WK_UP,0,1);wakePose(F,S,o.wkG,v,o.wkT);p.x+=x;p.y+=y;p.z+=z;g.updateMatrixWorld(true);wakeHands(o.held,o.off,v,true);return;}
  if(o.wkH){o.wkH=0;wakeHands(o.held,o.off,1,false);}o.wkT=null;const rk=!!(fl&GS_TOUCH);if(rk&&!o.gT){const s=runeNear(p.x,p.z);if(s){o.gT=s;runeIgnite(s);}}else if(!rk)o.gT=null;
  const I=_geN,hd=o.heldId&&ITEMS[o.heldId],busy=!!(fl&(4|8|512|1024|16384|65536|131072|(7<<WORK_BIT)))||!!o.ins||!!(o.wk||o.sg)||!!(st.e||st.fd)||hd&&(hd.cat==='bow'||hd.cat==='rod');
  I.cold=fl&GS_COLD?1:0;I.spd=o.spd;I.storm=(wRain>.5||wSnow>.45)&&wWind>.35&&!P.inDun?1:0;I.ok=!busy&&!(fl&(1|2|32768));I.R=!o.heldId;I.L=!o.offId&&!(fl&32);I.T=o.gT&&!busy&&(I.R||I.L)?gesTouchPt(o.gT,p.x,p.y,p.z,_geNT):null;
  I.fl=_geHit&&!busy?gesFlinch(p.x,p.z):0;I.fa=I.fl>0?gesBoltDir(p.x,p.z,g.rotation.y):null;gesPose(F,S,I,dt);}

/* ================= HERÄÄMINEN =================
   Vaihe 1 (WK_PV s): silmät aukeavat makaavan hahmon silmistä, kuva tarkentuu. Räpäytyksen aikana kamera vaihtuu tavalliseksi.
   Vaihe 2 (WK_UP s): hahmo nousee istumaan, sängystä kääntyy laidan yli, ja nousee seisomaan täsmälleen siihen, missä P.pos on koko ajan.
   Liike, lyönnit ja E ovat lukossa (wakeOn), ja pelaaja on suojassa (P.spawnProt, pvProt). Sijainti ei muutu, joten peli ja verkko näkevät vain lopullisen paikan. */
/* käyrä avainpisteistä [v, arvo]: pehmeä, ei ylilyöntejä */
function gesCv(K,v){let i=0;const n=K.length;if(v<=K[0][0])return K[0][1];if(v>=K[n-1][0])return K[n-1][1];while(v>K[i+1][0])i++;const a=K[i],b=K[i+1],h=b[0]-a[0],u=(v-a[0])/h,sl=j=>(K[j+1][1]-K[j][1])/(K[j+1][0]-K[j][0]),tg=j=>{if(j<=0||j>=n-1)return 0;const p=sl(j-1),q=sl(j);return p*q<=0?0:2*p*q/(p+q);};
  const u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*a[1]+(u3-2*u2+u)*h*tg(i)+(3*u2-2*u3)*b[1]+(u3-u2)*h*tg(i+1);}
const WKG={d:[[0,-.45],[.42,-.45],[.64,-.24],[.86,-.03],[1,0]],h:[[0,.11],[.42,.12],[.64,.36],[.86,.71],[1,.8]],a:[[0,-1.54],[.12,-1.5],[.42,-.3],[.62,.66],[.86,.26],[1,0]],
  l:[[0,.34],[.14,.33],[.38,.06],[1,0]],r:[[0,.31],[.12,.12],[.36,-.04],[.8,-.05],[1,0]],hx:[[0,-.02],[.3,.3],[.45,.12],[.64,-.42],[.86,-.14],[1,0]],hy:[[0,0],[.1,.42],[.24,-.2],[.42,0],[.88,.18],[1,0]],
  rx:[[0,-.05],[.12,-.35],[.34,.5],[.44,.62],[.64,-1.0],[.86,-.42],[1,-.02]],lx:[[0,-.05],[.2,.1],[.34,.62],[.44,.72],[.64,-.86],[.86,-.3],[1,-.02]],z:[[0,.16],[.34,.4],[.46,.34],[.64,.12],[1,.02]],e:[[0,-.12],[.14,-.5],[.36,-.1],[.64,-.62],[.86,-.5],[1,-.14]]};
const WKB={p:[[0,0],[.34,0],[.56,1],[.7,1],[1,2]],y:[[0,0],[.34,0],[.57,1],[1,1]],a:[[0,-1.54],[.12,-1.5],[.34,-.32],[.56,.1],[.72,.62],[.9,.2],[1,0]],hx:[[0,-.02],[.3,.25],[.56,.2],[.72,-.36],[.9,-.1],[1,0]],hy:[[0,0],[.1,.4],[.24,-.2],[.4,0],[1,0]],
  rx:[[0,-.05],[.14,-.4],[.34,.55],[.56,.25],[.74,-.85],[.9,-.35],[1,-.02]],lx:[[0,-.05],[.2,.1],[.34,.6],[.56,.3],[.74,-.75],[.9,-.3],[1,-.02]],z:[[0,.16],[.34,.4],[.56,.34],[.74,.12],[1,.02]],e:[[0,-.12],[.14,-.5],[.36,-.1],[.56,-.15],[.74,-.6],[1,-.14]]};
function wakeBedAt(x,z){let b=null,bd=3.2*3.2;for(const p of pieces)if(p.t==='sanky'){const d=dist2(p.x,p.z,x,z);if(d<bd){bd=d;b=p;}}return b;}
/* b = sänky tai null; x, y, z, yaw = paikka ja suunta, johon hahmo nousee */
function wakeGeo(b,x,y,z,yaw){const G={x,y,z,yaw,b:null};if(!b)return G;const a=b.rot*Math.PI/4,bx=b.x+Math.sin(a)*.1,bz=b.z+Math.cos(a)*.1,dx=x-bx,dz=z-bz,d=Math.hypot(dx,dz)||1;
  G.b=b;G.bx=bx;G.bz=bz;G.bh=(b.y||0)+.55-y;G.by=a;G.d=d;G.ux=dx/d;G.uz=dz/d;G.ed=Math.min(.36,d*.5);G.sy=Math.atan2(dx,dz);return G;}
function wakePose(F,S,G,v,t){S.sv=null;gesSave(F,S);const g=F.g,R=F.rig,B=G.b?WKB:WKG,K=k=>gesCv(B[k],v),st=t<WK_PV?Math.sin(t*2.3)*.03:0;let hy,A=K('a')+st*.3,fL,fR,yL=0,yR=0,x=G.x,z=G.z,yaw=G.yaw;
  if(!G.b){const d=K('d');x+=Math.sin(yaw)*d;z+=Math.cos(yaw)*d;hy=K('h');fL=K('l')-d;fR=K('r')-d;}
  else{const p=K('p'),q=K('y'),s=p<1?p*G.ed:lerp(G.ed,G.d,p-1),D=G.d;x=G.bx+G.ux*s;z=G.bz+G.uz*s;yaw=npAng(G.by,G.sy,q);yaw=npAng(yaw,G.yaw,sstep(.86,1,v));const ly=G.bh,k=sstep(1,2,p);hy=lerp(ly,.8,k)-.1*Math.sin(Math.PI*clamp((v-.66)/.22,0,1));
    /* jalat: ojossa sängyllä → laidan yli lattialle → kaksi askelta paikalleen */
    const f0=Math.min(.42,D-G.ed),wF=G.ed+f0,on=sstep(.42,.58,v),aL=sstep(.7,.86,v),aR=sstep(.82,.98,v),wl=lerp(wF,D,aL)-s,wr=lerp(wF,D,aR)-s;fL=lerp(lerp(.79,.6,sstep(.12,.34,v)),wl,on);fR=lerp(lerp(.77,.62,sstep(.05,.3,v)),wr,on);yL=lerp(ly-.03,0,sstep(.46,.6,v))+.12*Math.sin(Math.PI*aL);yR=lerp(ly-.03,0,sstep(.44,.58,v))+.12*Math.sin(Math.PI*aR);}
  g.position.set(x,G.y,z);g.rotation.y=yaw;R.rotation.set(A,0,0);R.position.set(0,hy-.8*Math.cos(A),-.8*Math.sin(A));gesLeg(F.legL,F.kneeL,R,yL,fL,1);gesLeg(F.legR,F.kneeR,R,yR,fR,1);
  const zz=K('z'),e=K('e');F.armR.rotation.set(K('rx'),0,-zz);F.armL.rotation.set(K('lx'),0,zz);F.elbowR.rotation.x=e;F.elbowL.rotation.x=e*.9;F.head.rotation.set(K('hx')-st,K('hy'),0);
  /* v4.90 (käyttäjä: "herääminen vakaa ja hieno"): lopussa asento liukuu siihen seisontaan, jonka peli piirtää seuraavaksi (gesSaven talletus) → ei nytkähdystä, kun herääminen päättyy (KORJAUKSET 363) */
  {const w=sstep(WK_MIX,1,v);if(w>0){const b=S.sv,u=b.v;F.armR.quaternion.slerp(b.q[0],w);F.armL.quaternion.slerp(b.q[1],w);F.head.quaternion.slerp(b.q[2],w);F.elbowR.rotation.x=lerp(F.elbowR.rotation.x,u[0],w);F.elbowL.rotation.x=lerp(F.elbowL.rotation.x,u[1],w);
    R.position.y=lerp(R.position.y,u[5],w);R.position.z=lerp(R.position.z,u[6],w);R.rotation.x=lerp(R.rotation.x,u[7],w);R.rotation.z=lerp(R.rotation.z,u[8],w);R.rotation.y=lerp(R.rotation.y,u[13],w);F.legL.rotation.x=lerp(F.legL.rotation.x,u[9],w);F.legR.rotation.x=lerp(F.legR.rotation.x,u[10],w);F.kneeL.rotation.x=lerp(F.kneeL.rotation.x,u[11],w);F.kneeR.rotation.x=lerp(F.kneeR.rotation.x,u[12],w);}}
  F.g.updateMatrixWorld(true);S.wk=1;}
const WK_MIX=.8,WK_HAND=.62;
/* käsiesineet otetaan käteen vasta noustessa (makaavan vatsan päällä ei sojota soihtu tai miekka); koko kasvaa hetkessä, näkyvyys palautuu aina */
function wakeHands(a,b,v,on){for(const m of [a,b])if(m){const k=on?sstep(WK_HAND,WK_HAND+.1,v):1;m.visible=k>.02;if(m._wkS===undefined)m._wkS=m.scale.x;m.scale.setScalar(m._wkS*Math.max(.02,k));if(!on)delete m._wkS;}}
/* oma käsi vapaa: soihdun valo pois siksi aikaa (player.js) */
const wakeHid=()=>WK.on&&(WK.t-WK_PV)/WK_UP<WK_HAND;
const wakeOn=()=>WK.on;
/* bed = sänky tai null; wait = musta ruutu ensin (s) */
function wakeStart(bed,wait=0){if(P.dead||P.inDun||typeof ENDG!=='undefined'&&ENDG.lock)return;if(P.sit&&typeof sitStand==='function')sitStand();if(P.insp&&typeof inspectStop==='function')inspectStop();
  if(!bed)P.yaw=camYaw+Math.PI;WK.on=true;WK.t=-wait;WK.G=wakeGeo(bed,P.pos.x,P.pos.y,P.pos.z,bed?Math.atan2(P.pos.x-bed.x,P.pos.z-bed.z):P.yaw);if(bed)P.yaw=WK.G.yaw;WK.x=P.pos.x;WK.y=P.pos.y;WK.z=P.pos.z;WK.hp=P.hp;WK.snd=0;
  P.spawnProt=Math.max(P.spawnProt||0,wait+WK_T+.6);if(typeof NETPV!=='undefined'&&typeof pvNow==='function')NETPV.protU=Math.max(NETPV.protU||0,pvNow()+wait+WK_T);P.atk=null;P.drawing=false;P.vel.set(0,0,0);P.crouch=false;shakeAmt=0;   /* kuoleman tärähdys ei jatku herätessä (KORJAUKSET 371) */wakeLids();}
function wakeEnd(){if(!WK.on)return;WK.on=false;wakeHands(heldMesh,offMesh,1,false);gesRestore(fig,GSM);GSM.sv=null;fig.rig.position.z=0;fig.g.position.copy(P.pos);fig.g.rotation.y=P.yaw;wakeLids();}
/* moninpelin ajastin (netpvp.js netBgStep), kun ruutuja ei tule: taustalla nousu loppuu heti. Näkyvissä oleva peli vain pätki hetken (hidas puhelin,
   maailman lataus uudelleen syntyessä) → nousu jatkuu kellon mukaan eikä katkea (KORJAUKSET 381) */
function wakeBg(dt){if(!WK.on)return;WK.t+=dt;if(document.hidden||WK.t>=WK_T)wakeEnd();}
/* player.js updatePlayer: paikka pysyy; kesken jää, jos jokin muu siirtää pelaajan tai hän kuolee */
function wakeHold(dt){if(!WK.on)return;WK.t+=dt;if(P.dead||P.inDun||P.swim||Math.hypot(P.pos.x-WK.x,P.pos.z-WK.z)>.6||Math.abs(P.pos.y-WK.y)>1.2||typeof ENDG!=='undefined'&&ENDG.lock||WK.t>=WK_T||WK.G.b&&!pieces.includes(WK.G.b)){wakeEnd();return;}
  P.pos.x=WK.x;P.pos.z=WK.z;P.vel.set(0,0,0);P.kbx=P.kbz=0;P.crouch=false;P.yaw=WK.G.yaw;WK.G.y=P.pos.y;P.afkT=0;if(!WK.snd&&WK.t>.2){WK.snd=1;plSnd('tarina','heraaminen',{v:.6});}}
/* silmäluomet ja tarkentuminen (#gsLids index.html): aukeaminen, siristys, räpäytys, auki */
const WKL=[[0,0],[.22,0],[.62,.5],[.8,.16],[1.18,.9],[1.32,.9],[WK_PV-.05,0],[WK_PV+.05,0],[WK_PV+.46,1]],WKF=[[0,16],[.6,11],[1.2,3.5],[WK_PV,2.5],[WK_PV+.5,0]];
const WKE={k:-1,b:-1};
function wakeLids(){const E=$('#gsLids');if(!E)return;const t=WK.t,on=WK.on&&t<WK_PV+.55&&!P.dead,k=on?Math.round(gesCv(WKL,t)*200)/200:1,b=on&&!(typeof MOB!=='undefined'&&MOB.on)?Math.round(gesCv(WKF,t)*4)/4:0;
  if(!on){if(!E.hidden){E.hidden=true;WKE.k=WKE.b=-1;}return;}if(E.hidden)E.hidden=false;
  if(k!==WKE.k){WKE.k=k;E.children[0].style.transform=`translateY(${-k*102}%)`;E.children[1].style.transform=`translateY(${k*102}%)`;}
  if(b!==WKE.b){WKE.b=b;const f=b>.2?`blur(${b}px)`:'none';E.style.webkitBackdropFilter=f;E.style.backdropFilter=f;}}
/* camera.js: vaiheessa 1 katse makaavan hahmon silmistä ylös; vaiheessa 2 kamera kiertää edestä selän taakse */
function wakeCam(){if(!WK.on||WK.t>=WK_PV)return false;const t=Math.max(0,WK.t),G=WK.G,yw=G.b?G.by:G.yaw;fig.head.updateWorldMatrix(true,false);camera.position.setFromMatrixPosition(fig.head.matrixWorld);camera.position.y+=.16;
  const a=yw+Math.sin(t*1.7)*.16,u=.66+.05*Math.sin(t*2.1),q=.7+.35*sstep(.3,1.4,t);_geA.set(camera.position.x+Math.sin(a)*q,camera.position.y+u,camera.position.z+Math.cos(a)*q);camera.up.set(0,1,0);camera.lookAt(_geA);camera.rotateZ(Math.sin(t*1.3)*.05);
  camera.fov=60;camera.updateProjectionMatrix();fig.g.visible=false;camD=null;camTY=null;return true;}
const wakeOrbit=(ahead)=>{if(!WK.on||WK.t<WK_PV)return 0;const u=clamp((WK.t+(ahead||0)-WK_PV)/WK_UP,0,1);return 2.05*(1-sstep(0,1,u*1.02));},
  /* v4.90 kamera alkaa läheltä ja loittonee pelaajan omaan etäisyyteen */
  /* ja katsoo ensin makaavaa hahmoa, sitten nousee sen mukana (m alaspäin) */
  wakeLow=()=>!WK.on||WK.t<WK_PV?0:(WK.G.b?.5:.95)*(1-sstep(.28,.92,(WK.t-WK_PV)/WK_UP)),
  wakeZoom=()=>!WK.on||WK.t<WK_PV?1:lerp(.52,1,sstep(.08,.95,(WK.t-WK_PV)/WK_UP));
/* herätys kuoleman jälkeen: oma sänky, jos hahmo syntyy sen viereen (player.js respawnPos), muuten maasta */
function wakeRespBed(){return P.spawn&&pieces.find(p=>p.t==='sanky'&&p.x===P.spawn.x&&p.z===P.spawn.z)||null;}
/* yksinpelin uni (player.js sleepAt): nousu siihen, missä pelaaja seisoi mennessään nukkumaan; liian kaukana → vapaa paikka sängyn vieressä */
function wakeInBed(p,wait){if(Math.hypot(P.pos.x-p.x,P.pos.z-p.z)>2.1||Math.hypot(P.pos.x-p.x,P.pos.z-p.z)<.75){const a=p.rot*Math.PI/4,y=p.y||0;for(const [lx,lz] of [[1.15,0],[-1.15,0],[0,1.7],[0,-1.7]]){const x=p.x+lx*Math.cos(a)+lz*Math.sin(a),z=p.z-lx*Math.sin(a)+lz*Math.cos(a);if(sitFree(x,z,y)){P.pos.set(x,groundAt(x,z,.38,y+.6),z);break;}}}
  wakeStart(p,wait);}
