/* ================= navegación: un solo botón de regresar y un historial propio =================
   Ver docs/PLAN-NAVEGACION.md (trabajo 3).
   · NAV.btn(tipo,id,texto) da el único botón de regresar ("back") o de cerrar ("x") de la app.
   · Cada capa que se abre encima (la isla de una carrera, una lección, el test, una hoja, una subpantalla) se anota con
     NAV.push(nombre, cerrar, el) y se quita con NAV.drop(entrada) cuando se cierra sola.
   · El navegador solo guarda UNA entrada «guardia» encima de la app. Cualquier atrás (el del navegador, el de Android o el gesto
     de la orilla) la consume; aquí se cierra lo de hasta arriba y la guardia se vuelve a poner. Así el historial nunca se
     desfasa de lo que se ve, y atrás nunca saca de la app por accidente: en el mapa, sin nada abierto, pide un segundo atrás.
   · Si no hay capas anotadas, se busca el botón de regresar visible más reciente (el flujo de entrada, los temas, el selector)
     y luego se vuelve al mapa desde cualquier pestaña. */
var NAV=(function(){
 var st=[],armed=0,guard=false,G={vt:"guarda"};
 var BACK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>',
     X='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>';
 function btn(kind,id,label,cls){return '<button type="button" class="nv-btn nv-'+(kind==="x"?"x":"back")+(cls?" "+cls:"")+'"'+(id?' id="'+id+'"':'')+' aria-label="'+esc(label)+'">'+(kind==="x"?X:BACK)+'</button>'}
 function setGuard(){try{if(!(history.state&&history.state.vt==="guarda"))history.pushState(G,"");guard=true}catch(e){}}
 /* cada capa recuerda de qué pestaña es (v): al cambiar de pestaña se esconde sin cerrarse y al volver sigue igual */
 function push(name,close,el,once,v){
  v=v||(typeof curView!=="undefined"?curView:"map");
  if(once)for(var i=0;i<st.length;i++)if(st[i].n===name){st[i].c=close;st[i].el=el||null;st[i].v=v;sync();return st[i]}
  var e={n:name,c:close,el:el||null,v:v};st.push(e);sync();return e}
 function drop(e){var i=typeof e==="string"?last(e):st.indexOf(e);if(i>=0){var x=st.splice(i,1)[0];if(x.el)x.el.classList.remove("nv-away")}sync()}
 function last(n){for(var i=st.length-1;i>=0;i--)if(st[i].n===n)return i;return -1}
 function has(n){return last(n)>=0}
 function vis(b){if(!b||!b.isConnected)return false;if(b.checkVisibility)return b.checkVisibility({visibilityProperty:true});return !!b.offsetParent}
 /* atrás: true si cerró algo (o volvió al mapa); false si ya no hay a dónde ir dentro de la app */
 function back(){
  var cv=typeof curView!=="undefined"?curView:"map";
  for(var j=st.length-1;j>=0;j--){var e=st[j];if(e.el&&!e.el.isConnected){st.splice(j,1);continue}if(e.v!==cv)continue;st.splice(j,1);try{e.c()}catch(err){console.error(err)}sync();return true}
  var bs=document.querySelectorAll(".nv-btn");for(var i=bs.length-1;i>=0;i--){var b=bs[i];if(b.closest("#kit,.k-phone"))continue;if(vis(b)){b.click();return true}}
  if(typeof curView!=="undefined"&&curView!=="map"&&$("#app").classList.contains("on")){showView("map");return true}
  return false}
 window.addEventListener("popstate",function(){
  guard=false;
  if(back()){armed=0;setGuard();return}
  /* en el mapa sin nada abierto: el primer atrás avisa; el segundo (antes de 2.5 s) sí sale */
  if(armed&&Date.now()-armed<2500){armed=0;history.back();return}
  armed=Date.now();if(typeof sfx==="function")sfx("aviso");if(typeof uiToast==="function")uiToast("Toca atrás otra vez para salir","wave");setGuard();
 });
 /* la guardia se pone con el primer toque: Chrome se salta las entradas que una página agrega sin que la toquen */
 function arm(){setGuard();window.removeEventListener("pointerdown",arm,true);window.removeEventListener("keydown",arm,true)}
 window.addEventListener("pointerdown",arm,true);window.addEventListener("keydown",arm,true);
 /* ---------- deslizar desde la orilla izquierda = regresar (iPhone instalado como app, donde Safari no trae el gesto) ---------- */
 var SW=(window.navigator&&navigator.standalone===true)||/[?&]swipe=1/.test(location.search);
 if(SW&&window.PointerEvent){var sx=0,sy=0,on=null,id=-1,tgt=null;
  function layer(){var e=st[st.length-1];if(e&&e.el&&e.el.isConnected)return e.el;var p=$("#plaza");return p&&p.classList.contains("on")?p:null}
  document.addEventListener("pointerdown",function(ev){if(ev.pointerType!=="touch"||ev.clientX>22)return;tgt=layer();if(!tgt&&!st.length)return;sx=ev.clientX;sy=ev.clientY;on=0;id=ev.pointerId},true);
  document.addEventListener("pointermove",function(ev){if(on===null||ev.pointerId!==id)return;var dx=ev.clientX-sx,dy=ev.clientY-sy;
   if(on===0){if(Math.abs(dy)>14&&Math.abs(dy)>dx){on=null;return}if(dx>12)on=1}
   if(on===1&&tgt){tgt.style.transition="none";tgt.style.transform="translateX("+Math.max(0,dx*.55)+"px)"}},true);
  document.addEventListener("pointerup",function(ev){if(on===null||ev.pointerId!==id)return;var dx=ev.clientX-sx,ok=on===1&&dx>80;on=null;
   if(tgt){var t=tgt;t.style.transition="transform .22s cubic-bezier(.22,.8,.2,1)";t.style.transform="";setTimeout(function(){t.style.transition=""},240)}
   if(ok)back()},true);
  document.addEventListener("pointercancel",function(){if(tgt){tgt.style.transform="";tgt.style.transition=""}on=null},true)}
 /* ---------- la barra de secciones: siempre a la mano, menos en lo que pide atención completa ---------- */
 var nav=null,TABS={map:"Mapa",probar:"Probar",comparar:"Comparar",atlas:"Atlas",rumbo:"Rumbo",yo:"Yo"};
 function sync(){
  if(!nav)return;var app=document.getElementById("app"),cv=typeof curView!=="undefined"?curView:"map";
  var off=!app||!app.classList.contains("on")||["flow","quiz","pick","test"].some(function(k){var e=document.getElementById(k);return e&&e.classList.contains("on")})||
   st.some(function(e){return e.n==="leccion"||e.n==="test"})||!!document.querySelector(".lc,.ipsf");
  document.body.classList.toggle("nv-on",!off);
  st.forEach(function(e){if(e.el)e.el.classList.toggle("nv-away",e.v!==cv)});
  var pz=document.getElementById("plaza");if(pz)pz.classList.toggle("nv-away",cv!=="map"&&pz.classList.contains("on"));
 }
 function init(){
  nav=document.getElementById("nav");if(!nav)return;
  document.body.appendChild(nav);nav.setAttribute("aria-label","Secciones");
  Array.prototype.forEach.call(nav.querySelectorAll("button[data-v]"),function(b){var k=b.getAttribute("data-v");
   if(TABS[k]&&b.lastChild&&b.lastChild.nodeType===3)b.lastChild.textContent=TABS[k];
   /* tocar «Mapa» estando ya en el mapa con una carrera abierta: vuelve al mapa (como tocar la pestaña activa en cualquier app) */
   b.addEventListener("click",function(ev){if(k==="map"&&typeof curView!=="undefined"&&curView==="map"&&typeof plazaId!=="undefined"&&plazaId){ev.stopImmediatePropagation();back()}},true)});
  if(window.MutationObserver){var mo=new MutationObserver(sync);["app","flow","quiz","pick","test","plaza"].forEach(function(k){var e=document.getElementById(k);if(e)mo.observe(e,{attributes:true,attributeFilter:["class"]})});
   mo.observe(document.body,{childList:true})}
  sync();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else setTimeout(init,0);
 return {btn:btn,push:push,drop:drop,has:has,back:back,sync:sync,_st:st}
})();
