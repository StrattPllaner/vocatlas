/* ================= efectos de premio (salpicadura de tinta, confeti, vibración) =================
   Partículas con Web Animations en una capa fija que no recibe toques; sin movimiento reducido no sale nada. */
var FX=(function(){
 function rm(){return typeof RM==="function"&&RM()}
 function layer(){var l=document.getElementById("fxL");if(!l){l=document.createElement("div");l.id="fxL";l.setAttribute("aria-hidden","true");document.body.appendChild(l)}return l}
 function mid(el){var r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}
 function rnd(a,b){return a+Math.random()*(b-a)}
 function bit(c){var i=document.createElement("i"),k=Math.random();i.style.background=c;
  if(k<.4){var s=rnd(6,10);i.style.width=i.style.height=s+"px";i.style.borderRadius="50%"}
  else if(k<.75){i.style.width=rnd(5,8)+"px";i.style.height=rnd(10,15)+"px";i.style.borderRadius="2px"}
  else{var s2=rnd(7,10);i.style.width=i.style.height=s2+"px";i.style.borderRadius="2px"}return i}
 /* estallido desde un punto o un elemento */
 function burst(at,cols,n,pow){if(rm()||!at)return;var p=at.nodeType?mid(at):at,L=layer();n=n||16;pow=pow||1;
  for(var j=0;j<n;j++){var i=bit(cols[j%cols.length]);i.style.left=p[0]+"px";i.style.top=p[1]+"px";L.appendChild(i);
   var a=rnd(0,Math.PI*2),d=rnd(40,95)*pow,dx=Math.cos(a)*d,dy=Math.sin(a)*d-20*pow,r=rnd(-360,360);
   var an=i.animate([{transform:"translate(-50%,-50%) scale(.4)",opacity:1},{transform:"translate(calc(-50% + "+dx+"px),calc(-50% + "+dy+"px)) rotate("+r+"deg) scale(1)",opacity:1,offset:.55},{transform:"translate(calc(-50% + "+dx*1.15+"px),calc(-50% + "+(dy+60*pow)+"px)) rotate("+r*1.6+"deg) scale(.5)",opacity:0}],{duration:rnd(700,1100),easing:"cubic-bezier(.15,.8,.3,1)"});
   an.onfinish=(function(e){return function(){e.remove()}})(i)}}
 /* confeti que cae por toda la pantalla */
 function rain(cols,n){if(rm())return;var L=layer(),W=innerWidth,H=innerHeight;n=n||70;
  for(var j=0;j<n;j++){var i=bit(cols[j%cols.length]);i.style.left=rnd(0,W)+"px";i.style.top="-20px";L.appendChild(i);
   var sw=rnd(-80,80),r=rnd(360,1080);
   var an=i.animate([{transform:"translate(0,0) rotate(0)"},{transform:"translate("+sw+"px,"+(H*.5)+"px) rotate("+r/2+"deg)",offset:.5},{transform:"translate("+(-sw/2)+"px,"+(H+40)+"px) rotate("+r+"deg)"}],{duration:rnd(1800,3000),delay:rnd(0,500),easing:"cubic-bezier(.3,.4,.6,1)",fill:"backwards"});
   an.onfinish=(function(e){return function(){e.remove()}})(i)}}
 /* texto que sube y se desvanece («+1») */
 function rise(at,t,c){if(rm()||!at)return;var p=at.nodeType?mid(at):at,s=document.createElement("b");s.className="fx-rise";s.textContent=t;s.style.color=c||"#2F80ED";s.style.left=p[0]+"px";s.style.top=p[1]+"px";layer().appendChild(s);
  var an=s.animate([{transform:"translate(-50%,-50%) scale(.4)",opacity:0},{transform:"translate(-50%,-110%) scale(1.15)",opacity:1,offset:.3},{transform:"translate(-50%,-260%) scale(1)",opacity:0}],{duration:1100,easing:"cubic-bezier(.2,.8,.3,1)"});an.onfinish=function(){s.remove()}}
 function buzz(p){try{if(!rm()&&navigator.vibrate)navigator.vibrate(p)}catch(e){}}
 function bump(el,cls){if(!el||rm())return;cls=cls||"fx-bump";el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
 var PARTY=["#2F80ED","#F6B53D","#2F86C6","#2E9E62","#FFFFFF","#E25C9B"];
 return {burst:burst,rain:rain,rise:rise,buzz:buzz,bump:bump,PARTY:PARTY,mid:mid};
})();
/* ================= el pasaporte como travesía (v5, dic 2026) =================
   Se queda igual el inicio: la tapa azul donde escribes tu nombre y aparece en dorado.
   Al confirmar, la tapa se abre y empieza la travesía: arriba, una carta de navegación con seis escalas
   (tu puerto, residencia, estudios, edad, visas y el faro de la bitácora) y un barquito que navega de una a otra.
   Cada respuesta deja una bandera clavada en su isla. Todo pasa sobre la carta, sin tarjetas:
   · Residencia: el mapa de México con una lupa de atlas sobre el Pacífico para los estados del centro;
     al tocar tu estado se clava tu bandera en él.
   · Estudios: banderas de señales colgadas de un cabo; izas la de tu grado.
   · Edad: un timón que giras hasta tu edad («Fijar rumbo»).
   · Visas: Morelos y la CDMX como dos islas; clavas tu bandera en una o en las dos.
   · Bitácora: tu tripulante (foto y nombre), cada dato como una entrada del diario de a bordo y «Listo para zarpar».
   Rumbo se queda en su ojo de buey, como en la portada. Las escalas de la carta llevan a cualquier pregunta.
   Guarda en los mismos campos de siempre: S.nick, S.grado, S.edad, S.edo y S.edoGo (solo MOR y CMX). */
var PAS=(function(){
 var SC=[
  {k:"n",t:"Nombre",c:"#2A5DB0",req:1},
  {k:"e",t:"Residencia",c:"#17807A"},
  {k:"g",t:"Estudios",c:"#2E7D4F",req:1},
  {k:"a",t:"Edad",c:"#A23B72"},
  {k:"v",t:"Visas",c:"#6E46B5"}
 ];
 var FINC="#14323F",NP=SC.length+1;
 var GRADES=[["sec3","3.º de secu","Secundaria"],["p1","1.º de prepa","Prepa"],["p2","2.º de prepa","Prepa"],["p3","3.º de prepa","Prepa"],["fin","Terminé la prepa","Después"],["uni","Ya en la uni","Universidad"]];
 var AGES=[12,13,14,15,16,17,18,19,20,21,22];
 var SEAL="#C2334D",MINE="#2F80ED";
 var cur=-1,ed=false,busy=false,closing=false,edDone=false,moving=false;
 function $p(s){return document.querySelector(s)}
 function off(){try{return localStorage.getItem("vocatlas_pas_fx")==="0"}catch(e){return false}}
 function rm(){return (typeof RM==="function"&&RM())||off()}
 function sf(k){if(typeof sfx==="function")try{sfx(k)}catch(e){}}
 function talk(t,m,a){if(typeof say==="function")try{say(t,m||"happy",a)}catch(e){}}
 function nk(){return nickOk(S.nick)?S.nick:""}
 function edoTxt(){var e=edoById(S.edo);return e?(e.id==="CMX"?"CDMX":e.n):S.edo===EDO_NONE?"Fuera de México":""}
 function edadTxt(){return typeof S.edad==="number"?(S.edad>=22?"22 o más":S.edad+" años"):S.edad==="no"?"Prefiero no decirlo":""}
 function gradoTxt(){return S.grado==="otro"?"Otro grado":S.grado?gradoName(S.grado):""}
 function goName(id){return id==="CMX"?"CDMX":"Morelos"}
 function goTxt(){return (S.edoGo||[]).filter(edoOk).map(goName).join(" y ")}
 function done(i){if(i>=SC.length)return ready();var k=SC[i].k;return k==="n"?!!nk():k==="g"?!!S.grado:k==="a"?S.edad!=null&&S.edad!=="":k==="e"?!!S.edo:(S.edoGo||[]).length>0}
 function ready(){return done(0)&&done(2)}
 function nextOpen(from){for(var i=from+1;i<SC.length;i++)if(!done(i))return i;for(var j=0;j<SC.length;j++)if(!done(j)&&SC[j].req)return j;return SC.length}
 function up(t){return String(t||"").toUpperCase()}
 function hoy(){var d=new Date();return d.getDate()+" "+["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"][d.getMonth()]+" "+d.getFullYear()}
 function isWide(){try{return matchMedia("(min-width: 900px)").matches}catch(e){return false}}
 function col(i){return i<SC.length?SC[i].c:FINC}
 function tName(i){return i<SC.length?SC[i].t:"Bitácora"}
 var ARW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';

 /* franja de cielo con Rumbo platicando: la sigue usando la meta */
 function hero(t){return '<div class="hb" aria-live="polite"><i class="hb-cl hb-c1"></i><i class="hb-cl hb-c2"></i><i class="hb-cl hb-c3"></i><i class="hb-sea"></i>'+
  '<span class="hb-rb"><i class="hb-isle"></i>'+(typeof rumboEl==="function"?rumboEl("idle"):'')+'</span><p class="hb-say">'+t+'</p></div>'}
 function wire(){var rb=document.querySelector("#flBody .hb-rb .rb");if(rb&&typeof wireRumbo==="function")try{wireRumbo(rb)}catch(e){}}
 function rbm(m,a){var rb=document.querySelector("#flBody .hb-rb .rb");if(rb&&typeof mood==="function")try{mood(rb,m,a)}catch(e){}}

 /* tinta gastada para el sello final: orilla temblorosa y huecos donde el hule no tocó el papel */
 var DEFS='<svg class="tv-defs" width="0" height="0" aria-hidden="true" focusable="false"><filter id="pvInkF" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".07 .11" numOctaves="3" seed="3" result="b"/><feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 2.4" result="m"/><feComposite in="d" in2="m" operator="in"/></filter></svg>';

 /* ---------- armazón ---------- */
 function shell(edit){
  ed=!!edit;cur=-1;closing=false;
  var hi=ed?'Esta es tu travesía. Toca la escala que quieras cambiar.':nk()?'¡Hola otra vez, '+esc(nk())+'!':'¡Hola! Soy Rumbo. Vamos a armar tu pasaporte.';
  return '<div class="pv" id="pv" data-k="n" data-mode="cover"'+(ed?' data-ed="1"':'')+'>'+DEFS+(ed&&!rm()?introHTML():'')+
   '<div class="tv-strip" id="tvStrip" role="navigation" aria-label="Escalas de tu travesía"></div>'+
   '<div class="pv-sc" id="pvSc"></div>'+
   '<div class="pv-rumbo">'+portHTML()+'<p class="hb-say pv-say" aria-live="polite">'+hi+'</p></div>'+
   '<button type="button" class="pv-fx" id="pgFx" aria-pressed="'+off()+'">Sin animaciones</button>'+
  '</div>';
 }
 function ringSVG(front){var s='<svg class="'+(front?'pv-po-fr':'pv-po-bk')+'" viewBox="0 0 100 100" aria-hidden="true">';
  if(!front)s+='<defs><radialGradient id="pvPoSky" cx="50%" cy="22%" r="85%"><stop offset="0" stop-color="#E6F5FC"/><stop offset=".65" stop-color="#B9DEF2"/><stop offset="1" stop-color="#93C7E6"/></radialGradient></defs><circle cx="50" cy="50" r="48" fill="url(#pvPoSky)"/>';
  else s+='<path d="M3 50A47 47 0 0 0 97 50" class="pv-po-lip" fill="none" stroke-width="5"/>';
  return s+'</svg>'}
 function handBox(cls,pose,mirror){var h=typeof RUMBO!=="undefined"&&RUMBO.hand?RUMBO.hand(pose,mirror):'';return '<i class="pv-gl '+cls+'">'+h+'</i>'}
 function portHTML(){var r=typeof rumboEl==="function"?rumboEl("idle left").replace('data-mood="idle"','data-mood="idle" data-side=".45"'):'';
  return '<span class="hb-rb pv-av rise">'+ringSVG(0)+'<span class="pv-pk">'+r+'</span>'+ringSVG(1)+handBox("pv-gl-grip","agarre",1)+handBox("pv-gl-pt","señalar",0)+'</span>'}
 /* Rumbo en su ojo de buey (en toda la travesía): una mano se agarra del aro y la otra hace lo de cada escala.
    Coordenadas en % de la caja de Rumbo; x,y = muñeca; r = giro (0 dedos arriba, 180 abajo). */
 var GRIP={x:23,y:73,r:-136,p:"agarre"};
 function wv(t,per){return Math.sin(t*2*Math.PI/per)}
 function burst(t,on,off){var c=t%(on+off);return c<on?Math.sin(Math.PI*c/on):0}
 var POSE={
  /* portada: saluda (se presenta) */
  n:function(t,tk){var w=burst(t,2.2,2.6);return {R:{x:93,y:34-3*w,r:12+20*w*wv(t,.62),p:"saludo"},L:GRIP,face:["happy","wink","excited","joy"],look:null}},
  /* residencia: con el índice da golpecitos hacia el mapa */
  e:function(t,tk){var tp=Math.max(0,wv(t,.5))*burst(t,1.6,1.8);return {R:{x:88,y:60+4*tp,r:148-6*tp,p:"uno"},L:{x:21,y:72,r:-140,p:"agarre"},face:["curious","amazed","happy","wow"],look:"#pvMap"}},
  /* estudios: piensa, con el índice que tamborilea en la barbilla */
  g:function(t,tk){var tap=Math.floor(t/.34)%2&&burst(t,2,1.6)>0;return {R:{x:72,y:84,r:-38+3*wv(t,3),p:tap?"pensar2":"pensar"},L:GRIP,face:["think","confused","curious","think"],look:null}},
  /* edad: cuenta con los dedos junto a la cara */
  a:function(t,tk){var Q=["uno","dos","tres","cuatro","abierta"],i=Math.floor(t/1.1)%6,b=Math.max(0,1-(t%1.1)/.25);return {R:{x:95,y:36-3*b,r:8+6*b,p:i<5?Q[i]:"relajada"},L:GRIP,face:["curious","wow","happy"],look:".tv-wheel"}},
  /* visas: se hace visera y busca islas a lo lejos */
  v:function(t,tk){return {R:{x:83,y:15+1.5*wv(t,3.2),r:-84+6*wv(t,4.4),p:"visera"},L:GRIP,face:["amazed","curious","determined","happy"],look:null,up:1}},
  /* bitácora: completa = pulgar arriba; si falta algo, señala hacia abajo lo que falta */
  fin:function(t,tk){if(!ready()){var tp=Math.max(0,wv(t,.5))*burst(t,1.4,2);return {R:{x:90,y:66+3*tp,r:160,p:"uno"},L:GRIP,face:["think","worried","curious","happy"],look:null}}
   var sh=Math.max(0,wv(t,.7))*burst(t,1.4,1.6);return {R:{x:92,y:40-5*sh,r:14+10*sh,p:"pulgar"},L:GRIP,face:["excited","proud","laugh","joy"],look:null}}};
 var PO={raf:0,t0:0,k:"",H:null,fi:0,fT:0};
 function poEls(){var av=document.querySelector("#pv .pv-av");if(!av)return null;return {av:av,rb:av.querySelector(".pv-pk .rb"),R:av.querySelector(".pv-gl-pt"),L:av.querySelector(".pv-gl-grip")}}
 function poSet(el,h){var dr=Math.max(-16,Math.min(16,-(h.vx||0)*.55)),sc=1+(h.sc||0);el.style.left=h.x.toFixed(2)+"%";el.style.top=h.y.toFixed(2)+"%";
  el.style.transform="translate(-50%,-81%) rotate("+(h.r+dr).toFixed(1)+"deg) scale("+(sc*(1-(h.sc||0)*.3)).toFixed(3)+","+(sc).toFixed(3)+")"}
 function poStart(){var E=poEls();if(!E||typeof RUMBO==="undefined"||!RUMBO.handTo)return;var pv=$p("#pv"),k=pv.getAttribute("data-k")||"n",F=POSE[k]||POSE.n;
  PO.k=k;PO.t0=performance.now();PO.fi=0;PO.fT=0;
  if(E.rb){var f0=F(0,0);if(f0.look)E.rb.setAttribute("data-look",f0.look);else E.rb.removeAttribute("data-look");E.rb.classList.toggle("g-u",!!f0.up)}
  if(!PO.H){var f1=F(0,0);PO.H={R:{x:f1.R.x,y:f1.R.y+30,r:f1.R.r,vx:0,vy:0,vr:0,p:""},L:{x:f1.L.x,y:f1.L.y+30,r:f1.L.r,vx:0,vy:0,vr:0,p:""}}}
  if(rm()){var f2=F(0,0);["R","L"].forEach(function(s){var h=f2[s],el=E[s];if(!el)return;poSet(el,h);RUMBO.handTo(el.querySelector(".rbh"),h.p,0)});return}
  if(!PO.raf)PO.raf=requestAnimationFrame(poFrame)}
 function poFrame(now){PO.raf=0;var E=poEls();if(!E||!E.rb){PO.H=null;return}
  var t=Math.max(0,(now-PO.t0)/1000),F=POSE[PO.k]||POSE.n,tk=E.rb.classList.contains("talking"),tg=F(t,tk),dt=Math.min(.05,(now-(PO.last||now))/1000);PO.last=now;
  ["R","L"].forEach(function(s){var h=PO.H[s],g=tg[s],el=E[s];if(!el)return;
   var gy=g.y+(s==="R"&&tk&&PO.k!=="fin"?-2.4*Math.abs(wv(t,.42)):0),gr=g.r+(s==="R"&&tk?4*wv(t,.84):0);
   var gp=g.p;if(s==="L"&&g.p==="agarre"&&(t%5.2)>4.6)gp="apretar";
   var K=s==="R"?150:120,C=s==="R"?13:12;
   h.vx+=(-K*(h.x-g.x)-C*h.vx)*dt;h.x+=h.vx*dt;h.vy+=(-K*(h.y-gy)-C*h.vy)*dt;h.y+=h.vy*dt;h.vr+=(-K*(h.r-gr)-C*h.vr)*dt;h.r+=h.vr*dt;
   h.sv=(h.sv||0)+(-300*(h.sc||0)-14*(h.sv||0))*dt;h.sc=(h.sc||0)+h.sv*dt;
   poSet(el,h);
   var hv=el.querySelector(".rbh");if(hv&&RUMBO.palmTf){var lg=Math.max(-22,Math.min(22,-h.vr*.06))*(s==="R"?1:-1);hv.__lag=lg;if(!hv.__raf&&hv.__h){var pgx=hv.querySelector(".hk-pg");if(pgx)pgx.setAttribute("transform",RUMBO.palmTf((hv.__h.w||0)+lg+1.5*Math.sin(t*1.7+(s==="R"?0:2)),hv.__h.cu||0))}}
   if(h.p!==gp){if(h.p&&gp!=="apretar"&&h.p!=="apretar"&&gp.indexOf("pensar")<0)h.sv+=2.2;h.p=gp;h.jt=t+1.5;RUMBO.handTo(el.querySelector(".rbh"),gp,gp==="apretar"||gp.indexOf("pensar")===0?160:300)}
   else if(t>(h.jt||0)&&RUMBO.HPS&&RUMBO.HPS[gp]){h.jt=t+1.8+Math.random()*2.2;var Q=RUMBO.HPS[gp],c=Q.c.slice(),k2=Math.floor(Math.random()*4);c[k2]=Math.min(1,c[k2]+.22);var sv2=el.querySelector(".rbh");
    RUMBO.handTo(sv2,{c:c,s:Q.s*(1+(Math.random()-.5)*.08),t:Q.t+(Math.random()-.5)*10,v:Q.v},260);setTimeout(function(){if(h.p===gp)RUMBO.handTo(sv2,gp,320)},300)}});
  if(!tk&&t-PO.fT>3.4){PO.fT=t;var L=tg.face,m=L[PO.fi++%L.length];if(typeof mood==="function")try{mood(E.rb,m,PO.fi%2?"nod":null)}catch(e){}}
  PO.raf=requestAnimationFrame(poFrame)}
 function poStop(){if(PO.raf){cancelAnimationFrame(PO.raf);PO.raf=0}PO.H=null}
 /* el logo de la app: la V de manecillas. mono = todo en un color */
 function vlogo(cls,mono){var t1=mono?'currentColor" fill-opacity=".55':'#9FB3C4',t2=mono?'currentColor" fill-opacity=".85':'#2F80ED',hub=mono?'none':'#1C5FC0';
  return '<svg class="'+cls+'" viewBox="44 62 388 388" aria-hidden="true" focusable="false"><g stroke="currentColor" stroke-width="6" stroke-linejoin="round"><path d="M80 108L110 98L256 334L222 352Z" fill="currentColor"/><path d="M80 78L110 98L80 108Z" fill="'+t1+'"/><path d="M396 108L366 98L220 334L254 352Z" fill="currentColor"/><path d="M396 78L366 98L396 108Z" fill="'+t2+'"/></g><circle cx="238" cy="378" r="41" fill="'+hub+'" stroke="currentColor" stroke-width="24"/><circle cx="238" cy="378" r="11" fill="currentColor"/></svg>'}
 /* el guante de Rumbo (la misma silueta que usa el personaje), girado para pellizcar la orilla de la tapa */
 function gloveHTML(){var G="M-3.4 3.6L-3.6 .6C-5.6 .4 -6.8 -1.4 -5.8 -2.8C-5 -3.8 -3.8 -3.4 -3.3 -2.4L-3.2 -5.4C-3.2 -7.4 -.8 -7.4 -.8 -5.4L-.8 -6.6C-.8 -8.8 1.8 -8.8 1.8 -6.6L1.8 -5.8C1.8 -7.8 4.4 -7.8 4.4 -5.8L4.4 -3.2C4.8 -4.6 6.8 -4.2 6.4 -2.6L5.2 1.6C4.8 3 4.2 3.6 3.6 3.6Z";
  return '<i class="pvi-hand"><svg viewBox="-9.5 -8 17 16"><g transform="rotate(-90)" stroke="#4B2A13" stroke-linejoin="round" stroke-linecap="round"><path d="'+G+'" fill="#FFFFFF" stroke-width=".8"/><path d="M-.8 -4.8V-2.4M1.8 -4.4V-2.2M4.4 -2.6V-1" stroke="#D9D6D0" stroke-width=".8"/><rect x="-3.8" y="3" width="8" height="2.6" rx="1.3" fill="#E4E2DE" stroke-width=".75"/></g></svg></i>'}
 /* al abrirlo desde Yo: el pasaporte cae sobre la mesa, la tapa se abre y la cámara entra a la página */
 function introHTML(){var ph=typeof skinImg==="function"?skinImg(S.skin||""):(typeof rumboEl==="function"?rumboEl("happy"):'');
  return '<div class="pv-intro" id="pvIntro" aria-hidden="true"><i class="pvi-light"></i><div class="pvi-book">'+
   '<div class="pvi-pg"><div class="pvi-top"><span class="pvi-ph">'+ph+'</span><span class="pvi-lns"><i class="pvi-ln is-s"></i><i class="pvi-ln is-b"></i><i class="pvi-ln"></i><i class="pvi-ln is-s"></i></span></div><i class="pvi-mrz"></i><i class="pvi-mrz"></i><span class="pvi-stp"></span></div>'+
   '<div class="pvi-cv"><div class="pvi-f">'+vlogo("pvi-v",1)+'<b>Pasaporte</b><small>de explorador</small>'+(nk()?'<em>'+esc(nk())+'</em>':'')+'</div><div class="pvi-b"></div>'+gloveHTML()+'</div></div></div>'}
 function intro(fin){var el=$p("#pvIntro");if(!el){fin();return}var ok=false,T=[];
  function end(){if(ok)return;ok=true;T.forEach(clearTimeout);fin();el.classList.add("out");setTimeout(function(){if(el.isConnected)el.remove()},620)}
  T.push(setTimeout(function(){sf("tap")},820),setTimeout(function(){sf("whoosh")},950),setTimeout(function(){sf("stamp")},1760));
  el.onclick=end;T.push(setTimeout(end,2300))}

 /* ================= la carta de navegación: seis escalas y el barquito ================= */
 var BOAT='<svg viewBox="0 0 34 30"><path d="M17 3V21" stroke="#4B2A13" stroke-width="1.6" stroke-linecap="round"/><path d="M18.2 4.4V19.4H29Z" fill="#FFFDF7" stroke="#4B2A13" stroke-width="1.4" stroke-linejoin="round"/><path d="M15.8 7.6V19.4H8.4Z" fill="#DCEBF7" stroke="#4B2A13" stroke-width="1.4" stroke-linejoin="round"/><path d="M17 2.6L23.4 4.3L17 6Z" fill="'+MINE+'"/><path d="M3 21.2H31L27.2 27.6Q26.6 28.6 25.2 28.6H8.8Q7.4 28.6 6.8 27.6Z" fill="#14323F" stroke="#4B2A13" stroke-width="1.4" stroke-linejoin="round"/><path d="M5.6 23.6H28.4" stroke="#E9B44C" stroke-width="1.4"/></svg>';
 var ST={W:0,H:70,P:[],L:[],rt:null,raf:0};
 function stripPts(W){var pad=Math.min(36,W*.08),P=[];for(var i=0;i<NP;i++)P.push([Math.round(pad+i*(W-2*pad)/(NP-1)),i%2?30:46]);return P}
 /* curva suave que pasa por todos los puntos (Catmull-Rom abierta) */
 function crOpen(P){var f=function(n){return n.toFixed(1)},d="M"+f(P[0][0])+" "+f(P[0][1]);
  for(var k=0;k<P.length-1;k++){var p0=P[Math.max(0,k-1)],p1=P[k],p2=P[k+1],p3=P[Math.min(P.length-1,k+2)];
   d+="C"+f(p1[0]+(p2[0]-p0[0])/6)+" "+f(p1[1]+(p2[1]-p0[1])/6)+" "+f(p2[0]-(p3[0]-p1[0])/6)+" "+f(p2[1]-(p3[1]-p1[1])/6)+" "+f(p2[0])+" "+f(p2[1])}return d}
 /* cada escala es una isla; la tuya (la primera) tiene muelle y la última es el faro. Al contestar, se clava la bandera */
 function isleSVG(i,x,y){var c=col(i),d=done(i),here=i===cur,last=i===NP-1,s='<g class="tv-is'+(d?' got':'')+(here?' here':'')+'" data-i="'+i+'">';
  s+='<ellipse class="tv-shoal" cx="'+x+'" cy="'+(y+3)+'" rx="18" ry="7"/>';
  s+='<ellipse class="tv-sand" cx="'+x+'" cy="'+(y+2)+'" rx="12.5" ry="5.4"/>';
  if(last){s+='<path class="tv-tower" d="M'+(x-3.6)+' '+(y+2)+'L'+(x-2.4)+' '+(y-14)+'H'+(x+2.4)+'L'+(x+3.6)+' '+(y+2)+'Z"/><path d="M'+(x-3.1)+' '+(y-4)+'H'+(x+3.1)+'M'+(x-2.7)+' '+(y-10)+'H'+(x+2.7)+'" stroke="'+SEAL+'" stroke-width="2.4"/>'+
   '<path class="tv-beam" d="M'+(x+3)+' '+(y-17)+'L'+(x+16)+' '+(y-22)+'V'+(y-12)+'Z"/><circle class="tv-lamp" cx="'+x+'" cy="'+(y-16.5)+'" r="3"/><path d="M'+(x-3.4)+' '+(y-14)+'H'+(x+3.4)+'" stroke="#4B2A13" stroke-width="1.4" stroke-linecap="round"/>'}
  else{s+='<ellipse class="tv-grass" cx="'+(x-1)+'" cy="'+(y+.4)+'" rx="7.4" ry="3.8"/>';
   if(i===0)s+='<path class="tv-dock" d="M'+(x+6)+' '+(y+5)+'h9M'+(x+8)+' '+(y+3.4)+'v4M'+(x+12)+' '+(y+3.4)+'v4"/>';
   s+='<path class="tv-pole" d="M'+(x+1)+' '+(y+1)+'V'+(y-17)+'"/>';
   if(d)s+='<path class="tv-cloth" d="M'+(x+1.6)+' '+(y-17)+'L'+(x+14)+' '+(y-13.2)+'L'+(x+1.6)+' '+(y-9.4)+'Z" fill="'+c+'"/>'}
  return s+'</g>'}
 function stripDraw(at){var el=$p("#tvStrip");if(!el||$p("#pv").getAttribute("data-mode")!=="sea")return;var W=Math.round(el.clientWidth)||360,H=ST.H;ST.W=W;
  var P=stripPts(W),D=P.map(function(p){return [p[0]-6,p[1]+12]});ST.P=P;
  var wv2="";for(var k=0;k<Math.round(W/34);k++){var wx=(k*53+17)%(W-14),wy=8+(k*37)%(H-16);wv2+='M'+wx+' '+wy+'q3 -2.6 6 0t6 0'}
  var dn=Math.min(Math.max(cur,0),NP-1),s='<svg class="tv-sea" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" aria-hidden="true"><path class="tv-wv" d="'+wv2+'"/>'+
   '<path class="tv-rt" id="tvRt" d="'+crOpen(D)+'"/>'+(dn>0?'<path class="tv-rt-on" d="'+crOpen(D.slice(0,dn+1))+'"/>':'')+
   P.map(function(p,i){return isleSVG(i,p[0],p[1])}).join("")+'</svg>';
  s+=P.map(function(p,i){var d=done(i);return '<button type="button" class="tv-port" data-i="'+i+'" style="left:'+(p[0]-23)+'px;top:'+(p[1]-20)+'px" aria-label="Escala '+(i+1)+': '+tName(i)+(i<SC.length?(d?', lista':SC[i].req?', falta':', opcional'):'')+'"'+(i===cur?' aria-current="step"':'')+'></button>'}).join("");
  el.innerHTML=s+'<span class="tv-boat" id="tvBoat" aria-hidden="true"><i>'+BOAT+'</i></span>';
  var rt=$p("#tvRt");ST.rt=rt;ST.L=[];
  if(rt&&rt.getTotalLength){var T=rt.getTotalLength(),N=260,pts=[];for(var q=0;q<=N;q++){var pp=rt.getPointAtLength(T*q/N);pts.push([pp.x,pp.y,T*q/N])}
   D.forEach(function(d){var b=0,bd=1e9;pts.forEach(function(p){var dd=Math.hypot(p[0]-d[0],p[1]-d[1]);if(dd<bd){bd=dd;b=p[2]}});ST.L.push(b)})}
  each(el.querySelectorAll(".tv-port"),function(b){b.onclick=function(){var i=+b.getAttribute("data-i");if(i!==cur&&!closing&&!moving){busy=false;go(i)}}});
  boatAt(ST.L[at==null?dn:at]||0)}
 function boatAt(l,rev){var b=$p("#tvBoat"),rt=ST.rt;if(!b||!rt||!rt.getPointAtLength)return;var p=rt.getPointAtLength(l),T=rt.getTotalLength(),q=rt.getPointAtLength(Math.min(T,l+3)),o=rt.getPointAtLength(Math.max(0,l-3)),a=Math.atan2(q.y-o.y,q.x-o.x)*180/Math.PI;
  b.style.transform="translate("+(p.x-15).toFixed(1)+"px,"+(p.y-25).toFixed(1)+"px) rotate("+(a*.4).toFixed(1)+"deg)"}
 /* navega por la ruta punteada de una escala a otra (más lejos, más tiempo); de regreso, la proa voltea */
 function sail(from,to,cb){var b=$p("#tvBoat");if(ST.raf){cancelAnimationFrame(ST.raf);ST.raf=0}
  if(!b||!ST.rt||rm()||ST.L[from]==null||ST.L[to]==null||from===to){if(ST.L[to]!=null)boatAt(ST.L[to]);cb&&cb();return}
  var l0=ST.L[from],l1=ST.L[to],D=Math.min(1500,560+240*Math.abs(to-from)),t0=performance.now();boatAt(l0);b.classList.add("go");b.classList.toggle("rev",to<from);sf("whoosh");
  (function fr(now){var e=Math.min(1,(now-t0)/D),q=e<.5?2*e*e:1-Math.pow(-2*e+2,2)/2;boatAt(l0+(l1-l0)*q);if(e<1)ST.raf=requestAnimationFrame(fr);else{ST.raf=0;b.classList.remove("go","rev");cb&&cb()}})(t0)}

 /* ================= escala: residencia ================= */
 function geo(){return typeof CAT!=="undefined"&&CAT.mx?CAT.mx:null}
 function nb(){return typeof CAT!=="undefined"&&CAT.mxv?CAT.mxv:null}
 var ZOOM=["CMX","MOR","MEX","TLA"],LENS={x:168,y:566,r:150};
 function bbox(ids){var G=geo(),b=[1e9,1e9,-1e9,-1e9];ids.forEach(function(id){var q=G.e[id].b;b=[Math.min(b[0],q[0]),Math.min(b[1],q[1]),Math.max(b[2],q[2]),Math.max(b[3],q[3])]});return b}
 function zbox(){var Z=bbox(ZOOM),zc=[(Z[0]+Z[2])/2,(Z[1]+Z[3])/2],zw=(Z[2]-Z[0])*1.22,zh=(Z[3]-Z[1])*1.22;return [zc[0]-zw/2,zc[1]-zh/2,zw,zh]}
 /* lo que se ve dentro de la lupa: un cuadrado alrededor del centro del país */
 function lensBox(){var R=zbox(),c=[R[0]+R[2]/2,R[1]+R[3]/2],s=Math.max(R[2],R[3])*.98;return [c[0]-s/2,c[1]-s/2,s]}
 function lensIds(){var G=geo(),L=lensBox();return Object.keys(G.e).filter(function(id){var q=G.e[id].b;return q[2]>L[0]&&q[0]<L[0]+L[2]&&q[3]>L[1]&&q[1]<L[1]+L[2]})}
 function stP(ids){var G=geo();return ids.map(function(id){return '<path class="tv-st'+(S.edo===id?' on':'')+(edoOk(id)?' ok':'')+'" data-id="'+id+'" d="'+G.e[id].d+'"><title>'+esc(id==="CMX"?"CDMX":(edoById(id)||{}).n||id)+'</title></path>'}).join("")}
 /* tu bandera clavada en el centro de tu estado */
 function pinSVG(id){var G=geo();if(!G||!G.e[id])return '';var c=G.e[id].c,code=id==="CMX"?"CDMX":String(id).slice(0,3);
  return '<g class="tv-pin" transform="translate('+c[0].toFixed(1)+' '+c[1].toFixed(1)+') scale(1.4)"><g class="tv-pin-i"><ellipse class="tv-pin-sh" cx="0" cy="0" rx="10" ry="4"/><path class="tv-pin-pole" d="M0 0V-92"/>'+
   '<path class="tv-pin-cl" d="M1.5 -92L'+(code.length>3?72:62)+' -78L1.5 -64Z" fill="'+MINE+'"/><text class="tv-pin-t" x="'+(code.length>3?24:21)+'" y="-72.5">'+code+'</text><circle cx="0" cy="-94" r="5.5" fill="#E9B44C" stroke="#4B2A13" stroke-width="2.4"/></g></g>'}
 function mapSVG(){var G=geo(),V=nb();if(!G)return '';var all=Object.keys(G.e),B=bbox(all),L=LENS,Lb=lensBox(),R=zbox(),vb=[B[0]-12,B[1]-130,B[2]-B[0]+24,Math.max(B[3],L.y+L.r)+12-(B[1]-130)];
  var nbh=V?Object.keys(V.p).filter(function(c){return /^(USA|GTM|BLZ|CUB)$/.test(c)}).map(function(c){return '<path d="'+V.p[c].d+'"/>'}).join(""):'';
  var lab=ZOOM.map(function(id){var c=G.e[id].c,n=id==="CMX"?"CDMX":id==="MEX"?"Edomex":(edoById(id)||{}).n||id;return '<text class="tv-zt" x="'+c[0]+'" y="'+(c[1]+(id==="MEX"?-12:id==="CMX"?1.5:2.5))+'">'+esc(n)+'</text>'}).join("");
  var a=-Math.PI/4.6,lx=L.x+L.r*Math.cos(a),ly=L.y+L.r*Math.sin(a);
  return '<svg class="tv-map-s" id="pvSvg" viewBox="'+vb.map(function(x){return x.toFixed(0)}).join(" ")+'" role="group" aria-label="Mapa de México: toca tu estado"><defs><clipPath id="tvLensC"><circle cx="'+L.x+'" cy="'+L.y+'" r="'+L.r+'"/></clipPath></defs>'+
   '<g class="tv-nb" aria-hidden="true">'+nbh+'</g><text class="tv-cn" x="430" y="30">ESTADOS UNIDOS</text><text class="tv-sea-t" x="560" y="640">Océano Pacífico</text><text class="tv-sea-t" x="840" y="300">Golfo de México</text>'+
   '<g class="tv-sts">'+stP(all)+'</g><rect class="tv-zr" x="'+R[0].toFixed(1)+'" y="'+R[1].toFixed(1)+'" width="'+R[2].toFixed(1)+'" height="'+R[3].toFixed(1)+'" rx="6" aria-hidden="true"/>'+
   '<path class="tv-lead" d="M'+lx.toFixed(1)+' '+ly.toFixed(1)+'L'+R[0].toFixed(1)+' '+(R[1]+R[3]).toFixed(1)+'" aria-hidden="true"/>'+
   '<g class="tv-lens"><circle class="tv-lens-bg" cx="'+L.x+'" cy="'+L.y+'" r="'+L.r+'"/><g clip-path="url(#tvLensC)"><svg id="pvZm" x="'+(L.x-L.r)+'" y="'+(L.y-L.r)+'" width="'+2*L.r+'" height="'+2*L.r+'" viewBox="'+Lb.map(function(x){return x.toFixed(1)}).join(" ")+' '+Lb[2].toFixed(1)+'">'+stP(lensIds())+lab+'</svg></g>'+
   '<circle class="tv-lens-ring" cx="'+L.x+'" cy="'+L.y+'" r="'+L.r+'"/><text class="tv-lens-t" x="'+L.x+'" y="'+(L.y-L.r-16)+'">Centro, en la lupa</text></g>'+
   '<g id="tvPinH">'+(S.edo&&S.edo!==EDO_NONE?pinSVG(S.edo):'')+'</g></svg>'}
 function act(l,r){return '<div class="tv-act">'+l+r+'</div>'}
 function goBtn(t){return '<button type="button" class="tv-go" id="pvGo">'+t+ARW+'</button>'}
 function head(i,q,hint){return '<p class="tv-eb" style="--c:'+col(i)+'">Escala '+(i+1)+' de '+NP+' · '+tName(i)+'</p><h2 class="tv-q pv-focus" id="pvQ" tabindex="-1">'+q+'</h2>'+(hint?'<p class="tv-hint">'+hint+'</p>':'')}
 function sceneE(){var lab=edoTxt();
  return head(1,"¿Dónde vives?","Toca tu estado. Los del centro están en la lupa.")+
   '<div class="tv-map" id="pvMap">'+mapSVG()+'</div>'+
   '<p class="tv-here"><span>Puerto de origen</span><b id="pvEdo">'+esc(up(lab))+'</b></p>'+
   '<div class="tv-find"><label class="sr" for="mxQ">Busca tu estado</label><input id="mxQ" class="tv-field" type="search" placeholder="o escribe tu estado" autocomplete="off" aria-controls="mxL"><div class="tv-res" id="mxL" role="group" aria-label="Estados"></div></div>'+
   act('<button type="button" class="pv-link" id="pgAbroad" aria-pressed="'+(S.edo===EDO_NONE)+'">Vivo fuera de México</button>',goBtn(S.edo?'Siguiente':'Saltar'))}
 function typeIn(el,t){if(!el)return;if(rm()){el.textContent=t;return}el.textContent="";var i=0;(function k(){if(!el.isConnected)return;el.textContent=t.slice(0,++i);if(i%2)sf("tap");if(i<t.length)setTimeout(k,45)})()}
 function pickEdo(id){if(busy)return;var G=geo(),e=edoById(id);if(!e||!G.e[id])return;busy=true;var first=!S.edo;S.edo=id;save();
  each(document.querySelectorAll(".tv-st"),function(p){p.classList.toggle("on",p.getAttribute("data-id")===id)});
  var ab=$p("#pgAbroad");if(ab)ab.setAttribute("aria-pressed","false");
  var ph=$p("#tvPinH");if(ph){ph.innerHTML=pinSVG(id);var pi=ph.querySelector(".tv-pin");if(pi&&!rm())pi.classList.add("drop")}
  sf("pop");FX.buzz(8);typeIn($p("#pvEdo"),up(id==="CMX"?"CDMX":e.n));
  talk(edoOk(id)?"¡"+(id==="CMX"?"La CDMX":e.n)+"! Ahí tengo escuelas para ti.":"¡"+e.n+"! Todavía no tengo escuelas ahí, pero ya vienen.","happy","jump");
  setTimeout(function(){sf("stamp");FX.buzz(12);earn(1);busy=false;var g=$p("#pvGo");if(g)g.firstChild.nodeValue="Siguiente";if(edDone||!first)savedMaybe(1)},rm()?0:520)}
 function listFill(q){var L=$p("#mxL");if(!L)return;if(!q){L.innerHTML="";return}var r=edoSearch(q).slice(0,5);
  L.innerHTML=r.map(function(e){return '<button type="button" class="tv-rs" data-id="'+e.id+'">'+esc(e.n)+(edoOk(e.id)?'<small>con escuelas</small>':'')+'</button>'}).join("")||'<p class="tv-none">No encontré ese estado.</p>';
  each(L.querySelectorAll("[data-id]"),function(b){b.onclick=function(){var q2=$p("#mxQ");if(q2){q2.value="";q2.blur()}L.innerHTML="";pickEdo(b.getAttribute("data-id"))}})}
 /* tocar el mapa: el estado bajo el dedo; si no hay (orilla o mar), el más cercano a pocos milímetros (también dentro de la lupa) */
 function mapTap(e){var t=e.target,id=t&&t.getAttribute&&t.getAttribute("data-id");if(id){pickEdo(id);return}
  var svg=e.currentTarget,G=geo();if(!svg||!svg.getScreenCTM)return;var p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;var q=p.matrixTransform(svg.getScreenCTM().inverse()),L=LENS,best=null,bd=26,ids=Object.keys(G.e);
  if(Math.hypot(q.x-L.x,q.y-L.y)<L.r){var Lb=lensBox(),k=Lb[2]/(2*L.r);q={x:Lb[0]+(q.x-(L.x-L.r))*k,y:Lb[1]+(q.y-(L.y-L.r))*k};bd=9;ids=lensIds()}
  ids.forEach(function(id){var c=G.e[id].c,d=Math.hypot(q.x-c[0],q.y-c[1]);if(d<bd){bd=d;best=id}});if(best)pickEdo(best)}

 /* ================= escala: estudios (banderas de señales) ================= */
 var FLG=[
  ["#2A5DB0",'<rect x="15" y="14" width="14" height="14" fill="#FFFDF7"/>'],
  ["#E9B94A",'<path d="M3 7V36H41Z" fill="#14323F"/>'],
  ["#C2334D",'<path d="M18.5 7h7v29h-7zM3 18h38v7H3z" fill="#FFFDF7"/>'],
  ["#FFFDF7",'<path d="M16 7h12v29H16z" fill="#2A5DB0"/>'],
  ["#17807A",'<path d="M3 18.5h30v6H3z" fill="#FFFDF7"/>'],
  ["#14323F",'<path d="M22 11L32 21.5L22 32L12 21.5Z" fill="#E9B94A"/>']];
 function flagSVG(n){var F=FLG[n],cl=n===4?'M3 7H41L31 21.5L41 36H3Z':'M3 7H41V36H3Z',k="tvF"+n;
  return '<svg viewBox="0 0 44 40" aria-hidden="true"><defs><clipPath id="'+k+'"><path d="'+cl+'"/></clipPath></defs><g class="tv-cl"><path d="'+cl+'" fill="'+F[0]+'"/><g clip-path="url(#'+k+')">'+F[1]+'</g><path d="'+cl+'" fill="none" stroke="#4B2A13" stroke-width="1.8" stroke-linejoin="round"/></g>'+
   '<circle cx="7" cy="5" r="2.4" fill="none" stroke="#4B2A13" stroke-width="1.6"/><circle cx="37" cy="5" r="2.4" fill="none" stroke="#4B2A13" stroke-width="1.6"/></svg>'}
 function sceneG(){var row=function(a,b){return '<div class="tv-rope">'+GRADES.slice(a,b).map(function(g,j){var n=a+j;return '<button type="button" role="radio" class="tv-fl" data-g="'+g[0]+'" aria-checked="'+(S.grado===g[0])+'">'+flagSVG(n)+'<span>'+g[1]+'</span></button>'}).join("")+'</div>'};
  return head(2,"¿En qué grado vas?","Iza la bandera de tu grado.")+
   '<div class="tv-flags" role="radiogroup" aria-labelledby="pvQ">'+row(0,3)+row(3,6)+'</div>'+
   act('<button type="button" class="pv-link" data-g="otro" aria-pressed="'+(S.grado==="otro")+'">Otro grado</button>',S.grado?goBtn("Siguiente"):'<span></span>')}
 function mark(sel,attr,val){each(document.querySelectorAll(sel),function(b){b.setAttribute(attr,String(val(b)))})}
 function pickGrado(b){if(busy)return;var g=b.getAttribute("data-g");busy=true;S.grado=g;save();
  each(document.querySelectorAll(".tv-fl"),function(o){o.setAttribute("aria-checked",String(o===b))});mark('.pv-link[data-g]',"aria-pressed",function(){return g==="otro"});
  if(b.classList.contains("tv-fl")&&!rm()){b.classList.remove("hoist");void b.offsetWidth;b.classList.add("hoist")}
  sf("pop");FX.buzz(10);talk(typeof GMSG!=="undefined"&&GMSG[g]?GMSG[g]:"Anotado.","happy","jump");
  setTimeout(function(){earn(2);busy=false;advance(2,1000)},rm()?0:360)}

 /* ================= escala: edad (el timón) ================= */
 function ageCap(a){return a<=14?"Edad de secundaria":a<=17?"Edad de prepa":a<=21?"Edad de universidad":"Nunca es tarde para estudiar"}
 var STEP=360/AGES.length,WH={th:0,k:-1,raf:0};
 function wheelSVG(){var O=' stroke="#4B2A13" stroke-width="2.6" stroke-linejoin="round"',s='<svg viewBox="-130 -140 260 270" aria-hidden="true"><g id="tvWh">';
  for(var k=0;k<8;k++)s+='<g transform="rotate('+(k*45+22.5)+')"><path d="M-3.6 -22V-80h7.2V-22Z" fill="#7A4426"'+O+'/><rect x="-6.6" y="-124" width="13.2" height="36" rx="6.6" fill="#9A5B33"'+O+'/><path d="M-2 -118V-96" stroke="#B97A4E" stroke-width="2.4" stroke-linecap="round"/></g>';
  s+='<circle r="84" fill="none" stroke="#4B2A13" stroke-width="24"/><circle r="84" fill="none" stroke="#9A5B33" stroke-width="18.6"/><circle r="91" fill="none" stroke="#B97A4E" stroke-width="2" opacity=".75"/>';
  AGES.forEach(function(n,k){s+='<text class="tv-wn" data-k="'+k+'" transform="rotate('+(k*STEP).toFixed(2)+') translate(0 -84)">'+(n===22?'22+':n)+'</text>'});
  s+='<circle r="25" fill="#E9B44C"'+O+'/><circle r="12" fill="#C68E2E"'+O+'/><path d="M-9 -16A18 18 0 0 1 12 -14" fill="none" stroke="#FCE3A0" stroke-width="3" stroke-linecap="round"/></g>';
  return s+'<path d="M-12 -139H12L0 -114Z" fill="'+col(3)+'"'+O+'/></svg>'}
 function sceneA(){return head(3,"¿Cuántos años tienes?","Gira el timón hasta tu edad.")+
   '<div class="tv-helm"><button type="button" class="tv-wb" id="tvWm" aria-label="Un año menos">−</button>'+
   '<div class="tv-wheel" id="tvWheel" tabindex="0" role="slider" aria-labelledby="pvQ" aria-valuemin="12" aria-valuemax="22">'+wheelSVG()+'</div>'+
   '<button type="button" class="tv-wb" id="tvWp" aria-label="Un año más">+</button></div>'+
   '<p class="tv-age"><b id="tvAgeV"></b><small id="tvAgeCap"></small></p>'+
   act('<button type="button" class="pv-link" id="pgNoAge" aria-pressed="'+(S.edad==="no")+'">Prefiero no decirlo</button>',goBtn("Fijar rumbo"))}
 function whRot(th){WH.th=th;var g=$p("#tvWh");if(g)g.setAttribute("transform","rotate("+th.toFixed(2)+")");var k=Math.max(0,Math.min(AGES.length-1,Math.round(-th/STEP)));if(k!==WH.k){var was=WH.k;WH.k=k;whShow(k,was>-1)}}
 function whShow(k,tick){var a=AGES[k],v=$p("#tvAgeV"),c=$p("#tvAgeCap"),w=$p("#tvWheel");if(v)v.textContent=a===22?"22 o más":a+" años";if(c)c.textContent=ageCap(a);
  if(w){w.setAttribute("aria-valuenow",a);w.setAttribute("aria-valuetext",a===22?"22 años o más":a+" años")}
  each(document.querySelectorAll(".tv-wn"),function(t){t.classList.toggle("on",+t.getAttribute("data-k")===k)});if(tick){sf("tap");FX.buzz(4)}}
 function whTo(k,anim){k=Math.max(0,Math.min(AGES.length-1,k));var t1=-k*STEP;if(WH.raf){cancelAnimationFrame(WH.raf);WH.raf=0}if(!anim||rm()){whRot(t1);return}
  var t0=WH.th,s=performance.now(),c1=1.5;(function fr(n){var e=Math.min(1,(n-s)/420),q=1+(c1+1)*Math.pow(e-1,3)+c1*Math.pow(e-1,2);whRot(t0+(t1-t0)*q);if(e<1)WH.raf=requestAnimationFrame(fr);else WH.raf=0})(s)}
 function wheelBind(){var w=$p("#tvWheel");if(!w)return;WH.k=-1;var k0=typeof S.edad==="number"?AGES.indexOf(Math.min(22,S.edad)):3;whTo(k0<0?3:k0,false);var drag=null;
  function ang(e){var r=w.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height*140/270),e.clientX-(r.left+r.width/2))*180/Math.PI}
  w.addEventListener("pointerdown",function(e){if(WH.raf){cancelAnimationFrame(WH.raf);WH.raf=0}drag={a:ang(e),th:WH.th};try{w.setPointerCapture(e.pointerId)}catch(x){}w.classList.add("drag")});
  w.addEventListener("pointermove",function(e){if(!drag)return;var a=ang(e),d=a-drag.a;if(d>180)d-=360;if(d<-180)d+=360;drag.a=a;drag.th+=d;whRot(Math.max(-(AGES.length-1)*STEP-16,Math.min(16,drag.th)))});
  function end(){if(!drag)return;drag=null;w.classList.remove("drag");whTo(Math.round(-WH.th/STEP),true)}
  w.addEventListener("pointerup",end);w.addEventListener("pointercancel",end);
  w.addEventListener("keydown",function(e){var m={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];if(m){e.preventDefault();whTo(WH.k+m,true)}else if(e.key==="Enter"){e.preventDefault();ageOk()}});
  $p("#tvWm").onclick=function(){whTo(WH.k-1,true)};$p("#tvWp").onclick=function(){whTo(WH.k+1,true)}}
 function ageSet(v){if(busy)return;busy=true;S.edad=v;save();
  var w=$p(".tv-helm");if(w&&!rm()){w.classList.remove("set");void w.offsetWidth;w.classList.add("set")}
  talk(v==="no"?"Sin problema, queda reservado.":v<=14?"¡Empiezas temprano, qué bien!":v<=17?"¡Buena edad para explorar!":"¡Nunca es tarde para elegir bien!","happy",v==="no"?"tilt":"jump");
  var nb2=$p("#pgNoAge");if(nb2)nb2.setAttribute("aria-pressed",String(v==="no"));
  sf("ok");FX.buzz(12);setTimeout(function(){earn(3);busy=false;advance(3,900)},rm()?0:300)}
 function ageOk(){ageSet(WH.k>-1?AGES[WH.k]:15)}

 /* ================= escala: visas (dos islas donde clavar tu bandera) ================= */
 var OL=' stroke="#4B2A13" stroke-width="1.8" stroke-linejoin="round"';
 function isleArt(id){var s='<ellipse class="tv-iw" cx="80" cy="96" rx="76" ry="18"/><path d="M14 94Q20 80 50 78H112Q144 80 148 94Q120 104 80 104Q36 104 14 94Z" fill="#EBD29E"'+OL+'/>';
  if(id==="MOR")s+='<path d="M38 84L68 40Q74 33 80 40L112 84Z" fill="#8C7B6E"'+OL+'/><path d="M61 50L68 40Q74 33 80 40L87 50Q81 46 77 51Q73 46 68 51Q65 47 61 50Z" fill="#FFFDF7"'+OL+'/>'+
   '<path d="M18 90Q34 64 58 84Q80 66 100 84Q122 66 144 90Z" fill="#8FC27A"'+OL+'/><path d="M118 82V64M118 66Q110 60 104 64M118 66Q126 60 132 64M118 66Q112 56 108 56M118 66Q124 56 128 56" fill="none" stroke="#4B2A13" stroke-width="1.8" stroke-linecap="round"/><path d="M118 82V64" stroke="#8A5A2E" stroke-width="2.4"/>';
  else s+='<path d="M24 88Q50 76 80 80Q112 76 138 88Z" fill="#8FC27A"'+OL+'/>'+
   '<path d="M34 84V58h16v26Z" fill="#9FB3C4"'+OL+'/><path d="M52 84V36h18v48Z" fill="#7F98A4"'+OL+'/><path d="M72 84V48h14v36Z" fill="#B9C7D2"'+OL+'/><path d="M88 84V30h16v54Z" fill="#9FB3C4"'+OL+'/><path d="M106 84V54h20v30Z" fill="#7F98A4"'+OL+'/>'+
   '<path d="M56 42h4M63 42h4M56 50h4M63 50h4M56 58h4M63 58h4M92 36h3M98 36h3M92 44h3M98 44h3M92 52h3M98 52h3M38 64h3M44 64h3M110 60h4M118 60h4" stroke="#FFF4C8" stroke-width="3"/><path d="M96 30V22" stroke="#4B2A13" stroke-width="1.6"/>';
  return s}
 function isleHTML(e){var id=e.id,on=(S.edoGo||[]).indexOf(id)>-1,ini=(nk()||"?").charAt(0).toUpperCase();
  return '<button type="button" class="tv-isle" data-go="'+id+'" aria-pressed="'+on+'"><svg viewBox="0 0 160 112" aria-hidden="true">'+isleArt(id)+
   '<g class="tv-myfl"><path class="tv-pin-pole" d="M'+(id==="MOR"?132:46)+' 92V36"/><path d="M'+(id==="MOR"?132.8:46.8)+' 36L'+(id==="MOR"?156:70)+' 43L'+(id==="MOR"?132.8:46.8)+' 50Z" fill="'+MINE+'"'+OL+'/><text class="tv-myfl-t" x="'+(id==="MOR"?141:55)+'" y="46.6">'+esc(ini)+'</text></g></svg>'+
   '<b>'+goName(id)+'</b><small>'+(on?'Tu bandera está aquí':'Toca para clavar tu bandera')+'</small></button>'}
 function sceneV(){return head(4,"¿Dónde te gustaría estudiar?","Por ahora tengo escuelas en estas dos islas. Clava tu bandera en una o en las dos.")+
   '<div class="tv-isles" role="group" aria-labelledby="pvQ">'+EDO2.map(isleHTML).join("")+'</div>'+
   act('<span></span>',goBtn((S.edoGo||[]).length?'Listo':'Después'))}
 function toggleGo(b){var id=b.getAttribute("data-go");if(!edoOk(id))return;var g=(S.edoGo||[]).slice(),i=g.indexOf(id),had=g.length>0;if(i>-1)g.splice(i,1);else g.push(id);S.edoGo=g;save();
  var on=i<0;b.setAttribute("aria-pressed",String(on));var sm=b.querySelector("small");if(sm)sm.textContent=on?"Tu bandera está aquí":"Toca para clavar tu bandera";
  var gb=$p("#pvGo");if(gb)gb.firstChild.nodeValue=g.length?"Listo":"Después";
  if(on){sf("pop");FX.buzz(10);setTimeout(function(){FX.burst(b.querySelector(".tv-myfl")||b,[MINE,"#E9B94A","#FFFFFF"],14,.7)},rm()?0:300);talk("¡Bandera clavada en "+goName(id)+"!","happy","jump");if(!had)earn(4);else stripDraw()}
  else{talk("Bandera quitada.","idle");stripDraw()}}

 /* ================= la bitácora (final) ================= */
 function tx(x,y,t,fs,max,w,ex){var len=String(t).length*fs*.62,fit=len>max?' textLength="'+max+'" lengthAdjust="spacingAndGlyphs"':'';
  return '<text x="'+x+'" y="'+y+'" font-size="'+fs+'" font-weight="'+(w||800)+'" text-anchor="middle"'+fit+(ex||'')+'>'+esc(t)+'</text>'}
 function zarparSeal(){return '<svg viewBox="0 0 230 84" aria-hidden="true"><g filter="url(#pvInkF)" fill="none" stroke="'+SEAL+'"><rect x="4" y="4" width="222" height="76" rx="10" stroke-width="4.5"/><rect x="12" y="12" width="206" height="60" rx="5" stroke-width="1.6"/></g><g filter="url(#pvInkF)" fill="'+SEAL+'">'+tx(115,47,"LISTO PARA ZARPAR",22,188,900,' letter-spacing="1"')+tx(115,64,"✦ "+hoy()+" ✦",9,110,900,' letter-spacing="1.5"')+'</g></svg>'}
 function rankLine(){if(typeof PF_RANKS==="undefined"||typeof pfLessons!=="function")return "";var n=pfLessons(),r=pfRank(n);
  return '<div class="tv-rank"><b>Rango: '+r.n+'</b><small>'+(r.next?'Sube con cada lección. Te '+(r.left===1?'falta 1':'faltan '+r.left)+' para '+r.next+'.':'Llegaste al rango más alto.')+'</small><i class="tv-rk-bar" role="progressbar" aria-label="Avance a '+(r.next||r.n)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(r.p*100)+'"><i style="width:'+Math.round(r.p*100)+'%"></i></i></div>'}
 function entry(i,lab,val){return '<button type="button" class="tv-le" data-i="'+i+'" style="--c:'+col(i)+'"><i aria-hidden="true"></i><span>'+lab+'</span><b'+(val?'':' class="is-empty"')+'>'+esc(val||"+ Agregar")+'</b></button>'}
 function sceneF(){var r=ready(),ph=typeof skinImg==="function"?skinImg(S.skin||""):(typeof rumboEl==="function"?rumboEl("happy"):'');
  return head(5,r?"Tu bitácora":"Te falta poquito",r?"Todo listo para zarpar. Toca cualquier entrada para cambiarla.":"Falta "+(!done(0)?"tu nombre":"tu grado")+". Toca «+ Agregar».")+
   '<div class="tv-log" id="pvData"><button type="button" class="tv-crew" data-i="0"><span class="tv-ph">'+ph+'</span><span class="tv-crew-t"><small>Tripulante</small><b'+(nk()?'':' class="is-empty"')+'>'+esc(nk()||"+ Agregar")+'</b></span></button>'+
   (r?'<i class="tv-zarpar" id="pvSeal">'+zarparSeal()+'</i>':'')+entry(1,"Puerto de origen",edoTxt())+entry(2,"Grado",gradoTxt())+entry(3,"Edad",edadTxt())+entry(4,"Islas destino",goTxt())+'</div>'+rankLine()+
   act('<span></span>',goBtn(r?(ed?'Guardar y seguir':'¡Zarpar!'):(!done(0)?'Poner mi nombre':'Elegir mi grado')))}

 /* ---------- portada (el inicio, igual que antes) ---------- */
 function coverScene(){var back=ed||ready();
  return '<section class="pv-s pv-cover-s" aria-labelledby="pvQ"><div class="pv-book" id="pvBook"><div class="pv-cover">'+vlogo("pv-emb",1)+''+
   '<b class="pv-ct">Pasaporte</b><small>de explorador · Vocatlas</small><span class="pv-gold" id="pvGold">'+esc(nk()||"")+'</span></div></div>'+
   '<div class="pv-card pv-card-n"><h2 class="pv-q" id="pvQ">¿Cómo te llamo?</h2><label class="sr" for="pgNick">Tu nombre o apodo</label>'+
   '<input id="pgNick" class="pv-in pv-focus" type="text" maxlength="20" autocomplete="nickname" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="Escribe tu nombre o apodo" value="'+esc(S.nick||"")+'">'+
   '<p class="pv-err" id="pgErr" aria-live="polite"></p><button type="button" class="pv-go" id="pvGo">Ese soy yo'+ARW+'</button>'+
   (back?'<button type="button" class="pv-link pv-back" id="pvToBk">Abrir mi pasaporte</button>':'')+'</div></section>'}

 /* ================= navegación ================= */
 function sceneHTML(i){var k=i<SC.length?SC[i].k:"fin";return '<section class="tv-s" data-k="'+k+'" aria-labelledby="pvQ"><div class="tv-in">'+(k==="e"?sceneE():k==="g"?sceneG():k==="a"?sceneA():k==="v"?sceneV():sceneF())+'</div></section>'}
 function setK(i){var pv=$p("#pv");if(pv){pv.setAttribute("data-k",i<SC.length?SC[i].k:"fin");pv.setAttribute("data-mode",i===0?"cover":"sea")}}
 function rumboUp(first){var av=$p(".pv-av");if(av&&!first&&!rm()){av.classList.remove("rise");void av.offsetWidth;av.classList.add("rise")}poStart()}
 function go(i){var from=cur,first=from<0,sc=$p("#pvSc");if(!sc)return;
  if(i===0){/* de vuelta a la portada */
   var old=$p("#pvSc .tv-s");function d0(){cur=0;edDone=done(0);setK(0);sc.innerHTML=coverScene();bindCover();rumboUp(first);talkFor(0,first)}
   if(old&&!rm()){moving=true;old.classList.add("out-d");setTimeout(function(){moving=false;d0()},300)}else d0();return}
  if(from<=0){/* de la portada a la travesía: la tapa se abre y el barquito sale de tu puerto */
   var cv=$p(".pv-cover");
   function d1(){cur=i;edDone=i<SC.length&&done(i);setK(i);sc.innerHTML=sceneHTML(i);bindScene(i);var anim=!first&&!rm();stripDraw(anim?0:null);
    if(anim){$p("#pvSc .tv-s").classList.add("in-u");var st=$p("#tvStrip");if(st)st.classList.add("in");setTimeout(function(){sail(0,i)},320)}
    rumboUp(first);talkFor(i,first);focusQ(first)}
   if(cv&&!first&&!rm()){moving=true;$p("#pvBook").classList.add("swing");setTimeout(function(){moving=false;d1()},620)}else d1();return}
  swap(i,i>from?1:-1,from)}
 /* entre escalas: la carta se recorre en barco y la pregunta se desliza en la misma dirección */
 function swap(i,dir,from){var sc=$p("#pvSc"),old=$p("#pvSc .tv-s"),sv=$p(".pv-saved");if(sv)sv.remove();
  if(old){old.removeAttribute("aria-labelledby");each(old.querySelectorAll("[id]"),function(x){x.removeAttribute("id")});old.setAttribute("aria-hidden","true");
   if(rm())old.remove();else{old.classList.add(dir>0?"out-l":"out-r");setTimeout(function(){if(old.isConnected)old.remove()},420)}}
  cur=i;edDone=i<SC.length&&done(i);setK(i);
  var box=document.createElement("div");box.innerHTML=sceneHTML(i);var s=box.firstChild;if(!rm())s.classList.add(dir>0?"in-r":"in-l");sc.appendChild(s);
  bindScene(i);stripDraw(from);sail(from,i);rumboUp(false);talkFor(i,false);focusQ(false)}
 function focusQ(first){var f=$p("#pvSc .tv-s:last-child .pv-focus")||$p("#pvSc .pv-focus");if(f&&!first)setTimeout(function(){try{f.focus({preventScroll:true})}catch(e){}},rm()?0:420)}
 function talkFor(i,first){var n=nk();
  if(i===0)return first?null:talk(n?"¿Cambiamos tu nombre?":"¿Cómo te llamo?","idle","look");
  if(i===1)return talk(n?"¡Bienvenido a bordo, "+n+"! ¿Dónde vives?":"¿Dónde vives? Toca tu estado.","happy","look");
  if(i===2)return talk("Iza la bandera de tu grado.","think","look");
  if(i===3)return talk("Gira el timón hasta tu edad.","curious","tilt");
  if(i===4)return talk("¿En qué isla te ves estudiando?","happy","look");
  return talk(ready()?"¡Mira tu bitácora!":"Nos falta poquito.",ready()?"happy":"think",ready()?"jump":null)}
 /* al contestar algo nuevo navega a la siguiente escala; al CAMBIAR algo que ya tenías se queda y avisa «guardado» */
 function advance(from,d){if(edDone){savedMaybe(from);return}var n=nextOpen(from);setTimeout(function(){if(cur===from&&!closing&&!moving)go(n)},rm()?200:(d||900))}
 function savedMaybe(from){setTimeout(function(){if(cur!==from||closing)return;talk(["¡Listo, cambiado!","Quedó guardado.","¡Hecho! Ya lo cambié."][Math.floor(Math.random()*3)],"happy","nod");
  var R=$p("#pvSc");if(!R||$p(".pv-saved"))return;var b=document.createElement("div");b.className="pv-saved";b.setAttribute("role","status");
  b.innerHTML='<span>Guardado</span><button type="button" class="pv-saved-go">Ver mi bitácora'+ARW+'</button>';R.appendChild(b);
  b.querySelector("button").onclick=function(){b.remove();go(SC.length)}},rm()?100:600)}
 /* al ganar una escala, su bandera se iza en la carta */
 function earn(i){stripDraw();var g=$p('.tv-is[data-i="'+i+'"]'),p=$p('.tv-port[data-i="'+i+'"]');if(!g||rm())return;g.classList.add("pop");if(p)FX.burst(p,[col(i),"#E9B94A","#FFFFFF"],10,.55)}

 /* ---------- enlazar ---------- */
 function bindCover(){busy=false;var inp=$p("#pgNick"),gold=$p("#pvGold"),g=$p("#pvGo");
  inp.addEventListener("input",function(){S.nick=inp.value.replace(/\s+/g," ").trim().slice(0,20);save();gold.textContent=S.nick;if(nickOk(S.nick))$p("#pgErr").textContent=""});
  inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();nameOk()}});g.onclick=nameOk;
  var tb=$p("#pvToBk");if(tb)tb.onclick=function(){if(nk())go(SC.length);else nameOk()};
  if(!nk())setTimeout(function(){try{inp.focus({preventScroll:true})}catch(e){}},rm()?0:500)}
 function bindScene(i){busy=false;var k=i<SC.length?SC[i].k:"fin",g=$p("#pvGo");
  if(k==="e"){var m=$p("#pvSvg");if(m)m.addEventListener("click",mapTap);
   var q=$p("#mxQ");q.addEventListener("input",function(){listFill(q.value)});q.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();var b=$p("#mxL [data-id]");if(b)b.click()}});
   $p("#pgAbroad").onclick=function(){if(busy)return;var first=S.edo!==EDO_NONE;S.edo=EDO_NONE;save();this.setAttribute("aria-pressed","true");each(document.querySelectorAll(".tv-st.on"),function(p){p.classList.remove("on")});
    var ph=$p("#tvPinH");if(ph)ph.innerHTML="";typeIn($p("#pvEdo"),"FUERA DE MÉXICO");talk("¡Bienvenido desde lejos! Igual te acompaño.","happy","tilt");
    if(first){earn(1);g.firstChild.nodeValue="Siguiente";if(edDone)savedMaybe(1)}};
   g.onclick=function(){go(nextOpen(1))}}
  if(k==="g"){each(document.querySelectorAll(".tv-fl,.pv-link[data-g]"),function(b){b.onclick=function(){pickGrado(b)}});if(g)g.onclick=function(){go(nextOpen(2))}}
  if(k==="a"){wheelBind();g.onclick=ageOk;$p("#pgNoAge").onclick=function(){ageSet("no")}}
  if(k==="v"){each(document.querySelectorAll(".tv-isle"),function(b){b.onclick=function(){toggleGo(b)}});g.onclick=function(){go(nextOpen(4))}}
  if(k==="fin"){each(document.querySelectorAll(".tv-le,.tv-crew"),function(b){b.onclick=function(){var j=+b.getAttribute("data-i");if(j!==cur)go(j)}});
   g.onclick=function(){if(!ready()){go(done(0)?2:0);return}finish()};
   var seal=$p("#pvSeal");if(seal){if(rm())seal.classList.add("in");else setTimeout(function(){if(!seal.isConnected)return;seal.classList.add("in");sf("stamp");FX.buzz([20,30,20]);setTimeout(function(){sf("win");FX.burst(seal,["#2F80ED","#C2334D","#FFFFFF","#2E9E62"],22,1);FX.rain(FX.PARTY,50)},260)},700)}}}
 function nameOk(){var e=$p("#pgErr");if(busy)return;
  if(!nk()){e.textContent=(S.nick||"").trim()?"Usa al menos una letra, porfa.":"Escribe cómo quieres que te llame.";sf("err");if(!rm())restart($p("#pgNick"),"shake");$p("#pgNick").focus();return}
  busy=true;try{$p("#pgNick").blur()}catch(x){}var gold=$p("#pvGold"),book=$p("#pvBook");
  if(!rm()){gold.classList.remove("shine");void gold.offsetWidth;gold.classList.add("shine");book.classList.remove("thud");void book.offsetWidth;book.classList.add("thud")}
  sf("ok");talk("¡Mucho gusto, "+nk()+"!","happy","jump");
  setTimeout(function(){FX.burst(gold,["#E9C46A","#FFF3C4","#F6B53D"],18,.9);sf("stamp");busy=false;
   if(edDone){savedMaybe(0);return}setTimeout(function(){if(cur===0&&!closing)go(nextOpen(0))},rm()?150:1000)},rm()?0:380)}
 /* zarpar: el barquito deja el faro atrás y sale de la carta */
 function finish(){if(closing)return;closing=true;var n=nk();
  function next(){if(typeof goStep==="function")goStep("metas",1)}
  talk("¡A zarpar, "+n+"!","happy","dance");rbm("happy","dance");sf("win");
  if(rm()){setTimeout(next,500);return}
  var b=$p("#tvBoat"),s=$p("#pvSc .tv-s");if(b)b.animate([{translate:"0 0"},{translate:"90px -4px",opacity:1,offset:.7},{translate:"140px -6px",opacity:0}],{duration:900,easing:"cubic-bezier(.5,0,.6,1)",fill:"forwards"});
  if(s)s.classList.add("out-d");setTimeout(next,900)}
 var onRs=null;
 function start(){
  wire();busy=false;
  var fx=$p("#pgFx");if(fx)fx.onclick=function(){var v=!off();try{localStorage.setItem("vocatlas_pas_fx",v?"0":"1")}catch(e){}fx.setAttribute("aria-pressed",String(v))};
  if(!onRs){onRs=function(){if($p("#tvStrip")&&cur>0&&!ST.raf)stripDraw()};addEventListener("resize",onRs)}
  var first=ready()?SC.length:nextOpen(-1);
  intro(function(){go(first)})}
 function drop(){poStop();closing=false;busy=false;moving=false;if(ST.raf){cancelAnimationFrame(ST.raf);ST.raf=0}if(WH.raf){cancelAnimationFrame(WH.raf);WH.raf=0}}
 return {shell:shell,start:start,drop:drop,hero:hero,wire:wire,show:function(i){go(i)}};
})();
