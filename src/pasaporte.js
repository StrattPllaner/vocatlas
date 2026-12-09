/* ================= tus sellos (antes «pasaporte») =================
   Un tablero con cuatro tarjetas: Apodo, Grado, Dónde vives y Edad. Tocar una abre una hoja para contestar;
   al cerrarla cae el sello de esa tarjeta. Con apodo y grado listos cae el sello grande «Listo para zarpar».
   Rumbo va arriba, chico, platicando. Sin escena grande ni forma de pasaporte. Colores del tema. */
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
 function rise(at,t,c){if(rm()||!at)return;var p=at.nodeType?mid(at):at,s=document.createElement("b");s.className="fx-rise";s.textContent=t;s.style.color=c||"#E8603C";s.style.left=p[0]+"px";s.style.top=p[1]+"px";layer().appendChild(s);
  var an=s.animate([{transform:"translate(-50%,-50%) scale(.4)",opacity:0},{transform:"translate(-50%,-110%) scale(1.15)",opacity:1,offset:.3},{transform:"translate(-50%,-260%) scale(1)",opacity:0}],{duration:1100,easing:"cubic-bezier(.2,.8,.3,1)"});an.onfinish=function(){s.remove()}}
 function buzz(p){try{if(!rm()&&navigator.vibrate)navigator.vibrate(p)}catch(e){}}
 function bump(el,cls){if(!el||rm())return;cls=cls||"fx-bump";el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
 var PARTY=["#E8603C","#F6B53D","#2F86C6","#2E9E62","#FFFFFF","#E25C9B"];
 return {burst:burst,rain:rain,rise:rise,buzz:buzz,bump:bump,PARTY:PARTY,mid:mid};
})();

var PAS=(function(){
 var GRID=[["sec3","3.º","de secu"],["p1","1.º","de prepa"],["p2","2.º","de prepa"],["p3","3.º","de prepa"],["fin","Ya","terminé la prepa"],["uni","Ya","estoy en la uni"],["otro","Otro","grado"]];
 var EDADES=[12,13,14,15,16,17,18,19,20,21,22];
 var IC={
  n:'<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
  g:'<path d="M3 9l9-5 9 5-9 5-9-5Z"/><path d="M7 11.2V16c0 1.4 2.2 3 5 3s5-1.6 5-3v-4.8"/><path d="M21 9v5"/>',
  e:'<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.4"/>',
  a:'<rect x="4" y="6" width="16" height="14" rx="3"/><path d="M4 10h16M9 3.5V7M15 3.5V7"/>'
 };
 var T=[
  {k:"n",t:"Apodo",q:"¿Cómo te llamo?",st:["Nombre","registrado"],c:"#E8603C",req:1},
  {k:"g",t:"Grado",q:"¿En qué grado vas?",st:["Grado","verificado"],c:"#2F86C6",req:1},
  {k:"e",t:"Dónde vives",q:"¿Dónde vives?",st:["MX","estado"],c:"#D99A0B",round:1},
  {k:"a",t:"Edad",q:"¿Cuántos años tienes?",st:["Edad","anotada"],c:"#2E9E62"}
 ];
 var ed=false,sheet=null;
 function $p(s){return document.querySelector(s)}
 function rm(){return typeof RM==="function"&&RM()}
 function edoTxt(){return typeof edoName==="function"&&edoName()?edoName():(S.edo===EDO_NONE?"Otro estado":"")}
 function edadTxt(){return typeof S.edad==="number"?S.edad+" años":S.edad==="no"?"Prefiero no decirlo":""}
 function gradoTxt(){return S.grado==="otro"?"Otro":S.grado?gradoName(S.grado):""}
 function val(i){return i===0?(nickOk(S.nick)?S.nick:""):i===1?gradoTxt():i===2?edoTxt():edadTxt()}
 function done(i){return !!val(i)}
 function ready(){return done(0)&&done(1)}
 function count(){var n=0;for(var i=0;i<4;i++)if(done(i))n++;return n}

 /* Rumbo platicando arriba */
 function talk(t,m,a){if(typeof say==="function")try{say(t,m||"happy",a)}catch(e){}}
 /* franja de cielo con Rumbo platicando (pasaporte y meta) */
 function hero(t){return '<div class="hb" aria-live="polite"><i class="hb-cl hb-c1"></i><i class="hb-cl hb-c2"></i><i class="hb-cl hb-c3"></i><i class="hb-sea"></i>'+
  '<span class="hb-rb"><i class="hb-isle"></i>'+(typeof rumboEl==="function"?rumboEl("idle"):'')+'</span><p class="hb-say">'+t+'</p></div>'}
 function wire(){var rb=document.querySelector("#flBody .hb-rb .rb");if(rb&&typeof wireRumbo==="function")try{wireRumbo(rb)}catch(e){}}

 function stampHTML(i){var x=T[i];return '<span class="sb-st'+(x.round?' is-round':'')+'"><b>'+x.st[0]+'</b><small>'+x.st[1]+'</small></span>'}
 function tile(i){var x=T[i],v=val(i);
  return '<button type="button" class="sb-t'+(v?' is-done':'')+'" data-t="'+i+'" style="--tc:'+x.c+';--k:'+i+'" aria-label="'+x.t+': '+(v?esc(v)+'. Toca para cambiar':'sin contestar')+'">'+
   '<span class="sb-ic"><svg viewBox="0 0 24 24" aria-hidden="true">'+IC[x.k]+'</svg></span>'+
   '<span class="sb-tx"><small>'+x.t+(x.req?'':' · opcional')+'</small><b>'+(v?esc(v):'Toca para contestar')+'</b></span>'+
   '<span class="sb-slot" aria-hidden="true">'+stampHTML(i)+'</span></button>'}

 function shell(edit){
  ed=!!edit;
  return '<div class="sb" id="sb">'+
   hero(ed?'Cambia lo que quieras.':nickOk(S.nick)?'¡Hola otra vez, '+esc(S.nick)+'!':'¡Hola! Junta tus sellos y zarpamos.')+
   '<div class="sb-ti" id="sbTi"><h2 class="sb-h fl-focus" tabindex="-1">'+(ed?'Tus sellos':'Antes de zarpar')+'</h2><span class="sb-big'+(ready()?' on still':'')+'" id="sbBig" aria-hidden="true"><b>Listo para</b><b>zarpar</b></span></div>'+
   '<p class="sb-sub">Toca cada tarjeta para ganar su sello. Apodo y grado son necesarios.</p>'+
   '<div class="sb-board" id="sbBoard">'+T.map(function(x,i){return tile(i)}).join("")+'</div>'+
   '<div class="sb-meter"><div class="sb-bar'+(count()===4?' full':'')+'"><i id="sbBar" style="transform:scaleX('+(count()/4)+')"></i></div><span id="sbCnt"><b>'+count()+'</b> de 4 sellos</span></div>'+
   '<p class="privline">'+(typeof LOCK!=="undefined"?LOCK:'')+'<span>Se guarda solo en este dispositivo. Lo puedes cambiar desde Yo.</span></p>'+
  '</div>';
 }

 function refresh(i,wasDone){
  var b=$p('.sb-t[data-t="'+i+'"]');if(!b)return;
  var nb=document.createElement("div");nb.innerHTML=tile(i);nb=nb.firstChild;
  var now=done(i);b.replaceWith(nb);bindTile(nb);
  var fresh=now&&!wasDone;
  if(fresh&&!rm()){nb.classList.add("stamping");
   /* el sello pega a los ~250 ms: ahí salpica la tinta, vibra y sube el +1 */
   setTimeout(function(){if(!nb.isConnected)return;var sl=nb.querySelector(".sb-slot");if(typeof sfx==="function")try{sfx("stamp")}catch(e){}
    FX.burst(sl,[T[i].c,T[i].c,"#FFFFFF",T[i].c+"99"],18,.9);FX.buzz(18);FX.rise(sl,"+1 sello",T[i].c);FX.bump($p("#sbBoard"),"jolt")},240)}
  var n=count(),bar=$p("#sbBar"),cnt=$p("#sbCnt");bar.style.transform="scaleX("+(n/4)+")";
  cnt.innerHTML='<b>'+n+'</b> de 4 sellos';bar.parentNode.classList.toggle("full",n===4);
  if(fresh){setTimeout(function(){FX.bump(cnt.querySelector("b"));FX.bump(bar.parentNode,"glow");
   if(n===4){FX.rain(FX.PARTY,90);FX.buzz([20,50,30,50,40]);if(typeof sfx==="function")try{sfx("win")}catch(e){}talk("¡Los cuatro sellos! Eres de los completitos.","happy","dance")}},420)}
  nextHint();
  var big=$p("#sbBig");
  if(ready()&&!big.classList.contains("on")){setTimeout(function(){if(!big.isConnected)return;big.classList.add("on");var bd=$p("#sbTi");if(bd&&!rm()){bd.classList.remove("thump");void bd.offsetWidth;bd.classList.add("thump")}
   setTimeout(function(){FX.burst(big,["#D8432F","#F6B53D","#FFFFFF","#E8603C"],34,1.4);FX.buzz([25,40,25])},260);
   if(typeof sfx==="function")try{sfx("ok")}catch(e){}talk("¡Listo para zarpar"+(nickOk(S.nick)?", "+S.nick:"")+"!","happy","jump")},now&&!wasDone?560:120)}
  else if(!ready())big.classList.remove("on","still");
  foot();
 }

 /* hoja para contestar */
 function body(i){
  if(i===0)return '<input id="fNick" class="sh-in" type="text" maxlength="20" autocomplete="nickname" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Tu nombre o un apodo" value="'+esc(S.nick||"")+'" aria-label="Tu nombre o apodo"><p class="err" id="eNick" aria-live="polite"></p>';
  if(i===1)return '<div class="sh-grid" role="radiogroup" aria-label="Grado">'+GRID.map(function(g,k){return '<button type="button" role="radio" class="sh-op'+(g[0]==="otro"?' sh-wide':'')+'" data-g="'+g[0]+'" aria-checked="'+(S.grado===g[0])+'" style="--k:'+k+'"><b>'+g[1]+'</b><span>'+g[2]+'</span></button>'}).join("")+'</div>';
  if(i===2)return edoWidget("f","shQ");
  return '<div class="sh-ages" role="radiogroup" aria-label="Edad">'+EDADES.map(function(n,k){return '<button type="button" role="radio" class="sh-age" data-a="'+n+'" aria-checked="'+(S.edad===n)+'" style="--k:'+k+'">'+n+(n===22?'+':'')+'</button>'}).join("")+'</div><button type="button" role="radio" class="sh-no" data-a="no" aria-checked="'+(S.edad==="no")+'">Prefiero no decirlo</button>';
 }
 function open(i){
  if(sheet)close(true);
  var x=T[i],was=done(i);
  var el=document.createElement("div");el.className="sh";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","shQ");el.style.setProperty("--tc",x.c);
  el.innerHTML='<div class="sh-bg" data-x></div><div class="sh-card"><div class="sh-top"><span class="sh-ic"><svg viewBox="0 0 24 24" aria-hidden="true">'+IC[x.k]+'</svg></span><h3 id="shQ">'+x.q+'</h3><button type="button" class="sh-x" data-x aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>'+
   '<div class="sh-body">'+body(i)+'</div><button type="button" class="btn primary wide sh-ok" id="shOk">Listo</button></div>';
  ($p("#flow")||document.body).appendChild(el);sheet={el:el,i:i,was:was};
  void el.offsetWidth;el.classList.add("on");
  each(el.querySelectorAll("[data-x]"),function(b){b.onclick=function(){close()}});
  $p("#shOk").onclick=function(){if(i===0&&!nickOk(S.nick)){$p("#eNick").textContent=(S.nick||"").trim()?"Usa al menos una letra, porfa.":"Escribe cómo quieres que te llame.";$p("#fNick").focus();return}close()};
  if(i===0){var inp=$p("#fNick"),t=0;
   inp.addEventListener("input",function(){S.nick=inp.value.replace(/\s+/g," ").trim().slice(0,20);save();if(nickOk(S.nick))$p("#eNick").textContent="";inp.classList.toggle("ok",nickOk(S.nick));clearTimeout(t);t=setTimeout(function(){if(nickOk(S.nick))talk("¡Mucho gusto, "+S.nick+"!","happy","tilt")},500)});
   inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();$p("#shOk").click()}});
   setTimeout(function(){try{inp.focus()}catch(e){}},rm()?0:260)}
  if(i===1)each(el.querySelectorAll("[data-g]"),function(b){b.onclick=function(){S.grado=b.getAttribute("data-g");save();
   each(el.querySelectorAll("[data-g]"),function(o){o.setAttribute("aria-checked",String(o===b))});if(!rm())restart(b,"pop");FX.burst(b,[x.c,"#FFFFFF","#F6B53D"],12,.7);FX.buzz(10);
   if(typeof GMSG!=="undefined")talk(GMSG[S.grado],"happy","tilt");setTimeout(function(){if(sheet&&sheet.el===el)close()},420)}});
  if(i===2)bindEdo("f",function(id,goSel){if(goSel)return;talk(edoOk(id)?"¡Saludos hasta "+edoById(id).n+"!":"Por ahora tenemos escuelas de Morelos y CDMX.",edoOk(id)?"happy":"idle",edoOk(id)?"tilt":null)});
  if(i===3)each(el.querySelectorAll("[data-a]"),function(b){b.onclick=function(){var v=b.getAttribute("data-a");S.edad=v==="no"?"no":+v;save();
   each(el.querySelectorAll("[data-a]"),function(o){o.setAttribute("aria-checked",String(o===b))});if(!rm())restart(b,"pop");FX.burst(b,[x.c,"#FFFFFF","#F6B53D"],12,.7);FX.buzz(10);setTimeout(function(){if(sheet&&sheet.el===el)close()},420)}});
  if(i!==0)setTimeout(function(){var f=el.querySelector('[aria-checked="true"]')||el.querySelector(".sh-body button");if(f)try{f.focus({preventScroll:true})}catch(e){}},rm()?0:220);
 }
 function close(quiet){
  if(!sheet)return;var s=sheet;sheet=null;
  s.el.classList.remove("on");setTimeout(function(){if(s.el.parentNode)s.el.parentNode.removeChild(s.el)},rm()?0:260);
  refresh(s.i,s.was);
  if(quiet)return;
  var b=$p('.sb-t[data-t="'+s.i+'"]');if(b)try{b.focus({preventScroll:true})}catch(e){}
  if(!ready()&&done(s.i)){for(var k=0;k<2;k++)if(!done(k)){talk(k===0?"Ahora, ¿cómo te llamo?":"Ahora tu grado.","idle");break}}
 }
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&sheet){e.preventDefault();close()}});

 /* la siguiente tarjeta sin sello late para invitar a tocarla */
 function nextHint(){var k=-1;for(var j=0;j<4;j++)if(!done(j)){k=j;break}
  each(document.querySelectorAll(".sb-t"),function(t){t.classList.toggle("is-next",+t.getAttribute("data-t")===k)})}
 function foot(){
  var b=$p("#fGo"),n=$p("#fNeed");if(!b)return;
  var was=b.classList.contains("go-ready");b.classList.toggle("go-ready",ready());if(ready()&&!was)FX.bump(b,"fx-bump");
  b.setAttribute("aria-disabled",ready()?"false":"true");
  if(n)n.textContent=ready()?"":!done(0)&&!done(1)?"Para zarpar faltan tu apodo y tu grado.":!done(0)?"Para zarpar falta tu apodo.":"Para zarpar falta tu grado.";
 }
 function bindTile(b){b.onclick=function(){open(+b.getAttribute("data-t"))}}
 function start(){
  wire();
  each(document.querySelectorAll(".sb-t"),bindTile);nextHint();
  var g=$p("#fGo");if(g)g.onclick=function(){
   if(!ready()){if(!rm())restart(g,"shake");talk("Me falta un sello.","think");open(done(0)?1:0);return}
   if(sheet)close(true);goStep("metas",1)};
  foot();
 }
 /* si se sale del paso con una hoja abierta, se quita */
 function drop(){if(sheet){var s=sheet;sheet=null;if(s.el.parentNode)s.el.parentNode.removeChild(s.el)}}
 return {shell:shell,start:start,open:open,drop:drop,hero:hero,wire:wire};
})();
