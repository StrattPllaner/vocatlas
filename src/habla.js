/* ================= Rumbo habla cuando sale una burbuja =================
   Cualquier globo de diálogo que cambie de texto hace hablar al Rumbo más cercano con RUMBO.talk: la boca sigue el texto y la
   expresión de ojos y cejas sigue siendo la de su ánimo. Así ninguna burbuja (de hoy o futura) se queda con la boca quieta.
   VOZ llama a RUMBO.talk por su cuenta (con sus formas de boca), por eso su globo no se vigila aquí. */
(function(){
 if(typeof MutationObserver==="undefined"||typeof RUMBO==="undefined")return;
 var BUB=".sc-say,.ch-say,.hb-say,.pt-say,.ex-say:not(:empty),#btSay,#mkSay,.lc-msg.is-rb:not(.lc-typ),.ui-toast,.sb-say,.ps-say";
 /* el Rumbo de cada globo: el que esté en el contenedor más cercano que tenga uno */
 function rbFor(b){if(b.__rb&&b.__rb.isConnected)return b.__rb;var p=b,k=0;while(p&&p!==document.body&&k<7){var r=p.querySelector&&p.querySelector(".rb");if(r)return r;p=p.parentElement;k++}return null}
 function shown(e){return !!(e.offsetWidth||e.offsetHeight)&&!e.hidden}
 function speak(b){var t=(b.textContent||"").replace(/\s+/g," ").trim();if(!t||b.__said===t)return;b.__said=t;
  setTimeout(function(){if(!b.isConnected||!shown(b))return;var rb=rbFor(b);if(rb&&!rb.__vis)RUMBO.talk(rb,t)},30)}
 function scan(n){if(!n||n.nodeType!==1)return;if(n.matches&&n.matches(BUB))speak(n);else if(n.querySelectorAll){var l=n.querySelectorAll(BUB);for(var i=0;i<l.length;i++)speak(l[i])}}
 new MutationObserver(function(ms){var seen=[];
  for(var i=0;i<ms.length;i++){var m=ms[i],el=m.target.nodeType===3?m.target.parentElement:m.target;if(!el)continue;
   var b=el.closest?el.closest(BUB):null;if(b){if(seen.indexOf(b)<0){seen.push(b);speak(b)}continue}
   if(m.type==="childList")for(var j=0;j<m.addedNodes.length;j++)scan(m.addedNodes[j])}
 }).observe(document.documentElement,{subtree:true,childList:true,characterData:true});
})();
