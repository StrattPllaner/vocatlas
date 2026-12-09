/* ================= la compuerta de nubes (docs/PLAN-NAVEGACION.md, trabajo 5) =================
   Las mismas nubes de la orilla del mundo (#cwall: niebla y tiras horneadas en sprite.js) tapan la pantalla y se abren
   hacia los lados mientras la cámara avanza. Tres profundidades: niebla atrás que se desvanece, un banco de nubes en medio
   y otro más grande y desenfocado enfrente que se va más rápido; al abrirse se cuela una luz cálida al centro.
   Todo se mueve con transform y opacity (animaciones de CSS, en el compositor): el mapa no se vuelve a pintar.
   · NUBES.open(host,{done})        empieza tapando y se abre (entrada al mapa). Devuelve {cut()} para saltarla con un toque.
   · NUBES.through(mid,done)        tapa, llama mid() ya tapado y se abre sobre lo nuevo (entrar y salir de una carrera).
   · NUBES.fly(from,to,opt)         el letrero de la isla vuela hasta el encabezado de la carrera (y de regreso), FLIP.
   Con movimiento reducido nadie la llama: la entrada es directa. */
var NUBES=(function(){
 /* las tiras viven en el estilo en línea de #cwall (sprite.js): leerlas de ahí no obliga a recalcular la página
    (getComputedStyle sobre la isla de una carrera costaba ~190 ms con el procesador 4× más lento) */
 function vars(){var cw=document.getElementById("cwall"),o={};if(!cw)return o;
  ["--cwv","--cwr","--csw","--cin"].forEach(function(k){var v=cw.style.getPropertyValue(k).trim();if(v)o[k]=v});
  o["--fog"]=typeof TEMA!=="undefined"&&TEMA.dark&&TEMA.dark()?"#3A5674":"#E6EFF6";o.ok=cw.classList.contains("ok")&&!!o["--cwv"];return o}
 function next(f){requestAnimationFrame(function(){requestAnimationFrame(f)})}
 function make(host,fixed){var g=document.createElement("div");g.className="cgate"+(fixed?" is-fixed":"");g.setAttribute("aria-hidden","true");
  var v=vars();for(var k in v)if(k.charAt(0)==="-")g.style.setProperty(k,v[k]);if(!v.ok)g.classList.add("no-art");
  g.innerHTML='<b class="cg-fog"></b><i class="cg-l cg-m"></i><i class="cg-r cg-m"></i><i class="cg-l cg-f"></i><i class="cg-r cg-f"></i><b class="cg-sun"></b>';
  host.appendChild(g);return g}
 function open(host,opt){opt=opt||{};var g=make(host,opt.fixed),t;g.classList.add("go");
  function fin(){clearTimeout(t);if(g.parentNode)g.remove();if(opt.done){var d=opt.done;opt.done=null;d()}}
  t=setTimeout(fin,1750);
  return {el:g,cut:function(){if(!g.parentNode)return;g.classList.add("out");clearTimeout(t);t=setTimeout(fin,240)}}}
 function through(mid,done,opt){opt=opt||{};var g=make(document.body,true);g.classList.add("shut");next(function(){g.classList.add("closing");g.classList.remove("shut")});
  setTimeout(function(){window.__cgTapa=1;try{mid&&mid()}catch(e){console.error(e)}
   requestAnimationFrame(function(){g.classList.remove("closing");g.classList.add("go","fast");setTimeout(function(){window.__cgTapa=0},40)});
   setTimeout(function(){g.remove();done&&done()},1150)},opt.closeMs||460)}
 /* FLIP: una copia del letrero viaja del rectángulo «from» al «to» por encima de las nubes */
 function fly(src,to,opt){opt=opt||{};if(!src||!to||!src.width||!to.width)return null;
  var c=document.createElement("div");c.className="cg-fly"+(opt.cls?" "+opt.cls:"");c.innerHTML=opt.html||"";
  c.style.cssText="left:"+src.left+"px;top:"+src.top+"px;width:"+src.width+"px;height:"+src.height+"px";document.body.appendChild(c);
  var sx=to.width/src.width,sy=to.height/src.height,k=Math.min(sx,sy),dx=to.left+to.width/2-(src.left+src.width/2),dy=to.top+to.height/2-(src.top+src.height/2);
  if(!c.animate){c.remove();return null}
  var a=c.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:"translate("+dx+"px,"+dy+"px) scale("+k+")",opacity:opt.fade?0:1}],{duration:opt.dur||560,easing:"cubic-bezier(.22,.8,.2,1)",fill:"forwards"});
  a.onfinish=function(){opt.done&&opt.done();c.animate([{opacity:1},{opacity:0}],{duration:160,fill:"forwards"}).onfinish=function(){c.remove()}};
  return c}
 return {open:open,through:through,fly:fly}
})();
