/* ================= Rumbo habla cuando sale una burbuja =================
   Cualquier globo de diálogo que cambie de texto hace hablar al Rumbo más cercano con RUMBO.talk: la boca sigue el texto y la
   expresión de ojos y cejas sigue siendo la de su ánimo. Así ninguna burbuja (de hoy o futura) se queda con la boca quieta.
   VOZ llama a RUMBO.talk por su cuenta (con sus formas de boca), por eso su globo no se vigila aquí. */
(function(){
 if(typeof MutationObserver==="undefined"||typeof RUMBO==="undefined")return;
 var BUB=".pz-say p,.sc-say,.ch-say,.hb-say,.pt-say,.ex-say:not(:empty),#btSay,#mkSay,.lc-msg.is-rb:not(.lc-typ),.ui-toast,.sb-say,.ps-say,.q2-say,.pv-say,.hb-say";
 /* el Rumbo de cada globo: el que esté en el contenedor más cercano que tenga uno */
 function rbFor(b){if(b.__rb&&b.__rb.isConnected)return b.__rb;var p=b,k=0;while(p&&p!==document.body&&k<7){var r=p.querySelector&&p.querySelector(".rb");if(r)return r;p=p.parentElement;k++}return null}
 function shown(e){return !!(e.offsetWidth||e.offsetHeight)&&!e.hidden}
 /* si el globo todavía no se ve (la pantalla va entrando), se reintenta un rato: ningún globo se queda sin leer */
 function speak(b,n){var t=(b.textContent||"").replace(/\s+/g," ").trim();if(!t||b.__said===t)return;
  setTimeout(function(){if(!b.isConnected||b.__said===t)return;if(!shown(b)){if((n||0)<25)speak(b,(n||0)+1);return}var rb=rbFor(b);if(!rb){if((n||0)<25)speak(b,(n||0)+1);return}
   b.__said=t;if(!rb.__vis){RUMBO.talk(rb,t);read(b,rb)}},n?120:30)}
 /* «como si lo leyera»: las palabras del globo aparecen al ritmo de la boca (el horario sale de RUMBO.talk).
    Solo se envuelven los nodos de texto (la negrita y los enlaces se quedan); el texto completo sigue en el DOM para lectores
    de pantalla, solo cambia la opacidad. Con movimiento reducido el globo sale entero. */
 var RMq=window.matchMedia?matchMedia("(prefers-reduced-motion: reduce)"):null;
 if(!document.getElementById("rdCss")){var cs=document.createElement("style");cs.id="rdCss";cs.textContent=".rd-w{opacity:.08;transition:opacity .14s ease-out}.rd-w.on{opacity:1}";document.head.appendChild(cs)}
 function read(b,rb){var P=rb.__talk;if(!P||!P.s||(typeof RM==="function"?RM():RMq&&RMq.matches))return;
  if(b.__rdT)clearTimeout(b.__rdT);var ws=[],k=0,tw=document.createTreeWalker(b,NodeFilter.SHOW_TEXT,null),tn=[],n;while((n=tw.nextNode()))tn.push(n);
  tn.forEach(function(t){var parts=t.nodeValue.split(/(\s+)/),fr=document.createDocumentFragment();
   parts.forEach(function(x){if(!x)return;if(/^\s+$/.test(x)){fr.appendChild(document.createTextNode(x));k+=1;return}
    var sp=document.createElement("span");sp.className="rd-w";sp.textContent=x;ws.push({e:sp,k:k});k+=x.length;fr.appendChild(sp)});
   t.parentNode.replaceChild(fr,t)});
  b.__said=(b.textContent||"").replace(/\s+/g," ").trim();
  var t0=P.t0;(function tick(){if(!b.isConnected||rb.__talk!==P){ws.forEach(function(w){w.e.classList.add("on")});return}
   var el=(performance.now()-t0)/1000,all=true;ws.forEach(function(w){var s2=P.s[Math.min(w.k,P.s.length-1)];if(s2&&el>=s2.t-.04)w.e.classList.add("on");else all=false});
   if(!all)b.__rdT=setTimeout(tick,40)})()}
 function scan(n){if(!n||n.nodeType!==1)return;if(n.matches&&n.matches(BUB))speak(n);else if(n.querySelectorAll){var l=n.querySelectorAll(BUB);for(var i=0;i<l.length;i++)speak(l[i])}}
 new MutationObserver(function(ms){var seen=[];
  for(var i=0;i<ms.length;i++){var m=ms[i],el=m.target.nodeType===3?m.target.parentElement:m.target;if(!el)continue;
   var b=el.closest?el.closest(BUB):null;if(b){if(seen.indexOf(b)<0){seen.push(b);speak(b)}continue}
   if(m.type==="childList")for(var j=0;j<m.addedNodes.length;j++)scan(m.addedNodes[j])}
 }).observe(document.documentElement,{subtree:true,childList:true,characterData:true});
})();
