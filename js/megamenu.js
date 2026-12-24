/* Hiidenmaa – megamenu.js (v4.77)
   ASETUKSET › MEGA-GRAFIIKKA (käyttäjä: "uudelleen järjestä helpommaksi uusi grafiikka"). Oma välilehti (settings.js SET_TABS 'mgfx'):
     1. tasokortit Tavallinen – Mega-mallit – Mega-tekstuurit – Giga (yksi napautus, taso sisältää edelliset), 2. puhelimen lisäoptimointi heti korttien alla (vain puhelin),
     3. avattavat osiot MGM_SEC: ennen ja jälkeen -kuvat, tekstuurien paikat, Gigan osat, koko kuvan efektit. Osio avautuu alaspäin eikä siirrä yläpuolella olevaa.
   Säännöt ennallaan (mega.js): menee päälle vain täältä, ei esiasetuksista, pikanapeista eikä profiileista; vain ulkonäkö.
   Kuvat img/mega/ ladataan vasta, kun välilehti avataan. */
'use strict';
const MGM={open:{},pic:'metsa',x:50,tm:0};
const MGM_LV=[['Tavallinen','kevein, pelin oma tyyli',0],['Mega-mallit','pyöreät ja tarkat muodot',1],['Mega-tekstuurit','lisäksi aidot pinnat, tuli ja savu',2],['Giga-grafiikka','lisäksi uusi valo, sää, vesi, kasvit ja olennot',3]];
const MGM_PIC=[['metsa','Metsä'],['ranta','Ranta'],['luola','Kalmankammio']];
const mgmImg=(p,l)=>`img/mega/${p}${l}.jpg?v=${window.HV}`;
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
  return [['cmp','Ennen ja jälkeen',0,MGM.open.cmp?'vedä viivaa':'katso ero kuvista',mgmCmpHTML],['tex','Missä tekstuurit näkyvät',2,s(wn,n),()=>mgWhereHTML()+'<p class="note">Kuinka kauas ja kuinka terävinä: Grafiikka › Tekstuurien tarkkuus ja etäisyys.</p>'],['giga','Mitä Giga uudistaa',3,s(gn,GIGA_SUB.length),gigaSubHTML],['fx','Koko kuvan efektit',-1,SET.fx===true?s(fn,FX_ROWS.length):'',fxHTML]];}
function mgmSecHTML([id,t,lv,st,html]){const L=mgmLvl(),fx=id==='fx',ok=fx?MG2&&SET.fx===true:L>=lv,op=ok&&!!MGM.open[id];
  return `<div class="mgSec${op?' open':''}${ok?'':' off'}" data-ms="${id}"><div class="mgSecH"><button type="button" class="mgSecB" data-mt="${id}"${ok?'':' disabled'} aria-expanded="${op}"><i class="mgArr"></i><b>${t}</b><span>${ok?st:fx?(MG2?'toimii kaikilla tasoilla':'ei toimi tässä selaimessa'):'tasolla '+MGM_LV[lv][0]}</span></button>${fx?mgmTgl(SET.fx===true,`data-fx="fx" data-fv="${SET.fx===true?0:1}"`,!MG2):''}</div><div class="mgSecC"${op?'':' hidden'}>${ok?html():''}</div></div>`;}
function megaHTML(){const L=mgmLvl(),ph=mgPhone();
  return `<div class="xBetaBox"><div class="mgHead"><h4 class="setSub">Mega-grafiikka <span class="betaT">BETA</span></h4><div class="betaAll"><span>Kaikki</span><button data-ba="1"${MG2?'':' disabled'}>päälle</button><button data-ba="0">pois</button></div></div>
  <p class="note keep">Valitse taso. Peli ja säännöt pysyvät samoina, vain ulkonäkö muuttuu.</p>
  <div class="mgLv">${MGM_LV.map(([t,d,n])=>{const no=n>1&&!MG2;return `<button type="button" class="mgCard${L===n?' sel':''}" data-lv="${n}"${no?' disabled':''} aria-pressed="${L===n}"><span class="mgPic" style="background-image:url('${mgmImg('metsa',n)}')"></span><b>${t}${mgmDot(n)}</b><span class="mgD">${no?'vaatii uudemman selaimen (WebGL2)':d}</span></button>`;}).join('')}</div><p class="note mgSt keep" id="mgSt">${mgmStat()}</p>
  ${ph?mgOptHTML():''}${mgmSecs().map(mgmSecHTML).join('')}
  <div class="mgFoot"><button class="btn sm" data-mb="gfx">Avaa Grafiikka</button><span class="note keep">Tavalliset grafiikka-asetukset toimivat myös Megan kanssa. ${ph?'Kevennä':'Jos peli hidastuu, kevennä'} niistä ensin piirtoetäisyyttä ja 3D-resoluutiota.</span></div></div>`;}
/* tila korttien alla: latautuuko valittu taso vielä */
function mgmStat(){const L=megaLvl();return !L?'':MEGA.lvl<L||MEGA.q&&MEGA.q.length>40?`Valmistellaan: ${MGM_LV[L][0]}…`:`${MGM_LV[L][0]} on käytössä.`;}
function mgmPoll(){clearInterval(MGM.tm);MGM.tm=setInterval(()=>{const e=$('#mgSt');if(!e||setTab!=='mgfx'||$('#settings').hidden){clearInterval(MGM.tm);MGM.tm=0;return;}const t=mgmStat();if(e.textContent!==t)e.textContent=t;},400);}
/* vain puhelinversiossa; huutomerkki ja korostettu reunus */
const mgPhone=()=>typeof MOB!=='undefined'&&MOB.on===true;
function mgOptHTML(){if(!mgPhone())return '';const v=clamp(SET.mgOpt|0,0,3),D=['Täysi laatu. Jos puhelin kuumenee tai peli nykii, kokeile Kevyttä.','Kuva hieman pehmeämpi, vähemmän hiukkasia ja kasveja. Ero on pieni.','Selvästi kevyempi. Varjot ja veden peilikuva päivittyvät harvemmin.','Viilein ja sujuvin. 30 kuvaa sekunnissa, ei hehkua, valonsäteitä eikä peilikuvaa.'];
  return `<div class="setRow ultraRow xBeta mgOpt${v?' on':''}" id="mgOptRow"><label><i class="mgBang">!</i>Puhelimen lisäoptimointi</label><div class="ultraOpts">${['Pois','Kevyt','Keski','Vahva'].map((l,i)=>`<button class="uo${i===v?' sel':''}" data-mo="${i}">${l}</button>`).join('')}</div><span class="note keep">${D[v]}${SET.mega?'':' Vaikuttaa, kun taso on Mega tai Giga.'}</span></div>`;}
/* online 2.0 käyttäjä: kaikki BETA-asetukset päälle tai pois, kaksi isoa varmistusta peräkkäin */
function betaAll(on){if(on&&!MG2)return;for(const k of MEGA_KEYS)SET[k]=!!on;SET.fx=!!on;if(on){SET.megaWhere=MG_ALL;for(const [k] of GIGA_SUB)SET[k]=true;for(const [k,,o] of FX_ROWS)if(k!=='fxTone'&&k!=='fxStyle'&&!SET[k])SET[k]=o[1][0];FX.err=0;}else fxFree();MEGA.okT=0;megaTryMark(false);saveSet();applyGfx();if(typeof pause3dDirty!=='undefined')pause3dDirty=true;}
function betaAsk(on){const go=()=>{betaAll(on);renderSettings();};if(on)keyDialog('KAIKKI BETA-ASETUKSET PÄÄLLE?',[['Jatka',()=>keyDialog('OLETKO AIVAN VARMA?',[['Kaikki päälle',go],['Peruuta',null]],'Viimeinen varmistus. Peli voi hidastua paljon tai jumittua hetkeksi. Saat kaiken pois samasta kohdasta.',2)],['Peruuta',null]],'Tämä kytkee kerralla päälle Giga-grafiikan kaikkine osineen ja koko kuvan efektit. Ne ovat pelin raskaimmat asetukset. Vain hyvin tehokkaalle koneelle.',2);
  else keyDialog('KAIKKI BETA-ASETUKSET POIS?',[['Jatka',()=>keyDialog('VARMISTETAAN VIELÄ: KAIKKI POIS?',[['Kaikki pois',go],['Peruuta',null]],'Efektien valinnat jäävät muistiin, kun laitat ne myöhemmin takaisin päälle.',1)],['Peruuta',null]],'Mega-mallit, Mega-tekstuurit, Giga-grafiikka ja koko kuvan efektit sammuvat, ja peli näyttää taas tavalliselta. Muut grafiikka-asetukset eivät muutu.',1);}
function megaBind(b){const all=(s,f)=>b.querySelectorAll(s).forEach(x=>x.onclick=e=>f(x,e)),re=()=>renderSettings();mgmPoll();
  all('[data-lv]',x=>{const n=+x.dataset.lv,go=()=>{megaLevel(n);re();};if(n===mgmLvl())return;if(n===3)keyDialog('Giga-grafiikka – oletko varma?',[['Vahvista',go],['Peruuta',null]],mgPhone()?'Erittäin raskas puhelimelle. Jos puhelin kuumenee, valitse korttien alta Lisäoptimointi. Jos peli ei käynnisty, asetus menee itsestään pois.':'Erittäin raskas: vaatii tehokkaan näytönohjaimen. Jos peli ei käynnisty, asetus menee itsestään pois.',2);else go();});
  all('[data-mo]',x=>{mgOptSet(+x.dataset.mo);re();});all('[data-ba]',x=>betaAsk(x.dataset.ba==='1'));all('[data-mw]',x=>{megaWhereSet(x.dataset.mw);re();});
  all('[data-gr]',x=>{gigaSubSet(x.dataset.gk,x.dataset.gr==='1');re();});all('[data-fx]',x=>{fxSet(x.dataset.fx,+x.dataset.fv);if(x.dataset.fx==='fx'&&SET.fx)MGM.open.fx=true;re();});
  all('[data-mb]',x=>openSettings(x.dataset.mb));all('[data-mp]',x=>{MGM.pic=x.dataset.mp;re();});
  all('[data-mt]',x=>{const s=x.closest('.mgSec'),o=MGM.open[x.dataset.mt]=!MGM.open[x.dataset.mt];s.classList.toggle('open',o);x.setAttribute('aria-expanded',String(o));s.querySelector('.mgSecC').hidden=!o;if(x.dataset.mt==='cmp')x.querySelector('span').textContent=o?'vedä viivaa':'katso ero kuvista';});
  /* koko rivi kytkee (iso kosketusalue) */
  all('.fxRow.two',(x,e)=>{if(e.target.closest('button'))return;const t=x.querySelector('.tgl');if(t&&!t.disabled)t.click();});
  const c=b.querySelector('#mgCmp');if(c){const mv=X=>{const r=c.getBoundingClientRect();if(!r.width)return;MGM.x=clamp((X-r.left)/r.width*100,2,98);c.style.setProperty('--x',MGM.x+'%');};let dn=false;
    c.onmousedown=e=>{dn=true;e.preventDefault();mv(e.clientX);const m=q=>{if(dn)mv(q.clientX);},u=()=>{dn=false;removeEventListener('mousemove',m);removeEventListener('mouseup',u);};addEventListener('mousemove',m);addEventListener('mouseup',u);};
    let sx=0,sy=0,ax=0;c.ontouchstart=e=>{const t=e.touches[0];if(!t)return;sx=t.clientX;sy=t.clientY;ax=0;};
    /* pystyveto vierittää sivua, sivuveto siirtää viivaa */
    c.addEventListener('touchmove',e=>{const t=e.touches[0];if(!t)return;if(!ax)ax=Math.abs(t.clientX-sx)>Math.abs(t.clientY-sy)+3?1:Math.abs(t.clientY-sy)>6?2:0;if(ax===1){e.preventDefault();mv(t.clientX);}},{passive:false});c.ontouchend=()=>{if(!ax)mv(sx);};}}
