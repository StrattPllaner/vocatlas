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
 function geo(){return GEO.m}
 /* antes de que llegue el mapa, solo los nombres de los países (para la lista y las fichas) */
 function vec(){return GEO.v?GEO.v.p:(typeof CAT!=="undefined"&&CAT.mxn)||null}
 var ZOOM=["CMX","MOR","MEX","TLA"],MM="go",TIP=null;
 var CAP='<path d="M2 9.5L12 5l10 4.5L12 14Z"/><path d="M6 11.6v4.4c2 2 10 2 12 0v-4.4M21 10v5"/>',
  JOB='<rect x="3" y="7.5" width="18" height="12" rx="2.2"/><path d="M8.5 7.5V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.5M3 13h18"/>';
 function L(k){return (k==="job"?S.edoJob:S.edoGo)||[]}
 function cty(id){var V=vec();return V&&V[id]?V[id]:null}
 function okId(id){return !!(edoById(id)||id!=="ATA"&&cty(id))}
 function bbox(ids){var G=geo(),b=[1e9,1e9,-1e9,-1e9];ids.forEach(function(id){var q=G.e[id].b;b=[Math.min(b[0],q[0]),Math.min(b[1],q[1]),Math.max(b[2],q[2]),Math.max(b[3],q[3])]});return b}
 function zbox(){var Z=bbox(ZOOM),zc=[(Z[0]+Z[2])/2,(Z[1]+Z[3])/2],zw=(Z[2]-Z[0])*1.22,zh=(Z[3]-Z[1])*1.22;return [zc[0]-zw/2,zc[1]-zh/2,zw,zh]}
 function stCls(id,base){var g=L("go").indexOf(id)>-1,j=L("job").indexOf(id)>-1;return base+(g?' go':'')+(j?' job':'')}
 function stP(ids){var G=geo();return ids.map(function(id){return '<path class="'+stCls(id,"ob-st")+'" data-id="'+id+'" d="'+G.e[id].d+'"><title>'+esc(goName(id))+'</title></path>'}).join("")}
 var BB=1;/* v137: el mapa ya es plano (visto desde arriba): nada se estira */
 function where(id){if(!GEO.m)return null;var e=GEO.m.e[id];if(e)return e.c;var c=cty(id);return c&&c.c?c.c:null}
 function lst(k){var g=L(k).filter(okId).map(goName);return g.length>2?g.slice(0,-1).join(", ")+" y "+g[g.length-1]:g.join(" y ")}
 /* v140: todo lo que se toca va en una sola hoja abajo (como en las apps de mapas): las dos pestañas compactas con su
    cuenta, el buscador, tus lugares como fichas (tocar una te lleva; la × la quita) y el botón. Arriba solo la barra de
    avance y Rumbo chiquito; su globo se esconde solo. El mapa queda libre en medio. */
 function tabHTML(){var n=function(k){var c=L(k).filter(okId).length;return c?'<b class="lw-n">'+c+'</b>':''};
  return '<button type="button" role="tab" class="lw-tab is-go" data-m="go" aria-selected="'+(MM==="go")+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+CAP+'</svg><span>Quiero estudiar</span>'+n("go")+'</button>'+
   '<button type="button" role="tab" class="lw-tab is-job" data-m="job" aria-selected="'+(MM==="job")+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+JOB+'</svg><span>Quiero trabajar</span>'+n("job")+'</button>'}
 var XS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
 /* v142: «Quitar todos» (desde 2 lugares) por si marcaste muchos sin querer; no pregunta nada, pero deja «Deshacer» */
 var UNDO=null,TRASH='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 7h15M9.5 7V5.2c0-.7.5-1.2 1.2-1.2h2.6c.7 0 1.2.5 1.2 1.2V7M6.5 7l.8 11.6c.1 1 .9 1.9 2 1.9h5.4c1.1 0 1.9-.9 2-1.9L17.5 7"/></svg>',
  BACK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
 function chipsHTML(){var fr=L(MM).filter(okId);
  if(!fr.length)return (UNDO&&UNDO.k===MM?'<button type="button" class="lw-clr is-undo" data-undo="1">'+BACK+'<span>Deshacer</span></button>':'')+'<p class="lw-empty">'+(MM==="job"?'Toca en el mapa dónde te gustaría trabajar, o búscalo arriba.':'Toca en el mapa dónde te gustaría estudiar, o búscalo arriba.')+'</p>';
  return (fr.length>1?'<button type="button" class="lw-clr" data-clr="1" aria-label="Quitar tus '+fr.length+' lugares">'+TRASH+'<span>Quitar todos</span></button>':'')+fr.slice().reverse().map(function(id){var nm=esc(goName(id));return '<span class="lw-chip'+(id===TIP?' on':'')+'"><button type="button" class="lw-cg" data-fly="'+id+'">'+nm+'</button><button type="button" class="lw-cx" data-x="'+id+'" aria-label="Quitar '+nm+'">'+XS+'</button></span>'}).join("")}
 function pageE(){MM=L("go").length||!L("job").length?"go":"job";var fr=L(MM);TIP=fr.length?fr[fr.length-1]:null;
  var ZB=function(c,l,d){return '<button type="button" class="lw-zb" data-z="'+c+'" aria-label="'+l+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg></button>'};
  return '<h2 class="ob-q pv-focus sr" id="pvQ" tabindex="-1">Tus lugares</h2>'+
   '<div class="lw lw2 lw3 lw4" id="pvMap" data-m="'+MM+'">'+
   '<canvas class="lw-cv" id="pvCv" role="img" aria-label="Mapa de América: toca un estado de México o un país, o búscalo abajo"></canvas><div class="lw-hov" id="lwHov" hidden></div></div>'+
   '<div class="lw-sheet" id="lwSheet">'+
   '<div class="lw-ctl" role="group" aria-label="Acercar o alejar el mapa">'+ZB("in","Acercar","M12 5v14M5 12h14")+ZB("out","Alejar","M5 12h14")+ZB("all","Volver a México","M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4M12 8.2a3.8 3.8 0 1 0 0 7.6a3.8 3.8 0 1 0 0-7.6Z")+'</div>'+
   '<div class="lw-seg" id="obSums" role="tablist" aria-label="Qué marcas en el mapa">'+tabHTML()+'</div>'+
   '<div class="ob-find lw-find"><label class="sr" for="mxQ">Busca un estado o un país</label><svg class="lw-mag" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13ZM15.4 15.4L20 20"/></svg>'+
   '<input id="mxQ" class="ob-field" type="search" placeholder="Busca un estado o un país" autocomplete="off" aria-controls="mxL"><div class="ob-res" id="mxL" role="group" aria-label="Lugares"></div></div>'+
   '<div class="lw-chips" id="lwChips" role="group" aria-label="Tus lugares">'+chipsHTML()+'</div>'+
   act('',goBtn(done(1)?'Continuar':'Saltar'))+'</div>'}
 function setMode(m,say2){MM=m;var w=$p("#pvMap");if(w)w.setAttribute("data-m",m);var fr=L(m);TIP=fr.length?fr[fr.length-1]:null;refresh();
  if(say2)talk(m==="job"?"¿Y dónde te gustaría trabajar? Toca todos los que quieras.":"¿Dónde te gustaría estudiar? Toca todos los que quieras.","happy","look")}
 function showEdo(){refresh()}
 /* tocar un lugar lo pone o lo quita de la pestaña abierta */
 function clearAll(){if(busy)return;var k=MM,g=L(k).slice();if(!g.length)return;UNDO={k:k,g:g};MP.fly=null;MP.drops={};
  if(k==="job")S.edoJob=[];else S.edoGo=[];save();TIP=null;refresh();sf("pop");FX.buzz(8);
  talk("Listo, quité tus "+g.length+" lugares. Si fue sin querer, toca «Deshacer».","happy");var u=$p("#lwChips [data-undo]");if(u)uiFocus(u)}
 function undoAll(){if(busy||!UNDO)return;var u=UNDO;UNDO=null;if(u.k==="job")S.edoJob=u.g.slice();else S.edoGo=u.g.slice();save();
  if(MM!==u.k)setMode(u.k);TIP=u.g[u.g.length-1];refresh();sf("note");talk("Ya regresaron tus "+u.g.length+" lugares.","happy","jump")}
 function pickEdo(id){if(busy||!okId(id))return;UNDO=null;var k=MM,g=L(k).slice(),i=g.indexOf(id),nm=goName(id),prev=i<0&&g.length?g[g.length-1]:null;if(i>-1)g.splice(i,1);else g.push(id);
  MP.fly=prev&&!rm()&&where(prev)&&where(id)?{a:prev,b:id,t:performance.now(),k:k}:null;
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
 /* ---------- v138: el mapa, dibujado en <canvas> ----------
    Antes (v137) era un svg enorme: al moverte lejos o al acercar, el navegador lo volvía a dibujar entero y se trababa;
    además el dibujo se acababa en un rectángulo (las «orillas»). Ahora:
    · se dibuja en un canvas a la resolución de la pantalla en cada cuadro (siempre nítido, sin tirones); cuando la cámara
      está quieta se guarda una foto del mapa y solo se repinta lo que se mueve (nubes, ruta, pines);
    · el mundo es todo el continente americano (y la orilla de Europa y África): vecinos.json, Natural Earth. La cámara
      nunca sale de la parte dibujada, así que no hay orillas; el mar sigue a pantalla completa;
    · el dedo arrastra exactamente lo que toca, con inercia; dos dedos, doble toque, rueda o botones acercan;
    · todo se puede tocar: estados y países (al pasar el mouse se iluminan y dicen su nombre);
    · vida: nubes que flotan arriba del mapa (se mueven un poco más rápido que el suelo: profundidad), la ruta punteada
      que une tus lugares, el estado que «brinca» al marcarlo, el pin que cae y una onda donde tocaste. Con movimiento
      reducido nada de eso se anima. */
 var WIN=[-60,-150,1120,860],REG=[-2700,-3400,6500,9200],RIN=160;
 var VW={s:1,tx:0,ty:0,fs:1,min:.1,max:8,W:0,H:0,vp:null,raf:0,moved:false};
 var MP={cv:null,cx:null,dpr:1,P:null,col:null,cache:null,ck:"",cam:"",loop:0,last:0,hover:null,press:null,pops:{},drops:{},rip:null,t0:0,hov:null};
 function cl(v,a,b){return Math.max(a,Math.min(b,v))}
 function mxBox(){return bbox(Object.keys(geo().e))}
 function mpt(x,y){return [WIN[0]+(x-VW.tx)/VW.s,WIN[1]+(y-VW.ty)/VW.s]}
 function scr(p){return [VW.tx+(p[0]-WIN[0])*VW.s,VW.ty+(p[1]-WIN[1])*VW.s]}
 /* las figuras (Path2D) se arman una sola vez */
 function paths(){if(MP.P)return MP.P;var G=geo(),V=vec()||{},all=new Path2D(),st=[],ct=[];
  Object.keys(V).forEach(function(k){var p=new Path2D(V[k].d);all.addPath(p);var b=V[k].b||[V[k].c[0]-40,V[k].c[1]-40,V[k].c[0]+40,V[k].c[1]+40];ct.push({id:k,p:p,b:b,c:V[k].c,n:V[k].n,a:(b[2]-b[0])*(b[3]-b[1])})});
  Object.keys(G.e).forEach(function(k){var p=new Path2D(G.e[k].d);all.addPath(p);st.push({id:k,p:p,b:G.e[k].b,c:G.e[k].c,n:k==="CMX"?"CDMX":k==="MEX"?"Edomex":goName(k)})});
  ct.sort(function(a,b){return b.a-a.a});
  var hc=document.createElement("canvas");hc.width=hc.height=1;
  return MP.P={all:all,st:st,ct:ct,hx:hc.getContext("2d"),mar:(GEO.v&&GEO.v.mar)||[]}}
 /* colores: salen del CSS (#pvMap), así el modo oscuro los cambia sin tocar el JS */
 function cols(){var w=$p("#pvMap");if(!w)return MP.col;var cs=getComputedStyle(w),g=function(n,d){return (cs.getPropertyValue(n)||"").trim()||d};
  return MP.col={sh:g("--m-shallow","#CBEBF8"),cliff:g("--m-cliff","#B99A6E"),beach:g("--m-beach","#EFE2BC"),cty:g("--m-cty","#D9E6C6"),ctyL:g("--m-cty-l","#AFC497"),
   st:g("--m-st","#A6D189"),stL:g("--m-st-l","#7FAF63"),hov:g("--m-hov","#C4E6A9"),go:g("--m-go","#C8BEF7"),goL:g("--m-go-l","#6E55D6"),job:g("--m-job","#F6C2B6"),jobL:g("--m-job-l","#D9473A"),
   other:g("--m-other","#CFDCB9"),txt:g("--m-txt","#2E4A33"),halo:g("--m-halo","rgba(255,255,255,.85)"),cty_t:g("--m-cty-t","#6F8461"),sea_t:g("--m-sea-t","#2F6E9B"),cloud:g("--m-cloud","#FFFFFF"),wave:g("--m-wave","rgba(255,255,255,.6)")}}
 function selCol(id){var c=MP.col,g=L("go").indexOf(id)>-1,j=L("job").indexOf(id)>-1;
  if(MM==="go"&&g)return [c.go,c.goL];if(MM==="job"&&j)return [c.job,c.jobL];if(g||j)return [c.other,null];return null}
 /* ---- dibujo ---- */
 /* v142: los pines al 70 % (se comían el estado y tapaban a los vecinos) */
 var PS=.7;
 function pinPath(){return MP.pp||(MP.pp=new Path2D("M0 0C-4 -9 -17 -21 -17 -33A17 17 0 1 1 17 -33C17 -21 4 -9 0 0Z"))}
 var ICO={go:["M2 9.5L12 5l10 4.5L12 14Z","M6 11.6v4.4c2 2 10 2 12 0v-4.4M21 10v5"],job:["M5.2 7.5h13.6a2.2 2.2 0 0 1 2.2 2.2v7.6a2.2 2.2 0 0 1-2.2 2.2H5.2A2.2 2.2 0 0 1 3 17.3V9.7a2.2 2.2 0 0 1 2.2-2.2Z","M8.5 7.5V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.5M3 13h18"]};
 function drawPin(x,y,kind,k,a,now){var c=MP.cx,col=MP.col,d=MP.drops[kind+":"+k.id],u=1,dy=0,sq=1;
  if(d!=null&&!rm()){u=cl((now-d)/550,0,1);var e=u<.6?Math.pow(u/.6,2):1-Math.sin((u-.6)/.4*Math.PI)*.12*(1-u);dy=(1-Math.min(1,u/.6))*-90;sq=u>.55&&u<.75?.86:1;if(u>=1)delete MP.drops[kind+":"+k.id]}
  var sc=k.back?.7:1;c.save();c.globalAlpha=a*(k.back?.6:1);c.translate(x,y);c.scale(PS,PS);
  c.fillStyle="rgba(20,50,63,.28)";c.beginPath();c.ellipse(0,0,9*sc*(1.4-u*.4),3.4*sc,0,0,7);c.fill();
  if(!k.back&&u>=1){c.fillStyle="rgba(255,231,163,.45)";c.beginPath();c.ellipse(0,0,26,10,0,0,7);c.fill()}
  c.translate(0,dy);c.scale(sc/sq*.95+.05*sc,sc*sq);
  c.fillStyle=kind==="job"?col.jobL:col.goL;c.strokeStyle=kind==="job"?"#8E2219":"#43309A";c.lineWidth=2.4;c.lineJoin="round";c.fill(pinPath());c.stroke(pinPath());
  c.fillStyle="#fff";c.beginPath();c.arc(0,-33,11,0,7);c.fill();
  c.save();c.translate(-8.5,-41.5);c.scale(17/24,17/24);c.strokeStyle=kind==="job"?"#C23A2A":"#5E43C4";c.lineWidth=2.4*24/17;c.lineCap=c.lineJoin="round";
  ICO[kind].forEach(function(s){c.stroke(MP["ic"+s]||(MP["ic"+s]=new Path2D(s)))});c.restore();
  c.strokeStyle="rgba(255,255,255,.55)";c.lineWidth=3;c.lineCap="round";c.beginPath();c.arc(0,-33,11,Math.PI*1.12,Math.PI*1.42);c.stroke();c.restore()}
 var CLOUDS=[[150,-40,1.1],[760,120,.8],[420,520,1],[980,640,.7],[-120,380,.9],[1300,-80,1],[620,-420,1.2],[1500,980,.9],[160,980,.8]];
 function cloud(c,x,y,r){c.beginPath();c.arc(x,y,r*1.15,0,7);c.arc(x+r*1.2,y+r*.25,r*.95,0,7);c.arc(x-r*1.15,y+r*.3,r*.8,0,7);c.arc(x+r*.25,y-r*.55,r*.85,0,7);c.fill()}
 function staticKey(){return [VW.s.toFixed(5),VW.tx.toFixed(2),VW.ty.toFixed(2),VW.W,VW.H,MM,L("go").join(),L("job").join(),MP.hover,MP.press,MP.dark].join("|")}
 /* el suelo: mar poco profundo, acantilado, playa, países, estados, árboles, nombres */
 function hsh(id){var h=0;for(var i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))>>>0;return h}
 var TONE=["rgba(255,255,255,0)","rgba(255,255,255,.10)","rgba(20,60,20,.06)","rgba(255,255,255,.18)","rgba(20,60,20,.11)"];
 /* el suelo, como un atlas ilustrado: anillos de agua alrededor de la costa, agua poco profunda, orilla de tierra,
    playa, países y estados (cada uno con su tono, para distinguirlos), dibujitos y nombres */
 function ground(c){var P=paths(),col=MP.col,s=VW.s;
  c.setTransform(MP.dpr*s,0,0,MP.dpr*s,MP.dpr*(VW.tx-WIN[0]*s),MP.dpr*(VW.ty-WIN[1]*s));
  c.lineJoin="round";c.lineCap="round";
  /* dos anillos finos de agua siguiendo la costa (se recortan con destination-out) */
  [[58,54,.55],[36,33,.8]].forEach(function(r){c.globalAlpha=r[2];c.strokeStyle=col.sh;c.lineWidth=r[0]/s;c.stroke(P.all);c.globalCompositeOperation="destination-out";c.globalAlpha=1;c.lineWidth=r[1]/s;c.stroke(P.all);c.globalCompositeOperation="source-over"});
  c.globalAlpha=1;c.strokeStyle=col.sh;c.lineWidth=22/s;c.stroke(P.all);c.fillStyle=col.sh;c.fill(P.all);
  c.save();c.translate(0,3.4/s);c.fillStyle=col.cliff;c.fill(P.all);c.strokeStyle=col.cliff;c.lineWidth=2.6/s;c.stroke(P.all);c.restore();
  c.fillStyle=col.beach;c.strokeStyle=col.beach;c.lineWidth=3.4/s;c.fill(P.all);c.stroke(P.all);
  var vx0=WIN[0]-VW.tx/s,vy0=WIN[1]-VW.ty/s,vx1=vx0+VW.W/s,vy1=vy0+VW.H/s,vis=function(b){return b[2]>vx0&&b[0]<vx1&&b[3]>vy0&&b[1]<vy1};
  c.lineWidth=1/s;
  P.ct.forEach(function(k){if(!vis(k.b))return;var sc=selCol(k.id);c.fillStyle=sc?sc[0]:k.id===MP.hover||k.id===MP.press?col.hov:col.cty;c.fill(k.p);
   if(!sc&&k.id!==MP.hover&&k.id!==MP.press){c.fillStyle=TONE[hsh(k.id)%5];c.fill(k.p)}c.strokeStyle=sc&&sc[1]?sc[1]:col.ctyL;c.stroke(k.p)});
  P.st.forEach(function(k){var sc=selCol(k.id);c.fillStyle=sc?sc[0]:k.id===MP.hover||k.id===MP.press?col.hov:col.st;c.fill(k.p);
   if(!sc&&k.id!==MP.hover&&k.id!==MP.press){c.fillStyle=TONE[hsh(k.id)%5];c.fill(k.p)}c.strokeStyle=col.stL;c.stroke(k.p)});
  /* el borde de los marcados, encima (para que no lo tape el vecino) */
  c.lineWidth=2/s;P.st.concat(P.ct).forEach(function(k){var sc=selCol(k.id);if(sc&&sc[1]&&vis(k.b)){c.strokeStyle=sc[1];c.stroke(k.p)}});
  c.setTransform(MP.dpr,0,0,MP.dpr,0,0);var tk=reserve(c),lb=labels(c,tk);deco(c,tk);lb()}
 /* dibujitos (datos/geo/deco.json): montañas, volcanes, cactus, palmeras, pinos, selva, árboles, pirámides y olas.
    Tamaño de pantalla; cada uno aparece cuando hay lugar para él (su «nivel» según el acercamiento) */
 /* v142: antes salían todos los que tocaban por nivel y se encimaban entre sí, con los nombres y con los pines (montañas
    sobre «Nuevo León», un cactus pegado a un pin). Ahora primero se apartan los lugares de los pines, sus fichas, los
    botones de acercar y los nombres; después cada dibujito entra solo si su caja no choca con nada ni con otro dibujito
    (lo más importante primero: pirámides y volcanes, luego montañas). Dentro de un estado que marcaste no va ninguno, para
    que se lea limpio. Y son un poco más chicos al acercarte. */
 var DLV={m:[150,70,34,44],w:[420,230,120,80],d:[300,150,70,52]},DPRI={y:0,v:1,m:2,c:3,p:3,n:4,j:4,t:4,w:5};
 function dpath(k,d){return MP["d"+k]||(MP["d"+k]=new Path2D(d))}
 function hit(r,L){for(var i=0;i<L.length;i++){var t=L[i];if(r[0]<t[2]&&r[2]>t[0]&&r[1]<t[3]&&r[3]>t[1])return true}return false}
 /* lo que nada debe tapar: pines y sus fichas, los botones del mapa y Rumbo */
 function reserve(c){var tk=[],w=$p("#pvMap"),R=w&&w.getBoundingClientRect(),box=function(el,m){if(!el||!R)return;var b=el.getBoundingClientRect();if(!b.width)return;tk.push([b.left-R.left-m,b.top-R.top-m,b.right-R.left+m,b.bottom-R.top+m])};
  box(document.querySelector("#lwSheet .lw-ctl"),6);box(document.querySelector(".pv-rumbo .hb-rb"),4);box($p("#obSteps"),2);
  var ff=getComputedStyle(document.body).fontFamily||"sans-serif",fr=L(MM),o=L(MM==="job"?"go":"job");
  fr.concat(o).forEach(function(id,n){var q=where(id);if(!q)return;var p=scr(q),me=n<fr.length,k=PS*(me?1:.7);tk.push([p[0]-19*k,p[1]-52*k,p[0]+19*k,p[1]+6]);
   if(me){c.font="800 13px "+ff;var tw=c.measureText(goName(id)).width+18,y=p[1]-PS*50-6;tk.push([p[0]-tw/2-2,y-26,p[0]+tw/2+2,y+2])}});
  return tk}
 function deco(c,tk){var D=GEO.d||[],s=VW.s,z=cl(Math.pow(s/VW.fs,.3),.62,1.15),col=MP.col,R=VW.W+30,B=VW.H+30,P=paths(),h=P.hx,mine=[],ok=[],sel=P.st.concat(P.ct).filter(function(k){var q=selCol(k.id);return q&&q[1]});
  for(var i=0;i<D.length;i++){var d=D[i],t=d[0],lv=DLV[t]||DLV.d;if(t!=="v"&&t!=="y"&&lv[d[3]]*s<lv[3])continue;
   var x=VW.tx+(d[1]-WIN[0])*s,y=VW.ty+(d[2]-WIN[1])*s;if(x<-30||x>R||y<-30||y>B)continue;ok.push([DPRI[t]==null?4:DPRI[t],d[3],i,x,y])}
  ok.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]||a[2]-b[2]});
  var put=[];ok.forEach(function(q){var d=D[q[2]],t=d[0],x=q[3],y=q[4],hw=(t==="w"?11:16)*z,ht=(t==="w"?5:t==="v"?30:24)*z,r=[x-hw,y-ht,x+hw,y+4*z];
   if(hit(r,tk))return;var sp=t==="w"?[r[0]-30,r[1]-20,r[2]+30,r[3]+20]:[r[0]-6,r[1]-4,r[2]+6,r[3]+4];if(hit(sp,mine))return;
   for(var j=0;j<sel.length;j++)if(sel[j].b[0]<=d[1]&&sel[j].b[2]>=d[1]&&sel[j].b[1]<=d[2]&&sel[j].b[3]>=d[2]&&h.isPointInPath(sel[j].p,d[1],d[2]))return;
   mine.push(r);put.push(q)});
  put.sort(function(a,b){return a[4]-b[4]});
  put.forEach(function(q){var d=D[q[2]],t=d[0],x=q[3],y=q[4];
   c.save();c.translate(x,y);c.scale(z,z);
   if(t==="w"){c.strokeStyle=col.wave;c.lineWidth=1.6;c.lineCap="round";c.beginPath();c.moveTo(-9,0);c.quadraticCurveTo(-4.5,-4,0,0);c.quadraticCurveTo(4.5,4,9,0);c.stroke();c.restore();return}
   c.fillStyle="rgba(40,60,30,.18)";c.beginPath();c.ellipse(0,1,t==="m"?13:t==="y"?13:8,t==="m"?3.4:2.6,0,0,7);c.fill();
   if(t==="m"){var big=d[3]===0?1.15:1;c.scale(big,big);c.fillStyle="#CDB891";c.fill(dpath("m1","M-14 0L-3 -19L3 -11L6 -14L15 0Z"));c.fillStyle="#AE976E";c.fill(dpath("m2","M-3 -19L1 0L15 0L6 -14L3 -11Z"));
    c.fillStyle="#F7F2E8";c.fill(dpath("m3","M-3 -19L-6.6 -12.8L-3.4 -13.8L-1 -11.6L0.4 -14.2Z"))}
   else if(t==="v"){c.fillStyle="#B9A27C";c.fill(dpath("v1","M-15 0L-4.5 -18H4.5L15 0Z"));c.fillStyle="#9C865F";c.fill(dpath("v2","M1 -18H4.5L15 0H5Z"));c.fillStyle="#F7F2E8";c.fill(dpath("v3","M-4.5 -18H4.5L7 -13.5Q3.5 -11.5 1.5 -13.5Q-1 -11 -3.5 -13Q-5.5 -11.5 -7 -13.5Z"));
    c.fillStyle="rgba(235,235,235,.85)";c.beginPath();c.arc(1,-23,3,0,7);c.arc(4.5,-27,3.6,0,7);c.fill()}
   else if(t==="c"){c.fillStyle="#6BA05A";c.strokeStyle="#4E7F42";c.lineWidth=1;c.lineCap="round";
    [[0,-1,0,-17,3.2],[-6,-6,-6,-12,2.3],[6,-8,6,-14,2.3]].forEach(function(q){c.lineWidth=q[4]*2;c.strokeStyle="#6BA05A";c.beginPath();c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3]);c.stroke()});
    c.lineWidth=4.6;c.beginPath();c.moveTo(-6,-6);c.quadraticCurveTo(-6,-3,-1,-3);c.moveTo(6,-8);c.quadraticCurveTo(6,-5,1,-5);c.stroke()}
   else if(t==="p"){c.strokeStyle="#9A7048";c.lineWidth=2.6;c.lineCap="round";c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-1,-9,3,-17);c.stroke();
    c.fillStyle="#4F9E55";[[-1.2,-8],[-.4,-3.6],[.4,3.6],[1.2,8],[3.14,0]].forEach(function(q){c.save();c.translate(3,-17);c.rotate(q[0]);c.beginPath();c.ellipse(5.5,0,6.5,2.2,.25,0,7);c.fill();c.restore()})}
   else if(t==="n"){c.fillStyle="#7A5434";c.fillRect(-1.2,-4,2.4,4);c.fillStyle="#3F7E52";c.fill(dpath("n1","M0 -20L6.5 -9H3.5L8 -3H-8L-3.5 -9H-6.5Z"));c.fillStyle="#5B9C68";c.fill(dpath("n2","M0 -20L-6.5 -9H-3.5L-8 -3H-2Z"))}
   else if(t==="j"){c.fillStyle="#2F7742";c.beginPath();c.arc(-4,-8,5.4,0,7);c.arc(4,-8.5,5.4,0,7);c.fill();c.fillStyle="#3E8F50";c.beginPath();c.arc(0,-12.5,6,0,7);c.fill();c.fillStyle="#5EAE69";c.beginPath();c.arc(-2,-14.5,2.2,0,7);c.fill()}
   else if(t==="t"){c.fillStyle="#8A6038";c.fillRect(-1.4,-8,2.8,8);c.fillStyle="#5A9F57";c.beginPath();c.arc(0,-13,7,0,7);c.fill();c.fillStyle="#7DBF72";c.beginPath();c.arc(-2.6,-15.5,2.6,0,7);c.fill()}
   else if(t==="y"){c.fillStyle="#D8C397";c.fill(dpath("y1","M-14 0L-10.5 -4H10.5L14 0ZM-10.5 -4L-7.5 -8H7.5L10.5 -4ZM-7.5 -8L-4.8 -12H4.8L7.5 -8ZM-4.8 -12L-3 -15.5H3L4.8 -12Z"));
    c.fillStyle="#B9A273";c.fill(dpath("y2","M-1.8 0V-15.5H1.8V0Z"));c.fillStyle="rgba(120,95,55,.35)";c.fill(dpath("y3","M10.5 -4L14 0H6ZM7.5 -8L10.5 -4H4.4ZM4.8 -12L7.5 -8H3ZM3 -15.5L4.8 -12H1.8Z"))}
   c.restore()})}
 /* nombres: mares, países y estados, del más grande al más chico, sin encimarse ni salirse de la pantalla; se colocan
    primero (para que los dibujitos les dejen lugar) y se pintan al final, encima de todo el suelo */
 function labels(c,taken){var P=paths(),col=MP.col,s=VW.s,todo=[],room=function(x,y,w,h){var r=[x-w/2-3,y-h/2-2,x+w/2+3,y+h/2+2];if(r[0]<4||r[2]>VW.W-4||r[1]<4||r[3]>VW.H-4)return false;
   if(hit(r,taken))return false;taken.push(r);return true};
  var ff=getComputedStyle(document.body).fontFamily||"sans-serif";
  /* los estados marcados con pin no llevan nombre (lo lleva la ficha) */
  P.st.forEach(function(k){var w=Math.min(k.b[2]-k.b[0],(k.b[3]-k.b[1])*1.6)*s;if(w<52)return;var sc0=selCol(k.id);if(sc0&&sc0[1])return;var q=scr(k.c),f=cl(w/9,10.5,15),fo="800 "+f+"px "+ff;c.font=fo;var tw=c.measureText(k.n).width;
   if(room(q[0],q[1],tw,f))todo.push(function(){c.font=fo;c.lineWidth=3.4;c.strokeStyle=col.halo;c.strokeText(k.n,q[0],q[1]);c.fillStyle=col.txt;c.fillText(k.n,q[0],q[1])})});
  P.ct.forEach(function(k){var w=(k.b[2]-k.b[0])*s,h=(k.b[3]-k.b[1])*s;if(Math.min(w,h*1.5)<46)return;var q=scr(k.c),f=cl(Math.min(w,h*1.4)/9,10,24),t=k.n.toUpperCase(),ls="letterSpacing" in c;
   c.font="800 "+f+"px "+ff;if(ls)c.letterSpacing=(f*.14).toFixed(1)+"px";var tw=c.measureText(t).width;if(tw>w*1.05&&f>10){f=Math.max(10,f*w/tw);c.font="800 "+f+"px "+ff;tw=c.measureText(t).width}if(ls)c.letterSpacing="0px";
   var fo="800 "+f+"px "+ff,lsp=(f*.14).toFixed(1)+"px";if(room(q[0],q[1],tw,f))todo.push(function(){c.font=fo;if(ls)c.letterSpacing=lsp;c.fillStyle=col.cty_t;c.globalAlpha=.8;c.fillText(t,q[0],q[1]);c.globalAlpha=1;if(ls)c.letterSpacing="0px"})});
  P.mar.forEach(function(m){var q=scr([m[1],m[2]]),f=cl(15*Math.sqrt(s/VW.fs),12,22),fo="italic 700 "+f+"px "+ff;c.font=fo;var tw=c.measureText(m[0]).width;if(room(q[0],q[1],tw,f))todo.push(function(){c.font=fo;c.globalAlpha=.6;c.fillStyle=col.sea_t;c.fillText(m[0],q[0],q[1]);c.globalAlpha=1})});
  return function(){c.textAlign="center";c.textBaseline="middle";c.lineJoin="round";todo.forEach(function(f){f()})}}
 /* lo que se mueve encima: ruta punteada, pines, onda del toque, nubes */
 function overlay(c,now){var col=MP.col,R=rm(),fr=L(MM),o=MM==="job"?"go":"job",live=false;c.setTransform(MP.dpr,0,0,MP.dpr,0,0);
  /* el estado recién marcado brinca */
  Object.keys(MP.pops).forEach(function(id){var u=(now-MP.pops[id])/480;if(u>=1||R){delete MP.pops[id];return}live=true;var P=paths(),k=null;P.st.concat(P.ct).forEach(function(q){if(q.id===id)k=q});if(!k)return;
   var sc=selCol(id)||[col.hov,col.stL],z=1+Math.sin(u*Math.PI)*.09*(1-u*.4),cx=k.c[0],cy=k.c[1],s=VW.s;
   c.save();c.setTransform(MP.dpr*s*z,0,0,MP.dpr*s*z,MP.dpr*(VW.tx+(cx-WIN[0])*s-cx*s*z),MP.dpr*(VW.ty+(cy-WIN[1])*s-cy*s*z-6*Math.sin(u*Math.PI)));
   c.shadowColor="rgba(20,50,63,.35)";c.shadowBlur=14*Math.sin(u*Math.PI);c.shadowOffsetY=6*MP.dpr*Math.sin(u*Math.PI);c.fillStyle=sc[0];c.fill(k.p);c.shadowColor="transparent";c.lineWidth=1.8/(s*z);c.strokeStyle=sc[1]||col.stL;c.stroke(k.p);c.restore()});
  /* la ruta: une tus lugares en el orden en que los marcaste */
  if(fr.length>1){c.save();c.lineWidth=2.6;c.lineCap="round";c.setLineDash([1,8]);c.lineDashOffset=R?0:-(now/45)%9;c.strokeStyle=MM==="job"?col.jobL:col.goL;c.globalAlpha=.85;
   for(var i=1;i<fr.length;i++){if(MP.fly&&fr[i]===MP.fly.b)continue;var a=where(fr[i-1]),b=where(fr[i]);if(!a||!b)continue;var A=scr(a),B=scr(b),mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,dx=B[0]-A[0],dy=B[1]-A[1],dl=Math.hypot(dx,dy);if(dl<4)continue;
    var hx=mx-dy*.22,hy=my+dx*.22;if(hy>my)hx=mx+dy*.22,hy=my-dx*.22;c.beginPath();c.moveTo(A[0],A[1]-14);c.quadraticCurveTo(hx,hy-14,B[0],B[1]-14);c.stroke()}
   c.restore();if(!R)live=true}
  /* el avión: vuela del lugar anterior al nuevo dejando su estela; al llegar cae el pin */
  var F=MP.fly;if(F){var u=(now-F.t)/1000;if(u>=1||R||F.k!==MM){MP.fly=null}else{live=true;var A=scr(where(F.a)),B=scr(where(F.b)),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,
    mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,dx=B[0]-A[0],dy=B[1]-A[1],hx=mx-dy*.22,hy=my+dx*.22;if(hy>my){hx=mx+dy*.22;hy=my-dx*.22}
    var bz=function(q){var a=1-q;return [a*a*A[0]+2*a*q*hx+q*q*B[0],a*a*(A[1]-14)+2*a*q*(hy-14)+q*q*(B[1]-14)]};
    c.save();c.strokeStyle=MM==="job"?col.jobL:col.goL;c.lineWidth=2.6;c.lineCap="round";c.setLineDash([1,8]);c.beginPath();for(var q=0;q<=e;q+=.02){var pt=bz(q);if(q===0)c.moveTo(pt[0],pt[1]);else c.lineTo(pt[0],pt[1])}c.stroke();c.restore();
    var p1=bz(e),p2=bz(Math.min(1,e+.01)),ang=Math.atan2(p2[1]-p1[1],p2[0]-p1[0]),lift=Math.sin(u*Math.PI)*14;
    c.save();c.translate(p1[0],p1[1]-lift);c.fillStyle="rgba(20,50,63,.18)";c.beginPath();c.ellipse(0,lift+16,8,3,0,0,7);c.fill();c.rotate(ang);c.scale(1+lift/60,1+lift/60);
    c.fillStyle="#FFFFFF";c.strokeStyle="#1F3D4A";c.lineWidth=1.6;c.lineJoin="round";c.beginPath();c.moveTo(11,0);c.lineTo(-9,-8.5);c.lineTo(-5,0);c.lineTo(-9,8.5);c.closePath();c.fill();c.stroke();
    c.fillStyle=MM==="job"?col.jobL:col.goL;c.beginPath();c.moveTo(11,0);c.lineTo(-5,0);c.lineTo(-9,8.5);c.closePath();c.fill();c.stroke();c.restore()}}
  /* pines: los de la otra pestaña atrás y chiquitos; los de esta al frente */
  var pinsAt=[];L(o).forEach(function(id){if(fr.indexOf(id)<0)pinsAt.push([id,o,true])});fr.forEach(function(id){pinsAt.push([id,MM,false])});
  var tags=[];pinsAt.forEach(function(q){var w=where(q[0]);if(!w)return;var p=scr(w);if(p[0]<-40||p[0]>VW.W+40||p[1]<-10||p[1]>VW.H+60)return;var dk=MP.drops[q[1]+":"+q[0]];
   if(dk!=null){live=true;if(now<dk)return}drawPin(p[0],p[1],q[1],{id:q[0],back:q[2]},1,now);if(!q[2]&&(dk==null||now-dk>420))tags.push([q[0],p])});
  /* la ficha con el nombre arriba de cada pin de esta pestaña (el último marcado primero; si no caben, se omiten) */
  if(tags.length){var ff=getComputedStyle(document.body).fontFamily||"sans-serif",tk=[];c.textAlign="center";c.textBaseline="middle";
   tags.reverse().forEach(function(g){var on=g[0]===TIP,f=on?13:11.5;c.font="800 "+f+"px "+ff;var tx=goName(g[0]),w=c.measureText(tx).width+18,h=f+11,x=g[1][0],y=g[1][1]-PS*50-6-h/2;
    var r=[x-w/2,y-h/2,x+w/2,y+h/2];for(var i=0;i<tk.length;i++){var o2=tk[i];if(r[0]<o2[2]&&r[2]>o2[0]&&r[1]<o2[3]&&r[3]>o2[1])return}tk.push(r);
    c.fillStyle="rgba(20,50,63,.16)";rr(c,r[0],r[1]+2,w,h,h/2);c.fill();c.fillStyle=on?(MM==="job"?col.jobL:col.goL):"rgba(255,255,255,.96)";rr(c,r[0],r[1],w,h,h/2);c.fill();
    c.fillStyle=on?"#FFFFFF":"#14323F";c.fillText(tx,x,y+.5)})}
  /* onda donde tocaste */
  if(MP.rip&&!R){var u=(now-MP.rip.t)/520;if(u<1){live=true;c.strokeStyle=MM==="job"?col.jobL:col.goL;c.globalAlpha=(1-u)*.7;c.lineWidth=3*(1-u)+1;c.beginPath();c.arc(MP.rip.x,MP.rip.y,8+u*34,0,7);c.stroke();c.globalAlpha=1}else MP.rip=null}
  /* nubes: altas, con su sombra en el suelo; se ven de lejos y se apartan al acercarte */
  var ca=cl(1.25-VW.s/VW.fs*.5,0,.75);if(ca>.02){var t=R?0:now/1000;c.fillStyle=col.cloud;
   CLOUDS.forEach(function(q,i){var x=VW.tx*1.18+(q[0]-WIN[0])*VW.s+((t*(6+i%3*2))%2600),y=VW.ty*1.18+(q[1]-WIN[1])*VW.s,r=22*q[2]*cl(Math.sqrt(VW.s/VW.fs),.6,1.4);
    x=((x+300)%(VW.W+600)+(VW.W+600))%(VW.W+600)-300;if(y<-80||y>VW.H+80)return;
    c.globalAlpha=ca*.16;c.fillStyle="#0B2A3A";cloud(c,x-18,y+26,r);c.globalAlpha=ca*.9;c.fillStyle=col.cloud;cloud(c,x,y,r)});c.globalAlpha=1;if(!R)live=true}
  return live}
 function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
 function render(now){var cv=MP.cv;if(!cv||!cv.isConnected){MP.loop=0;return false}var c=MP.cx,cam=staticKey();
  if(!MP.col)cols();
  /* cámara quieta: el suelo sale de la foto guardada */
  if(MP.cache&&MP.ck===cam){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.drawImage(MP.cache,0,0)}
  else{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);ground(c);
   if(MP.still){if(!MP.cache){MP.cache=document.createElement("canvas")}if(MP.cache.width!==cv.width||MP.cache.height!==cv.height){MP.cache.width=cv.width;MP.cache.height=cv.height}
    var k=MP.cache.getContext("2d");k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,cv.width,cv.height);k.drawImage(cv,0,0);MP.ck=cam}else MP.ck=""}
  return overlay(c,now)}
 /* un solo ciclo de cuadros: corre mientras algo se mueve; quieto, se detiene y no gasta batería */
 function req(){MP.dirty=true;if(!MP.loop)MP.loop=requestAnimationFrame(tick)}
 function tick(now){MP.loop=0;if(!MP.cv||!MP.cv.isConnected)return;
  if(MP.dirty||now-MP.last>=32){MP.dirty=false;MP.last=now;MP.still=!VW.raf&&!MP.gest;MP.live=render(now)}
  if((MP.live||MP.dirty)&&!document.hidden)MP.loop=requestAnimationFrame(tick)}
 /* fuera del ciclo (vuelo de cámara, inercia): se dibuja en el mismo cuadro, sin esperar al siguiente */
 function frame(now){MP.dirty=false;MP.last=now;MP.still=false;MP.live=render(now);if(MP.live&&!MP.loop)MP.loop=requestAnimationFrame(tick)}
 document.addEventListener("visibilitychange",function(){if(!document.hidden&&MP.cv&&MP.cv.isConnected)req()});
 /* las fichas de tus lugares (abajo) */
 function tip(){var ch=$p("#lwChips");if(ch)ch.innerHTML=chipsHTML()}
 function refresh(drop){MP.ck="";if(drop)MP.drops[MM+":"+drop]=performance.now()+(MP.fly&&MP.fly.b===drop?900:0);
  var sm=$p("#obSums");if(sm){sm.innerHTML=tabHTML();each(sm.querySelectorAll("[data-m]"),function(b){b.onclick=function(){if(b.getAttribute("data-m")===MM)return;sf("toggle");setMode(b.getAttribute("data-m"),true)}})}
  var g=$p("#pvGo");if(g)g.firstChild.nodeValue=done(1)?"Continuar":"Saltar";prog();req();tip()}
 /* ---- cámara ---- */
 function vpRect(){var w=$p("#pvMap"),R=w.getBoundingClientRect(),rb=document.querySelector(".pv-rumbo .hb-rb"),sh=$p("#lwSheet");
  var t=rb?rb.getBoundingClientRect().bottom-R.top+12:R.height*.2,b=sh?sh.getBoundingClientRect().top-R.top-14:R.height-200,wide=R.width>=900;
  return {l:wide&&sh?sh.getBoundingClientRect().right-R.left+16:10,t:t,r:R.width-64,b:Math.max(t+140,wide?R.height-24:b)}}
 /* la vista nunca sale de la parte dibujada del mundo */
 function lim(s){var a=REG[0]+RIN,b=REG[1]+RIN,c2=REG[0]+REG[2]-RIN,d=REG[1]+REG[3]-RIN;
  var xh=-(a-WIN[0])*s,xl=VW.W-(c2-WIN[0])*s,yh=-(b-WIN[1])*s,yl=VW.H-(d-WIN[1])*s;
  if(xl>xh)xl=xh=(xl+xh)/2;if(yl>yh)yl=yh=(yl+yh)/2;return {xl:xl,xh:xh,yl:yl,yh:yh}}
 function rub(v,a,b){var m=26;return v<a?a-m*Math.tanh((a-v)/(m*2.5)):v>b?b+m*Math.tanh((v-b)/(m*2.5)):v}
 function smin(){return Math.max(VW.W/(REG[2]-2*RIN),VW.H/(REG[3]-2*RIN))*1.001}
 function fitS(){var vp=VW.vp,b=mxBox();return Math.min((vp.r-vp.l)/(b[2]-b[0]),(vp.b-vp.t)/(b[3]-b[1]))*.97}
 function home(s){var vp=VW.vp,b=mxBox();return [(vp.l+vp.r)/2-((b[0]+b[2])/2-WIN[0])*s,(vp.t+vp.b)/2-((b[1]+b[3])/2-WIN[1])*s]}
 function size(){var w=$p("#pvMap"),cv=MP.cv;if(!w||!cv)return false;var W=w.clientWidth,H=w.clientHeight;if(!W||!H)return false;
  MP.dpr=Math.min(2,window.devicePixelRatio||1);VW.W=W;VW.H=H;cv.width=Math.round(W*MP.dpr);cv.height=Math.round(H*MP.dpr);cv.style.width=W+"px";cv.style.height=H+"px";
  VW.vp=vpRect();VW.fs=fitS();VW.min=Math.max(smin(),VW.fs*.08);VW.max=Math.max(VW.fs*10,1.6);MP.ck="";return true}
 function fit(intro){if(!size())return;var s=VW.fs,h=home(s);
  if(intro&&!rm()){var s0=Math.max(VW.min,VW.fs*.38),h0=home(s0);VW.s=s0;VW.tx=h0[0];VW.ty=h0[1]-VW.H*.06;clampNow();req();setTimeout(function(){camTo(s,h[0],h[1],1300)},250);return}
  VW.s=s;VW.tx=h[0];VW.ty=h[1];clampNow();req()}
 function clampNow(){var L0=lim(VW.s);VW.tx=cl(VW.tx,L0.xl,L0.xh);VW.ty=cl(VW.ty,L0.yl,L0.yh)}
 function stopA(){if(VW.raf){cancelAnimationFrame(VW.raf);VW.raf=0}}
 function camTo(s,tx,ty,ms,cb){stopA();s=cl(s,VW.min,VW.max);var L0=lim(s);tx=cl(tx,L0.xl,L0.xh);ty=cl(ty,L0.yl,L0.yh);
  if(rm()||!ms){VW.s=s;VW.tx=tx;VW.ty=ty;req();if(cb)cb();return}
  /* acercar y moverse a la vez, como un vuelo: el punto central viaja en línea recta y el acercamiento es logarítmico */
  var a={s:VW.s,tx:VW.tx,ty:VW.ty},C=[VW.W/2,VW.H/2],p0=[(C[0]-a.tx)/a.s,(C[1]-a.ty)/a.s],p1=[(C[0]-tx)/s,(C[1]-ty)/s],t0=performance.now();
  (function f(now){var u=Math.min(1,(now-t0)/ms),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,ss=Math.exp(Math.log(a.s)+(Math.log(s)-Math.log(a.s))*e);
   VW.s=ss;VW.tx=C[0]-(p0[0]+(p1[0]-p0[0])*e)*ss;VW.ty=C[1]-(p0[1]+(p1[1]-p0[1])*e)*ss;frame(now);
   if(u<1)VW.raf=requestAnimationFrame(f);else{VW.raf=0;VW.s=s;VW.tx=tx;VW.ty=ty;req();if(cb)cb()}})(t0)}
 function zoomAt(x,y,s,ms){s=cl(s,VW.min,VW.max);var p=mpt(x,y);camTo(s,x-(p[0]-WIN[0])*s,y-(p[1]-WIN[1])*s,ms==null?340:ms)}
 function ctr(){var vp=VW.vp;return [(vp.l+vp.r)/2,(vp.t+vp.b)/2]}
 function idBox(id){if(!GEO.m)return null;var e=GEO.m.e[id];if(e)return e.b;var c=cty(id);return c&&c.b?c.b:null}
 function aim(id,now){var c=where(id);if(!c||!VW.vp)return;var q=idBox(id),vp=VW.vp,s=VW.s;
  if(q){var need=Math.min((vp.r-vp.l)*.5/Math.max(8,q[2]-q[0]),(vp.b-vp.t)*.5/Math.max(8,q[3]-q[1]));s=cl(need,VW.min,Math.max(VW.fs*5,VW.min))}
  var C=ctr();camTo(s,C[0]-(c[0]-WIN[0])*s,C[1]-(c[1]-WIN[1])*s,now?0:900)}
 /* ¿qué hay bajo el dedo? primero estados, luego países */
 function hitAt(x,y){var P=paths(),p=mpt(x,y),h=P.hx,i;for(i=0;i<P.st.length;i++)if(h.isPointInPath(P.st[i].p,p[0],p[1]))return P.st[i].id;
  for(i=P.ct.length-1;i>=0;i--){var b=P.ct[i].b;if(p[0]<b[0]||p[0]>b[2]||p[1]<b[1]||p[1]>b[3])continue;if(h.isPointInPath(P.ct[i].p,p[0],p[1]))return P.ct[i].id}return null}
 /* tocar: marca lo que está bajo el dedo; si ahí hay varios estados chiquitos juntos (menos de 20 px), primero acerca */
 function tapAt(x,y){var id=hitAt(x,y),G=geo(),p=mpt(x,y);
  var near=Object.keys(G.e).filter(function(k){var q=G.e[k].b,w=Math.max(q[2]-q[0],q[3]-q[1])*VW.s;if(w>=20)return false;var c=G.e[k].c;return Math.hypot((c[0]-p[0])*VW.s,(c[1]-p[1])*VW.s)<26});
  /* v142: si el dedo cae de lleno en un estado que no es de los chiquitos (Guanajuato junto a Aguascalientes), se marca ese;
     antes acercaba y había que tocar dos veces */
  if(id&&near.indexOf(id)<0&&G.e[id])near=[];
  if(near.length>1||(near.length===1&&!id)){if(VW.s<VW.max*.98){zoomAt(x,y,Math.max(VW.s*2.6,VW.fs*4),520);return}id=id||near[0]}
  if(!id){/* el mar: una onda nada más */MP.rip={x:x,y:y,t:performance.now()};req();return}
  if(!okId(id))return;MP.rip={x:x,y:y,t:performance.now()};var was=L(MM).indexOf(id)>-1;pickEdo(id);if(!was)MP.pops[id]=performance.now();req()}
 function bindPan(){var w=$p("#pvMap");if(!w)return;var P={},st=null,vx=0,vy=0,lt=0,lastTap=null,R=null,hintOff=false,hov=$p("#lwHov");
  MP.cv=$p("#pvCv");MP.cx=MP.cv.getContext("2d");MP.col=null;MP.cache=null;MP.ck="";MP.pops={};MP.drops={};MP.hover=MP.press=null;
  var rel=function(e){return [e.clientX-R.left,e.clientY-R.top]};
  var skip=function(e){return e.target.closest&&(e.target.closest(".lw-sheet")||e.target.closest(".lw-ctl"))};
  var hideHint=function(){if(hintOff)return;hintOff=true;var h=$p("#lwHint");if(h)h.classList.add("off")};
  var hideTip=function(){};
  var begin=function(){var ks=Object.keys(P);R=w.getBoundingClientRect();
   if(ks.length===1){var a=P[ks[0]];st={n:1,x:a.x,y:a.y,tx:VW.tx,ty:VW.ty,s:VW.s}}
   else{var A=P[ks[0]],B=P[ks[1]];st={n:2,d:Math.hypot(A.x-B.x,A.y-B.y)||1,m:[(A.x+B.x)/2,(A.y+B.y)/2],tx:VW.tx,ty:VW.ty,s:VW.s};VW.moved=true;MP.press=null}};
  w.addEventListener("pointerdown",function(e){if(skip(e))return;stopA();P[e.pointerId]={x:e.clientX,y:e.clientY};if(Object.keys(P).length===1){VW.moved=false;R=w.getBoundingClientRect();var q=rel(e);MP.press=hitAt(q[0],q[1]);MP.press=MP.press&&okId(MP.press)?MP.press:null}
   vx=vy=0;lt=performance.now();MP.gest=true;begin();req()});
  w.addEventListener("pointermove",function(e){var a=P[e.pointerId];
   if(!a){/* mouse sin apretar: se ilumina lo que está debajo y dice su nombre */if(e.pointerType==="mouse"&&!skip(e)&&MP.cv){R=w.getBoundingClientRect();var q=rel(e),id=hitAt(q[0],q[1]);id=id&&okId(id)?id:null;
     if(id!==MP.hover){MP.hover=id;w.style.cursor=id?"pointer":"grab";req()}if(hov){if(id){hov.textContent=goName(id);hov.hidden=false;hov.style.left=q[0]+"px";hov.style.top=(q[1]-14)+"px"}else hov.hidden=true}}return}
   if(!st)return;var px=a.x,py=a.y;a.x=e.clientX;a.y=e.clientY;
   if(st.n===1){var dx=a.x-st.x,dy=a.y-st.y;if(!VW.moved&&Math.hypot(dx,dy)<8)return;
    if(!VW.moved){VW.moved=true;MP.press=null;try{w.setPointerCapture(e.pointerId)}catch(x){}hideTip();hideHint();if(hov)hov.hidden=true}
    var now=performance.now(),dt=Math.max(8,now-lt);lt=now;vx=vx*.4+(a.x-px)/dt*.6;vy=vy*.4+(a.y-py)/dt*.6;
    var L0=lim(VW.s);VW.tx=rub(st.tx+dx,L0.xl,L0.xh);VW.ty=rub(st.ty+dy,L0.yl,L0.yh)}
   else{var ks=Object.keys(P),A=P[ks[0]],B=P[ks[1]];if(!A||!B)return;try{w.setPointerCapture(e.pointerId)}catch(x){}hideHint();hideTip();
    var d=Math.hypot(A.x-B.x,A.y-B.y)||1,m=[(A.x+B.x)/2,(A.y+B.y)/2],s=st.s*d/st.d;s=s<VW.min?VW.min*Math.pow(s/VW.min,.3):s>VW.max?VW.max*Math.pow(s/VW.max,.3):s;
    var mx=st.m[0]-R.left,my=st.m[1]-R.top,p0=[(mx-st.tx)/st.s,(my-st.ty)/st.s];
    VW.s=s;VW.tx=(m[0]-R.left)-p0[0]*s;VW.ty=(m[1]-R.top)-p0[1]*s;var L1=lim(s);VW.tx=rub(VW.tx,L1.xl,L1.xh);VW.ty=rub(VW.ty,L1.yl,L1.yh);vx=vy=0}
   req()});
  function up(e){if(!P[e.pointerId])return;delete P[e.pointerId];var left=Object.keys(P).length;
   if(left>0){begin();return}
   MP.gest=false;var pr=MP.press;MP.press=null;
   if(!VW.moved){/* toque: doble toque acerca; uno solo marca */var q=rel(e),now=performance.now();
    if(lastTap&&now-lastTap.t<320&&Math.hypot(q[0]-lastTap.x,q[1]-lastTap.y)<30){lastTap=null;zoomAt(q[0],q[1],VW.s>=VW.max*.9?VW.fs:VW.s*2.2,420);return}
    lastTap={t:now,x:q[0],y:q[1]};tapAt(q[0],q[1]);return}
   st=null;var s=VW.s;
   if(s<VW.min||s>VW.max){var C=ctr();zoomAt(C[0],C[1],cl(s,VW.min,VW.max),300);setTimeout(function(){VW.moved=false},320);return}
   var L0=lim(s),inb=VW.tx>=L0.xl&&VW.tx<=L0.xh&&VW.ty>=L0.yl&&VW.ty<=L0.yh,fast=Math.hypot(vx,vy)>.06&&performance.now()-lt<90;
   if(rm()||!fast){camTo(s,VW.tx,VW.ty,inb?0:320);setTimeout(function(){VW.moved=false},60);req();return}
   /* inercia: sigue con la velocidad del dedo y frena; en la orilla del mundo frena suave y regresa */
   var last=performance.now();(function fl(now){var dt=Math.min(32,now-last);last=now;VW.tx+=vx*dt;VW.ty+=vy*dt;var fr=Math.pow(.9955,dt);vx*=fr;vy*=fr;
    var L2=lim(VW.s);if(VW.tx<L2.xl||VW.tx>L2.xh){vx*=Math.pow(.82,dt/16);VW.tx=rub(VW.tx,L2.xl,L2.xh)}if(VW.ty<L2.yl||VW.ty>L2.yh){vy*=Math.pow(.82,dt/16);VW.ty=rub(VW.ty,L2.yl,L2.yh)}frame(now);
    if(Math.hypot(vx,vy)>.025)VW.raf=requestAnimationFrame(fl);else{VW.raf=0;camTo(VW.s,VW.tx,VW.ty,280);setTimeout(function(){VW.moved=false},60)}})(last)}
  w.addEventListener("pointerup",up);
  w.addEventListener("pointercancel",function(e){delete P[e.pointerId];if(!Object.keys(P).length){st=null;MP.gest=false;MP.press=null;camTo(VW.s,VW.tx,VW.ty,200);VW.moved=false}});
  w.addEventListener("pointerleave",function(e){if(e.pointerType==="mouse"&&MP.hover){MP.hover=null;if(hov)hov.hidden=true;req()}});
  /* computadora: rueda o pellizco del trackpad acercan donde está el cursor; dos dedos en el trackpad mueven */
  w.addEventListener("wheel",function(e){if(skip(e))return;e.preventDefault();stopA();R=w.getBoundingClientRect();hideHint();hideTip();
   var x=e.clientX-R.left,y=e.clientY-R.top,mouse=e.deltaMode===1||!e.ctrlKey&&e.deltaX===0&&Math.abs(e.deltaY)>=40&&Math.abs(e.deltaY)%1===0;
   if(e.ctrlKey||mouse){var s=cl(VW.s*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0018)*(e.deltaMode===1?30:1)),VW.min,VW.max),p=mpt(x,y);VW.s=s;VW.tx=x-(p[0]-WIN[0])*s;VW.ty=y-(p[1]-WIN[1])*s}
   else{VW.tx-=e.deltaX;VW.ty-=e.deltaY}
   clampNow();MP.gest=true;req();clearTimeout(VW.wt);VW.wt=setTimeout(function(){MP.gest=false;req()},140)},{passive:false});
  /* v142: desde v140 los botones viven en la hoja de abajo, fuera de #pvMap: antes se buscaban ahí y no hacían nada */
  each(document.querySelectorAll("#lwSheet .lw-zb"),function(b){b.onclick=function(){var z=b.getAttribute("data-z"),C=ctr();hideHint();
   if(z==="all"){var h=home(VW.fs);camTo(VW.fs,h[0],h[1],800);return}zoomAt(C[0],C[1],z==="in"?VW.s*1.9:VW.s/1.9,360)}});
  /* el modo oscuro cambia los colores del mapa */
  if(!MP.mo){MP.mo=true;var re=function(){MP.col=null;MP.ck="";if(MP.cv&&MP.cv.isConnected){cols();req()}};
   try{matchMedia("(prefers-color-scheme: dark)").addEventListener("change",re)}catch(x){}
   try{new MutationObserver(re).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]})}catch(x){}}
  /* para las pruebas: dónde queda en pantalla un estado o país */
  if(window.__vt){window.__lwHit=function(x,y){var r=w.getBoundingClientRect();return hitAt(x-r.left,y-r.top)};window.__lwVW=function(){return JSON.stringify({s:VW.s,tx:VW.tx,ty:VW.ty,min:VW.min,max:VW.max,fs:VW.fs,raf:VW.raf})}}
  if(window.__vt)window.__lwZ=function(id,f){var c=where(id);if(!c)return;var q=scr(c);zoomAt(q[0],q[1],VW.s*f,0)};
  if(window.__vt)window.__lwXY=function(id){var c=where(id),r=w.getBoundingClientRect();if(!c)return null;var p=scr(c);return [r.left+p[0],r.top+p[1]]}}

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

 /* en el mapa el globo de Rumbo se esconde solo a los 5 s de que terminó de hablar (deja ver el mapa) y vuelve cuando habla */
 function sayAuto(){var pv=$p("#pv"),sy=pv&&pv.querySelector(".pv-say");if(!sy)return;var hide=function(){clearTimeout(sy.__t);pv.classList.remove("say-off");sy.__t=setTimeout(function(){if(pv.getAttribute("data-k")==="e")pv.classList.add("say-off")},5200)};
  if(!sy.__obs){sy.__obs=new MutationObserver(hide);sy.__obs.observe(sy,{childList:true,characterData:true,subtree:true})}hide()}
 /* ---------- enlazar ---------- */
 function bindCover(){busy=false;var inp=$p("#pgNick"),gold=$p("#pvGold"),g=$p("#pvGo");
  inp.addEventListener("input",function(){S.nick=inp.value.replace(/\s+/g," ").trim().slice(0,20);save();gold.textContent=S.nick;if(nickOk(S.nick))$p("#pgErr").textContent=""});
  inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();nameOk()}});g.onclick=nameOk;
  var tb=$p("#pvToBk");if(tb)tb.onclick=function(){if(nk())go(SC.length);else nameOk()};
  if(!nk())setTimeout(function(){try{inp.focus({preventScroll:true})}catch(e){}},rm()?0:500)}
 function bindScene(i){busy=false;GEO.pre();var k=i<SC.length?SC[i].k:"fin",g=$p("#pvGo");
  if(k==="e"){VW.moved=false;var pm=$p("#pvMap");if(pm&&!GEO.m)pm.setAttribute("aria-busy","true");
   GEO.need(function(){var w=$p("#pvMap");if(!w||w!==pm)return;w.removeAttribute("aria-busy");bindPan();refresh();requestAnimationFrame(function(){fit(true)})});
   var chs=$p("#lwChips");if(chs)chs.onclick=function(ev){var x=ev.target.closest("[data-x]"),f=ev.target.closest("[data-fly]");if(ev.target.closest("[data-clr]")){clearAll();return}if(ev.target.closest("[data-undo]")){undoAll();return}if(x){var id=x.getAttribute("data-x");pickEdo(id);return}if(f){var id2=f.getAttribute("data-fly");TIP=id2;tip();req();aim(id2)}};
   sayAuto();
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
 var rzT=0;window.addEventListener("resize",function(){clearTimeout(rzT);rzT=setTimeout(function(){if(cur===1&&$p("#pvMap")&&GEO.m)fit()},120)});
 return {shell:shell,start:start,drop:drop,hero:hero,wire:wire,show:function(i){go(i)}};
})();
