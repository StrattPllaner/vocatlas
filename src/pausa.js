/* ================= pausa de lo que está tapado =================
   Cuando una pantalla completa (lección, puerta, apuntes, test, cofre) cubre la app, lo que queda debajo deja de animarse:
   Rumbo 3D, los símbolos 3D y el Rumbo plano solo se dibujan si están dentro de esa pantalla. Se revisa con un observador
   (no en cada cuadro). window.__top es la capa de arriba o null. */
(function(){if(typeof document==="undefined")return;var SEL=".lc,.pt-room,.ap,.ipsf,.cer,.lp-lesson.on";window.__top=null;var t=0;
 /* v133: antes se buscaba con querySelectorAll en TODO el documento cada vez que algo cambiaba; mientras Rumbo camina el mapa
    pone y quita huellitas sin parar y cada búsqueda recorría los miles de nodos del mapa (lo que más trababa al tocar en el
    teléfono). Ahora: listas vivas por clase (casi gratis) y los cambios dentro de un dibujo SVG no cuentan, porque ninguna
    de estas pantallas vive dentro de un SVG */
 var LIVE=["lc","pt-room","ap","ipsf","cer","lp-lesson"].map(function(k){return [k,document.getElementsByClassName(k)]});
 function upd(){t=0;var top=null;
  for(var i=0;i<LIVE.length;i++){var L=LIVE[i][1],on=LIVE[i][0]==="lp-lesson";
   for(var j=L.length-1;j>=0;j--){var e=L[j];if(on&&!e.classList.contains("on"))continue;if(!top||top.compareDocumentPosition(e)&4)top=e;break}}
  window.__top=top}
 new MutationObserver(function(ms){if(t)return;for(var i=0;i<ms.length;i++){var g=ms[i].target;if(!(g.ownerSVGElement||g.tagName==="svg")){t=setTimeout(upd,60);return}}}).observe(document.documentElement,{childList:true,subtree:true});
 /* v130: lo que está en una pantalla completa encendida que no es la app (pasaporte, meta, temas) también se anima:
    el Rumbo del pasaporte abierto desde Yo quedaba congelado (sin boca ni sonrisa) porque no estaba dentro de la vista de Yo */
 /* v135: la capa de arriba se revisa también al usarla: una lección que se cierra quitándole «on» (sin quitarla del DOM) no
    avisa al observador (solo ve nodos que entran o salen) y dejaba a todos los Rumbo de abajo congelados */
 function stale(T){return !T.isConnected||(T.classList.contains("lp-lesson")&&!T.classList.contains("on"))}
 var chk=0;
 window.__shown=function(el){if(window.__top){var n=performance.now();if(n-chk>200){chk=n;if(stale(window.__top))upd()}}if(!window.__top&&el&&el.closest){var sc=el.closest(".screen");if(sc&&sc.id!=="app"&&sc.classList.contains("on"))return true}var T=window.__top||(document.body.classList.contains("lp-open")?document.getElementById("plaza"):null)||window.__view;return !T||T.contains(el)}})();
