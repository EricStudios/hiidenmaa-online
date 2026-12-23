'use strict';
/* EHDOTUS (v4.65, käyttäjä: "pääukosta päivitetympi ja hienompi versio, mutta ei vaativampi – älä lisää peliin, ota kuvia").
   EI ladata pelissä. Käyttöönotto: rivi SKINS-listan loppuun (js/skins.js) tai Erämiehen b-funktion tilalle. Kuva: docs/ehdotukset/eramies_vertailu.jpg.
   Sama hahmo: ruskea kihara tukka ja parta, nahkanuttu. Uutta: kasvoissa kulmakarvat ja viikset, tuuheampi tukka vähemmillä paloilla, nutun sauma ja koristereuna,
   olkavaate ja riimusolki, nyöritetyt rannesuojat ja saappaat. Kolmioita 5 568 (nyt 6 292), osia 49 (nyt 29, muut ulkoasut 39–44). */
window.SKIN_ERAMIES_HIENO={id:'eramies2',n:'Erämies (hieno)',d:'Ehdotus',cloth:0x86643f,b(X){const {S,C,B,T}=X,h=SK_HIP,o={skin:0xe2b48c,leather:0x5e4026,fur:0x9a8262,cloth:0x86643f,pant:0x5a4632,boot:0x3f2d1c,wrap:0xa18a68,brow:0x3b2414,browH:.02,browA:.08,nose:.04,tt:.222,tb:.2};
  const m=smat(0x4a2e1a),m2=smat(0x5b3a22),lt=skF(0x5e4026),dk=skF(0x3d2817),trim=skF(0xc0a06a),br=skF(0xb8925a),sew=skF(0x6c4e2f);skBody(X,o);skHead(X,o);
  /* tukka: isommat suortuvat päälaelta sivuille ja niskaan */
  S('head',0,.375,-.03,.197,m,.98,.92,1.02,12,'h');for(const [x,y,z,r,k] of [[-.1,.485,.095,.062,1],[0,.5,.105,.066,0],[.1,.485,.095,.062,1],[-.155,.43,.045,.062,0],[.155,.43,.045,.062,0],[-.055,.53,.02,.07,0],[.065,.53,.01,.07,1],[0,.51,-.09,.08,0],[-.12,.46,-.07,.074,1],[.12,.46,-.07,.074,1],[-.18,.34,-.01,.058,1],[.18,.34,-.01,.058,1]])S('head',x,y,z,r,k?m2:m,1.1,.85,1.1,8,'h');
  for(const [x,y,z,r,k] of [[-.17,.24,-.06,.07,0],[.17,.24,-.06,.07,0],[-.11,.2,-.15,.08,1],[.11,.2,-.15,.08,1],[0,.22,-.18,.085,0],[0,.36,-.18,.085,1],[-.13,.34,-.13,.08,0],[.13,.34,-.13,.08,0],[-.06,.12,-.16,.062,0],[.06,.12,-.16,.062,1]])S('head',x,y,z,r,k?m2:m,1,1.15,.9,8,'h');
  /* parta: leukaviiva, viikset ja kärki */
  for(const [x,y,z,r,k] of [[-.15,.23,.09,.05,0],[.15,.23,.09,.05,0],[-.125,.165,.13,.056,1],[.125,.165,.13,.056,1],[-.07,.115,.165,.06,0],[.07,.115,.165,.06,0],[0,.095,.18,.062,1],[0,.045,.165,.05,0]])S('head',x,y,z,r,k?m2:m,1,1.05,1,8,'b');for(const sd of [-1,1]){const q=S('head',sd*.042,.205,.195,.034,m,1.5,.6,.7,8,'b');q.rotation.z=sd*-.35;}
  skUnder(X,m);skTuft(X,m);
  /* nuttu: etusauma, koristereunat, nyöritys */
  B('rig',.05,.62,.018,sew,0,h+.41,.138,0,0,0,'x');for(const sd of [-1,1])B('rig',.012,.62,.024,trim,sd*.032,h+.41,.138,0,0,0,'x');for(let i=0;i<4;i++)B('rig',.07,.011,.012,br,0,h+.4+i*.06,.152,0,0,i%2?.4:-.4,'x');skHem(X,skF(0x7a5a38),.2,.116,trim);
  /* olkavaate ja riimusolki */
  C('rig',.262,.292,.075,skF(0x6e5a40),0,h+.665,0,1.2,.72,10,'x');S('rig',-.12,h+.665,.178,.036,br,1,1,.45,8,'x');B('rig',.008,.04,.01,dk,-.12,h+.665,.196,0,0,0,'x');B('rig',.02,.007,.01,dk,-.115,h+.672,.196,0,0,-.6,'x');
  /* vyö: solki, roikkuva kärki, pussit */
  B('rig',.075,.075,.02,br,0,h+.1,.157);B('rig',.042,.042,.024,dk,0,h+.1,.158);B('rig',.045,.2,.016,lt,.07,h-.01,.15,-.06,0,.1,'x');skPouch(X,lt,skF(0x4a3220),-.165,-.15,.42);S('rig',.2,h+.03,.09,.05,skF(0x7a5836),1,1.2,.8,8);
  /* rannesuojat ja saappaiden nyörit */
  for(const e of ['elbowL','elbowR']){C(e,.0615,.054,.16,lt,0,-.2,0);for(const y of [-.135,-.265])C(e,y>-.2?.0665:.0585,y>-.2?.0655:.0575,.016,trim,0,y,0);}for(const k of ['kneeL','kneeR'])for(let i=0;i<3;i++)C(k,.0745,.0745,.012,trim,0,-.25-i*.05,0);
  skAcc(X,0x86643f,0xc0a06a,1);}};
