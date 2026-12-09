/* ================= tus sellos (antes «pasaporte») =================
   Un tablero con cuatro tarjetas: Apodo, Grado, Dónde vives y Edad. Tocar una abre una hoja para contestar;
   al cerrarla cae el sello de esa tarjeta. Con apodo y grado listos cae el sello grande «Listo para zarpar».
   Rumbo va arriba, chico, platicando. Sin escena grande ni forma de pasaporte. Colores del tema. */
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
   '<div class="sb-meter"><div class="sb-bar"><i id="sbBar" style="transform:scaleX('+(count()/4)+')"></i></div><span id="sbCnt">'+count()+' de 4 sellos</span></div>'+
   '<p class="privline">'+(typeof LOCK!=="undefined"?LOCK:'')+'<span>Se guarda solo en este dispositivo. Lo puedes cambiar desde Yo.</span></p>'+
  '</div>';
 }

 function refresh(i,wasDone){
  var b=$p('.sb-t[data-t="'+i+'"]');if(!b)return;
  var nb=document.createElement("div");nb.innerHTML=tile(i);nb=nb.firstChild;
  var now=done(i);b.replaceWith(nb);bindTile(nb);
  if(now&&!wasDone&&!rm()){nb.classList.add("stamping");if(typeof sfx==="function")try{sfx("pop")}catch(e){}}
  $p("#sbBar").style.transform="scaleX("+(count()/4)+")";$p("#sbCnt").textContent=count()+" de 4 sellos";
  var big=$p("#sbBig");
  if(ready()&&!big.classList.contains("on")){setTimeout(function(){if(!big.isConnected)return;big.classList.add("on");var bd=$p("#sbTi");if(bd&&!rm()){bd.classList.remove("thump");void bd.offsetWidth;bd.classList.add("thump")}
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
   inp.addEventListener("input",function(){S.nick=inp.value.replace(/\s+/g," ").trim().slice(0,20);save();if(nickOk(S.nick))$p("#eNick").textContent="";clearTimeout(t);t=setTimeout(function(){if(nickOk(S.nick))talk("¡Mucho gusto, "+S.nick+"!","happy","tilt")},500)});
   inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();$p("#shOk").click()}});
   setTimeout(function(){try{inp.focus()}catch(e){}},rm()?0:260)}
  if(i===1)each(el.querySelectorAll("[data-g]"),function(b){b.onclick=function(){S.grado=b.getAttribute("data-g");save();
   each(el.querySelectorAll("[data-g]"),function(o){o.setAttribute("aria-checked",String(o===b))});if(!rm())restart(b,"pop");
   if(typeof GMSG!=="undefined")talk(GMSG[S.grado],"happy","tilt");setTimeout(function(){if(sheet&&sheet.el===el)close()},420)}});
  if(i===2)bindEdo("f",function(id,goSel){if(goSel)return;talk(edoOk(id)?"¡Saludos hasta "+edoById(id).n+"!":"Por ahora tenemos escuelas de Morelos y CDMX.",edoOk(id)?"happy":"idle",edoOk(id)?"tilt":null)});
  if(i===3)each(el.querySelectorAll("[data-a]"),function(b){b.onclick=function(){var v=b.getAttribute("data-a");S.edad=v==="no"?"no":+v;save();
   each(el.querySelectorAll("[data-a]"),function(o){o.setAttribute("aria-checked",String(o===b))});if(!rm())restart(b,"pop");setTimeout(function(){if(sheet&&sheet.el===el)close()},420)}});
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

 function foot(){
  var b=$p("#fGo"),n=$p("#fNeed");if(!b)return;
  b.setAttribute("aria-disabled",ready()?"false":"true");
  if(n)n.textContent=ready()?"":!done(0)&&!done(1)?"Para zarpar faltan tu apodo y tu grado.":!done(0)?"Para zarpar falta tu apodo.":"Para zarpar falta tu grado.";
 }
 function bindTile(b){b.onclick=function(){open(+b.getAttribute("data-t"))}}
 function start(){
  wire();
  each(document.querySelectorAll(".sb-t"),bindTile);
  var g=$p("#fGo");if(g)g.onclick=function(){
   if(!ready()){if(!rm())restart(g,"shake");talk("Me falta un sello.","think");open(done(0)?1:0);return}
   if(sheet)close(true);goStep("metas",1)};
  foot();
 }
 /* si se sale del paso con una hoja abierta, se quita */
 function drop(){if(sheet){var s=sheet;sheet=null;if(s.el.parentNode)s.el.parentNode.removeChild(s.el)}}
 return {shell:shell,start:start,open:open,drop:drop,hero:hero,wire:wire};
})();
