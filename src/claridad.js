/* ================= Claridad: qué carrera te late más, hacia qué área te inclinas y cómo cambia día a día =================
   Cada día calificas del 1 al 5 qué tanto te late cada carrera de tu mapa (S.dia[fecha][id]). Con eso, tu veredicto
   (S.rate) y lo que contestaste al cerrar lecciones (S.tev) se arma el interés de cada carrera.
   v98: ya no es una lista de todas tus carreras. Calificas una carta a la vez (como una baraja) y abajo hay dos gráficas
   que se leen de un vistazo: lo que te late contra lo que no, y hacia qué área te inclinas. */
var CLAR=(function(){
 function hoy(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
 function dias(n){var o=[],d=new Date();for(var i=n-1;i>=0;i--){var x=new Date(d);x.setDate(d.getDate()-i);o.push(x.getFullYear()+"-"+("0"+(x.getMonth()+1)).slice(-2)+"-"+("0"+x.getDate()).slice(-2))}return o}
 /* interés de 0 a 5: lo que dijiste en los últimos días pesa más; si no, tu veredicto o tus respuestas en lecciones */
 function score(id){var D=S.dia||{},v=[],w=0,s=0;dias(14).forEach(function(k,i){var r=D[k]&&D[k][id];if(r){s+=r*(i+1);w+=i+1;v.push(r)}});
  if(w)return s/w;if(S.rate&&S.rate[id]!=null)return S.rate[id]/2;var T=(S.tev||{})[id];if(T){var a=0,n=0;for(var k in T){a+=T[k];n++}if(n)return a/n}return null}
 /* días seguidos (hasta ayer u hoy) en que calificaste al menos una carrera */
 function racha(){var D=S.dia||{},n=0,d=new Date();if(!D[hoy()])d.setDate(d.getDate()-1);
  for(;;){var k=d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);if(D[k]&&Object.keys(D[k]).length){n++;d.setDate(d.getDate()-1)}else break}return n}
 var LAB=["","Nada","Poco","Más o menos","Me late","¡Me encanta!"],COL=["","#E25B45","#F08A4B","#E8B23A","#7DB84A","#2E9E62"];
 function face(n){var m=[0,"M13 25.5q7-6 14 0","M13.5 24.5q6.5-3 13 0","M14 23.5h12","M13.5 22q6.5 4 13 0","M12.5 21q7.5 8 15 0Z"][n];
  return '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="'+COL[n]+'"/><circle cx="20" cy="22" r="18" fill="none"/>'+
   (n===5?'<path d="M12 15.5q2.5-3 5 0M23 15.5q2.5-3 5 0" stroke="#14323F" stroke-width="2.4" fill="none" stroke-linecap="round"/>':'<circle cx="14.5" cy="15.5" r="2.3" fill="#14323F"/><circle cx="25.5" cy="15.5" r="2.3" fill="#14323F"/>')+
   (n===1?'<path d="M11 11l5 2M29 11l-5 2" stroke="#14323F" stroke-width="2" stroke-linecap="round"/>':'')+
   '<path d="'+m+'" stroke="#14323F" stroke-width="2.6" fill="'+(n===5?'#14323F':'none')+'" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
 var SKIP=[];
 function cola(){var hd=(S.dia||{})[hoy()]||{},q=MC().filter(function(c){return !hd[c.id]});
  q.sort(function(a,b){return SKIP.indexOf(a.id)-SKIP.indexOf(b.id)});return q}
 function sym(c,s){return typeof SIMB!=="undefined"&&SIMB.has(c.id)?SIMB.icon(c.id,"a",s):'<span class="cl-ini" style="background:'+c.color+'">'+esc(c.name.charAt(0))+'</span>'}

 /* ---------- la carta del día: una carta a la vez, se desliza a un lado y la siguiente ya está lista ---------- */
 function dkey(d){return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
 /* lo que dijiste la última vez de esa carrera (antes de hoy): así se nota que todo queda registrado */
 function prev(id){var D=S.dia||{},h=hoy(),ks=Object.keys(D).filter(function(k){return k<h&&D[k][id]}).sort();if(!ks.length)return null;var k=ks[ks.length-1];
  var dd=Math.round((new Date(h+"T12:00:00")-new Date(k+"T12:00:00"))/864e5);return {v:D[k][id],d:dd}}
 function hace(d){return d===1?"ayer":d<7?"hace "+d+" días":d<14?"hace una semana":"hace "+Math.round(d/7)+" semanas"}
 function total(){var D=S.dia||{},n=0;for(var k in D)n+=Object.keys(D[k]).length;return n}
 function cardHTML(c,cls){var pv=prev(c.id);
  return '<div class="cl-card2'+(cls?" "+cls:"")+'" style="--c:'+c.color+'" data-id="'+c.id+'"><span class="cl-sym">'+sym(c,96)+'</span><b class="cl-nm">'+esc(c.name)+'</b><small>'+esc(AREAS[c.area].n)+'</small>'+
   '<span class="cl-pv">'+(pv?'La última vez, '+hace(pv.d)+': <i class="cl-mf">'+face(pv.v)+'</i><b>'+LAB[pv.v]+'</b>':'Primera vez que la calificas')+'</span>'+
   '<div class="cl-faces" role="radiogroup" aria-label="Qué tanto te late '+esc(c.name)+'">'+[1,2,3,4,5].map(function(k){return '<button type="button" role="radio" aria-checked="false" data-n="'+k+'" style="--fc:'+COL[k]+';--k:'+k+'" aria-label="'+LAB[k]+'">'+face(k)+'<span>'+LAB[k]+'</span></button>'}).join("")+'</div>'+
   '<button type="button" class="cl-skip">Saltar por ahora</button></div>'}
 function doneHTML(){return '<div class="cl-card2 is-done"><span class="cl-done-rb">'+(typeof rumboEl==="function"?rumboEl("cheer"):'')+'</span><b>¡Calificaste todas!</b><p>Quedó guardado en tu bitácora. Vuelve mañana: así ves si lo que te late cambia con los días.</p></div>'}
 /* la semana: un punto por día; se llena según cuántas carreras calificaste ese día */
 function weekHTML(){var D=S.dia||{},cs=MC().length||1,d=new Date(),o=[],L="DLMMJVS";d.setDate(d.getDate()-6);
  for(var i=0;i<7;i++){var k=dkey(d),n=D[k]?Object.keys(D[k]).length:0;o.push('<span class="cl-wd'+(i===6?' is-hoy':'')+(n?' on':'')+'" style="--f:'+Math.min(1,n/cs).toFixed(2)+'" title="'+n+' calificadas"><i></i><small>'+(i===6?'Hoy':L[d.getDay()])+'</small></span>');d.setDate(d.getDate()+1)}
  return o.join("")}
 function logHTML(){var n=total(),ks=Object.keys(S.dia||{}).filter(function(k){return Object.keys(S.dia[k]).length}).sort();
  return '<div class="cl-log"><div class="cl-week">'+weekHTML()+'</div><div class="cl-lt"><b class="num">'+n+'</b><span>'+(n===1?'calificación guardada':'calificaciones guardadas')+(ks.length?' desde el '+new Date(ks[0]+"T12:00:00").toLocaleDateString("es-MX",{day:"numeric",month:"short"}):'')+'</span><button type="button" class="at-link cl-bit">Ver bitácora</button></div></div>'}
 function rateHTML(){var cs=MC();if(!cs.length)return "";var q=cola(),n=cs.length-q.length,all=!q.length,rc=racha();
  var h='<section class="cl-rate at-in" style="--i:2"><div class="at-sh"><h3>¿Qué tanto te late hoy?</h3>'+(rc>1?'<span class="cl-rc" title="Días seguidos calificando">'+rc+' días seguidos</span>':'')+'</div>'+
   '<div class="cl-day'+(all?' is-all':'')+'"><div class="cl-dbar"><i style="--v:'+(n/cs.length).toFixed(3)+'"></i></div><span>'+(all?'¡Día completo!':'<b>'+n+'</b> de '+cs.length)+'</span></div><div class="cl-deck">';
  if(all)h+=doneHTML();else{q.slice(0,3).reverse().forEach(function(c,i,A){h+=cardHTML(c,A.length-1-i?"is-back b"+(A.length-1-i):"")})}
  return h+'</div>'+logHTML()+'</section>'}
 /* bitácora: el mes en cuadritos (más color = más calificaste) y lo que cambió entre la primera y la última vez */
 function openLog(){var D=S.dia||{},d=new Date(),cells=[],cs=MC().length||1;d.setDate(d.getDate()-27);var pad=(d.getDay()+6)%7;for(var z=0;z<pad;z++)cells.push('<i class="cl-hm-e"></i>');
  for(var i=0;i<28;i++){var k=dkey(d),n=D[k]?Object.keys(D[k]).length:0;cells.push('<i class="'+(n?'on':'')+(i===27?' is-hoy':'')+'" style="--f:'+Math.min(1,n/cs).toFixed(2)+'" title="'+d.toLocaleDateString("es-MX",{day:"numeric",month:"short"})+': '+n+'"></i>');d.setDate(d.getDate()+1)}
  var ch=[];MC().forEach(function(c){var ks=Object.keys(D).filter(function(k){return D[k][c.id]}).sort();if(ks.length<2)return;var a=D[ks[0]][c.id],b=D[ks[ks.length-1]][c.id];if(a!==b)ch.push({c:c,a:a,b:b,d:b-a})});
  ch.sort(function(x,y){return Math.abs(y.d)-Math.abs(x.d)});
  var h='<p class="at-lead">Todo lo que calificas queda guardado aquí, día por día. Llevas <b>'+total()+'</b> calificaciones y una racha de <b>'+racha()+'</b> '+(racha()===1?'día':'días')+'.</p>'+
   '<h3 class="cl-bh">Tus últimas 4 semanas</h3><div class="cl-hm"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span>'+cells.join("")+'</div>'+
   '<h3 class="cl-bh">Lo que cambió</h3>'+(ch.length?'<ul class="cl-ch">'+ch.slice(0,6).map(function(x){return '<li style="--c:'+x.c.color+'"><span class="cl-ic">'+sym(x.c,30)+'</span><b>'+esc(x.c.short||shortName(x.c))+'</b><i class="cl-mf">'+face(x.a)+'</i><span class="cl-arr '+(x.d>0?'up':'dn')+'">'+(x.d>0?'↑':'↓')+'</span><i class="cl-mf">'+face(x.b)+'</i></li>'}).join("")+'</ul>':'<p class="cl-lean">Cuando califiques la misma carrera en días distintos, aquí verás cuáles te laten más y cuáles menos que antes.</p>');
  atSub("Tu bitácora",h,"cl-sub");if(typeof sfx==="function")sfx("pop")}

 /* ---------- las gráficas: pocas y de un vistazo ---------- */
 function chartsHTML(){var cs=MC();if(!cs.length)return "";
  var R=cs.map(function(c){return {c:c,s:score(c.id)}}).filter(function(r){return r.s!=null});
  var h='<section class="cl-charts at-in" style="--i:3"><div class="at-sh"><h3>Lo que te late</h3></div>';
  if(!R.length)return h+'<div class="cl-empty"><svg viewBox="0 0 120 70" aria-hidden="true"><rect x="6" y="40" width="18" height="24" rx="5"/><rect x="34" y="24" width="18" height="40" rx="5"/><rect x="62" y="10" width="18" height="54" rx="5"/><rect x="90" y="30" width="18" height="34" rx="5"/></svg><p>Califica unas cuantas carreras arriba y aquí verás, de un vistazo, cuáles te laten y cuáles no.</p></div></section>';
  var yes=R.filter(function(r){return r.s>=3}).sort(function(a,b){return b.s-a.s}).slice(0,3),no=R.filter(function(r){return r.s<3}).sort(function(a,b){return a.s-b.s}).slice(0,3);
  var row=function(r,i){return '<li style="--c:'+r.c.color+';--v:'+(r.s/5).toFixed(3)+';--k:'+i+'"><span class="cl-ic">'+sym(r.c,30)+'</span><span class="cl-rt"><b>'+esc(r.c.short||shortName(r.c))+'</b><span class="cl-bar2"><i></i></span></span></li>'};
  h+='<div class="cl-two"><div class="cl-yes"><h4><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.3-7-9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.4C19 15.7 12 20 12 20Z" fill="currentColor"/></svg>Te late</h4>'+(yes.length?'<ol>'+yes.map(row).join("")+'</ol>':'<p>Todavía ninguna arriba de «más o menos».</p>')+'</div>'+
   '<div class="cl-no"><h4><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="currentColor"/><path d="M8 15.5q4-3 8 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>No tanto</h4>'+(no.length?'<ol>'+no.map(row).join("")+'</ol>':'<p>Nada en rojo. Todo te late al menos un poco.</p>')+'</div></div>';
  /* dona por área: qué parte de tu interés se va a cada área */
  var A={};R.forEach(function(r){var a=r.c.area;A[a]=A[a]||{s:0,n:0};A[a].s+=r.s;A[a].n++});
  var AL=Object.keys(A).map(function(a){return {a:a,v:A[a].s/A[a].n}}).sort(function(x,y){return y.v-x.v}),T=AL.reduce(function(t,x){return t+x.v},0),off=0,C2=2*Math.PI*40;
  if(AL.length>1){
   h+='<div class="cl-don"><svg viewBox="0 0 100 100" aria-hidden="true">'+AL.map(function(x,i){var L=x.v/T*C2,g=Math.min(2,L*.15),seg='<circle cx="50" cy="50" r="40" pathLength="'+C2.toFixed(2)+'" style="--L:'+(L-g).toFixed(2)+';--o:'+(-off).toFixed(2)+';--k:'+i+';stroke:'+(AREA_COL_FLOW[x.a]||"#3F7DA6")+'"/>';off+=L;return seg}).join("")+'</svg>'+
    '<div class="cl-don-c"><small>Te inclinas a</small><b>'+esc(AREAS[AL[0].a].n.split(" ")[0])+'</b></div>'+
    '<ul class="cl-leg">'+AL.map(function(x){return '<li><i style="background:'+(AREA_COL_FLOW[x.a]||"#3F7DA6")+'"></i>'+esc(AREAS[x.a].n)+'<b class="num">'+Math.round(x.v/T*100)+'%</b></li>'}).join("")+'</ul></div>'}
  else h+='<p class="cl-lean">Por ahora todo lo que calificaste es de <b>'+esc(AREAS[AL[0].a].n)+'</b>. Califica carreras de otras áreas para comparar.</p>';
  return h+'</section>'}

 function fill(v){var a=v.querySelector("#clRate"),b=v.querySelector("#clCharts");if(a)a.innerHTML=rateHTML();if(b)b.innerHTML=chartsHTML();bind(v)}
 function inject(){var v=$("#v-atlas");if(!v||!v.querySelector("#clRate"))return;fill(v);var rb=v.querySelector(".cl-done-rb .rb");if(rb&&typeof wireRumbo==="function")wireRumbo(rb)}
 /* después de calificar no se vuelve a dibujar la sección: la carta se va de lado, la de atrás pasa al frente y se pone
    una nueva al fondo; la barra, la semana y las gráficas se actualizan en su lugar, sin volver a animarse */
 var chT=0;
 function charts(v){clearTimeout(chT);chT=setTimeout(function(){var b=v.querySelector("#clCharts");if(!b)return;b.innerHTML=chartsHTML();b.classList.add("is-quiet")},420)}
 function status(v){var cs=MC(),q=cola(),n=cs.length-q.length,all=!q.length,r=v.querySelector(".cl-rate");if(!r)return;
  var d=r.querySelector(".cl-day");d.classList.toggle("is-all",all);d.querySelector(".cl-dbar i").style.setProperty("--v",(n/cs.length).toFixed(3));d.querySelector("span").innerHTML=all?'¡Día completo!':'<b>'+n+'</b> de '+cs.length;
  var w=r.querySelector(".cl-week");if(w)w.innerHTML=weekHTML();var lt=r.querySelector(".cl-lt b");if(lt)lt.textContent=total();
  var rc=racha(),rp=r.querySelector(".cl-rc");if(rc>1){if(!rp){rp=document.createElement("span");rp.className="cl-rc";r.querySelector(".at-sh").appendChild(rp)}rp.textContent=rc+" días seguidos"}}
 function chip(deck,txt,up){var c=document.createElement("span");c.className="cl-saved"+(up===1?" up":up===-1?" dn":"");c.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'+txt;deck.appendChild(c);setTimeout(function(){c.remove()},RM()?1400:1500)}
 function advance(v,card,dir){var deck=card.parentNode;card.classList.remove("is-back","b1","b2");card.style.setProperty("--fx",dir);card.classList.add("is-out");if(!dir)card.classList.add("is-skip");card.setAttribute("aria-hidden","true");
  setTimeout(function(){card.remove()},RM()?0:420);
  var q=cola();
  /* las de atrás suben un lugar y al fondo entra la que sigue */
  var backs=[].slice.call(deck.querySelectorAll(".cl-card2.is-back"));
  backs.forEach(function(b){if(b.classList.contains("b1")){b.classList.remove("is-back","b1");b.classList.add("is-in")}else{b.classList.remove("b2");b.classList.add("b1")}});
  var shown=[].slice.call(deck.querySelectorAll(".cl-card2:not(.is-out)")).map(function(x){return x.getAttribute("data-id")}),nx=q.filter(function(c){return shown.indexOf(c.id)<0})[0];
  if(nx&&shown.length<3){var t=document.createElement("div");t.innerHTML=cardHTML(nx,"is-back b"+(shown.length));deck.insertBefore(t.firstChild,deck.firstChild)}
  if(!q.length&&!deck.querySelector(".cl-card2:not(.is-out)")){var t2=document.createElement("div");t2.innerHTML=doneHTML();var dn=t2.firstChild;dn.classList.add("is-in");deck.appendChild(dn);
   var rb=dn.querySelector(".rb");if(rb&&typeof wireRumbo==="function"){wireRumbo(rb);if(typeof mood==="function")mood(rb,"happy","jump")}
   var dd=v.querySelector(".cl-day");if(typeof FX!=="undefined"){FX.rain(FX.PARTY,60);FX.buzz([20,30,20]);if(dd)FX.bump(dd,"cl-win")}if(typeof sfx==="function")setTimeout(function(){sfx("win")},180)}
  status(v);charts(v);bindTop(v)}
 function bindTop(v){var card=v.querySelector(".cl-card2[data-id]:not(.is-back):not(.is-out)");if(!card||card._b)return;card._b=1;var id=card.getAttribute("data-id"),q=cola();
  var sk=card.querySelector(".cl-skip");if(sk&&q.length<2)sk.hidden=true;
  each(card.querySelectorAll(".cl-faces button"),function(b){b.onclick=function(){if(card.classList.contains("is-out"))return;var n=+b.getAttribute("data-n"),k=hoy(),c=byId[id],pv=prev(id);
   S.dia=S.dia||{};S.dia[k]=S.dia[k]||{};S.dia[k][id]=n;save();SKIP=SKIP.filter(function(x){return x!==id});
   b.setAttribute("aria-checked","true");b.classList.add("on");
   if(typeof FX!=="undefined"){FX.burst(b,[COL[n],c?c.color:"#F6B53D","#FFFFFF"],6+n*3,.6+n*.08);FX.buzz(6+n*2)}
   if(typeof sfx==="function"){/* cada carita su nota (sube como escala): de «Nada» grave a «¡Me encanta!» aguda, y la mejor lleva un tintineo extra */sfx("note",{p:[1,.75,.84,1,1.12,1.33][n]||1});if(n===5)setTimeout(function(){sfx("coin",{p:1.2})},110);setTimeout(function(){sfx("swipe")},160)}
   chip(card.parentNode,pv?(pv.v===n?'Guardado · igual que '+hace(pv.d):'Guardado · '+(n>pv.v?'subió':'bajó')+' desde '+hace(pv.d)):'Guardado en tu bitácora',pv?(n>pv.v?1:n<pv.v?-1:0):0);
   advance(v,card,n>=3?1:-1)}});
  if(sk)sk.onclick=function(){if(card.classList.contains("is-out"))return;SKIP=SKIP.filter(function(x){return x!==id}).concat([id]);if(typeof sfx==="function")sfx("swipe");advance(v,card,0)}}
 function bind(v){bindTop(v);var bt=v.querySelector(".cl-bit");if(bt)bt.onclick=openLog}
 return {inject:inject,score:score}})();
(function(){var _ra=renderAtlas;renderAtlas=function(){_ra();try{CLAR.inject()}catch(e){if(window.console)console.error(e)}}})();
