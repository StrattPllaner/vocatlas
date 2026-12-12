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
/* ================= el pasaporte, versión tranquila (v7, dic 2026) =================
   Se queda igual el inicio: la tapa azul donde escribes tu nombre y aparece en dorado.
   Después, como en las apps que piden datos al inicio (Duolingo, Headspace): una pregunta por pantalla, respuestas
   grandes para tocar, una barra de avance delgada arriba, mucho aire, un solo color de acento y el botón siempre abajo.
   Rumbo acompaña desde su ojo de buey con su globo. El pasaporte es el PREMIO del final: una sola hoja de datos
   limpia que se llena con lo que contestaste, con el sello «Listo para zarpar».
   Guarda en los mismos campos de siempre: S.nick, S.grado, S.edad, S.edo y S.edoGo (solo MOR y CMX). */
var PAS=(function(){
 var STEPS=["Nombre","Lugares","Grado","Edad","Pasaporte"];
 var SC=[{k:"n",t:"Nombre",req:1},{k:"e",t:"Lugares"},{k:"g",t:"Estudios",req:1},{k:"a",t:"Edad"}];
 var NP=SC.length+1;
 var GRADES=[["sec3","3.º de secu","Secundaria"],["p1","1.º de prepa","Prepa"],["p2","2.º de prepa","Prepa"],["p3","3.º de prepa","Prepa"],["fin","Terminé la prepa","Ya salí"],["uni","Ya en la uni","Universidad"]];
 var AGES=[12,13,14,15,16,17,18,19,20,21,22];
 var SEAL="#C2334D";
 var cur=-1,ed=false,busy=false,closing=false,edDone=false,moving=false;
 function $p(s){return document.querySelector(s)}
 function off(){return false}
 function rm(){return (typeof RM==="function"&&RM())||off()}
 function sf(k){if(typeof sfx==="function")try{sfx(k)}catch(e){}}
 function talk(t,m,a){if(typeof say==="function")try{say(t,m||"happy",a)}catch(e){}}
 function nk(){return nickOk(S.nick)?S.nick:""}
 function edoTxt(){var e=edoById(S.edo);return e?(e.id==="CMX"?"CDMX":e.n):S.edo===EDO_NONE?"Fuera de México":""}
 function edadTxt(){return typeof S.edad==="number"?(S.edad>=22?"22 o más":S.edad+" años"):S.edad==="no"?"Reservada":""}
 function gradoTxt(){return S.grado==="otro"?"Otro grado":S.grado?gradoName(S.grado):""}
 function goName(id){var e=edoById(id);return id==="CMX"?"CDMX":e?e.n:id}
 function goTxt(){var g=(S.edoGo||[]).filter(function(x){return !!edoById(x)}).map(goName);return g.length>2?g.slice(0,-1).join(", ")+" y "+g[g.length-1]:g.join(" y ")}
 function done(i){if(i>=SC.length)return ready();var k=SC[i].k;return k==="n"?!!nk():k==="g"?!!S.grado:k==="a"?S.edad!=null&&S.edad!=="":!!S.edo||(S.edoGo||[]).length>0}
 function ready(){return done(0)&&done(2)}
 function nextOpen(from){for(var i=from+1;i<SC.length;i++)if(!done(i))return i;for(var j=0;j<SC.length;j++)if(!done(j)&&SC[j].req)return j;return SC.length}
 function up(t){return String(t||"").toUpperCase()}
 function plain(t){t=up(t);return t.normalize?t.normalize("NFD").replace(/[̀-ͯ]/g,""):t}
 function hoy(){var d=new Date();return d.getDate()+" "+["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"][d.getMonth()]+" "+d.getFullYear()}
 /* el número del pasaporte es tu número de alumno: el orden en que compraste la app (campo «num» de premium/{correo},
    lo pone admin/premium.py). Sin compra todavía no hay número. */
 function alumNo(){try{return typeof CUENTA!=="undefined"&&CUENTA.num?CUENTA.num():null}catch(e){return null}}
 function passNo(){var n=alumNo();return n?("00000"+n).slice(-6):""}
 var ARW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
 var BACK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
 var CHK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

 /* franja de cielo con Rumbo platicando: la sigue usando la meta */
 function hero(t){var r=typeof rumboEl==="function"?rumboEl("idle left").replace('data-mood="idle"','data-grin="1" data-mood="idle" data-side=".45"'):'';
  return '<div class="hb hb2" aria-live="polite"><span class="hb-rb hb2-av pv-peek">'+ringSVG(0)+'<span class="pv-pk">'+(typeof rumboEl==="function"?rumboEl("idle").replace('data-mood="idle"','data-mood="joy"'):'')+'</span>'+handBox("pv-gl-grip hb2-gl","agarre",1)+handBox("pv-gl-pt hb2-gr","agarre",0)+'</span><p class="hb-say">'+t+'</p></div>'}
 /* en la meta las manos se quedan agarradas del aro, una de cada lado */
 function wire(){var rb=document.querySelector("#flBody .hb-rb .rb");if(rb&&typeof wireRumbo==="function")try{wireRumbo(rb)}catch(e){}
  if(typeof RUMBO!=="undefined"&&RUMBO.handTo)each(document.querySelectorAll("#flBody .hb2 .pv-gl"),function(g){var L=g.classList.contains("hb2-gl"),h={x:L?GRIP.x:100-GRIP.x,y:GRIP.y,r:L?GRIP.r:-GRIP.r};poSet(g,h);RUMBO.handTo(g.querySelector(".rbh"),"agarre",0)});
}
 function rbm(m,a){var rb=document.querySelector("#flBody .hb-rb .rb");if(rb&&typeof mood==="function")try{mood(rb,m,a)}catch(e){}}
 /* tinta gastada para el sello final */
 var DEFS='<svg class="ob-defs" width="0" height="0" aria-hidden="true" focusable="false"><filter id="pvInkF" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".07 .11" numOctaves="3" seed="3" result="b"/><feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 2.4" result="m"/><feComposite in="d" in2="m" operator="in"/></filter></svg>';

 /* ---------- armazón: barra de avance arriba, Rumbo con su globo, la pregunta y el botón abajo ---------- */
 function shell(edit){
  ed=!!edit;cur=-1;closing=false;
  var hi=ed?'Este es tu pasaporte. Toca lo que quieras cambiar.':nk()?'¡Hola otra vez, '+esc(nk())+'!':'¡Hola! Soy Rumbo. Vamos a armar tu pasaporte.';
  return '<div class="pv" id="pv" data-k="n" data-mode="cover"'+(ed?' data-ed="1"':'')+'>'+DEFS+(ed&&!rm()?introHTML():'')+
   '<div class="ob-top" id="obTop"><button type="button" class="ob-back" id="obBack" aria-label="Pregunta anterior">'+BACK+'</button>'+
   '<div class="ob-steps" id="obSteps" role="group" aria-label="Partes del pasaporte">'+STEPS.map(function(l,i){return '<button type="button" class="ob-sg" data-i="'+i+'"><i>'+CHK+'</i><span>'+l+'</span></button>'}).join("")+'</div></div>'+
   '<div class="pv-sc" id="pvSc"></div>'+
   '<div class="pv-rumbo">'+portHTML()+'<p class="hb-say pv-say" aria-live="polite">'+hi+'</p></div>'+
  '</div>';
 }
 function ringSVG(front){var s='<svg class="'+(front?'pv-po-fr':'pv-po-bk')+'" viewBox="0 0 100 100" aria-hidden="true">';
  if(!front)s+='<circle class="pv-disc" cx="50" cy="50" r="47.5"/>';
  else s+='<path d="M3 50A47 47 0 0 0 97 50" class="pv-po-lip" fill="none" stroke-width="5"/>';
  return s+'</svg>'}
 function handBox(cls,pose,mirror){var h=typeof RUMBO!=="undefined"&&RUMBO.hand?RUMBO.hand(pose,mirror):'';return '<i class="pv-gl '+cls+'">'+h+'</i>'}
 function portHTML(){var r=typeof rumboEl==="function"?rumboEl("idle left").replace('data-mood="idle"','data-mood="idle" data-side=".45"'):'';
  /* v129: asomado por un círculo de color liso (como las ilustraciones de «personaje en ventana redonda»):
     la cabeza sale por arriba, lo de abajo se queda dentro del círculo y las manos se agarran de la orilla */
  return '<span class="hb-rb pv-av pv-peek rise">'+ringSVG(0)+'<span class="pv-pk">'+rumboEl("idle").replace('data-mood="idle"','data-mood="joy"')+'</span>'+handBox("pv-gl-grip","agarre",1)+handBox("pv-gl-pt","señalar",0)+'</span>'}
 /* Rumbo en su ojo de buey: una mano se agarra del aro y la otra hace lo de cada pregunta.
    Coordenadas en % de la caja de Rumbo; x,y = muñeca; r = giro (0 dedos arriba, 180 abajo). */
 var GRIP={x:13,y:44,r:-28,p:"agarre"};
 function wv(t,per){return Math.sin(t*2*Math.PI/per)}
 function burst(t,on,off){var c=t%(on+off);return c<on?Math.sin(Math.PI*c/on):0}
 /* v130: poses rehechas. Cada escena es una secuencia de «tiempos»: casi siempre las dos manos agarradas de la orilla
    (como las ilustraciones de personaje en ventana) y, por turnos, la derecha (o las dos) hace un gesto completo y regresa.
    Así cambia de pose seguido sin quedarse con una mano tapándole la cara. */
 var GR={x:87,y:44,r:28,p:"agarre"};
 function seq(B,t){var T=0;B.forEach(function(b){T+=b.d});var c=t%T,k=0;while(c>B[k].d){c-=B[k].d;k++}var b=B[k];
  var R=b.R||GR,L=b.L||GRIP;if(R.p==="saludo")R={x:R.x,y:R.y,r:R.r+18*wv(t,.55),p:R.p};return {R:R,L:L}}
 function mk(B,face,look){return function(t){var o=seq(B,t);o.face=face;o.look=look||null;return o}}
 var HI={x:92,y:14,r:16,p:"saludo"},THUMB={x:90,y:24,r:6,p:"pulgar"},UPL={x:8,y:8,r:-22,p:"celebra"},UPR={x:92,y:8,r:22,p:"celebra"};
 var POSE={
  n:mk([{d:1.2,R:HI},{d:1.6},{d:1.6,R:THUMB},{d:1.6}],["joy","wink","excited","joy"]),
  e:mk([{d:1.4},{d:2.4,R:{x:92,y:72,r:126,p:"señalar"}},{d:1.4},{d:1.3,R:UPR,L:UPL}],["joy","wow","excited","happy"],"#pvMap"),
  g:mk([{d:1.4},{d:2,R:{x:70,y:70,r:-26,p:"pensar"}},{d:1.2},{d:1.6,R:THUMB}],["joy","wink","excited","happy"]),
  a:mk([{d:1},{d:.8,R:{x:92,y:16,r:8,p:"uno"}},{d:.8,R:{x:92,y:16,r:8,p:"dos"}},{d:.8,R:{x:92,y:16,r:8,p:"tres"}},{d:1.1,R:{x:92,y:16,r:8,p:"abierta"}},{d:1.4}],["joy","wow","excited"],".ob-ages"),
  fin:function(t){if(!ready())return mk([{d:1.6},{d:2,R:{x:92,y:72,r:126,p:"señalar"}}],["joy","wink","happy"])(t);
   return mk([{d:1.8,R:UPR,L:UPL},{d:1.4},{d:1.8,R:THUMB}],["excited","joy","laugh","proud"])(t)}};
 var PO={raf:0,t0:0,k:"",H:null,fi:0,fT:0};
 function poEls(){var av=document.querySelector("#pv .pv-av");if(!av)return null;return {av:av,rb:av.querySelector(".rb"),R:av.querySelector(".pv-gl-pt"),L:av.querySelector(".pv-gl-grip")}}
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
   var gp=g.p;
   /* v131: la mano que no está haciendo nada no se queda igual: cambia entre varias poses de reposo (agarrada de la orilla,
      apoyada, colgando, tamborileando los dedos, un apretón), cada mano a su ritmo para que no se muevan igual */
   if(g.p==="agarre"){var cy=(t+(s==="L"?0:6.3))%15;gp=cy<3.6?"agarre":cy<5.2?"tambor"+(Math.floor(t*7)%4):cy<8.6?"apoyada":cy<9.1?"apretar":cy<12?"agarre":"colgada"}
   var K=s==="R"?130:120,C=s==="R"?20:19;
   h.vx+=(-K*(h.x-g.x)-C*h.vx)*dt;h.x+=h.vx*dt;h.vy+=(-K*(h.y-gy)-C*h.vy)*dt;h.y+=h.vy*dt;h.vr+=(-K*(h.r-gr)-C*h.vr)*dt;h.r+=h.vr*dt;
   h.sv=(h.sv||0)+(-300*(h.sc||0)-14*(h.sv||0))*dt;h.sc=(h.sc||0)+h.sv*dt;
   poSet(el,h);
   var hv=el.querySelector(".rbh");if(hv&&RUMBO.palmTf){var lg=Math.max(-22,Math.min(22,-h.vr*.06))*(s==="R"?1:-1);hv.__lag=lg;if(!hv.__raf&&hv.__h){var pgx=hv.querySelector(".hk-pg");if(pgx)pgx.setAttribute("transform",RUMBO.palmTf((hv.__h.w||0)+lg+1.5*Math.sin(t*1.7+(s==="R"?0:2)),hv.__h.cu||0))}}
   var calm=/^(apretar|apoyada|colgada|agarre|tambor)/;if(h.p!==gp){if(h.p&&!(calm.test(gp)&&calm.test(h.p))&&gp.indexOf("pensar")<0)h.sv+=2.2;var tb=gp.indexOf("tambor")===0;h.p=gp;h.jt=t+(tb?9:1.5);RUMBO.handTo(el.querySelector(".rbh"),gp,tb?110:gp==="apretar"||gp.indexOf("pensar")===0?160:340)}
   else if(t>(h.jt||0)&&RUMBO.HPS&&RUMBO.HPS[gp]){h.jt=t+1.8+Math.random()*2.2;var Q=RUMBO.HPS[gp],c=Q.c.slice(),k2=Math.floor(Math.random()*4);c[k2]=Math.min(1,c[k2]+.22);var sv2=el.querySelector(".rbh");
    RUMBO.handTo(sv2,{c:c,s:Q.s*(1+(Math.random()-.5)*.08),t:Q.t+(Math.random()-.5)*10,v:Q.v},260);setTimeout(function(){if(h.p===gp)RUMBO.handTo(sv2,gp,320)},300)}});
  if(!tk&&t-PO.fT>3.4){PO.fT=t;var L=tg.face,m=L[PO.fi++%L.length];if(typeof mood==="function")try{mood(E.rb,m,PO.fi%2?"nod":null)}catch(e){}}
  PO.raf=requestAnimationFrame(poFrame)}
 function poStop(){if(PO.raf){cancelAnimationFrame(PO.raf);PO.raf=0}PO.H=null}

 /* el logo de la app: la V de manecillas. mono = todo en un color */
 function vlogo(cls,mono){var t1=mono?'currentColor" fill-opacity=".55':'#9FB3C4',t2=mono?'currentColor" fill-opacity=".85':'#2F80ED',hub=mono?'none':'#1C5FC0';
  return '<svg class="'+cls+'" viewBox="44 62 388 388" aria-hidden="true" focusable="false"><g stroke="currentColor" stroke-width="6" stroke-linejoin="round"><path d="M80 108L110 98L256 334L222 352Z" fill="currentColor"/><path d="M80 78L110 98L80 108Z" fill="'+t1+'"/><path d="M396 108L366 98L220 334L254 352Z" fill="currentColor"/><path d="M396 78L366 98L396 108Z" fill="'+t2+'"/></g><circle cx="238" cy="378" r="41" fill="'+hub+'" stroke="currentColor" stroke-width="24"/><circle cx="238" cy="378" r="11" fill="currentColor"/></svg>'}
 function gloveHTML(){var G="M-3.4 3.6L-3.6 .6C-5.6 .4 -6.8 -1.4 -5.8 -2.8C-5 -3.8 -3.8 -3.4 -3.3 -2.4L-3.2 -5.4C-3.2 -7.4 -.8 -7.4 -.8 -5.4L-.8 -6.6C-.8 -8.8 1.8 -8.8 1.8 -6.6L1.8 -5.8C1.8 -7.8 4.4 -7.8 4.4 -5.8L4.4 -3.2C4.8 -4.6 6.8 -4.2 6.4 -2.6L5.2 1.6C4.8 3 4.2 3.6 3.6 3.6Z";
  return '<i class="pvi-hand"><svg viewBox="-9.5 -8 17 16"><g transform="rotate(-90)" stroke="#4B2A13" stroke-linejoin="round" stroke-linecap="round"><path d="'+G+'" fill="#FFFFFF" stroke-width=".8"/><path d="M-.8 -4.8V-2.4M1.8 -4.4V-2.2M4.4 -2.6V-1" stroke="#D9D6D0" stroke-width=".8"/><rect x="-3.8" y="3" width="8" height="2.6" rx="1.3" fill="#E4E2DE" stroke-width=".75"/></g></svg></i>'}
 /* al abrirlo desde Yo (v129, rehecha): el pasaporte sube a la mesa, la mano de Rumbo (la misma mano articulada del personaje)
    llega abierta, cierra los dedos sobre la orilla de la tapa y la abre; adentro ya está TU hoja (foto, nombre, grado, dónde vives
    y la línea de máquina) y, si está completa, cae el sello. Luego la cámara entra a la hoja. Tocar en cualquier momento la salta. */
 function introHTML(){var H=typeof RUMBO!=="undefined"&&RUMBO.hand?RUMBO.hand("abierta",0):'',
   ph=typeof RUMBO!=="undefined"&&RUMBO.svg?'<span class="rb ob-phrb" data-mood="joy">'+RUMBO.svg("U",null,null,S.skin||null)+'</span>':'';
  function ln(l,v){return '<span class="pj-f"><small>'+l+'</small><b>'+esc(v||"—")+'</b></span>'}
  return '<div class="pj" id="pvIntro" aria-hidden="true"><div class="pj-book">'+
   '<div class="pj-pg"><div class="pj-hd">'+vlogo("pj-v",1)+'<b>Pasaporte de explorador</b></div>'+
    '<div class="pj-bd"><span class="pj-ph">'+ph+'</span><span class="pj-fs">'+ln("Nombre",nk())+ln("Grado",gradoTxt())+ln("Vive en",edoTxt())+'</span></div>'+
    '<pre class="pj-mrz">'+esc(mrz())+'</pre>'+(ready()?'<i class="pj-seal">'+zarparSeal()+'</i>':'')+'</div>'+
   '<div class="pj-cv"><div class="pj-fr">'+vlogo("pj-emb",1)+'<b>Pasaporte</b><small>de explorador · Vocatlas</small>'+(nk()?'<em>'+esc(nk())+'</em>':'')+'</div><div class="pj-in">'+vlogo("pj-wm",1)+'</div>'+
    '<i class="pj-hand">'+H+'</i></div></div></div>'}
 function intro(fin){var el=$p("#pvIntro");if(!el){fin();return}var ok=false,T=[],hv=el.querySelector(".pj-hand .rbh");
  function end(){if(ok)return;ok=true;T.forEach(clearTimeout);fin();el.classList.add("out");setTimeout(function(){if(el.isConnected)el.remove()},650)}
  function pose(p,ms){if(hv&&typeof RUMBO!=="undefined"&&RUMBO.handTo)try{RUMBO.handTo(hv,p,ms)}catch(e){}}
  T.push(setTimeout(function(){pose("agarre",180);sf("tap")},820),setTimeout(function(){sf("book")},900),
   setTimeout(function(){pose("abierta",240)},1500),setTimeout(function(){if(el.querySelector(".pj-seal")){sf("stamp");FX.buzz([20,30,20])}},1800));
  el.onclick=end;T.push(setTimeout(end,2900))}

 /* ================= piezas comunes ================= */
 function head(q,hint){return '<h2 class="ob-q pv-focus" id="pvQ" tabindex="-1">'+q+'</h2>'+(hint?'<p class="ob-hint">'+hint+'</p>':'')}
 function act(l,r){return '<div class="ob-act">'+l+r+'</div>'}
 function goBtn(t,dis){return '<button type="button" class="ob-go" id="pvGo"'+(dis?' aria-disabled="true"':'')+'>'+t+ARW+'</button>'}
 /* una respuesta: renglón grande con su texto, una línea chiquita y la marca a la derecha */
 function opt(cls,attrs,on,label,sub,multi){return '<button type="button" class="ob-o '+cls+'" '+attrs+' role="'+(multi?'checkbox':'radio')+'" aria-checked="'+on+'"><span class="ob-o-t"><b>'+label+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span><i class="ob-mk'+(multi?' sq':'')+'" aria-hidden="true">'+CHK+'</i></button>'}

 /* ---------- v131: lugares — México visto como sobre un globo (como la referencia del usuario) ----------
    Cielo con sol y nubes; el mapa va en un plano inclinado con el horizonte curvo; la tierra es verde con orilla de arena y
    un borde de tierra abajo (copias corridas del mismo dibujo), agua clara junto a la costa, arbolitos y pines que caen con
    su globito. Arriba dos pestañas: «Donde vivo» (uno) y «Donde quiero estudiar o trabajar» (los que quieras). Los estados
    chiquitos del centro se tocan en el recuadro «Centro» (plano, sin inclinar). Datos: mexico-estados.json + vecinos.json. */
 function geo(){return typeof CAT!=="undefined"&&CAT.mx?CAT.mx:null}
 function vec(){return typeof CAT!=="undefined"&&CAT.mxv&&CAT.mxv.p?CAT.mxv.p:null}
 var ZOOM=["CMX","MOR","MEX","TLA"],MM="live",TIP=null;
 var HOME='<path d="M3 11.5L12 4l9 7.5M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',CAP='<path d="M2 9.5L12 5l10 4.5L12 14Z"/><path d="M6 11.6v4.4c2 2 10 2 12 0v-4.4M21 10v5"/>';
 function bbox(ids){var G=geo(),b=[1e9,1e9,-1e9,-1e9];ids.forEach(function(id){var q=G.e[id].b;b=[Math.min(b[0],q[0]),Math.min(b[1],q[1]),Math.max(b[2],q[2]),Math.max(b[3],q[3])]});return b}
 function zbox(){var Z=bbox(ZOOM),zc=[(Z[0]+Z[2])/2,(Z[1]+Z[3])/2],zw=(Z[2]-Z[0])*1.22,zh=(Z[3]-Z[1])*1.22;return [zc[0]-zw/2,zc[1]-zh/2,zw,zh]}
 function stCls(id){var go=(S.edoGo||[]).indexOf(id)>-1;return 'ob-st'+(S.edo===id?' on':'')+(go?' go':'')}
 function stP(ids){var G=geo();return ids.map(function(id){return '<path class="'+stCls(id)+'" data-id="'+id+'" d="'+G.e[id].d+'"><title>'+esc(goName(id))+'</title></path>'}).join("")}
 var BB=1.38;/* lo que va parado (pines, árboles) se estira para que el plano inclinado no lo aplaste */
 function pinG(id,kind,drop){var e=geo().e[id];if(!e)return '';var live=kind==="live";
  return '<g class="lw-pin is-'+kind+(drop&&!rm()?' drop':'')+'" data-pin="'+id+'" transform="translate('+e.c[0]+' '+e.c[1]+') scale(1 '+BB+')">'+
   '<ellipse class="lw-glow" rx="34" ry="14"/><ellipse class="lw-psh" rx="9" ry="3.4"/>'+
   '<g class="lw-pb"><path class="lw-pd" d="M0 0C-4 -9 -17 -21 -17 -33A17 17 0 1 1 17 -33C17 -21 4 -9 0 0Z"/><circle class="lw-pi" cy="-33" r="11"/>'+
   '<svg x="-8.5" y="-41.5" width="17" height="17" viewBox="0 0 24 24" class="lw-pic">'+(live?HOME:CAP)+'</svg><path class="lw-ps" d="M-9 -40A11 11 0 0 1 -2 -46" /></g></g>'}
 function pins(drop){var h="";(S.edoGo||[]).forEach(function(id){if(id!==S.edo)h+=pinG(id,"go",drop===id)});if(geo().e[S.edo])h+=pinG(S.edo,"live",drop===S.edo);return h}
 /* arbolitos y montañitas fijos en estados grandes (no estorban a los pines porque van corridos del centro) */
 var DECO=[["t",250,170],["t",330,250],["m",420,300],["t",520,350],["t",610,250],["m",300,120],["t",860,520],["t",930,470],["t",700,560],["t",180,90],["m",560,420]];
 function deco(){return DECO.map(function(d){var t='translate('+d[1]+' '+d[2]+') scale(1 '+BB+')';
  return d[0]==="t"?'<g class="lw-tr" transform="'+t+'"><ellipse cy="1" rx="8" ry="3"/><rect x="-1.6" y="-10" width="3.2" height="10" rx="1"/><circle cy="-16" r="8.5"/><circle cx="-3" cy="-19" r="3" class="hl"/></g>':
   '<g class="lw-mt" transform="'+t+'"><path d="M-16 0L-3 -20L4 -11L8 -15L18 0Z"/><path class="hl" d="M-3 -20L-7 -13L-3 -14L0 -11L2 -14Z"/></g>'}).join("")}
 var WIN=[-60,-150,1120,860];
 function mapSVG(){var G=geo();if(!G)return '';var V=vec(),all=Object.keys(G.e),land="",lines="";
  if(V)Object.keys(V).forEach(function(k){land+='<path d="'+V[k].d+'"/>'});all.forEach(function(id){land+='<path d="'+G.e[id].d+'"/>'});
  if(V)Object.keys(V).forEach(function(k){lines+='<path d="'+V[k].d+'"/>'});
  return '<svg class="lw-svg" id="pvSvg" viewBox="'+WIN.join(" ")+'" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Mapa de México: toca un estado">'+
   '<defs><g id="lwL">'+land+'</g><radialGradient id="lwGl"><stop offset="0" stop-color="#FFE7A3" stop-opacity=".85"/><stop offset="1" stop-color="#FFE7A3" stop-opacity="0"/></radialGradient></defs>'+
   '<use href="#lwL" class="lw-halo"/><use href="#lwL" class="lw-cliff" transform="translate(0 18)"/><use href="#lwL" class="lw-sand" transform="translate(0 9)"/><use href="#lwL" class="lw-beach"/>'+
   '<g class="lw-cty">'+lines+'</g><g id="obSts">'+stP(all)+'</g>'+
   '<text class="lw-sea" x="200" y="640">Océano Pacífico</text><text class="lw-sea" x="840" y="290">Golfo de México</text><text class="lw-us" x="560" y="-50">ESTADOS UNIDOS</text>'+
   '<g class="lw-deco">'+deco()+'</g><g id="obPins">'+pins()+'</g></svg>'}
 function zoomSVG(){var G=geo();if(!G)return '';var R=zbox(),all=Object.keys(G.e),inZ=all.filter(function(id){var q=G.e[id].b;return q[2]>R[0]&&q[0]<R[0]+R[2]&&q[3]>R[1]&&q[1]<R[1]+R[3]});
  return '<svg class="ob-zin" id="pvZm" viewBox="'+R.map(function(x){return x.toFixed(1)}).join(" ")+'" preserveAspectRatio="xMidYMid slice" role="group" aria-label="Centro del país, en grande">'+stP(inZ)+
   ZOOM.map(function(id){var c=G.e[id].c,n=id==="CMX"?"CDMX":id==="MEX"?"Edomex":(edoById(id)||{}).n||id;return '<text class="ob-zt" x="'+c[0]+'" y="'+(c[1]+(id==="MEX"?-11:id==="CMX"?1.5:2))+'">'+esc(n)+'</text>'}).join("")+'</svg>'}
 function tabHTML(){var l=edoTxt(),g=goTxt();
  return '<button type="button" role="tab" class="lw-tab is-live" data-m="live" aria-selected="'+(MM==="live")+'"><i><svg viewBox="0 0 24 24">'+HOME+'</svg></i><span><b>Donde vivo</b><small>'+(l?esc(l):'Toca tu estado')+'</small></span></button>'+
   '<button type="button" role="tab" class="lw-tab is-go" data-m="go" aria-selected="'+(MM==="go")+'"><i><svg viewBox="0 0 24 24">'+CAP+'</svg></i><span><b>Donde quiero estudiar o trabajar</b><small>'+(g?esc(g):'Los que quieras')+'</small></span></button>'}
 function pageE(){MM=S.edo?"go":"live";TIP=S.edo&&geo()&&geo().e[S.edo]?S.edo:null;
  return head("Tus lugares","")+
   '<div class="lw-tabs" id="obSums" role="tablist" aria-label="Qué marcas en el mapa">'+tabHTML()+'</div>'+
   '<div class="lw" id="pvMap" data-m="'+MM+'"><div class="lw-sky" aria-hidden="true"><i class="lw-sun"></i><i class="lw-cl c1"></i><i class="lw-cl c2"></i><i class="lw-cl c3"></i></div>'+
   '<div class="lw-plane">'+mapSVG()+'</div><div class="lw-tip" id="lwTip" hidden><b></b><small></small></div>'+
   '<div class="ob-zoom">'+zoomSVG()+'<small>Centro</small></div></div>'+
   '<div class="ob-find"><label class="sr" for="mxQ">Busca un estado</label><input id="mxQ" class="ob-field" type="search" placeholder="'+(MM==="live"?'Escribe dónde vives':'Escribe un estado')+'" autocomplete="off" aria-controls="mxL"><div class="ob-res" id="mxL" role="group" aria-label="Estados"></div></div>'+
   '<button type="button" class="ob-link" id="pgAbroad" aria-pressed="'+(S.edo===EDO_NONE)+'">Vivo fuera de México</button>'+
   act('',goBtn(done(1)?'Continuar':'Saltar'))}
 function setMode(m,say2){MM=m;var w=$p("#pvMap");if(w)w.setAttribute("data-m",m);refresh();
  if(say2)talk(m==="live"?"¿En qué estado vives?":"¿Dónde te gustaría estudiar o trabajar? Toca todos los que quieras.","happy","look");var q=$p("#mxQ");if(q)q.placeholder=m==="live"?"Escribe dónde vives":"Escribe un estado"}
 function tip(){var t=$p("#lwTip"),w=$p("#pvMap");if(!t||!w)return;var pg=TIP&&w.querySelector('[data-pin="'+TIP+'"] .lw-pb');if(!pg){t.hidden=true;return}
  var r=pg.getBoundingClientRect(),R=w.getBoundingClientRect(),live=TIP===S.edo;
  t.querySelector("b").textContent=goName(TIP);t.querySelector("small").textContent=live?"Vives aquí":"Quieres estudiar o trabajar aquí";
  t.className="lw-tip is-"+(live?"live":"go");t.hidden=false;t.style.left=(r.left+r.width/2-R.left)+"px";t.style.top=(r.top-R.top-6)+"px";
  if(!rm()){t.classList.remove("in");void t.offsetWidth;t.classList.add("in")}}
 function refresh(drop){each(document.querySelectorAll(".ob-st"),function(p){p.setAttribute("class",stCls(p.getAttribute("data-id")))});var P=$p("#obPins");if(P)P.innerHTML=pins(drop);
  var sm=$p("#obSums");if(sm){sm.innerHTML=tabHTML();each(sm.querySelectorAll("[data-m]"),function(b){b.onclick=function(){sf("toggle");setMode(b.getAttribute("data-m"),true)}})}
  var g=$p("#pvGo");if(g)g.firstChild.nodeValue=done(1)?"Continuar":"Saltar";prog();
  if(drop&&!rm())setTimeout(tip,420);else requestAnimationFrame(tip)}
 function showEdo(){refresh()}
 function pickEdo(id){if(busy)return;var G=geo(),e=edoById(id);if(!e||!G.e[id])return;if(MM==="go"){toggleStudy(id);return}S.edo=id;save();
  var ab=$p("#pgAbroad");if(ab)ab.setAttribute("aria-pressed","false");TIP=id;
  sf("pop");FX.buzz(8);refresh(id);
  talk("¡"+(id==="CMX"?"La CDMX":e.n)+"! Ahora dime: ¿dónde te gustaría estudiar o trabajar?","happy","jump");
  setTimeout(function(){if(cur===1)setMode("go",false)},rm()?0:1100)}
 function toggleStudy(id){var g=(S.edoGo||[]).slice(),k=g.indexOf(id);if(k>-1)g.splice(k,1);else g.push(id);S.edoGo=g;save();
  if(k>-1){TIP=S.edo&&geo().e[S.edo]?S.edo:null;refresh();sf("pop");talk("Quitado.","happy");return}
  TIP=id;refresh(id);sf("note");FX.buzz(8);talk(edoOk(id)?"¡"+goName(id)+"! Ahí ya tengo escuelas para ti.":"¡"+goName(id)+"! Anotado. Todavía no tengo escuelas ahí, pero ya vienen.","happy","jump")}
 function listFill(q){var L=$p("#mxL");if(!L)return;if(!q){L.innerHTML="";return}var r=edoSearch(q).slice(0,5);
  L.innerHTML=r.map(function(e){return '<button type="button" class="ob-rs" data-id="'+e.id+'">'+esc(e.n)+(edoOk(e.id)?'<small>con escuelas</small>':'')+'</button>'}).join("")||'<p class="ob-none">No encontré ese estado.</p>';
  each(L.querySelectorAll("[data-id]"),function(b){b.onclick=function(){var q2=$p("#mxQ");if(q2){q2.value="";q2.blur()}L.innerHTML="";pickEdo(b.getAttribute("data-id"))}})}
 /* en el plano inclinado se toca el estado mismo; en el recuadro plano también vale tocar cerca */
 function mapTap(e){var t=e.target,id=t&&t.getAttribute&&t.getAttribute("data-id");if(id){pickEdo(id);return}
  var svg=e.currentTarget,G=geo();if(!svg||svg.id!=="pvZm"||!svg.getScreenCTM)return;var p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;var q=p.matrixTransform(svg.getScreenCTM().inverse()),best=null,bd=14;
  Object.keys(G.e).forEach(function(k){var c=G.e[k].c,d=Math.hypot(q.x-c[0],q.y-c[1]);if(d<bd){bd=d;best=k}});if(best)pickEdo(best)}

 /* ---------- estudios: seis respuestas grandes ---------- */
 function pageG(){return head("¿En qué grado vas?","")+
   '<div class="ob-list" role="radiogroup" aria-labelledby="pvQ">'+GRADES.map(function(g){return opt("ob-g",'data-g="'+g[0]+'"',S.grado===g[0],g[1],g[2])}).join("")+
   opt("ob-g",'data-g="otro"',S.grado==="otro","Otro grado","")+'</div>'+
   act('',goBtn("Continuar",!S.grado))}
 function pickGrado(b){if(busy)return;var g=b.getAttribute("data-g");S.grado=g;save();
  each(document.querySelectorAll(".ob-g"),function(o){o.setAttribute("aria-checked",String(o===b))});
  if(!rm()){b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop")}
  sf("pop");FX.buzz(8);talk(typeof GMSG!=="undefined"&&GMSG[g]?GMSG[g]:"Anotado.","happy","jump");
  var go=$p("#pvGo");if(go)go.removeAttribute("aria-disabled");prog();busy=true;setTimeout(function(){busy=false},250);advance(2,700)}

 /* ---------- edad: los números en fichas, y «prefiero no decirlo» ---------- */
 function ageCap(a){return a<=14?"Edad de secundaria":a<=17?"Edad de prepa":a<=21?"Edad de universidad":"Nunca es tarde para estudiar"}
 function pageA(){var a=typeof S.edad==="number"?Math.min(22,S.edad):null;
  return head("¿Cuántos años tienes?","Así te muestro escuelas que van con tu etapa.")+
   '<div class="ob-ages" role="radiogroup" aria-labelledby="pvQ">'+AGES.map(function(n){var on=a===n;return '<button type="button" class="ob-age" role="radio" data-a="'+n+'" aria-checked="'+on+'"'+(n===22?' aria-label="22 o más"':'')+'>'+(n===22?'22+':n)+'</button>'}).join("")+'</div>'+
   '<p class="ob-cap" id="obCap" aria-live="polite">'+(a?ageCap(a):'')+'</p>'+
   '<div class="ob-list">'+opt("ob-no",'id="pgNoAge"',S.edad==="no","Prefiero no decirlo","")+'</div>'+
   act('',goBtn("Continuar",S.edad==null||S.edad===""))}
 function ageSet(v,b){if(busy)return;S.edad=v;save();
  each(document.querySelectorAll(".ob-age,#pgNoAge"),function(o){o.setAttribute("aria-checked",String(o===b))});
  if(b&&!rm()){b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop")}
  var c=$p("#obCap");if(c)c.textContent=v==="no"?"":ageCap(v);
  talk(v==="no"?"Sin problema, queda reservada.":v<=14?"¡Empiezas temprano, qué bien!":v<=17?"¡Buena edad para explorar!":"¡Nunca es tarde para elegir bien!","happy",v==="no"?"tilt":"jump");
  sf("pop");FX.buzz(8);var go=$p("#pvGo");if(go)go.removeAttribute("aria-disabled");prog();busy=true;setTimeout(function(){busy=false},250);advance(3,800)}

 /* ---------- el final: tu pasaporte, una sola hoja limpia ---------- */
 function tx(x,y,t,fs,max,w,ex){var len=String(t).length*fs*.62,fit=len>max?' textLength="'+max+'" lengthAdjust="spacingAndGlyphs"':'';
  return '<text x="'+x+'" y="'+y+'" font-size="'+fs+'" font-weight="'+(w||800)+'" text-anchor="middle"'+fit+(ex||'')+'>'+esc(t)+'</text>'}
 function zarparSeal(){return '<svg viewBox="0 0 230 84" aria-hidden="true"><g filter="url(#pvInkF)" fill="none" stroke="'+SEAL+'"><rect x="4" y="4" width="222" height="76" rx="10" stroke-width="4.5"/><rect x="12" y="12" width="206" height="60" rx="5" stroke-width="1.6"/></g><g filter="url(#pvInkF)" fill="'+SEAL+'">'+tx(115,47,"LISTO PARA ZARPAR",22,188,900,' letter-spacing="1"')+tx(115,64,"✦ "+hoy()+" ✦",9,110,900,' letter-spacing="2"')+'</g></svg>'}
 function mrz(){function cl(t){return plain(t).replace(/[^A-Z0-9]+/g,"<")}function pad(t){t=t.slice(0,30);while(t.length<30)t+="<";return t}
  return pad("P<VOC"+cl(nk())+"<<")+"\n"+pad(passNo()+"<"+(typeof S.edad==="number"?S.edad:"")+"<"+(S.edo===EDO_NONE?"EXT":S.edo||"")+"<"+(S.edoGo||[]).join("<")+"<<")}
 function rankLine(){if(typeof PF_RANKS==="undefined"||typeof pfLessons!=="function")return "";var n=pfLessons(),r=pfRank(n);
  return '<div class="ob-rank"><b>Rango: '+r.n+'</b><small>'+(r.next?'Sube con cada lección. Te '+(r.left===1?'falta 1':'faltan '+r.left)+' para '+r.next+'.':'Llegaste al rango más alto.')+'</small><i class="ob-rk-bar" role="progressbar" aria-label="Avance a '+(r.next||r.n)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(r.p*100)+'"><i style="width:'+Math.round(r.p*100)+'%"></i></i></div>'}
 function field(i,lab,val){return '<button type="button" class="ob-f" data-i="'+i+'"><span>'+lab+'</span><b'+(val?'':' class="is-empty"')+'>'+esc(val||"Agregar")+'</b></button>'}
 function pageF(){var r=ready(),ph=typeof RUMBO!=="undefined"&&RUMBO.svg?'<span class="rb ob-phrb" data-mood="joy" data-noexpr="1">'+RUMBO.svg("U",null,null,S.skin||null)+'</span>':'';
  return head(r?"Tu pasaporte está listo":"Te falta poquito",r?"Toca cualquier dato para cambiarlo.":"Falta "+(!done(0)?"tu nombre":"tu grado")+".")+
   '<div class="ob-pass" id="pvData"><div class="ob-pass-h">'+vlogo("ob-pv",1)+'<b>Pasaporte de explorador</b>'+(passNo()?'<span title="Tu número de alumno">Alumno No. '+passNo()+'</span>':'<span class="ob-nonum">Sin número de alumno</span>')+'</div>'+
   '<div class="ob-pass-b"><button type="button" class="ob-ph" data-i="0" aria-label="Cambiar tu nombre">'+ph+'</button>'+
   '<div class="ob-pass-n">'+field(0,"Nombre",nk())+'</div></div>'+
   '<div class="ob-fs">'+field(2,"Grado",gradoTxt())+field(3,"Edad",edadTxt())+field(1,"Vive en",edoTxt())+field(1,"Estudiar o trabajar en",goTxt())+'</div>'+
   '<pre class="ob-mrz" aria-hidden="true">'+esc(mrz())+'</pre>'+(r?'<i class="ob-zarpar" id="pvSeal">'+zarparSeal()+'</i>':'')+'</div>'+
   rankLine()+act('',goBtn(r?(ed?'Guardar y seguir':'¡Zarpar!'):(!done(0)?'Poner mi nombre':'Elegir mi grado')))}

 /* ---------- portada (el inicio, igual que antes) ---------- */
 function coverScene(){var back=ed||ready();
  return '<section class="pv-s pv-cover-s" aria-labelledby="pvQ"><div class="pv-book" id="pvBook"><div class="pv-cover">'+vlogo("pv-emb",1)+''+
   '<b class="pv-ct">Pasaporte</b><small>de explorador · Vocatlas</small><span class="pv-gold" id="pvGold">'+esc(nk()||"")+'</span></div></div>'+
   '<div class="pv-card pv-card-n"><h2 class="pv-q" id="pvQ">¿Cómo te llamo?</h2><label class="sr" for="pgNick">Tu nombre o apodo</label>'+
   '<input id="pgNick" class="pv-in pv-focus" type="text" maxlength="20" autocomplete="nickname" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="Escribe tu nombre o apodo" value="'+esc(S.nick||"")+'">'+
   '<p class="pv-err" id="pgErr" aria-live="polite"></p><button type="button" class="pv-go" id="pvGo">Ese soy yo'+ARW+'</button>'+
   (back?'<button type="button" class="pv-link pv-back" id="pvToBk">Abrir mi pasaporte</button>':'')+'</div></section>'}

 /* ================= navegación ================= */
 function sceneHTML(i){var k=i<SC.length?SC[i].k:"fin";return '<section class="ob-s" data-k="'+k+'" aria-labelledby="pvQ"><div class="ob-in">'+(k==="e"?pageE():k==="g"?pageG():k==="a"?pageA():pageF())+'</div></section>'}
 function setK(i){var pv=$p("#pv");if(pv){pv.setAttribute("data-k",i<SC.length?SC[i].k:"fin");pv.setAttribute("data-mode",i===0?"cover":"q")}}
 /* la barra: cuánto llevas (las preguntas contestadas) */
 function prog(){var stp=$p("#obSteps");if(stp)stp.style.setProperty("--p",Math.max(0,Math.min(1,cur/(STEPS.length-1))).toFixed(3));each(document.querySelectorAll("#obSteps .ob-sg"),function(b){var i=+b.getAttribute("data-i");b.classList.toggle("ok",i<SC.length?!!done(i):ready());
  if(i===cur)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current")})}
 function rumboUp(first){var av=$p(".pv-av");if(av&&!first&&!rm()){av.classList.remove("rise");void av.offsetWidth;av.classList.add("rise")}poStart()}
 function go(i){var from=cur,first=from<0,sc=$p("#pvSc");if(!sc)return;var sv=$p(".pv-saved");if(sv)sv.remove();
  if(i===0){var old=$p("#pvSc .ob-s");function d0(){cur=0;edDone=done(0);setK(0);sc.innerHTML=coverScene();bindCover();rumboUp(first);talkFor(0,first);prog()}
   if(old&&!rm()){moving=true;old.classList.add("out-r");setTimeout(function(){moving=false;d0()},260)}else d0();return}
  if(from<=0){var cv=$p(".pv-cover");
   function d1(){cur=i;edDone=i<SC.length&&done(i);setK(i);sc.innerHTML=sceneHTML(i);bindScene(i);if(!first&&!rm())$p("#pvSc .ob-s").classList.add("in-u");rumboUp(first);talkFor(i,first);focusQ(first);prog()}
   if(cv&&!first&&!rm()){moving=true;$p("#pvBook").classList.add("swing");setTimeout(function(){moving=false;d1()},620)}else d1();return}
  swap(i,i>from?1:-1)}
 /* entre preguntas: la de antes sale por un lado y la nueva entra por el otro */
 function swap(i,dir){var sc=$p("#pvSc");each(sc.querySelectorAll(".ob-s.out-l,.ob-s.out-r,.ob-s[inert]"),function(x){x.remove()});var old=$p("#pvSc .ob-s");
  if(old){old.removeAttribute("aria-labelledby");each(old.querySelectorAll("[id]"),function(x){x.removeAttribute("id")});old.setAttribute("aria-hidden","true");old.setAttribute("inert","");
   if(rm())old.remove();else{old.classList.add(dir>0?"out-l":"out-r");setTimeout(function(){if(old.isConnected)old.remove()},380)}}
  cur=i;edDone=i<SC.length&&done(i);setK(i);
  var box=document.createElement("div");box.innerHTML=sceneHTML(i);var s=box.firstChild;if(!rm())s.classList.add(dir>0?"in-r":"in-l");sc.appendChild(s);
  bindScene(i);rumboUp(false);talkFor(i,false);focusQ(false);prog()}
 function focusQ(first){var f=$p("#pvSc .ob-s:last-child .pv-focus")||$p("#pvSc .pv-focus");if(f&&!first)setTimeout(function(){try{f.focus({preventScroll:true})}catch(e){}},rm()?0:400)}
 function talkFor(i,first){var n=nk();
  if(i===0)return first?null:talk(n?"¿Cambiamos tu nombre?":"¿Cómo te llamo?","joy","look");
  if(i===1)return talk(S.edo?"¿Dónde te gustaría estudiar o trabajar? Toca los estados que quieras.":n?"¡Mucho gusto, "+n+"! ¿Dónde vives?":"¿Dónde vives?","happy","look");
  if(i===2)return talk("¿En qué grado vas?","happy","look");
  if(i===3)return talk("¿Y cuántos años tienes?","happy","tilt");
  return talk(ready()?"¡Mira tu pasaporte!":"Nos falta poquito.","happy",ready()?"jump":null)}
 /* al contestar algo nuevo pasa sola a la siguiente; al CAMBIAR algo que ya tenías se queda y avisa «guardado» */
 function advance(from,d){var n=edDone?from+1:nextOpen(from);if(edDone)talk(["¡Listo, cambiado!","Quedó guardado.","¡Hecho! Ya lo cambié."][Math.floor(Math.random()*3)],"happy","nod");setTimeout(function(){if(cur===from&&!closing&&!moving)go(n)},rm()?200:(d||800))}
 function savedMaybe(from){setTimeout(function(){if(cur!==from||closing)return;talk(["¡Listo, cambiado!","Quedó guardado.","¡Hecho! Ya lo cambié."][Math.floor(Math.random()*3)],"happy","nod");
  var R=$p("#pvSc");if(!R||$p(".pv-saved"))return;var b=document.createElement("div");b.className="pv-saved";b.setAttribute("role","status");
  b.innerHTML='<span>Guardado</span><button type="button" class="pv-saved-go">Ver mi pasaporte'+ARW+'</button>';R.appendChild(b);
  b.querySelector("button").onclick=function(){b.remove();go(SC.length)}},rm()?100:500)}

 /* ---------- enlazar ---------- */
 function bindCover(){busy=false;var inp=$p("#pgNick"),gold=$p("#pvGold"),g=$p("#pvGo");
  inp.addEventListener("input",function(){S.nick=inp.value.replace(/\s+/g," ").trim().slice(0,20);save();gold.textContent=S.nick;if(nickOk(S.nick))$p("#pgErr").textContent=""});
  inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();nameOk()}});g.onclick=nameOk;
  var tb=$p("#pvToBk");if(tb)tb.onclick=function(){if(nk())go(SC.length);else nameOk()};
  if(!nk())setTimeout(function(){try{inp.focus({preventScroll:true})}catch(e){}},rm()?0:500)}
 function bindScene(i){busy=false;var k=i<SC.length?SC[i].k:"fin",g=$p("#pvGo");
  if(k==="e"){each(document.querySelectorAll("#pvSvg,#pvZm"),function(m){m.addEventListener("click",mapTap)});
   refresh();
   var q=$p("#mxQ");q.addEventListener("input",function(){listFill(q.value)});q.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();var b=$p("#mxL [data-id]");if(b)b.click()}});
   $p("#pgAbroad").onclick=function(){var first=S.edo!==EDO_NONE;S.edo=EDO_NONE;save();this.setAttribute("aria-pressed","true");each(document.querySelectorAll(".ob-st.on"),function(p){p.classList.remove("on")});
    showEdo("Fuera de México");prog();sf("pop");talk("¡Bienvenido desde lejos! Igual te acompaño.","happy","tilt");if(first&&edDone)savedMaybe(1)};
   g.onclick=function(){go(ed||edDone?2:nextOpen(1))}}
  if(k==="g"){each(document.querySelectorAll(".ob-g"),function(b){b.onclick=function(){pickGrado(b)}});g.onclick=function(){if(g.getAttribute("aria-disabled")){talk("Elige tu grado primero.","think","tilt");return}go(ed||edDone?3:nextOpen(2))}}
  if(k==="a"){each(document.querySelectorAll(".ob-age"),function(b){b.onclick=function(){ageSet(+b.getAttribute("data-a"),b)}});var nb=$p("#pgNoAge");nb.onclick=function(){ageSet("no",nb)};
   g.onclick=function(){if(g.getAttribute("aria-disabled")){talk("Elige tu edad o «Prefiero no decirlo».","think","tilt");return}go(ed||edDone?SC.length:nextOpen(3))}}
  if(k==="fin"){var phr=$p("#pvSc .ob-s:last-child .ob-phrb");if(phr&&typeof wireRumbo==="function")try{wireRumbo(phr)}catch(e){}
   each(document.querySelectorAll(".ob-f,.ob-ph"),function(b){b.onclick=function(){var j=+b.getAttribute("data-i");if(j!==cur)go(j)}});
   g.onclick=function(){if(!ready()){go(done(0)?2:0);return}finish()};
   var seal=$p("#pvSeal");if(seal){if(rm())seal.classList.add("in");else setTimeout(function(){if(!seal.isConnected)return;seal.classList.add("in");sf("stamp");FX.buzz([20,30,20]);setTimeout(function(){sf("win");FX.burst(seal,["#2F80ED","#C2334D","#FFFFFF","#2E9E62"],20,1)},220)},650)}}}
 function nameOk(){var e=$p("#pgErr");if(busy)return;
  if(!nk()){e.textContent=(S.nick||"").trim()?"Usa al menos una letra, porfa.":"Escribe cómo quieres que te llame.";sf("err");if(!rm())restart($p("#pgNick"),"shake");$p("#pgNick").focus();return}
  busy=true;try{$p("#pgNick").blur()}catch(x){}var gold=$p("#pvGold"),book=$p("#pvBook");
  if(!rm()){gold.classList.remove("shine");void gold.offsetWidth;gold.classList.add("shine");book.classList.remove("thud");void book.offsetWidth;book.classList.add("thud")}
  sf("ok");talk("¡Mucho gusto, "+nk()+"!","happy","jump");prog();
  setTimeout(function(){FX.burst(gold,["#E9C46A","#FFF3C4","#F6B53D"],18,.9);sf("stamp");busy=false;
   var nx=edDone?1:nextOpen(0);setTimeout(function(){if(cur===0&&!closing)go(nx)},rm()?150:1000)},rm()?0:380)}
 function finish(){if(closing)return;closing=true;var n=nk();
  function next(){if(typeof goStep==="function")goStep("metas",1)}
  talk("¡A zarpar, "+n+"!","happy","dance");rbm("happy","dance");sf("win");
  if(rm()){setTimeout(next,500);return}
  FX.rain(FX.PARTY,50);var s=$p("#pvSc .ob-s");if(s)s.classList.add("out-l");setTimeout(next,800)}
 function start(){
  wire();busy=false;
  var bk=$p("#obBack");if(bk)bk.onclick=function(){if(moving||closing||cur<=0)return;go(cur-1)};
  /* la barra de arriba son las partes del pasaporte: tocar una lleva ahí (el pasaporte final pide nombre y grado) */
  each(document.querySelectorAll("#obSteps .ob-sg"),function(b){b.onclick=function(){var i=+b.getAttribute("data-i");if(moving||closing||i===cur)return;
   if(i>0&&!done(0)){talk("Primero dime cómo te llamo.","happy","tilt");return}go(i)}});
  var first=ready()?SC.length:nextOpen(-1);
  intro(function(){go(first)})}
 function drop(){poStop();closing=false;busy=false;moving=false}
 return {shell:shell,start:start,drop:drop,hero:hero,wire:wire,show:function(i){go(i)}};
})();
