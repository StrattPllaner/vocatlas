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
 /* nubes de verdad: las mismas bolas difuminadas de la orilla (SPR.edgeU), muy grandes, tapando toda la pantalla.
    Cada una sabe hacia dónde se va (desde el centro hacia afuera), qué tan lejos, a qué escala y con qué retraso:
    las del centro se apartan primero y por el hueco aparece la isla. Una capa de enfrente, más grande, se va más rápido. */
 function rnd(r){return function(){r=(r*16807)%2147483647;return (r-1)/2147483646}}
 function puffs(g,host){var U=(typeof SPR!=="undefined"&&SPR.edgeU)||[];if(!U.length)return false;
  var b=host.getBoundingClientRect(),W=b.width||innerWidth,H=b.height||innerHeight,M=Math.max(W,H),r=rnd(7919),h='<b class="cg-base"></b>';
  function one(x,y,sz,front){var dx=x-W/2,dy=y-H/2,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;if(L<M*.08){var a=r()*Math.PI*2;ux=Math.cos(a);uy=Math.sin(a)}
   var far=M*(front?1.05:.8)*(.85+r()*.35),dl=Math.min(1,L/(M*.62));
   return '<i class="cg-p'+(front?' cg-pf':'')+'" style="left:'+(x-sz/2).toFixed(0)+'px;top:'+(y-sz*.3).toFixed(0)+'px;width:'+sz.toFixed(0)+'px;height:'+(sz*.6).toFixed(0)+'px;background-image:url(\''+U[Math.floor(r()*U.length)]+'\');--dx:'+(ux*far).toFixed(0)+'px;--dy:'+(uy*far).toFixed(0)+'px;--s:'+(front?1.25:1)+';--w:'+(dl*(front?.06:.14)).toFixed(3)+'s;--r:'+((r()-.5)*10).toFixed(1)+'deg"></i>'}
  var cols=W>H?5:3,rows=W>H?3:5,cw=W/cols,ch=H/rows,sz=Math.max(cw,ch)*2.1;
  for(var y=0;y<rows;y++)for(var x=0;x<cols;x++)h+=one((x+.5)*cw+(r()-.5)*cw*.5,(y+.5)*ch+(r()-.5)*ch*.5,sz*(.9+r()*.3));
  for(var j=0;j<6;j++){var a2=j/6*Math.PI*2+r()*.5;h+=one(W/2+Math.cos(a2)*W*.38,H/2+Math.sin(a2)*H*.36,sz*1.5,true)}
  g.innerHTML=h;g.classList.add("cg-puffs");return true}
 function make(host,fixed){var g=document.createElement("div");g.className="cgate"+(fixed?" is-fixed":"");g.setAttribute("aria-hidden","true");
  var v=vars();for(var k in v)if(k.charAt(0)==="-")g.style.setProperty(k,v[k]);if(!v.ok)g.classList.add("no-art");
  if(!puffs(g,fixed?document.documentElement:host))g.innerHTML='<b class="cg-fog"></b><i class="cg-l cg-m"></i><i class="cg-r cg-m"></i><i class="cg-l cg-f"></i><i class="cg-r cg-f"></i><b class="cg-sun"></b>';
  host.appendChild(g);return g}
 /* opt.hold: las nubes se quedan tapando hasta que se llame go() (al arrancar la app: primero se arma el mapa, se
    decodifican las nubes y se va la pantalla de carga; si no, se abrían a escondidas y solo se veía un velo pálido) */
 function open(host,opt){opt=opt||{};var g=make(host,opt.fixed),t,gone=false;
  function fin(){clearTimeout(t);if(g.parentNode)g.remove();if(opt.done){var d=opt.done;opt.done=null;d()}}
  function go(){if(gone||!g.parentNode)return;gone=true;g.classList.add("go");t=setTimeout(fin,g.classList.contains("cg-puffs")?3000:1750)}
  if(!opt.hold)go();
  return {el:g,go:go,upgrade:function(){if(g.classList.contains("cg-puffs"))return true;if(gone)return false;var ok=puffs(g,opt.fixed?document.documentElement:host);if(ok)g.classList.remove("no-art");return ok},ready:function(cb){var u=[];[].forEach.call(g.querySelectorAll(".cg-p"),function(i){var m=/url\(["']?([^"')]+)/.exec(i.style.backgroundImage);if(m&&u.indexOf(m[1])<0)u.push(m[1])});
    Promise.all(u.map(function(x){var im=new Image();im.src=x;return im.decode?im.decode().catch(function(){}):Promise.resolve()})).then(cb,cb)},
   cut:function(){if(!g.parentNode)return;gone=true;g.classList.add("go","out");clearTimeout(t);t=setTimeout(fin,240)}}}
 function through(mid,done,opt){opt=opt||{};var g=make(document.body,true);var pf=g.classList.contains("cg-puffs");g.classList.add("shut");next(function(){g.classList.add("closing");g.classList.remove("shut")});
  setTimeout(function(){window.__cgTapa=1;try{mid&&mid()}catch(e){console.error(e)}
   requestAnimationFrame(function(){g.classList.remove("closing");g.classList.add("go","fast");setTimeout(function(){window.__cgTapa=0},40)});
   setTimeout(function(){g.remove();done&&done()},pf?1300:1150)},opt.closeMs||(pf?540:460))}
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
