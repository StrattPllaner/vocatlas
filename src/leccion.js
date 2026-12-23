/* ================= lecciones: reproductor de tarjetas =================
   El contenido viene del catálogo (datos/, inyectado como CAT por build.py); aquí solo está cómo se juega cada tipo de tarjeta.
   Una tarjeta pasa por dos momentos: responder y ver la revelación. Las de solo lectura pasan directo a «Seguir».
   Nada de cifras aquí: las tarjetas «rango» y «dato» apuntan a CAT.cif; si la cifra está pendiente se muestra un estado vacío. */
var LEC=(function(){
 var L=null; /* lección abierta: {id,les,cards,i,el,onDone,ctx} */
 function h(s){return esc(s)}
 function mix(a,k){var r=rng(hash(k)),o=a.map(function(x,i){return i});for(var i=o.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=o[i];o[i]=o[j];o[j]=t}
  /* que nunca salga ya resuelto */
  if(o.length>1&&o.every(function(v,i){return v===i})){o.push(o.shift())}return o}
 function combo(kind){if(kind==="info")return;if(kind==="ok"){L.ok++;L.cb++;L.best=Math.max(L.best,L.cb)}else{L.no++;L.cb=0}
  var c=L.el.querySelector(".lc-combo");if(!c)return;
  if(L.cb>=2){c.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c1 3.2 4.5 5 4.5 9.6A4.5 4.5 0 0 1 12 16.6a4.5 4.5 0 0 1-4.5-4.5c0-1.9.9-3.1 1.8-4 .2 1.6 1 2.4 1.9 2.6C11 8.4 11 5.4 12 2.5Z" fill="currentColor"/><path d="M7 15.5a5 5 0 0 0 10 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><b>×'+L.cb+'</b>';
   c.setAttribute("aria-label","Racha de "+L.cb+" aciertos");c.classList.add("on");c.classList.toggle("hot",L.cb>=4);if(!RM()){c.classList.remove("bump");void c.offsetWidth;c.classList.add("bump")}
   if(typeof FX!=="undefined"){FX.burst(c,["#F6B53D","#2F80ED","#FFFFFF"],8+Math.min(10,L.cb*2),.55);FX.buzz(8)}}
  else c.classList.remove("on","hot")}
 function fb(kind,html){combo(kind);var f=L.el.querySelector(".lc-fb");f.className="lc-fb on is-"+kind;f.innerHTML='<span class="lc-fbi">'+ico(kind==="ok"?"check":kind==="no"?"x":"bulb")+'</span><div>'+html+'</div>';
  /* el acierto suena más agudo mientras más larga la racha: se siente que va subiendo */
  if(typeof sfx==="function"){if(kind==="ok"){sfx("ok");if(L.cb>=2)setTimeout(function(){sfx("coin",{p:1+Math.min(8,L.cb)*.07})},140)}else sfx(kind==="no"?"no":"tap")}
  var bd=L.el.querySelector(".lc-buddy");if(bd){bd.classList.remove("is-q");var brb=bd.querySelector(".rb");if(brb&&typeof mood==="function")mood(brb,kind==="ok"?(L.cb>=3?"laugh":L.cb>=2?"excited":"joy"):kind==="no"?"worried":"think",kind==="ok"?"jump":kind==="no"?"shake":"tilt")}
  var b=L.el.querySelector(".lc-body");setTimeout(function(){b.scrollTo({top:b.scrollHeight,behavior:RM()?"auto":"smooth"})},60)}
 function main(label,on){var b=L.el.querySelector("#lcGo");b.textContent=label;b.setAttribute("aria-disabled",on?"false":"true");b.disabled=!on}
 function done(label){L.phase=1;main(label||(L.i>=L.cards.length-1?"Terminar":"Seguir"),true)}
 var EB={ficha:"La carrera en 30 segundos",pregunta:"Tú decides",teves:"Una última",resultado:"Resultado",escuelas:"Dónde estudiarla",info:"Lo que hay que saber",chat:"Habla con Rumbo",voltear:"Voltea y repasa",completar:"Completa",escena:"Imagina",decision:"Tú decides",vf:"¿Verdadero o falso?",rango:"Apuesta",ordenar:"Ordena",emparejar:"Une",clasificar:"Clasifica",dos_caminos:"¿Cuál va más contigo?",armar_dia:"Arma el día",reflexion:"Sobre ti",comparar:"Tus carreras",resumen:"Tus respuestas",testimonio:"Historia real",dato:"El dato",clave:"Idea clave",interes:"Una última",autoevaluacion:"Cierre de la unidad",veredicto:"Tu veredicto",armar:"Construye",bloques:"Depura",patron:"Encuentra el patrón",presupuesto:"Reparte",encuadre:"Encuadra",componer:"Compón"};
 function rb(m){return '<div class="lc-rb">'+rumboEl()+'</div>'}
 function datoHTML(key,bet,uni){var d=(CAT.cif||{})[key];
  if(!d||d.estado==="pendiente"||d.valor==null)return '<div class="lc-empty">'+rb()+'<p><b>Todavía no tenemos esta cifra verificada.</b> No la vamos a inventar.'+(d&&d.fuente_sugerida?' Puedes buscarla en '+h(d.fuente_sugerida)+'.':'')+'</p></div>'+(bet!=null?'<p class="lc-bet">Tu apuesta: <b>'+bet+'</b> '+h(uni||"")+'. La guardamos para compararla cuando llegue el dato.</p>':'');
  return '<div class="lc-dato'+(d.estado==="confirmar"?' is-conf':'')+(String(d.valor).length>14?' is-txt':'')+'">'+(d.estado==="confirmar"?'<em class="lc-conf">Por confirmar</em>':'')+'<b class="num">'+h(String(d.valor))+'</b> <span>'+h(d.unidad||"")+'</span>'+(d.nota?'<p class="lc-dnota">'+h(d.nota)+'</p>':'')+'<small>Fuente: '+(d.url?'<a href="'+h(d.url)+'" target="_blank" rel="noopener">'+h(d.fuente)+'</a>':h(d.fuente))+' · consultado el '+h(d.consultado||"")+'</small></div>'+(bet!=null?'<p class="lc-bet">Tu apuesta: <b>'+bet+'</b> '+h(uni||"")+'.</p>':'')}
 /* interacción común: elegir una pieza y luego un lugar */
 function pairUI(box,left,right,order,opts){
  /* left: textos fijos; right: textos; order: orden en que se muestran los de la derecha. Devuelve {get,lock,mark} */
  var sel=-1,map={};/* map[rightIndex]=leftIndex */
  box.innerHTML='<div class="lc-pair'+(opts&&opts.slots?' is-slots':'')+'"><div class="lc-pl">'+left.map(function(t,i){return '<button type="button" class="lc-pi" data-l="'+i+'"><i>'+(i+1)+'</i><span>'+h(t)+'</span></button>'}).join("")+'</div><div class="lc-pr">'+order.map(function(ri){return '<button type="button" class="lc-pi" data-r="'+ri+'"><i></i><span>'+h(right[ri])+'</span></button>'}).join("")+'</div></div>';
  function paint(){each(box.querySelectorAll("[data-l]"),function(b){var i=+b.getAttribute("data-l"),used=Object.keys(map).some(function(k){return map[k]===i});b.classList.toggle("on",sel===i);b.classList.toggle("used",used)});
   each(box.querySelectorAll("[data-r]"),function(b){var r=+b.getAttribute("data-r"),has=map[r]!=null;b.classList.toggle("used",has);b.querySelector("i").textContent=has?(map[r]+1):""});
   if(opts.onChange)opts.onChange(Object.keys(map).length===left.length)}
  each(box.querySelectorAll("[data-l]"),function(b){b.onclick=function(){if(L.phase)return;var i=+b.getAttribute("data-l");for(var k in map)if(map[k]===i)delete map[k];sel=sel===i?-1:i;paint()}});
  each(box.querySelectorAll("[data-r]"),function(b){b.onclick=function(){if(L.phase)return;var r=+b.getAttribute("data-r");
   if(map[r]!=null&&sel<0){delete map[r];paint();return}
   if(sel<0){/* sin pieza elegida: toma la primera libre */for(var i=0;i<left.length;i++){var u=false;for(var k in map)if(map[k]===i)u=true;if(!u){sel=i;break}}}
   if(sel<0)return;for(var k2 in map)if(map[k2]===sel)delete map[k2];map[r]=sel;sel=-1;paint()}});
  paint();
  return {mark:function(){var ok=0;each(box.querySelectorAll("[data-r]"),function(b){var r=+b.getAttribute("data-r"),good=map[r]===r;if(good)ok++;b.classList.add(good?"good":"bad");b.querySelector("i").textContent=r+1});return ok}}
 }
 function scale(box,labels,onPick){box.innerHTML='<div class="lc-scale" role="radiogroup">'+[1,2,3,4,5].map(function(n){return '<button type="button" role="radio" aria-checked="false" data-n="'+n+'" aria-label="'+n+' de 5">'+n+'</button>'}).join("")+'</div><div class="lc-scl"><span>'+h(labels[0])+'</span><span>'+h(labels[1])+'</span></div>';
  each(box.querySelectorAll("button"),function(b){b.onclick=function(){each(box.querySelectorAll("button"),function(x){x.setAttribute("aria-checked",x===b?"true":"false")});onPick(+b.getAttribute("data-n"))}})}
 function opts(box,list,onPick,cls){box.innerHTML='<div class="lc-opts '+(cls||"")+'" role="radiogroup">'+list.map(function(t,i){return '<button type="button" class="lc-opt" role="radio" aria-checked="false" data-i="'+i+'">'+h(t)+'</button>'}).join("")+'</div>';
  each(box.querySelectorAll(".lc-opt"),function(b){b.onclick=function(){if(L.phase)return;each(box.querySelectorAll(".lc-opt"),function(x){x.setAttribute("aria-checked",x===b?"true":"false")});onPick(+b.getAttribute("data-i"),b)}})}

 /* fórmula como en el pizarrón: «{arriba|abajo}» es una fracción; « ;; » separa dos fórmulas en la misma línea */
 function fml(s){return '<div class="lc-fml" role="math" aria-label="'+h(s.replace(/\{([^{}|]*)\|([^{}]*)\}/g,"$1 entre $2").replace(/ ;; /g,", "))+'">'+s.split(" ;; ").map(function(g){
   return '<span class="lc-fg">'+g.split(/(\{[^{}]*\})/).map(function(x){var m=/^\{([^{}|]*)\|([^{}]*)\}$/.exec(x);return m?'<span class="lc-frac"><span>'+h(m[1])+'</span><span>'+h(m[2])+'</span></span>':h(x)}).join("")+'</span>'}).join("")+'</div>'}
 function partes(P){return (P||[]).map(function(x){return x.f!=null?fml(x.f):'<p>'+h(x.t)+'</p>'}).join("")}
 /* ---------- formato 2: repaso de lo que fallaste y examen ---------- */
 function repOf(id){S.rep=S.rep||{};return S.rep[id]=S.rep[id]||{}}
 function qCopy(t,key,vez){var b=vez%2===1&&t.repaso?t.repaso:t,o={tipo:"pregunta",pregunta:b.pregunta,opciones:b.opciones,correcta:b.correcta,explicacion:b.explicacion,formula:b.formula||t.formula,adivina:t.adivina,_key:key,_vez:vez};return o}
 /* arma las tarjetas de una lección de formato 2: primero regresan las que fallaste en lecciones anteriores
    (otro orden de opciones y, si existe, la versión reescrita); en el examen, las que fallaste ahí vuelven reescritas en su lugar */
 function v2Cards(id,les,v2){var R0=repOf(id),pos=v2.order.indexOf(les.id),pre=[];
  Object.keys(R0).forEach(function(k){var p=k.split(":"),lid=p[0],i=+p[1];if(lid===les.id||v2.order.indexOf(lid)<0||v2.order.indexOf(lid)>pos)return;
   var src=carFind(v2.full,lid),t=src&&src.tarjetas[i];if(!t||t.tipo!=="pregunta"){delete R0[k];return}var q=qCopy(t,k,R0[k].n||1);q._rep=1;pre.push(q)});
  var cards=les.tarjetas.map(function(t,i){if(t.tipo!=="pregunta")return t;var k=les.id+":"+i;return qCopy(t,k,R0[k]?R0[k].n||1:0)});
  if(pre.length)pre.unshift({tipo:"info",titulo:"Repaso",partes:[{t:(pre.length===1?"Antes de seguir, regresa una pregunta que fallaste.":"Antes de seguir, regresan "+pre.length+" preguntas que fallaste.")+" Viene en otro orden, así que léela con calma."}]});
  if(les.examen)cards.push({tipo:"resultado"});
  return pre.concat(cards)}

 var FICHA_L={ingreso:"Sueldo promedio",duracion:"Duración",costo_publica:"Escuela pública",costo_privada:"Escuela privada",costo_tec:"Toda la carrera en el Tec",enarm:"Examen para especializarte",ocupacion_afin:"Trabajan en lo suyo"};
 /* ---------- tipos de tarjeta: cada uno recibe (tarjeta, caja) y deja lista la interacción ---------- */
 var R={
  /* lectura corta: lo que hay que saber antes de las preguntas */
  info:function(t,box){box.innerHTML='<div class="lc-info">'+(t.titulo?'<h3>'+h(t.titulo)+'</h3>':'')+(t.texto?'<p>'+h(t.texto)+'</p>':'')+partes(t.partes)+
   (t.puntos?'<ul>'+t.puntos.map(function(p){return '<li><span class="lc-dot"></span>'+h(p)+'</li>'}).join("")+'</ul>':'')+'</div>';done("Entendido")},
  /* plática con Rumbo: eliges qué preguntarle y te contesta; con un par de preguntas ya puedes seguir */
  chat:function(t,box){var asked=0,busy=false,min=Math.min(t.minimo||2,t.temas.length),left=t.temas.map(function(x,i){return i});
   box.innerHTML='<div class="lc-chat"><div class="lc-chh"><span class="lc-chav">'+rumboEl()+'</span><div><b>Rumbo</b><small>'+h(t.subtitulo||"Pregúntale lo que quieras saber")+'</small></div></div><div class="lc-log" aria-live="polite"></div><p class="lc-chq" hidden>Pregúntale:</p><div class="lc-chips"></div></div>';
   var log=box.querySelector(".lc-log"),chips=box.querySelector(".lc-chips"),body=L.el.querySelector(".lc-body");
   function down(){setTimeout(function(){body.scrollTo({top:body.scrollHeight,behavior:RM()?"auto":"smooth"})},30)}
   function say(who,txt){var d=document.createElement("div");d.className="lc-msg is-"+who;d.textContent=txt;log.appendChild(d);restart(d,"in");down()}
   function typing(on){var e=log.querySelector(".lc-typ");if(on&&!e){e=document.createElement("div");e.className="lc-msg is-rb lc-typ";e.innerHTML="<i></i><i></i><i></i>";log.appendChild(e);down()}else if(!on&&e)e.remove()}
   function seq(msgs,k,cb){if(k>=msgs.length){cb();return}typing(true);setTimeout(function(){typing(false);say("rb",msgs[k]);seq(msgs,k+1,cb)},RM()?0:Math.min(1100,380+msgs[k].length*9))}
   function paint(){chips.innerHTML=left.map(function(i){return '<button type="button" class="lc-chip" data-i="'+i+'">'+h(t.temas[i].q)+'</button>'}).join("");
    box.querySelector(".lc-chq").hidden=!left.length;
    each(chips.querySelectorAll(".lc-chip"),function(b){b.onclick=function(){if(busy)return;busy=true;var i=+b.getAttribute("data-i");left=left.filter(function(x){return x!==i});chips.innerHTML="";
     say("me",t.temas[i].q);if(typeof sfx==="function")sfx("tap");
     seq(t.temas[i].a,0,function(){busy=false;asked++;paint();if(asked>=min)done(left.length?"Seguir":null)})}})}
   main("Pregunta algo a Rumbo",false);
   seq(t.intro||[],0,paint)},
  /* tarjetas que se voltean: piensas la respuesta y la confirmas */
  voltear:function(t,box){var seen={};
   box.innerHTML='<p class="lc-q">'+h(t.pregunta)+'</p><p class="lc-note">Toca cada tarjeta para voltearla.</p><div class="lc-flip">'+t.cartas.map(function(c,i){return '<button type="button" class="lc-fc" data-i="'+i+'" aria-pressed="false"><span class="f">'+h(c.frente)+'</span><span class="b">'+h(c.reverso)+'</span></button>'}).join("")+'</div>';
   main("Voltea todas",false);
   each(box.querySelectorAll(".lc-fc"),function(b){b.onclick=function(){var on=b.getAttribute("aria-pressed")!=="true";b.setAttribute("aria-pressed",on?"true":"false");seen[b.getAttribute("data-i")]=1;if(typeof sfx==="function")sfx("tap");
    if(Object.keys(seen).length===t.cartas.length&&!L.phase)done()}})},
  /* completar la frase con la palabra correcta */
  completar:function(t,box){var pick=-1,ord=mix(t.opciones,L.id+L.les.id+L.i+"k"),parts=t.frase.split("___");
   box.innerHTML='<p class="lc-q">'+h(t.pregunta||"Completa la frase.")+'</p><p class="lc-big lc-fill">'+h(parts[0])+'<span class="lc-gap" id="lcGap">______</span>'+h(parts[1]||"")+'</p><div class="lc-in"></div>';
   opts(box.querySelector(".lc-in"),ord.map(function(i){return t.opciones[i]}),function(i){pick=ord[i];box.querySelector("#lcGap").textContent=t.opciones[pick];box.querySelector("#lcGap").classList.add("on");main("Comprobar",true)});
   main("Comprobar",false);
   L.check=function(){var ok=pick===t.correcta;each(box.querySelectorAll(".lc-opt"),function(b){var i=ord[+b.getAttribute("data-i")];if(i===t.correcta)b.classList.add("good");else if(i===pick)b.classList.add("bad")});
    var g=box.querySelector("#lcGap");g.textContent=t.opciones[t.correcta];g.classList.add("good");fb(ok?"ok":"no",h(t.revelacion||""));done()}},
  /* dónde estudiarla: las escuelas de tu estado, dentro de la lección */
  escuelas:function(t,box){var id=L.id,ok=typeof escHas==="function"&&escHas(id),d=ok?CAT.uni.car[id]:null,G=typeof edosGo==="function"?edosGo():["MOR","CMX"],mine=null,list=[];
   /* solo un estado a la vez: el primero donde quieres estudiar que sí tenga esta carrera */
   if(ok){G.some(function(e){var l=d.donde.filter(function(x){return x.edo.indexOf(e)>-1});if(l.length){mine=e;list=l;return true}});if(!mine){["MOR","CMX"].some(function(e){var l=d.donde.filter(function(x){return x.edo.indexOf(e)>-1});if(l.length){mine=e;list=l;return true}})}ok=!!mine}
   box.innerHTML='<div class="lc-info lc-esc"><h3>Dónde estudiar '+h((byId[id]||{}).name||"")+'</h3>'+(ok?'<p>En '+(mine==="CMX"?"Ciudad de México":"Morelos")+':</p><ul class="lc-escl">'+list.slice(0,4).map(function(x){var u=escUni(x.u);return u?'<li><b>'+h(u.n)+'</b><span class="es-tag t-'+u.tipo+'">'+(u.tipo==="publica"?"Pública":"Privada")+'</span><small>'+h(x.sede)+'</small></li>':''}).join("")+'</ul><button type="button" class="ui-btn is-sec is-block" id="lcEsc">Ver todas, por estado</button>':'<p>Todavía no tenemos escuelas verificadas de esta carrera en Morelos ni en Ciudad de México.</p>')+'</div>';
   var bt=box.querySelector("#lcEsc");if(bt)bt.onclick=function(){escSheet(id)};done()},
  /* la tarjeta de entrada: qué hace, y sus cifras con fuente (las pendientes no se muestran) */
  ficha:function(t,box){var id=L.id,cs=(t.cifras||[]).map(function(k){var d=CAT.cif[k];if(d)d._k=k;return d}).filter(function(d){return d&&d.estado!=="pendiente"&&d.valor!=null}),src=[];
   cs.forEach(function(d){var f=String(d.fuente).split(" · ")[0],k=f+(d.url||"");if(!src.some(function(x){return x.k===k}))src.push({k:k,f:f,d:d})});
   box.innerHTML='<div class="lc-info lc-ficha"><h3>'+h((byId[id]||{}).name||"")+'</h3><p>'+h(t.texto)+'</p>'+(cs.length?'<div class="lc-fgrid">'+cs.map(function(d){return '<div class="lc-ft'+(String(d.valor).length>12?' is-long':'')+'">'+(d.estado==="confirmar"?'<em class="lc-conf">Por confirmar</em>':'')+'<i class="lc-fl">'+h(FICHA_L[d._k.split(".").pop()]||"")+'</i><b class="num">'+h(String(d.valor))+'</b><span>'+h(d.unidad||"")+'</span></div>'}).join("")+'</div>':'')+
    (src.length?'<small class="lc-fsrc">Fuentes: '+src.map(function(x){return x.d.url?'<a href="'+h(x.d.url)+'" target="_blank" rel="noopener">'+h(x.f)+'</a>':h(x.f)}).join(" · ")+'</small>':'')+
    (typeof escHas==="function"&&escHas(id)?'<button type="button" class="ui-btn is-sec is-block" id="lcEsc">Dónde estudiarla</button>':'')+'</div>';
   var bt=box.querySelector("#lcEsc");if(bt)bt.onclick=function(){escSheet(id)};done()},
  /* caso con tres respuestas y una correcta; en formato 2 cuenta para el repaso y para el examen */
  pregunta:function(t,box){var pick=-1,ord=mix(t.opciones,L.id+L.les.id+(t._key||L.i)+"v"+(t._vez||0));
   if(t._rep)L.el.querySelector(".lc-eb").textContent="Repaso";else if(L.les.examen){var n=0,k=0;L.cards.forEach(function(c,j){if(c.tipo==="pregunta"&&!c._rep){n++;if(j<=L.i)k++}});L.el.querySelector(".lc-eb").textContent="Examen final · "+k+" de "+n}
   box.innerHTML='<p class="lc-q">'+h(t.pregunta)+'</p><div class="lc-in"></div>';
   opts(box.querySelector(".lc-in"),ord.map(function(i){return t.opciones[i]}),function(i){pick=ord[i];main("Comprobar",true)});
   main("Comprobar",false);
   L.check=function(){var ok=pick===t.correcta;
    each(box.querySelectorAll(".lc-opt"),function(b){var i=ord[+b.getAttribute("data-i")];if(i===t.correcta)b.classList.add("good");else if(i===pick)b.classList.add(t.adivina?"mine":"bad")});
    /* preguntas para adivinar: no hay error, solo lo real; tampoco se repiten */
    if(t.adivina){fb(ok?"ok":"info",(ok?'<b>¡Le atinaste!</b> ':'<b>Lo real: '+h(t.opciones[t.correcta])+'.</b> ')+(t.explicacion?h(t.explicacion):""));done();return}
    if(t._key){var R0=repOf(L.id);if(ok)delete R0[t._key];else R0[t._key]={n:(R0[t._key]?R0[t._key].n||1:0)+1};save()}
    if(L.les.examen&&!t._rep){L.sc=L.sc||{ok:0,n:0};L.sc.n++;if(ok)L.sc.ok++}
    var ex=(t.explicacion?h(t.explicacion):"")+(t.formula?fml(t.formula):"");
    fb(ok?"ok":"no",(ok?'<b>¡Bien!</b> ':'<b>La correcta: '+h(t.opciones[t.correcta])+'.</b> ')+ex+(!ok&&!L.les.examen?'<small>Esta pregunta va a regresar al principio de la siguiente lección.</small>':''));done()}},
  /* cierre de cada lección: ¿te ves resolviendo esto?, del 1 al 5 */
  teves:function(t,box){var id=L.id,lid=L.les.id;box.innerHTML='<p class="lc-big">¿Te late lo que viste?</p><div class="lc-in"></div><p class="lc-note">Tu respuesta se guarda para tu veredicto.</p>';
   main("Terminar",false);
   scale(box.querySelector(".lc-in"),["Nada","Totalmente"],function(n){var k=n>=4?"yes":n===3?"mid":"no";S.tev=S.tev||{};S.tev[id]=S.tev[id]||{};S.tev[id][lid]=n;S.int=S.int||{};S.int[id]=S.int[id]||{};S.int[id][lid]=k;if(!S.res[id])S.res[id]=k;save();
    main(L.i>=L.cards.length-1?"Terminar":"Seguir",true);L.check=function(){next()}})},
  /* resultado del examen: con 7 de 10 apruebas y decides tu veredicto; si no, lo repites */
  resultado:function(t,box){var sc=L.sc||{ok:0,n:0},need=L.les.aprobar||7,pass=sc.ok>=need;L.pass=pass;
   box.innerHTML=rb()+'<p class="lc-big">'+(pass?'¡Aprobaste!':'Esta vez no')+'</p><div class="lc-dato lc-score"><b class="num">'+sc.ok+' de '+sc.n+'</b> <span>correctas</span></div><p class="lc-note">'+(pass?'Ya terminaste la carrera. Falta lo más importante: tu veredicto.':'Necesitas '+need+' para aprobar. Las que fallaste regresan con otras palabras cuando lo intentes de nuevo.')+'</p>';
   if(typeof sfx==="function")sfx(pass?"aprobado":"casi");
   if(pass){if(typeof markLesson==="function")markLesson(L.id,L.les.id);if(L.cards[L.cards.length-1].tipo!=="veredicto"){L.cards.push({tipo:"veredicto"});var sg=L.el.querySelector(".lc-seg");if(sg)sg.appendChild(document.createElement("i"))}L.phase=1;main("Seguir",true)}
   else{L.phase=0;main("Intentar de nuevo",true);L.check=function(){close()}}},
  escena:function(t,box){box.innerHTML=rb()+'<p class="lc-big">'+h(t.texto)+'</p>';done()},
  clave:function(t,box){box.innerHTML='<div class="lc-key"><span>'+ico("bulb")+'</span><p>'+h(t.texto)+'</p></div>';done()},
  decision:function(t,box){var pick=-1,ord=mix(t.opciones,L.id+L.les.id+L.i);
   box.innerHTML='<p class="lc-q">'+h(t.pregunta)+'</p><div class="lc-in"></div>';
   opts(box.querySelector(".lc-in"),ord.map(function(i){return t.opciones[i].texto}),function(i){pick=ord[i];main("Comprobar",true)});
   main("Comprobar",false);
   L.check=function(){var o=t.opciones[pick],best=-1;t.opciones.forEach(function(x,i){if(x.mejor)best=i});
    each(box.querySelectorAll(".lc-opt"),function(b){var i=ord[+b.getAttribute("data-i")];if(i===best)b.classList.add("good");else if(i===pick)b.classList.add("bad")});
    fb(o.mejor?"ok":"no",h(o.consecuencia)+(o.mejor?"":'<small>La opción marcada en verde es la que más ayuda.</small>'));done()}},
  vf:function(t,box){box.innerHTML='<p class="lc-big">'+h(t.afirmacion)+'</p><div class="lc-vf"><button type="button" data-v="1">Verdadero</button><button type="button" data-v="0">Falso</button></div>';
   main("Seguir",false);
   each(box.querySelectorAll(".lc-vf button"),function(b){b.onclick=function(){if(L.phase)return;var v=b.getAttribute("data-v")==="1",ok=v===!!t.respuesta;
    each(box.querySelectorAll(".lc-vf button"),function(x){var xv=x.getAttribute("data-v")==="1";x.classList.add(xv===!!t.respuesta?"good":x===b?"bad":"off")});
    fb(ok?"ok":"no",'<b>'+(t.respuesta?"Verdadero.":"Falso.")+'</b> '+h(t.revelacion));done()}})},
  dos_caminos:function(t,box){box.innerHTML=(t.pregunta?'<p class="lc-q">'+h(t.pregunta)+'</p>':'')+'<div class="lc-two"><button type="button" data-k="a"><i>A</i>'+h(t.a.texto)+'</button><button type="button" data-k="b"><i>B</i>'+h(t.b.texto)+'</button></div><p class="lc-note">Aquí no hay respuesta correcta.</p>';
   main("Seguir",false);
   each(box.querySelectorAll(".lc-two button"),function(b){b.onclick=function(){if(L.phase)return;b.classList.add("on");fb("info",h(t[b.getAttribute("data-k")].dice));done()}})},
  reflexion:function(t,box){box.innerHTML='<p class="lc-q">'+h(t.pregunta)+'</p><div class="lc-in"></div><p class="lc-note">Contesta por ti. Nadie más ve esto.</p>';main("Seguir",false);
   if(t.opciones)opts(box.querySelector(".lc-in"),t.opciones,function(){L.phase=0;main(L.i>=L.cards.length-1?"Terminar":"Seguir",true);L.check=function(){next()}});
   else scale(box.querySelector(".lc-in"),t.escala||["Nada","Mucho"],function(){main(L.i>=L.cards.length-1?"Terminar":"Seguir",true);L.check=function(){next()}})},
  rango:function(t,box){var v=Math.round((t.min+t.max)/2/t.paso)*t.paso,fmt=function(n){return n.toLocaleString("es-MX")};
   box.innerHTML='<p class="lc-q">'+h(t.pregunta)+'</p><div class="lc-rng"><b class="num" id="lcRv">'+fmt(v)+'</b><span>'+h(t.unidad||"")+'</span></div><input type="range" class="range" id="lcRi" min="'+t.min+'" max="'+t.max+'" step="'+t.paso+'" value="'+v+'" aria-label="'+h(t.pregunta)+'" style="--p:50%"><div class="lc-scl"><span>'+fmt(t.min)+'</span><span>'+fmt(t.max)+'</span></div><div class="lc-out"></div>';
   var inp=box.querySelector("#lcRi");inp.oninput=function(){v=+inp.value;box.querySelector("#lcRv").textContent=fmt(v);inp.style.setProperty("--p",((v-t.min)/(t.max-t.min)*100)+"%")};
   main("Ver el dato",true);
   L.check=function(){inp.disabled=true;S.bet=S.bet||{};S.bet[t.dato]=v;save();box.querySelector(".lc-out").innerHTML=datoHTML(t.dato,fmt(v),t.unidad);done()}},
  dato:function(t,box){box.innerHTML='<p class="lc-q">'+h(t.titulo||"")+'</p>'+datoHTML(t.dato);done()},
  testimonio:function(t,box){
   if(t.estado!=="listo"){box.innerHTML='<div class="lc-empty">'+rb()+'<p><b>Aquí va a ir una historia real.</b> Estamos buscando a alguien que la cuente'+(t.perfil?': '+h(t.perfil.charAt(0).toLowerCase()+t.perfil.slice(1)):'')+'. No inventamos testimonios.</p></div>';done();return}
   box.innerHTML='<div class="lc-testi"><b>'+h(t.persona)+'</b><p><i>Lo que más me sorprendió:</i> '+h(t.sorprendio)+'</p><p><i>Lo más difícil:</i> '+h(t.dificil)+'</p><p><i>¿La recomendaría?</i> '+h(t.recomendaria)+'</p></div>';done()},
  ordenar:function(t,box){var ord=mix(t.pasos,L.id+L.les.id+"o"),seq=[];
   box.innerHTML='<p class="lc-q">'+h(t.pregunta)+'</p><p class="lc-note">Toca en el orden que creas correcto.</p><div class="lc-ord">'+ord.map(function(i){return '<button type="button" class="lc-oi" data-i="'+i+'"><i></i><span>'+h(t.pasos[i])+'</span></button>'}).join("")+'</div><button type="button" class="lc-link" id="lcClr">Borrar orden</button>';
   function paint(){each(box.querySelectorAll(".lc-oi"),function(b){var p=seq.indexOf(+b.getAttribute("data-i"));b.classList.toggle("used",p>=0);b.querySelector("i").textContent=p>=0?p+1:""});main("Comprobar",seq.length===t.pasos.length)}
   each(box.querySelectorAll(".lc-oi"),function(b){b.onclick=function(){if(L.phase)return;var i=+b.getAttribute("data-i"),p=seq.indexOf(i);if(p>=0)seq.splice(p,1);else seq.push(i);paint()}});
   box.querySelector("#lcClr").onclick=function(){if(L.phase)return;seq=[];paint()};paint();
   L.check=function(){var n=t.exige||t.pasos.length,ok=true;
    if(t.exige){for(var k=0;k<n;k++)if(seq[k]>=n)ok=false}else seq.forEach(function(v,k){if(v!==k)ok=false});
    var wrap=box.querySelector(".lc-ord");t.pasos.forEach(function(_,i){var b=wrap.querySelector('[data-i="'+i+'"]'),p=seq.indexOf(i);b.classList.add(t.exige?(i<n?(p<n?"good":"bad"):"off"):(p===i?"good":"bad"));b.querySelector("i").textContent=i+1;wrap.appendChild(b)});
    box.querySelector("#lcClr").style.display="none";fb(ok?"ok":"no",(ok?"":"<b>Así queda el orden.</b> ")+h(t.revelacion));done()}},
  emparejar:function(t,box,slots){var left=t.pares.map(function(p){return p[0]}),right=t.pares.map(function(p){return p[1]}),ui;
   box.innerHTML='<p class="lc-q">'+h(t.pregunta)+'</p><p class="lc-note">Toca uno de la izquierda y luego su pareja.</p><div class="lc-in"></div>';
   ui=pairUI(box.querySelector(".lc-in"),left,right,mix(right,L.id+L.les.id+"e"),{slots:slots,onChange:function(all){main("Comprobar",all)}});
   L.check=function(){var ok=ui.mark();fb(ok===left.length?"ok":"no",(ok===left.length?"":'<b>Acertaste '+ok+' de '+left.length+'.</b> El número muestra la pareja correcta. ')+h(t.revelacion));done()}},
  armar_dia:function(t,box){R.emparejar({pregunta:t.pregunta,pares:t.bloques.map(function(b,i){return [b,t.actividades[i]]}),revelacion:t.revelacion},box,true)},
  clasificar:function(t,box){var i=0,ok=0,ord=mix(t.elementos,L.id+L.les.id+"c");
   box.innerHTML='<p class="lc-q">'+h(t.pregunta)+'</p><div class="lc-cl"><div class="lc-cln"></div><div class="lc-clc"></div><div class="lc-clg">'+t.grupos.map(function(g,k){return '<button type="button" data-g="'+k+'">'+h(g)+'</button>'}).join("")+'</div></div>';
   main("Seguir",false);
   function show(){var e=t.elementos[ord[i]];box.querySelector(".lc-cln").textContent=(i+1)+" de "+ord.length;var c=box.querySelector(".lc-clc");c.textContent=e.texto;restart(c,"in");each(box.querySelectorAll(".lc-clg button"),function(b){b.className=""})}
   each(box.querySelectorAll(".lc-clg button"),function(b){b.onclick=function(){if(L.phase||L.busy)return;var e=t.elementos[ord[i]],g=+b.getAttribute("data-g"),good=g===e.grupo;if(good)ok++;
    b.classList.add(good?"good":"bad");if(!good)box.querySelector('.lc-clg [data-g="'+e.grupo+'"]').classList.add("good");if(typeof sfx==="function")sfx(good?"ok":"no");
    L.busy=true;setTimeout(function(){L.busy=false;i++;if(i<ord.length)show();else{box.querySelector(".lc-clc").textContent="Listo";box.querySelector(".lc-cln").textContent="";each(box.querySelectorAll(".lc-clg button"),function(x){x.className="off"});fb(ok===ord.length?"ok":"info",'<b>Acertaste '+ok+' de '+ord.length+'.</b> '+h(t.revelacion));done()}},RM()?500:good?520:1100)}});
   show()},
  interes:function(t,box){var id=L.id,lid=L.les.id;box.innerHTML='<p class="lc-big">'+h(t.pregunta||"¿Te ves haciendo esto?")+'</p><div class="lc-int"><button type="button" data-k="yes">Sí</button><button type="button" data-k="mid">No sé</button><button type="button" data-k="no">No</button></div><p class="lc-note">Tu respuesta se guarda para tu veredicto.</p>';
   main("Terminar",false);
   each(box.querySelectorAll(".lc-int button"),function(b){b.onclick=function(){each(box.querySelectorAll(".lc-int button"),function(x){x.classList.toggle("on",x===b)});S.int=S.int||{};S.int[id]=S.int[id]||{};S.int[id][lid]=b.getAttribute("data-k");save();main(L.i>=L.cards.length-1?"Terminar":"Seguir",true);L.check=function(){next()}}})},
  autoevaluacion:function(t,box){var a={i:0,c:0},u=L.ctx.unit;
   box.innerHTML='<p class="lc-big">Terminaste la unidad «'+h(L.ctx.unitName)+'».</p><p class="lc-q">¿Qué tanto te interesó?</p><div class="lc-a1"></div><p class="lc-q">¿Qué tan capaz te sentiste?</p><div class="lc-a2"></div>';
   main("Terminar",false);function chk(){if(a.i&&a.c){S.auto=S.auto||{};S.auto[L.id]=S.auto[L.id]||{};S.auto[L.id][u]={i:a.i,c:a.c};save();main("Terminar",true);L.check=function(){next()}}}
   scale(box.querySelector(".lc-a1"),["Nada","Mucho"],function(n){a.i=n;chk()});scale(box.querySelector(".lc-a2"),["Nada","Mucho"],function(n){a.c=n;chk()})},
  resumen:function(t,box){var A=(S.auto||{})[L.id]||{},I=(S.int||{})[L.id]||{},cn={yes:0,mid:0,no:0};for(var k in I)cn[I[k]]++;
   var rows=CAT.est.unidades.slice(0,5).map(function(u,ui){var a=A[ui];return '<div class="lc-sr"><span>'+h(u.titulo)+'</span>'+(a?'<div class="lc-sb"><i style="--v:'+a.i/5+'"></i><i class="c" style="--v:'+a.c/5+'"></i></div>':'<em>Sin respuesta</em>')+'</div>'}).join("");
   box.innerHTML='<p class="lc-q">Esto contestaste al cerrar cada unidad.</p><div class="lc-sum">'+rows+'<div class="lc-sk"><span><i></i>Interés</span><span><i class="c"></i>Qué tan capaz te sentiste</span></div></div><p class="lc-q">Y al terminar cada lección:</p><div class="lc-cnt"><span><b class="num">'+cn.yes+'</b> «sí me veo»</span><span><b class="num">'+cn.mid+'</b> «no sé»</span><span><b class="num">'+cn.no+'</b> «no»</span></div>';done()},
  comparar:function(t,box){var cs=MC().filter(function(c){return progOf(c.id).done>0||c.id===L.id});
   var rows=cs.map(function(c){var A=(S.auto||{})[c.id]||{},n=0,si=0,sc=0;for(var k in A){n++;si+=A[k].i;sc+=A[k].c}var pg=progOf(c.id);
    return '<tr'+(c.id===L.id?' class="me"':'')+'><th>'+h(c.short||c.name)+'</th><td>'+pg.done+' de '+pg.total+'</td><td>'+(n?(si/n).toFixed(1):"—")+'</td><td>'+(n?(sc/n).toFixed(1):"—")+'</td></tr>'}).join("");
   box.innerHTML='<p class="lc-q">Así van las carreras que has explorado.</p><div class="lc-tblw"><table class="lc-tbl"><thead><tr><th></th><th>Lecciones</th><th>Interés</th><th>Capacidad</th></tr></thead><tbody>'+rows+'</tbody></table></div><p class="lc-note">Interés y capacidad van de 1 a 5 y salen de tus propias respuestas. '+(cs.length<2?'Cuando explores otra carrera, aquí podrás compararlas.':'')+'</p>';done()},
  veredicto:function(t,box){var id=L.id,c=byId[id],v=S.rate[id]!=null?S.rate[id]:5,ver=(S.ver||{})[id]||null;
   box.innerHTML='<p class="lc-big">¿Qué decides sobre '+h(c.name)+'?</p>'+rateW(id,v)+'<div class="lc-ver"><button type="button" data-k="si">La guardo</button><button type="button" data-k="duda">Sigo en duda</button><button type="button" data-k="no">La descarto</button></div><p class="lc-note">Puedes cambiarlo cuando quieras.</p>';
   bindRate(box,null,false);main("Guardar",!!ver);
   each(box.querySelectorAll(".lc-ver button"),function(b){b.classList.toggle("on",b.getAttribute("data-k")===ver);b.onclick=function(){ver=b.getAttribute("data-k");each(box.querySelectorAll(".lc-ver button"),function(x){x.classList.toggle("on",x===b)});main("Guardar",true)}});
   L.check=function(){S.rate[id]=+box.querySelector("input[type=range]").value;S.ver=S.ver||{};S.ver[id]=ver;save();next()}},

  /* ---------- las seis dinámicas nuevas ---------- */
  armar:function(t,box){var sel=0,slots=[];for(var i=0;i<t.ranuras;i++)slots.push(-1);var tries=0;
   box.innerHTML='<p class="lc-q">'+h(t.pregunta)+'</p><div class="lc-arm"><div class="lc-armp">'+t.piezas.map(function(p,i){return '<button type="button" data-p="'+i+'"><b>'+h(p.texto)+'</b><small>Cuesta '+p.costo+' · aguanta '+p.fuerza+'</small></button>'}).join("")+'</div><div class="lc-arms">'+slots.map(function(_,i){return '<button type="button" data-s="'+i+'" aria-label="Tramo '+(i+1)+'"></button>'}).join("")+'</div><div class="lc-met"><span>Aguanta</span><div><i id="lcM1"></i></div><b id="lcT1"></b></div><div class="lc-met"><span>Costo</span><div><i id="lcM2"></i></div><b id="lcT2"></b></div></div>';
   function tot(k){return slots.reduce(function(s,v){return s+(v<0?0:t.piezas[v][k])},0)}
   function paint(){each(box.querySelectorAll("[data-p]"),function(b){b.classList.toggle("on",+b.getAttribute("data-p")===sel)});
    each(box.querySelectorAll("[data-s]"),function(b){var v=slots[+b.getAttribute("data-s")];b.textContent=v<0?"":t.piezas[v].texto;b.className=v<0?"":"k"+v});
    var f=tot("fuerza"),c=tot("costo");box.querySelector("#lcM1").style.width=Math.min(100,f/t.carga*100)+"%";box.querySelector("#lcT1").textContent=f+" de "+t.carga;
    var m2=box.querySelector("#lcM2");m2.style.width=Math.min(100,c/t.presupuesto*100)+"%";m2.classList.toggle("over",c>t.presupuesto);box.querySelector("#lcT2").textContent=c+" de "+t.presupuesto;
    main("Probar",slots.every(function(v){return v>=0}))}
   each(box.querySelectorAll("[data-p]"),function(b){b.onclick=function(){if(L.phase)return;sel=+b.getAttribute("data-p");paint()}});
   each(box.querySelectorAll("[data-s]"),function(b){b.onclick=function(){if(L.phase)return;var i=+b.getAttribute("data-s");slots[i]=slots[i]===sel?-1:sel;paint()}});paint();
   L.check=function(){var f=tot("fuerza"),c=tot("costo"),ok=f>=t.carga&&c<=t.presupuesto;tries++;
    if(ok){fb("ok",h(t.revelacion));done();return}
    var why=f<t.carga?"No aguanta la carga: le faltan "+(t.carga-f)+".":"Aguanta, pero te pasaste del presupuesto por "+(c-t.presupuesto)+".";
    if(tries>=3){fb("no",why+" "+h(t.revelacion));done()}else fb("no",why+" Cambia alguna pieza y prueba otra vez.")}},
  bloques:function(t,box){var step=0,pick=-1;
   box.innerHTML='<p class="lc-q">'+h(t.pregunta)+'</p><div class="lc-blk">'+t.bloques.map(function(b,i){return '<button type="button" data-b="'+i+'"><i>'+(i+1)+'</i>'+h(b)+'</button>'}).join("")+'</div><div class="lc-in"></div>';
   main("Comprobar",false);
   each(box.querySelectorAll("[data-b]"),function(b){b.onclick=function(){if(L.phase||step)return;var i=+b.getAttribute("data-b");
    if(i!==t.falla){restart(b,"shake");fb("no","Ese bloque está bien. Sigue el programa paso a paso y fíjate dónde empieza a desviarse.");return}
    step=1;b.classList.add("bad");var f=L.el.querySelector(".lc-fb");f.className="lc-fb";
    box.querySelector(".lc-in").innerHTML='<p class="lc-q">Ese es. ¿Por cuál lo cambias?</p><div class="lc-in2"></div>';
    opts(box.querySelector(".lc-in2"),t.opciones,function(k){pick=k;main("Comprobar",true)})}});
   L.check=function(){var ok=pick===t.correcta;each(box.querySelectorAll(".lc-opt"),function(b){var i=+b.getAttribute("data-i");if(i===t.correcta)b.classList.add("good");else if(i===pick)b.classList.add("bad")});
    if(ok){var bl=box.querySelector('[data-b="'+t.falla+'"]');bl.classList.remove("bad");bl.classList.add("good");bl.lastChild.textContent=t.opciones[t.correcta]}
    fb(ok?"ok":"no",h(t.revelacion));done()}},
  patron:function(t,box){var pick=-1,mx=Math.max.apply(null,t.serie.concat(t.opciones));
   box.innerHTML='<p class="lc-q">'+h(t.pregunta)+'</p><div class="lc-pat">'+t.serie.map(function(v,i){return '<div><b>'+v+'</b><i style="height:'+Math.max(6,v/mx*100)+'%"></i><span>'+h((t.etiquetas||[])[i]||"")+'</span></div>'}).join("")+'<div class="q"><b id="lcPv">?</b><i id="lcPb" style="height:6%"></i><span>'+h((t.etiquetas||[])[t.serie.length]||"")+'</span></div></div><div class="lc-in"></div>';
   opts(box.querySelector(".lc-in"),t.opciones.map(String),function(i){pick=i;box.querySelector("#lcPv").textContent=t.opciones[i];box.querySelector("#lcPb").style.height=Math.max(6,t.opciones[i]/mx*100)+"%";main("Comprobar",true)},"is-row");
   main("Comprobar",false);
   L.check=function(){var ok=pick===t.correcta;each(box.querySelectorAll(".lc-opt"),function(b){var i=+b.getAttribute("data-i");if(i===t.correcta)b.classList.add("good");else if(i===pick)b.classList.add("bad")});
    box.querySelector("#lcPv").textContent=t.opciones[t.correcta];box.querySelector("#lcPb").style.height=Math.max(6,t.opciones[t.correcta]/mx*100)+"%";fb(ok?"ok":"no",h(t.revelacion));done()}},
  presupuesto:function(t,box){var on={};
   box.innerHTML='<p class="lc-q">'+h(t.pregunta)+'</p><div class="lc-met"><span>Gastado</span><div><i id="lcM1"></i></div><b id="lcT1"></b></div><div class="lc-bud">'+t.partidas.map(function(p,i){return '<button type="button" role="checkbox" aria-checked="false" data-i="'+i+'"><span>'+h(p.texto)+'</span><b>'+p.costo+'</b></button>'}).join("")+'</div>';
   function sum(){var s=0;for(var k in on)if(on[k])s+=t.partidas[k].costo;return s}
   function paint(){var s=sum();box.querySelector("#lcM1").style.width=(s/t.limite*100)+"%";box.querySelector("#lcT1").textContent=s+" de "+t.limite;each(box.querySelectorAll(".lc-bud button"),function(b){b.setAttribute("aria-checked",on[b.getAttribute("data-i")]?"true":"false")});main("Listo",s>0)}
   each(box.querySelectorAll(".lc-bud button"),function(b){b.onclick=function(){if(L.phase)return;var i=b.getAttribute("data-i");if(!on[i]&&sum()+t.partidas[i].costo>t.limite){restart(b,"shake");fb("info","No te alcanza. Para agregar eso tienes que quitar otra cosa.");return}on[i]=!on[i];L.el.querySelector(".lc-fb").className="lc-fb";paint()}});paint();
   L.check=function(){var by={},top=null;for(var k in on)if(on[k]){var c=t.partidas[k].clase;by[c]=(by[c]||0)+t.partidas[k].costo}for(var c2 in by)if(!top||by[c2]>by[top])top=c2;
    var left=t.partidas.filter(function(p,i){return !on[i]}).map(function(p){return p.texto.toLowerCase()});
    fb("info",'<b>Le apostaste más a: '+h(top)+'.</b> '+(left.length?'Dejaste fuera: '+h(left.join(", "))+'. ':'')+h(t.revelacion));done()}},
  encuadre:function(t,box){var pick=-1,sc=sceneSVG();
   box.innerHTML='<p class="lc-q">'+h(t.pregunta)+'</p><div class="lc-enc" role="radiogroup">'+t.opciones.map(function(o,i){return '<button type="button" role="radio" aria-checked="false" data-i="'+i+'"><svg viewBox="'+o.vista+'" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+sc+'</svg><span>'+h(o.texto)+'</span></button>'}).join("")+'</div>';
   main("Comprobar",false);
   each(box.querySelectorAll(".lc-enc button"),function(b){b.onclick=function(){if(L.phase)return;pick=+b.getAttribute("data-i");each(box.querySelectorAll(".lc-enc button"),function(x){x.setAttribute("aria-checked",x===b?"true":"false")});main("Comprobar",true)}});
   L.check=function(){var ok=pick===t.mejor;each(box.querySelectorAll(".lc-enc button"),function(b){var i=+b.getAttribute("data-i");if(i===t.mejor)b.classList.add("good");else if(i===pick)b.classList.add("bad")});
    fb(ok?"ok":"no",h(t.opciones[pick].efecto)+" "+h(t.revelacion));done()}},
  componer:function(t,box){var sel=-1,at={},tries=0,n=t.filas*t.columnas;/* at[zona]=elemento */
   box.innerHTML='<p class="lc-q">'+h(t.pregunta)+'</p><p class="lc-note">Toca un elemento y luego su lugar.</p><div class="lc-cmp"><div class="lc-cmpe">'+t.elementos.map(function(e,i){return '<button type="button" data-e="'+i+'">'+h(e)+'</button>'}).join("")+'</div><div class="lc-cmpg" style="grid-template-columns:repeat('+t.columnas+',1fr)">'+Array.apply(null,{length:n}).map(function(_,z){return '<button type="button" data-z="'+z+'" aria-label="Lugar '+(z+1)+'"></button>'}).join("")+'</div></div><ul class="lc-rules"></ul>';
   function placed(e){for(var z in at)if(at[z]===e)return +z;return -1}
   function paint(){each(box.querySelectorAll("[data-e]"),function(b){var e=+b.getAttribute("data-e");b.classList.toggle("on",sel===e);b.classList.toggle("used",placed(e)>=0)});
    each(box.querySelectorAll("[data-z]"),function(b){var z=b.getAttribute("data-z");b.textContent=at[z]!=null?t.elementos[at[z]]:"";b.classList.toggle("has",at[z]!=null)});
    main("Comprobar",Object.keys(at).length===t.elementos.length)}
   each(box.querySelectorAll("[data-e]"),function(b){b.onclick=function(){if(L.phase)return;var e=+b.getAttribute("data-e"),z=placed(e);if(z>=0)delete at[z];sel=sel===e?-1:e;paint()}});
   each(box.querySelectorAll("[data-z]"),function(b){b.onclick=function(){if(L.phase)return;var z=b.getAttribute("data-z");if(sel<0){if(at[z]!=null){sel=at[z];delete at[z]}paint();return}var o=placed(sel);if(o>=0)delete at[o];at[z]=sel;sel=-1;paint()}});paint();
   L.check=function(){tries++;var ok=0,ul=box.querySelector(".lc-rules");ul.innerHTML=t.reglas.map(function(r){var g=r.zonas.indexOf(placed(r.elemento))>=0;if(g)ok++;return '<li class="'+(g?"good":"bad")+'">'+ico(g?"check":"x")+h(r.texto)+'</li>'}).join("");
    if(ok===t.reglas.length||tries>=2){fb(ok===t.reglas.length?"ok":"info",h(t.revelacion));done()}else fb("no","Cumples "+ok+" de "+t.reglas.length+" reglas. Mueve lo que falta y comprueba otra vez.")}}
 };
 /* escena fija para «encuadre»: Rumbo solo en una isla, con mar y cielo */
 function sceneSVG(){return '<rect width="300" height="200" fill="#8FD0EE"/><rect y="118" width="300" height="82" fill="#2E9BD6"/><circle cx="244" cy="38" r="17" fill="#FFE9A8"/><path d="M0 118c40-26 76-30 118-12s84 20 182-6v18H0Z" fill="#6FB6C9" opacity=".7"/><ellipse cx="150" cy="150" rx="74" ry="20" fill="#F1DDAE"/><ellipse cx="150" cy="144" rx="52" ry="12" fill="#86BF73"/><path d="M104 144c-2-18-3-30 2-44" stroke="#8A5A34" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M106 100c-12-6-22-4-28 4M106 100c4-12 14-16 24-12M106 100c-10 2-16 10-16 20M106 100c10 0 18 6 22 16" stroke="#3F8F4F" stroke-width="4.5" fill="none" stroke-linecap="round"/><g transform="translate(132 86) scale(.36)">'+RUMBO.svg("U").replace(/^<svg[^>]*>/,'<svg viewBox="0 0 100 100" width="100" height="100" class="rbx-static">').replace(/class="rbx [^"]*"/,'')+'</g><path d="M20 150q6-4 12 0q6-4 12 0M236 168q6-4 12 0q6-4 12 0M52 182q6-4 12 0" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>'}

 function render(){
  var t=L.cards[L.i],box=L.el.querySelector(".lc-card");L.phase=0;L.check=null;L.busy=false;
  L.el.querySelector(".lc-fb").className="lc-fb";
  each(L.el.querySelectorAll(".lc-seg i"),function(s,i){var was=s.classList.contains("d");s.className=i<L.i?"d":i===L.i?"c":"";if(i<L.i&&!was&&i===L.i-1&&!RM())s.classList.add("pop")});
  L.el.querySelector(".lc-eb").textContent=(t.area?t.area+" · ":"")+(EB[t.tipo]||"");
  box.innerHTML="";box.setAttribute("data-t",t.tipo);
  (R[t.tipo]||R.escena)(t,box);
  var wr=box.querySelector(".rb");if(wr)wireRumbo(wr);
  /* Rumbo acompaña abajo cuando sobra espacio: pensando con «?» en preguntas, contento al leer */
  var bd=L.el.querySelector(".lc-buddy");if(bd){var q=/pregunta|vf|decision|ordenar|reflexion|rango|dos_caminos|teves|clasificar|armar|escena/.test(t.tipo),hasRb=!!box.querySelector(".rb");
   /* en «Imagina» el Rumbo chico de la tarjeta se quita: el grande ocupa el espacio vacío */
   if(hasRb&&t.tipo==="escena"){var sr=box.querySelector(".rb");if(sr)sr.remove();hasRb=false}
   bd.hidden=hasRb;bd.classList.toggle("is-q",q);var brb=bd.querySelector(".rb");if(brb){if(!brb.__w){wireRumbo(brb);brb.__w=1}if(typeof mood==="function")mood(brb,q?"think":"happy",q?"tilt":null)}}
  restart(box,"in");L.el.querySelector(".lc-body").scrollTop=0;
  if(L.ctx.resume){S.lp=S.lp||{};S.lp[L.id+":"+L.les.id]=L.i;save()}
 }
 function next(){
  if(L.i>=L.cards.length-1){finish();return}
  L.i++;render()}
 /* días seguidos con al menos una lección: S.days guarda las fechas (AAAA-MM-DD, hora local) de los últimos 60 días */
 function today(d){d=d||new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
 function markDay(){S.days=(S.days||[]).filter(function(x){return typeof x==="string"});var t=today();if(S.days.indexOf(t)<0)S.days.push(t);S.days=S.days.slice(-60);save()}
 function streak(){var D=S.days||[],n=0,d=new Date();if(D.indexOf(today(d))<0){d.setDate(d.getDate()-1);if(D.indexOf(today(d))<0)return 0}
  while(D.indexOf(today(d))>-1){n++;d.setDate(d.getDate()-1)}return n}
 /* pantalla de premio: estrellas por aciertos, mejor racha, días seguidos y la barra de rango que se llena en vivo */
 function reward(){var l=L,el=l.el;if(l.ctx.noWin||l.id==="demo"){real();return}
  var fresh=!l.was,judged=l.ok+l.no,acc=judged?l.ok/judged:1,stars=acc>=.9?3:acc>=.6?2:1;
  var hadDay=(S.days||[]).indexOf(today())>-1;markDay();var days=streak();
  var RK=typeof pfRank==="function"&&typeof pfLessons==="function",n1=RK?pfLessons()+(fresh&&S.pick.indexOf(l.id)>-1?1:0):0,r0=RK?pfRank(Math.max(0,n1-(fresh?1:0))):null,r1=RK?pfRank(n1):null,up=RK&&fresh&&r1.i>r0.i;
  var w=document.createElement("div");w.className="lc-win"+(up?" is-up":"");w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");w.setAttribute("aria-labelledby","lcWinT");
  var st=[0,1,2].map(function(i){return '<i class="'+(i<stars?"on":"")+'" style="--d:'+(300+i*260)+'ms"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8Z"/></svg></i>'}).join("");
  var spk="";for(var si=0;si<16;si++)spk+='<i style="--x:'+(4+Math.random()*92).toFixed(1)+'%;--y:'+(4+Math.random()*86).toFixed(1)+'%;--s:'+(.5+Math.random()*.9).toFixed(2)+';--t:'+(1.6+Math.random()*2.4).toFixed(2)+'s;--dl:'+(-Math.random()*3).toFixed(2)+'s"></i>';
  w.innerHTML='<div class="lc-win-bg" aria-hidden="true"><div class="lc-win-glow"></div><div class="lc-win-rays"></div><div class="lc-win-rays is-b"></div><div class="lc-win-spk">'+spk+'</div><div class="lc-win-ring"></div></div>'+
   '<div class="lc-win-in"><div class="lc-win-sun" aria-hidden="true"></div><div class="lc-win-rb"><div class="lc-win-halo" aria-hidden="true"></div>'+rumboEl()+'</div>'+
   '<h2 id="lcWinT">'+(up?'¡Subiste de rango!':stars===3?'¡Perfecta!':'¡Lección completa!')+'</h2><p class="lc-win-l">'+h(l.les.titulo||"")+'</p>'+
   '<div class="lc-stars" role="img" aria-label="'+stars+' de 3 estrellas">'+st+'</div>'+
   '<div class="lc-chips">'+(judged?'<span><b class="num"><em data-to="'+l.ok+'">'+l.ok+'</em>/'+judged+'</b><small>aciertos</small></span>':'')+(l.best>=2?'<span class="is-fire"><b class="num">×<em data-to="'+l.best+'">'+l.best+'</em></b><small>mejor racha</small></span>':'')+
    '<span class="is-day'+(days>1&&!hadDay?' is-new':'')+'"><b class="num"><em data-to="'+days+'">'+days+'</em></b><small>'+(days===1?'día seguido':'días seguidos')+'</small></span></div>'+
   (RK?'<div class="lc-rk"><div class="lc-rk-h"><span class="lc-rk-bd">'+(typeof pfBadge==="function"?pfBadge(RM()?r1.i:r0.i,30):'')+'</span><b>'+(RM()?r1.n:r0.n)+'</b><span>'+(fresh?(RM()?(r1.next?r1.left+' para '+r1.next:'Rango máximo'):(r0.next?r0.left+' para '+r0.next:'Rango máximo')):'Repaso: suma a tu racha')+'</span></div><div class="lc-rk-w" style="--v:'+(RM()?r1.p:r0.p).toFixed(3)+'"><div class="lc-rk-b"><i></i></div><b class="lc-rk-tip"></b></div></div>':'')+
   '<button type="button" class="ui-btn is-block lc-win-go" id="lcWinGo">'+(up?'¡Vamos!':'Seguir')+'</button></div>';
  el.appendChild(w);var rb=w.querySelector(".rb");if(rb&&typeof wireRumbo==="function")try{wireRumbo(rb)}catch(e){}
  requestAnimationFrame(function(){w.classList.add("on")});
  var fx=typeof FX!=="undefined";
  if(RM()){if(typeof sfx==="function")sfx("win")}
  else{
   /* v181: premio en tiempos: destello y Rumbo cae festejando → cada estrella vuela con un sonido más agudo y un brinco de
      Rumbo → la tercera sacude la pantalla y llueve confeti → los números cuentan hacia arriba → la barra se llena con brillo →
      al final aparece el botón */
   /* v186: Rumbo usa las manos. Las estrellas no flotan solas: él las atrapa, las carga, se las pasa de una mano a otra,
      las levanta como trofeo, las saca del sombrero, las hace salir aplaudiendo o las pesca al vuelo, y luego las avienta
      a su lugar. Las manos van con RUMBO.reach (rumbo.js) y cada estrella sigue a la mano que la carga cuadro por cuadro.
      Cada vez sale una coreografía distinta (no se repite la anterior). Después: números, bolita «+1» y la barra. */
   w.classList.add("is-seq","is-path");var SF=typeof sfx==="function",rbm=function(m,a){if(rb&&typeof mood==="function")mood(rb,m,a)};
   var rbw=w.querySelector(".lc-win-rb"),SI=[].slice.call(w.querySelectorAll(".lc-stars i")),ON=SI.filter(function(x){return x.classList.contains("on")}),OFF=SI.filter(function(x){return !x.classList.contains("on")});
   var ctr=function(e){var r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}};
   var hop=function(big){try{rbw.animate([{transform:"none"},{transform:"translateY("+(big?-22:-10)+"px) scale(.96,1.05)"},{transform:"translateY(0) scale(1.06,.94)"},{transform:"none"}],{duration:big?520:380,easing:"ease-out"})}catch(e){}};
   var trail=function(el,dur){var t0=performance.now();(function tk(){if(performance.now()-t0>dur||!w.isConnected)return;var c=el.getBoundingClientRect(),d=document.createElement("b");d.className="lc-tr";d.style.left=(c.left+c.width/2)+"px";d.style.top=(c.top+c.height/2)+"px";w.appendChild(d);setTimeout(function(){d.remove()},560);setTimeout(tk,45)})()};
   var at=function(t,f){setTimeout(function(){if(w.isConnected)f()},t)};
   var snd=["pop","coin","win"],nOn=ON.length,SL=[],P=ON.map(function(){return {x:0,y:0,s:0,r:0}}),H=ON.map(function(){return null}),live=true;
   /* manos de Rumbo: dónde están en la pantalla y a dónde se le pide que las ponga (coordenadas del dibujo, 0–100) */
   var hand=function(sd){var h=rb&&rb.querySelector(sd==="l"?".rk-handL":".rk-handR");if(!h)return ctr(rbw);var a=h.getBoundingClientRect();return {x:a.left+a.width/2,y:a.top+a.height/2}};
   var both=function(){var a=hand("l"),b=hand("r");return {x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
   var RS={},reach=function(sd,v,pz){RS[sd]=v;var k="data-pose-"+sd;if(v)rb.setAttribute(k,pz||"sosteniendo");else rb.removeAttribute(k);if(typeof RUMBO!=="undefined"&&RUMBO.reach)RUMBO.reach(rb,{l:RS.l||null,r:RS.r||null})};
   var relax=function(){reach("l",null);reach("r",null)};
   var HP={upL:[24,0,160],upR:[76,0,-160],hiL:[40,-4,180],hiR:[60,-4,-180],chL:[42,60,90],chR:[58,60,-90],hatL:[34,9,140],hatR:[66,9,-140],outL:[14,38,110],outR:[86,38,-110],sdL:[30,56,60],sdR:[70,56,-60],tgL:[47,55,70],tgR:[53,55,-70],wdL:[22,-2,200],wdR:[78,-2,-200]};
   function setT(k){var p=P[k];ON[k].style.transform="translate("+p.x.toFixed(1)+"px,"+p.y.toFixed(1)+"px) rotate("+p.r.toFixed(0)+"deg) scale("+p.s.toFixed(3)+")"}
   /* las estrellas que van en la mano la siguen cada cuadro, con un bamboleo */
   (function loop(){if(!w.isConnected||!live)return;var n=performance.now();H.forEach(function(h,k){if(!h)return;var q=h.f(),p=P[k];p.x=q.x+(h.ox||0)-SL[k].x;p.y=q.y+(h.oy==null?-9:h.oy)-SL[k].y;p.s+=(h.s-p.s)*.22;p.r=Math.sin(n/170+k*2)*9;setT(k)});requestAnimationFrame(loop)})();
   function hold(k,f,s,ox,oy){H[k]={f:f,s:(s==null?.5:s)*1.25,ox:ox,oy:oy};ON[k].classList.add("fly")}
   function spawn(k,pt,f,s,ox,oy){P[k]={x:pt.x-SL[k].x,y:pt.y-SL[k].y,s:0,r:0};setT(k);hold(k,f,s,ox,oy);if(fx)FX.burst(pt,["#FFE08A","#FFFFFF"],8,.45)}
   /* vuelo de proyectil: avanza recto y la altura sigue una parábola; el destino puede moverse (una mano) */
   function flyTo(k,dest,dur,lift,s1,spin,cb){H[k]=null;ON[k].classList.add("fly");var p=P[k],x0=p.x,y0=p.y,s0=p.s,r0=p.r,t0=performance.now();trail(ON[k],dur);
    (function tk(n){if(!w.isConnected)return;var u=Math.min(1,(n-t0)/dur),d=dest==="slot"?{x:0,y:0}:(function(){var q=dest();return {x:q.x-SL[k].x,y:q.y-SL[k].y-9}})();
     var s2=dest==='slot'?s1:s1*1.25;p.x=x0+(d.x-x0)*u;p.y=y0+(d.y-y0)*u-lift*4*u*(1-u);p.s=s0+(s2-s0)*u;p.r=r0+spin*u;setT(k);if(u<1)requestAnimationFrame(tk);else if(cb)cb()})(t0)}
   function land(k){var x=ON[k];x.style.transform="";x.classList.add("go","landed");var sv=x.querySelector("svg");try{sv.animate([{transform:"scale(1.6)"},{transform:"scale(.85)"},{transform:"scale(1)"}],{duration:380,easing:"ease-out"})}catch(e){}
    if(SF)sfx(snd[Math.min(2,k+(3-nOn))]);if(fx){FX.burst(x,["#F6B53D","#FFE08A","#FFFFFF","#FFC447"],16+k*10,.9+k*.2);FX.buzz(12+k*10)}
    if(k===nOn-1){live=false;if(nOn===3){w.classList.add("is-shake");setTimeout(function(){w.classList.remove("is-shake")},450)}if(fx)FX.rain(FX.PARTY,nOn===3?70:30);relax();rbm("joy","cheer");hop(true)}}
   var throwSlot=function(k,dur){flyTo(k,"slot",dur||640,150,1,360,function(){land(k)});if(SF)sfx("whoosh")};
   var STY=["atrapa","malabar","trofeo","sombrero","aplauso","pase","pesca"],sty;do{sty=STY[Math.floor(Math.random()*STY.length)]}while(sty===window.__lcSty);window.__lcSty=sty;
   if(window.__lcForce)sty=window.__lcForce;w.setAttribute("data-sty",sty);
   var S0=860;
   /* cada coreografía devuelve cuánto dura (ms) hasta que cae la última estrella */
   var CHO={
    /* caen del cielo, una mano sube y la atrapa, la acerca para verla, toma impulso y la avienta */
    atrapa:function(){var G=780;ON.forEach(function(_,k){var t=k*G,sd=k%2?"l":"r",U=sd==="l"?HP.upL:HP.upR;
      at(t,function(){reach(sd,U);rbm("happy")});
      at(t+120,function(){var hp=hand(sd);P[k]={x:hp.x-SL[k].x+(sd==="l"?-30:30),y:-SL[k].y-60,s:.6,r:-120};setT(k);flyTo(k,function(){return hand(sd)},420,0,.5,120,function(){hold(k,function(){return hand(sd)},.5);if(SF)sfx("pop",{p:1.1+k*.15});hop()})});
      at(t+620,function(){reach(sd,sd==="l"?HP.chL:HP.chR);rbm("happy","nod")});
      at(t+980,function(){reach(sd,sd==="l"?HP.wdL:HP.wdR)});
      at(t+1130,function(){throwSlot(k);reach(sd,null)})});return (nOn-1)*G+1130+640},
    /* malabares de verdad: las estrellas brincan de una mano a la otra y al final salen a su lugar */
    malabar:function(){var B=265,TOS=2,n=nOn;reach("l",HP.sdL);reach("r",HP.sdR);
      ON.forEach(function(_,k){var sd=k%2?"r":"l";at(80+k*90,function(){spawn(k,hand(sd),function(){return hand(sd)},.45);if(SF)sfx("pop",{p:1+k*.2})});ON[k].__sd=sd});
      var beats=TOS*n,t0=450;for(var i=0;i<beats;i++)(function(i){var k=i%n;at(t0+i*B,function(){var from=ON[k].__sd,to=from==="l"?"r":"l";ON[k].__sd=to;
        reach(from,from==="l"?[30,46,40]:[70,46,-40]);at(110,function(){reach(from,from==="l"?HP.sdL:HP.sdR)});
        flyTo(k,function(){return hand(to)},B*1.7,95,.45,from==="l"?300:-300,function(){hold(k,function(){return hand(to)},.45);if(SF)sfx("tick",{p:1+i*.06})});if(i%2===0)hop()})})(i);
      var tf=t0+beats*B+B*1.7;ON.forEach(function(_,k){at(tf+k*260,function(){var sd=ON[k].__sd;reach(sd,sd==="l"?HP.wdL:HP.wdR);at(140,function(){throwSlot(k);reach(sd,sd==="l"?HP.sdL:HP.sdR)})})});
      at(tf+(n-1)*260+160,function(){rbm("joy","yes")});return tf+(n-1)*260+140+640},
    /* las junta en las dos manos, las levanta como trofeo y las avienta una por una */
    trofeo:function(){reach("l",HP.chL);reach("r",HP.chR);var off=function(k){return (k-(nOn-1)/2)*20};
      ON.forEach(function(_,k){at(120+k*240,function(){var c=ctr(rbw);spawn(k,{x:c.x,y:c.y+40},both,.5,off(k),-14-Math.abs(off(k))*.3);if(SF)sfx("pop",{p:1+k*.2});hop()})});
      var tl=120+nOn*240+200;at(tl,function(){reach("l",HP.hiL);reach("r",HP.hiR);rbm("joy");if(SF)sfx("shine")});
      at(tl+500,function(){hop(true);if(fx)FX.burst(both(),["#FFE08A","#FFFFFF","#F6B53D"],18,.8)});
      ON.forEach(function(_,k){at(tl+950+k*200,function(){throwSlot(k,600);hop()})});return tl+950+(nOn-1)*200+600},
    /* mete la mano al sombrero, saca una estrella, la enseña y la lanza */
    sombrero:function(){var G=760;ON.forEach(function(_,k){var t=k*G,sd=k%2?"l":"r";
      at(t,function(){reach(sd,sd==="l"?HP.hatL:HP.hatR);rbm("happy","nod")});
      at(t+300,function(){spawn(k,hand(sd),function(){return hand(sd)},.5,0,-14);if(SF)sfx("shine",{p:1+k*.15})});
      at(t+460,function(){reach(sd,sd==="l"?HP.outL:HP.outR);rbm("happy","yes")});
      at(t+860,function(){reach(sd,sd==="l"?HP.wdL:HP.wdR)});
      at(t+1000,function(){throwSlot(k);reach(sd,null)})});return (nOn-1)*G+1000+640},
    /* aplaude y de entre las manos brota una estrella que sale volando */
    aplauso:function(){var C=230,k=0,n=nOn,claps=n*2+1;for(var i=0;i<claps;i++)(function(i){at(i*C,function(){var tg=i%2===0;reach("l",tg?HP.tgL:HP.sdL,"aplaudiendo");reach("r",tg?HP.tgR:HP.sdR,"aplaudiendo");
       if(tg){if(SF)sfx("tap",{p:1.1+i*.05});hop();if(fx)FX.burst(both(),["#FFFFFF","#FFE08A"],6,.35);if(i>0&&k<n){var kk=k++;spawn(kk,both(),both,.5);at(60,function(){throwSlot(kk,620)})}}})})(i);
      at(claps*C,function(){relax();rbm("joy","yes")});return (claps-1)*C+60+620},
    /* le sale en la derecha, se la pasa a la izquierda por encima de la cabeza y la izquierda la avienta */
    pase:function(){var G=820;ON.forEach(function(_,k){var t=k*G;
      at(t,function(){reach("r",HP.outR);spawn(k,hand("r"),function(){return hand("r")},.5);if(SF)sfx("pop",{p:1+k*.15})});
      at(t+320,function(){reach("l",HP.upL);reach("r",[66,20,-150])});
      at(t+420,function(){flyTo(k,function(){return hand("l")},430,90,.5,-260,function(){hold(k,function(){return hand("l")},.5);if(SF)sfx("tick",{p:1.4});hop()});reach("r",null)});
      at(t+900,function(){reach("l",HP.wdL)});at(t+1040,function(){throwSlot(k);reach("l",null)})});return (nOn-1)*G+1040+640},
    /* cruzan como cometas y él las pesca al vuelo con una mano, gira con el impulso y las avienta */
    pesca:function(){var G=700,VW=innerWidth;ON.forEach(function(_,k){var t=k*G,sd=k%2?"l":"r";
      at(t,function(){reach(sd,sd==="l"?HP.outL:HP.outR);rbm("happy","yes")});
      at(t+60,function(){var hp=hand(sd);P[k]={x:(sd==="l"?-60:VW+60)-SL[k].x,y:hp.y-120-SL[k].y,s:.6,r:0};setT(k);flyTo(k,function(){return hand(sd)},460,-40,.5,sd==="l"?400:-400,function(){hold(k,function(){return hand(sd)},.5);if(SF)sfx("pop",{p:1.2});hop(true)})});
      at(t+640,function(){reach(sd,sd==="l"?HP.hiL:HP.hiR)});at(t+800,function(){throwSlot(k,560);reach(sd,null)})});return (nOn-1)*G+800+560}
   };
   if(SF)sfx("whoosh");if(fx)FX.buzz(12);
   setTimeout(function(){rbm("joy","cheer")},260);
   at(S0,function(){var E=0;if(nOn){SL=ON.map(ctr);E=CHO[sty]()}rest(E+120)});
   function rest(T1){
   OFF.forEach(function(x,i){at(Math.max(0,T1-200)+i*120,function(){x.classList.add("go");if(SF)sfx("tick")})});
   /* los números cuentan hacia arriba */
   each(w.querySelectorAll(".lc-chips span"),function(c,i){setTimeout(function(){c.classList.add("go");var e=c.querySelector("em");if(!e)return;var to=+e.getAttribute("data-to")||0,t0=performance.now(),dur=Math.min(700,140+to*60);e.textContent="0";
     (function tk(n){var k=Math.min(1,(n-t0)/dur),v=Math.round(to*(1-Math.pow(1-k,3)));if(e.textContent!==String(v)){e.textContent=v;if(SF&&v>0&&v%Math.max(1,Math.ceil(to/6))===0)sfx("tick")}if(k<1)requestAnimationFrame(tk);else{c.classList.add("done");if(fx)FX.burst(c,["#FFFFFF","#F6B53D"],8,.5)}})(t0)},T1+i*130)});
   var T2=T1+3*130+120,bw=w.querySelector(".lc-rk-w"),rkS=w.querySelector(".lc-rk-h span:last-child"),hh=w.querySelector(".lc-rk-h b"),done=function(){w.classList.add("go-on");rbm("happy","wave")};
   function barRun(from,to,dur,cb){var t0=performance.now(),q0=-1;bw.classList.add("is-run");
    (function tk(n){if(!w.isConnected)return;var k=Math.min(1,(n-t0)/dur),e=1-Math.pow(1-k,3),v=from+(to-from)*e;bw.style.setProperty("--v",v.toFixed(4));
     var q=Math.floor(v*24);if(q!==q0&&k<1){q0=q;if(SF)sfx("tick",{p:.7+v*1.2})}
     if(k<1)requestAnimationFrame(tk);else{bw.classList.remove("is-run");bw.classList.remove("is-flash");void bw.offsetWidth;bw.classList.add("is-flash");if(fx)FX.burst(bw.querySelector(".lc-rk-tip"),["#FFE08A","#FFFFFF","#2F80ED"],14,.7);cb&&cb()}})(t0)}
   function orbTo(cb){var a=ctr(w.querySelector(".lc-stars")),b=bw.getBoundingClientRect(),v0=+(bw.style.getPropertyValue("--v")||0),bx=b.left+b.width*v0,by=b.top+b.height/2,o=document.createElement("b");o.className="lc-orb";o.textContent="+1";o.style.left=a.x+"px";o.style.top=a.y+"px";w.appendChild(o);if(SF)sfx("coin",{p:1.3});
    var an;try{an=o.animate([{transform:"translate(-50%,-50%) scale(.3)",opacity:0},{transform:"translate(-50%,-50%) translate(0,-46px) scale(1.25)",opacity:1,offset:.3},{transform:"translate(-50%,-50%) translate("+(bx-a.x).toFixed(0)+"px,"+(by-a.y).toFixed(0)+"px) scale(.55)",opacity:1}],{duration:680,easing:"cubic-bezier(.5,0,.6,1)",fill:"forwards"})}catch(e){}
    trail(o,680);setTimeout(function(){o.remove();if(fx)FX.burst({x:bx,y:by},["#FFE08A","#FFFFFF"],10,.5);cb()},680)}
   if(bw&&fresh)setTimeout(function(){bw.querySelector(".lc-rk-b").classList.add("is-fill");
     at(T2+380,function(){w.classList.add("go-on")});setTimeout(function(){orbTo(function(){
      if(!up)barRun(r0.p,r1.p,900,function(){if(SF)sfx("up");if(rkS){rkS.textContent=r1.next?r1.left+" para "+r1.next:"Rango máximo";FX.bump(rkS,"lc-rk-pop")}setTimeout(done,200)});
      else barRun(r0.p,1,1000,function(){
       /* ¡subiste! la barra explota, cambia el nombre (y la insignia) y vuelve a llenarse desde cero */
       if(SF)sfx("premium");if(fx){FX.rain(FX.PARTY,110);FX.buzz([30,40,30]);FX.burst(bw,["#F6B53D","#FFE08A","#FFFFFF","#2F80ED","#8B5CF6"],40,1.4)}
       rbm("joy","cheer");hop(true);w.classList.add("is-shake");setTimeout(function(){w.classList.remove("is-shake")},450);
       var rk=w.querySelector(".lc-rk");rk.classList.add("is-swap");setTimeout(function(){if(hh)hh.textContent=r1.n;var bd=w.querySelector(".lc-rk-bd");if(bd&&typeof pfBadge==="function")bd.innerHTML=pfBadge(r1.i,30);if(rkS)rkS.textContent=r1.next?r1.left+" para "+r1.next:"Rango máximo";rk.classList.remove("is-swap");rk.classList.add("is-new")},260);
       setTimeout(function(){bw.style.setProperty("--v","0");barRun(0,r1.p,650,function(){setTimeout(done,300)})},900)})})},150)},T2);
   else setTimeout(done,T2+200);
   }
  }
  var go=w.querySelector("#lcWinGo");setTimeout(function(){if(typeof uiFocus==="function")uiFocus(go)},400);
  go.onclick=function(){w.classList.remove("on");setTimeout(function(){w.remove()},RM()?0:200);real()};
  function real(){fin2(l)}}
 function finish(){if(!L)return;if(!L.won){L.won=1;reward();return}}
 function fin2(l){var el=l.el;NAV.drop(l.nav);if(l.ctx.resume&&S.lp)delete S.lp[l.id+":"+l.les.id];
  el.classList.remove("on");setTimeout(function(){el.remove()},RM()?0:260);if(L===l)L=null;if(l.onDone)l.onDone()}
 function close(){if(!L)return;if(L.won){var l0=L,w0=l0.el.querySelector(".lc-win");if(w0)w0.remove();fin2(l0);return}NAV.drop(L.nav);var el=L.el;el.classList.remove("on");setTimeout(function(){el.remove()},RM()?0:260);var l=L;L=null;if(l.onClose)l.onClose()}
 /* abre una lección. ctx: {unit, unitName, unitEnd, color, resume} */
 function open(id,les,ctx,onDone,onClose){
  /* una sola lección a la vez: un segundo toque mientras la primera se descarga no abre otra encima */
  if(L&&L.el&&L.el.isConnected)return;
  ctx=ctx||{};var c=byId[id]||{name:"",color:"#3F7DA6"},cards=ctx.v2?v2Cards(id,les,ctx.v2):les.tarjetas.slice();
  if(ctx.unitEnd)cards.push({tipo:"autoevaluacion"});
  var el=document.createElement("div");el.className="lc";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",les.titulo);
  var col=ctx.color||c.color;el.style.setProperty("--c",col);el.style.setProperty("--cd",dk(col,.38));el.style.setProperty("--ct",lum(col)>.62?"#14323F":"#FFFFFF");
  el.innerHTML='<header class="lc-top">'+NAV.btn("x","lcX","Salir de la lección")+'<div class="lc-seg" aria-hidden="true">'+cards.map(function(){return "<i></i>"}).join("")+'</div><span class="lc-combo" role="status"></span></header>'+
   '<div class="lc-body"><div class="lc-wrap"><div class="lc-eb"></div><div class="lc-card"></div><div class="lc-fb" aria-live="polite"></div><div class="lc-buddy" aria-hidden="true"><span class="lc-bq"><svg viewBox="0 0 110 130" aria-hidden="true"><defs><linearGradient id="lqG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0B0"/><stop offset=".25" stop-color="#F7C948"/><stop offset=".5" stop-color="#E9A21E"/><stop offset=".72" stop-color="#FFD866"/><stop offset="1" stop-color="#B8730E"/></linearGradient><radialGradient id="lqD" cx=".38" cy=".32" r=".7"><stop offset="0" stop-color="#FFF6CF"/><stop offset=".35" stop-color="#F7C948"/><stop offset="1" stop-color="#B8730E"/></radialGradient></defs><g class="lq-q"><path d="M28 40C28 20 42 10 57 10C74 10 84 22 84 37C84 52 70 56 63 64C59 69 58 73 58 80" fill="none" stroke="#9A5E0C" stroke-width="26" stroke-linecap="round"/><path d="M28 40C28 20 42 10 57 10C74 10 84 22 84 37C84 52 70 56 63 64C59 69 58 73 58 80" fill="none" stroke="url(#lqG)" stroke-width="21" stroke-linecap="round"/><path d="M34 34C36 23 45 17 56 17" fill="none" stroke="#FFFBE6" stroke-width="5" stroke-linecap="round" opacity=".85"/><path d="M76 30C78 36 77 42 72 47" fill="none" stroke="#FFF3C4" stroke-width="3" stroke-linecap="round" opacity=".6"/><path d="M30 46C33 52 38 53 41 50" fill="none" stroke="#8A520A" stroke-width="2.4" stroke-linecap="round" opacity=".45"/><circle cx="58" cy="108" r="14" fill="#9A5E0C"/><circle cx="58" cy="107" r="12" fill="url(#lqD)"/><ellipse cx="53" cy="102" rx="4" ry="2.6" fill="#FFFBE6" opacity=".85" transform="rotate(-30 53 102)"/></g></svg></span>'+rumboEl()+'</div></div></div>'+
   '<footer class="lc-foot"><div class="lc-footin"><button type="button" class="ui-btn is-block" id="lcGo"></button></div></footer>';
  (document.getElementById("plaza").classList.contains("on")?document.getElementById("plaza"):document.body).appendChild(el);
  var start=0;if(ctx.resume&&S.lp&&S.lp[id+":"+les.id]!=null)start=Math.min(cards.length-1,S.lp[id+":"+les.id]);
  L={id:id,les:les,cards:cards,i:start,el:el,onDone:onDone,onClose:onClose,ctx:ctx,phase:0,ok:0,no:0,cb:0,best:0,was:typeof lessDone==="function"&&lessDone(id,les.id)};L.nav=NAV.push("leccion",close,el);
  el.querySelector("#lcX").onclick=close;
  el.querySelector("#lcGo").onclick=function(){if(!L||this.disabled)return;if(L.phase||!L.check)next();else L.check()};
  if(typeof sfx==="function")sfx("leccion");
  render();requestAnimationFrame(function(){el.classList.add("on")});
 }
 return {open:open,close:close,isOpen:function(){return !!L},types:Object.keys(R),streak:streak};
})();
/* #din: las seis dinámicas nuevas en una lección de muestra, para probarlas sin entrar a una carrera */
function renderDin(){
 var d=document.createElement("div");d.className="din";d.innerHTML='<h1>Dinámicas nuevas</h1><p>Armar, depurar por bloques, encontrar el patrón, repartir un presupuesto, encuadrar y componer. Son de muestra: el contenido real de cada carrera va en su catálogo.</p><button type="button" class="ui-btn is-block" id="dinGo">Probar las seis</button>';
 document.body.appendChild(d);
 function go(){LEC.open("demo",{id:"demo",titulo:CAT.demo.titulo,tarjetas:CAT.demo.tarjetas},{color:"#3F7DA6"},function(){uiToast("Terminaste las seis dinámicas")})}
 d.querySelector("#dinGo").onclick=go;go();
}
