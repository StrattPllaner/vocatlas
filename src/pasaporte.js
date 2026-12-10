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


/* ================= el pasaporte (v2026-12, remodelación completa) =================
   Una pregunta por pantalla, con mucho aire: arriba el avance y Rumbo con una frase; al centro la pregunta en grande
   y controles sobrios. El pasaporte es una tarjeta de documento que se llena mientras contestas: a un lado en pantallas
   anchas y como cierre en el celular. Al final cae un solo sello, «Listo para zarpar», y se pasa a la meta.
   Guarda en los mismos campos de siempre: S.nick, S.grado, S.edad, S.edo y S.edoGo (solo MOR y CMX). */
var PAS=(function(){
 var PG=[
  {k:"n",t:"Apodo",q:"¿Cómo te llamo?",h:"Puede ser tu nombre o un apodo. Así te va a decir Rumbo.",req:1},
  {k:"g",t:"Grado",q:"¿En qué grado vas?",h:"Con esto te propongo una meta a tu medida.",req:1},
  {k:"a",t:"Edad",q:"¿Cuántos años tienes?",h:"Es opcional y no se comparte con nadie."},
  {k:"e",t:"Estado",q:"¿En qué estado vives?",h:"Para mostrarte escuelas cerca de ti."},
  {k:"v",t:"Estudiar",q:"¿Dónde te gustaría estudiar?",h:"Por ahora tenemos escuelas de estos dos. Puedes elegir los dos."}
 ];
 var PREPA=[["p1","1.º"],["p2","2.º"],["p3","3.º"]];
 var OTROS=[["sec3","3.º de secundaria"],["fin","Ya terminé la prepa"],["uni","Ya estoy en la universidad"],["otro","Otro"]];
 var AGES=[12,13,14,15,16,17,18,19,20,21,22];
 var cur=-1,ed=false,busy=false,closing=false,MX=null;
 function $p(s){return document.querySelector(s)}
 function off(){try{return localStorage.getItem("vocatlas_pas_fx")==="0"}catch(e){return false}}
 function rm(){return (typeof RM==="function"&&RM())||off()}
 function sf(k){if(typeof sfx==="function")try{sfx(k)}catch(e){}}
 function talk(t,m,a){if(typeof say==="function")try{say(t,m||"happy",a)}catch(e){}}
 function nk(){return nickOk(S.nick)?S.nick:""}
 function edoTxt(){var e=edoById(S.edo);return e?(e.id==="CMX"?"CDMX":e.n):S.edo===EDO_NONE?"Fuera de México":""}
 function edadTxt(){return typeof S.edad==="number"?(S.edad>=22?"22 o más":S.edad+" años"):S.edad==="no"?"Prefiero no decirlo":""}
 function gradoTxt(){return S.grado==="otro"?"Otro grado":S.grado?gradoName(S.grado):""}
 function goTxt(){return (S.edoGo||[]).filter(edoOk).map(function(id){return id==="CMX"?"CDMX":"Morelos"}).join(" y ")}
 function done(i){var k=PG[i].k;return k==="n"?!!nk():k==="g"?!!S.grado:k==="a"?S.edad!=null&&S.edad!=="":k==="e"?!!S.edo:(S.edoGo||[]).length>0}
 function ready(){return done(0)&&done(1)}
 function nextOpen(from){for(var i=from+1;i<PG.length;i++)if(!done(i))return i;for(var j=0;j<PG.length;j++)if(!done(j)&&PG[j].req)return j;return PG.length}
 var CHK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4L18 8"/></svg>';

 /* franja de cielo con Rumbo platicando: la sigue usando la meta */
 function hero(t){return '<div class="hb" aria-live="polite"><i class="hb-cl hb-c1"></i><i class="hb-cl hb-c2"></i><i class="hb-cl hb-c3"></i><i class="hb-sea"></i>'+
  '<span class="hb-rb"><i class="hb-isle"></i>'+(typeof rumboEl==="function"?rumboEl("idle"):'')+'</span><p class="hb-say">'+t+'</p></div>'}
 function wire(){var rb=document.querySelector("#flBody .hb-rb .rb");if(rb&&typeof wireRumbo==="function")try{wireRumbo(rb)}catch(e){}}
 function rbm(m,a){var rb=document.querySelector("#flBody .hb-rb .rb");if(rb&&typeof mood==="function")try{mood(rb,m,a)}catch(e){}}

 /* ---------- armazón ---------- */
 function prog(){return PG.map(function(x,i){var d=done(i);return '<button type="button" class="ps-seg'+(d?' is-done':'')+(i===cur?' is-cur':'')+'" data-p="'+i+'" aria-label="'+x.t+(d?', contestada':x.req?', falta':', opcional')+'"'+(i===cur?' aria-current="step"':'')+'><i></i></button>'}).join("")}
 function shell(edit){
  ed=!!edit;cur=-1;closing=false;
  var hi=ed?'Cambia lo que quieras.':nk()?'¡Hola otra vez, '+esc(nk())+'!':'¡Hola! Soy Rumbo. Armemos tu pasaporte.';
  return '<div class="ps" id="ps">'+
   '<div class="ps-main">'+
    '<div class="ps-bar"><div class="ps-prog" id="psProg" role="group" aria-label="Preguntas del pasaporte">'+prog()+'</div><span class="ps-cnt" id="psCnt" aria-hidden="true"></span></div>'+
    '<div class="ps-rumbo"><span class="hb-rb ps-av">'+(typeof rumboEl==="function"?rumboEl("idle"):'')+'</span><p class="hb-say ps-say" aria-live="polite">'+hi+'</p></div>'+
    '<section class="ps-stage" id="psStage" aria-labelledby="pgQ"></section>'+
    '<p class="ps-meta"><span>'+(typeof LOCK!=="undefined"?LOCK:'')+'Se guarda solo en este dispositivo.</span><button type="button" class="ps-fx" id="pgFx" aria-pressed="'+off()+'">Sin animaciones</button></p>'+
   '</div>'+
   '<aside class="ps-side" aria-label="Tu pasaporte">'+card()+'</aside>'+
  '</div>';
 }

 /* ---------- la tarjeta del pasaporte ---------- */
 function card(){
  var row=function(p,lab,id){return '<button type="button" class="pc-f" data-p="'+p+'"><span class="pc-l">'+lab+'</span><span class="pc-v" id="'+id+'"></span></button>'};
  return '<div class="pc" id="pc">'+
   '<div class="pc-top"><svg class="pc-emb" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13"/><path d="M16 5.5l3 10.5h-6z"/><path d="M16 26.5l-3-10.5h6z" opacity=".5"/></svg><span>Pasaporte de explorador</span><b>Vocatlas</b></div>'+
   '<div class="pc-body"><span class="pc-ph" aria-hidden="true">'+(typeof rumboEl==="function"?rumboEl("happy"):'')+'</span>'+
    '<div class="pc-id">'+row(0,"Nombre","pcN").replace('class="pc-f"','class="pc-f pc-nm"')+
    '<div class="pc-grid">'+row(1,"Grado","pcG")+row(2,"Edad","pcA")+row(3,"Vive en","pcE")+row(4,"Quiere estudiar en","pcV")+'</div></div></div>'+
   '<div class="pc-mrz" id="pcM" aria-hidden="true"></div>'+
   '<span class="pc-stamp" id="pcS" aria-hidden="true"><b>Listo para</b><b>zarpar</b></span>'+
  '</div>'}
 function mrz(){var n=(nk()||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z]/g,"<");
  var a=("P<VOCATLAS<<"+n+"<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<").slice(0,36),b=((S.grado||"").toUpperCase()+"<<"+(typeof S.edad==="number"?S.edad:"")+"<<"+(S.edo&&S.edo!==EDO_NONE?S.edo:"")+"<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<").slice(0,36);return a.replace(/</g,"&lt;")+"<br>"+b.replace(/</g,"&lt;")}
 function setV(id,t,anim){var e=document.getElementById(id);if(!e)return;var v=t||"—";if(e.textContent===v)return;e.textContent=v;e.classList.toggle("is-empty",!t);
  if(anim&&!rm()){e.classList.remove("pc-new");void e.offsetWidth;e.classList.add("pc-new")}}
 function fill(anim){setV("pcN",nk(),anim);setV("pcG",gradoTxt(),anim);setV("pcA",edadTxt(),anim);setV("pcE",edoTxt(),anim);setV("pcV",goTxt(),anim);
  var m=$p("#pcM");if(m)m.innerHTML=mrz();var st=$p("#pcS");if(st)st.classList.toggle("still",ready()&&cur>=PG.length&&!closing)}

 /* ---------- cada pregunta ---------- */
 function head(i){return '<p class="ps-ey">Pasaporte'+(PG[i].req?'':' · <span>opcional</span>')+'</p><h2 class="ps-q fl-focus" id="pgQ" tabindex="-1">'+PG[i].q+'</h2><p class="ps-h">'+PG[i].h+'</p>'}
 function opt(g,label,cls){return '<button type="button" role="radio" class="ps-o'+(cls?' '+cls:'')+'" data-g="'+g+'" aria-checked="'+(S.grado===g)+'"><span>'+label+'</span><i class="ps-ck" aria-hidden="true">'+CHK+'</i></button>'}
 function page(i){
  if(!PG[i])return summary();var k=PG[i].k;
  if(k==="n")return head(i)+'<div class="ps-ctl"><label class="sr" for="pgNick">Tu nombre o apodo</label><input id="pgNick" class="ps-in" type="text" maxlength="20" autocomplete="nickname" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="next" placeholder="Tu apodo" value="'+esc(S.nick||"")+'"><p class="ps-err" id="pgErr" aria-live="polite"></p></div>';
  if(k==="g")return head(i)+'<div class="ps-ctl" role="radiogroup" aria-labelledby="pgQ">'+
   '<p class="ps-gl" id="psGp">Preparatoria</p><div class="ps-tri">'+PREPA.map(function(t){return '<button type="button" role="radio" class="ps-o ps-big" data-g="'+t[0]+'" aria-checked="'+(S.grado===t[0])+'" aria-label="'+t[1]+' de prepa"><b>'+t[1]+'</b><small>de prepa</small><i class="ps-ck" aria-hidden="true">'+CHK+'</i></button>'}).join("")+'</div>'+
   '<p class="ps-gl">Otro momento</p><div class="ps-list">'+OTROS.map(function(t){return opt(t[0],t[1])}).join("")+'</div></div>';
  if(k==="a")return head(i)+'<div class="ps-ctl"><div class="ps-ages" role="radiogroup" aria-labelledby="pgQ">'+AGES.map(function(n){var on=typeof S.edad==="number"&&Math.min(22,S.edad)===n;return '<button type="button" role="radio" class="ps-o ps-age" data-a="'+n+'" aria-checked="'+on+'" aria-label="'+(n===22?'22 años o más':n+' años')+'">'+(n===22?'22+':n)+'</button>'}).join("")+'</div>'+
   '<button type="button" class="ps-link" id="pgNoAge" aria-pressed="'+(S.edad==="no")+'">Prefiero no decirlo</button></div>';
  if(k==="e")return head(i)+'<div class="ps-ctl"><div class="ps-duo">'+EDO2.map(function(e){return '<button type="button" class="ps-o ps-card" data-id="'+e.id+'" aria-pressed="'+(S.edo===e.id)+'"><span><b>'+(e.id==="CMX"?"Ciudad de México":e.n)+'</b><small>Con escuelas en Vocatlas</small></span><i class="ps-ck" aria-hidden="true">'+CHK+'</i></button>'}).join("")+'</div>'+
   '<div class="ps-find"><label class="ps-gl" for="mxQ">¿Vives en otro estado?</label><input id="mxQ" class="ps-in ps-sm" type="search" placeholder="Escribe tu estado" autocomplete="off" aria-controls="mxL"><div class="ps-res" id="mxL" role="group" aria-label="Estados"></div></div>'+
   mapHTML("live")+'<button type="button" class="ps-link" id="pgAbroad" aria-pressed="'+(S.edo===EDO_NONE)+'">Vivo fuera de México</button></div>';
  if(k==="v")return head(i)+'<div class="ps-ctl"><div class="ps-duo" role="group" aria-labelledby="pgQ">'+EDO2.map(function(e){return '<button type="button" class="ps-o ps-card" data-go="'+e.id+'" aria-pressed="'+((S.edoGo||[]).indexOf(e.id)>-1)+'"><span><b>'+(e.id==="CMX"?"Ciudad de México":e.n)+'</b><small>'+(S.edo===e.id?'Donde vives':'Escuelas públicas y privadas')+'</small></span><i class="ps-ck" aria-hidden="true">'+CHK+'</i></button>'}).join("")+'</div></div>';
  return summary();
 }
 function summary(){var r=ready();
  return '<p class="ps-ey">Pasaporte</p><h2 class="ps-q fl-focus" id="pgQ" tabindex="-1">'+(r?(ed?'Tu pasaporte':'Tu pasaporte está listo'):'Te falta poquito')+'</h2>'+
   '<p class="ps-h">'+(r?'Revisa tus datos. Toca cualquiera para cambiarlo.':(!done(0)&&!done(1)?'Faltan tu apodo y tu grado.':!done(0)?'Falta tu apodo.':'Falta tu grado.'))+'</p><div class="ps-sum-slot" id="psSum"></div>'}

 /* ---------- mapa de México (Natural Earth, dominio público): se ve tranquilo y refleja lo que eliges ---------- */
 function geo(){return typeof CAT!=="undefined"&&CAT.mx?CAT.mx:null}
 function mapHTML(mode){var G=geo();if(!G)return '';
  var ps=Object.keys(G.e).map(function(id){return '<path class="mx-e'+(edoOk(id)?' is-ok':'')+'" data-id="'+id+'" d="'+G.e[id].d+'"/>'}).join("");
  return '<div class="ps-map" id="mx" data-mode="'+mode+'" style="aspect-ratio:'+G.w+'/'+G.h+'"><svg class="mx-svg" viewBox="0 0 '+G.w+' '+G.h+'" aria-hidden="true"><g class="mx-g">'+ps+'</g></svg>'+
   '<button type="button" class="ps-all" hidden>Ver todo el país</button><span class="ps-src">Mapa: Natural Earth</span></div>'}
 function vbFit(b,minW){var G=geo(),A=G.w/G.h,cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,w=Math.max((b[2]-b[0])*2.6,minW||170),h=Math.max((b[3]-b[1])*2.6,w/A);w=h*A;
  if(w>G.w){w=G.w;h=G.h}return [cx-w/2,cy-h/2,w,h]}
 function mxMount(){var el=$p("#mx");if(!el)return;var G=geo(),svg=el.querySelector(".mx-svg");
  MX={el:el,svg:svg,vb:[0,0,G.w,G.h],raf:0};
  if(S.edo&&G.e[S.edo]){setVB(vbFit(G.e[S.edo].b));lift(S.edo);el.querySelector(".ps-all").hidden=false}
  svg.addEventListener("click",function(e){var id=hit(e);if(id)pickEdo(id)});
  var all=el.querySelector(".ps-all");all.onclick=function(){all.hidden=true;camTo([0,0,G.w,G.h])}}
 function setVB(v){MX.vb=v;MX.svg.setAttribute("viewBox",v.map(function(x){return x.toFixed(2)}).join(" "))}
 function k(){return MX.vb[2]/Math.max(1,MX.svg.clientWidth)}
 /* CDMX y Morelos miden unos cuantos píxeles: cerca de ellos gana el más cercano */
 function hit(e){var G=geo(),p=MX.svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;var q=p.matrixTransform(MX.svg.getScreenCTM().inverse()),R=22*k(),best=null,bd=1e9;
  EDO2.forEach(function(x){var c=G.e[x.id].c,d=Math.hypot(q.x-c[0],q.y-c[1]);if(d<R&&d<bd){bd=d;best=x.id}});
  if(best)return best;var t=e.target.closest&&e.target.closest("[data-id]");return t?t.getAttribute("data-id"):null}
 function camTo(v,cb){var a=MX.vb.slice();if(rm()){setVB(v);cb&&cb();return}cancelAnimationFrame(MX.raf);var t0=performance.now(),D=680,m=MX;
  (function f(now){if(MX!==m)return;var t=Math.min(1,(now-t0)/D),e=1-Math.pow(1-t,3);setVB(a.map(function(x,i){return x+(v[i]-x)*e}));if(t<1)MX.raf=requestAnimationFrame(f);else cb&&cb()})(t0)}
 function lift(id){var g=MX.svg.querySelector(".mx-g");each(g.querySelectorAll(".mx-e.on"),function(p){p.classList.remove("on")});
  var p=g.querySelector('[data-id="'+id+'"]');if(!p)return;g.appendChild(p);p.classList.add("on");MX.el.classList.add("pick")}

 /* ---------- respuestas ---------- */
 function mark(sel,attr,val){each(document.querySelectorAll(sel),function(b){b.setAttribute(attr,String(val(b)))})}
 function pickEdo(id){
  if(busy)return;var e=edoById(id);if(!e)return;busy=true;
  S.edo=id;save();fill(true);progUpd();
  mark(".ps-card[data-id]","aria-pressed",function(b){return b.getAttribute("data-id")===id});
  mark("#mxL [data-id]","aria-pressed",function(b){return b.getAttribute("data-id")===id});
  var ab=$p("#pgAbroad");if(ab)ab.setAttribute("aria-pressed","false");
  if(MX&&geo().e[id]){lift(id);camTo(vbFit(geo().e[id].b));MX.el.querySelector(".ps-all").hidden=false}
  sf("pop");FX.buzz(8);
  talk(edoOk(id)?"¡"+(id==="CMX"?"La CDMX":e.n)+"! Ahí tengo escuelas.":"Todavía no tengo escuelas de "+e.n+", pero ya vienen.",edoOk(id)?"happy":"idle",edoOk(id)?"tilt":null);
  setTimeout(function(){busy=false;if(cur===3)advance(3,0)},rm()?300:900)}
 function toggleGo(id){if(!edoOk(id))return;var g=(S.edoGo||[]).slice(),i=g.indexOf(id);if(i>-1)g.splice(i,1);else g.push(id);S.edoGo=g;save();
  var on=i<0;mark('.ps-card[data-go="'+id+'"]',"aria-pressed",function(){return on});fill(true);progUpd();foot();
  if(on){sf("pop");FX.buzz(8);talk((id==="CMX"?"CDMX":"Morelos")+", anotado.","happy","tilt")}else talk("Quitado.","idle")}
 function listFill(q){var L=$p("#mxL");if(!L)return;if(!q){L.innerHTML="";return}var r=edoSearch(q).slice(0,5);
  L.innerHTML=r.map(function(e){return '<button type="button" class="ps-r" data-id="'+e.id+'" aria-pressed="'+(S.edo===e.id)+'">'+esc(e.n)+(edoOk(e.id)?'<small>con escuelas</small>':'')+'</button>'}).join("")||'<p class="ps-none">No encontré ese estado.</p>';
  each(L.querySelectorAll("[data-id]"),function(b){b.onclick=function(){pickEdo(b.getAttribute("data-id"))}})}

 /* ---------- cambio de pregunta: la nueva entra desde el lado hacia el que vas ---------- */
 function progUpd(){var P=$p("#psProg");if(P){P.innerHTML=prog();bindProg()}var c=$p("#psCnt");if(c)c.textContent=cur<PG.length?(cur+1)+" de "+PG.length:"Listo"}
 function show(i,dir){
  var st=$p("#psStage"),ps=$p("#ps");if(!st)return;MX&&cancelAnimationFrame(MX.raf);MX=null;
  var first=cur<0;cur=i;progUpd();
  /* la tarjeta vuelve a su lugar antes de rehacer el escenario (si no, se borra con él) */
  var pc0=$p("#pc"),sd0=$p(".ps-side");if(pc0&&sd0&&pc0.parentNode!==sd0)sd0.appendChild(pc0);
  st.innerHTML=page(i);ps.classList.toggle("is-sum",i>=PG.length);
  /* en el resumen del celular la tarjeta entra al escenario; en pantallas anchas se queda a un lado */
  var side=$p(".ps-side"),slot=$p("#psSum"),pc=$p("#pc");
  if(slot&&pc&&!matchMedia("(min-width:900px)").matches)slot.appendChild(pc);else if(side&&pc&&pc.parentNode!==side)side.appendChild(pc);
  bindPage(i);fill(false);foot();
  if(!first&&!rm())st.animate([{opacity:0,transform:"translateX("+(dir<0?-28:28)+"px)"},{opacity:1,transform:"none"}],{duration:340,easing:"cubic-bezier(.22,.8,.2,1)"});
  var f=i===0?$p("#pgNick"):$p("#pgQ");if(f&&!first)setTimeout(function(){try{f.focus({preventScroll:true})}catch(e){}},rm()?0:200);
  var mn=$p("#flMain");if(mn&&!first)mn.scrollTop=0;
  talkFor(i,first)}
 function talkFor(i,first){var n=nk();
  if(i===0)return first?null:talk(n?"¿Cambiamos tu apodo?":"¿Cómo te llamo?","idle","look");
  if(i===1)return talk(n?"Mucho gusto, "+n+". ¿En qué grado vas?":"¿En qué grado vas?","happy","look");
  if(i===2)return talk("¿Y cuántos años tienes?","idle","tilt");
  if(i===3)return talk("¿Desde dónde exploras?","think","look");
  if(i===4)return talk("¿Dónde te ves estudiando?","idle","look");
  return talk(ready()?"Todo en orden. ¿Zarpamos?":"Nos falta poquito.",ready()?"happy":"think",ready()?"jump":null)}
 function advance(from,d){var n=nextOpen(from);setTimeout(function(){if(cur===from&&!closing)show(n,1)},rm()?120:(d==null?420:d))}

 function bindPage(i){
  var k=PG[i]?PG[i].k:"s";busy=false;
  if(k==="n"){var inp=$p("#pgNick");
   inp.addEventListener("input",function(){S.nick=inp.value.replace(/\s+/g," ").trim().slice(0,20);save();setV("pcN",nk(),false);var m=$p("#pcM");if(m)m.innerHTML=mrz();if(nickOk(S.nick))$p("#pgErr").textContent="";progUpd()});
   inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();go()}});
   if(!nk())setTimeout(function(){try{inp.focus({preventScroll:true})}catch(e){}},rm()?0:320)}
  if(k==="g")each(document.querySelectorAll(".ps-o[data-g]"),function(b){b.onclick=function(){
   if(busy)return;var g=b.getAttribute("data-g");S.grado=g;save();mark(".ps-o[data-g]","aria-checked",function(o){return o===b});fill(true);progUpd();foot();
   sf("pop");FX.buzz(8);talk(typeof GMSG!=="undefined"&&GMSG[g]?GMSG[g]:"Anotado.","happy","tilt");advance(1)}});
  if(k==="a"){each(document.querySelectorAll(".ps-age"),function(b){b.onclick=function(){if(busy)return;S.edad=+b.getAttribute("data-a");save();
    mark(".ps-age","aria-checked",function(o){return o===b});$p("#pgNoAge").setAttribute("aria-pressed","false");fill(true);progUpd();foot();sf("pop");FX.buzz(8);talk(ageLine(S.edad),"happy","tilt");advance(2)}});
   $p("#pgNoAge").onclick=function(){S.edad="no";save();this.setAttribute("aria-pressed","true");mark(".ps-age","aria-checked",function(){return false});fill(true);progUpd();foot();talk("Sin problema.","happy","tilt");advance(2)}}
  if(k==="e"){mxMount();each(document.querySelectorAll(".ps-card[data-id]"),function(b){b.onclick=function(){pickEdo(b.getAttribute("data-id"))}});
   var q=$p("#mxQ");q.addEventListener("input",function(){listFill(q.value)});
   q.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();var b=$p("#mxL [data-id]");if(b)b.click()}});
   $p("#pgAbroad").onclick=function(){S.edo=EDO_NONE;save();this.setAttribute("aria-pressed","true");mark(".ps-card[data-id]","aria-pressed",function(){return false});fill(true);progUpd();talk("¡Bienvenido desde lejos! Igual te acompaño.","happy","tilt");advance(3)}}
  if(k==="v"){if(!(S.edoGo||[]).length&&edoOk(S.edo)){S.edoGo=[S.edo];save();mark('.ps-card[data-go="'+S.edo+'"]',"aria-pressed",function(){return true});fill(false);progUpd()}
   each(document.querySelectorAll(".ps-card[data-go]"),function(b){b.onclick=function(){toggleGo(b.getAttribute("data-go"))}})}
 }
 function ageLine(a){return a<=14?"¡Empiezas temprano, qué bien!":a<=17?"Buena edad para explorar.":"Nunca es tarde para elegir bien."}

 /* ---------- botones de abajo ---------- */
 function foot(){
  var b=$p("#fGo"),sk=$p("#pgSkip"),n=$p("#fNeed");if(!b)return;var i=cur,lab="Seguir",vis=true,skip=false;
  if(i===1)vis=!!S.grado;
  else if(i===2){vis=S.edad!=null&&S.edad!=="";skip=!vis}
  else if(i===3){vis=!!S.edo;skip=!vis}
  else if(i===4){lab=(S.edoGo||[]).length?"Seguir":"Dejarlo para después"}
  else if(i>=PG.length){lab=ready()?(ed?"Guardar y seguir":"Listo, a zarpar"):"Completar"}
  b.hidden=!vis;b.firstChild&&b.firstChild.nodeType===3?b.firstChild.nodeValue=lab:b.insertBefore(document.createTextNode(lab),b.firstChild);
  b.classList.toggle("go-ready",i>=PG.length&&ready());b.setAttribute("aria-disabled","false");
  if(sk)sk.hidden=!skip;if(n)n.textContent="";
 }
 function go(){
  if(busy||closing)return;var i=cur;
  if(i===0){var e=$p("#pgErr");if(!nk()){e.textContent=(S.nick||"").trim()?"Usa al menos una letra, porfa.":"Escribe cómo quieres que te llame.";sf("err");if(!rm())restart($p("#pgNick"),"shake");$p("#pgNick").focus();return}
   try{$p("#pgNick").blur()}catch(x){}sf("ok");fill(true);show(nextOpen(0),1);return}
  if(i<PG.length){show(nextOpen(i),1);return}
  if(!ready()){show(done(0)?1:0,-1);return}
  finish()}
 /* ---------- cierre: un solo sello sobre la tarjeta y a la meta ---------- */
 function finish(){
  if(closing)return;closing=true;var n=nk(),st=$p("#pcS"),pc=$p("#pc");
  function next(){if(typeof goStep==="function")goStep("metas",1)}
  if(rm()||!st){if(st)st.classList.add("still");talk("¡Listo para zarpar, "+n+"!","happy","jump");sf("win");setTimeout(next,700);return}
  try{pc.scrollIntoView({block:"center",behavior:"smooth"})}catch(e){}
  st.classList.remove("still");void st.offsetWidth;st.classList.add("on");
  setTimeout(function(){sf("stamp");FX.buzz([20,30,16]);pc.classList.add("thud");FX.burst(st,["#E8603C","#F2B544","#FFFBF2"],16,.8);talk("¡Listo para zarpar, "+n+"!","happy","jump");rbm("happy","jump")},260);
  setTimeout(next,1500)}
 function bindProg(){each(document.querySelectorAll(".ps-seg"),function(t){t.onclick=function(){var i=+t.getAttribute("data-p");if(i!==cur&&!closing){busy=false;show(i,i<cur?-1:1)}}})}
 function bindCard(){each(document.querySelectorAll("#pc .pc-f"),function(t){t.onclick=function(){var i=+t.getAttribute("data-p");if(!closing&&i!==cur){busy=false;show(i,-1)}}})}
 function start(){
  wire();busy=false;
  var f0=$p("#fGo");if(f0)f0.onclick=go;
  var sk=$p("#pgSkip");if(sk)sk.onclick=function(){if(!busy)show(nextOpen(cur),1)};
  var fx=$p("#pgFx");if(fx)fx.onclick=function(){var v=!off();try{localStorage.setItem("vocatlas_pas_fx",v?"0":"1")}catch(e){}fx.setAttribute("aria-pressed",String(v))};
  bindCard();
  /* si cambia el ancho (girar la tableta), la tarjeta se va a donde toca */
  if(!start.mq&&window.matchMedia){start.mq=matchMedia("(min-width:900px)");var re=function(){if(document.getElementById("ps"))show(cur,0)};if(start.mq.addEventListener)start.mq.addEventListener("change",re)}
  /* quien ya tiene datos ve su pasaporte lleno; quien empieza, la primera pregunta sin contestar */
  show(ready()?PG.length:nextOpen(-1),1);
 }
 function drop(){MX&&cancelAnimationFrame(MX.raf);MX=null;closing=false;busy=false}
 return {shell:shell,start:start,drop:drop,hero:hero,wire:wire,show:function(i){show(i,1)}};
})();
