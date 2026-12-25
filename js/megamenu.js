/* Hiidenmaa – megamenu.js (v4.77–4.78)
   ASETUKSET › MEGA-GRAFIIKKA (käyttäjä: "uudelleen järjestä helpommaksi uusi grafiikka"). Oma välilehti (settings.js SET_TABS 'mgfx'):
     1. tasokortit Tavallinen – Mega-mallit – Mega-tekstuurit – Giga (yksi napautus, taso sisältää edelliset), 2. lisäoptimointi heti korttien alla (puhelimessa ja tietokoneella omat arvot),
     3. avattavat osiot MGM_SEC: ennen ja jälkeen -kuvat, tekstuurien paikat, Gigan osat, koko kuvan efektit. Osio avautuu alaspäin eikä siirrä yläpuolella olevaa.
   Säännöt ennallaan (mega.js): menee päälle vain täältä, ei esiasetuksista, pikanapeista eikä profiileista; vain ulkonäkö.
   Kuvat img/mega/: korteissa pienet (…s.jpg, yhteensä 22 kt) vasta, kun välilehti avataan; isot vasta vertailuosiosta. Sulkemisen jälkeen ne vapautetaan (settings.js setFree).
   v4.78 käyttäjä: "tosi yksinkertaiset" – tason ulkopuoliset osiot eivät näy, lisäoptimointi on yksi liukusäädin. */
'use strict';
const MGM={open:{},pic:'metsa',x:50,tm:0};
const MGM_LV=[['Tavallinen','kevein, pelin oma tyyli',0],['Mega-mallit','pyöreät ja tarkat muodot',1],['Mega-tekstuurit','lisäksi aidot pinnat, tuli ja savu',2],['Giga-grafiikka','lisäksi uusi valo, sää, vesi, kasvit ja olennot',3]];
const MGM_PIC=[['metsa','Metsä'],['ranta','Ranta'],['luola','Kalmankammio']];
const mgmImg=(p,l,s='')=>`img/mega/${p}${l}${s}.jpg?v=${window.HV}`;   /* v4.78 korteissa pikkukuvat (s), isot vasta vertailussa */
/* valittu taso (asetus, ei vielä välttämättä latautunut) */
const mgmLvl=()=>!SET.mega?0:!SET.megaTex?1:!SET.giga?2:3;
/* taso kerralla: alemmat mukaan, ylemmät pois. Sama turva kuin megaSet:ssä (kaatumisvahti alkaa alusta). */
function megaLevel(n){n=clamp(n|0,0,MG2?3:1);MEGA_KEYS.forEach((k,i)=>{SET[k]=i<n;});MEGA.okT=0;megaTryMark(false);saveSet();applyGfx();}
/* kuorma pallona heti näkyvissä, vaikka taso ei ole päällä */
const mgmDot=n=>{if(!n)return '';const l=pfLvl(MEGA_KEYS[n-1],true);return ` <span class="pf ${PF_C[l]}" data-pf="${l}"><i></i><b class="pfTip">${PF_N[l]} vaikutus suorituskykyyn</b></span>`;};
const mgmTgl=(on,d,off)=>`<button type="button" class="tgl${on?' on':''}" ${d}${off?' disabled':''}><i></i><span>${on?'Päällä':'Pois'}</span></button>`;
const mgmRow=(t,d,c)=>`<div class="fxRow two"><b>${t}${d?`<span class="note">${d}</span>`:''}</b>${c}</div>`;
/* v4.69 tekstuurien paikat */
function mgWhereHTML(){const v=SET.megaWhere==null?MG_ALL:+SET.megaWhere;return `<div class="mgWh">${[['kaikki','Kaikki',v===MG_ALL],...MG_WHERE.map(([k,n],i)=>[k,n,v>>i&1])].map(([k,n,s])=>`<button class="uo${s?' sel':''}" data-mw="${k}">${n}</button>`).join('')}</div>`;}
/* Gigan osat (mega.js GIGA_SUB) ryhmittäin, kytkin rivin oikeassa reunassa */
const mgmGk=k=>k==='gigaRefl'?SET[k]===true:SET[k]!==false;
function gigaSubHTML(){let i=0;return `<div class="fxRows">${GIGA_GRP.map(([t,n])=>`<h5 class="mgGrp">${t}</h5>`+GIGA_SUB.slice(i,i+=n).map(([k,t2,d])=>mgmRow(t2,d,mgmTgl(mgmGk(k),`data-gr="${mgmGk(k)?0:1}" data-gk="${k}"`))).join('')).join('')}</div>`;}
/* koko kuvan efektit (shaderfx.js FX_ROWS): [otsikko, montako riviä] */
const FX_GRP=[['Kuten silmä',4],['Valo ja vesi',2],['Tyyli',4]];
function fxHTML(){let i=0;return `<div class="fxRows">${FX_GRP.map(([t,n])=>`<h5 class="mgGrp">${t}</h5>`+FX_ROWS.slice(i,i+=n).map(([k,t2,o,d])=>{const v=fxV(k),nt=(d||'')+(k==='fxBloom'&&SET.giga?'. Giga-grafiikassa on jo oma hehku':'');return o.length===2?mgmRow(t2,nt,mgmTgl(!!v,`data-fx="${k}" data-fv="${v?0:o[1][0]}"`)).replace('fxRow two','fxRow two fxR'):`<div class="fxRow fxR"><b>${t2}${nt?`<span class="note">${nt}</span>`:''}</b><div class="mgWh">${o.map(([q,l])=>`<button class="uo${v===q?' sel':''}" data-fx="${k}" data-fv="${q}">${l}</button>`).join('')}</div></div>`;}).join('')).join('')}</div>`;}
/* ennen ja jälkeen: sama paikka ja hetki, viivaa vedetään sivusuunnassa (metsästä kuva jokaisesta tasosta) */
function mgmCmpHTML(){const l=MGM.pic==='metsa'?(mgmLvl()||3):3;return `<div class="mgWh mgPics">${MGM_PIC.map(([k,n])=>`<button class="uo${MGM.pic===k?' sel':''}" data-mp="${k}">${n}</button>`).join('')}</div>
  <div class="mgCmp" id="mgCmp" style="--x:${MGM.x}%"><img src="${mgmImg(MGM.pic,l)}" alt="" draggable="false"><img class="a" src="${mgmImg(MGM.pic,0)}" alt="" draggable="false"><i></i><span class="l">Tavallinen</span><span class="r">${MGM_LV[l][0]}</span></div>`;}
/* osiot: [tunnus, otsikko, vaadittu taso, tila oikealla, sisältö] */
function mgmSecs(){const w=SET.megaWhere==null?MG_ALL:+SET.megaWhere,n=MG_WHERE.length,wn=MG_WHERE.reduce((a,_,i)=>a+(w>>i&1),0),gn=GIGA_SUB.filter(r=>mgmGk(r[0])).length,fn=FX_ROWS.filter(r=>fxV(r[0])>0).length,s=(a,b)=>a===b?'kaikki':a?a+' / '+b:'ei mitään';
  return [['cmp','Ennen ja jälkeen',0,MGM.open.cmp?'vedä viivaa':'katso ero',mgmCmpHTML],['opt','Optimointi osa-alueittain',1,mgOpOwn()?'omat asteet':'',mgOptAreas],['tex','Missä tekstuurit näkyvät',2,s(wn,n),()=>mgWhereHTML()+'<p class="note">Kuinka kauas ja kuinka terävinä: Grafiikka › Tekstuurien tarkkuus ja etäisyys.</p>'],['giga','Mitä Giga uudistaa',3,s(gn,GIGA_SUB.length),gigaSubHTML],['fx','Koko kuvan efektit',-1,SET.fx===true?s(fn,FX_ROWS.length):'',fxHTML]];}
function mgmSecHTML([id,t,lv,st,html]){const L=mgmLvl(),fx=id==='fx',ok=fx?MG2&&SET.fx===true:L>=lv,op=ok&&!!MGM.open[id];
  return `<div class="mgSec${op?' open':''}${ok?'':' off'}" data-ms="${id}"><div class="mgSecH"><button type="button" class="mgSecB" data-mt="${id}"${ok?'':' disabled'} aria-expanded="${op}"><i class="mgArr"></i><b>${t}</b><span>${ok?st:fx?(MG2?'toimii kaikilla tasoilla':'ei toimi tässä selaimessa'):'tasolla '+MGM_LV[lv][0]}</span></button>${fx?mgmTgl(SET.fx===true,`data-fx="fx" data-fv="${SET.fx===true?0:1}"`,!MG2):''}</div><div class="mgSecC"${op?'':' hidden'}>${ok&&(op||id!=='cmp')?html():''}</div></div>`;}   /* vertailun isot kuvat haetaan vasta, kun osio avataan */
function megaHTML(){const L=mgmLvl(),ph=mgPhone();
  return `<div class="xBetaBox"><div class="mgHead"><h4 class="setSub">Mega-grafiikka <span class="betaT">BETA</span></h4><div class="betaAll"><span>Kaikki</span><button data-ba="1"${MG2?'':' disabled'}>päälle</button><button data-ba="0">pois</button></div></div>
  <p class="note keep">Valitse taso. Vain ulkonäkö muuttuu.</p>
  <div class="mgLv">${MGM_LV.map(([t,d,n])=>{const no=n>1&&!MG2;return `<button type="button" class="mgCard${L===n?' sel':''}" data-lv="${n}"${no?' disabled':''} aria-pressed="${L===n}"><span class="mgPic" style="background-image:url('${mgmImg('metsa',n,'s')}')"></span><b>${t}${mgmDot(n)}</b><span class="mgD">${no?'vaatii uudemman selaimen (WebGL2)':d}</span></button>`;}).join('')}</div><p class="note mgSt keep" id="mgSt">${mgmStat()}</p>
  ${L?mgOptHTML():''}${loadHTML()}${L||SET.fx===true||MGM.open.cmp?'':'<p class="setMore">Lisää asetuksia</p>'}${mgmSecs().filter(s=>L>=s[2]).map(mgmSecHTML).join('')}</div>`;}
/* tila korttien alla: latautuuko valittu taso vielä */
function mgmStat(){const L=megaLvl(),d=L?megaDone():1;return !L?'':d<1?`Valmistellaan: ${MGM_LV[L][0]}… ${Math.floor(d*100)} %`:`${MGM_LV[L][0]} on käytössä.`;}
function mgmPoll(){clearInterval(MGM.tm);MGM.tm=setInterval(()=>{const e=$('#mgSt');if(!e||setTab!=='mgfx'||$('#settings').hidden){clearInterval(MGM.tm);MGM.tm=0;return;}const t=mgmStat();if(e.textContent!==t)e.textContent=t;},400);}
/* puhelimessa huutomerkki ja korostettu reunus; v4.77 käyttäjä: myös tietokoneelle (Mega ja Giga huonommalla koneella), omat arvot mega.js MGOD */
const mgPhone=()=>typeof MOB!=='undefined'&&MOB.on===true;
/* v4.79 käyttäjä: "nimet voi luulla että toisinpäin" – nimi kertoo optimoinnin MÄÄRÄN (ei laatua eikä nopeutta), ja kaksi palkkia näyttää, mitä siitä seuraa */
const MGO_N=['Pois','Hyvin vähän','Vähän','Jonkin verran','Paljon','Hyvin paljon','Suurin'],MG_OPT_T=['Ei optimointia: paras kuva.','Eroa tuskin huomaa.','Näyttää lähes samalta, selvästi kevyempi.','Kaukainen metsä kevyempi, kuva hieman pehmeämpi.','Heikommalle koneelle: kaikki tehosteet näkyvät, mutta karkeampina.','Vanhalle koneelle: lyhyempi näkymä ja pehmeämpi kuva.','Nopein peli, karkein kuva. Mikään tehoste ei silti sammu.'];
const mgPreTxt=()=>mgPre()>.3?' Kevyt esiasetus keventää lisää.':'';
/* v4.78 käyttäjä: yksinkertaisemmaksi – yksi liukusäädin (7 astetta) nappirivin tilalle */
function mgOptHTML(){const ph=mgPhone(),v=mgOpSet(),own=mgOpOwn();
  return `<div class="mgOpt${v||own?' on':''}" id="mgOptRow"><div class="mgOptH"><label>${ph?'<i class="mgBang">!</i>':''}Lisäoptimointi</label><b id="mgOptN">${own?'Omat asteet':MGO_N[v]}</b><button class="uo mgAuto${MGA.on?' sel':''}" data-auto="1">Etsi sopiva</button></div>${sldHTML('sMgOpt',0,MGO_MAX,1,v)}<div class="mgOptE"><span>Pois</span><span>Suurin</span></div>${mgOptBars(v)}<span class="note keep" id="mgOptT">${mgOptTxt(v)}</span></div>`;}
function mgOptBars(v){return `<div class="mgOptQ" id="mgOptQ" style="--q:${mgOptQ(v)}"><span>Kuvan tarkkuus</span><i class="q"><b></b></i><span>Pelin nopeus</span><i class="n"><b></b></i></div>`;}
const MGO_OWN0={mgoRes:-1,mgoDist:-1,mgoVeg:-1,mgoPart:-1,mgoLight:-1};
const mgOptQ=v=>(v/MGO_MAX).toFixed(3);
function mgOptTxt(v){return MGA.on?'Haku käynnissä: palaa peliin, sopiva aste löytyy noin 10 sekunnissa.':(mgOpOwn()?'Osa-alueilla omat asteet. Säädin palauttaa kaikki samaan.':MG_OPT_T[v])+(mgPhone()&&v>=3?' 30 kuvaa sekunnissa.':'')+mgPreTxt();}
/* v4.77 "Etsi sopiva": pelin aikana kokeillaan asteita kevyimmästä alkaen, kunnes peli kulkee tavoitteessa (tietokone 50, puhelin 27 kuvaa sekunnissa). Lyhyt asettuminen ennen jokaista mittausta. */
const MGA={on:false,t:0,n:0,s:0},MGA_SET=1.4,MGA_T=1.6;
function mgAutoStart(){if(MGA.on){MGA.on=false;return;}if(!SET.mega)return;mgOptSet(0);Object.assign(MGA,{on:true,t:-MGA_SET*1.5,n:0,s:0});}
function mgAutoTick(raw){if(!megaLvl()){MGA.on=false;return;}if(state!=='play'||raw>1.5||P.dead)return;if(MEGA.lvl!==megaLvl()||MEGA.q.length>40){MGA.s+=raw;if(MGA.s<20)return;}
  MGA.t+=raw;if(MGA.t<=0){MGA.n=0;return;}MGA.n++;if(MGA.t<MGA_T||MGA.n<4)return;const f=MGA.n/MGA.t,v=mgOpSet(),w=mgMob()?27:50;
  if(f>=w||v>=MGO_MAX){MGA.on=false;msg('Lisäoptimointi: '+MGO_N[v]+' · '+Math.round(f)+' kuvaa sekunnissa');return;}
  mgOptSet(Math.min(MGO_MAX,v+(f<w*.35?3:f<w*.6?2:1)));Object.assign(MGA,{t:-MGA_SET,n:0,s:0});}
/* v4.77 oma asteikko jokaiselle osa-alueelle */
function mgOptAreas(){return `<div class="fxRows">${MGO_K.map(([k,t,d],a)=>`<div class="fxRow mgoR"><b>${t}<span class="note">${d}</span></b><div class="mgoS">${sldHTML('sMgo'+a,0,MGO_MAX,1,mgOpSet(a))}<span id="mgoN${a}">${MGO_N[mgOpSet(a)]}</span></div></div>`).join('')}</div>`;}
/* online 2.0 käyttäjä: kaikki BETA-asetukset päälle tai pois, kaksi isoa varmistusta peräkkäin */
function betaAll(on){if(on&&!MG2)return;for(const k of MEGA_KEYS)SET[k]=!!on;SET.fx=!!on;if(on){SET.megaWhere=MG_ALL;for(const [k] of GIGA_SUB)SET[k]=true;for(const [k,,o] of FX_ROWS)if(k!=='fxTone'&&k!=='fxStyle'&&!SET[k])SET[k]=o[1][0];FX.err=0;}else fxFree();MEGA.okT=0;megaTryMark(false);saveSet();applyGfx();if(typeof pause3dDirty!=='undefined')pause3dDirty=true;}
function betaAsk(on){const go=()=>{betaAll(on);renderSettings();};if(on)keyDialog('KAIKKI BETA-ASETUKSET PÄÄLLE?',[['Jatka',()=>keyDialog('OLETKO AIVAN VARMA?',[['Kaikki päälle',go],['Peruuta',null]],'Viimeinen varmistus. Peli voi hidastua paljon tai jumittua hetkeksi. Saat kaiken pois samasta kohdasta.',2)],['Peruuta',null]],'Tämä kytkee kerralla päälle Giga-grafiikan kaikkine osineen ja koko kuvan efektit. Ne ovat pelin raskaimmat asetukset. Vain hyvin tehokkaalle koneelle.',2);
  else keyDialog('KAIKKI BETA-ASETUKSET POIS?',[['Jatka',()=>keyDialog('VARMISTETAAN VIELÄ: KAIKKI POIS?',[['Kaikki pois',go],['Peruuta',null]],'Efektien valinnat jäävät muistiin, kun laitat ne myöhemmin takaisin päälle.',1)],['Peruuta',null]],'Mega-mallit, Mega-tekstuurit, Giga-grafiikka ja koko kuvan efektit sammuvat, ja peli näyttää taas tavalliselta. Muut grafiikka-asetukset eivät muutu.',1);}
function megaBind(b){const all=(s,f)=>b.querySelectorAll(s).forEach(x=>x.onclick=e=>f(x,e)),re=()=>renderSettings();mgmPoll();
  all('[data-lv]',x=>{const n=+x.dataset.lv,go=()=>{megaLevel(n);re();};if(n===mgmLvl())return;if(n===3)keyDialog('Giga-grafiikka – oletko varma?',[['Vahvista',go],['Peruuta',null]],mgPhone()?'Erittäin raskas puhelimelle. Jos puhelin kuumenee, valitse korttien alta Lisäoptimointi. Jos peli ei käynnisty, asetus menee itsestään pois.':'Erittäin raskas: vaatii tehokkaan näytönohjaimen. Jos peli nykii, valitse korttien alta Lisäoptimointi. Jos peli ei käynnisty, asetus menee itsestään pois.',2);else go();});
  if($('#sMgOpt'))bindSld('sMgOpt',i=>{$('#mgOptN').textContent=MGO_N[i];$('#mgOptT').textContent=MG_OPT_T[i];$('#mgOptQ').style.setProperty('--q',mgOptQ(i));loadPeek({mgOpt:i,...MGO_OWN0});},i=>{MGA.on=false;mgOptSet(i);re();});MGO_K.forEach((_,a)=>{if($('#sMgo'+a))bindSld('sMgo'+a,i=>{$('#mgoN'+a).textContent=MGO_N[i];loadPeek({[MGO_K[a][0]]:i});},i=>{MGA.on=false;mgOptSet(i,a);re();});});all('[data-auto]',()=>{mgAutoStart();re();});all('[data-ba]',x=>betaAsk(x.dataset.ba==='1'));all('[data-mw]',x=>{megaWhereSet(x.dataset.mw);re();});
  all('[data-gr]',x=>{gigaSubSet(x.dataset.gk,x.dataset.gr==='1');re();});all('[data-fx]',x=>{fxSet(x.dataset.fx,+x.dataset.fv);if(x.dataset.fx==='fx'&&SET.fx)MGM.open.fx=true;re();});
  all('[data-mp]',x=>{MGM.pic=x.dataset.mp;re();});
  all('[data-mt]',x=>{const s=x.closest('.mgSec'),o=MGM.open[x.dataset.mt]=!MGM.open[x.dataset.mt];s.classList.toggle('open',o);x.setAttribute('aria-expanded',String(o));s.querySelector('.mgSecC').hidden=!o;if(x.dataset.mt==='cmp')re();});
  /* koko rivi kytkee (iso kosketusalue) */
  all('.fxRow.two',(x,e)=>{if(e.target.closest('button'))return;const t=x.querySelector('.tgl');if(t&&!t.disabled)t.click();});
  const c=b.querySelector('#mgCmp');if(c){const mv=X=>{const r=c.getBoundingClientRect();if(!r.width)return;MGM.x=clamp((X-r.left)/r.width*100,2,98);c.style.setProperty('--x',MGM.x+'%');};let dn=false;
    c.onmousedown=e=>{dn=true;e.preventDefault();mv(e.clientX);const m=q=>{if(dn)mv(q.clientX);},u=()=>{dn=false;removeEventListener('mousemove',m);removeEventListener('mouseup',u);};addEventListener('mousemove',m);addEventListener('mouseup',u);};
    let sx=0,sy=0,ax=0;c.ontouchstart=e=>{const t=e.touches[0];if(!t)return;sx=t.clientX;sy=t.clientY;ax=0;};
    /* pystyveto vierittää sivua, sivuveto siirtää viivaa */
    c.addEventListener('touchmove',e=>{const t=e.touches[0];if(!t)return;if(!ax)ax=Math.abs(t.clientX-sx)>Math.abs(t.clientY-sy)+3?1:Math.abs(t.clientY-sy)>6?2:0;if(ax===1){e.preventDefault();mv(t.clientX);}},{passive:false});c.ontouchend=()=>{if(!ax)mv(sx);};}}
