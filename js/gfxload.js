'use strict';
/* v4.79 GRAFIIKAN VAIHTO KESKEN PELIN (käyttäjä: "lataa oikeasti kunnolla uudelleen … pyörivä latausanimaatio kunnes ei ole enää pysähtynyt").
   Kun näkyvä grafiikka on vaihtunut valikossa ja pelaaja palaa peliin, yksinpeli odottaa hetken: vanha kuva jää näkyviin, latausrengas pyörii ja kaikki uusi ladataan täydellä teholla
   (GLD_MS ms ruudussa pelin tavallisen 3–14 ms sijasta), varjostimet mukaan lukien. Uusi kuva häivytetään esiin. Moninpelissä maailma ei voi pysähtyä: vain pieni rengas
   ja nopeampi lataus. Vain kuva: maailma on odotuksen ajan täsmälleen paikallaan (main.js frame: gldHold), eikä mitään tallenneta tai lähetetä. */
const GLD={ph:0,t:0,n:0,cp:0,net:false,sig:'',snap:null,el:null,rt:0},GLD_MS=70,GLD_MS_NET=22,GLD_MAX=25,GLD_FADE=.3;
/* vain asetukset, jotka vaihtavat malleja, pintoja tai varjostimia – pieni säätö (esim. lisäoptimointi) ei pysäytä peliä */
const GLD_KEYS=['surfTex','texLod','detail','grass','tallGrass','weeds','renderDist','shadow','shUltra','waterHQ','waterMega','fx','megaWhere','treeLod','terrFineX'];
const gldSig=()=>megaLvl()+'|'+GLD_KEYS.map(k=>SET[k]).join()+(megaLvl()>2?'|'+GIGA_SUB.map(r=>SET[r[0]]!==false).join():'');
const gldHold=()=>!GLD.net&&(GLD.ph===2||GLD.ph===3);
/* applyGfx kutsuu ENNEN kuin mikään muuttuu: ensimmäisestä muutoksesta talteen vanha kuva */
function gldMark(){const s=gldSig(),o=GLD.sig;GLD.sig=s;if(s===o||!o||typeof started==='undefined'||!started||state!=='paused')return;if(!GLD.ph){GLD.ph=1;if(typeof netBusy==='function')netBusy(30);gldSnap();}}
function gldSnap(){if(typeof NET!=='undefined'&&NET.mode!=='off'||typeof mbgVisible==='boolean'&&mbgVisible)return;try{if(!(MEGA.lvl>=3&&gigaRender()))renderer.render(scene,camera);const s=renderer.domElement,k=Math.min(1,1280/Math.max(1,s.width)),c=document.createElement('canvas');c.width=Math.max(1,s.width*k|0);c.height=Math.max(1,s.height*k|0);c.getContext('2d').drawImage(s,0,0,c.width,c.height);c.id='gldPic';GLD.snap=c;}catch(e){GLD.snap=null;}}
/* perinteinen latausrengas (käyttäjä: "hyvin yksinkertainen ja vain tarvittavissa kohdissa"): css näyttää sen vasta, kun lataus on kestänyt hetken. Pelkkä transform-animaatio → pyörii, vaikka peli jumittaisi */
function spinOn(net){let e=GLD.el;if(!e){e=GLD.el=document.createElement('div');e.id='spin';e.setAttribute('role','status');e.setAttribute('aria-label','Ladataan');e.innerHTML='<i></i>';document.body.appendChild(e);}e.className=net?'net':'';e.hidden=false;}
function spinOff(){if(GLD.el)GLD.el.hidden=true;}
function gldShow(){spinOn(GLD.net);if(GLD.snap)$('#game').appendChild(GLD.snap);}
function gldOff(){GLD.ph=0;spinOff();if(GLD.snap){GLD.snap.remove();GLD.snap.width=GLD.snap.height=0;GLD.snap=null;}}
const gldReady=()=>MEGA.lvl===megaLvl()&&megaDone()>=1&&!MEGA.q.length&&!grassDirty&&!GB.gen&&!(typeof GO!=='undefined'&&GO.gen);
/* main.js frame kutsuu joka ruudussa ennen maailman päivitystä. Palauttaa true, kun 3D-kuvaa ei kannata piirtää (vanha kuva peittää) */
function gldTick(raw){if(!GLD.ph)return false;const net=typeof NET!=='undefined'&&NET.mode!=='off';
  if(state==='menu'||typeof started!=='undefined'&&!started){gldOff();return false;}
  if(GLD.ph===1){if(state!=='play')return false;if(!net&&gldReady()&&!GLD.snap){gldOff();return false;}Object.assign(GLD,{ph:2,t:0,n:0,cp:0,net});if(typeof netBusy==='function')netBusy(30);gldShow();}
  if(GLD.ph<4&&state!=='play'){if(GLD.net&&state!=='paused')return false;GLD.ph=1;GLD.el.hidden=true;if(GLD.snap)GLD.snap.remove();return false;}   /* tauko kesken latauksen: jatkuu, kun peliin palataan */
  GLD.t+=Math.min(raw,1);
  if(GLD.ph===2){try{if(!GLD.net){updateChunkVis();updateGrass();}megaBg(GLD.net?GLD_MS_NET:GLD_MS,.6);}catch(e){console.warn('gfxload',e);GLD.n=9;}GLD.n=gldReady()?GLD.n+1:Math.min(GLD.n,0);
    if(GLD.n>=3||GLD.t>GLD_MAX){if(GLD.net){gldOff();return false;}GLD.ph=3;GLD.n=0;GLD.cp=0;ldCompile(()=>{GLD.cp=1;});}return !GLD.net&&!!GLD.snap;}
  if(GLD.ph===3){if(!GLD.cp)return !!GLD.snap;if(++GLD.n<3)return false;/* kaksi oikeaa piirtoa vanhan kuvan alla: kuvapuskurit ja varjot valmiiksi */GLD.ph=4;GLD.rt=0;spinOff();if(!GLD.snap){gldOff();return false;}}
  if(GLD.ph===4){GLD.rt+=Math.min(raw,.12)/GLD_FADE;if(GLD.snap)GLD.snap.style.opacity=String(Math.max(0,1-GLD.rt).toFixed(3));if(GLD.rt>=1)gldOff();}
  return false;}
