/* ================= perfil (pestaña Yo) y colección de Rumbos =================
   Cada carrera completa regala a su Rumbo: la mascota con el gorro y las botas de esa carrera (src/skins.js).
   El que elijas se guarda en S.skin y lo usa Rumbo en toda la app. */
/* el Rumbo de una carrera se gana al terminar su unidad 2 (Pruébala); en las carreras que aún no tienen esa unidad completa, al terminar lo que hay */
function skinOn(k){return !k||unitDone(k,1)||progOf(k).p>=1}
function skinName(k){return k&&RUMBO.SKINS[k]?RUMBO.SKINS[k].n:"Rumbo Aviador"}
function skinShort(k){return skinName(k).replace(/^Rumbo /,"")}
function skinStatic(k,off){var s=RUMBO.svg("U",null,null,k||null).replace('class="rbx ','class="rbx-static ');return off?ISO.greyAll(s):s}
function skinRb(k,extra){return '<div class="rb float '+(extra||"")+'" data-mood="idle">'+RUMBO.svg("U",null,null,k||null)+'<div class="burst"></div></div>'}
function skinsWon(){return C.filter(function(c){return RUMBO.SKINS[c.id]&&skinOn(c.id)}).map(function(c){return c.id})}
/* orden de la colección: el aviador, los ganados y luego los más cercanos a ganarse */
function skinOrder(){
 var ks=C.filter(function(c){return RUMBO.SKINS[c.id]}).map(function(c,i){var p=progOf(c.id).p;return {k:c.id,w:p>=1?3:picked(c.id)?1+p:0,i:i}});
 ks.sort(function(a,b){return b.w-a.w||a.i-b.i});
 return [""].concat(ks.map(function(o){return o.k}));
}
function setSkin(k){
 S.skin=k&&skinOn(k)?k:null;save();RUMBO.skin(S.skin);
 /* todos los Rumbos que ya están en pantalla se cambian de ropa en su lugar */
 [].forEach.call(document.querySelectorAll(".rb"),function(el){var sv=el.querySelector("svg.rbx");if(sv&&!el.hasAttribute("data-skinfix"))sv.outerHTML=RUMBO.svg()});
}
RUMBO.skin(S.skin&&RUMBO.SKINS[S.skin]&&skinOn(S.skin)?S.skin:null);

function skTile(k,i){
 var c=k?byId[k]:null,on=skinOn(k),use=(S.skin||"")===k,pg=k?progOf(k):null;
 var sub=use?"En uso":on?(k?esc(shortName(c)):"El original"):picked(k)?pg.done+" de "+pg.total:"Sin agregar";
 return '<button type="button" class="pf-sk'+(use?" is-use":"")+(on?"":" is-off")+' at-in" style="--i:'+Math.min(i,8)+'" data-k="'+k+'" aria-label="'+esc(skinName(k))+', '+(use?"en uso":on?"ganado":"por ganar")+'">'+
  '<span class="pf-sk-rb">'+skinStatic(k,!on)+'</span>'+
  (use?'<span class="pf-bdg is-use">'+ico("check")+'</span>':'')+
  '<b>'+esc(skinShort(k))+'</b><small>'+sub+'</small>'+(!on&&pg&&picked(k)?'<i class="pf-skbar" style="--v:'+pg.p.toFixed(3)+'"></i>':'')+'</button>';
}
function skGrid(ks){return '<div class="pf-grid">'+ks.map(skTile).join("")+'</div>'}
var PFSUB=null;
function skBind(root){[].forEach.call(root.querySelectorAll(".pf-sk"),function(b){b.onclick=function(){openSkin(b.getAttribute("data-k"))}})}
function skRefresh(){
 if(curView==="yo")renderYo(true);
 if(PFSUB&&PFSUB.isConnected){var g=PFSUB.querySelector(".pf-grid");if(g){g.outerHTML=skGrid(skinOrder());skBind(PFSUB)}}
}
function openSkin(k){
 var c=k?byId[k]:null,on=skinOn(k),use=(S.skin||"")===k,pg=k?progOf(k):null,left=pg?pg.total-pg.done:0,inMap=k?picked(k):true;
 var el=document.createElement("div");el.className="ui-sheet pf-sheet";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","pfSkT");
 var txt=!k?"Es Rumbo como lo conociste: gorro de aviador, gafas y botas azules.":
  on?"Lo ganaste al completar "+esc(c.name)+".":
  inMap?(pg.done?"Te falta"+(left===1?"":"n")+" "+left+" "+(left===1?"lección":"lecciones")+" de "+esc(c.name)+" para ganarlo.":"Completa las "+pg.total+" lecciones de "+esc(c.name)+" para ganarlo."):
  "Agrega "+esc(c.name)+" a tu mapa y completa sus lecciones para ganarlo.";
 var act=use?'<button type="button" class="ui-btn is-block is-sec" data-a="x">En uso</button>':
  on?'<button type="button" class="ui-btn is-block" data-a="use">Usar este Rumbo</button>':
  inMap?'<button type="button" class="ui-btn is-block" data-a="go">Ir a '+esc(shortName(c))+ico("next")+'</button>':
  '<button type="button" class="ui-btn is-block" data-a="add">Agregar a mi mapa'+ico("plus")+'</button>';
 el.innerHTML='<div class="grab"></div><div class="pf-sh-rb'+(on?"":" is-off")+'">'+(on?'<div class="rb float" data-skinfix="1" data-mood="happy">'+RUMBO.svg("U",null,null,k||null)+'<div class="burst"></div></div>':skinStatic(k,true))+'</div>'+
  (on?'':'<div class="pf-sh-lock">Por ganar</div>')+
  '<h3 id="pfSkT">'+esc(skinName(k))+'</h3><p>'+txt+'</p>'+
  (!on&&inMap?'<div class="at-pr"><div class="ui-prog" style="--v:'+pg.p+'" role="img" aria-label="'+pg.done+' de '+pg.total+' lecciones"><i></i></div><span class="num">'+pg.done+'/'+pg.total+'</span></div>':'')+
  '<div class="acts">'+act+(use?'':'<button type="button" class="ui-btn is-block is-ghost" data-a="x">Cerrar</button>')+'</div>';
 var close=uiLayer(el,true),rb=el.querySelector(".rb");if(rb)wireRumbo(rb);
 [].forEach.call(el.querySelectorAll("[data-a]"),function(b){b.onclick=function(){
  var a=b.getAttribute("data-a");close();
  if(a==="use"){setSkin(k);sfx("ok");skRefresh();uiToast("Listo: ahora eres "+skinName(k))}
  else if(a==="go"){if(PFSUB&&PFSUB._close)PFSUB._close();setTimeout(function(){openCareer(k)},RM()?0:320)}
  else if(a==="add"){if(PFSUB&&PFSUB._close)PFSUB._close();setTimeout(function(){openPicker("edit",c.area)},RM()?0:320)}
 }});
 setTimeout(function(){uiFocus(el.querySelector(".ui-btn"))},60);
}
function openSkins(){
 var won=skinsWon().length+1,tot=Object.keys(RUMBO.SKINS).length+1;
 PFSUB=atSub("Tus Rumbos",'<p class="at-lead">Cada carrera tiene su Rumbo. Lo ganas cuando completas todas sus lecciones. Llevas '+won+' de '+tot+'.</p>'+skGrid(skinOrder()),"pf-sub");
 PFSUB._close=function(){var b=PFSUB.querySelector(".at-x");if(b)b.click()};
 skBind(PFSUB);
}

/* isla pequeña donde se para Rumbo en el perfil: mismos colores del mapa */
function pfIsle(){
 /* Rumbo se para en una nube esponjosa (antes era una isla con orilla punteada); sombra suave debajo */
 var C=[[60,52,26],[92,40,34],[132,36,38],[170,44,30],[198,54,22],[120,58,44]],f=function(dy,col,k){return C.map(function(c){return '<circle cx="'+c[0]+'" cy="'+(c[1]+dy)+'" r="'+(c[2]*k)+'" fill="'+col+'"/>'}).join("")};
 return '<svg class="pf-isle pf-cloud" viewBox="0 0 260 110" aria-hidden="true"><ellipse cx="130" cy="100" rx="96" ry="8" fill="var(--pf-csh)"/>'+
  '<g>'+f(6,"var(--pf-c2)",1)+f(0,"var(--pf-c1)",1)+'<ellipse cx="104" cy="30" rx="30" ry="12" fill="#FFFFFF" opacity=".55"/></g></svg>';
}
/* rangos de explorador: suben con las lecciones que terminas (no inventan puntos) */
var PF_RANKS=[[0,"Grumete"],[3,"Marinero"],[10,"Navegante"],[25,"Capitán"],[50,"Almirante"]];
function pfLessons(){var n=0;MC().forEach(function(c){n+=progOf(c.id).done});return n}
function pfRank(n){var r=0;for(var i=0;i<PF_RANKS.length;i++)if(n>=PF_RANKS[i][0])r=i;var nx=PF_RANKS[r+1];return {i:r,n:PF_RANKS[r][1],next:nx?nx[1]:"",left:nx?nx[0]-n:0,p:nx?(n-PF_RANKS[r][0])/(nx[0]-PF_RANKS[r][0]):1}}
/* los números del perfil cuentan hacia arriba al abrir la pestaña */
function pfCount(root){if(RM())return;[].forEach.call(root.querySelectorAll("[data-to]"),function(el){var to=+el.getAttribute("data-to"),t0=performance.now(),D=700+Math.min(600,to*20);if(!to)return;el.textContent="0";
 (function f(now){var t=Math.min(1,(now-t0)/D),e=1-Math.pow(1-t,3);el.textContent=Math.round(to*e);if(t<1)requestAnimationFrame(f)})(t0)})}

/* ---------- armario: cada traje en su gancho; se arrastra de lado con el dedo o el mouse y los trajes se mecen ---------- */
function pfWard(ks){var cur=S.skin||"";
 return '<div class="pf-ward"><div class="pf-rod" aria-hidden="true"></div><div class="pf-rail" role="list">'+ks.map(function(k,i){var on=skinOn(k),use=cur===k,pg=k?progOf(k):null,c=k?byId[k]:null;
  var tag=use?'<em class="pf-hg-tag is-use">'+ico("check")+'Puesto</em>':on?'<em class="pf-hg-tag">Ganado</em>':pg&&picked(k)?'<em class="pf-hg-tag is-off">'+pg.done+'/'+pg.total+'</em>':'<em class="pf-hg-tag is-off">'+ico("lock")+'</em>';
  return '<div class="pf-hgw" role="listitem"><button type="button" class="pf-hg'+(use?' is-use':'')+(on?'':' is-off')+'" data-k="'+k+'" style="--d:'+((i%5)*.13).toFixed(2)+'s;--hc:'+(c?c.color:'#3F7DA6')+'" aria-label="'+esc(skinName(k))+', '+(use?"puesto":on?"ganado":"por ganar")+'">'+
   '<svg class="pf-hook" viewBox="0 0 60 40" aria-hidden="true"><path d="M30 2c-5 0-7 3-7 6 0 3 3 4 5 5.5V18" fill="none" stroke="#8C9AA3" stroke-width="3" stroke-linecap="round"/><path d="M28 18 4 34c-2 1.3-1 4 1.5 4h49c2.5 0 3.5-2.7 1.5-4L32 18Z" fill="none" stroke="#B98A52" stroke-width="4" stroke-linejoin="round"/></svg>'+
   '<span class="pf-hg-rb">'+skinStatic(k,!on)+'</span><b>'+esc(skinShort(k))+'</b>'+tag+'</button></div>'}).join("")+'</div></div>'}
function dragRail(rail,onMove){if(!rail||rail._dr)return;rail._dr=1;var x0=0,s0=0,down=false,moved=false;
 rail.addEventListener("pointerdown",function(e){if(e.pointerType!=="mouse"||e.button)return;down=true;moved=false;x0=e.clientX;s0=rail.scrollLeft;rail.classList.add("is-drag")});
 window.addEventListener("pointermove",function(e){if(!down)return;var dx=e.clientX-x0;if(Math.abs(dx)>4)moved=true;rail.scrollLeft=s0-dx});
 window.addEventListener("pointerup",function(){if(!down)return;down=false;rail.classList.remove("is-drag");if(moved)setTimeout(function(){moved=false},0)});
 rail.addEventListener("click",function(e){if(moved){e.preventDefault();e.stopPropagation();moved=false}},true)}
function pfSwing(rail,keep){if(!rail)return;dragRail(rail);if(RM())return;var last=rail.scrollLeft,t0=performance.now(),a=0,v=0,raf=0;
 function step(){var now=performance.now(),dt=Math.min(50,now-t0)/16;t0=now;var sl=rail.scrollLeft,vel=(sl-last)/Math.max(dt,.5);last=sl;
  /* resorte: la velocidad del arrastre empuja los trajes y regresan solos al centro */
  v+=(-vel*.55-a)*.12*dt;v*=Math.pow(.86,dt);a+=v*dt;a=Math.max(-22,Math.min(22,a));rail.style.setProperty("--sw",a.toFixed(2)+"deg");
  if(Math.abs(a)>.05||Math.abs(v)>.05||Math.abs(vel)>.1)raf=requestAnimationFrame(step);else{raf=0;rail.style.setProperty("--sw","0deg")}}
 var ix=-1,tk=0;
 rail.addEventListener("scroll",function(){if(!raf){t0=performance.now();raf=requestAnimationFrame(step)}
  /* cada traje que pasa hace «clic», como pasar ganchos en un armario */
  var i=Math.round(rail.scrollLeft/116),now=performance.now();if(i!==ix){if(ix>=0&&now-tk>45&&typeof sfx==="function"){sfx("tick",{p:.9+(i%5)*.05});tk=now}ix=i}},{passive:true});
 /* al abrir, el armario se asoma un poco para que se note que se desliza */
 var u=!keep&&rail.querySelector(".is-use");if(u&&u.parentNode.offsetLeft>rail.clientWidth*.6)rail.scrollLeft=u.parentNode.offsetLeft-24}
/* ---------- medallas de las torres ---------- */
function pfMedals(){
 var M=MC().map(function(c){return {c:c,p:progOf(c.id)}}),won=M.filter(function(m){return m.p.p>=1}),near=M.filter(function(m){return m.p.p<1}).sort(function(a,b){return b.p.p-a.p.p||a.p.total-a.p.done-(b.p.total-b.p.done)}).slice(0,won.length?2:3);
 if(!M.length)return "";var star=typeof TORRE!=="undefined"&&TORRE.star;
 var md=function(m,on){var left=m.p.total-m.p.done;return '<button type="button" class="pf-md'+(on?' is-on':'')+'" data-id="'+m.c.id+'" style="--c:'+m.c.color+';--v:'+m.p.p.toFixed(3)+'" aria-label="Medalla de '+esc(m.c.name)+(on?', ganada':', te faltan '+left+' lecciones')+'"><span class="pf-md-a">'+(star?'<svg viewBox="-50 -50 100 100" aria-hidden="true">'+TORRE.star(on,m.c.color)+'</svg>':'')+(on?'':'<svg class="pf-md-r" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/><circle class="fg" cx="20" cy="20" r="18" pathLength="100" style="stroke-dasharray:100;stroke-dashoffset:'+(100-m.p.p*100).toFixed(1)+'"/></svg>')+'</span><b>'+esc(shortName(m.c))+'</b><small>'+(on?'¡Ganada!':left===1?'Falta 1 lección':'Faltan '+left)+'</small></button>'};
 return '<section class="at-sec at-in pf-meds" style="--i:5"><div class="at-sh"><h3>Tus medallas <span class="pf-count num">'+won.length+'/'+M.length+'</span></h3></div>'+
  '<p class="pf-lead">'+(won.length?'Una por cada torre que terminas. Las grises son las más cercanas.':'Terminas una torre, ganas su medalla. Las más cercanas:')+'</p>'+
  '<div class="pf-mds">'+won.map(function(m){return md(m,1)}).join("")+near.map(function(m){return md(m,0)}).join("")+'</div></section>'}
/* ---------- rangos: qué son y cómo se sube ---------- */
var PF_RK_TXT=["Apenas subes al barco: estás conociendo las carreras.","Ya sabes moverte en cubierta: conoces lo básico de varias carreras.","Lees el mapa: sabes de qué tratan tus carreras y en qué se parecen.","Llevas el timón: conoces a fondo varias carreras.","Dominas el mar: exploraste muchísimo y sabes lo que buscas."];
function pfLadder(n){var r=pfRank(n);
 return '<ol class="pf-lad">'+PF_RANKS.map(function(x,i){var st=i<r.i?"is-done":i===r.i?"is-cur":"";return '<li class="'+st+'" style="--k:'+i+'"><span class="pf-lad-b">'+(i<=r.i?ico("starF"):'<em>'+x[0]+'</em>')+'</span><div><b>'+x[1]+(i===r.i?' <small>Tú</small>':'')+'</b><span>'+(i?x[0]+' lecciones · ':'Al empezar · ')+PF_RK_TXT[i]+'</span></div></li>'}).join("")+'</ol>'}
function openRanks(){var n=pfLessons(),r=pfRank(n);if(typeof sfx==="function")sfx("up");
 var el=document.createElement("div");el.className="ui-sheet pf-rks";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","pfRkT");
 el.innerHTML='<div class="grab"></div><h3 id="pfRkT">Tu rango: '+r.n+'</h3><p>Tu rango dice cuánto conoces de las carreras. Sube con cada lección que terminas, en cualquier carrera de tu mapa.</p>'+pfLadder(n)+
  '<p class="pf-rks-n">'+(r.next?'Llevas <b>'+n+'</b> '+(n===1?'lección':'lecciones')+'. Te '+(r.left===1?'falta <b>1</b>':'faltan <b>'+r.left+'</b>')+' para <b>'+r.next+'</b>.':'Llegaste al rango más alto. ¡Leyenda!')+'</p><div class="acts"><button type="button" class="ui-btn is-block" data-a="x">Entendido</button></div>';
 var close=uiLayer(el,true);el.querySelector("[data-a]").onclick=close;setTimeout(function(){uiFocus(el.querySelector(".ui-btn"))},60)}
function renderYo(keep){
 var v=$("#v-yo"),sc=keep?v.scrollTop:0,rl0=keep&&v.querySelector(".pf-rail")?v.querySelector(".pf-rail").scrollLeft:-1,NP=S.pick.length,Y=yoMeta(),en=edoName(),nt=S.interests.length+S.custom.length;
 var won=skinsWon().length+1,tot=Object.keys(RUMBO.SKINS).length+1,stamps=earnedStamps().length,cl=clarity(),LN=pfLessons(),RK=pfRank(LN),DAYS=typeof LEC!=="undefined"&&LEC.streak?LEC.streak():0;
 var row=function(id,ic,t,sub){return '<button type="button" class="pf-row" id="'+id+'"><span class="pf-row-ic">'+ico(ic)+'</span><span class="pf-row-t"><b>'+t+'</b><span>'+sub+'</span></span>'+ico("next","pf-chev")+'</button>'};
 var h='<div class="vwrap pf at'+(keep?" is-still":"")+'">';
 /* 1. portada: cielo, Rumbo en su isla, tu nombre y tu rango */
 h+='<section class="pf-cov at-in" style="--i:0"><div class="pf-sky" aria-hidden="true"><i class="pf-sun"></i><i class="pf-cl pf-cl1"></i><i class="pf-cl pf-cl2"></i><i class="pf-cl pf-cl3"></i></div>'+
  '<div class="pf-me"><div class="pf-stage">'+pfIsle()+rumboEl()+'</div>'+
  '<div class="pf-id"><button type="button" class="pf-rk" id="pfRk" style="--rk:'+RK.i+'" aria-label="Rango '+RK.n+'. Ver cómo subir">'+ico("starF")+'<span>'+RK.n+'</span><i class="pf-rk-q" aria-hidden="true">?</i></button>'+(DAYS?'<span class="pf-day" title="Días seguidos con al menos una lección"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c1 3.2 4.5 5 4.5 9.6A4.5 4.5 0 0 1 12 16.6a4.5 4.5 0 0 1-4.5-4.5c0-1.9.9-3.1 1.8-4 .2 1.6 1 2.4 1.9 2.6C11 8.4 11 5.4 12 2.5Z" fill="currentColor"/></svg>'+DAYS+' '+(DAYS===1?'día':'días')+'</span>':'')+'<h2>'+(S.nick?esc(S.nick):"Explorador")+'</h2>'+
   '<p>'+esc(skinName(S.skin||""))+'</p>'+
   '<div class="pf-xp"><div class="pf-xpb"><i style="--v:'+(keep?RK.p.toFixed(3):0)+'" data-v="'+RK.p.toFixed(3)+'"></i></div><span>'+(RK.next?'<b class="num">'+RK.left+'</b> '+(RK.left===1?'lección':'lecciones')+' para <b>'+RK.next+'</b>':'Rango máximo. ¡Leyenda!')+'</span></div></div></div>';
 /* 2. tus números, de colores, dentro de la portada (a la derecha en pantallas anchas, abajo en el mar en celular) */
 var R=2*Math.PI*26;
 h+='<div class="pf-nums">'+
  '<div class="pf-n pf-n-cl"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" class="tr"/><circle cx="32" cy="32" r="26" class="fg" style="stroke-dasharray:'+R.toFixed(1)+';stroke-dashoffset:'+(keep?R*(1-cl/100):R).toFixed(1)+'" data-off="'+(R*(1-cl/100)).toFixed(1)+'"/></svg><b class="num"><span data-to="'+cl+'">'+cl+'</span><i>%</i></b><small>claridad</small></div>'+
  '<div class="pf-n pf-n-ln"><span class="pf-ni">'+ico("check")+'</span><b class="num" data-to="'+LN+'">'+LN+'</b><small>lecci'+(LN===1?"ón":"ones")+'</small></div>'+
  '<div class="pf-n pf-n-cr"><span class="pf-ni">'+ico("map")+'</span><b class="num"><span data-to="'+Y.done+'">'+Y.done+'</span><i>/'+NP+'</i></b><small>probada'+(Y.done===1?"":"s")+'</small></div>'+
  '<div class="pf-n pf-n-st"><span class="pf-ni">'+ico("starF")+'</span><b class="num" data-to="'+stamps+'">'+stamps+'</b><small>sello'+(stamps===1?"":"s")+'</small></div></div></section>';

 /* 3. tu pasaporte, en chiquito: tocarlo lo abre para cambiar lo que quieras */
 var ps=[["Nombre",!!S.nick],["Estado",!!S.edo],["Grado",!!S.grado],["Edad",S.edad!=null&&S.edad!==""],["Estudiar",(S.edoGo||[]).length>0]],pd=ps.filter(function(x){return x[1]}).length;
 var who=[S.grado?gradoName(S.grado):"",typeof S.edad==="number"?S.edad+" años":"",en||""].filter(Boolean);
 h+='<button type="button" class="pf-pas at-in" style="--i:2" id="edPerf" aria-label="Abrir mi pasaporte para editarlo"><span class="pf-pas-l"><small>Pasaporte de explorador</small><b>'+(S.nick?esc(S.nick):"Sin nombre")+'</b><span>'+(who.length?esc(who.join(" · ")):"Toca para llenarlo")+'</span></span>'+
  '<span class="pf-pas-s" aria-label="'+pd+' de 5 sellos">'+ps.map(function(x,i){return '<i class="'+(x[1]?"on":"")+'" style="--c:'+["#E8603C","#2F86C6","#2E9E62","#C98A0B","#8A5CC7"][i]+'" title="'+x[0]+'"></i>'}).join("")+'</span><span class="pf-pas-go">'+(pd<5?"Completar":"Editar")+ico("next")+'</span></button>';
 /* 4. tu armario: los trajes de Rumbo colgados en ganchos; se desliza de lado y se mecen */
 h+='<section class="at-sec at-in pf-col" style="--i:3"><div class="at-sh"><h3>Tu armario <span class="pf-count num">'+won+'/'+tot+'</span></h3><button type="button" class="at-link" id="pfAll">Ver todos</button></div>'+
  '<p class="pf-lead">Desliza para ver los trajes. Ganas uno al terminar «Pruébala» de esa carrera.</p>'+pfWard(skinOrder())+'</section>';
 /* 5. medallas: la medalla de la cima de cada torre, cuando terminas todas las lecciones de una carrera */
 h+=pfMedals();
 /* 3. meta */
 h+='<section class="pf-goal at-in" style="--i:4"><i class="pf-gl-sh" aria-hidden="true"></i><i class="pf-gl-sp" aria-hidden="true"><b></b><b></b><b></b><b></b></i><span class="pf-goal-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 21V4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/><path class="pf-flg" d="M6.5 4.5c3-1.6 5.2 1.4 8.4 0 1-.4 2-.4 2.8 0v8c-.8-.4-1.8-.4-2.8 0-3.2 1.4-5.4-1.6-8.4 0Z" fill="currentColor"/></svg></span><div class="pf-goal-t"><div class="pf-eb">Tu siguiente misión</div>'+Y.meta+'<div class="ui-prog is-gold" style="--v:'+(keep?Y.pr.toFixed(3):0)+'" data-v="'+Y.pr.toFixed(3)+'"><i></i></div>'+(Y.pr<1?'<button type="button" class="pf-goal-go" id="pfGoMap">Ir al mapa'+ico("next")+'</button>':'')+'</div></section>';
 /* 6. ajustes: filas sueltas con su ícono de color, sin cajas; el día o noche y los sonidos se cambian ahí mismo */
 var r2=function(id,ic,t,sub,c){return '<button type="button" class="pf-r2" id="'+id+'" style="--tc:'+c+'"><span class="pf-r2-ic">'+ico(ic)+'</span><span class="pf-r2-t"><b>'+t+'</b><span>'+sub+'</span></span>'+ico("next","pf-r2-go")+'</button>'};
 h+='<section class="at-sec at-in pf-aj" style="--i:6"><div class="at-sh"><h3>Ajustes</h3></div>'+
  r2("edPick","map","Mis carreras",NP+" en tu mapa","#2F86C6")+
  r2("chg","heart","Mis temas",nt+" tema"+(nt===1?"":"s")+" elegido"+(nt===1?"":"s"),"#D9487A")+
  r2("fmOpen","user","Mi familia",FAM.sub(),"#8A5CC7")+
  r2("edPerf2","flag","Mi perfil y mi meta",(S.nick?esc(S.nick):"Sin apodo")+(S.grado?" · "+esc(gradoName(S.grado)):""),"#E8603C")+
  '<div class="pf-r2 is-tema'+(TEMA.dark()?' is-night':'')+'" style="--tc:'+(TEMA.dark()?'#3A4E8C':'#F6B53D')+'"><span class="pf-r2-ic pf-sm" aria-hidden="true"><i class="pf-s2-sun"></i><i class="pf-s2-moon"></i></span><span class="pf-r2-t"><b id="yTemaLab">Día o noche</b><span>'+(TEMA.get()==="auto"?"Sigue a tu celular":TEMA.dark()?"Modo noche":"Modo día")+'</span></span><div class="ui-seg" id="yTema" role="group" aria-labelledby="yTemaLab">'+[["auto","Auto"],["light","Día"],["dark","Noche"]].map(function(o){return '<button type="button" data-t="'+o[0]+'" aria-pressed="'+(TEMA.get()===o[0])+'">'+o[1]+'</button>'}).join("")+'</div></div>'+
  '<button type="button" class="pf-r2" id="pfSnd" role="switch" aria-checked="'+SFX.on+'" style="--tc:#E0A72E"><span class="pf-r2-ic">'+ico(SFX.on?"sound":"mute")+'</span><span class="pf-r2-t"><b>Sonidos</b><span>'+(SFX.on?"Encendidos":"Apagados")+'</span></span><i class="pf-sw" aria-hidden="true"></i></button>'+
  '<div class="pf-r2 is-edo" style="--tc:#2E9E62"><span class="pf-r2-ic">'+ico("globe")+'</span><span class="pf-r2-t"><b id="yEdoLab">Mis estados</b><span>Dónde vives y dónde quieres estudiar</span></span></div><div class="pf-edw">'+edoWidget("y","yEdoLab")+'</div>'+
  (typeof CUENTA!=="undefined"&&CUENTA.on()&&CUENTA.logged()?'<div class="ui-card pf-list pf-cta"><div class="pf-edo"><span class="pf-row-ic">'+ico(CUENTA.premium()?"starF":"user")+'</span><div class="pf-row-t"><b>'+esc(CUENTA.email())+'</b><span>'+(CUENTA.premium()?"Premium":"Versión gratis")+'</span></div></div>'+
   (CUENTA.premium()?'':row("ctPrem","star","Activar Premium","Todas las lecciones y el panel para tu familia"))+
   row("ctOut","back","Cerrar sesión","Tu avance queda guardado en tu cuenta")+'</div>':'')+
  '<details class="priv pf-priv"><summary>Aviso de privacidad</summary>'+PRIV_FULL+'</details>'+'</section></div>';
 v.innerHTML=h;if(keep)v.scrollTop=sc;
 wireRumbo(v.querySelector(".pf-stage .rb"));
 if(!keep){pfCount(v);requestAnimationFrame(function(){requestAnimationFrame(function(){var p=v.querySelector(".pf-goal .ui-prog");if(p)p.style.setProperty("--v",p.getAttribute("data-v"));
  var x=v.querySelector(".pf-xpb i");if(x)x.style.setProperty("--v",x.getAttribute("data-v"));var r=v.querySelector(".pf-n-cl .fg");if(r)r.style.strokeDashoffset=r.getAttribute("data-off")})})}
 skBind(v);escBind(v);
 bindEdo("y",function(id,go){toast(go?"Guardado":(edoOk(id)?"Guardado: "+edoById(id).n:"Por ahora tenemos escuelas de Morelos y CDMX"))});
 $("#edPerf").onclick=$("#edPerf2").onclick=function(){showFlow("perfil",1,"edit")};
 $("#edPick").onclick=function(){openPicker("edit")};
 $("#fmOpen").onclick=FAM.open;
 if($("#ctOut"))$("#ctOut").onclick=CUENTA.confirmOut;
 if($("#ctPrem"))$("#ctPrem").onclick=function(){CUENTA.paywall("Activa Premium")};
 $("#chg").onclick=function(){appToQuiz()};
 $("#pfSnd").onclick=function(){sfxSet(!SFX.on);if(SFX.on)sfx("ok");renderYo(true)};
 $("#pfAll").onclick=openSkins;$("#pfRk").onclick=openRanks;
 each(v.querySelectorAll(".pf-hg"),function(b){b.onclick=function(){openSkin(b.getAttribute("data-k"))}});var rl=v.querySelector(".pf-rail");if(rl0>=0&&rl)rl.scrollLeft=rl0;pfSwing(rl,rl0>=0);
 each(v.querySelectorAll(".pf-md"),function(b){b.onclick=function(){var id=b.getAttribute("data-id");if(picked(id))openCareer(id)}});
 if($("#pfGoMap"))$("#pfGoMap").onclick=function(){showView("map")};
 [].forEach.call(v.querySelectorAll("#yTema button"),function(b){b.onclick=function(){var was=TEMA.dark();TEMA.set(b.getAttribute("data-t"));if(was!==TEMA.dark())themeChanged();renderYo(true)}});
}
