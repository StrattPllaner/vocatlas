/* ================= perfil (pestaña Yo) y colección de Rumbos =================
   Cada carrera completa regala a su Rumbo: la mascota con el gorro y las botas de esa carrera (src/skins.js).
   El que elijas se guarda en S.skin y lo usa Rumbo en toda la app. */
/* el Rumbo de una carrera se gana al terminar su unidad 2 (Pruébala); en las carreras que aún no tienen esa unidad completa, al terminar lo que hay */
/* v161: «clasico» es un traje secreto y gratis: el Rumbo de antes. Se encuentra tocando a Rumbo 7 veces en tu cuarto o
   preguntándole en la plática cómo se veía antes. Hasta entonces no aparece en el armario */
function eggOn(){return !!(S.eggs&&S.eggs.clasico)}
function eggFind(){if(eggOn())return false;S.eggs=S.eggs||{};S.eggs.clasico=Date.now();save();return true}
function skinOn(k){if(k==="clasico")return eggOn();return !k||unitDone(k,1)||progOf(k).p>=1}
function skinName(k){return k==="clasico"?"Rumbo Clásico":k&&RUMBO.SKINS[k]?RUMBO.SKINS[k].n:"Rumbo Aviador"}
function skinShort(k){return skinName(k).replace(/^Rumbo /,"")}
function skinStatic(k,off){var s=RUMBO.svg("U",null,null,k||null).replace('class="rbx ','class="rbx-static ');return off?ISO.greyAll(s):s}
/* el mismo traje, ya dibujado como imagen: el armario y la colección mueven fotos, no cientos de trazos vivos
   (cada Rumbo en SVG son ~35 KB y cientos de nodos; con 21 colgados el scroll se trababa) */
var SKIMG={},SKCSS=null;
function skinCss(){if(SKCSS!==null)return SKCSS;var o=[];try{[].forEach.call(document.styleSheets,function(sh){var r;try{r=sh.cssRules}catch(e){return}[].forEach.call(r||[],function(x){if(x.selectorText&&/\.rk-|\.rbx/.test(x.selectorText)&&!/\.rb[.\[ :]|#|\.ia-|\.pf-|\.ro-/.test(x.selectorText))o.push(x.cssText)})})}catch(e){}return SKCSS=o.join("")}
function skinImg(k,off){var key=(k||"_")+(off?"-g":"")+(TEMA&&TEMA.dark&&TEMA.dark()?"-d":"");if(!SKIMG[key]){var s=skinStatic(k,off);
  if(!/xmlns=/.test(s))s=s.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" ');s=s.replace(/(<svg[^>]*>)/,'$1<style>'+skinCss()+'.rk-shadow{display:none}</style>');
  try{SKIMG[key]=URL.createObjectURL(new Blob([s],{type:"image/svg+xml"}))}catch(e){SKIMG[key]="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s)}}
 return '<img class="sk-img" src="'+SKIMG[key]+'" alt="" decoding="async" draggable="false">'}
function skinRb(k,extra){return '<div class="rb float '+(extra||"")+'" data-mood="idle">'+RUMBO.svg("U",null,null,k||null)+'<div class="burst"></div></div>'}
function skinsWon(){return C.filter(function(c){return RUMBO.SKINS[c.id]&&skinOn(c.id)}).map(function(c){return c.id})}
/* orden de la colección: el aviador, los ganados y luego los más cercanos a ganarse */
function skinOrder(){
 var ks=C.filter(function(c){return RUMBO.SKINS[c.id]}).map(function(c,i){var p=progOf(c.id).p;return {k:c.id,w:p>=1?3:picked(c.id)?1+p:0,i:i}});
 ks.sort(function(a,b){return b.w-a.w||a.i-b.i});
 return [""].concat(eggOn()?["clasico"]:[],ks.map(function(o){return o.k}));
}
function setSkin(k){
 S.skin=k&&skinOn(k)?k:null;save();RUMBO.skin(S.skin);
 /* todos los Rumbos que ya están en pantalla se cambian de ropa en su lugar */
 var chat=false;[].forEach.call(document.querySelectorAll(".rb"),function(el){var sv=el.querySelector("svg.rbx");if(!sv||el.hasAttribute("data-skinfix"))return;
  /* v180: el Rumbo de la plática lleva puf, tenis y manos agregados a su dibujo: se vuelve a armar completo en vez de cambiarle solo el svg */
  if(el.closest(".rq-rb")){chat=true;return}sv.outerHTML=RUMBO.svg()});
 if(chat&&typeof renderRumbo==="function")renderRumbo();
}
RUMBO.skin(S.skin&&(RUMBO.SKINS[S.skin]||S.skin==="clasico")&&skinOn(S.skin)?S.skin:null);

function skTile(k,i){
 var egg=k==="clasico",c=k&&!egg?byId[k]:null,on=skinOn(k),use=(S.skin||"")===k,pg=c?progOf(k):null;
 var sub=use?"En uso":egg?"Secreto":on?(k?esc(shortName(c)):"El original"):picked(k)?pg.done+" de "+pg.total:"Sin agregar";
 return '<button type="button" class="pf-sk'+(use?" is-use":"")+(on?"":" is-off")+' at-in" style="--i:'+Math.min(i,8)+'" data-k="'+k+'" aria-label="'+esc(skinName(k))+', '+(use?"en uso":on?"ganado":"por ganar")+'">'+
  '<span class="pf-sk-rb">'+skinImg(k,!on)+'</span>'+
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
 var egg=k==="clasico",c=k&&!egg?byId[k]:null,on=skinOn(k),use=(S.skin||"")===k,pg=c?progOf(k):null,left=pg?pg.total-pg.done:0,inMap=c?picked(k):true;
 var el=document.createElement("div");el.className="ui-sheet pf-sheet";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","pfSkT");
 var txt=egg?"El Rumbo de antes, de cuando apenas se estaba armando. Lo encontraste: es tuyo, gratis.":!k?"Es Rumbo como lo conociste: gorro de aviador, gafas y tenis azules.":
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
  if(a==="use"){setSkin(k);sfx("traje");skRefresh();uiToast("Listo: ahora eres "+skinName(k))}
  else if(a==="go"){if(PFSUB&&PFSUB._close)PFSUB._close();setTimeout(function(){openCareer(k)},RM()?0:320)}
  else if(a==="add"){if(PFSUB&&PFSUB._close)PFSUB._close();setTimeout(function(){openPicker("edit",c.area)},RM()?0:320)}
 }});
 setTimeout(function(){uiFocus(el.querySelector(".ui-btn"))},60);
}
function openSkins(){
 var won=skinsWon().length+1+(eggOn()?1:0),tot=Object.keys(RUMBO.SKINS).length+1+(eggOn()?1:0);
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
/* v185: insignia del rango: un foco (la claridad) sobre una medalla del color de tu rango; cada rango le suma rayos de luz */
var PF_RC=["#8E9AAF","#4FA3D9","#2E9E62","#E9A21E","#E8603C","#8B5CF6","#C9971A"];
function pfBadge(i,sz){var c=PF_RC[i]||PF_RC[0],nr=[0,3,5,7,9,11,13][i]||0,g="";
 for(var j=0;j<nr;j++){var a=Math.PI*(1.1+.8*(nr>1?j/(nr-1):.5)),x1=18+Math.cos(a)*9.6,y1=15.5+Math.sin(a)*9.6,x2=18+Math.cos(a)*13,y2=15.5+Math.sin(a)*13;g+='<path d="M'+x1.toFixed(1)+' '+y1.toFixed(1)+'L'+x2.toFixed(1)+' '+y2.toFixed(1)+'"/>'}
 return '<svg class="pf-bdg" width="'+sz+'" height="'+sz+'" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16.6" fill="'+c+'" stroke="'+(i>=5?'#F6C453':'#FFFFFF')+'" stroke-width="1.8"/><circle cx="18" cy="18" r="13.4" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="1"/>'+
  '<g stroke="#FFE7A0" stroke-width="1.9" stroke-linecap="round">'+g+'</g><path d="M18 9.4a6.3 6.3 0 0 0-3.7 11.4c.7.5 1.1 1.3 1.1 2.1h5.2c0-.8.4-1.6 1.1-2.1A6.3 6.3 0 0 0 18 9.4Z" fill="#FFE27A" stroke="#B9861A" stroke-width=".8"/><path d="M15.8 13.2a3 3 0 0 1 2.2-1.4" fill="none" stroke="#FFF8DC" stroke-width="1.3" stroke-linecap="round"/><rect x="15.3" y="23.6" width="5.4" height="2" rx=".6" fill="#F4F1EA"/><rect x="15.8" y="26.2" width="4.4" height="1.7" rx=".6" fill="#DCD6CA"/></svg>'}
/* fondo de la portada: un mapa topográfico (curvas de nivel), una ruta punteada y una rosa de los vientos */
var PF_TOPO=null;
function pfTopo(){if(PF_TOPO)return PF_TOPO;var r=(function(q){return function(){q=(q*16807)%2147483647;return (q-1)/2147483646}})(97),f=function(n){return n.toFixed(1)},g="";
 [[90,70,9],[330,40,7],[520,150,8],[220,210,6]].forEach(function(m){var cx=m[0],cy=m[1],ph=[r()*6,r()*6,r()*6];
  for(var k=1;k<=m[2];k++){var R=k*13,d="";for(var i=0;i<=48;i++){var a=i/48*Math.PI*2,w=1+.16*Math.sin(a*2+ph[0]+k*.2)+.09*Math.sin(a*3+ph[1])+.05*Math.sin(a*5+ph[2]);
   d+=(i?"L":"M")+f(cx+Math.cos(a)*R*w*1.25)+" "+f(cy+Math.sin(a)*R*w*.85)}g+='<path d="'+d+'Z"'+(k%4===0?' class="pf-tp-i"':'')+'/>'}});
 return PF_TOPO='<svg class="pf-tp" viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice"><g class="pf-tp-g">'+g+'</g>'+
  '<path class="pf-tp-rt" d="M-10 220C80 180 120 120 210 130S330 210 420 150 520 40 610 60"/>'+
  
  '<g class="pf-tp-cr" transform="translate(548 200)"><circle r="20"/><path d="M0 -28L4 -4L0 0L-4 -4ZM0 28L-4 4L0 0L4 4ZM-28 0L-4 4L0 0L-4 -4ZM28 0L4 -4L0 0L4 4Z"/></g></svg>'}
/* v185: rangos de saber (antes eran de barco): suben con las lecciones que terminas */
var PF_RANKS=[[0,"Curioso"],[3,"Aprendiz"],[8,"Conocedor"],[15,"Entendido"],[25,"Experto"],[40,"Sabio"],[60,"Maestro"]];
/* ---------- bitácora (v121): lo de abajo de Yo ----------
   Tu semana (qué días hiciste al menos una lección, de lunes a domingo) y las carreras de tu mapa con su avance
   y la siguiente lección: tocarla te lleva a su plaza. Nada de cajas: filas sobre el fondo, como en Atlas. */
function pfLog(days){
 var D=S.days||[],d0=new Date(),wd=(d0.getDay()+6)%7,mon=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()-wd),L="LMMJVSD",n=0,cells="";
 var ymd=function(d){return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)};
 for(var i=0;i<7;i++){var d=new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+i),on=D.indexOf(ymd(d))>-1,fut=i>wd;if(on)n++;
  cells+='<li class="lg-d'+(on?' is-on':'')+(i===wd?' is-hoy':'')+(fut?' is-fut':'')+'"><i aria-hidden="true">'+(on?'<svg viewBox="0 0 24 24"><path d="M12 3c1.2 3.6 5.8 5.5 5.8 10.7A5.8 5.8 0 0 1 12 19.6a5.8 5.8 0 0 1-5.8-6c0-2.4 1.1-4 2.3-5.1.3 2 1.2 3.1 2.5 3.3C10.6 9.2 10.7 5.8 12 3Z" fill="#FF6B5A"/><path d="M12 12c.7 1.7 2.6 2.4 2.6 4.6a2.6 2.6 0 0 1-5.2.2c0-1.5 1.1-2.1 2.6-4.8Z" fill="#FFC447"/></svg>':'')+'</i><span>'+L[i]+'</span></li>'}
 var hoy=D.indexOf(ymd(d0))>-1;
 var msg=hoy?(days>1?'Llevas '+days+' días seguidos. Mañana sigue la racha.':'Hoy ya cuenta. Vuelve mañana y empiezas racha.'):(days?'Haz una lección hoy y no pierdes tus '+days+' '+(days===1?'día':'días')+'.':'Una lección hoy enciende tu primer día.');
 var h='<section class="lg at-in" style="--i:2" aria-labelledby="lgT"><h3 id="lgT" class="lg-h">Tu bitácora</h3>'+
  '<div class="lg-wk"><div class="lg-wk-t"><b>Esta semana</b><small>'+n+' de 7</small></div><ol class="lg-days" aria-label="Días con lección esta semana: '+n+' de 7">'+cells+'</ol><p class="lg-msg">'+msg+'</p></div>';
 var M=MC().map(function(c){return {c:c,p:progOf(c.id),nx:nextLesson(c.id)}}).sort(function(a,b){var fa=a.p.done>=a.p.total,fb=b.p.done>=b.p.total;if(fa!==fb)return fa?1:-1;return b.p.p-a.p.p}).slice(0,3);
 h+='<div class="lg-cs"><div class="lg-wk-t"><b>Sigue donde te quedaste</b>'+(MC().length>3?'<small>'+MC().length+' en tu mapa</small>':'')+'</div>';
 if(!M.length)h+='<p class="lg-msg">Todavía no tienes carreras en tu mapa.</p><button type="button" class="lg-pick" id="lgPick">Elegir carreras'+ico("next","")+'</button>';
 else h+='<ul class="lg-list">'+M.map(function(m){var c=m.c,fin=m.p.done>=m.p.total,sy=typeof SIMB!=="undefined"&&SIMB.has(c.id)?SIMB.icon(c.id,"a",40):'<span class="lg-ini">'+esc(c.name.charAt(0))+'</span>';
  return '<li><button type="button" class="lg-car" data-id="'+c.id+'" style="--c:'+c.color+'" aria-label="'+esc(shortName(c))+': '+m.p.done+' de '+m.p.total+' lecciones'+(fin?'. Terminada':m.nx?'. Siguiente: '+esc(m.nx):'')+'">'+
   '<span class="lg-sy">'+sy+'</span><span class="lg-tx"><b>'+esc(shortName(c))+'</b><span class="lg-bar"><i style="width:'+Math.round(m.p.p*100)+'%"></i></span><small>'+(fin?'¡Terminada! Repasa cuando quieras':m.nx?'Sigue: '+esc(m.nx):'')+'</small></span>'+
   '<span class="lg-n">'+m.p.done+'<em>/'+m.p.total+'</em></span>'+ico("next","lg-go")+'</button></li>'}).join("")+'</ul>';
 return h+'</div></section>'}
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
   '<span class="pf-hg-rb">'+skinImg(k,!on)+'</span><b>'+esc(skinShort(k))+'</b>'+tag+'</button></div>'}).join("")+'</div></div>'}
function dragRail(rail,onMove){if(!rail||rail._dr)return;rail._dr=1;var x0=0,s0=0,down=false,moved=false;
 rail.addEventListener("pointerdown",function(e){if(e.pointerType!=="mouse"||e.button)return;down=true;moved=false;x0=e.clientX;s0=rail.scrollLeft;rail.classList.add("is-drag")});
 window.addEventListener("pointermove",function(e){if(!down)return;var dx=e.clientX-x0;if(Math.abs(dx)>4)moved=true;rail.scrollLeft=s0-dx});
 window.addEventListener("pointerup",function(){if(!down)return;down=false;rail.classList.remove("is-drag");if(moved)setTimeout(function(){moved=false},0)});
 rail.addEventListener("click",function(e){if(moved){e.preventDefault();e.stopPropagation();moved=false}},true)}
function pfSwing(rail,keep){if(!rail)return;dragRail(rail);if(RM())return;var last=rail.scrollLeft,t0=performance.now(),a=0,v=0,raf=0;
 function step(){var now=performance.now(),dt=Math.min(50,now-t0)/16;t0=now;var sl=rail.scrollLeft,vel=(sl-last)/Math.max(dt,.5);last=sl;
  /* resorte: la velocidad del arrastre empuja los trajes y regresan solos al centro */
  v+=(-vel*.55-a)*.12*dt;v*=Math.pow(.86,dt);a+=v*dt;a=Math.max(-22,Math.min(22,a));put(a);
  if(Math.abs(a)>.05||Math.abs(v)>.05||Math.abs(vel)>.1)raf=requestAnimationFrame(step);else{raf=0;put(0)}}
 /* el giro se pone en cada gancho (no en una variable heredada del riel, que obligaba a recalcular todo el armario en cada cuadro) */
 var hs=rail.querySelectorAll(".pf-hg"),la=null;function put(x){var t=x?"rotate("+x.toFixed(1)+"deg)":"";if(t===la)return;la=t;for(var i=0;i<hs.length;i++)hs[i].style.transform=t}
 var ix=-1,tk=0;
 rail.addEventListener("scroll",function(){if(!raf){t0=performance.now();raf=requestAnimationFrame(step)}
  /* cada traje que pasa hace «clic», como pasar ganchos en un armario */
  var i=Math.round(rail.scrollLeft/116),now=performance.now();if(i!==ix){if(ix>=0&&now-tk>45&&typeof sfx==="function"){sfx("tick",{p:.9+(i%5)*.05});tk=now}ix=i}},{passive:true});
 /* al abrir, el armario se asoma un poco para que se note que se desliza */
 var u=!keep&&rail.querySelector(".is-use");if(u&&u.parentNode.offsetLeft>rail.clientWidth*.6)rail.scrollLeft=u.parentNode.offsetLeft-24}
/* ---------- medallas de las torres ---------- */
var PF_MD2=["#F6B53D","#2F86C6","#2F80ED","#2E9E62","#8A5CC7","#D9487A","#14323F","#3FB6B0"];
function pfHash(t){var h=2166136261;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function pfShade(hex,k){var n=parseInt(String(hex).replace("#",""),16);if(isNaN(n))return hex;var r=n>>16,g=n>>8&255,b=n&255,f=function(v){return Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)))};return "#"+((1<<24)+(f(r)<<16)+(f(g)<<8)+f(b)).toString(16).slice(1)}
/* ---------- trofeos: una escultura dorada distinta por carrera, sobre su pedestal ----------
   No son medallas redondas: cada carrera tiene su objeto (corazón con estetoscopio, átomo, balanza, claqueta, gorro de chef…)
   hecho en oro, con detalles esmaltados del color de la carrera, sobre un pedestal de madera con placa y collar dorado. */
var TROF=(function(){
 /* t(d,w): trazo grueso dorado con contorno */
 function t(d,w){return '<path d="'+d+'" fill="none" stroke="#7A4E0C" stroke-width="'+(w+3)+'"/><path d="'+d+'" fill="none" stroke="{G}" stroke-width="'+w+'"/>'}
 function gear(cx,cy,R,r,n){var q="";for(var i=0;i<n*4;i++){var a=i/(n*4)*Math.PI*2,rr=(i%4<2)?R:r;q+=(i?"L":"M")+(cx+Math.cos(a)*rr).toFixed(1)+" "+(cy+Math.sin(a)*rr).toFixed(1)}return q+"Z"}
 function hex(cx,cy,R,rot){var q="";for(var i=0;i<6;i++){var a=(rot||0)+i*Math.PI/3;q+=(i?"L":"M")+(cx+Math.cos(a)*R).toFixed(1)+" "+(cy+Math.sin(a)*R).toFixed(1)}return q+"Z"}
 var S={
 medicina:'<path d="M50 84C26 68 18 54 18 42C18 30 27 23 36 23C43 23 47 27 50 32C53 27 57 23 64 23C73 23 82 30 82 42C82 54 74 68 50 84Z" fill="{G}"/><path d="M30 12C30 34 40 42 50 42C60 42 70 34 70 12M50 42C50 58 60 60 64 66" fill="none" stroke="{A}" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="11" r="3.5" fill="{AD}"/><circle cx="70" cy="11" r="3.5" fill="{AD}"/><circle cx="65" cy="70" r="6.5" fill="#E6ECF2"/><circle cx="65" cy="70" r="3" fill="{A}" stroke="none"/>',
 nutricion:'<path d="M50 34C40 26 22 28 20 48C18 68 34 86 44 84C47 83 48 82 50 82C52 82 53 83 56 84C66 86 82 68 80 48C78 28 60 26 50 34Z" fill="{G}"/><path d="M50 34C50 26 52 20 57 15" fill="none" stroke-width="3.5"/><path d="M54 24C60 14 72 13 77 17C71 26 61 28 54 24Z" fill="{A}"/>',
 psicologia:t("M50 16V84",8)+t("M26 24C26 50 34 60 50 60C66 60 74 50 74 24",8)+t("M38 84H62",8)+'<circle cx="50" cy="16" r="4" fill="{A}"/>',
 veterinaria:'<path d="M50 52C38 52 28 64 30 74C32 82 42 80 50 80C58 80 68 82 70 74C72 64 62 52 50 52Z" fill="{G}"/><ellipse cx="27" cy="44" rx="7" ry="9.5" transform="rotate(-22 27 44)" fill="{G}"/><ellipse cx="41" cy="30" rx="7" ry="10" transform="rotate(-8 41 30)" fill="{G}"/><ellipse cx="59" cy="30" rx="7" ry="10" transform="rotate(8 59 30)" fill="{G}"/><ellipse cx="73" cy="44" rx="7" ry="9.5" transform="rotate(22 73 44)" fill="{G}"/><path d="M50 74C44 70 42 67 42 64C42 61 45 60 47 61C48 61.5 49 62.5 50 63.5C51 62.5 52 61.5 53 61C55 60 58 61 58 64C58 67 56 70 50 74Z" fill="{A}"/>',
 civil:t("M16 88Q50 58 84 88",5)+'<rect x="28" y="24" width="6" height="58" fill="{G}"/><rect x="66" y="24" width="6" height="58" fill="{G}"/><rect x="12" y="62" width="76" height="6" rx="1.5" fill="{G}"/><path d="M12 62Q31 36 31 26M31 26Q50 56 69 26M69 26Q69 36 88 62M40 39V62M45 42V62M50 43V62M55 42V62M60 39V62" fill="none" stroke="{A}" stroke-width="2"/>',
 mecatronica:'<path d="M28 88H72L67 78H33Z" fill="{G}"/><circle cx="50" cy="75" r="7" fill="{A}"/>'+t("M50 73L37 46",9)+'<circle cx="37" cy="46" r="6.5" fill="{A}"/>'+t("M37 46L64 30",8)+'<circle cx="64" cy="30" r="5.5" fill="{A}"/>'+t("M66 28L74 17",4)+t("M67 32L79 31",4),
 aeroespacial:'<path d="M44 72C44 82 50 90 50 90C50 90 56 82 56 72Z" fill="#FFE08A"/><path d="M38 52L25 72L38 68ZM62 52L75 72L62 68Z" fill="{A}"/><path d="M50 8C63 21 65 40 62 68H38C35 40 37 21 50 8Z" fill="{G}"/><circle cx="50" cy="36" r="7.5" fill="{AD}"/><circle cx="47.5" cy="33.5" r="2.2" fill="#fff" stroke="none"/><rect x="42" y="66" width="16" height="6" rx="1.5" fill="{G}"/>',
 ambiental:'<path d="M45 90L47 60H53L55 90Z" fill="{G}"/><circle cx="34" cy="52" r="14" fill="{G}"/><circle cx="66" cy="52" r="14" fill="{G}"/><circle cx="50" cy="38" r="21" fill="{G}"/><path d="M40 30C42 22 52 20 56 24C52 32 44 34 40 30ZM60 48C64 42 72 42 74 46C70 52 64 52 60 48Z" fill="{A}"/>',
 computacion:'<rect x="24" y="24" width="52" height="38" rx="3.5" fill="{G}"/><rect x="29.5" y="29.5" width="41" height="27" rx="2" fill="{AD}"/><path d="M41 38L35 43L41 48M59 38L65 43L59 48M53 36L47 50" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M14 72H86L79 62H21Z" fill="{G}"/><rect x="42" y="66" width="16" height="2.6" rx="1.3" fill="{A}" stroke="none"/>',
 datos:'<rect x="20" y="58" width="12" height="30" rx="1.5" fill="{G}"/><rect x="36" y="44" width="12" height="44" rx="1.5" fill="{G}"/><rect x="52" y="52" width="12" height="36" rx="1.5" fill="{G}"/><rect x="68" y="30" width="12" height="58" rx="1.5" fill="{G}"/><path d="M22 48L42 32L58 40L78 16" fill="none" stroke="{A}" stroke-width="3.5"/><path d="M80 12L70 15L77 22Z" fill="{A}" stroke="{A}"/><circle cx="42" cy="32" r="3.5" fill="#fff" stroke="{A}"/><circle cx="58" cy="40" r="3.5" fill="#fff" stroke="{A}"/>',
 biotec:'<path d="M41 18H59M38 33H62M43 41H57M43 58H57M38 66H62M41 82H59" stroke="{A}" stroke-width="3.2"/>'+t("M36 12C36 24 64 24 64 37C64 50 36 50 36 62C36 74 64 74 64 87",6)+t("M64 12C64 24 36 24 36 37C36 50 64 50 64 62C64 74 36 74 36 87",6),
 fisica:t("M20 50A30 11 0 1 0 80 50A30 11 0 1 0 20 50",4.5)+'<g transform="rotate(60 50 50)">'+t("M20 50A30 11 0 1 0 80 50A30 11 0 1 0 20 50",4.5)+'</g><g transform="rotate(-60 50 50)">'+t("M20 50A30 11 0 1 0 80 50A30 11 0 1 0 20 50",4.5)+'</g><circle cx="50" cy="50" r="8" fill="{A}"/><circle cx="80" cy="50" r="3.6" fill="#fff"/><circle cx="35" cy="24" r="3.6" fill="#fff"/><circle cx="35" cy="76" r="3.6" fill="#fff"/>',
 derecho:t("M50 20V82",5)+t("M22 28H78",4)+'<path d="M22 28L14 52M22 28L30 52M78 28L70 52M78 28L86 52" fill="none" stroke-width="1.2"/><path d="M12 52H32C32 61 12 61 12 52ZM68 52H88C88 61 68 61 68 52Z" fill="{G}"/><circle cx="50" cy="17" r="4.5" fill="{G}"/><circle cx="50" cy="28" r="3.6" fill="{A}"/><path d="M36 88H64L59 80H41Z" fill="{G}"/>',
 negocios:'<path d="M40 40V32C40 29 42 27 45 27H55C58 27 60 29 60 32V40" fill="none" stroke="{G}" stroke-width="4.5"/><rect x="16" y="38" width="68" height="46" rx="6" fill="{G}"/><rect x="16" y="54" width="68" height="7" fill="{A}"/><rect x="44" y="50" width="12" height="15" rx="2.5" fill="{G}"/><path d="M22 44H40" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>',
 finanzas:'<rect x="18" y="64" width="24" height="24" fill="{G}"/><path d="M18 70H42M18 76H42M18 82H42" stroke-width="1"/><ellipse cx="30" cy="64" rx="12" ry="4" fill="#FFE7A0"/><rect x="44" y="50" width="24" height="38" fill="{G}"/><path d="M44 56H68M44 62H68M44 68H68M44 74H68M44 80H68" stroke-width="1"/><ellipse cx="56" cy="50" rx="12" ry="4" fill="#FFE7A0"/><path d="M16 46L36 34L50 40L76 18" fill="none" stroke="{A}" stroke-width="4"/><path d="M80 14L69 16L76 25Z" fill="{A}" stroke="{A}"/>',
 educacion:'<path d="M50 80C40 74 28 74 16 78V56C28 52 40 52 50 58ZM50 80C60 74 72 74 84 78V56C72 52 60 52 50 58Z" fill="{G}"/><path d="M34 40V48C34 53 66 53 66 48V40L50 46Z" fill="{AD}"/><path d="M50 20L84 32L50 44L16 32Z" fill="{A}"/>'+'<path d="M50 32L74 36V50" fill="none" stroke="{G}" stroke-width="2.4"/><rect x="71" y="49" width="6" height="8" rx="1.5" fill="{G}"/>',
 arquitectura:'<path d="M32 64Q50 56 68 64" fill="none" stroke="{A}" stroke-width="3"/>'+t("M50 22L30 86",6)+t("M50 22L70 86",6)+'<rect x="46.5" y="6" width="7" height="9" rx="2" fill="{G}"/><circle cx="50" cy="20" r="7" fill="{G}"/><circle cx="50" cy="20" r="3" fill="{A}"/>',
 moda:t("M50 66V84",4)+t("M36 90L50 84L64 90",4)+'<rect x="45.5" y="10" width="9" height="9" rx="3" fill="{G}"/><path d="M38 20C34 30 36 38 40 44C36 50 34 58 36 66H64C66 58 64 50 60 44C64 38 66 30 62 20C56 16 44 16 38 20Z" fill="{G}"/><path d="M37 44C45 49 55 49 63 44" fill="none" stroke="{A}" stroke-width="4"/><path d="M41 46.5L42 49M46 47.8V50.6M51 48V50.8M56 47.6L55.6 50.4M60.6 46L59.6 48.6" stroke="#fff" stroke-width="1"/>',
 comunicacion:t("M32 34C32 58 68 58 68 34",4)+t("M50 56V80",5)+'<ellipse cx="50" cy="84" rx="17" ry="5" fill="{G}"/><rect x="37" y="12" width="26" height="36" rx="13" fill="{G}"/><path d="M39 22H61M38 28H62M38 34H62M39 40H61" stroke-width="1"/><rect x="35" y="45" width="30" height="6" rx="2.5" fill="{A}"/>',
 cine:'<rect x="18" y="44" width="64" height="42" rx="3" fill="#1E2A38"/><rect x="18" y="38" width="64" height="9" rx="1.5" fill="{G}"/><path d="M26 38L32 47M38 38L44 47M50 38L56 47M62 38L68 47M74 38L80 47" stroke="#1E2A38" stroke-width="4" stroke-linecap="butt"/><g transform="rotate(-14 18 36)"><rect x="18" y="27" width="64" height="9" rx="1.5" fill="{G}"/><path d="M26 27L32 36M38 27L44 36M50 27L56 36M62 27L68 36M74 27L80 36" stroke="#1E2A38" stroke-width="4" stroke-linecap="butt"/></g><path d="M26 58H74M26 68H62M26 78H52" stroke="{A}" stroke-width="2.6"/>',
 enfermeria:'<path d="M22 58C24 40 36 30 50 30C64 30 76 40 78 58Z" fill="{G}"/><rect x="20" y="56" width="60" height="12" rx="4" fill="{G}"/><path d="M46 36H54V42H60V50H54V56H46V50H40V42H46Z" fill="{A}"/><path d="M24 62H76" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>',
 odontologia:'<path d="M34 16C26 16 21 24 21 35C21 47 28 53 30 63C32 75 34 86 40 86C46 86 44 70 50 70C56 70 54 86 60 86C66 86 68 75 70 63C72 53 79 47 79 35C79 24 74 16 66 16C60 16 56 20 50 20C44 20 40 16 34 16Z" fill="{G}"/><path d="M29 30C30 24 34 22 38 23" fill="none" stroke="#fff" stroke-width="3" stroke-opacity=".7"/><path d="M76 10L78 15L83 17L78 19L76 24L74 19L69 17L74 15Z" fill="{A}" stroke="{A}" stroke-width="1"/>',
 fisioterapia:'<g transform="rotate(-28 50 48)"><circle cx="43" cy="18" r="8" fill="{G}"/><circle cx="57" cy="18" r="8" fill="{G}"/><circle cx="43" cy="78" r="8" fill="{G}"/><circle cx="57" cy="78" r="8" fill="{G}"/><rect x="43" y="18" width="14" height="60" fill="{G}" stroke="none"/><path d="M43 22V74M57 22V74" fill="none"/><rect x="40" y="42" width="20" height="13" rx="2" fill="{A}"/><path d="M44 46H56M44 51H56" stroke="#fff" stroke-opacity=".6" stroke-width="1.4"/></g>'+t("M50 82V88",5),
 qfb:'<g transform="rotate(-35 50 46)"><path d="M50 32H38A14 14 0 0 0 38 60H50Z" fill="{A}"/><path d="M50 32H62A14 14 0 0 1 62 60H50Z" fill="{G}"/><path d="M40 37H48" stroke="#fff" stroke-opacity=".6" stroke-width="2.6"/></g><circle cx="30" cy="76" r="9" fill="{G}"/><path d="M23 76H37" stroke-width="1.4"/><circle cx="70" cy="80" r="6" fill="{G}"/>',
 educfisica:t("M50 54V86",4)+t("M22 46H78",5)+'<rect x="15" y="30" width="9" height="32" rx="2.5" fill="{G}"/><rect x="25" y="35" width="7" height="22" rx="2" fill="{A}"/><rect x="76" y="30" width="9" height="32" rx="2.5" fill="{G}"/><rect x="68" y="35" width="7" height="22" rx="2" fill="{A}"/>',
 industrial:'<path d="'+gear(50,46,32,25,10)+'" fill="{G}"/><circle cx="50" cy="46" r="15" fill="{AD}"/><circle cx="50" cy="46" r="7" fill="{G}"/>'+t("M50 78V86",6),
 mecanica:t("M38 78L66 30",9)+'<circle cx="36" cy="80" r="10.5" fill="{G}"/><circle cx="68" cy="26" r="10.5" fill="{G}"/><path d="'+hex(36,80,5.2,.3)+'" fill="{A}"/><path d="'+hex(68,26,5.2,.3)+'" fill="{A}"/>',
 electrica:'<path d="M58 8L26 52H46L38 90L76 40H55L66 8Z" fill="{G}"/><path d="M80 22L86 18M82 30H89M18 66L12 70M20 74L14 80" stroke="{A}" stroke-width="3"/>',
 electronica:'<path d="M37 22V30M45 22V30M55 22V30M63 22V30M37 70V78M45 70V78M55 70V78M63 70V78M22 37H30M22 45H30M22 55H30M22 63H30M70 37H78M70 45H78M70 55H78M70 63H78" stroke="{G}" stroke-width="3.4"/><rect x="30" y="30" width="40" height="40" rx="4" fill="{AD}"/><rect x="38" y="38" width="24" height="24" rx="2" fill="{G}"/><circle cx="35" cy="35" r="1.8" fill="#fff" stroke="none"/>'+t("M50 80V88",5),
 quimicaing:'<path d="M44 12H56V36L76 80C78 86 74 89 70 89H30C26 89 22 86 24 80L44 36Z" fill="{G}"/><path d="M31.5 64H68.5L75.5 80C77 85 74 87 70 87H30C26 87 23 85 24.5 80Z" fill="{A}" stroke="none"/><circle cx="44" cy="74" r="3" fill="#fff" stroke="none"/><circle cx="54" cy="68" r="2.2" fill="#fff" stroke="none"/><circle cx="58" cy="78" r="1.8" fill="#fff" stroke="none"/><rect x="41" y="9" width="18" height="5" rx="2" fill="{G}"/>',
 biomedica:'<rect x="18" y="22" width="64" height="46" rx="6" fill="{G}"/><rect x="24" y="28" width="52" height="34" rx="3" fill="#1E2A38"/><path d="M27 46H38L42 35L47 57L52 39L55 46H73" fill="none" stroke="{A}" stroke-width="2.6"/><path d="M44 68L40 86H60L56 68Z" fill="{G}"/>',
 ia:t("M50 28V16",3)+'<circle cx="50" cy="13" r="4.5" fill="{A}"/><rect x="19" y="40" width="7" height="15" rx="2.5" fill="{G}"/><rect x="74" y="40" width="7" height="15" rx="2.5" fill="{G}"/><rect x="25" y="26" width="50" height="42" rx="11" fill="{G}"/><circle cx="39" cy="45" r="6.5" fill="{A}"/><circle cx="61" cy="45" r="6.5" fill="{A}"/><circle cx="37" cy="43" r="2" fill="#fff" stroke="none"/><circle cx="59" cy="43" r="2" fill="#fff" stroke="none"/><rect x="40" y="56" width="20" height="5" rx="2.5" fill="{AD}"/><rect x="43" y="68" width="14" height="8" fill="{G}"/><path d="M28 88C28 80 37 76 50 76C63 76 72 80 72 88Z" fill="{G}"/>',
 ciberseguridad:t("M36 46V34C36 20 64 20 64 34V46",7)+'<rect x="24" y="44" width="52" height="42" rx="8" fill="{G}"/><circle cx="50" cy="60" r="5.5" fill="{AD}"/><path d="M47 62L45 75H55L53 62Z" fill="{AD}"/><path d="M30 50V64" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>',
 quimica:(function(){var P=[],q="",o="";for(var i=0;i<6;i++){var a=-Math.PI/2+i*Math.PI/3;P.push([50+Math.cos(a)*18,50+Math.sin(a)*18])}
   for(i=0;i<6;i++){var A1=P[i],B=P[(i+1)%6];q+="M"+A1[0].toFixed(1)+" "+A1[1].toFixed(1)+"L"+B[0].toFixed(1)+" "+B[1].toFixed(1)}
   q+="M"+P[0][0].toFixed(1)+" "+P[0][1].toFixed(1)+"L50 14M"+P[3][0].toFixed(1)+" "+P[3][1].toFixed(1)+"L50 86";
   o=P.map(function(p,i){return '<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="6.5" fill="'+(i%2?'{A}':'{G}')+'"/>'}).join("");
   return t(q,4)+o+'<circle cx="50" cy="13" r="7.5" fill="{A}"/><circle cx="50" cy="86" r="5.5" fill="{G}"/>'})(),
 biologia:'<path d="M24 88H76L71 80H29Z" fill="{G}"/>'+t("M60 80C72 70 72 46 58 34",7)+'<rect x="32" y="58" width="32" height="5" rx="2" fill="{G}"/>'+t("M47 52L37 20",10)+t("M37 20L35 12",7)+t("M47 52L49 57",5)+'<circle cx="63" cy="54" r="5" fill="{A}"/><path d="M35 11L36 14" stroke="{A}" stroke-width="7"/>',
 matematicas:t("M22 30C30 26 66 26 80 27",7)+t("M38 29C38 52 36 70 27 84",7)+t("M62 29V74C62 82 70 85 77 78",7)+'<circle cx="80" cy="26" r="3" fill="{A}"/>',
 contaduria:'<rect x="28" y="12" width="44" height="76" rx="7" fill="{G}"/><rect x="34" y="19" width="32" height="15" rx="2.5" fill="{AD}"/><path d="M50 30V24H56M60 24V30" fill="none" stroke="#fff" stroke-width="1.6"/>'+[0,1,2,3].map(function(r){return [0,1,2].map(function(c){var last=r===3&&c===2;return '<rect x="'+(34+c*11)+'" y="'+(42+r*11)+'" width="9" height="8" rx="2" fill="'+(last?'{A}':'#fff')+'" stroke-width="1"/>'}).join("")}).join(""),
 economia:'<circle cx="48" cy="22" r="8.5" fill="{G}" stroke="{A}" stroke-width="2.4"/><path d="M48 18V26" stroke="{A}" stroke-width="2"/><ellipse cx="48" cy="58" rx="29" ry="21" fill="{G}"/><path d="M62 40L67 29L72 43Z" fill="{G}"/><ellipse cx="77" cy="58" rx="6" ry="7.5" fill="{G}"/><circle cx="75.5" cy="56" r="1.2" fill="#7A4E0C" stroke="none"/><circle cx="78.5" cy="60" r="1.2" fill="#7A4E0C" stroke="none"/><circle cx="66" cy="50" r="2" fill="#2A1A08" stroke="none"/><rect x="40" y="37" width="15" height="3.4" rx="1.7" fill="#7A4E0C"/><rect x="29" y="72" width="8" height="14" rx="2" fill="{G}"/><rect x="55" y="72" width="8" height="14" rx="2" fill="{G}"/><path d="M19 56C13 56 12 50 16 49" fill="none" stroke-width="2.4"/><path d="M30 66C40 72 56 72 66 66" fill="none" stroke="{A}" stroke-width="3"/>',
 actuaria:'<path d="M50 18L80 32L50 46L20 32Z" fill="#FFE7A0"/><path d="M20 32L50 46V84L20 70Z" fill="{G}"/><path d="M80 32L50 46V84L80 70Z" fill="#D9A23A"/><ellipse cx="50" cy="32" rx="4.5" ry="2.8" fill="{A}" stroke="none"/><ellipse cx="29" cy="50" rx="3" ry="4" fill="{A}" stroke="none"/><ellipse cx="41" cy="66" rx="3" ry="4" fill="{A}" stroke="none"/><ellipse cx="58" cy="52" rx="3" ry="4" fill="{A}" stroke="none"/><ellipse cx="65" cy="61" rx="3" ry="4" fill="{A}" stroke="none"/><ellipse cx="72" cy="70" rx="3" ry="4" fill="{A}" stroke="none"/>',
 mercadotecnia:'<path d="M80 36Q88 50 80 64M86 28Q97 50 86 72" fill="none" stroke="{A}" stroke-width="3"/><path d="M40 56L45 74H53L49 56Z" fill="{G}"/><rect x="18" y="41" width="12" height="18" rx="3" fill="{G}"/><path d="M28 42L70 20V80L28 58Z" fill="{G}"/><ellipse cx="70" cy="50" rx="6" ry="30" fill="{AD}"/><path d="M34 46L62 30" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>',
 comext:t("M50 6V26",2.4)+'<path d="M50 26C50 32 44 32 44 28" fill="none" stroke-width="2.6"/><path d="M50 30L22 44M50 30L78 44" stroke-width="1.6"/><rect x="16" y="44" width="68" height="40" rx="2.5" fill="{A}"/><path d="M24 48V80M32 48V80M40 48V80M48 48V80M56 48V80M64 48V80M72 48V80" stroke="{AD}" stroke-width="2.2"/><rect x="16" y="42" width="68" height="6" rx="1.5" fill="{G}"/><rect x="16" y="82" width="68" height="6" rx="1.5" fill="{G}"/>',
 turismo:'<path d="M43 72L44 80M57 72L56 80" stroke-width="1.6"/><path d="M50 8C30 8 18 24 18 40C18 56 34 64 42 72H58C66 64 82 56 82 40C82 24 70 8 50 8Z" fill="{G}"/><path d="M50 8C40 22 40 56 45 72H55C60 56 60 22 50 8Z" fill="{A}"/><path d="M28 32C30 22 36 16 42 14" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><rect x="41" y="79" width="18" height="10" rx="2" fill="{G}"/><path d="M41 83H59" stroke-width="1"/>',
 politicas:'<g transform="rotate(-8 50 30)"><rect x="40" y="12" width="20" height="26" rx="1.5" fill="#fff"/><path d="M44 25L48 29L56 20" fill="none" stroke="{A}" stroke-width="2.6"/></g><rect x="22" y="38" width="56" height="9" rx="2" fill="{G}"/><rect x="38" y="40.5" width="24" height="3.6" rx="1.8" fill="#7A4E0C"/><rect x="24" y="46" width="52" height="40" rx="3" fill="{G}"/><circle cx="50" cy="66" r="9" fill="{A}"/><path d="M50 60L52 64.5L57 65L53.3 68.2L54.4 73L50 70.6L45.6 73L46.7 68.2L43 65L48 64.5Z" fill="#fff" stroke="none"/>',
 rrii:t("M50 72V84",4)+'<ellipse cx="50" cy="87" rx="15" ry="4" fill="{G}"/><circle cx="50" cy="44" r="25" fill="{A}"/><path d="M36 30C42 23 54 26 52 35C50 42 42 44 37 40C34 37 33 34 36 30ZM56 47C63 43 71 49 67 57C63 63 56 62 55 56Z" fill="{G}" stroke-width="1.2"/>'+t("M50 15A29 29 0 0 1 50 73",4),
 sociologia:'<circle cx="28" cy="43" r="7.5" fill="{A}"/><path d="M15 76C15 62 21 56 28 56C35 56 41 62 41 76Z" fill="{A}"/><circle cx="72" cy="43" r="7.5" fill="{A}"/><path d="M59 76C59 62 65 56 72 56C79 56 85 62 85 76Z" fill="{A}"/><circle cx="50" cy="33" r="10" fill="{G}"/><path d="M32 80C32 60 41 48 50 48C59 48 68 60 68 80Z" fill="{G}"/>',
 trabajosocial:'<path d="M50 56C37 47 31 40 31 32C31 25 36 21 42 21C46 21 49 24 50 27C51 24 54 21 58 21C64 21 69 25 69 32C69 40 63 47 50 56Z" fill="{A}"/><path d="M18 50C22 64 33 72 50 72V82C30 82 18 72 14 58C13 52 16 47 18 50ZM82 50C78 64 67 72 50 72V82C70 82 82 72 86 58C87 52 84 47 82 50Z" fill="{G}"/>',
 criminologia:'<circle cx="44" cy="40" r="20" fill="{A}" fill-opacity=".28" stroke="none"/><path d="M36 50C33 40 38 31 45 31C52 31 55 37 54 44M40 52C38 44 41 36 45 36C50 36 51 41 50 47M44 54C43 47 44 41 46 41" fill="none" stroke="{AD}" stroke-width="1.8"/>'+t("M44 40m-20 0a20 20 0 1 0 40 0a20 20 0 1 0-40 0",6)+t("M59 55L77 77",9)+'<path d="M66 64L77 77" stroke="{A}" stroke-width="9"/>',
 grafico:'<path d="M18 30H34M66 30H82" stroke="{A}" stroke-width="2"/><rect x="13" y="26" width="8" height="8" rx="1.5" fill="{A}"/><rect x="79" y="26" width="8" height="8" rx="1.5" fill="{A}"/><path d="M50 10L70 40C70 56 60 70 56 80H44C40 70 30 56 30 40Z" fill="{G}"/><path d="M50 47V72" stroke-width="2.2"/><circle cx="50" cy="42" r="5" fill="{A}"/><rect x="42" y="80" width="16" height="7" rx="2" fill="{A}"/>',
 disindustrial:t("M32 58L27 87",4)+t("M68 58L73 87",4)+t("M70 54L78 18",6)+'<rect x="24" y="50" width="52" height="9" rx="4.5" fill="{G}"/><rect x="28" y="44" width="40" height="7" rx="3.5" fill="{A}"/>',
 animacion:'<path d="M14 84Q28 14 46 84Q58 40 72 84" fill="none" stroke="{A}" stroke-width="2.4" stroke-dasharray="2 5"/><circle cx="29" cy="40" r="7" fill="{G}" opacity=".5"/><circle cx="59" cy="54" r="9" fill="{G}"/><ellipse cx="46" cy="83" rx="11" ry="6" fill="{G}"/><circle cx="78" cy="70" r="7" fill="{G}" opacity=".75"/><path d="M55 49C56 47 58 46 60 46" fill="none" stroke="#fff" stroke-width="2"/>',
 gastronomia:'<rect x="33" y="44" width="34" height="24" rx="2" fill="{G}"/><circle cx="35" cy="38" r="13" fill="{G}"/><circle cx="65" cy="38" r="13" fill="{G}"/><circle cx="50" cy="29" r="16" fill="{G}"/><path d="M42 48V66M50 48V66M58 48V66" stroke-width="1.2"/><rect x="31" y="66" width="38" height="11" rx="3" fill="{A}"/>'+t("M50 77V86",5)
 };
 /* copa para cualquier carrera que todavía no tenga su objeto */
 var CUP='<path d="M28 28C14 28 14 50 32 54M72 28C86 28 86 50 68 54" fill="none" stroke="{G}" stroke-width="5"/><path d="M25 18H75C75 50 65 66 50 68C35 66 25 50 25 18Z" fill="{G}"/><circle cx="50" cy="38" r="10" fill="{A}"/><rect x="45" y="67" width="10" height="13" fill="{G}"/><rect x="36" y="78" width="28" height="8" rx="2" fill="{G}"/>';
 /* el objeto se pinta tres veces: su grosor (una copia oscura corrida), el objeto, y encima luz y sombra recortadas a su silueta */
 function solid(str,f,k){return str.replace(/fill="(?!none)[^"]*"/g,'fill="'+f+'"').replace(/stroke="(?!none)[^"]*"/g,'stroke="'+k+'"').replace(/fill-opacity="[^"]*"/g,'').replace(/ opacity="[^"]*"/g,'')}
 function spark(x,y,r,d){return '<path class="tf-spk" style="animation-delay:'+d+'s" d="M'+x+' '+(y-r)+'Q'+x+' '+y+' '+(x+r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y+r)+'Q'+x+' '+y+' '+(x-r)+' '+y+'Q'+x+' '+y+' '+x+' '+(y-r)+'Z" fill="#FFF6D0"/>'}
 /* metales por nivel de evolución: 1 bronce (fase 1), 2 plata (fase 2), 3 oro (fase 3, la carrera completa) */
 var MET={1:{g:["#FFE4C8","#E9A873","#B96C3B","#7C3F1A"],o:"#5E2E12",d:["#7A4020","#55280F"],hi:"#FFE9D2",sh:"#3A1A06",n:"Bronce"},
  2:{g:["#FFFFFF","#E6ECF2","#AFBAC8","#6E7B8E"],o:"#45505F",d:["#6D7889","#4A5566"],hi:"#FFFFFF",sh:"#1E2633",n:"Plata"},
  3:{g:["#FFF6D2","#F7CF5C","#E0A92E","#B07A14"],o:"#7A4E0C",d:["#8A5A10","#6B420A"],hi:"#FFF8DC",sh:"#3A2000",n:"Oro"}};
 function star(x,y,r,f){var p="",k;for(k=0;k<10;k++){var a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*.45:r;p+=(k?"L":"M")+(x+rr*Math.cos(a)).toFixed(2)+" "+(y+rr*Math.sin(a)).toFixed(2)}return '<path d="'+p+'Z" fill="'+f+'"/>'}
 /* rama de laurel: hojas a lo largo de un arco que abraza al objeto (lado −1 izquierda, 1 derecha) */
 function laurel(side,G,O,n){/* G aquí es un color sólido del metal */
  var cx=50,cy=60,R=38,s='',pt=function(t){var x=cx+R*Math.cos(t),y=cy+R*Math.sin(t);return [side<0?x:100-x,y]};
  var t0=96*Math.PI/180,t1=(n>4?212:196)*Math.PI/180,d="";
  for(var k=0;k<=24;k++){var q=pt(t0+(t1-t0)*k/24);d+=(k?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1)}
  s+='<path d="'+d+'" fill="none" stroke="'+O+'" stroke-width="1.5" stroke-linecap="round"/>';
  var leaf=function(x,y,ang,L){var w=(L*.42).toFixed(1);return '<path d="M0 0C-'+w+' -'+(L*.3).toFixed(1)+' -'+w+' -'+(L*.78).toFixed(1)+' 0 -'+L+'C'+w+' -'+(L*.78).toFixed(1)+' '+w+' -'+(L*.3).toFixed(1)+' 0 0Z" transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') rotate('+ang.toFixed(0)+')"/>'};
  s+='<g fill="'+G+'" stroke="'+O+'" stroke-width=".8" stroke-linejoin="round">';
  for(k=0;k<n;k++){var u=(k+.6)/(n+.2),t=t0+(t1-t0)*u,q=pt(t),dx=-Math.sin(t),dy=Math.cos(t);if(side>0)dx=-dx;
   var base=Math.atan2(dx,-dy)*57.3,L=10.5-3.5*u;
   s+=leaf(q[0],q[1],base-40*(side<0?1:-1),L)+leaf(q[0],q[1],base+40*(side<0?1:-1),L)}
  /* hoja de la punta */
  var e=pt(t1),ex=-Math.sin(t1),ey=Math.cos(t1);if(side>0)ex=-ex;s+=leaf(e[0],e[1],Math.atan2(ex,-ey)*57.3,7.5);
  return s+'</g>'}
 /* v130: trofeos rehechos como UNA familia plana (el estilo de Rumbo: color liso, contorno de tinta, una luz y una sombra).
    Antes cada nivel era un objeto distinto (escudo de bronce, copa de plata, escultura de oro) con degradados, laureles y moños:
    se veía recargado y no parecía una colección. Ahora siempre es la escultura de la carrera sobre su pedestal del color de la
    carrera; al subir de nivel cambia el metal, la escultura crece, el pedestal se ensancha y gana estrellas; el oro brilla. */
 var FM={1:{b:"#DE9A62",s:"#B06A35",l:"#F8D3AE",k:"#5A2C10"},2:{b:"#D9E2EB",s:"#A3B2C3",l:"#FFFFFF",k:"#3A4656"},3:{b:"#F8CB4A",s:"#D99B1C",l:"#FFF2BC",k:"#6A3F08"}};
 function art(c,uid,on,tier){var col=c.color||"#2F80ED",lv=tier>=1&&tier<=3?tier:3,F=FM[lv],K=F.k,A=pfShade(col,-.08),AD=pfShade(col,-.42),AL=pfShade(col,.35);
  var src=S[c.id]||CUP,body=src.replace(/\{G\}/g,F.b).replace(/\{AD\}/g,AD).replace(/\{A\}/g,A).replace(/#7A4E0C/g,K).replace(/#FFE7A0|#FFE08A/g,F.l).replace(/#D9A23A/g,F.s);
  var raw=src.replace(/\{G\}|\{AD\}|\{A\}/g,"#000"),ST=' stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"';
  var sc=[0,.74,.86,1][lv],dy={computacion:14,enfermeria:18}[c.id]||0,tf='translate(50 88) scale('+sc+') translate(-50 '+(-88+dy)+')';
  /* pedestal: cuello de metal, bloque del color de la carrera, placa con estrellas y zoclo */
  var W=[0,34,44,54][lv],x0=50-W/2,stars="";
  for(var k=0;k<3;k++)stars+=star(50+(k-1)*7.4,103.2,2.7,k<lv?K:"rgba(0,0,0,.16)");
  var ped='<ellipse cx="50" cy="118.4" rx="'+(W/2+4)+'" ry="2.3" fill="#14323F" opacity=".16"/>'+
   '<rect x="40" y="85.6" width="20" height="6" rx="1.6" fill="'+F.b+'" stroke="'+K+'" stroke-width="1.5"/><path d="M42.6 87.6H50" stroke="'+F.l+'" stroke-width="1.4" stroke-linecap="round"/>'+
   '<rect x="'+x0+'" y="91.4" width="'+W+'" height="20" rx="3" fill="'+A+'" stroke="'+K+'" stroke-width="1.6"/>'+
   '<path d="M'+(x0+W*.62)+' 92.2H'+(x0+W-1.4)+'V110.6H'+(x0+W*.62)+'Z" fill="'+AD+'" opacity=".35"/><path d="M'+(x0+3)+' 94.4H'+(x0+W*.4)+'" stroke="'+AL+'" stroke-width="1.6" stroke-linecap="round"/>'+
   '<rect x="39" y="98.6" width="22" height="9.2" rx="2" fill="'+F.b+'" stroke="'+K+'" stroke-width="1.2"/>'+stars+
   '<rect x="'+(x0-3)+'" y="111" width="'+(W+6)+'" height="6" rx="2" fill="'+AD+'" stroke="'+K+'" stroke-width="1.5"/>';
  /* atrás: el oro lleva rayos suaves que giran */
  var back=lv===3?'<g class="tf-halo" opacity=".55">'+[0,1,2,3,4,5,6,7].map(function(i){var a=i*Math.PI/4,d=.16;return '<path d="M50 48L'+(50+48*Math.cos(a-d)).toFixed(1)+' '+(48+48*Math.sin(a-d)).toFixed(1)+'L'+(50+48*Math.cos(a+d)).toFixed(1)+' '+(48+48*Math.sin(a+d)).toFixed(1)+'Z" fill="'+F.l+'"/>'}).join("")+'</g>':'';
  /* la escultura: grosor (copia corrida en el tono sombra), el objeto plano con su contorno, y encima una luz en el borde
     de arriba a la izquierda y una sombra lisa en la mitad de abajo a la derecha, recortadas a su silueta */
  var mask='<mask id="'+uid+'k" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="92"><g'+ST+' transform="'+tf+'">'+solid(raw,"#fff","#fff")+'</g></mask>'+
   '<mask id="'+uid+'r" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="92"><g'+ST+' transform="'+tf+'">'+solid(raw,"#fff","#fff")+'<g transform="translate(1.8 2)">'+solid(raw,"#000","#000")+'</g></g></mask>';
  var depth='<g transform="'+tf+' translate(1.8 2.4)"'+ST+'>'+solid(raw,F.s,F.s)+'</g>';
  var obj='<g class="tf-obj" stroke="'+K+'"'+ST+' transform="'+tf+'">'+body+'</g>';
  var lit='<g class="tf-lit"><rect mask="url(#'+uid+'r)" x="0" y="0" width="100" height="92" fill="'+F.l+'" opacity=".9"/>'+
   '<path mask="url(#'+uid+'k)" d="M100 22L22 100H100Z" fill="'+F.s+'" opacity=".28"/></g>';
  var sp=on&&lv>=2?'<g class="tf-spks">'+spark(84,14,3.4,.3)+spark(15,58,2.6,1.4)+(lv===3?spark(20,16,2.4,2.1):'')+'</g>':'';
  return back+mask+ped+depth+obj+lit+sp}
 return {art:art,MET:MET,has:function(id){return !!S[id]},ids:Object.keys(S)};
})();
var TFN=0;
/* nivel del trofeo: las lecciones de cada carrera van en 3 fases (tercios, en orden); cada fase completa sube un nivel.
   0 sin trofeo, 1 bronce, 2 plata, 3 oro. Si las lecciones traen su fase (l.fase o l[3] = 1, 2 o 3) se usa esa. */
function pfTier(id){var L=typeof lessList==="function"?lessList(id):[],n=L.length;if(!n)return 0;
 var ph=function(l,i){var f=l&&(l.fase||(typeof l[3]==="number"?l[3]:0));return f>=1&&f<=3?f:i<Math.ceil(n/3)?1:i<Math.ceil(2*n/3)?2:3};
 var all=[0,0,0,0],dn=[0,0,0,0];L.forEach(function(l,i){var f=ph(l,i);all[f]++;if(lessDone(id,l[0]))dn[f]++});
 var t=0;for(var k=1;k<=3;k++){if(all[k]&&dn[k]>=all[k])t=k;else if(all[k])break}return t}
/* lecciones que faltan para el siguiente nivel (la fase que sigue) */
function pfNextLeft(id){var L=typeof lessList==="function"?lessList(id):[],n=L.length,t=pfTier(id);if(t>=3||!n)return 0;
 var k=0;L.forEach(function(l,i){var f=l&&(l.fase||(typeof l[3]==="number"?l[3]:0));f=f>=1&&f<=3?f:i<Math.ceil(n/3)?1:i<Math.ceil(2*n/3)?2:3;if(f===t+1&&!lessDone(id,l[0]))k++});return k}
function pfTierName(t){return ["","Bronce","Plata","Oro"][t]||""}
function pfMedalArt(c,on,tier){var uid="tf"+pfHash(c.id).toString(36)+(++TFN).toString(36),t=tier==null?(on?3:Math.max(1,pfTier(c.id))):tier;
 return '<span class="pf-md-art pf-tf tf-l'+t+(on?' is-won':'')+'"><svg viewBox="0 0 100 120" aria-hidden="true">'+TROF.art(c,uid,on,t)+'</svg></span>'}
function pfMedals(all){
 var M=MC().map(function(c){return {c:c,p:progOf(c.id),t:pfTier(c.id)}}).sort(function(a,b){return b.t-a.t}),won=M.filter(function(m){return m.t>=1}),near=M.filter(function(m){return m.t<1}).sort(function(a,b){return b.p.p-a.p.p||a.p.total-a.p.done-(b.p.total-b.p.done)}).slice(0,all?99:Math.max(3,8-won.length));
 if(!M.length)return "";
 var md=function(m,on){var left=m.p.total-m.p.done;return '<button type="button" class="pf-md'+(on?' is-on':'')+'" data-id="'+m.c.id+'" style="--c:'+m.c.color+';--v:'+m.p.p.toFixed(3)+'" aria-label="Trofeo de '+esc(m.c.name)+(on?', '+pfTierName(m.t):'')+(m.t<3?', te faltan '+left+' lecciones':'')+'">'+pfMedalArt(m.c,on,Math.max(1,m.t))+
  '<b>'+esc(shortName(m.c))+'</b><small>'+(m.t>=3?'¡Oro!':(on?'<em class="tf-tn">'+pfTierName(m.t)+'</em>':'')+'<i class="pf-md-bar"><i style="width:'+Math.round(m.p.p*100)+'%"></i></i>'+(left===1?'Falta 1':'Faltan '+left))+'</small></button>'};
 return '<section class="at-sec at-in pf-meds" style="--i:5"><div class="at-sh"><h3>Tus trofeos <span class="pf-count num">'+won.length+'/'+M.length+'</span></h3></div>'+
  '<div class="pf-mds">'+won.map(function(m){return md(m,1)}).join("")+near.map(function(m){return md(m,0)}).join("")+'</div></section>'}
/* ---------- vitrina de medallas (v105) ----------
   Una pantalla propia: arriba la medalla que tienes más cerca, grande y girando despacio, con lo que te falta;
   abajo una vitrina con repisas de madera, tres medallas por repisa. Las ganadas brillan a todo color;
   las que faltan se ven en su color pero apagadas, con una barrita de avance. Al tocar una, sale sola y da una vuelta. */
function mdList(){return MC().map(function(c){return {c:c,p:progOf(c.id),t:pfTier(c.id)}}).sort(function(a,b){return b.t-a.t||b.p.p-a.p.p||(a.p.total-a.p.done)-(b.p.total-b.p.done)})}
function mdLeft(m){var l=m.p.total-m.p.done;return l===1?"Te falta 1 lección":"Te faltan "+l+" lecciones"}
function mdItem(m,i){var on=m.t>=1;
 return '<button type="button" class="md-it'+(on?' is-on':'')+'" data-id="'+m.c.id+'" style="--c:'+m.c.color+';--k:'+i+'" aria-label="Trofeo de '+esc(m.c.name)+(on?', '+pfTierName(m.t):'')+', '+m.p.done+' de '+m.p.total+' lecciones">'+
  '<span class="md-art">'+pfMedalArt(m.c,on,Math.max(1,m.t))+'</span><b>'+esc(shortName(m.c))+'</b>'+
  (m.t>=3?'<small class="md-ok">'+ico("check")+'Oro</small>':(on?'<small class="md-ok tf-tn">'+pfTierName(m.t)+'</small>':'')+'<i class="md-pr" aria-hidden="true"><i style="width:'+Math.max(4,Math.round(m.p.p*100))+'%"></i></i>')+'</button>'}
function openMedals(){
 var L=mdList(),w=L.filter(function(m){return m.t>=1}).length,nx=L.filter(function(m){return m.t<3}).sort(function(a,b){return b.p.p-a.p.p})[0],rows="";
 for(var i=0;i<L.length;i+=3)rows+='<div class="md-row" style="--r:'+(i/3)+'">'+L.slice(i,i+3).map(function(m,j){return mdItem(m,i+j)}).join("")+'<i class="md-plank" aria-hidden="true"></i></div>';
 var hero=!L.length?'<section class="md-hero is-none"><div class="md-hero-t"><h3>Aún no hay trofeos</h3><p>Cada carrera de tu mapa tiene su trofeo. Agrega una para empezar.</p><button type="button" class="md-go" data-a="add">Agregar carrera'+ico("plus")+'</button></div></section>':
  nx?'<section class="md-hero" style="--c:'+nx.c.color+'"><span class="md-hero-art" data-id="'+nx.c.id+'">'+pfMedalArt(nx.c,true,Math.min(3,nx.t+1))+'</span><div class="md-hero-t"><small>Tu siguiente trofeo · '+pfTierName(Math.min(3,nx.t+1))+'</small><h3>'+esc(nx.c.name)+'</h3>'+
   '<i class="md-pr md-pr-b" aria-hidden="true"><i style="width:'+Math.max(4,Math.round(nx.p.p*100))+'%"></i></i><p>'+(function(k){return (k===1?'Te falta 1 lección':'Te faltan '+k+' lecciones')+' para el de '+pfTierName(nx.t+1).toLowerCase()})(pfNextLeft(nx.c.id))+'</p><button type="button" class="md-go" data-go="'+nx.c.id+'">Ir a ganarla'+ico("next")+'</button></div></section>':
  '<section class="md-hero is-all"><div class="md-hero-t"><small>Vitrina completa</small><h3>¡Ganaste todas!</h3><p>Agrega otra carrera a tu mapa para seguir coleccionando.</p></div></section>';
 var el=atSub("Trofeos",'<div class="md">'+hero+(L.length?'<div class="md-case">'+rows+'</div>':'')+'</div>',"md-sub");
 var h2=el.querySelector(".at-subh h2");if(h2)h2.insertAdjacentHTML("beforeend",' <span class="pf-count num">'+w+'/'+L.length+'</span>');
 var close=function(){var x=el.querySelector(".at-x");if(x)x.click()};
 each(el.querySelectorAll(".md-it,.md-hero-art"),function(b){b.onclick=function(){openMedal(b.getAttribute("data-id"),close)}});
 each(el.querySelectorAll("[data-go]"),function(b){b.onclick=function(){var id=b.getAttribute("data-go");close();setTimeout(function(){openCareer(id)},RM()?0:320)}});
 var ad=el.querySelector('[data-a="add"]');if(ad)ad.onclick=function(){close();setTimeout(function(){openPicker("edit")},RM()?0:320)};
 if(w&&typeof sfx==="function")setTimeout(function(){sfx("shine")},RM()?0:500);
}
/* una medalla sola: sale de la vitrina, da una vuelta completa y se queda flotando */
function openMedal(id,closeAll){var c=byId[id];if(!c)return;var p=progOf(id),t=pfTier(id),on=t>=3;
 var el=document.createElement("div");el.className="ui-sheet md-one"+(on?" is-on":"");el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","mdOneT");el.style.setProperty("--c",c.color);
 el.innerHTML='<div class="grab"></div><span class="md-one-art"><i class="md-one-glow" aria-hidden="true"></i>'+pfMedalArt(c,true,Math.max(1,t))+'</span><h3 id="mdOneT">'+esc(c.name)+'</h3>'+
  '<div class="tf-evo" aria-label="Niveles del trofeo: '+(t?pfTierName(t):'ninguno todavía')+'">'+[1,2,3].map(function(k){return '<span class="tf-evo-i'+(k<=t?' is-on':'')+(k===t+1?' is-next':'')+'">'+pfMedalArt(c,k<=t,k)+'<small>Fase '+k+' · '+pfTierName(k)+'</small></span>'}).join("")+'</div>'+
  (on?'<p class="md-one-ok">'+ico("check")+'¡Oro! Completaste sus '+p.total+' lecciones.</p>':'<i class="md-pr md-pr-b" aria-hidden="true"><i style="width:'+Math.max(4,Math.round(p.p*100))+'%"></i></i><p>'+p.done+' de '+p.total+' lecciones · '+(function(k){return 'para '+pfTierName(t+1).toLowerCase()+(k===1?' te falta 1':' te faltan '+k)})(pfNextLeft(id))+'</p>')+
  '<div class="acts"><button type="button" class="ui-btn is-block" data-a="go">'+(on?'Ver '+esc(shortName(c)):'Ir a ganarla')+ico("next")+'</button><button type="button" class="ui-btn is-block is-ghost" data-a="x">Cerrar</button></div>';
 var close=uiLayer(el,true);if(typeof sfx==="function")sfx(on?"shine":"tap");
 el.querySelector('[data-a="x"]').onclick=close;
 el.querySelector('[data-a="go"]').onclick=function(){close();if(closeAll)closeAll();setTimeout(function(){openCareer(id)},RM()?0:320)};
 setTimeout(function(){uiFocus(el.querySelector(".ui-btn"))},60)}
/* ---------- rangos: qué son y cómo se sube ---------- */
var PF_RK_TXT=["Tienes preguntas y ganas de saber: así empieza todo.","Ya aprendiste lo básico de varias carreras.","Sabes de qué tratan tus carreras y en qué se parecen.","Entiendes lo que se estudia y en qué se trabaja en cada una.","Conoces a fondo varias carreras y comparas con datos.","Lo que sabes te da claridad: sabes qué buscas y por qué.","Lo exploraste casi todo. Ya puedes orientar a otros."];
function pfLadder(n){var r=pfRank(n);
 return '<ol class="pf-lad">'+PF_RANKS.map(function(x,i){var st=i<r.i?"is-done":i===r.i?"is-cur":"";return '<li class="'+st+'" style="--k:'+i+'"><span class="pf-lad-b">'+(i<=r.i?ico("starF"):'<em>'+x[0]+'</em>')+'</span><div><b>'+x[1]+(i===r.i?' <small>Tú</small>':'')+'</b><span>'+(i?x[0]+' lecciones · ':'Al empezar · ')+PF_RK_TXT[i]+'</span></div></li>'}).join("")+'</ol>'}
function openRanks(){var n=pfLessons(),r=pfRank(n);if(typeof sfx==="function")sfx("up");
 var el=document.createElement("div");el.className="ui-sheet pf-rks";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","pfRkT");
 el.innerHTML='<div class="grab"></div><h3 id="pfRkT">Tu rango: '+r.n+'</h3><p>Tu rango dice cuánto conoces de las carreras. Sube con cada lección que terminas, en cualquier carrera de tu mapa.</p>'+pfLadder(n)+
  '<p class="pf-rks-n">'+(r.next?'Llevas <b>'+n+'</b> '+(n===1?'lección':'lecciones')+'. Te '+(r.left===1?'falta <b>1</b>':'faltan <b>'+r.left+'</b>')+' para <b>'+r.next+'</b>.':'Llegaste al rango más alto. ¡Leyenda!')+'</p><div class="acts"><button type="button" class="ui-btn is-block" data-a="x">Entendido</button></div>';
 var close=uiLayer(el,true);el.querySelector("[data-a]").onclick=close;setTimeout(function(){uiFocus(el.querySelector(".ui-btn"))},60)}
/* v179: el camarote con el mismo estilo del cuarto de la plática de Rumbo: pared cálida con lambrín, duela, luz de ventana
   y su puf verde atrás, junto a los muebles (armario, repisa y mesa siguen siendo los botones de siempre) */
var CB_DUELA='<svg viewBox="0 0 1600 300" preserveAspectRatio="none"><defs><linearGradient id="cbFlG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6CFA6"/><stop offset="1" stop-color="#D7B888"/></linearGradient></defs><rect width="1600" height="16" fill="#D9C19A"/><rect y="14" width="1600" height="286" fill="url(#cbFlG)"/><g stroke="#C9A877" stroke-width="2.4" opacity=".55" fill="none">'+(function(){var o="";for(var k=-12;k<=12;k++)o+='<path d="M'+(800+k*16)+' 14L'+(800+k*150)+' 300"/>';return o})()+'<path d="M0 80H1600M0 170H1600" stroke-width="1.6"/></g></svg>';
var CB_POUF='<svg class="cb-pouf" viewBox="10 60 80 46" aria-hidden="true"><defs><radialGradient id="cbPa" gradientUnits="userSpaceOnUse" cx="36" cy="74" r="56"><stop offset="0" stop-color="#8FD0C8"/><stop offset=".4" stop-color="#5FA9A2"/><stop offset=".75" stop-color="#46877F"/><stop offset="1" stop-color="#2F6662"/></radialGradient><linearGradient id="cbPb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7CC0B8"/><stop offset="1" stop-color="#3B7A74"/></linearGradient></defs>'+
 '<ellipse cx="50" cy="99.8" rx="42" ry="4" fill="#5A3F22" opacity=".22"/><path d="M15 80C12.6 69 22 63.4 34 65C44 66.4 56 66.4 66 65C78 63.4 87.4 69 85 80Z" fill="url(#cbPb)" stroke="#2B5F5B" stroke-width="1"/>'+
 '<path d="M14 78C15 71.4 23 70 29.4 72.6C36 75.6 43 76.8 50 76.8C57 76.8 64 75.6 70.6 72.6C77 70 85 71.4 86 78C88.4 86 87 94.4 78 97.8Q50 103 22 97.8C13 94.4 11.6 86 14 78Z" fill="url(#cbPa)" stroke="#2B5F5B" stroke-width="1" stroke-linejoin="round"/>'+
 '<path d="M17 78.6C18.6 74.4 24 73.6 29 75.6C36 78.8 43 80.2 50 80.2C57 80.2 64 78.8 71 75.6C76 73.6 81.4 74.4 83 78.6" fill="none" stroke="#B5E3DD" stroke-width="1.6" opacity=".6" stroke-linecap="round"/>'+
 '<path d="M34 77.6C28.6 84 27 91 30 99M66 77.6C71.4 84 73 91 70 99" fill="none" stroke="#2B5F5B" stroke-width="1" opacity=".55" stroke-linecap="round"/><path d="M19 70.4Q23 66.6 31 66.8" fill="none" stroke="#B5E3DD" stroke-width="1.3" opacity=".7" stroke-linecap="round"/></svg>';
function renderYo(keep){
 var v=$("#v-yo"),sc=keep?v.scrollTop:0,NP=S.pick.length,Y=yoMeta(),en=edoName(),nt=S.interests.length+S.custom.length;
 var won=skinsWon().length+1+(eggOn()?1:0),tot=Object.keys(RUMBO.SKINS).length+1+(eggOn()?1:0),stamps=earnedStamps().length,cl=clarity(),LN=pfLessons(),RK=pfRank(LN),DAYS=typeof LEC!=="undefined"&&LEC.streak?LEC.streak():0;
 var row=function(id,ic,t,sub){return '<button type="button" class="pf-row" id="'+id+'"><span class="pf-row-ic">'+ico(ic)+'</span><span class="pf-row-t"><b>'+t+'</b><span>'+sub+'</span></span>'+ico("next","pf-chev")+'</button>'};
 var h='<div class="vwrap pf at'+(keep?" is-still":"")+'">';
 /* 1. el camarote de Rumbo: una escena viva en vez de secciones. Cada objeto se toca:
    el armario abre tus trajes, la repisa tus medallas y el pasaporte de la mesa tu perfil.
    Por el ojo de buey se ve el mar; arriba cuelgan banderitas con los colores de tus carreras. */
 var PC=(MC()[0]||{}).color||"#2F80ED",MS=MC(),MW=MS.filter(function(c){return pfTier(c.id)>=1}).length;
 var GR=PF_GEAR;
 var ps=[!!S.nick,!!S.edo||(S.edoGo||[]).length>0,!!S.grado,S.edad!=null&&S.edad!=="",(S.edoJob||[]).length>0||(S.edoGo||[]).length>0],pd=ps.filter(Boolean).length;
 /* banderitas: una por carrera de tu mapa (máximo 9), cada una de su color */
 /* v182: cuelgan justo del cordón (misma curva), siguen su inclinación y ya no se cortan ni se estiran en pantallas anchas.
    Con pocas carreras se repiten sus colores para que la guirnalda no se vea pelona. */
 var FC=MS.slice(0,9).map(function(c){return c.color});if(!FC.length)FC=["#2E9E62","#2F80ED","#F2B544","#E8603C"];
 var FN=12,bunt='<div class="cb-bunt" aria-hidden="true"><svg viewBox="0 0 400 60" preserveAspectRatio="none"><path d="M-6 6Q200 40 406 6" fill="none" stroke="currentColor" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>'+
  Array.apply(null,Array(FN)).map(function(_,i){var t=(i+.5)/FN;if(t>.36&&t<.64)return "";var x=-6+412*t,y=6+68*t*(1-t),a=Math.atan(68*(1-2*t)/412)*180/Math.PI;
   return '<i class="cb-fl" style="--k:'+i+';--c:'+FC[i%FC.length]+';--r:'+a.toFixed(1)+'deg;left:'+(x/4).toFixed(2)+'%;top:'+y.toFixed(1)+'px"></i>'}).join("")+'</div>';
 /* el armario: tres trajes colgados (el que traes puesto primero) */
 var hk=[S.skin||""].concat(skinOrder().filter(function(k){return k!==(S.skin||"")})).slice(0,3);
 var ward='<button type="button" class="cb-obj cb-ward" id="pfAll" aria-label="Tu armario: '+won+' de '+tot+' trajes"><span class="cb-ward-in"><i class="cb-rod"></i>'+
  hk.map(function(k,i){return '<span class="cb-hg" style="--k:'+i+'"><i class="cb-hook"></i>'+skinImg(k,!skinOn(k))+'</span>'}).join("")+'</span><span class="cb-door"><i></i></span><span class="cb-door cb-door2"><i></i></span><em class="cb-tag">'+won+'/'+tot+'</em></button>';
 /* la repisa: tus medallas ganadas primero y luego las más cercanas */
 var mk=MS.map(function(c){return {c:c,p:progOf(c.id).p,t:pfTier(c.id)}}).sort(function(x,y){return y.t-x.t||y.p-x.p}).slice(0,3);
 var shelf='<button type="button" class="cb-obj cb-shelf" id="pfMeds" aria-label="Tus trofeos: '+MW+' de '+MS.length+'"><span class="cb-mds">'+
  mk.map(function(m,i){return '<span class="cb-md'+(m.t>=1?' is-on':'')+'" style="--k:'+i+'">'+pfMedalArt(m.c,m.t>=1,Math.max(1,m.t)).replace(/<img [^>]*>/,"").replace(/<b class="pf-md-in"[^>]*>.*?<\/b>/,"")+'</span>'}).join("")+'</span><i class="cb-plank"></i><em class="cb-tag">'+MW+'/'+MS.length+'</em></button>';
 /* la mesa: el pasaporte (sus sellos son tus datos) y una lámpara */
 var desk='<button type="button" class="cb-obj cb-desk" id="edPerf" aria-label="Mi pasaporte: '+pd+' de 5 sellos. Tócalo para editar tu perfil"><span class="cb-lamp"><i></i></span><span class="cb-book"><svg class="cb-globe" viewBox="44 62 388 388" aria-hidden="true" focusable="false"><g stroke="currentColor" stroke-width="6" stroke-linejoin="round"><path d="M80 108L110 98L256 334L222 352Z" fill="currentColor"/><path d="M80 78L110 98L80 108Z" fill="currentColor" fill-opacity=".55"/><path d="M396 108L366 98L220 334L254 352Z" fill="currentColor"/><path d="M396 78L366 98L396 108Z" fill="currentColor" fill-opacity=".85"/></g><circle cx="238" cy="378" r="41" fill="none" stroke="currentColor" stroke-width="24"/><circle cx="238" cy="378" r="11" fill="currentColor"/></svg><b>Pasaporte</b></span><i class="cb-table"></i><em class="cb-tag">'+pd+'/5</em></button>';
 h+='<section class="cb at-in" style="--i:0;--pc:'+PC+'"><div class="cb-top"><h2>'+(S.nick?esc(S.nick):"Explorador")+'</h2><button type="button" class="cb-gear" id="pfGear" aria-label="Ajustes">'+GR+'</button></div>'+bunt+
  '<div class="cb-room"><i class="cb-floor" aria-hidden="true">'+CB_DUELA+'</i><i class="cb-beam" aria-hidden="true"></i>'+CB_POUF+'<span class="cb-win" aria-hidden="true"><i class="cb-sea"><b class="cb-cl"></b><b class="cb-wv"></b><b class="cb-wv cb-wv2"></b><b class="cb-boat"></b><b class="cb-moon"></b></i></span>'+
  ward+shelf+desk+'<i class="cb-rug" aria-hidden="true"></i><div class="pf-stage cb-rb">'+rumboEl()+'</div></div></section>';
 /* 2. debajo, solo lo que cambia: tu rango con su barra y tres números */
 h+='<div class="cb-st at-in" style="--i:1"><button type="button" class="cb-rk" id="pfRk" aria-label="Rango '+RK.n+'. Ver cómo subir">'+pfBadge(RK.i,40)+'<span class="cb-rk-t"><b>'+RK.n+'</b><span class="py-xp"><i style="--v:'+(keep?RK.p.toFixed(3):0)+'" data-v="'+RK.p.toFixed(3)+'"></i></span><small>'+(RK.next?RK.left+' '+(RK.left===1?'lección':'lecciones')+' para '+RK.next:'Rango máximo')+'</small></span>'+ico("next","cb-rk-go")+'</button>'+
  '<div class="cb-3"><div class="cb-n cb-n-f"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1.4 4.1 6.6 6.2 6.6 12.2A6.6 6.6 0 0 1 12 21a6.6 6.6 0 0 1-6.6-6.8c0-2.8 1.3-4.6 2.6-5.8.3 2.3 1.4 3.5 2.8 3.8C10.3 9.4 10.4 5.6 12 2Z" fill="#FF6B5A"/><path d="M12 12.5c.8 1.9 3 2.7 3 5.2A3 3 0 0 1 12 21a3 3 0 0 1-3-3.3c0-1.7 1.3-2.4 3-5.2Z" fill="#FFC447"/></svg><b class="num" data-to="'+DAYS+'">'+DAYS+'</b><small>'+(DAYS===1?'día':'días')+'</small></div>'+
  '<div class="cb-n"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#2F80ED"/><path d="m7.6 12.4 3 3 5.8-6.4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><b class="num" data-to="'+LN+'">'+LN+'</b><small>lecci'+(LN===1?'ón':'ones')+'</small></div>'+
  '<div class="cb-n"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#2E9E62"/><path d="M12 5.5 14 12l-2 6.5L10 12Z" fill="#fff"/><circle cx="12" cy="12" r="1.6" fill="#2E9E62"/></svg><b class="num"><span data-to="'+cl+'">'+cl+'</span>%</b><small>claridad</small></div></div></div>';
  h+=pfLog(DAYS);
  h+='</div>';
 v.innerHTML=h;if(keep)v.scrollTop=sc;
 wireRumbo(v.querySelector(".pf-stage .rb"));roomLife(v);eggTaps(v);
 if(!keep){pfCount(v);requestAnimationFrame(function(){requestAnimationFrame(function(){var x=v.querySelector(".cb-st .py-xp i");if(x)x.style.setProperty("--v",x.getAttribute("data-v"))})})}
 skBind(v);escBind(v);
 /* cada objeto del camarote se mueve al tocarlo y luego abre lo suyo */
 var tapObj=function(el,snd,fn){el.onclick=function(){if(typeof sfx==="function")sfx(snd);el.classList.remove("is-tap");void el.offsetWidth;el.classList.add("is-tap");setTimeout(fn,RM()?0:340)}};
 tapObj($("#pfAll"),"whoosh",openSkins);tapObj($("#pfMeds"),"shine",openMedals);
 tapObj($("#edPerf"),"book",function(){showFlow("perfil",1,"edit")});
 $("#pfRk").onclick=openRanks;
 v.querySelectorAll(".lg-car").forEach(function(b){b.onclick=function(){if(typeof sfx==="function")sfx("tap");openCareer(b.getAttribute("data-id"))}});
 var lp=$("#lgPick");if(lp)lp.onclick=function(){showView("probar")};
 /* el engrane gira y abre los ajustes en su propia pantalla */
 $("#pfGear").onclick=function(){var g=this;if(typeof sfx==="function")sfx("tap");g.classList.remove("is-spin");void g.offsetWidth;g.classList.add("is-spin");setTimeout(openAjustes,RM()?0:220)};
}

/* ---------- v129: Rumbo vive en su camarote ----------
   En vez de pensar en algo una y otra vez, hace cosas: camina a otro lado del cuarto, se voltea a ver el armario o la mesa,
   te saluda, se sienta un rato en el tapete o da un brinquito. Nunca repite lo mismo dos veces seguidas.
   Con movimiento reducido se queda en su lugar. */
/* el secreto del cuarto: 7 toques seguidos a Rumbo (sin dejar pasar más de 1.2 s entre uno y otro) */
function eggTaps(v){var stg=v.querySelector(".cb-rb");if(!stg)return;var n=0,t=0;
 stg.addEventListener("click",function(){var now=Date.now();n=now-t<1200?n+1:1;t=now;var rb=stg.querySelector(".rb");
  if(n<7){if(rb&&n>=3)mood(rb,n>=5?"wow":"happy",n%2?"tilt":"jump");return}
  n=0;if(!eggFind()){if(rb)mood(rb,"happy","jump");uiToast("Ya encontraste mi secreto: está en tu armario","wave");return}
  if(rb)mood(rb,"joy","jump");if(typeof FX!=="undefined"){FX.burst(stg,["#F6B53D","#2F80ED","#FFFFFF"],26,1);FX.buzz(20)}sfx("premium");
  setTimeout(function(){uiToast("¡Encontraste un secreto! Rumbo Clásico ya está en tu armario","love");skRefresh()},RM()?0:700)})}
function roomLife(v){var stg=v.querySelector(".cb-rb"),rb=stg&&stg.querySelector(".rb");clearTimeout(roomLife.T);if(!stg||!rb||RM())return;
 var x=0,last="";
 function alive(){return rb.isConnected&&curView==="yo"}
 function face(d){rb.classList.toggle("left",d<0)}
 var DO={
  walk:function(){var nx;do{nx=Math.round(Math.random()*110-55)}while(Math.abs(nx-x)<25);var ms=Math.round(Math.abs(nx-x)*30);
   face(nx<x?-1:1);rb.classList.add("walk");stg.style.transition="translate "+ms+"ms linear";stg.style.translate=nx+"% 0";x=nx;
   setTimeout(function(){rb.classList.remove("walk");setTimeout(function(){face(1);if(Math.random()<.5)rb.classList.add("a-wave")},500)},ms);return ms+1800},
  look:function(){var d=x>0?-1:1;face(d);rb.classList.add("a-look");setTimeout(function(){rb.classList.add("a-tilt")},900);setTimeout(function(){face(1)},2300);return 3200},
  wave:function(){face(1);rb.classList.add("a-wave");return 2400},
  sit:function(){face(1);rb.classList.add("sit");var d=3800+Math.random()*2600;setTimeout(function(){rb.classList.remove("sit");rb.classList.add("a-jump")},d);return d+1400},
  hop:function(){rb.classList.add(Math.random()<.5?"a-bounce":"a-jump");return 1800},
  turn:function(){rb.classList.add("a-turn");return 1800}};
 var W=[["walk",4],["look",2],["wave",2],["sit",2],["hop",1],["turn",1]];
 function next(){if(!alive())return;var tot=0,pick;W.forEach(function(w){if(w[0]!==last)tot+=w[1]});var r=Math.random()*tot;
  for(var i=0;i<W.length;i++){if(W[i][0]===last)continue;r-=W[i][1];if(r<=0){pick=W[i][0];break}}pick=pick||"walk";last=pick;
  var d=DO[pick]();roomLife.T=setTimeout(next,d+1200+Math.random()*2200)}
 /* lo primero al entrar: te saluda */
 roomLife.T=setTimeout(function(){if(!alive())return;last="wave";roomLife.T=setTimeout(next,DO.wave()+600)},900)}

/* ---------- ajustes (v105): una pantalla aparte a la que lleva el engrane ----------
   Lo que no es «tu perfil» (sonidos, día o noche, tus estados, tu cuenta) ya no vive en Yo. */
var PF_GEAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill-rule="evenodd" d="M19.96 10.02L22.69 10.5L22.69 13.5L19.96 13.98L19.03 16.22L20.63 18.5L18.5 20.63L16.22 19.03L13.98 19.96L13.5 22.69L10.5 22.69L10.02 19.96L7.78 19.03L5.5 20.63L3.37 18.5L4.97 16.22L4.04 13.98L1.31 13.5L1.31 10.5L4.04 10.02L4.97 7.78L3.37 5.5L5.5 3.37L7.78 4.97L10.02 4.04L10.5 1.31L13.5 1.31L13.98 4.04L16.22 4.97L18.5 3.37L20.63 5.5L19.03 7.78ZM8.2 12a3.8 3.8 0 1 0 7.6 0a3.8 3.8 0 1 0 -7.6 0Z"/></svg>';
function ajHTML(){var NP=S.pick.length,nt=S.interests.length+S.custom.length,en=edoName();
 var row=function(id,ic,t,sub){return '<button type="button" class="pf-row" id="'+id+'"><span class="pf-row-ic">'+ico(ic)+'</span><span class="pf-row-t"><b>'+t+'</b><span>'+sub+'</span></span>'+ico("next","pf-chev")+'</button>'};
 var r2=function(id,ic,t,sub,c){return '<button type="button" class="pf-r2" id="'+id+'" style="--tc:'+c+'"><span class="pf-r2-ic">'+ico(ic)+'</span><span class="pf-r2-t"><b>'+t+'</b><span>'+sub+'</span></span>'+ico("next","pf-r2-go")+'</button>'};
 var nm=function(L){return (L||[]).map(lugarN).filter(Boolean).join(", ")},go=nm(S.edoGo),jb=nm(S.edoJob);
 return '<p class="aj-h">Tú</p>'+
  r2("edPerf2","flag","Mi perfil y mi meta",(S.nick?esc(S.nick):"Sin apodo")+(S.grado?" · "+esc(gradoName(S.grado)):""),"#2F80ED")+
  r2("edoRow","globe","Mis lugares",go||jb?(go?"Estudiar en "+esc(go):"")+(go&&jb?" · ":"")+(jb?"Trabajar en "+esc(jb):""):"Sin elegir","#2E9E62")+
  r2("edPick","map","Mis carreras",NP+" en tu mapa","#2F86C6")+
  r2("chg","heart","Mis temas",nt+" tema"+(nt===1?"":"s")+" elegido"+(nt===1?"":"s"),"#D9487A")+
  r2("fmOpen","user","Mi familia",FAM.sub(),"#8A5CC7")+
  '<p class="aj-h">La app</p>'+
  '<div class="pf-r2 is-tema'+(TEMA.dark()?' is-night':'')+'" style="--tc:'+(TEMA.dark()?'#3A4E8C':'#F6B53D')+'"><span class="pf-r2-ic pf-sm" aria-hidden="true"><i class="pf-s2-sun"></i><i class="pf-s2-moon"></i></span><span class="pf-r2-t"><b id="yTemaLab">Día o noche</b><span>'+(TEMA.get()==="auto"?"Sigue a tu celular":TEMA.dark()?"Modo noche":"Modo día")+'</span></span><div class="ui-seg" id="yTema" role="group" aria-labelledby="yTemaLab">'+[["auto","Auto"],["light","Día"],["dark","Noche"]].map(function(o){return '<button type="button" data-t="'+o[0]+'" aria-pressed="'+(TEMA.get()===o[0])+'">'+o[1]+'</button>'}).join("")+'</div></div>'+
  '<button type="button" class="pf-r2" id="pfSnd" role="switch" aria-checked="'+SFX.on+'" style="--tc:#E0A72E"><span class="pf-r2-ic">'+ico(SFX.on?"sound":"mute")+'</span><span class="pf-r2-t"><b>Sonidos</b><span>'+(SFX.on?"Encendidos":"Apagados")+'</span></span><i class="pf-sw" aria-hidden="true"></i></button>'+
  (typeof CUENTA!=="undefined"&&CUENTA.on()&&CUENTA.logged()?'<p class="aj-h">Tu cuenta</p><div class="ui-card pf-list pf-cta"><div class="pf-edo"><span class="pf-row-ic">'+ico(CUENTA.premium()?"starF":"user")+'</span><div class="pf-row-t"><b>'+esc(CUENTA.email())+'</b><span>'+(CUENTA.premium()?"Premium":"Versión gratis")+'</span></div></div>'+
   (CUENTA.premium()?'':row("ctPrem","star","Activar Premium","Todas las lecciones y el panel para tu familia"))+
   row("ctOut","back","Cerrar sesión","Tu avance queda guardado en tu cuenta")+'</div>':'')+
  '<details class="priv pf-priv"><summary>Aviso de privacidad</summary>'+PRIV_FULL+'</details>'}
var AJSUB=null;
function openAjustes(){AJSUB=atSub("Ajustes",'<div class="pf-aj aj" id="pfAj">'+ajHTML()+'</div>',"aj-sub");ajBind()}
function ajRefresh(){if(!AJSUB||!AJSUB.isConnected)return;var b=AJSUB.querySelector(".aj");if(!b)return;b.innerHTML=ajHTML();ajBind()}
function ajBind(){var el=AJSUB;if(!el)return;var q=function(s){return el.querySelector(s)};
 var close=function(){var x=el.querySelector(".at-x");if(x)x.click()};
 /* lo que abre otra pantalla cierra antes los ajustes, para que «regresar» te deje en Yo */
 var later=function(fn){return function(){close();setTimeout(fn,RM()?0:320)}};
 q("#edPerf2").onclick=later(function(){showFlow("perfil",1,"edit")});
 q("#edPick").onclick=later(function(){openPicker("edit")});
 q("#chg").onclick=later(function(){appToQuiz()});
 q("#fmOpen").onclick=FAM.open;
 q("#edoRow").onclick=later(openEdos);
 if(q("#ctOut"))q("#ctOut").onclick=CUENTA.confirmOut;
 if(q("#ctPrem"))q("#ctPrem").onclick=function(){CUENTA.paywall("Activa Premium")};
 q("#pfSnd").onclick=function(){sfxSet(!SFX.on);if(SFX.on)sfx("ok");ajRefresh()};
 each(el.querySelectorAll("#yTema button"),function(b){b.onclick=function(){var was=TEMA.dark();TEMA.set(b.getAttribute("data-t"));if(was!==TEMA.dark()){sfx(was?"dia":"noche");themeChanged()}ajRefresh();if(curView==="yo")renderYo(true)}});
}
/* tus estados: el globo con dónde vives y dónde quieres estudiar, en una hoja */
/* v135: «Mis lugares» abre el pasaporte directo en el mapa de pantalla completa (antes era una hoja con dos botones) */
function openEdos(){if(typeof FL!=="undefined"&&typeof showFlow==="function"){FL.pasAt=1;showFlow("perfil",1,"edit");return}var el=document.createElement("div");el.className="ui-sheet pf-edsh";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","yEdoLab");
 el.innerHTML='<div class="grab"></div><h3 id="yEdoLab">Mis estados</h3>'+edoWidget("y","yEdoLab")+'<div class="acts"><button type="button" class="ui-btn is-block" data-a="x">Listo</button></div>';
 var close=uiLayer(el,true,function(){ajRefresh()});el.querySelector("[data-a]").onclick=close;
 bindEdo("y",function(id,go){sfx(go||edoOk(id)?"guarda":"aviso");toast(go?"Guardado":(edoOk(id)?"Guardado: "+edoById(id).n:"Por ahora tenemos escuelas de Morelos y CDMX"))});
 setTimeout(function(){uiFocus(el.querySelector(".ui-btn"))},60)}

