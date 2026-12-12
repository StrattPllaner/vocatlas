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
/* ================= el pasaporte como librito (v4, dic 2026) =================
   Se queda igual el inicio: la tapa azul donde escribes tu nombre y aparece en dorado.
   Al confirmar, la tapa se abre y estás DENTRO del pasaporte: cada pregunta es una página de verdad,
   se pasa la hoja para avanzar y las pestañas de índice de la orilla llevan a cualquier página.
   · Residencia: un mapa grabado en tinta (estados con línea fina, vecinos punteados, mares en cursiva) con un recuadro
     ampliado del centro, como en los atlas, para los estados chiquitos. Al elegir, tu estado se raya en tinta,
     se escribe «a máquina» y Rumbo pone el sello redondo de residencia.
   · Estudios: seis sellos fantasma; tocas el tuyo y Rumbo lo sella (su guante con el sellador).
   · Edad: un fechador con su rueda de hule; la giras y sellas.
   · Visas: las visas de Morelos y la CDMX se pegan como calcomanía (y se despegan).
   · Datos: la hoja de datos con foto, campos y línea de máquina; Rumbo pone «Listo para zarpar».
   Rumbo se asoma por arriba del libro y se agarra de la orilla. En compu el libro va abierto a dos páginas:
   la de datos (que se llena en vivo) a la izquierda y la pregunta a la derecha.
   Guarda en los mismos campos de siempre: S.nick, S.grado, S.edad, S.edo y S.edoGo (solo MOR y CMX). */
var PAS=(function(){
 var SC=[
  {k:"n",t:"Nombre",c:"#2A5DB0",req:1,ic:'<path d="M5 19l1-4L16 5l3 3L9 18z"/><path d="M14 7l3 3"/>'},
  {k:"e",t:"Residencia",c:"#17807A",ic:'<path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>'},
  {k:"g",t:"Estudios",c:"#2E7D4F",req:1,ic:'<path d="M3 9l9-4 9 4-9 4z"/><path d="M7 11v4c0 1.4 2.2 3 5 3s5-1.6 5-3v-4"/>'},
  {k:"a",t:"Edad",c:"#A23B72",ic:'<rect x="5" y="11" width="14" height="8" rx="2"/><path d="M12 11V8"/><path d="M12 4.5c.9 1 .9 2 0 2.6-.9-.6-.9-1.6 0-2.6z"/>'},
  {k:"v",t:"Visas",c:"#6E46B5",ic:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 5v14M11 10h6M11 14h4"/>'}
 ];
 var FINC="#14323F",FINIC='<rect x="5" y="3" width="14" height="18" rx="2.5"/><circle cx="12" cy="10.5" r="3.2"/><path d="M9 16.5h6"/>';
 var EN=["Holder","Residence","Studies","Age","Visas","Data"];
 var GRADES=[["sec3","3.º de secu","Secundaria"],["p1","1.º de prepa","Prepa"],["p2","2.º de prepa","Prepa"],["p3","3.º de prepa","Prepa"],["fin","Terminé la prepa","Después"],["uni","Ya en la uni","Universidad"]];
 var AGES=[12,13,14,15,16,17,18,19,20,21,22];
 var FLAG={MOR:"#2F80ED",CMX:"#C2533A"};
 var INK=SC.map(function(x){return x.c}),SEAL="#C2334D";
 var cur=-1,ed=false,busy=false,closing=false,edDone=false,flipping=false,wide=false;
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
 function done(i){var k=SC[i].k;return k==="n"?!!nk():k==="g"?!!S.grado:k==="a"?S.edad!=null&&S.edad!=="":k==="e"?!!S.edo:(S.edoGo||[]).length>0}
 function ready(){return done(0)&&done(2)}
 function nextOpen(from){for(var i=from+1;i<SC.length;i++)if(!done(i))return i;for(var j=0;j<SC.length;j++)if(!done(j)&&SC[j].req)return j;return SC.length}
 function up(t){return String(t||"").toUpperCase()}
 function hoy(){var d=new Date();return d.getDate()+" "+["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"][d.getMonth()]+" "+d.getFullYear()}
 function isWide(){try{return matchMedia("(min-width: 900px)").matches}catch(e){return false}}
 var ARW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';

 /* franja de cielo con Rumbo platicando: la sigue usando la meta */
 function hero(t){return '<div class="hb" aria-live="polite"><i class="hb-cl hb-c1"></i><i class="hb-cl hb-c2"></i><i class="hb-cl hb-c3"></i><i class="hb-sea"></i>'+
  '<span class="hb-rb"><i class="hb-isle"></i>'+(typeof rumboEl==="function"?rumboEl("idle"):'')+'</span><p class="hb-say">'+t+'</p></div>'}
 function wire(){var rb=document.querySelector("#flBody .hb-rb .rb");if(rb&&typeof wireRumbo==="function")try{wireRumbo(rb)}catch(e){}}
 function rbm(m,a){var rb=document.querySelector("#flBody .hb-rb .rb");if(rb&&typeof mood==="function")try{mood(rb,m,a)}catch(e){}}

 /* ---------- armazón ---------- */
 function shell(edit){
  ed=!!edit;cur=-1;closing=false;
  var hi=ed?'Este es tu pasaporte. Toca lo que quieras cambiar.':nk()?'¡Hola otra vez, '+esc(nk())+'!':'¡Hola! Soy Rumbo. Vamos a armar tu pasaporte.';
  return '<div class="pv" id="pv" data-k="n"'+(ed?' data-ed="1"':'')+'>'+(ed&&!rm()?introHTML():'')+
   '<div class="pv-sc" id="pvSc"></div>'+
   '<div class="pv-rumbo">'+portHTML()+'<p class="hb-say pv-say" aria-live="polite">'+hi+'</p></div>'+
   '<button type="button" class="pv-fx" id="pgFx" aria-pressed="'+off()+'">Sin animaciones</button>'+
  '</div>';
 }
 /* ---------- Rumbo: en la portada se asoma por el ojo de buey (como siempre); adentro del libro se asoma
    por arriba de la orilla y se agarra de ella. Es el mismo Rumbo: la orilla corta su cuerpo y las manos cuelgan por delante. ---------- */
 function ringSVG(front){var s='<svg class="'+(front?'pv-po-fr':'pv-po-bk')+'" viewBox="0 0 100 100" aria-hidden="true">';
  if(!front)s+='<defs><radialGradient id="pvPoSky" cx="50%" cy="22%" r="85%"><stop offset="0" stop-color="#E6F5FC"/><stop offset=".65" stop-color="#B9DEF2"/><stop offset="1" stop-color="#93C7E6"/></radialGradient></defs><circle cx="50" cy="50" r="48" fill="url(#pvPoSky)"/>';
  else s+='<path d="M3 50A47 47 0 0 0 97 50" class="pv-po-lip" fill="none" stroke-width="5"/>';
  return s+'</svg>'}
 function handBox(cls,pose,mirror){var h=typeof RUMBO!=="undefined"&&RUMBO.hand?RUMBO.hand(pose,mirror):'';return '<i class="pv-gl '+cls+'">'+h+'</i>'}
 function portHTML(){var r=typeof rumboEl==="function"?rumboEl("idle left").replace('data-mood="idle"','data-mood="idle" data-side=".45"'):'';
  return '<span class="hb-rb pv-av rise">'+ringSVG(0)+'<span class="pv-pk">'+r+'</span>'+ringSVG(1)+handBox("pv-gl-grip","agarre",1)+handBox("pv-gl-pt","señalar",0)+'</span>'}
 /* poses por página. Coordenadas en % de la caja de Rumbo; x,y = muñeca; r = giro (0 dedos arriba, 180 abajo).
    En el libro la orilla está en y=100: la mano izquierda se agarra de ella con los dedos colgando por delante. */
 var GRIP={x:23,y:73,r:-136,p:"agarre"},EDGE={x:8,y:93,r:-176,p:"agarre"};
 function wv(t,per){return Math.sin(t*2*Math.PI/per)}
 function burst(t,on,off){var c=t%(on+off);return c<on?Math.sin(Math.PI*c/on):0}
 var POSE={
  /* portada: saluda (se presenta) */
  n:function(t,tk){var w=burst(t,2.2,2.6);return {R:{x:93,y:34-3*w,r:12+20*w*wv(t,.62),p:"saludo"},L:GRIP,face:["happy","wink","excited","joy"],look:null}},
  /* residencia: se inclina y con el índice da golpecitos sobre el mapa */
  e:function(t,tk){var tp=Math.max(0,wv(t,.5))*burst(t,1.6,1.8);return {R:{x:96,y:97+5*tp,r:172-6*tp,p:"uno"},L:EDGE,face:["curious","amazed","happy","wow"],look:"#pvMap"}},
  /* estudios: piensa, con el índice que tamborilea en la barbilla */
  g:function(t,tk){var tap=Math.floor(t/.34)%2&&burst(t,2,1.6)>0;return {R:{x:72,y:84,r:-38+3*wv(t,3),p:tap?"pensar2":"pensar"},L:EDGE,face:["think","curious","confused","happy"],look:null}},
  /* edad: cuenta con los dedos junto a la cara */
  a:function(t,tk){var Q=["uno","dos","tres","cuatro","abierta"],i=Math.floor(t/1.1)%6,b=Math.max(0,1-(t%1.1)/.25);return {R:{x:97,y:40-3*b,r:8+6*b,p:i<5?Q[i]:"relajada"},L:EDGE,face:["curious","wow","happy"],look:".lb-dater"}},
  /* visas: se hace visera y busca a lo lejos */
  v:function(t,tk){return {R:{x:83,y:15+1.5*wv(t,3.2),r:-84+6*wv(t,4.4),p:"visera"},L:EDGE,face:["amazed","curious","determined","happy"],look:null,up:1}},
  /* datos: completo = pulgar arriba; si falta algo, señala hacia abajo lo que falta */
  fin:function(t,tk){if(!ready()){var tp=Math.max(0,wv(t,.5))*burst(t,1.4,2);return {R:{x:94,y:96+4*tp,r:168,p:"uno"},L:EDGE,face:["think","worried","curious","happy"],look:null}}
   var sh=Math.max(0,wv(t,.7))*burst(t,1.4,1.6);return {R:{x:94,y:42-5*sh,r:14+10*sh,p:"pulgar"},L:EDGE,face:["excited","proud","laugh","joy"],look:null}}};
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

 /* ================= tintas y sellos =================
    Todo lo sellado lleva un filtro de tinta: orilla temblorosa y huecos donde el hule no tocó el papel. */
 var DEFS='<svg class="lb-defs" width="0" height="0" aria-hidden="true" focusable="false"><filter id="pvInkF" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".07 .11" numOctaves="3" seed="3" result="b"/><feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 2.4" result="m"/><feComposite in="d" in2="m" operator="in"/></filter></svg>';
 function tx(x,y,t,fs,max,w,ex){var len=String(t).length*fs*.62,fit=len>max?' textLength="'+max+'" lengthAdjust="spacingAndGlyphs"':'';
  return '<text x="'+x+'" y="'+y+'" font-size="'+fs+'" font-weight="'+(w||800)+'" text-anchor="middle"'+fit+(ex||'')+'>'+esc(t)+'</text>'}
 var PLANE='<path d="M21 12c0-.8-.7-1.4-1.5-1.4H15L10 3H8l2.5 7.6H6L4.5 8.6H3l1 3.4-1 3.4h1.5L6 13.4h4.5L8 21h2l5-7.6h4.5c.8 0 1.5-.6 1.5-1.4z"/>';
 /* sello redondo de residencia: texto en el aro y la clave del estado al centro */
 var RN=0;
 function resSeal(){var c=INK[1],abroad=S.edo===EDO_NONE,id=abroad?"EXT":String(S.edo||"").slice(0,3),k="pvRg"+(++RN),ring="RESIDENCIA ✦ "+(abroad?"EXTRANJERO":"MÉXICO")+" ✦ "+hoy()+" ✦ ";
  return '<svg viewBox="0 0 120 120" aria-hidden="true"><defs><path id="'+k+'" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0"/></defs><g filter="url(#pvInkF)" fill="none" stroke="'+c+'"><circle cx="60" cy="60" r="56" stroke-width="3.4"/><circle cx="60" cy="60" r="34" stroke-width="1.4"/></g>'+
   '<g filter="url(#pvInkF)" fill="'+c+'"><text font-size="9.6" font-weight="900" letter-spacing=".5"><textPath href="#'+k+'" textLength="270" lengthAdjust="spacing">'+esc(ring)+'</textPath></text>'+tx(60,67,id,22,52,900,' letter-spacing="1"')+'</g></svg>'}
 /* los seis sellos de estudios: cada uno con su forma */
 function gradeStamp(n,g){var c=INK[2],W=150,H=92,sh;
  if(n===0)sh='<rect class="lb-o" x="4" y="4" width="142" height="84" rx="10" stroke-width="3.4"/><rect x="11" y="11" width="128" height="70" rx="6" stroke-width="1.2"/>';
  else if(n===1)sh='<ellipse class="lb-o" cx="75" cy="46" rx="71" ry="42" stroke-width="3.4"/><ellipse cx="75" cy="46" rx="62" ry="34" stroke-width="1.2"/>';
  else if(n===2)sh='<path class="lb-o" d="M24 4H126L146 24V68L126 88H24L4 68V24Z" stroke-width="3.4" stroke-linejoin="round"/><path d="M28 11H122L139 28V64L122 81H28L11 64V28Z" stroke-width="1.2" stroke-dasharray="4 3"/>';
  else if(n===3)sh='<rect class="lb-o" x="4" y="4" width="142" height="84" rx="42" stroke-width="3.4"/><rect x="11" y="11" width="128" height="70" rx="35" stroke-width="1.2"/>';
  else if(n===4)sh='<path class="lb-o" d="M4 16Q4 4 16 4H134Q146 4 146 16V76Q146 88 134 88H16Q4 88 4 76Z" stroke-width="3.4"/><path d="M4 30H146M4 62H146" stroke-width="1.2"/>';
  else sh='<path class="lb-o" d="M75 4L146 26V66L75 88L4 66V26Z" stroke-width="3.4" stroke-linejoin="round"/><path d="M75 12L138 31V61L75 80L12 61V31Z" stroke-width="1.2"/>';
  var big=up(g[1]).replace("TERMINÉ LA PREPA","PREPA TERMINADA").replace("YA EN LA UNI","EN LA UNI");
  return '<svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true"><g class="lb-ink" fill="none" stroke="'+c+'">'+sh+'</g><g class="lb-ink" fill="'+c+'">'+tx(75,n===4?24:30,up(g[2]),9,90,900,' letter-spacing="1.6"')+tx(75,n===4?52:56,big,big.length>12?14:17,112,900)+tx(75,n===4?79:74,"★ "+(n+1)+" ★",8,50,800)+'</g></svg>'}
 /* lo que deja el fechador sobre la línea de edad */
 function ageInk(){var c=INK[3],e=S.edad,t=typeof e==="number"?(e>=22?"22+ AÑOS":e+" AÑOS"):"RESERVADO";
  return '<svg viewBox="0 0 150 46" aria-hidden="true"><g filter="url(#pvInkF)" fill="none" stroke="'+c+'"><rect x="3" y="3" width="144" height="40" rx="4" stroke-width="2.8"/></g><g filter="url(#pvInkF)" fill="'+c+'">'+tx(75,30,t,t.length>8?17:21,124,900,' letter-spacing="2"')+'</g></svg>'}
 /* «listo para zarpar» */
 function zarparSeal(){return '<svg viewBox="0 0 230 84" aria-hidden="true"><g filter="url(#pvInkF)" fill="none" stroke="'+SEAL+'"><rect x="4" y="4" width="222" height="76" rx="10" stroke-width="4.5"/><rect x="12" y="12" width="206" height="60" rx="5" stroke-width="1.6"/></g><g filter="url(#pvInkF)" fill="'+SEAL+'">'+tx(115,47,"LISTO PARA ZARPAR",22,188,900,' letter-spacing="1"')+tx(115,64,"✦ "+hoy()+" ✦",9,110,900,' letter-spacing="2"')+'</g></svg>'}

 /* ---------- el sellador en el guante de Rumbo: entra desde arriba, presiona (ahí aparece la tinta) y se va.
    Dibujado como Rumbo: contorno café grueso y colores planos (madera, hule, tinta), nada de degradados. ---------- */
 function stamperSVG(c){var O='stroke="#4B2A13" stroke-width="2.6" stroke-linejoin="round"';
  return '<svg class="lb-stp-s" viewBox="0 0 60 84" aria-hidden="true">'+
   '<path d="M23 25Q20 36 24 44H36Q40 36 37 25Z" fill="#B8743F" '+O+'/>'+
   '<ellipse cx="30" cy="16" rx="15" ry="13" fill="#C98A55" '+O+'/><path d="M21 10Q25 5 31 5" fill="none" stroke="#F0C894" stroke-width="2.6" stroke-linecap="round"/>'+
   '<path d="M9 50Q9 44 15 44H45Q51 44 51 50V62H9Z" fill="#8A5530" '+O+'/><path d="M14 50H46" stroke="#A86A3E" stroke-width="2.4" stroke-linecap="round"/>'+
   '<rect x="6" y="62" width="48" height="8" rx="2" fill="#3A3330" '+O+'/><rect x="7.5" y="70" width="45" height="4.5" rx="1.5" fill="'+c+'" stroke="#4B2A13" stroke-width="1.6"/></svg>'}
 function stamperEl(c){var h=typeof RUMBO!=="undefined"&&RUMBO.hand?RUMBO.hand("puño"):'';var s=document.createElement("span");s.className="lb-stp";s.setAttribute("aria-hidden","true");
  s.innerHTML=stamperSVG(c)+'<i class="lb-stp-h">'+h+'</i>';var sv=s.querySelector(".rbh");if(sv&&RUMBO.handTo)RUMBO.handTo(sv,"puño",0);return s}
 /* press(lugar, tinta, al tocar el papel) */
 function press(el,c,cb){if(!el){cb&&cb();return}
  if(rm()){cb&&cb();sf("stamp");return}
  var host=el.closest(".lb")||document.body,hr=host.getBoundingClientRect(),r=el.getBoundingClientRect(),w=Math.max(54,Math.min(84,r.width*.6)),t=stamperEl(c);
  t.style.width=w+"px";t.style.left=(r.left-hr.left+r.width/2)+"px";t.style.top=(r.top-hr.top+r.height/2)+"px";host.appendChild(t);
  var an=t.animate([{transform:"translate(-10%,-210%) rotate(18deg)",opacity:0},{transform:"translate(-50%,-125%) rotate(-4deg)",opacity:1,offset:.34},{transform:"translate(-50%,-88%) scale(1.06,.9)",offset:.52},{transform:"translate(-50%,-88%) scale(1.06,.9)",offset:.64},{transform:"translate(-50%,-135%) rotate(6deg)",opacity:1,offset:.82},{transform:"translate(10%,-220%) rotate(22deg)",opacity:0}],{duration:900,easing:"cubic-bezier(.45,0,.35,1)"});
  setTimeout(function(){cb&&cb();sf("stamp");FX.buzz(12);var th=document.createElement("i");th.className="lb-thump";th.style.left=(r.left-hr.left+r.width/2)+"px";th.style.top=(r.top-hr.top+r.height/2)+"px";th.style.setProperty("--c",c);host.appendChild(th);setTimeout(function(){th.remove()},600)},480);
  an.onfinish=function(){t.remove()};setTimeout(function(){if(t.isConnected)t.remove()},1400)}

 /* ================= el libro ================= */
 function tabs(){var L=SC.map(function(x,i){var d=done(i);return '<button type="button" class="lb-tab'+(d?' got':'')+(i===cur?' cur':'')+'" data-i="'+i+'" style="--c:'+x.c+'" aria-label="Página '+(i+1)+': '+x.t+(d?', lista':x.req?', falta':', opcional')+'"'+(i===cur?' aria-current="page"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true">'+x.ic+'</svg><span>'+x.t+'</span>'+(d?'<i aria-hidden="true"></i>':'')+'</button>'});
  L.push('<button type="button" class="lb-tab lb-tab-fin'+(cur>=SC.length?' cur':'')+(ready()?' got':'')+'" data-i="'+SC.length+'" style="--c:'+FINC+'" aria-label="Página de datos"'+(cur>=SC.length?' aria-current="page"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true">'+FINIC+'</svg><span>Datos</span></button>');
  return L.join("")}
 function tabsUpd(){var t=$p("#pvTabs");if(!t)return;t.innerHTML=tabs();bindTabs()}
 function bindTabs(){each(document.querySelectorAll(".lb-tab"),function(b){b.onclick=function(){var i=+b.getAttribute("data-i");if(i!==cur&&!closing&&!flipping){busy=false;go(i)}}})}
 function bookHTML(){wide=isWide();
  return '<div class="lb" id="pvBk">'+DEFS+'<i class="lb-cv" aria-hidden="true"></i>'+
   (wide?'<div class="lb-pg lb-l" id="pvL">'+dataPage()+'</div>':'')+
   '<div class="lb-pg lb-r" id="pvR"></div><div class="lb-tabs" id="pvTabs" role="navigation" aria-label="Páginas de tu pasaporte">'+tabs()+'</div></div>'}
 /* cada página: encabezado «a máquina», marca de agua y su número */
 function pageWrap(i,inner){var fs=i>=SC.length&&wide,t=i<SC.length?SC[i].t:fs?"Sellos":"Datos";
  return '<div class="lb-sheet" style="--pc:'+(i<SC.length?SC[i].c:FINC)+'"><i class="lb-wm" aria-hidden="true">'+vlogo("",1)+'</i>'+
   '<header class="lb-hd" aria-hidden="true"><span>Pág. '+("0"+(i<SC.length?i+1:fs?6:1)).slice(-2)+'</span><b>'+t+' / '+(fs?"Stamps":EN[i])+'</b></header>'+inner+'<i class="lb-num" aria-hidden="true">'+(i<SC.length?i+1:fs?6:1)+'</i></div>'}

 /* ---------- página: residencia ---------- */
 function geo(){return typeof CAT!=="undefined"&&CAT.mx?CAT.mx:null}
 function nb(){return typeof CAT!=="undefined"&&CAT.mxv?CAT.mxv:null}
 var ZOOM=["CMX","MOR","MEX","TLA"];
 function bbox(ids){var G=geo(),b=[1e9,1e9,-1e9,-1e9];ids.forEach(function(id){var q=G.e[id].b;b=[Math.min(b[0],q[0]),Math.min(b[1],q[1]),Math.max(b[2],q[2]),Math.max(b[3],q[3])]});return b}
 function zbox(){var Z=bbox(ZOOM),zc=[(Z[0]+Z[2])/2,(Z[1]+Z[3])/2],zw=(Z[2]-Z[0])*1.22,zh=(Z[3]-Z[1])*1.22;return [zc[0]-zw/2,zc[1]-zh/2,zw,zh]}
 function stP(ids){var G=geo();return ids.map(function(id){return '<path class="lb-st'+(S.edo===id?' on':'')+(edoOk(id)?' ok':'')+'" data-id="'+id+'" d="'+G.e[id].d+'"><title>'+esc(id==="CMX"?"CDMX":(edoById(id)||{}).n||id)+'</title></path>'}).join("")}
 var HATCH='<pattern id="pvHatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#17807A" fill-opacity=".14"/><line x1="0" y1="0" x2="0" y2="9" stroke="#17807A" stroke-width="3.2"/></pattern>';
 /* el mapa grande: estados con línea fina, vecinos punteados, mares en cursiva y el recuadro del centro marcado */
 function mapSVG(){var G=geo(),V=nb();if(!G)return '';var all=Object.keys(G.e),B=bbox(all),pad=10,vb=[B[0]-pad,B[1]-pad,B[2]-B[0]+pad*2,B[3]-B[1]+pad*2],R=zbox();
  var nbh=V?Object.keys(V.p).filter(function(c){return /^(USA|GTM|BLZ|CUB)$/.test(c)}).map(function(c){return '<path d="'+V.p[c].d+'"/>'}).join(""):'';
  return '<svg class="lb-map-s" id="pvSvg" viewBox="'+vb.map(function(x){return x.toFixed(0)}).join(" ")+'" role="group" aria-label="Mapa de México: toca tu estado"><defs>'+HATCH+'</defs>'+
   '<g class="lb-nb" aria-hidden="true">'+nbh+'</g><text class="lb-cn" x="430" y="28">ESTADOS UNIDOS</text><text class="lb-sea" x="250" y="520">Océano Pacífico</text><text class="lb-sea" x="840" y="300">Golfo de México</text>'+
   '<g class="lb-sts">'+stP(all)+'</g><rect class="lb-zr" x="'+R[0]+'" y="'+R[1]+'" width="'+R[2]+'" height="'+R[3]+'" aria-hidden="true"/></svg>'}
 /* el recuadro ampliado del centro (CDMX, Morelos, Tlaxcala, Edomex y sus orillas), como en los atlas */
 function zoomSVG(){var G=geo();if(!G)return '';var R=zbox(),all=Object.keys(G.e),inZ=all.filter(function(id){var q=G.e[id].b;return q[2]>R[0]&&q[0]<R[0]+R[2]&&q[3]>R[1]&&q[1]<R[1]+R[3]});
  return '<svg class="lb-zin" id="pvZm" viewBox="'+R.map(function(x){return x.toFixed(1)}).join(" ")+'" preserveAspectRatio="xMidYMid slice" role="group" aria-label="Centro del país, ampliado">'+stP(inZ)+
   ZOOM.map(function(id){var c=G.e[id].c,n=id==="CMX"?"CDMX":id==="MEX"?"Edomex":(edoById(id)||{}).n||id;return '<text class="lb-zt" x="'+c[0]+'" y="'+(c[1]+(id==="MEX"?-11:id==="CMX"?1.5:2))+'">'+esc(n)+'</text>'}).join("")+'</svg>'}
 function pageE(){var lab=edoTxt();
  return pageWrap(1,'<h2 class="lb-q pv-focus" id="pvQ" tabindex="-1">¿Dónde vives?</h2><p class="lb-hint">Toca tu estado. Los del centro también están en grande abajo.</p>'+
   '<div class="lb-map" id="pvMap">'+mapSVG()+'</div>'+
   '<div class="lb-row"><div class="lb-zoom">'+zoomSVG()+'<small>Centro · ampliado</small></div>'+
   '<div class="lb-line lb-line-e"><span>Vive en</span><b id="pvEdo" class="lb-typed">'+esc(up(lab))+'</b><i class="lb-seal" id="pvSealE">'+(S.edo?resSeal():'')+'</i></div></div>'+
   '<div class="lb-find"><label class="sr" for="mxQ">Busca tu estado</label><input id="mxQ" class="lb-field" type="search" placeholder="o escríbelo aquí" autocomplete="off" aria-controls="mxL"><div class="lb-res" id="mxL" role="group" aria-label="Estados"></div></div>'+
   '<div class="lb-act"><button type="button" class="lb-link" id="pgAbroad" aria-pressed="'+(S.edo===EDO_NONE)+'">Vivo fuera de México</button><button type="button" class="lb-go" id="pvGo">'+(S.edo?'Siguiente':'Saltar')+ARW+'</button></div>')}
 function typeIn(el,t){if(!el)return;if(rm()){el.textContent=t;return}el.textContent="";var i=0;(function k(){if(!el.isConnected)return;el.textContent=t.slice(0,++i);if(i%2)sf("tap");if(i<t.length)setTimeout(k,45)})()}
 function pickEdo(id){if(busy)return;var G=geo(),e=edoById(id);if(!e||!G.e[id])return;busy=true;var first=!S.edo;S.edo=id;save();
  each(document.querySelectorAll(".lb-st"),function(p){p.classList.toggle("on",p.getAttribute("data-id")===id)});
  var ab=$p("#pgAbroad");if(ab)ab.setAttribute("aria-pressed","false");
  sf("pop");FX.buzz(8);typeIn($p("#pvEdo"),up(id==="CMX"?"CDMX":e.n));
  talk(edoOk(id)?"¡"+(id==="CMX"?"La CDMX":e.n)+"! Ahí tengo escuelas para ti.":"¡"+e.n+"! Todavía no tengo escuelas ahí, pero ya vienen.","happy","jump");
  var sl=$p("#pvSealE");setTimeout(function(){press(sl,INK[1],function(){if(sl){sl.innerHTML=resSeal();sl.classList.remove("in");void sl.offsetWidth;sl.classList.add("in")}earn(1);busy=false;var g=$p("#pvGo");if(g)g.firstChild.nodeValue="Siguiente";if(edDone||!first)savedMaybe(1)})},rm()?0:500)}
 function listFill(q){var L=$p("#mxL");if(!L)return;if(!q){L.innerHTML="";return}var r=edoSearch(q).slice(0,5);
  L.innerHTML=r.map(function(e){return '<button type="button" class="lb-rs" data-id="'+e.id+'">'+esc(e.n)+(edoOk(e.id)?'<small>con escuelas</small>':'')+'</button>'}).join("")||'<p class="lb-none">No encontré ese estado.</p>';
  each(L.querySelectorAll("[data-id]"),function(b){b.onclick=function(){var q2=$p("#mxQ");if(q2){q2.value="";q2.blur()}L.innerHTML="";pickEdo(b.getAttribute("data-id"))}})}
 /* tocar el mapa: el estado bajo el dedo; si no hay (orilla o mar), el más cercano a pocos milímetros */
 function mapTap(e){var t=e.target,id=t&&t.getAttribute&&t.getAttribute("data-id");if(id){pickEdo(id);return}
  var svg=e.currentTarget,G=geo();if(!svg||!svg.getScreenCTM)return;var p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;var q=p.matrixTransform(svg.getScreenCTM().inverse()),best=null,bd=26;
  if(svg.id==="pvZm")bd=14;Object.keys(G.e).forEach(function(k){var c=G.e[k].c,d=Math.hypot(q.x-c[0],q.y-c[1]);if(d<bd){bd=d;best=k}});if(best)pickEdo(best)}

 /* ---------- página: estudios ---------- */
 var ROTG=[-6,4,-3,7,-5,3];
 function pageG(){return pageWrap(2,'<h2 class="lb-q pv-focus" id="pvQ" tabindex="-1">¿En qué grado vas?</h2><p class="lb-hint">Toca tu sello y Rumbo lo pone.</p>'+
   '<div class="lb-grades" role="radiogroup" aria-labelledby="pvQ">'+GRADES.map(function(g,n){return '<button type="button" role="radio" class="lb-gs" data-g="'+g[0]+'" aria-checked="'+(S.grado===g[0])+'" aria-label="'+g[1]+'" style="--r:'+ROTG[n]+'deg">'+gradeStamp(n,g)+'</button>'}).join("")+'</div>'+
   '<div class="lb-act"><button type="button" class="lb-link" data-g="otro" aria-pressed="'+(S.grado==="otro")+'">Otro grado</button>'+(S.grado?'<button type="button" class="lb-go" id="pvGo">Siguiente'+ARW+'</button>':'<span></span>')+'</div>')}
 function pickGrado(b){if(busy)return;var g=b.getAttribute("data-g");busy=true;S.grado=g;save();
  var stp=b.classList.contains("lb-gs");
  each(document.querySelectorAll(".lb-gs"),function(o){if(o!==b)o.setAttribute("aria-checked","false")});mark('.lb-link[data-g]',"aria-pressed",function(){return g==="otro"});
  talk(typeof GMSG!=="undefined"&&GMSG[g]?GMSG[g]:"Anotado.","happy","jump");
  press(stp?b:null,INK[2],function(){if(stp){b.setAttribute("aria-checked","true");b.classList.remove("in");void b.offsetWidth;b.classList.add("in")}else sf("pop");earn(2);busy=false;advance(2,1100)})}

 /* ---------- página: edad (fechador) ---------- */
 function ageCap(a){return a<=14?"Edad de secundaria":a<=17?"Edad de prepa":a<=21?"Edad de universidad":"Nunca es tarde para estudiar"}
 function daterSVG(){var O='stroke="#4B2A13" stroke-width="3" stroke-linejoin="round"';
  return '<svg class="lb-dt-s" viewBox="0 0 220 190" aria-hidden="true">'+
   '<ellipse cx="110" cy="24" rx="30" ry="20" fill="#3A3330" '+O+'/><path d="M94 16Q102 9 114 9" stroke="#6C625C" stroke-width="3" fill="none" stroke-linecap="round"/>'+
   '<path d="M100 40H120V60H100Z" fill="#5A6E78" '+O+'/>'+
   '<path d="M30 74Q30 60 44 60H176Q190 60 190 74V150H30Z" fill="#7F98A4" '+O+'/>'+
   '<path d="M40 70H180" stroke="#A9BEC8" stroke-width="3" stroke-linecap="round"/>'+
   '<rect x="58" y="74" width="104" height="70" rx="8" fill="#2F2A28" '+O+'/>'+
   '<g '+O+' fill="#5A6E78"><circle cx="30" cy="106" r="16"/><circle cx="190" cy="106" r="16"/></g>'+
   '<g stroke="#3B4A52" stroke-width="2"><path d="M22 100H38M22 106H38M22 112H38M182 100H198M182 106H198M182 112H198"/></g>'+
   '<rect x="38" y="150" width="144" height="16" rx="3" fill="#3A3330" '+O+'/><rect x="40" y="166" width="140" height="8" rx="2" fill="'+INK[3]+'" stroke="#4B2A13" stroke-width="2"/></svg>'}
 function pageA(){var a=typeof S.edad==="number"?Math.min(22,S.edad):15;
  return pageWrap(3,'<h2 class="lb-q pv-focus" id="pvQ" tabindex="-1">¿Cuántos años tienes?</h2><p class="lb-hint">Gira la rueda del fechador y séllalo.</p>'+
   '<div class="lb-dater"><div class="lb-dt">'+daterSVG()+'<div class="lb-wheel" id="pvRib" tabindex="0" role="spinbutton" aria-labelledby="pvQ" aria-valuemin="12" aria-valuemax="22" aria-valuenow="'+a+'"><i class="lb-wpad"></i>'+AGES.map(function(n){return '<span class="lb-wi" data-a="'+n+'">'+(n===22?'22+':n)+'</span>'}).join("")+'<i class="lb-wpad"></i></div></div>'+
   '<p class="lb-cap" id="pvAgeCap">'+ageCap(a)+'</p></div>'+
   '<div class="lb-line lb-line-a"><span>Edad</span><i class="lb-ageink" id="pvAgeInk">'+(S.edad!=null&&S.edad!==""?ageInk():'')+'</i></div>'+
   '<div class="lb-act"><button type="button" class="lb-link" id="pgNoAge" aria-pressed="'+(S.edad==="no")+'">Prefiero no decirlo</button><button type="button" class="lb-go" id="pvGo">Sellar'+ARW+'</button></div>')}
 var WH=46;
 function wheel(){var w=$p("#pvRib");if(!w)return;var items=[].slice.call(w.querySelectorAll(".lb-wi")),last=-1,raf=0;
  function idx(){return Math.max(0,Math.min(AGES.length-1,Math.round(w.scrollTop/WH)))}
  function paint(){raf=0;var c=w.scrollTop/WH;items.forEach(function(it,n){var d=Math.min(1.6,Math.abs(n-c));it.style.transform="perspective(200px) rotateX("+((n-c)*-32).toFixed(1)+"deg) scale("+(1-d*.18).toFixed(3)+")";it.style.opacity=(1-d*.5).toFixed(2)});
   var i=idx();if(i!==last){if(last>-1){sf("tap");FX.buzz(4);var av=$p(".pv-av");if(av&&!rm()){av.classList.remove("nod");void av.offsetWidth;av.classList.add("nod")}}last=i;
    var cap=$p("#pvAgeCap");if(cap)cap.textContent=ageCap(AGES[i]);w.setAttribute("aria-valuenow",AGES[i]);w.setAttribute("aria-valuetext",AGES[i]===22?"22 años o más":AGES[i]+" años")}}
  w.addEventListener("scroll",function(){if(!raf)raf=requestAnimationFrame(paint)},{passive:true});
  function to(i,sm){i=Math.max(0,Math.min(AGES.length-1,i));w.scrollTo({top:i*WH,behavior:sm&&!rm()?"smooth":"auto"})}
  w.addEventListener("keydown",function(e){var m={ArrowUp:-1,ArrowDown:1,ArrowLeft:-1,ArrowRight:1}[e.key];if(m){e.preventDefault();to(idx()+m,true)}else if(e.key==="Enter"){e.preventDefault();ageOk()}});
  items.forEach(function(it,n){it.onclick=function(){to(n,true)}});
  var st=typeof S.edad==="number"?AGES.indexOf(Math.min(22,S.edad)):3;requestAnimationFrame(function(){to(st<0?3:st,false);paint()});
  wheel.val=function(){return AGES[idx()]}}
 function ageSet(v){if(busy)return;busy=true;S.edad=v;save();
  var dt=$p(".lb-dt");if(dt&&!rm()){dt.classList.remove("press");void dt.offsetWidth;dt.classList.add("press")}
  talk(v==="no"?"Sin problema, queda reservado.":v<=14?"¡Empiezas temprano, qué bien!":v<=17?"¡Buena edad para explorar!":"¡Nunca es tarde para elegir bien!","happy",v==="no"?"tilt":"jump");
  var nb2=$p("#pgNoAge");if(nb2)nb2.setAttribute("aria-pressed",String(v==="no"));
  var out=$p("#pvAgeInk");setTimeout(function(){if(out){out.innerHTML=ageInk();out.classList.remove("in");void out.offsetWidth;out.classList.add("in")}sf("stamp");FX.buzz(12);earn(3);busy=false;advance(3,1000)},rm()?0:380)}
 function ageOk(){ageSet(wheel.val?wheel.val():15)}

 /* ---------- página: visas (calcomanías que se pegan) ---------- */
 function visaHTML(e){var id=e.id,on=(S.edoGo||[]).indexOf(id)>-1,n=goName(id),ph=typeof skinImg==="function"?skinImg(S.skin||""):'';
  var mz=("V<MEX"+id+"<<"+(String(nk()).normalize?String(nk()).normalize("NFD").replace(/[̀-ͯ]/g,""):nk()).toUpperCase().replace(/[^A-Z0-9]+/g,"<")+"<<<<<<<<<<<<<<<<<<<<<<<<<<").slice(0,30);
  return '<button type="button" class="lb-visa" data-go="'+id+'" aria-pressed="'+on+'" style="--fc:'+FLAG[id]+'"><span class="lb-vz-e"><b>Visa · '+n+'</b><small>Toca para pegarla</small></span>'+
   '<span class="lb-vz" aria-hidden="true"><i class="lb-vz-b">VISA</i><span class="lb-vz-t"><small>Visa de estudios · Study visa</small><em>Destino</em><b>'+up(n)+'</b><span class="lb-vz-r"><span><em>Titular</em>'+esc(up(nk()||"—"))+'</span><span><em>Entradas</em>MÚLTIPLES</span></span><code>'+esc(mz)+'</code></span><span class="lb-vz-ph">'+ph+'</span></span></button>'}
 function pageV(){return pageWrap(4,'<h2 class="lb-q pv-focus" id="pvQ" tabindex="-1">¿Dónde te gustaría estudiar?</h2><p class="lb-hint">Por ahora tengo escuelas en Morelos y la CDMX. Pega tu visa en uno o en los dos.</p>'+
   '<div class="lb-visas" role="group" aria-labelledby="pvQ">'+EDO2.map(visaHTML).join("")+'</div>'+
   '<div class="lb-act"><span></span><button type="button" class="lb-go" id="pvGo">'+((S.edoGo||[]).length?'Listo':'Después')+ARW+'</button></div>')}
 function toggleGo(b){var id=b.getAttribute("data-go");if(!edoOk(id))return;var g=(S.edoGo||[]).slice(),i=g.indexOf(id),had=g.length>0;if(i>-1)g.splice(i,1);else g.push(id);S.edoGo=g;save();
  var on=i<0;b.setAttribute("aria-pressed",String(on));var gb=$p("#pvGo");if(gb)gb.firstChild.nodeValue=g.length?"Listo":"Después";
  if(!rm()){b.classList.remove("lb-on","lb-off");void b.offsetWidth;b.classList.add(on?"lb-on":"lb-off")}
  if(on){sf("pop");FX.buzz(10);setTimeout(function(){FX.burst(b,[FLAG[id],"#F6B53D","#FFFFFF"],14,.7)},rm()?0:280);talk("¡Visa para "+goName(id)+", pegada!","happy","jump");if(!had)earn(4);else tabsUpd();dataUpd()}
  else{talk("Visa despegada.","idle");tabsUpd();dataUpd()}}

 /* ---------- página de datos ---------- */
 function mrzClean(t){return up(t).normalize?up(t).normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^A-Z0-9]+/g,"<"):up(t).replace(/[^A-Z0-9]+/g,"<")}
 function mrz(){function pad(t){t=t.slice(0,30);while(t.length<30)t+="<";return t}
  var gr=S.grado?mrzClean(gradoTxt()).replace(/</g,""):"",go=(S.edoGo||[]).join("<");
  return pad("P<VOC<"+(mrzClean(nk())||"")+"<<")+"\n"+pad((typeof S.edad==="number"?S.edad:"")+"<"+(S.edo||"")+"<"+gr+"<"+go+"<<")}
 function dataCard(){var ph=typeof skinImg==="function"?skinImg(S.skin||""):(typeof rumboEl==="function"?rumboEl("happy"):'');
  var row=function(i,n,lab,en,val){return '<button type="button" class="lb-f" data-i="'+i+'"><span><i>'+n+'.</i> '+lab+' <em>/ '+en+'</em></span><b'+(val?'':' class="is-empty"')+'>'+esc(val?up(val):"+ Agregar")+'</b></button>'};
  return '<div class="lb-data" id="pvData"><header class="lb-dh">'+vlogo("lb-dv")+'<b>Pasaporte de explorador<small>Explorer passport</small></b><span>Vocatlas</span></header>'+
   '<div class="lb-dm"><span class="lb-ph">'+ph+'<i class="lb-holo" aria-hidden="true"></i></span><div class="lb-fs">'+
   row(0,1,"Nombre","Name",nk())+row(2,2,"Grado","Grade",gradoTxt())+row(3,3,"Edad","Age",edadTxt())+row(1,4,"Vive en","Residence",edoTxt())+row(4,5,"Visas","Visas",goTxt())+'</div></div>'+
   '<pre class="lb-mrz" aria-hidden="true">'+esc(mrz())+'</pre><i class="lb-sheen" aria-hidden="true"></i></div>'}
 function dataPage(){return '<div class="lb-sheet lb-sheet-d" style="--pc:'+FINC+'"><i class="lb-wm" aria-hidden="true">'+vlogo("",1)+'</i><header class="lb-hd" aria-hidden="true"><span>Pág. 01</span><b>Datos / Data</b></header>'+dataCard()+'<i class="lb-num" aria-hidden="true">1</i></div>'}
 function dataUpd(){var l=$p("#pvL");if(l){l.innerHTML=dataPage();bindData(l)}}
 function bindData(root){each(root.querySelectorAll(".lb-f"),function(b){b.onclick=function(){var i=+b.getAttribute("data-i");if(i!==cur)go(i)}})}
 function rankLine(){if(typeof PF_RANKS==="undefined"||typeof pfLessons!=="function")return "";var n=pfLessons(),r=pfRank(n);
  return '<div class="lb-rank"><b>Rango: '+r.n+'</b><small>'+(r.next?'Sube con cada lección. Te '+(r.left===1?'falta 1':'faltan '+r.left)+' para '+r.next+'.':'Llegaste al rango más alto.')+'</small><i class="lb-rk-bar" role="progressbar" aria-label="Avance a '+(r.next||r.n)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(r.p*100)+'"><i style="width:'+Math.round(r.p*100)+'%"></i></i></div>'}
 /* sellos que ya tienes, en chiquito (en compu, junto al botón; en el cel la hoja de datos ya los dice) */
 function marks(){var o=[];if(S.edo)o.push('<i class="lb-mk" style="--r:-8deg">'+resSeal()+'</i>');if(S.grado&&S.grado!=="otro"){var n=GRADES.map(function(g){return g[0]}).indexOf(S.grado);if(n>-1)o.push('<i class="lb-mk lb-mk-w" style="--r:5deg">'+gradeStamp(n,GRADES[n]).replace('class="lb-ink"','class="lb-ink" filter="url(#pvInkF)"').replace('class="lb-ink" fill','class="lb-ink" filter="url(#pvInkF)" fill')+'</i>')}
  if(S.edad!=null&&S.edad!=="")o.push('<i class="lb-mk lb-mk-w" style="--r:-4deg">'+ageInk()+'</i>');return o.length?'<div class="lb-mks" aria-hidden="true">'+o.join("")+'</div>':''}
 function pageF(){var r=ready();
  return pageWrap(5,'<h2 class="lb-q pv-focus" id="pvQ" tabindex="-1">'+(r?'¡Tu pasaporte!':'Te falta poquito')+'</h2>'+
   (wide?'<p class="lb-hint">'+(r?'Todo en orden. Toca cualquier dato de la izquierda para cambiarlo.':'Falta '+(!done(0)?'tu nombre':'tu grado')+'. Toca «+ Agregar» o el botón de abajo.')+'</p>'+marks():dataCard())+
   '<div class="lb-zs" id="pvZs">'+(r?'<i class="lb-zarpar" id="pvSeal">'+zarparSeal()+'</i>':'')+'</div>'+rankLine()+
   '<div class="lb-act"><span></span><button type="button" class="lb-go" id="pvGo">'+(r?(ed?'Guardar y seguir':'¡Zarpar!'):(!done(0)?'Poner mi nombre':'Elegir mi grado'))+ARW+'</button></div>')}

 /* ---------- portada (el inicio, igual que antes) ---------- */
 function coverScene(){var back=ed||ready();
  return '<section class="pv-s pv-cover-s" aria-labelledby="pvQ"><div class="pv-book" id="pvBook"><div class="pv-cover">'+vlogo("pv-emb",1)+''+
   '<b class="pv-ct">Pasaporte</b><small>de explorador · Vocatlas</small><span class="pv-gold" id="pvGold">'+esc(nk()||"")+'</span></div></div>'+
   '<div class="pv-card pv-card-n"><h2 class="pv-q" id="pvQ">¿Cómo te llamo?</h2><label class="sr" for="pgNick">Tu nombre o apodo</label>'+
   '<input id="pgNick" class="pv-in pv-focus" type="text" maxlength="20" autocomplete="nickname" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="Escribe tu nombre o apodo" value="'+esc(S.nick||"")+'">'+
   '<p class="pv-err" id="pgErr" aria-live="polite"></p><button type="button" class="pv-go" id="pvGo">Ese soy yo'+ARW+'</button>'+
   (back?'<button type="button" class="pv-link pv-back" id="pvToBk">Abrir mi pasaporte</button>':'')+'</div></section>'}

 /* ================= navegación ================= */
 function pageHTML(i){if(i>=SC.length)return pageF();var k=SC[i].k;return k==="e"?pageE():k==="g"?pageG():k==="a"?pageA():pageV()}
 function setK(i){var pv=$p("#pv");if(pv){pv.setAttribute("data-k",i<SC.length?SC[i].k:"fin");pv.setAttribute("data-mode",i===0?"cover":"book")}}
 function rumboUp(first){var av=$p(".pv-av");if(av&&!first&&!rm()){av.classList.remove("rise");void av.offsetWidth;av.classList.add("rise")}poStart()}
 function go(i){var from=cur,first=from<0,sc=$p("#pvSc");if(!sc)return;
  if(i===0){/* a la portada: el libro se cierra */
   var bk=$p("#pvBk");function d0(){cur=0;edDone=done(0);setK(0);sc.innerHTML=coverScene();bindCover();rumboUp(first);talkFor(0,first)}
   if(bk&&!rm()){flipping=true;bk.classList.add("shut");setTimeout(function(){flipping=false;d0()},420)}else d0();return}
  var inBook=!!$p("#pvBk");
  if(!inBook){/* de la portada al libro: la tapa se abre */
   var cv=$p(".pv-cover");function d1(){cur=i;edDone=i<SC.length&&done(i);setK(i);sc.innerHTML=bookHTML();var R=$p("#pvR");R.innerHTML=pageHTML(i);bindPage(i);bindTabs();if(wide)bindData($p("#pvL"));
    var bk2=$p("#pvBk");if(bk2&&!first&&!rm()){bk2.classList.add("open")}rumboUp(first);talkFor(i,first);focusQ(first)}
   if(cv&&!first&&!rm()){flipping=true;$p("#pvBook").classList.add("swing");setTimeout(function(){flipping=false;d1()},620)}else d1();return}
  /* dentro del libro: se pasa la hoja */
  if(isWide()!==wide){cur=i;edDone=i<SC.length&&done(i);setK(i);sc.innerHTML=bookHTML();$p("#pvR").innerHTML=pageHTML(i);bindPage(i);bindTabs();if(wide)bindData($p("#pvL"));rumboUp(false);talkFor(i,false);return}
  flip(i,i>from?1:-1)}
 function flip(i,dir){var R=$p("#pvR");if(!R)return;
  var old=R.cloneNode(true);old.removeAttribute("id");each(old.querySelectorAll("[id]"),function(x){x.removeAttribute("id")});old.classList.add("lb-ghost");old.setAttribute("aria-hidden","true");
  cur=i;edDone=i<SC.length&&done(i);setK(i);R.innerHTML=pageHTML(i);bindPage(i);tabsUpd();R.scrollTop=0;rumboUp(false);talkFor(i,false);focusQ(false);
  if(rm())return;flipping=true;sf("whoosh");
  if(dir>0){R.parentNode.insertBefore(old,R.nextSibling);old.classList.add("fwd");
   old.animate([{transform:"rotateY(0)",filter:"brightness(1)"},{transform:"rotateY(-88deg)",filter:"brightness(.82)",offset:.75},{transform:"rotateY(-100deg)",filter:"brightness(.8)",opacity:0}],{duration:560,easing:"cubic-bezier(.4,0,.6,1)"}).onfinish=function(){old.remove();flipping=false}}
  else{R.parentNode.insertBefore(old,R);old.classList.add("back");
   R.animate([{transform:"rotateY(-100deg)",filter:"brightness(.8)",opacity:0},{transform:"rotateY(-88deg)",filter:"brightness(.82)",opacity:1,offset:.2},{transform:"rotateY(0)",filter:"brightness(1)"}],{duration:560,easing:"cubic-bezier(.4,0,.6,1)"}).onfinish=function(){old.remove();flipping=false}}
  setTimeout(function(){if(old.isConnected)old.remove();flipping=false},900)}
 function focusQ(first){var f=$p("#pvSc .pv-focus");if(f&&!first)setTimeout(function(){try{f.focus({preventScroll:true})}catch(e){}},rm()?0:420)}
 function talkFor(i,first){var n=nk();
  if(i===0)return first?null:talk(n?"¿Cambiamos tu nombre?":"¿Cómo te llamo?","idle","look");
  if(i===1)return talk(n?"¡Bienvenido a bordo, "+n+"! ¿Dónde vives?":"¿Dónde vives? Toca tu estado.","happy","look");
  if(i===2)return talk("¿En qué grado vas? Yo lo sello.","think","look");
  if(i===3)return talk("Gira la rueda del fechador. ¿Cuántos años?","curious","tilt");
  if(i===4)return talk("¿Dónde te ves estudiando? Pega tu visa.","happy","look");
  return talk(ready()?"¡Mira tu pasaporte!":"Nos falta poquito.",ready()?"happy":"think",ready()?"jump":null)}
 /* al contestar algo nuevo pasa a la siguiente página; al CAMBIAR algo que ya tenías se queda y avisa «guardado» */
 function advance(from,d){if(edDone){savedMaybe(from);return}var n=nextOpen(from);setTimeout(function(){if(cur===from&&!closing&&!flipping)go(n)},rm()?200:(d||900))}
 function savedMaybe(from){setTimeout(function(){if(cur!==from||closing)return;talk(["¡Listo, cambiado!","Quedó guardado.","¡Hecho! Ya lo cambié."][Math.floor(Math.random()*3)],"happy","nod");
  var R=$p("#pvR")||$p("#pvSc");if(!R||$p(".pv-saved"))return;var b=document.createElement("div");b.className="pv-saved";b.setAttribute("role","status");
  b.innerHTML='<span>Guardado</span><button type="button" class="pv-saved-go">Ver mis datos'+ARW+'</button>';($p("#pvBk")||$p("#pvSc")).appendChild(b);
  b.querySelector("button").onclick=function(){b.remove();go(SC.length)}},rm()?100:600)}
 function earn(i){tabsUpd();dataUpd();var t=$p('.lb-tab[data-i="'+i+'"]');if(!t)return;if(!rm()){t.classList.add("pop");FX.burst(t,[SC[i].c,"#F6B53D","#FFFFFF"],10,.55)}}
 function mark(sel,attr,val){each(document.querySelectorAll(sel),function(b){b.setAttribute(attr,String(val(b)))})}

 /* ---------- enlazar ---------- */
 function bindCover(){busy=false;var inp=$p("#pgNick"),gold=$p("#pvGold"),g=$p("#pvGo");
  inp.addEventListener("input",function(){S.nick=inp.value.replace(/\s+/g," ").trim().slice(0,20);save();gold.textContent=S.nick;if(nickOk(S.nick))$p("#pgErr").textContent=""});
  inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();nameOk()}});g.onclick=nameOk;
  var tb=$p("#pvToBk");if(tb)tb.onclick=function(){if(nk())go(SC.length);else nameOk()};
  if(!nk())setTimeout(function(){try{inp.focus({preventScroll:true})}catch(e){}},rm()?0:500)}
 function bindPage(i){busy=false;var k=i<SC.length?SC[i].k:"fin",g=$p("#pvGo");
  if(k==="e"){each(document.querySelectorAll("#pvSvg,#pvZm"),function(m){m.addEventListener("click",mapTap)});
   var q=$p("#mxQ");q.addEventListener("input",function(){listFill(q.value)});q.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();var b=$p("#mxL [data-id]");if(b)b.click()}});
   $p("#pgAbroad").onclick=function(){if(busy)return;var first=S.edo!==EDO_NONE;S.edo=EDO_NONE;save();this.setAttribute("aria-pressed","true");each(document.querySelectorAll(".lb-st.on"),function(p){p.classList.remove("on")});
    typeIn($p("#pvEdo"),"FUERA DE MÉXICO");talk("¡Bienvenido desde lejos! Igual te acompaño.","happy","tilt");var sl=$p("#pvSealE");
    if(first)press(sl,INK[1],function(){if(sl){sl.innerHTML=resSeal();sl.classList.add("in")}earn(1);g.firstChild.nodeValue="Siguiente";if(edDone)savedMaybe(1)})};
   g.onclick=function(){go(nextOpen(1))}}
  if(k==="g"){each(document.querySelectorAll(".lb-gs,.lb-link[data-g]"),function(b){b.onclick=function(){pickGrado(b)}});if(g)g.onclick=function(){go(nextOpen(2))}}
  if(k==="a"){wheel();g.onclick=ageOk;$p("#pgNoAge").onclick=function(){ageSet("no")}}
  if(k==="v"){each(document.querySelectorAll(".lb-visa"),function(b){b.onclick=function(){toggleGo(b)}});g.onclick=function(){go(nextOpen(4))}}
  if(k==="fin"){bindData($p("#pvR"));g.onclick=function(){if(!ready()){go(done(0)?2:0);return}finish()};
   var seal=$p("#pvSeal");if(seal){if(rm())seal.classList.add("in");else setTimeout(function(){if(!seal.isConnected)return;press(seal,SEAL,function(){seal.classList.add("in");FX.buzz([20,30,20]);setTimeout(function(){sf("win");FX.burst(seal,["#2F80ED","#C2334D","#FFFFFF","#2E9E62"],22,1);FX.rain(FX.PARTY,50)},200)})},700)}}}
 function nameOk(){var e=$p("#pgErr");if(busy)return;
  if(!nk()){e.textContent=(S.nick||"").trim()?"Usa al menos una letra, porfa.":"Escribe cómo quieres que te llame.";sf("err");if(!rm())restart($p("#pgNick"),"shake");$p("#pgNick").focus();return}
  busy=true;try{$p("#pgNick").blur()}catch(x){}var gold=$p("#pvGold"),book=$p("#pvBook");
  if(!rm()){gold.classList.remove("shine");void gold.offsetWidth;gold.classList.add("shine");book.classList.remove("thud");void book.offsetWidth;book.classList.add("thud")}
  sf("ok");talk("¡Mucho gusto, "+nk()+"!","happy","jump");
  setTimeout(function(){FX.burst(gold,["#E9C46A","#FFF3C4","#F6B53D"],18,.9);sf("stamp");busy=false;
   if(edDone){savedMaybe(0);return}setTimeout(function(){if(cur===0&&!closing)go(nextOpen(0))},rm()?150:1000)},rm()?0:380)}
 function finish(){if(closing)return;closing=true;var n=nk();
  function next(){if(typeof goStep==="function")goStep("metas",1)}
  talk("¡A zarpar, "+n+"!","happy","dance");rbm("happy","dance");sf("win");
  if(rm()){setTimeout(next,500);return}
  var bk=$p("#pvBk");if(bk)bk.classList.add("shut","away");setTimeout(next,800)}
 var onRs=null;
 function start(){
  wire();busy=false;
  var fx=$p("#pgFx");if(fx)fx.onclick=function(){var v=!off();try{localStorage.setItem("vocatlas_pas_fx",v?"0":"1")}catch(e){}fx.setAttribute("aria-pressed",String(v))};
  if(!onRs){onRs=function(){if($p("#pvBk")&&isWide()!==wide&&!flipping&&cur>0)go(cur)};addEventListener("resize",onRs)}
  var first=ready()?SC.length:nextOpen(-1);
  intro(function(){go(first)})}
 function drop(){poStop();closing=false;busy=false;flipping=false;each(document.querySelectorAll(".lb-stp,.pv-wipe"),function(x){x.remove()})}
 return {shell:shell,start:start,drop:drop,hero:hero,wire:wire,show:function(i){go(i)}};
})();
