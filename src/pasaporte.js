/* ================= pasaporte =================
   Una pregunta a la vez, como plática con Rumbo: apodo → grado → dónde vives → edad → tu pasaporte.
   Grado y edad avanzan solos al tocarlos. Al final aparece el pasaporte limpio, con un solo sello;
   cada dato se toca para cambiarlo. Todo usa los colores del tema (se lee igual de día y de noche),
   salvo la tarjeta del pasaporte, que es un documento y tiene los suyos. */
var PAS=(function(){
 var GRID=[["sec3","3.º","de secu"],["p1","1.º","de prepa"],["p2","2.º","de prepa"],["p3","3.º","de prepa"],["fin","Ya","terminé la prepa"],["uni","Ya","estoy en la uni"],["otro","Otro","grado"]];
 var EDADES=[12,13,14,15,16,17,18,19,20,21,22];
 var Q=["Apodo","Grado","Estado","Edad"];
 var cur=0,ed=false,ret=false,advT=0,stamped=false;
 function $p(s){return document.querySelector(s)}
 function sayR(t,m,a){if(typeof say==="function")try{say(t,m,a)}catch(e){}}
 function edoTxt(){return typeof edoName==="function"&&edoName()?edoName():(S.edo===EDO_NONE?"Otro estado":"")}
 function edadTxt(){return typeof S.edad==="number"?S.edad+" años":S.edad==="no"?"Sin decir":""}
 function gradoTxt(){for(var i=0;i<GRID.length;i++)if(GRID[i][0]===S.grado)return S.grado==="otro"?"Otro":gradoName(S.grado);return ""}
 function ok(i){return i===0?nickOk(S.nick):i===1?!!S.grado:true}
 function rm(){return typeof RM==="function"&&RM()}

 function prog(i){return '<div class="pw-top">'+(i>0?'<button type="button" class="pw-back" id="pwBack" aria-label="Pregunta anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>':'<span class="pw-back-sp"></span>')+
  '<div class="pw-prog" role="img" aria-label="Pregunta '+(i+1)+' de 4">'+Q.map(function(q,k){return '<i class="'+(k<i?'d':k===i?'c':'')+'"></i>'}).join("")+'</div><span class="pw-cnt">'+(i+1)+'/4</span></div>'}

 function slide(i){
  if(i===0)return prog(0)+'<h2 class="pw-q fl-focus" tabindex="-1">¿Cómo te llamo?</h2><p class="pw-sub">Tu nombre o un apodo. Así te voy a decir.</p>'+
   '<input id="fNick" class="pw-in" type="text" maxlength="20" autocomplete="nickname" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="next" placeholder="Escribe aquí" value="'+esc(S.nick||"")+'" aria-label="Tu nombre o apodo" aria-describedby="eNick"><p class="err" id="eNick" aria-live="polite"></p>';
  if(i===1)return prog(1)+'<h2 class="pw-q fl-focus" tabindex="-1">¿En qué grado vas'+(nickOk(S.nick)?', '+esc(S.nick):'')+'?</h2><p class="pw-sub">Toca uno.</p>'+
   '<div class="pw-grid" role="radiogroup" aria-label="Grado">'+GRID.map(function(g,k){return '<button type="button" role="radio" class="pw-op'+(g[0]==="otro"?' pw-wide':'')+'" data-g="'+g[0]+'" aria-checked="'+(S.grado===g[0])+'" style="--k:'+k+'"><b>'+g[1]+'</b><span>'+g[2]+'</span></button>'}).join("")+'</div>';
  if(i===2)return prog(2)+'<h2 class="pw-q fl-focus" tabindex="-1" id="pwQ2">¿Dónde vives?</h2><p class="pw-sub">Así te muestro escuelas cerca. Es opcional.</p>'+edoWidget("f","pwQ2");
  if(i===3)return prog(3)+'<h2 class="pw-q fl-focus" tabindex="-1">¿Cuántos años tienes?</h2><p class="pw-sub">Opcional. Toca uno.</p>'+
   '<div class="pw-ages" role="radiogroup" aria-label="Edad">'+EDADES.map(function(n,k){return '<button type="button" role="radio" class="pw-age" data-a="'+n+'" aria-checked="'+(S.edad===n)+'" style="--k:'+k+'">'+n+(n===22?'+':'')+'</button>'}).join("")+'</div>'+
   '<button type="button" role="radio" class="pw-no" data-a="no" aria-checked="'+(S.edad==="no")+'">Prefiero no decirlo</button>';
  /* el pasaporte */
  var rows=[["Apodo",S.nick||"",0],["Grado",gradoTxt(),1],["Vive en",edoTxt(),2],["Edad",edadTxt(),3]];
  return '<h2 class="pw-q fl-focus" tabindex="-1">'+(ed?'Tu pasaporte':'¡Listo, '+esc(S.nick||"")+'!')+'</h2><p class="pw-sub">'+(ed?'Toca un dato para cambiarlo.':'Este es tu pasaporte. Toca un dato si quieres cambiarlo.')+'</p>'+
   '<div class="ppk" id="ppCard"><div class="pp-hd"><span class="pp-em">'+(typeof logo==="function"?logo():'')+'</span><b>Pasaporte</b></div>'+
    '<div class="pp-id"><span class="pp-ph">'+(typeof rumboEl==="function"?rumboEl("idle"):'')+'</span><span class="pp-nm"><small>Explorador</small><b>'+esc(S.nick||"")+'</b></span></div>'+
    '<div class="pp-rows">'+rows.map(function(r){return '<button type="button" class="pp-r" data-edit="'+r[2]+'" aria-label="Cambiar '+r[0].toLowerCase()+'"><span>'+r[0]+'</span><b class="'+(r[1]?'':'pp-e')+'">'+(r[1]?esc(r[1]):'Sin poner')+'</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>'}).join("")+'</div>'+
    '<span class="pp-stamp'+(ed?' on':'')+'" id="ppStamp" aria-hidden="true"><b>Aprobado</b><small>Vocatlas · MX</small></span>'+
   '</div>'+
   '<p class="privline">'+(typeof LOCK!=="undefined"?LOCK:'')+'<span>Se guarda solo en este dispositivo. Lo puedes cambiar desde Yo.</span></p>';
 }

 function foot(){
  var b=$p("#fGo"),n=$p("#fNeed");if(!b)return;
  var lab=cur===4?(ed?"Listo":"Seguir"):cur===2?(S.edo?"Siguiente":"Saltar"):cur===3?(S.edad!=null?"Siguiente":"Saltar"):"Siguiente";
  if(ret&&cur<4)lab="Guardar";
  var t=b.querySelector(".pw-lab");if(t)t.textContent=lab;
  b.setAttribute("aria-disabled",ok(cur)?"false":"true");
  if(n)n.textContent=cur===0&&!ok(0)?"Escribe cómo te llamo para seguir.":cur===1&&!ok(1)?"Toca tu grado para seguir.":"";
 }

 function go(i,dir){
  clearTimeout(advT);
  var w=$p("#pw");if(!w)return;cur=i;
  w.innerHTML=slide(i);w.className="pw"+(dir<0?" from-l":"")+(i===4?" is-pp":"");
  void w.offsetWidth;if(dir)w.classList.add("go");
  bind(i);foot();
  if(i===4&&!ed){if(stamped){var st=$p("#ppStamp");if(st)st.classList.add("on","still")}else stamp()}
  var h=w.querySelector(".fl-focus");if(h&&dir)try{h.focus({preventScroll:true})}catch(e){}
  var m=$p("#flMain");if(m)m.scrollTop=0;
  if(i===0&&dir){var inp=$p("#fNick");if(inp&&!("ontouchstart" in window))setTimeout(function(){try{inp.focus()}catch(e){}},260)}
 }
 function next(){
  if(!ok(cur)){var b=$p("#fGo");if(b&&!rm())restart(b,"shake");
   if(cur===0){$p("#eNick").textContent=(S.nick||"").trim()?"Usa al menos una letra, porfa.":"Escribe cómo quieres que te llame. Puede ser corto, como Dani.";var i=$p("#fNick");if(i)i.focus()}
   sayR("Me falta ese dato.","think");return}
  if(cur===4){goStep("metas",1);return}
  if(ret){ret=false;go(4,1);return}
  go(cur+1,1);
 }
 function stamp(){
  var s=$p("#ppStamp");if(!s)return;
  stamped=true;setTimeout(function(){if(!s.isConnected)return;s.classList.add("on");if(typeof sfx==="function")try{sfx("ok")}catch(e){}
   var c=$p("#ppCard");if(c&&!rm()){c.classList.remove("thump");void c.offsetWidth;c.classList.add("thump")}
   sayR("¡Pasaporte aprobado! Vámonos.","happy","jump")},600);
 }
 function auto(){clearTimeout(advT);advT=setTimeout(next,ret?380:520)}

 function bind(i){
  var w=$p("#pw");
  var bk=$p("#pwBack");if(bk)bk.onclick=function(){if(ret){ret=false;go(4,-1);return}go(cur-1,-1)};
  if(i===0){
   var inp=$p("#fNick"),t=0;
   inp.addEventListener("input",function(){S.nick=inp.value.replace(/\s+/g," ").trim().slice(0,20);save();if(nickOk(S.nick))$p("#eNick").textContent="";foot();
    clearTimeout(t);t=setTimeout(function(){if(nickOk(S.nick))sayR("¡Mucho gusto, "+S.nick+"!","happy","tilt")},550)});
   inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();next()}});
  }
  if(i===1)each(w.querySelectorAll("[data-g]"),function(b){b.onclick=function(){
   S.grado=b.getAttribute("data-g");save();
   each(w.querySelectorAll("[data-g]"),function(x){x.setAttribute("aria-checked",String(x===b))});
   if(!rm())restart(b,"pop");
   if(typeof GMSG!=="undefined")sayR(GMSG[S.grado],"happy","tilt");foot();auto()}});
  if(i===2)bindEdo("f",function(id,goSel){foot();if(goSel)return;
   sayR(edoOk(id)?"¡Saludos hasta "+edoById(id).n+"!":"Por ahora tenemos escuelas de Morelos y CDMX.",edoOk(id)?"happy":"idle",edoOk(id)?"tilt":null)});
  if(i===3)each(w.querySelectorAll("[data-a]"),function(b){b.onclick=function(){
   var v=b.getAttribute("data-a");S.edad=v==="no"?"no":+v;save();
   each(w.querySelectorAll("[data-a]"),function(x){x.setAttribute("aria-checked",String(x===b))});
   if(!rm())restart(b,"pop");foot();auto()}});
  if(i===4)each(w.querySelectorAll("[data-edit]"),function(b){b.onclick=function(){ret=true;go(+b.getAttribute("data-edit"),-1)}});
 }

 /* arranque del paso: quien edita cae directo en su pasaporte; quien regresa, en lo que le falta */
 function start(edit){
  ed=!!edit;ret=false;stamped=false;
  cur=ed?4:!nickOk(S.nick)?0:!S.grado?1:0;
  var b=$p("#fGo");if(b)b.onclick=next;
  go(cur,0);
 }
 function shell(){return '<div class="pw" id="pw"></div>'}
 return {start:start,shell:shell};
})();
