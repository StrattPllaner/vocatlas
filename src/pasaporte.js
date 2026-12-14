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
 function goName(id){return typeof lugarN==="function"?lugarN(id):id}
 function goTxt(k){var g=((k==="job"?S.edoJob:S.edoGo)||[]).filter(function(x){return !!goName(x)&&goName(x)!==x}).map(goName);return g.length>2?g.slice(0,-1).join(", ")+" y "+g[g.length-1]:g.join(" y ")}
 function done(i){if(i>=SC.length)return ready();var k=SC[i].k;return k==="n"?!!nk():k==="g"?!!S.grado:k==="a"?S.edad!=null&&S.edad!=="":!!S.edo||(S.edoGo||[]).length>0||(S.edoJob||[]).length>0}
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
 /* v136: las manos hacen algo solo cuando hay una razón. Antes cada escena era un bucle de gestos (saludo, pulgar, señalar,
    festejar…) que se repetía cada pocos segundos aunque no pasara nada, y la mano libre cambiaba de pose sola: se veía sin
    sentido. Ahora en reposo las dos manos se agarran de la orilla, y un gesto completo (entra, se sostiene y regresa) sale:
    al llegar a la pregunta, cuando Rumbo dice algo (el gesto va con lo que dice) o, si llevas un rato sin tocar nada,
    una pista (señalar el mapa, las edades…). Después vuelve a agarrarse de la orilla. */
 var GR={x:87,y:44,r:28,p:"agarre"};
 /* v135: la mirada va con la mano: si señala, mira hacia donde señala; si saluda, festeja o hace pulgar arriba, te mira a ti */
 var HI={x:92,y:14,r:16,p:"saludo"},THUMB={x:90,y:24,r:6,p:"pulgar"},UPL={x:8,y:8,r:-22,p:"celebra"},UPR={x:92,y:8,r:22,p:"celebra"},
  PTMAP={x:92,y:72,r:126,p:"señalar"},THINK={x:70,y:70,r:-26,p:"pensar"},OPEN={x:92,y:20,r:10,p:"abierta"};
 /* por escena: in = al llegar, say = cuando habla (se turnan), hint = pista tras un rato quieto; look = a dónde mira al señalar */
 var POSE={
  n:{in:[{d:1.5,R:HI}],say:[{d:1.3,R:THUMB}],hint:null,face:["joy","wink","happy"]},
  e:{in:[{d:2.2,R:PTMAP}],say:[{d:1.3,R:THUMB},{d:1.5,R:PTMAP}],hint:[{d:2,R:PTMAP}],look:"#pvMap",face:["joy","happy","wink"]},
  g:{in:[{d:1.8,R:THINK}],say:[{d:1.3,R:THUMB}],hint:null,face:["joy","wink","happy"]},
  a:{in:[{d:1.6,R:OPEN}],say:[{d:1.3,R:THUMB}],hint:null,look:".ob-ages",face:["joy","happy"]},
  fin:{in:[{d:1.8,R:UPR,L:UPL}],say:[{d:1.4,R:THUMB}],hint:null,face:["joy","proud","happy"]},
  finNo:{in:[{d:2,R:PTMAP}],say:[{d:1.3,R:THUMB}],hint:null,face:["joy","happy"]}};
 function poseOf(k){return k==="fin"&&!ready()?POSE.finNo:POSE[k]||POSE.n}
 /* qué hace cada mano ahora: el gesto en curso o agarrada de la orilla */
 function poCur(t){var G=PO.g,R=GR,L=GRIP,b=null;if(G&&t<G.t0+G.b.d){b=G.b;R=b.R||GR;L=b.L||GRIP}else PO.g=null;
  if(R.p==="saludo")R={x:R.x,y:R.y,r:R.r+18*wv(t,.55),p:R.p};
  var P=poseOf(PO.k),toYou=/^(saludo|celebra|pulgar|abierta)$/.test(R.p)||L.p==="celebra";
  return {R:R,L:L,b:b,look:R.p==="señalar"?P.look||null:toYou?null:P.look||null,face:P.face}}
 function gesture(t,list){if(!list||!list.length)return;PO.gi=(PO.gi||0)+1;PO.g={t0:t,b:list[PO.gi%list.length]}}
 var PO={raf:0,t0:0,k:"",H:null,fi:0,fT:0};
 function poEls(){var av=document.querySelector("#pv .pv-av");if(!av)return null;return {av:av,rb:av.querySelector(".rb"),R:av.querySelector(".pv-gl-pt"),L:av.querySelector(".pv-gl-grip")}}
 function poSet(el,h){var dr=Math.max(-16,Math.min(16,-(h.vx||0)*.55)),sc=1+(h.sc||0);el.style.left=h.x.toFixed(2)+"%";el.style.top=h.y.toFixed(2)+"%";
  el.style.transform="translate(-50%,-81%) rotate("+(h.r+dr).toFixed(1)+"deg) scale("+(sc*(1-(h.sc||0)*.3)).toFixed(3)+","+(sc).toFixed(3)+")"}
 function poStart(){var E=poEls();if(!E||typeof RUMBO==="undefined"||!RUMBO.handTo)return;var pv=$p("#pv"),k=pv.getAttribute("data-k")||"n";
  PO.k=k;PO.t0=performance.now();PO.fi=0;PO.fT=0;PO.lk=null;PO.g=null;PO.tk=false;PO.act=0;PO.ui=0;gesture(0,poseOf(k).in);
  if(!PO.uiB){PO.uiB=1;document.addEventListener("pointerdown",function(){PO.ui=(performance.now()-PO.t0)/1000},{passive:true})}var F=poCur;
  if(E.rb){var f0=F(0);if(f0.look)E.rb.setAttribute("data-look",f0.look);else E.rb.removeAttribute("data-look");E.rb.classList.toggle("g-u",!!f0.up)}
  if(!PO.H){var f1=F(0);PO.H={R:{x:f1.R.x,y:f1.R.y+30,r:f1.R.r,vx:0,vy:0,vr:0,p:""},L:{x:f1.L.x,y:f1.L.y+30,r:f1.L.r,vx:0,vy:0,vr:0,p:""}}}
  if(rm()){var f2=F(0);["R","L"].forEach(function(s){var h=f2[s],el=E[s];if(!el)return;poSet(el,h);RUMBO.handTo(el.querySelector(".rbh"),h.p,0)});return}
  if(!PO.raf)PO.raf=requestAnimationFrame(poFrame)}
 function poFrame(now){PO.raf=0;var E=poEls();if(!E||!E.rb){PO.H=null;return}
  var t=Math.max(0,(now-PO.t0)/1000),tk=E.rb.classList.contains("talking"),P=poseOf(PO.k);
  /* empieza a hablar: un gesto que acompaña lo que dice (si no está ya en uno); quieto un rato: una pista */
  if(tk&&!PO.tk&&!PO.g&&t>.8)gesture(t,P.say);if(tk)PO.act=t;PO.tk=tk;
  if(!PO.g&&P.hint&&t-Math.max(PO.act||0,PO.ui||0)>9){PO.act=t;gesture(t,P.hint)}
  var tg=poCur(t),dt=Math.min(.05,(now-(PO.last||now))/1000);PO.last=now;
  ["R","L"].forEach(function(s){var h=PO.H[s],g=tg[s],el=E[s];if(!el)return;
   var gst=g.p!=="agarre",gy=g.y+(s==="R"&&tk&&gst&&PO.k!=="fin"?-1.6*Math.abs(wv(t,.42)):0),gr=g.r+(s==="R"&&tk&&gst?3*wv(t,.84):0);
   var gp=g.p;
   /* la mano que está agarrada de la orilla se queda agarrada; muy de vez en cuando (cada ~20 s, cada mano a su tiempo)
      tamborilea los dedos un momento sobre la orilla, como quien espera */
   if(g.p==="agarre"){var cy=(t+(s==="L"?0:10))%20;gp=cy>16&&cy<17.6?"tambor"+(Math.floor(t*7)%4):"agarre"}
   var K=s==="R"?130:120,C=s==="R"?20:19;
   h.vx+=(-K*(h.x-g.x)-C*h.vx)*dt;h.x+=h.vx*dt;h.vy+=(-K*(h.y-gy)-C*h.vy)*dt;h.y+=h.vy*dt;h.vr+=(-K*(h.r-gr)-C*h.vr)*dt;h.r+=h.vr*dt;
   h.sv=(h.sv||0)+(-300*(h.sc||0)-14*(h.sv||0))*dt;h.sc=(h.sc||0)+h.sv*dt;
   poSet(el,h);
   var hv=el.querySelector(".rbh");if(hv&&RUMBO.palmTf){var lg=Math.max(-22,Math.min(22,-h.vr*.06))*(s==="R"?1:-1);hv.__lag=lg;if(!hv.__raf&&hv.__h){var pgx=hv.querySelector(".hk-pg");if(pgx)pgx.setAttribute("transform",RUMBO.palmTf((hv.__h.w||0)+lg+1.5*Math.sin(t*1.7+(s==="R"?0:2)),hv.__h.cu||0))}}
   var calm=/^(apretar|apoyada|colgada|agarre|tambor)/;if(h.p!==gp){if(h.p&&!(calm.test(gp)&&calm.test(h.p))&&gp.indexOf("pensar")<0)h.sv+=2.2;var tb=gp.indexOf("tambor")===0;h.p=gp;h.jt=t+(tb?9:1.5);RUMBO.handTo(el.querySelector(".rbh"),gp,tb?110:gp==="apretar"||gp.indexOf("pensar")===0?160:340)}
   else if(t>(h.jt||0)&&RUMBO.HPS&&RUMBO.HPS[gp]){h.jt=t+4+Math.random()*4;var Q=RUMBO.HPS[gp],c=Q.c.slice(),k2=Math.floor(Math.random()*4);c[k2]=Math.min(1,c[k2]+.22);var sv2=el.querySelector(".rbh");
    RUMBO.handTo(sv2,{c:c,s:Q.s*(1+(Math.random()-.5)*.08),t:Q.t+(Math.random()-.5)*10,v:Q.v},260);setTimeout(function(){if(h.p===gp)RUMBO.handTo(sv2,gp,320)},300)}});
  var lk=tg.look||"";if(lk!==PO.lk){PO.lk=lk;if(lk)E.rb.setAttribute("data-look",lk);else E.rb.removeAttribute("data-look")}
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
 /* v135: la mano del intro es un guante dibujado para este momento (una sola silueta con su contorno, visto por el dorso con las
    tres costuras y el pulgar abajo): antes era la mano articulada girada y, al voltearse con la tapa, se veía al revés y con los
    dedos sueltos. Ahora va fuera de la tapa y sigue su orilla en 2D (calculada con el coseno del giro), así nunca se voltea. */
 /* v137: la mano que abre el pasaporte gira con la tapa, como una mano de verdad al abrir un libro: tres vistas del mismo
    guante que se cambian según el ángulo. (a) de frente: el pulgar pellizca la tapa por fuera y los dedos van detrás;
    (b) a media vuelta la orilla apunta hacia ti y se ve el puño rodeándola; (c) con la tapa abierta se ven los dedos sobre
    el lado de adentro y el pulgar queda atrás. La mano sigue la orilla hasta el final, abre los dedos y se va. */
 var PJG='<svg class="pjv pjv-a" viewBox="0 0 100 70" aria-hidden="true"><ellipse cx="36" cy="34" rx="16" ry="2.8" fill="#0B1E33" opacity=".22"/><rect x="81" y="20" width="17" height="32" rx="5" fill="#FFFDF8" stroke="#4B2A13" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M86 21V51" stroke="#DCE2EC" stroke-width="1.6"/><path d="M50 15C60 9 76 10 84 17V53C76 59 60 59 52 55C46.5 51 45.5 20 50 15Z" fill="#FFFDF8" stroke="#4B2A13" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M54 50C62 53 74 53 82 48V53C76 58 61 58 53 54Z" fill="#DCE2EC"/><path d="M62 27H76M62 35H77M62 43H76" stroke="#8C96AA" stroke-width="1.3" stroke-linecap="round"/><g class="pjh-th"><path d="M55 20C45 14.5 29 14.5 22 20.5C17.5 24.5 19.5 31 25.5 32C34 33.2 46 32.2 55 31Z" fill="#FFFDF8" stroke="#4B2A13" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M31 23.5Q28 26 30.5 29" stroke="#4B2A13" stroke-width="1.1" fill="none" stroke-linecap="round"/></g></svg><svg class="pjv pjv-b" viewBox="0 0 100 70" aria-hidden="true"><rect x="82" y="19" width="16" height="33" rx="5" fill="#FFFDF8" stroke="#4B2A13" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M87 20V51" stroke="#DCE2EC" stroke-width="1.6"/><path d="M54 14C66 10 78 12 84 18V52C78 58 66 59 55 56Z" fill="#FFFDF8" stroke="#4B2A13" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M64 26H78M64 34H79M64 42H78" stroke="#8C96AA" stroke-width="1.3" stroke-linecap="round"/><path d="M57 15H45A5 5 0 0 0 45 25H57Z" fill="#FFFDF8" stroke="#4B2A13" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M57 25.5H45A5 5 0 0 0 45 35.5H57Z" fill="#FFFDF8" stroke="#4B2A13" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M57 36H45A5 5 0 0 0 45 46H57Z" fill="#FFFDF8" stroke="#4B2A13" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M57 46.5H45A5 5 0 0 0 45 56.5H57Z" fill="#FFFDF8" stroke="#4B2A13" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M50 12V60" stroke="#173F70" stroke-width="3.2" stroke-linecap="round" opacity=".0"/></svg><svg class="pjv pjv-c" viewBox="0 0 100 70" aria-hidden="true"><g class="pjh-fg"><ellipse cx="66" cy="52" rx="20" ry="2.6" fill="#0B1E33" opacity=".16"/><path d="M44 17H68A5 5 0 0 1 68 27H44Z" fill="#FFFDF8" stroke="#4B2A13" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M63.2 19.5V24.5" stroke="#DCE2EC" stroke-width="1.4" stroke-linecap="round"/><path d="M44 28H74A5 5 0 0 1 74 38H44Z" fill="#FFFDF8" stroke="#4B2A13" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M65.0 30.5V35.5" stroke="#DCE2EC" stroke-width="1.4" stroke-linecap="round"/><path d="M44 39H70A5 5 0 0 1 70 49H44Z" fill="#FFFDF8" stroke="#4B2A13" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M63.8 41.5V46.5" stroke="#DCE2EC" stroke-width="1.4" stroke-linecap="round"/></g><rect x="2" y="20" width="17" height="32" rx="5" fill="#FFFDF8" stroke="#4B2A13" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M14 21V51" stroke="#DCE2EC" stroke-width="1.6"/><path d="M50 15C40 9 24 10 16 17V53C24 59 40 59 48 55C53.5 51 54.5 20 50 15Z" fill="#FFFDF8" stroke="#4B2A13" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><path d="M46 50C38 53 26 53 18 48V53C24 58 39 58 47 54Z" fill="#DCE2EC"/><path d="M24 27H38M23 35H38M24 43H38" stroke="#8C96AA" stroke-width="1.3" stroke-linecap="round"/></svg>';
 function introHTML(){var H=PJG,
   ph=typeof RUMBO!=="undefined"&&RUMBO.svg?'<span class="rb ob-phrb" data-mood="joy">'+RUMBO.svg("U",null,null,S.skin||null)+'</span>':'';
  function ln(l,v){return '<span class="pj-f"><small>'+l+'</small><b>'+esc(v||"—")+'</b></span>'}
  return '<div class="pj" id="pvIntro" aria-hidden="true"><div class="pj-book">'+
   '<div class="pj-pg"><div class="pj-hd">'+vlogo("pj-v",1)+'<b>Pasaporte de explorador</b></div>'+
    '<div class="pj-bd"><span class="pj-ph">'+ph+'</span><span class="pj-fs">'+ln("Nombre",nk())+ln("Grado",gradoTxt())+ln("Estudiar en",goTxt()||edoTxt())+'</span></div>'+
    '<pre class="pj-mrz">'+esc(mrz())+'</pre>'+(ready()?'<i class="pj-seal">'+zarparSeal()+'</i>':'')+'</div>'+
   '<div class="pj-cv"><div class="pj-fr">'+vlogo("pj-emb",1)+'<b>Pasaporte</b><small>de explorador · Vocatlas</small>'+(nk()?'<em>'+esc(nk())+'</em>':'')+'</div><div class="pj-in">'+vlogo("pj-wm",1)+'</div>'+
    '</div><i class="pj-hand">'+H+'</i></div></div>'}
 function intro(fin){var el=$p("#pvIntro");if(!el){fin();return}var ok=false,T=[],hv=el.querySelector(".pj-hand");
  function end(){if(ok)return;ok=true;T.forEach(clearTimeout);fin();el.classList.add("out");setTimeout(function(){if(el.isConnected)el.remove()},650)}
  function pose(p){if(hv)hv.classList.toggle("grip",p==="agarre")}
  T.push(setTimeout(function(){pose("agarre",180);sf("tap")},820),setTimeout(function(){sf("book")},900),
   setTimeout(function(){pose("abierta",240);if(hv)hv.classList.add("rel")},1720),setTimeout(function(){if(el.querySelector(".pj-seal")){sf("stamp");FX.buzz([20,30,20])}},1800));
  el.onclick=end;T.push(setTimeout(end,2900))}

 /* ================= piezas comunes ================= */
 function head(q,hint){return '<h2 class="ob-q pv-focus" id="pvQ" tabindex="-1">'+q+'</h2>'+(hint?'<p class="ob-hint">'+hint+'</p>':'')}
 function act(l,r){return '<div class="ob-act">'+l+r+'</div>'}
 function goBtn(t,dis){return '<button type="button" class="ob-go" id="pvGo"'+(dis?' aria-disabled="true"':'')+'>'+t+ARW+'</button>'}
 /* una respuesta: renglón grande con su texto, una línea chiquita y la marca a la derecha */
 function opt(cls,attrs,on,label,sub,multi){return '<button type="button" class="ob-o '+cls+'" '+attrs+' role="'+(multi?'checkbox':'radio')+'" aria-checked="'+on+'"><span class="ob-o-t"><b>'+label+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span><i class="ob-mk'+(multi?' sq':'')+'" aria-hidden="true">'+CHK+'</i></button>'}

 /* ---------- v135: lugares a pantalla completa — el pasaporte te sube al cielo ----------
    Al llegar a esta pregunta el cielo ocupa toda la pantalla (las nubes se abren) y abajo se ve el mundo: México en un plano
    inclinado con el horizonte curvo, sus vecinos y el mar. Arriba dos pestañas: «Donde quiero estudiar» y «Donde quiero
    trabajar» (los que quieras en cada una). Se tocan estados y también países vecinos; en el celular el mundo se arrastra de
    lado. «Donde vivo» ya no se pregunta (si ya lo tenías guardado, S.edo se queda y sigue sirviendo para las escuelas).
    Guarda en S.edoGo (estudiar) y S.edoJob (trabajar). Datos: mexico-estados.json + vecinos.json. */
 function geo(){return typeof CAT!=="undefined"&&CAT.mx?CAT.mx:null}
 function vec(){return typeof CAT!=="undefined"&&CAT.mxv&&CAT.mxv.p?CAT.mxv.p:null}
 var ZOOM=["CMX","MOR","MEX","TLA"],MM="go",TIP=null;
 var CAP='<path d="M2 9.5L12 5l10 4.5L12 14Z"/><path d="M6 11.6v4.4c2 2 10 2 12 0v-4.4M21 10v5"/>',
  JOB='<rect x="3" y="7.5" width="18" height="12" rx="2.2"/><path d="M8.5 7.5V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.5M3 13h18"/>';
 function L(k){return (k==="job"?S.edoJob:S.edoGo)||[]}
 function cty(id){var V=vec();return V&&V[id]?V[id]:null}
 function okId(id){return !!(edoById(id)||cty(id))}
 function bbox(ids){var G=geo(),b=[1e9,1e9,-1e9,-1e9];ids.forEach(function(id){var q=G.e[id].b;b=[Math.min(b[0],q[0]),Math.min(b[1],q[1]),Math.max(b[2],q[2]),Math.max(b[3],q[3])]});return b}
 function zbox(){var Z=bbox(ZOOM),zc=[(Z[0]+Z[2])/2,(Z[1]+Z[3])/2],zw=(Z[2]-Z[0])*1.22,zh=(Z[3]-Z[1])*1.22;return [zc[0]-zw/2,zc[1]-zh/2,zw,zh]}
 function stCls(id,base){var g=L("go").indexOf(id)>-1,j=L("job").indexOf(id)>-1;return base+(g?' go':'')+(j?' job':'')}
 function stP(ids){var G=geo();return ids.map(function(id){return '<path class="'+stCls(id,"ob-st")+'" data-id="'+id+'" d="'+G.e[id].d+'"><title>'+esc(goName(id))+'</title></path>'}).join("")}
 var BB=1;/* v137: el mapa ya es plano (visto desde arriba): nada se estira */
 function where(id){var e=geo().e[id];if(e)return e.c;var c=cty(id);return c&&c.c?c.c:null}
 function pinG(id,kind,drop){var c=where(id);if(!c)return '';
  return '<g class="lw-pin is-'+kind+(drop&&!rm()?' drop':'')+'" data-pin="'+id+'" transform="translate('+c[0]+' '+c[1]+') scale(1 '+BB+')">'+
   '<ellipse class="lw-glow" rx="34" ry="14"/><ellipse class="lw-psh" rx="9" ry="3.4"/>'+
   '<g class="lw-pb"><path class="lw-pd" d="M0 0C-4 -9 -17 -21 -17 -33A17 17 0 1 1 17 -33C17 -21 4 -9 0 0Z"/><circle class="lw-pi" cy="-33" r="11"/>'+
   '<svg x="-8.5" y="-41.5" width="17" height="17" viewBox="0 0 24 24" class="lw-pic">'+(kind==="job"?JOB:CAP)+'</svg><path class="lw-ps" d="M-9 -40A11 11 0 0 1 -2 -46" /></g></g>'}
 /* los pines de la pestaña abierta van al frente; los de la otra se ven atrás, más chiquitos */
 function pins(drop){var o=MM==="job"?"go":"job",h="",fr=L(MM);
  L(o).forEach(function(id){if(fr.indexOf(id)<0)h+=pinG(id,o+" is-back",false)});fr.forEach(function(id){h+=pinG(id,MM,drop===id)});return h}
 var DECO=[["t",250,170],["t",330,250],["m",420,300],["t",520,350],["t",610,250],["m",300,120],["t",860,520],["t",930,470],["t",700,560],["t",180,90],["m",560,420]];
 function deco(){return DECO.map(function(d){var t='translate('+d[1]+' '+d[2]+') scale(1 '+BB+')';
  return d[0]==="t"?'<g class="lw-tr" transform="'+t+'"><ellipse cy="1" rx="8" ry="3"/><rect x="-1.6" y="-10" width="3.2" height="10" rx="1"/><circle cy="-16" r="8.5"/><circle cx="-3" cy="-19" r="3" class="hl"/></g>':
   '<g class="lw-mt" transform="'+t+'"><path d="M-16 0L-3 -20L4 -11L8 -15L18 0Z"/><path class="hl" d="M-3 -20L-7 -13L-3 -14L0 -11L2 -14Z"/></g>'}).join("")}
 var WIN=[-60,-150,1120,860];
 function mapSVG(){var G=geo();if(!G)return '';var V0=vec(),all=Object.keys(G.e),land="",lines="",lbs="";
  if(V0)Object.keys(V0).forEach(function(k){land+='<path d="'+V0[k].d+'"/>'});all.forEach(function(id){land+='<path d="'+G.e[id].d+'"/>'});
  if(V0)Object.keys(V0).forEach(function(k){lines+='<path class="'+stCls(k,"ob-ct")+'" data-id="'+k+'" d="'+V0[k].d+'"><title>'+esc(V0[k].n)+'</title></path>'});
  all.forEach(function(id){var c=G.e[id].c,q=G.e[id].b;lbs+='<text x="'+c[0]+'" y="'+c[1]+'" data-w="'+Math.round(Math.min(q[2]-q[0],(q[3]-q[1])*1.6))+'">'+esc(id==="CMX"?"CDMX":id==="MEX"?"Edomex":goName(id))+'</text>'});
  var W=WIN,eb=function(id,x1,y1,x2,y2){return '<linearGradient id="'+id+'" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"><stop offset="0" class="lw-es"/><stop offset="1" class="lw-es" stop-opacity="0"/></linearGradient>'};
  return '<svg class="lw-svg" id="pvSvg" viewBox="'+WIN.join(" ")+'" preserveAspectRatio="none" role="group" aria-label="Mapa de México y sus vecinos: toca un estado o un país">'+
   '<defs><g id="lwL">'+land+'</g><radialGradient id="lwGl"><stop offset="0" stop-color="#FFE7A3" stop-opacity=".85"/><stop offset="1" stop-color="#FFE7A3" stop-opacity="0"/></radialGradient>'+
   eb("lwE1",0,0,0,1)+eb("lwE2",0,1,0,0)+eb("lwE3",0,0,1,0)+eb("lwE4",1,0,0,0)+'</defs>'+
   '<use href="#lwL" class="lw-halo"/><use href="#lwL" class="lw-cliff" transform="translate(0 7)"/><use href="#lwL" class="lw-beach"/>'+
   '<g class="lw-cty"><path class="lw-north" d="M'+(W[0]-6000)+' '+(W[1]+3)+'H'+(W[0]+W[2]+6000)+'V'+(W[1]-6000)+'H'+(W[0]-6000)+'Z"/>'+lines+'</g><g id="obSts">'+stP(all)+'</g>'+
   '<text class="lw-sea" x="200" y="640">Océano Pacífico</text><text class="lw-sea" x="840" y="290">Golfo de México</text><text class="lw-us" x="560" y="-50">ESTADOS UNIDOS</text>'+
   '<g class="lw-deco">'+deco()+'</g><g class="lw-lbs" id="lwLbs">'+lbs+'</g>'+
   /* las orillas del dibujo se funden con el mar (nunca se ve dónde se acaba) */
   '<g class="lw-edge"><rect x="'+W[0]+'" y="'+(W[1]+W[3]-110)+'" width="'+W[2]+'" height="110" fill="url(#lwE2)"/>'+
   '<rect x="'+W[0]+'" y="'+(W[1]-6000)+'" width="90" height="'+(W[3]+6000)+'" fill="url(#lwE3)"/><rect x="'+(W[0]+W[2]-90)+'" y="'+(W[1]-6000)+'" width="90" height="'+(W[3]+6000)+'" fill="url(#lwE4)"/></g>'+
   '<g id="obPins">'+pins()+'</g></svg>'}
 function zoomSVG(){var G=geo();if(!G)return '';var R=zbox(),all=Object.keys(G.e),inZ=all.filter(function(id){var q=G.e[id].b;return q[2]>R[0]&&q[0]<R[0]+R[2]&&q[3]>R[1]&&q[1]<R[1]+R[3]});
  return '<svg class="ob-zin" id="pvZm" viewBox="'+R.map(function(x){return x.toFixed(1)}).join(" ")+'" preserveAspectRatio="xMidYMid slice" role="group" aria-label="Centro del país, en grande">'+stP(inZ)+
   ZOOM.map(function(id){var c=G.e[id].c,n=id==="CMX"?"CDMX":id==="MEX"?"Edomex":(edoById(id)||{}).n||id;return '<text class="ob-zt" x="'+c[0]+'" y="'+(c[1]+(id==="MEX"?-11:id==="CMX"?1.5:2))+'">'+esc(n)+'</text>'}).join("")+'</svg>'}
 function lst(k){var g=L(k).filter(okId).map(goName);return g.length>2?g.slice(0,-1).join(", ")+" y "+g[g.length-1]:g.join(" y ")}
 function tabHTML(){var g=lst("go"),j=lst("job");
  return '<button type="button" role="tab" class="lw-tab is-go" data-m="go" aria-selected="'+(MM==="go")+'"><i><svg viewBox="0 0 24 24">'+CAP+'</svg></i><span><b>Donde quiero estudiar</b><small>'+(g?esc(g):'Los que quieras')+'</small></span></button>'+
   '<button type="button" role="tab" class="lw-tab is-job" data-m="job" aria-selected="'+(MM==="job")+'"><i><svg viewBox="0 0 24 24">'+JOB+'</svg></i><span><b>Donde quiero trabajar</b><small>'+(j?esc(j):'Los que quieras')+'</small></span></button>'}
 function pageE(){MM=L("go").length||!L("job").length?"go":"job";var fr=L(MM);TIP=fr.length?fr[fr.length-1]:null;
  var ZB=function(c,l,d){return '<button type="button" class="lw-zb" data-z="'+c+'" aria-label="'+l+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg></button>'};
  return '<h2 class="ob-q pv-focus sr" id="pvQ" tabindex="-1">Tus lugares</h2>'+
   '<div class="lw lw2'+(rm()?'':' up')+'" id="pvMap" data-m="'+MM+'">'+
   '<div class="lw-plane" id="lwPlane">'+mapSVG()+'</div><div class="lw-tip" id="lwTip" hidden><b></b><small></small></div>'+
   '<div class="lw-ctl" role="group" aria-label="Acercar o alejar el mapa">'+ZB("in","Acercar","M12 5v14M5 12h14")+ZB("out","Alejar","M5 12h14")+ZB("all","Ver todo México","M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5")+'</div>'+
   '<p class="lw-hint" id="lwHint" aria-hidden="true">Arrastra para moverte · pellizca para acercar</p>'+
   '<div class="lw-fog" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>'+
   '<div class="lw-tabs" id="obSums" role="tablist" aria-label="Qué marcas en el mapa">'+tabHTML()+'</div>'+
   '<div class="lw-dock"><div class="ob-find"><label class="sr" for="mxQ">Busca un estado o un país</label><input id="mxQ" class="ob-field" type="search" placeholder="Busca un estado o un país" autocomplete="off" aria-controls="mxL"><div class="ob-res" id="mxL" role="group" aria-label="Lugares"></div></div>'+
   act('',goBtn(done(1)?'Continuar':'Saltar'))+'</div>'}
 function setMode(m,say2){MM=m;var w=$p("#pvMap");if(w)w.setAttribute("data-m",m);var fr=L(m);TIP=fr.length?fr[fr.length-1]:null;refresh();
  if(say2)talk(m==="job"?"¿Y dónde te gustaría trabajar? Toca todos los que quieras.":"¿Dónde te gustaría estudiar? Toca todos los que quieras.","happy","look")}
 function tip(){var t=$p("#lwTip"),w=$p("#pvMap");if(!t||!w)return;var pg=TIP&&w.querySelector('[data-pin="'+TIP+'"]:not(.is-back) .lw-pb');if(!pg){t.hidden=true;return}
  var r=pg.getBoundingClientRect(),R=w.getBoundingClientRect(),vp=VW.vp,ry=r.top-R.top,rx=r.left+r.width/2-R.left;if(vp&&(ry<vp.t+44||ry>vp.b+30||rx<0||rx>R.width)){t.hidden=true;return}var g=L("go").indexOf(TIP)>-1,j=L("job").indexOf(TIP)>-1;
  t.querySelector("b").textContent=goName(TIP);t.querySelector("small").textContent=g&&j?"Estudiar y trabajar aquí":j?"Quieres trabajar aquí":"Quieres estudiar aquí";
  t.className="lw-tip is-"+MM;t.hidden=false;var hw=t.offsetWidth/2+8;t.style.left=Math.max(hw,Math.min(R.width-hw,r.left+r.width/2-R.left))+"px";t.style.top=(r.top-R.top-6)+"px";
  if(!rm()){t.classList.remove("in");void t.offsetWidth;t.classList.add("in")}}
 function refresh(drop){each(document.querySelectorAll(".lw .ob-st,.lw .ob-ct,#pvZm .ob-st"),function(p){var c=p.getAttribute("class").indexOf("ob-ct")>-1?"ob-ct":"ob-st";p.setAttribute("class",stCls(p.getAttribute("data-id"),c))});var P=$p("#obPins");if(P){P.innerHTML=pins(drop);pinScale()}
  var sm=$p("#obSums");if(sm){sm.innerHTML=tabHTML();each(sm.querySelectorAll("[data-m]"),function(b){b.onclick=function(){if(b.getAttribute("data-m")===MM)return;sf("toggle");setMode(b.getAttribute("data-m"),true)}})}
  var g=$p("#pvGo");if(g)g.firstChild.nodeValue=done(1)?"Continuar":"Saltar";prog();
  if(drop&&!rm())setTimeout(tip,420);else requestAnimationFrame(tip)}
 function showEdo(){refresh()}
 /* tocar un lugar lo pone o lo quita de la pestaña abierta */
 function pickEdo(id){if(busy||!okId(id))return;var k=MM,g=L(k).slice(),i=g.indexOf(id),nm=goName(id);if(i>-1)g.splice(i,1);else g.push(id);
  if(k==="job")S.edoJob=g;else S.edoGo=g;save();
  if(i>-1){var fr=L(k);TIP=fr.length?fr[fr.length-1]:null;refresh();sf("pop");talk("Quitado.","happy");return}
  TIP=id;refresh(id);sf("note");FX.buzz(8);
  talk(k==="job"?"¡"+nm+"! Anotado para trabajar.":edoOk(id)?"¡"+nm+"! Ahí ya tengo escuelas para ti.":edoById(id)?"¡"+nm+"! Anotado. Todavía no tengo escuelas ahí, pero ya vienen.":"¡"+nm+"! Anotado. Por ahora mis escuelas son de México.","happy","jump");
  if(edDone)savedMaybe(1)}
 function norm(t){t=String(t||"").toLowerCase();return t.normalize?t.normalize("NFD").replace(/[̀-ͯ]/g,""):t}
 function listFill(q){var Lr=$p("#mxL");if(!Lr)return;if(!q){Lr.innerHTML="";return}var r=edoSearch(q).slice(0,4).map(function(e){return {id:e.id,n:e.id==="CMX"?"CDMX":e.n,s:edoOk(e.id)?'con escuelas':''}}),V=vec()||{},nq=norm(q).trim();
  Object.keys(V).forEach(function(k){if(nq.length>1&&norm(V[k].n).indexOf(nq)>-1)r.push({id:k,n:V[k].n,s:'país'})});r=r.slice(0,5);
  Lr.innerHTML=r.map(function(e){var on=L(MM).indexOf(e.id)>-1;return '<button type="button" class="ob-rs" data-id="'+e.id+'" aria-pressed="'+on+'">'+esc(e.n)+(e.s?'<small>'+e.s+'</small>':'')+'</button>'}).join("")||'<p class="ob-none">No lo encontré. Prueba con un estado de México o un país vecino.</p>';
  each(Lr.querySelectorAll("[data-id]"),function(b){b.onclick=function(){var q2=$p("#mxQ");if(q2){q2.value="";q2.blur()}Lr.innerHTML="";var id=b.getAttribute("data-id");if(L(MM).indexOf(id)<0)pickEdo(id);else{TIP=id;refresh()}aim(id)}})}
 /* ---------- v137: el mapa nuevo ----------
    Plano y visto desde arriba (antes era un plano inclinado en 3D: el dedo no coincidía con lo que se movía y se sentía
    chicloso). Al entrar se ve México completo entre las pestañas y el buscador. El dedo arrastra exactamente lo que toca;
    con dos dedos (o doble toque, o los botones, o la rueda) se acerca; al soltar sigue un poco y frena; en las orillas
    resiste y regresa. Se dibuja nítido: mientras te mueves, el navegador solo desliza la imagen (rápido) y al terminar se
    vuelve a dibujar en el nuevo acercamiento (viewBox). Tocar un estado lo marca; si tocas donde hay varios estados chiquitos
    juntos, primero se acerca ahí. Los nombres de los estados aparecen al acercarte. */
 var VW={s:1,tx:0,ty:0,s0:1,tx0:0,ty0:0,fs:1,min:1,max:8,W:0,H:0,M:0,vp:null,raf:0,moved:false};
 function cl(v,a,b){return Math.max(a,Math.min(b,v))}
 function mxBox(){var G=geo();return bbox(Object.keys(G.e))}
 /* la parte de #pvMap que de verdad se ve: entre las pestañas (arriba) y el buscador (abajo) */
 function vpRect(){var w=$p("#pvMap"),R=w.getBoundingClientRect(),tb=$p("#obSums"),dk=$p(".lw-dock .ob-find");
  var t=tb?tb.getBoundingClientRect().bottom-R.top+10:R.height*.28,b=dk?dk.getBoundingClientRect().top-R.top-12:R.height-150;
  return {l:10,t:t,r:R.width-10,b:Math.max(t+140,b)}}
 function mpt(x,y){return [WIN[0]+(x-VW.tx)/VW.s,WIN[1]+(y-VW.ty)/VW.s]}
 /* límites: México nunca se va de la vista (puede llegar hasta las orillas con 40 px de holgura) */
 function lim(s){var b=mxBox(),vp=VW.vp,m=40,L0=(b[0]-WIN[0])*s,R0=(b[2]-WIN[0])*s,T0=(b[1]-WIN[1])*s,B0=(b[3]-WIN[1])*s;
  var x1=vp.l-L0,x2=vp.r-R0,y1=vp.t-T0,y2=vp.b-B0;return {xl:Math.min(x1,x2)-m,xh:Math.max(x1,x2)+m,yl:Math.min(y1,y2)-m,yh:Math.max(y1,y2)+m}}
 function rub(v,a,b){return v<a?a-(a-v)*.3:v>b?b+(v-b)*.3:v}
 /* dibuja: el svg es un poco más grande que la vista (M de sobra en cada lado) y muestra la ventana del último «asentado»;
    mientras te mueves solo cambia la transformación */
 function draw(){var sv=$p("#pvSvg");if(!sv)return;var k=VW.s/VW.s0,dx=VW.tx-k*VW.tx0,dy=VW.ty-k*VW.ty0;
  sv.style.transform="translate("+dx.toFixed(2)+"px,"+dy.toFixed(2)+"px) scale("+k.toFixed(4)+")";
  if(Math.abs(dx)>VW.M*.7||Math.abs(dy)>VW.M*.7||k<.62||k>1.6)settle()}
 function settle(){var sv=$p("#pvSvg");if(!sv)return;VW.s0=VW.s;VW.tx0=VW.tx;VW.ty0=VW.ty;var M=VW.M;
  sv.setAttribute("viewBox",[WIN[0]+(-M-VW.tx)/VW.s,WIN[1]+(-M-VW.ty)/VW.s,(VW.W+2*M)/VW.s,(VW.H+2*M)/VW.s].map(function(v){return v.toFixed(2)}).join(" "));
  sv.style.transform="none";pinScale();
  var lb=$p("#lwLbs");if(lb){lb.style.fontSize=(12.5/VW.s).toFixed(2)+"px";lb.style.strokeWidth=(3.4/VW.s).toFixed(2)+"px";lb.classList.toggle("on",VW.s>=VW.fs*1.9);each(lb.children,function(t){t.style.display=+t.getAttribute("data-w")*VW.s>=52?"":"none"})}
  var w=$p("#pvMap");if(w&&VW.vp)w.style.setProperty("--vpt",VW.vp.t+"px")}
 /* pines siempre del mismo tamaño en pantalla (≈ 40 px de alto) */
 function pinScale(){var k=(.8/VW.s).toFixed(4);each(document.querySelectorAll("#obPins .lw-pin"),function(g){var c=where(g.getAttribute("data-pin"));if(c)g.setAttribute("transform","translate("+c[0]+" "+c[1]+") scale("+k+")")})}
 function fit(){var w=$p("#pvMap"),sv=$p("#pvSvg");if(!w||!sv)return;var W=w.clientWidth,H=w.clientHeight;if(!W||!H)return;
  VW.W=W;VW.H=H;VW.M=Math.round(Math.max(W,H)*.45);sv.style.left=-VW.M+"px";sv.style.top=-VW.M+"px";sv.style.width=(W+2*VW.M)+"px";sv.style.height=(H+2*VW.M)+"px";sv.style.transformOrigin=VW.M+"px "+VW.M+"px";
  var vp=VW.vp=vpRect(),b=mxBox(),bw=b[2]-b[0],bh=b[3]-b[1];VW.fs=Math.min((vp.r-vp.l)/bw,(vp.b-vp.t)/bh)*.97;VW.min=VW.fs*.9;VW.max=Math.max(VW.fs*9,1.6);
  VW.s=VW.fs;VW.tx=(vp.l+vp.r)/2-((b[0]+b[2])/2-WIN[0])*VW.s;VW.ty=(vp.t+vp.b)/2-((b[1]+b[3])/2-WIN[1])*VW.s;settle();draw();requestAnimationFrame(tip)}
 function stopA(){if(VW.raf){cancelAnimationFrame(VW.raf);VW.raf=0}}
 /* animación de cámara hacia (s, tx, ty) */
 function camTo(s,tx,ty,ms,cb){stopA();var L=lim(s);tx=cl(tx,L.xl+40,L.xh-40);ty=cl(ty,L.yl+40,L.yh-40);
  if(rm()||!ms){VW.s=s;VW.tx=tx;VW.ty=ty;settle();tip();if(cb)cb();return}
  var a={s:VW.s,tx:VW.tx,ty:VW.ty},t0=performance.now(),tp=$p("#lwTip");if(tp)tp.hidden=true;
  (function f(now){var u=Math.min(1,(now-t0)/ms),e=1-Math.pow(1-u,3),ls=Math.log(a.s)+(Math.log(s)-Math.log(a.s))*e,ss=Math.exp(ls),q=(ss-a.s)/((s-a.s)||1);
   if(Math.abs(s-a.s)<1e-6)q=e;VW.s=ss;VW.tx=a.tx+(tx-a.tx)*q;VW.ty=a.ty+(ty-a.ty)*q;draw();
   if(u<1)VW.raf=requestAnimationFrame(f);else{VW.raf=0;settle();tip();if(cb)cb()}})(t0)}
 /* acercar dejando quieto el punto (x, y) de la pantalla */
 function zoomAt(x,y,s,ms){s=cl(s,VW.fs,VW.max);var p=mpt(x,y);camTo(s,x-(p[0]-WIN[0])*s,y-(p[1]-WIN[1])*s,ms==null?320:ms)}
 function ctr(){var vp=VW.vp;return [(vp.l+vp.r)/2,(vp.t+vp.b)/2]}
 function aim(id,now){var c=where(id);if(!c||!VW.vp)return;var e=geo().e[id],vp=VW.vp,s=VW.s;
  if(e){var q=e.b,need=Math.min((vp.r-vp.l)*.42/Math.max(8,q[2]-q[0]),(vp.b-vp.t)*.42/Math.max(8,q[3]-q[1]));s=cl(Math.max(VW.s,Math.min(need,VW.fs*5)),VW.fs,VW.max)}
  var C=ctr();camTo(s,C[0]-(c[0]-WIN[0])*s,C[1]-(c[1]-WIN[1])*s,now?0:520)}
 /* tocar: el estado o país bajo el dedo; si ahí hay varios estados chiquitos (menos de 20 px), primero se acerca */
 function tapAt(x,y,cx,cy){var el=document.elementFromPoint(cx,cy),id=el&&el.getAttribute&&el.getAttribute("data-id"),G=geo();
  var p=mpt(x,y),near=Object.keys(G.e).filter(function(k){var q=G.e[k].b,w=Math.max(q[2]-q[0],q[3]-q[1])*VW.s;if(w>=20)return false;var c=G.e[k].c;return Math.hypot((c[0]-p[0])*VW.s,(c[1]-p[1])*VW.s)<26});
  if(near.length>1||(near.length===1&&!id)){if(VW.s<VW.max*.98){zoomAt(x,y,Math.max(VW.s*2.6,VW.fs*4),420);return}id=id||near[0]}
  if(id&&okId(id))pickEdo(id)}
 function bindPan(){var w=$p("#pvMap");if(!w)return;var P={},st=null,vx=0,vy=0,lt=0,lastTap=null,R=null,hintOff=false;
  var rel=function(e){return [e.clientX-R.left,e.clientY-R.top]};
  var skip=function(e){return e.target.closest&&(e.target.closest(".lw-ctl")||e.target.closest(".lw-tabs")||e.target.closest(".lw-dock"))};
  var hideHint=function(){if(hintOff)return;hintOff=true;var h=$p("#lwHint");if(h)h.classList.add("off")};
  var begin=function(){var ks=Object.keys(P);R=w.getBoundingClientRect();
   if(ks.length===1){var a=P[ks[0]];st={n:1,x:a.x,y:a.y,tx:VW.tx,ty:VW.ty,s:VW.s,t:performance.now()}}
   else{var A=P[ks[0]],B=P[ks[1]];st={n:2,d:Math.hypot(A.x-B.x,A.y-B.y)||1,m:[(A.x+B.x)/2,(A.y+B.y)/2],tx:VW.tx,ty:VW.ty,s:VW.s};VW.moved=true}};
  w.addEventListener("pointerdown",function(e){if(skip(e))return;stopA();P[e.pointerId]={x:e.clientX,y:e.clientY};if(Object.keys(P).length===1)VW.moved=false;vx=vy=0;lt=performance.now();begin()});
  w.addEventListener("pointermove",function(e){var a=P[e.pointerId];if(!a||!st)return;var px=a.x,py=a.y;a.x=e.clientX;a.y=e.clientY;
   if(st.n===1){var dx=a.x-st.x,dy=a.y-st.y;if(!VW.moved&&Math.hypot(dx,dy)<8)return;
    if(!VW.moved){VW.moved=true;try{w.setPointerCapture(e.pointerId)}catch(x){}var t=$p("#lwTip");if(t)t.hidden=true;hideHint()}
    var now=performance.now(),dt=Math.max(8,now-lt);lt=now;vx=vx*.5+(a.x-px)/dt*.5;vy=vy*.5+(a.y-py)/dt*.5;
    var L=lim(VW.s);VW.tx=rub(st.tx+dx,L.xl,L.xh);VW.ty=rub(st.ty+dy,L.yl,L.yh)}
   else{var ks=Object.keys(P),A=P[ks[0]],B=P[ks[1]];if(!A||!B)return;try{w.setPointerCapture(e.pointerId)}catch(x){}hideHint();var t2=$p("#lwTip");if(t2)t2.hidden=true;
    var d=Math.hypot(A.x-B.x,A.y-B.y)||1,m=[(A.x+B.x)/2,(A.y+B.y)/2],s=st.s*d/st.d;s=s<VW.min?VW.min-(VW.min-s)*.3:s>VW.max?VW.max+(s-VW.max)*.3:s;
    var mx=st.m[0]-R.left,my=st.m[1]-R.top,p0=[WIN[0]+(mx-st.tx)/st.s,WIN[1]+(my-st.ty)/st.s];
    VW.s=s;VW.tx=(m[0]-R.left)-(p0[0]-WIN[0])*s;VW.ty=(m[1]-R.top)-(p0[1]-WIN[1])*s;vx=vy=0}
   draw()});
  function up(e){if(!P[e.pointerId])return;var a=P[e.pointerId];delete P[e.pointerId];var left=Object.keys(P).length;
   if(left>0){begin();return}
   if(!VW.moved){/* toque: doble toque acerca; uno solo marca */var q=rel(e),now=performance.now();
    if(lastTap&&now-lastTap.t<300&&Math.hypot(q[0]-lastTap.x,q[1]-lastTap.y)<30){lastTap=null;clearTimeout(VW.tapT);zoomAt(q[0],q[1],VW.s>=VW.max*.9?VW.fs:VW.s*2.2,380);return}
    lastTap={t:now,x:q[0],y:q[1]};var cx=e.clientX,cy=e.clientY;clearTimeout(VW.tapT);VW.tapT=setTimeout(function(){tapAt(q[0],q[1],cx,cy)},VW.s>VW.fs*1.05?0:0);return}
   st=null;var s=VW.s;
   if(s<VW.fs||s>VW.max){var C=ctr();zoomAt(C[0],C[1],cl(s,VW.fs,VW.max),260);setTimeout(function(){VW.moved=false},300);return}
   var L=lim(s),inb=VW.tx>=L.xl&&VW.tx<=L.xh&&VW.ty>=L.yl&&VW.ty<=L.yh,fast=Math.hypot(vx,vy)>.08&&performance.now()-lt<80;
   if(rm()||!fast){camTo(s,VW.tx,VW.ty,inb?0:300);setTimeout(function(){VW.moved=false},60);return}
   /* inercia: sigue con la velocidad del dedo y frena; si llega a la orilla, frena más y regresa */
   var last=performance.now();(function fl(now){var dt=Math.min(32,now-last);last=now;VW.tx+=vx*dt;VW.ty+=vy*dt;var fr=Math.pow(.9945,dt);vx*=fr;vy*=fr;
    var L2=lim(VW.s);if(VW.tx<L2.xl||VW.tx>L2.xh)vx*=Math.pow(.8,dt/16);if(VW.ty<L2.yl||VW.ty>L2.yh)vy*=Math.pow(.8,dt/16);draw();
    if(Math.hypot(vx,vy)>.03)VW.raf=requestAnimationFrame(fl);else{VW.raf=0;camTo(VW.s,VW.tx,VW.ty,260);setTimeout(function(){VW.moved=false},60)}})(last)}
  w.addEventListener("pointerup",up);w.addEventListener("pointercancel",function(e){delete P[e.pointerId];if(!Object.keys(P).length){st=null;camTo(VW.s,VW.tx,VW.ty,200);VW.moved=false}});
  /* computadora: rueda o pellizco del trackpad acercan donde está el cursor; dos dedos en el trackpad mueven */
  w.addEventListener("wheel",function(e){if(skip(e))return;e.preventDefault();stopA();R=w.getBoundingClientRect();hideHint();var t=$p("#lwTip");if(t)t.hidden=true;
   var x=e.clientX-R.left,y=e.clientY-R.top,mouse=!e.ctrlKey&&e.deltaX===0&&Math.abs(e.deltaY)>=40&&e.deltaMode===0&&Math.abs(e.deltaY)%1===0||e.deltaMode===1;
   if(e.ctrlKey||mouse){var s=cl(VW.s*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0018)),VW.fs,VW.max),p=mpt(x,y);VW.s=s;VW.tx=x-(p[0]-WIN[0])*s;VW.ty=y-(p[1]-WIN[1])*s}
   else{VW.tx-=e.deltaX;VW.ty-=e.deltaY}
   var L=lim(VW.s);VW.tx=cl(VW.tx,L.xl,L.xh);VW.ty=cl(VW.ty,L.yl,L.yh);draw();clearTimeout(VW.wt);VW.wt=setTimeout(function(){settle();tip()},140)},{passive:false});
  each(w.querySelectorAll(".lw-zb"),function(b){b.onclick=function(){var z=b.getAttribute("data-z"),C=ctr();hideHint();if(z==="all"){var s0=VW.s;fit();return}zoomAt(C[0],C[1],z==="in"?VW.s*1.8:VW.s/1.8,320)}})}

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
  return pad("P<VOC"+cl(nk())+"<<")+"\n"+pad(passNo()+"<"+(typeof S.edad==="number"?S.edad:"")+"<"+(S.edo===EDO_NONE?"EXT":S.edo||"")+"<"+(S.edoGo||[]).join("<")+"<"+(S.edoJob||[]).join("<")+"<<")}
 function rankLine(){if(typeof PF_RANKS==="undefined"||typeof pfLessons!=="function")return "";var n=pfLessons(),r=pfRank(n);
  return '<div class="ob-rank"><b>Rango: '+r.n+'</b><small>'+(r.next?'Sube con cada lección. Te '+(r.left===1?'falta 1':'faltan '+r.left)+' para '+r.next+'.':'Llegaste al rango más alto.')+'</small><i class="ob-rk-bar" role="progressbar" aria-label="Avance a '+(r.next||r.n)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(r.p*100)+'"><i style="width:'+Math.round(r.p*100)+'%"></i></i></div>'}
 function field(i,lab,val){return '<button type="button" class="ob-f" data-i="'+i+'"><span>'+lab+'</span><b'+(val?'':' class="is-empty"')+'>'+esc(val||"Agregar")+'</b></button>'}
 function pageF(){var r=ready(),ph=typeof RUMBO!=="undefined"&&RUMBO.svg?'<span class="rb ob-phrb" data-mood="joy" data-noexpr="1">'+RUMBO.svg("U",null,null,S.skin||null)+'</span>':'';
  return head(r?"Tu pasaporte está listo":"Te falta poquito",r?"Toca cualquier dato para cambiarlo.":"Falta "+(!done(0)?"tu nombre":"tu grado")+".")+
   '<div class="ob-pass" id="pvData"><div class="ob-pass-h">'+vlogo("ob-pv",1)+'<b>Pasaporte de explorador</b>'+(passNo()?'<span title="Tu número de alumno">Alumno No. '+passNo()+'</span>':'<span class="ob-nonum">Sin número de alumno</span>')+'</div>'+
   '<div class="ob-pass-b"><button type="button" class="ob-ph" data-i="0" aria-label="Cambiar tu nombre">'+ph+'</button>'+
   '<div class="ob-pass-n">'+field(0,"Nombre",nk())+'</div></div>'+
   '<div class="ob-fs">'+field(2,"Grado",gradoTxt())+field(3,"Edad",edadTxt())+field(1,"Estudiar en",goTxt())+field(1,"Trabajar en",goTxt("job"))+'</div>'+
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
  if(i===1)return talk(MM==="job"?"¿Dónde te gustaría trabajar? Toca los estados o países que quieras.":"¿Dónde te gustaría estudiar? Toca los estados o países que quieras.","happy","look");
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
  if(k==="e"){VW.moved=false;bindPan();refresh();fit();setTimeout(fit,rm()?0:420);
   var q=$p("#mxQ");q.addEventListener("input",function(){listFill(q.value)});q.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();var b=$p("#mxL [data-id]");if(b)b.click()}});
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
  /* desde «Mis lugares» en Yo se entra directo al mapa, sin la animación de abrir el pasaporte */
  if(typeof FL!=="undefined"&&FL.pasAt!=null){var at=FL.pasAt;FL.pasAt=null;var it=$p("#pvIntro");if(it)it.remove();go(at);return}
  intro(function(){go(first)})}
 function drop(){poStop();closing=false;busy=false;moving=false}
 var rzT=0;window.addEventListener("resize",function(){clearTimeout(rzT);rzT=setTimeout(function(){if(cur===1&&$p("#pvMap"))fit()},120)});
 return {shell:shell,start:start,drop:drop,hero:hero,wire:wire,show:function(i){go(i)}};
})();
