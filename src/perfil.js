/* ================= perfil (pestaña Yo) y colección de Rumbos =================
   Cada carrera completa regala a su Rumbo: la mascota con el gorro y las botas de esa carrera (src/skins.js).
   El que elijas se guarda en S.skin y lo usa Rumbo en toda la app. */
/* el Rumbo de una carrera se gana al terminar su unidad 2 (Pruébala); en las carreras que aún no tienen esa unidad completa, al terminar lo que hay */
function skinOn(k){return !k||unitDone(k,1)||progOf(k).p>=1}
function skinName(k){return k&&RUMBO.SKINS[k]?RUMBO.SKINS[k].n:"Rumbo Aviador"}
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
/* insignia del rango: escudito azul con un galón dorado por cada rango alcanzado */
function pfBadge(i,sz){var g="";for(var j=0;j<=i;j++){var y=24-j*5.2;g+='<path d="M10 '+y+'L18 '+(y-4.2)+'L26 '+y+'" fill="none" stroke="#F6C453" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'}
 return '<svg class="pf-bdg" width="'+sz+'" height="'+sz+'" viewBox="0 0 36 36" aria-hidden="true"><path d="M18 2.5L31 7V17C31 25 25 31 18 33.5C11 31 5 25 5 17V7Z" fill="#1F4E79" stroke="#F6C453" stroke-width="1.8"/>'+g+'</svg>'}
/* fondo de la portada: un mapa topográfico (curvas de nivel), una ruta punteada y una rosa de los vientos */
var PF_TOPO=null;
function pfTopo(){if(PF_TOPO)return PF_TOPO;var r=(function(q){return function(){q=(q*16807)%2147483647;return (q-1)/2147483646}})(97),f=function(n){return n.toFixed(1)},g="";
 [[90,70,9],[330,40,7],[520,150,8],[220,210,6]].forEach(function(m){var cx=m[0],cy=m[1],ph=[r()*6,r()*6,r()*6];
  for(var k=1;k<=m[2];k++){var R=k*13,d="";for(var i=0;i<=48;i++){var a=i/48*Math.PI*2,w=1+.16*Math.sin(a*2+ph[0]+k*.2)+.09*Math.sin(a*3+ph[1])+.05*Math.sin(a*5+ph[2]);
   d+=(i?"L":"M")+f(cx+Math.cos(a)*R*w*1.25)+" "+f(cy+Math.sin(a)*R*w*.85)}g+='<path d="'+d+'Z"'+(k%4===0?' class="pf-tp-i"':'')+'/>'}});
 return PF_TOPO='<svg class="pf-tp" viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice"><g class="pf-tp-g">'+g+'</g>'+
  '<path class="pf-tp-rt" d="M-10 220C80 180 120 120 210 130S330 210 420 150 520 40 610 60"/>'+
  
  '<g class="pf-tp-cr" transform="translate(548 200)"><circle r="20"/><path d="M0 -28L4 -4L0 0L-4 -4ZM0 28L-4 4L0 0L4 4ZM-28 0L-4 4L0 0L-4 -4ZM28 0L4 -4L0 0L4 4Z"/></g></svg>'}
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
/* ---------- medallas: un objeto distinto por carrera ----------
   Copa, moneda, estrella, escudo, cristal, roseta, corona, banderín, emblema con alas, panal, corazón, rosa de los vientos,
   medalla olímpica o rombo: cada carrera recibe el suyo según su lugar en la lista (vecinas nunca se repiten),
   pintado con el color de la carrera, un color de acento y un metal propio; su símbolo 3D va en el hueco de cada objeto. */
var PF_MD2=["#F6B53D","#2F86C6","#2F80ED","#2E9E62","#8A5CC7","#D9487A","#14323F","#3FB6B0"];
function pfHash(t){var h=2166136261;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function pfShade(hex,k){var n=parseInt(String(hex).replace("#",""),16);if(isNaN(n))return hex;var r=n>>16,g=n>>8&255,b=n&255,f=function(v){return Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)))};return "#"+((1<<24)+(f(r)<<16)+(f(g)<<8)+f(b)).toString(16).slice(1)}
function pfMedalArt(c,on){
 var h=pfHash(c.id),ix=Math.max(0,C.indexOf(c)),col=c.color,c2=PF_MD2[(h>>>3)%8];if(c2.toLowerCase()===String(col).toLowerCase())c2=PF_MD2[((h>>>3)+3)%8];
 var D=pfShade(col,-.35),L=pfShade(col,.35),uid="md"+h.toString(36);
 var MT=[["#FFE9A8","#F2C14E","#B57A12","#8A5A0A"],["#FFFFFF","#CBD5DE","#7C8B98","#56636E"],["#FFDDB8","#D08A4E","#8E4E22","#6A3615"],["#FFE3DC","#E8A196","#A65E55","#7E3F38"]][(h>>>9)%4];
 var mg='url(#'+uid+'m)',defs='<defs><linearGradient id="'+uid+'m" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="'+MT[0]+'"/><stop offset=".5" stop-color="'+MT[1]+'"/><stop offset="1" stop-color="'+MT[2]+'"/></linearGradient>'+
  '<linearGradient id="'+uid+'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+L+'"/><stop offset="1" stop-color="'+col+'"/></linearGradient></defs>',cg='url(#'+uid+'c)';
 var f=function(n){return n.toFixed(1)},star=function(cx,cy,R,r,n,rot){var q="";for(var i=0;i<n*2;i++){var a=(rot||-90)*Math.PI/180+i*Math.PI/n,rr=i%2?r:R;q+=(i?"L":"M")+f(cx+Math.cos(a)*rr)+" "+f(cy+Math.sin(a)*rr)}return q+"Z"};
 var T=ix%14,svg="",sl;
 if(T===0){/* copa */svg='<path d="M27 30C13 30 13 54 32 56" fill="none" stroke="'+MT[2]+'" stroke-width="6" stroke-linecap="round"/><path d="M73 30C87 30 87 54 68 56" fill="none" stroke="'+MT[2]+'" stroke-width="6" stroke-linecap="round"/>'+
  '<path d="M25 20H75C75 52 65 68 50 70C35 68 25 52 25 20Z" fill="'+mg+'" stroke="'+MT[3]+'" stroke-width="1.6"/><path d="M31 24H44C42 44 40 56 46 66C36 60 31 46 31 24Z" fill="#FFFFFF" opacity=".35"/>'+
  '<rect x="45" y="69" width="10" height="13" fill="'+MT[2]+'"/><rect x="31" y="81" width="38" height="11" rx="3" fill="'+cg+'" stroke="'+D+'" stroke-width="1.4"/><rect x="25" y="91" width="50" height="9" rx="2.5" fill="'+D+'"/><rect x="40" y="84.5" width="20" height="4" rx="2" fill="'+MT[0]+'"/>';sl=[50,42,32]}
 else if(T===1){/* moneda */svg='<ellipse cx="54" cy="62" rx="38" ry="40" fill="'+MT[3]+'"/><ellipse cx="54" cy="62" rx="38" ry="40" fill="none" stroke="'+MT[2]+'" stroke-width="2" stroke-dasharray="1.5 2.5"/><ellipse cx="48" cy="60" rx="38" ry="40" fill="'+mg+'" stroke="'+MT[3]+'" stroke-width="1.4"/>'+
  '<ellipse cx="48" cy="60" rx="30" ry="32" fill="'+cg+'" stroke="'+MT[0]+'" stroke-width="2.5"/><path d="M26 44A30 32 0 0 1 60 30" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".5"/>';sl=[48,60,40]}
 else if(T===2){/* estrella */svg='<path d="'+star(52,62,46,21,5)+'" fill="'+D+'"/><path d="'+star(50,59,46,21,5)+'" fill="'+cg+'" stroke="'+D+'" stroke-width="1.5" stroke-linejoin="round"/><path d="'+star(50,59,33,15,5)+'" fill="'+mg+'"/>'+
  '<path d="'+star(86,22,6,2.4,4,0)+'" fill="'+MT[1]+'"/><path d="'+star(16,30,4.5,1.8,4,0)+'" fill="'+MT[1]+'"/>';sl=[50,61,30]}
 else if(T===3){/* escudo con banda */svg='<path d="M50 8L86 18V52C86 78 70 96 50 106C30 96 14 78 14 52V18Z" fill="'+mg+'" stroke="'+MT[3]+'" stroke-width="1.6"/><path d="M50 15L80 23V52C80 74 67 89 50 98C33 89 20 74 20 52V23Z" fill="'+cg+'"/>'+
  '<path d="M20 23L50 15L80 23V34H20Z" fill="'+c2+'" opacity=".9"/><path d="M8 78H92L86 88L92 98H8L14 88Z" fill="'+c2+'" stroke="'+pfShade(c2,-.3)+'" stroke-width="1.4"/><path d="M20 88H80" stroke="#FFFFFF" stroke-width="1.6" stroke-dasharray="3 3" opacity=".7"/>';sl=[50,54,32]}
 else if(T===4){/* cristal */svg='<path d="M50 8L84 32V78L50 104L16 78V32Z" fill="'+D+'"/><path d="M50 8L84 32L50 44Z" fill="'+L+'"/><path d="M50 8L16 32L50 44Z" fill="'+pfShade(col,.55)+'"/><path d="M16 32V78L50 104V44Z" fill="'+col+'"/><path d="M84 32V78L50 104V44Z" fill="'+D+'"/>'+
  '<path d="M50 8L84 32V78L50 104L16 78V32Z" fill="none" stroke="'+pfShade(col,-.55)+'" stroke-width="1.6" stroke-linejoin="round"/><circle cx="50" cy="62" r="19" fill="#FFFFFF" opacity=".88"/><path d="M24 36L30 34" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>';sl=[50,62,30]}
 else if(T===5){/* roseta */var z="";for(var i=0;i<28;i++){var a=i/28*Math.PI*2,r=i%2?36:43;z+=(i?"L":"M")+f(50+Math.cos(a)*r)+" "+f(48+Math.sin(a)*r)}
  svg='<path d="M38 70L26 110L36 104L42 114L50 76Z" fill="'+c2+'"/><path d="M62 70L74 110L64 104L58 114L50 76Z" fill="'+col+'"/><path d="'+z+'Z" fill="'+cg+'" stroke="'+D+'" stroke-width="1.3"/><circle cx="50" cy="48" r="31" fill="none" stroke="'+c2+'" stroke-width="5"/><circle cx="50" cy="48" r="24" fill="'+mg+'" stroke="'+MT[3]+'" stroke-width="1.4"/>';sl=[50,48,32]}
 else if(T===6){/* corona */svg='<path d="M14 40L30 58L50 26L70 58L86 40L80 86H20Z" fill="'+mg+'" stroke="'+MT[3]+'" stroke-width="1.8" stroke-linejoin="round"/><rect x="18" y="80" width="64" height="16" rx="3" fill="'+cg+'" stroke="'+D+'" stroke-width="1.4"/>'+
  '<circle cx="14" cy="38" r="5" fill="'+c2+'"/><circle cx="50" cy="23" r="6" fill="'+c2+'"/><circle cx="86" cy="38" r="5" fill="'+c2+'"/><circle cx="30" cy="88" r="3.5" fill="'+MT[0]+'"/><circle cx="70" cy="88" r="3.5" fill="'+MT[0]+'"/><circle cx="50" cy="62" r="17" fill="#FFFFFF" opacity=".85" stroke="'+MT[2]+'" stroke-width="2"/>';sl=[50,62,28]}
 else if(T===7){/* banderín */svg='<rect x="17" y="8" width="5" height="104" rx="2.5" fill="'+MT[2]+'"/><circle cx="19.5" cy="8" r="5" fill="'+mg+'"/><g class="md-flag"><path d="M22 16C44 10 62 24 90 16V70C62 78 44 64 22 70Z" fill="'+cg+'" stroke="'+D+'" stroke-width="1.4"/><path d="M22 58C44 52 62 66 90 58V70C62 78 44 64 22 70Z" fill="'+c2+'"/></g><rect x="10" y="106" width="20" height="7" rx="3" fill="'+MT[3]+'"/>';sl=[56,40,30]}
 else if(T===8){/* emblema con alas */var w=function(sx){var q="";for(var j=0;j<5;j++)q+='<path d="M'+(50+sx*20)+' '+(48+j*6)+'Q'+(50+sx*(50-j*2))+' '+(30+j*9)+' '+(50+sx*(48-j*5))+' '+(54+j*8)+'Q'+(50+sx*34)+' '+(56+j*6)+' '+(50+sx*20)+' '+(56+j*6)+'Z"/>';return q};
  svg='<g fill="#FFFFFF" stroke="'+MT[2]+'" stroke-width="1.4">'+w(1)+w(-1)+'</g><circle cx="50" cy="58" r="27" fill="'+mg+'" stroke="'+MT[3]+'" stroke-width="1.6"/><circle cx="50" cy="58" r="21" fill="'+cg+'"/><path d="'+star(50,26,7,3,5)+'" fill="'+c2+'"/>';sl=[50,58,30]}
 else if(T===9){/* panal */svg='<path d="M50 8L88 30V76L50 98L12 76V30Z" fill="'+mg+'" stroke="'+MT[3]+'" stroke-width="1.6"/><path d="M50 18L79 35V71L50 88L21 71V35Z" fill="'+cg+'"/><path d="M50 18L79 35V44L50 27L21 44V35Z" fill="#FFFFFF" opacity=".25"/>'+
  '<path d="'+star(34,106,5,2.2,5)+'M'+star(50,110,6,2.6,5).slice(1)+'M'+star(66,106,5,2.2,5).slice(1)+'" fill="'+MT[1]+'"/>';sl=[50,54,32]}
 else if(T===10){/* corazón */svg='<path d="M50 100C18 76 8 58 8 40C8 24 20 14 33 14C42 14 47 19 50 25C53 19 58 14 67 14C80 14 92 24 92 40C92 58 82 76 50 100Z" fill="'+mg+'" stroke="'+MT[3]+'" stroke-width="1.6"/>'+
  '<path d="M50 90C24 70 16 56 16 41C16 29 25 22 34 22C42 22 47 27 50 34C53 27 58 22 66 22C75 22 84 29 84 41C84 56 76 70 50 90Z" fill="'+cg+'"/><ellipse cx="30" cy="34" rx="6" ry="9" fill="#FFFFFF" opacity=".35" transform="rotate(-30 30 34)"/>';sl=[50,52,30]}
 else if(T===11){/* rosa de los vientos */svg='<path d="'+star(50,58,48,12,4,-90)+'" fill="'+D+'"/><path d="'+star(50,58,32,9,4,-45)+'" fill="'+c2+'"/><path d="M50 10L56 52L50 58Z M50 106L44 64L50 58Z M2 58L44 52L50 58Z M98 58L56 64L50 58Z" fill="'+L+'"/>'+
  '<circle cx="50" cy="58" r="20" fill="'+mg+'" stroke="'+MT[3]+'" stroke-width="1.6"/>';sl=[50,58,28]}
 else if(T===12){/* medalla olímpica */svg='<path d="M24 2H40L58 62H42Z" fill="'+col+'"/><path d="M76 2H60L42 62H58Z" fill="'+c2+'"/><path d="M28 2H34L50 56" stroke="#FFFFFF" stroke-width="2" opacity=".5" fill="none"/>'+
  '<rect x="40" y="56" width="20" height="10" rx="3" fill="'+MT[2]+'"/><circle cx="50" cy="86" r="28" fill="'+mg+'" stroke="'+MT[3]+'" stroke-width="1.6"/><circle cx="50" cy="86" r="21" fill="none" stroke="'+MT[0]+'" stroke-width="2" stroke-dasharray="2 2.5"/>';sl=[50,86,30]}
 else {/* rombo con banda */svg='<path d="M50 4L90 56L50 108L10 56Z" fill="'+mg+'" stroke="'+MT[3]+'" stroke-width="1.6" stroke-linejoin="round"/><path d="M50 14L82 56L50 98L18 56Z" fill="'+cg+'"/><path d="M50 14L82 56L50 56Z" fill="#FFFFFF" opacity=".18"/>'+
  '<path d="M4 72H96L90 80L96 88H4L10 80Z" fill="'+c2+'" stroke="'+pfShade(c2,-.3)+'" stroke-width="1.3"/>';sl=[50,50,30]}
 var img=typeof SIMB!=="undefined"&&SIMB.has&&SIMB.has(c.id)?SIMB.icon(c.id,"a",Math.round(sl[2]*1.25)).replace('class="sy"','class="sy pf-md-sy"'+(on?'':' data-sp="0"')):'<b class="pf-md-in">'+esc(c.name.charAt(0))+'</b>';
 img=img.replace('<img ','<img style="left:'+sl[0]+'%;top:'+f(sl[1]/120*100)+'%;width:'+f(sl[2]*1.25)+'px;height:'+f(sl[2]*1.25)+'px" ').replace('<b class="pf-md-in">','<b class="pf-md-in" style="left:'+sl[0]+'%;top:'+f(sl[1]/120*100)+'%">');
 return '<span class="pf-md-art pf-mt'+T+'"><svg viewBox="0 0 100 120" aria-hidden="true">'+defs+svg+'<path class="md-gl" d="M10 0L30 0L70 120L50 120Z" fill="#FFFFFF" opacity="0"/></svg>'+img+'</span>'}
function pfMedals(){
 var M=MC().map(function(c){return {c:c,p:progOf(c.id)}}),won=M.filter(function(m){return m.p.p>=1}),near=M.filter(function(m){return m.p.p<1}).sort(function(a,b){return b.p.p-a.p.p||a.p.total-a.p.done-(b.p.total-b.p.done)}).slice(0,Math.max(3,8-won.length));
 if(!M.length)return "";
 var md=function(m,on){var left=m.p.total-m.p.done;return '<button type="button" class="pf-md'+(on?' is-on':'')+'" data-id="'+m.c.id+'" style="--c:'+m.c.color+';--v:'+m.p.p.toFixed(3)+'" aria-label="Medalla de '+esc(m.c.name)+(on?', ganada':', te faltan '+left+' lecciones')+'">'+pfMedalArt(m.c,on)+
  '<b>'+esc(shortName(m.c))+'</b><small>'+(on?'¡Ganada!':'<i class="pf-md-bar"><i style="width:'+Math.round(m.p.p*100)+'%"></i></i>'+(left===1?'Falta 1':'Faltan '+left))+'</small></button>'};
 return '<section class="at-sec at-in pf-meds" style="--i:5"><div class="at-sh"><h3>Tus medallas <span class="pf-count num">'+won.length+'/'+M.length+'</span></h3></div>'+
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
 /* 1. portada al estilo de una tarjeta de jugador: una banda de color de pared a pared con Rumbo grande,
    tu nombre arriba y, a la derecha, el armario y los ajustes. Sin isla, sin sombra en el piso y sin orillas difuminadas. */
 var PC=(MC()[0]||{}).color||"#2F80ED";
 var HG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.2a2.1 2.1 0 1 1 2.1-2.1c0 1.2-2.1 1.5-2.1 3l8.6 6.1c.9.7.5 2.1-.7 2.1H4.1c-1.2 0-1.6-1.4-.7-2.1L12 8.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 var GR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.3 2.8h3.4l.5 2.4 1.6.9 2.3-.8 1.7 2.9-1.8 1.6v1.9l1.8 1.6-1.7 2.9-2.3-.8-1.6.9-.5 2.4h-3.4l-.5-2.4-1.6-.9-2.3.8-1.7-2.9 1.8-1.6v-1.9L4.2 8.2l1.7-2.9 2.3.8 1.6-.9Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.9"/></svg>';
 h+='<section class="py-hero at-in" style="--i:0;--pc:'+PC+'"><i class="py-bub" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></i>'+
  '<div class="py-top"><span class="py-top-l">'+(DAYS?'<span class="py-fire" title="Días seguidos con al menos una lección"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c1 3.2 4.5 5 4.5 9.6A4.5 4.5 0 0 1 12 16.6a4.5 4.5 0 0 1-4.5-4.5c0-1.9.9-3.1 1.8-4 .2 1.6 1 2.4 1.9 2.6C11 8.4 11 5.4 12 2.5Z" fill="currentColor"/></svg>'+DAYS+'</span>':'')+'</span>'+
  '<h2>'+(S.nick?esc(S.nick):"Explorador")+'</h2><span class="py-top-r"><button type="button" class="py-tb" id="pfWardGo" aria-label="Tu armario">'+HG+'</button><button type="button" class="py-tb" id="pfGear" aria-label="Ajustes">'+GR+'</button></span></div>'+
  '<div class="pf-stage py-stage">'+rumboEl()+'</div></section>';
 /* 2. debajo de la banda: tu rango (se toca para ver la escalera), cuánto te falta y tres números grandes */
 var tops=MC().slice(0,1);
 h+='<div class="py-body at-in" style="--i:1"><button type="button" class="py-rk" id="pfRk" aria-label="Rango '+RK.n+', '+(RK.i+1)+' de '+PF_RANKS.length+'. Ver cómo subir">'+pfBadge(RK.i,26)+'<span>'+RK.n+' · Rango '+(RK.i+1)+' de '+PF_RANKS.length+'</span>'+ico("next")+'</button>'+
  '<div class="py-xp"><i style="--v:'+(keep?RK.p.toFixed(3):0)+'" data-v="'+RK.p.toFixed(3)+'"></i></div><p class="py-xpt">'+(RK.next?'<b class="num">'+RK.left+'</b> '+(RK.left===1?'lección':'lecciones')+' para <b>'+RK.next+'</b>':'Rango máximo. ¡Leyenda!')+'</p>'+
  '<div class="py-three">'+
   '<button type="button" class="py-3" id="py3Car"><span class="py-3v py-cars">'+tops.map(function(c){return '<i style="--c:'+c.color+'">'+(SIMB.has(c.id)?SIMB.icon(c.id,"a",30):esc(c.name.charAt(0)))+'</i>'}).join("")+(NP>1?'<em>+'+(NP-1)+'</em>':'')+'</span><small>Carreras</small></button>'+
   '<div class="py-3"><b class="py-3v num" data-to="'+LN+'">'+LN+'</b><small>Lecciones</small></div>'+
   '<div class="py-3"><b class="py-3v num"><span data-to="'+cl+'">'+cl+'</span>%</b><small>Claridad</small></div></div>'+
  '<div class="py-acts"><button type="button" class="py-btn" id="edPerf2">'+ico("flag")+'Editar mi perfil</button><button type="button" class="py-btn py-sq py-dn'+(TEMA.dark()?' is-night':'')+'" id="pfDN" aria-label="'+(TEMA.dark()?'Cambiar a modo día':'Cambiar a modo noche')+'"><i class="py-dn-s" aria-hidden="true"></i><i class="py-dn-m" aria-hidden="true"></i></button></div></div>';
 /* 3. la misión: el siguiente traje que puedes ganar (o tu meta si ya no hay trajes cerca) */
 var nk0=skinOrder().filter(function(k){return k&&!skinOn(k)&&picked(k)})[0];
 if(nk0){var nc=byId[nk0],U=estOf(nk0).unidades,lf=0;[0,1].forEach(function(ui){if(U[ui])U[ui].lecciones.forEach(function(l){if(!lessDone(nk0,l[0]))lf++})});
  h+='<section class="py-mis at-in" style="--i:2;--mc:'+nc.color+'"><i class="py-mis-sp" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b><b></b></i><div class="py-mis-t"><h3>¡Gana a '+esc(skinName(nk0))+'!</h3><p>'+(lf?(lf===1?'Te falta <b>1 lección</b>':'Te faltan <b>'+lf+' lecciones</b>')+' de '+esc(shortName(nc)):'Termina '+esc(shortName(nc)))+'</p></div>'+
   '<span class="py-mis-art" aria-hidden="true">'+skinImg(nk0,false)+'</span><button type="button" class="py-mis-go" id="pfMisGo" data-id="'+nk0+'">Ir a la lección</button></section>'}
 else h+='<section class="py-mis is-goal at-in" style="--i:2"><i class="py-mis-sp" aria-hidden="true"><b></b><b></b><b></b><b></b><b></b><b></b></i><div class="py-mis-t">'+Y.meta+'</div><span class="py-mis-art" aria-hidden="true">'+skinImg(S.skin||"",false)+'</span>'+(Y.pr<1?'<button type="button" class="py-mis-go" id="pfGoMap">Ir al mapa</button>':'')+'</section>';
 /* 4. resumen: iconos de color con su número, en dos columnas, sin cajas */
 var MW=MC().filter(function(c){return progOf(c.id).p>=1}).length;
 var rs=function(ic,v,t){return '<div class="py-rs"><span class="py-rs-i">'+ic+'</span><span><b class="num">'+v+'</b><small>'+t+'</small></span></div>'};
 h+='<section class="at-sec at-in py-sum" style="--i:3"><div class="at-sh"><h3>Resumen</h3></div><div class="py-rsg">'+
  rs('<svg viewBox="0 0 24 24"><path d="M12 2c1.4 4.1 6.6 6.2 6.6 12.2A6.6 6.6 0 0 1 12 21a6.6 6.6 0 0 1-6.6-6.8c0-2.8 1.3-4.6 2.6-5.8.3 2.3 1.4 3.5 2.8 3.8C10.3 9.4 10.4 5.6 12 2Z" fill="#FF6B5A"/><path d="M12 12.5c.8 1.9 3 2.7 3 5.2A3 3 0 0 1 12 21a3 3 0 0 1-3-3.3c0-1.7 1.3-2.4 3-5.2Z" fill="#FFC447"/></svg>',DAYS+' '+(DAYS===1?'día':'días'),'Racha')+
  rs(pfBadge(RK.i,30),RK.n,'Rango')+
  rs('<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#2F80ED"/><path d="m7.6 12.4 3 3 5.8-6.4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',Y.done+'/'+NP,'Probadas')+
  rs('<svg viewBox="0 0 24 24"><path d="M7 2h10l-2.6 6h-4.8Z" fill="#2F80ED"/><path d="M9.6 8h4.8" stroke="#1C5FC0" stroke-width="1.4"/><circle cx="12" cy="15" r="7" fill="#F6C453"/><circle cx="12" cy="15" r="4.6" fill="#E3A82E"/><path d="m12 12.2.9 1.9 2 .2-1.5 1.3.5 2-1.9-1.1-1.9 1.1.5-2-1.5-1.3 2-.2Z" fill="#FFF3C4"/></svg>',MW,'Medallas')+
  rs('<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="3" fill="#2E9E62"/><circle cx="12" cy="11" r="3.6" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M8.5 17h7" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>',stamps,'Sellos')+
  rs('<svg viewBox="0 0 24 24"><path d="M12 3.5c-2.6 0-5 2-5 4.7 0 1.4.5 2 .5 3.2 0 1.6-2.5 2.8-2.5 5.2C5 19.4 8 21 12 21s7-1.6 7-4.4c0-2.4-2.5-3.6-2.5-5.2 0-1.2.5-1.8.5-3.2 0-2.7-2.4-4.7-5-4.7Z" fill="#9B6BD6"/><circle cx="9.6" cy="10" r="1.3" fill="#fff"/><circle cx="14.4" cy="10" r="1.3" fill="#fff"/></svg>',won+'/'+tot,'Trajes')+
 '</div></section>';
 /* 3. tu pasaporte, en chiquito: tocarlo lo abre para cambiar lo que quieras */
 var ps=[["Nombre",!!S.nick],["Estado",!!S.edo],["Grado",!!S.grado],["Edad",S.edad!=null&&S.edad!==""],["Estudiar",(S.edoGo||[]).length>0]],pd=ps.filter(function(x){return x[1]}).length;
 var who=[S.grado?gradoName(S.grado):"",typeof S.edad==="number"?S.edad+" años":"",en||""].filter(Boolean);
 /* el pasaporte abierto: a la izquierda tu foto y tu nombre (con la franja de letras de los pasaportes de verdad);
    a la derecha, un sello de tinta por cada dato que ya llenaste */
 var edS=function(k){var e=typeof edoById==="function"&&edoById(k);return e?(e.tag||(e.n.length>11?e.id:e.n)):""},goN=(S.edoGo||[]).map(edS).filter(Boolean)[0],hereN=S.edo?edS(S.edo):"";
 var stp=function(on,txt,sh,c,r,top,left){return '<span class="pf-stp '+sh+(on?'':' is-off')+'" style="--c:'+c+';--r:'+r+'deg;top:'+top+'%;left:'+left+'%">'+(on?esc(txt):'?')+'</span>'};
 var nk=(S.nick||"Explorador").toUpperCase().replace(/[^A-ZÁÉÍÓÚÑ]/g,"");
 h+='<button type="button" class="pf-pp at-in" style="--i:2" id="edPerf" aria-label="Mi pasaporte: '+pd+' de 5 sellos. Tócalo para editarlo">'+
  '<span class="pf-bk2" aria-hidden="true"><span class="pf-pg pf-pg-l"><i class="pf-pg-ph">'+esc((S.nick||"?").charAt(0).toUpperCase())+'</i><span class="pf-pg-d"><small>Nombre</small><b>'+(S.nick?esc(S.nick):"—")+'</b><small>Nacionalidad</small><b>Mexicana</b></span>'+
  '<i class="pf-pg-mrz">P&lt;MEX&lt;'+esc(nk.slice(0,8))+'&lt;&lt;&lt;&lt;&lt;&lt;&lt;</i></span>'+
  '<span class="pf-pg pf-pg-r">'+stp(!!hereN,hereN,'s-ov',"#C23B5A",-8,10,6)+stp(!!S.grado,S.grado?gradoName(S.grado):"",'s-rc',"#2F6FB0",6,46,30)+stp(typeof S.edad==="number",S.edad+" años",'s-ci',"#2E8B57",-4,8,58)+stp(!!goN,goN||"",'s-db',"#7A4FC0",4,64,4)+'</span></span>'+
  '<span class="pf-pp-t"><b>Mi pasaporte</b><small>'+pd+' de 5 sellos</small><em class="pf-pp-e">'+(pd<5?"Completar":"Editar")+ico("next")+'</em></span>'+
  '<span class="pf-pp-go">'+(pd<5?"Completar":"Editar")+ico("next")+'</span></button>';
 /* 4. tu armario: los trajes de Rumbo colgados en ganchos; se desliza de lado y se mecen */
 h+='<section class="at-sec at-in pf-col" style="--i:3"><div class="at-sh"><h3>Tu armario <span class="pf-count num">'+won+'/'+tot+'</span></h3><button type="button" class="at-link" id="pfAll">Ver todos</button></div>'+
pfWard(skinOrder())+'</section>';
 /* 5. medallas: la medalla de la cima de cada torre, cuando terminas todas las lecciones de una carrera */
 h+=pfMedals();
 /* 6. ajustes: filas sueltas con su ícono de color, sin cajas; el día o noche y los sonidos se cambian ahí mismo */
 var r2=function(id,ic,t,sub,c){return '<button type="button" class="pf-r2" id="'+id+'" style="--tc:'+c+'"><span class="pf-r2-ic">'+ico(ic)+'</span><span class="pf-r2-t"><b>'+t+'</b><span>'+sub+'</span></span>'+ico("next","pf-r2-go")+'</button>'};
 h+='<section class="at-sec at-in pf-aj" id="pfAj" style="--i:6"><div class="at-sh"><h3>Ajustes</h3></div>'+
  r2("edPick","map","Mis carreras",NP+" en tu mapa","#2F86C6")+
  r2("chg","heart","Mis temas",nt+" tema"+(nt===1?"":"s")+" elegido"+(nt===1?"":"s"),"#D9487A")+
  r2("fmOpen","user","Mi familia",FAM.sub(),"#8A5CC7")+
  '<div class="pf-r2 is-tema'+(TEMA.dark()?' is-night':'')+'" style="--tc:'+(TEMA.dark()?'#3A4E8C':'#F6B53D')+'"><span class="pf-r2-ic pf-sm" aria-hidden="true"><i class="pf-s2-sun"></i><i class="pf-s2-moon"></i></span><span class="pf-r2-t"><b id="yTemaLab">Día o noche</b><span>'+(TEMA.get()==="auto"?"Sigue a tu celular":TEMA.dark()?"Modo noche":"Modo día")+'</span></span><div class="ui-seg" id="yTema" role="group" aria-labelledby="yTemaLab">'+[["auto","Auto"],["light","Día"],["dark","Noche"]].map(function(o){return '<button type="button" data-t="'+o[0]+'" aria-pressed="'+(TEMA.get()===o[0])+'">'+o[1]+'</button>'}).join("")+'</div></div>'+
  '<button type="button" class="pf-r2" id="pfSnd" role="switch" aria-checked="'+SFX.on+'" style="--tc:#E0A72E"><span class="pf-r2-ic">'+ico(SFX.on?"sound":"mute")+'</span><span class="pf-r2-t"><b>Sonidos</b><span>'+(SFX.on?"Encendidos":"Apagados")+'</span></span><i class="pf-sw" aria-hidden="true"></i></button>'+
  '<div class="pf-r2 is-edo" style="--tc:#2E9E62"><span class="pf-r2-ic">'+ico("globe")+'</span><span class="pf-r2-t"><b id="yEdoLab">Mis estados</b><span>Dónde vives y dónde quieres estudiar</span></span></div><div class="pf-edw">'+edoWidget("y","yEdoLab")+'</div>'+
  (typeof CUENTA!=="undefined"&&CUENTA.on()&&CUENTA.logged()?'<div class="ui-card pf-list pf-cta"><div class="pf-edo"><span class="pf-row-ic">'+ico(CUENTA.premium()?"starF":"user")+'</span><div class="pf-row-t"><b>'+esc(CUENTA.email())+'</b><span>'+(CUENTA.premium()?"Premium":"Versión gratis")+'</span></div></div>'+
   (CUENTA.premium()?'':row("ctPrem","star","Activar Premium","Todas las lecciones y el panel para tu familia"))+
   row("ctOut","back","Cerrar sesión","Tu avance queda guardado en tu cuenta")+'</div>':'')+
  '<details class="priv pf-priv"><summary>Aviso de privacidad</summary>'+PRIV_FULL+'</details>'+'</section></div>';
 v.innerHTML=h;if(keep)v.scrollTop=sc;
 wireRumbo(v.querySelector(".pf-stage .rb"));
 if(!keep){pfCount(v);requestAnimationFrame(function(){requestAnimationFrame(function(){var x=v.querySelector(".py-xp i");if(x)x.style.setProperty("--v",x.getAttribute("data-v"))})})}
 skBind(v);escBind(v);
 bindEdo("y",function(id,go){toast(go?"Guardado":(edoOk(id)?"Guardado: "+edoById(id).n:"Por ahora tenemos escuelas de Morelos y CDMX"))});
 $("#edPerf2").onclick=function(){showFlow("perfil",1,"edit")};
 /* el pasaporte: suena a libro, la tapa se cierra un instante y se abre la edición */
 $("#edPerf").onclick=function(){var b=this;if(typeof sfx==="function")sfx("book");b.classList.add("is-tap");setTimeout(function(){showFlow("perfil",1,"edit")},RM()?0:380)};
 $("#edPick").onclick=function(){openPicker("edit")};
 $("#fmOpen").onclick=FAM.open;
 if($("#ctOut"))$("#ctOut").onclick=CUENTA.confirmOut;
 if($("#ctPrem"))$("#ctPrem").onclick=function(){CUENTA.paywall("Activa Premium")};
 $("#chg").onclick=function(){appToQuiz()};
 $("#pfSnd").onclick=function(){sfxSet(!SFX.on);if(SFX.on)sfx("ok");renderYo(true)};
 $("#pfAll").onclick=openSkins;$("#pfRk").onclick=openRanks;$("#pfDN").onclick=function(){var b=this;if(typeof sfx==="function")sfx("toggle");b.classList.toggle("is-night");setTimeout(function(){TEMA.set(TEMA.dark()?"light":"dark");themeChanged();renderYo(true)},RM()?0:420)};$("#pfWardGo").onclick=openSkins;
 $("#py3Car").onclick=function(){openPicker("edit")};
 /* el engrane baja con suavidad hasta los ajustes */
 $("#pfGear").onclick=function(){var a=$("#pfAj");if(!a)return;if(typeof sfx==="function")sfx("swipe");v.scrollTo({top:a.offsetTop-12,behavior:RM()?"auto":"smooth"})};
 if($("#pfMisGo"))$("#pfMisGo").onclick=function(){var id=this.getAttribute("data-id");if(typeof sfx==="function")sfx("tap");openCareer(id)};
 each(v.querySelectorAll(".pf-hg"),function(b){b.onclick=function(){openSkin(b.getAttribute("data-k"))}});var rl=v.querySelector(".pf-rail");if(rl0>=0&&rl)rl.scrollLeft=rl0;pfSwing(rl,rl0>=0);
 each(v.querySelectorAll(".pf-md"),function(b){b.onclick=function(){var id=b.getAttribute("data-id");if(picked(id))openCareer(id)}});
 if($("#pfGoMap"))$("#pfGoMap").onclick=function(){showView("map")};
 [].forEach.call(v.querySelectorAll("#yTema button"),function(b){b.onclick=function(){var was=TEMA.dark();TEMA.set(b.getAttribute("data-t"));if(was!==TEMA.dark())themeChanged();renderYo(true)}});
}
