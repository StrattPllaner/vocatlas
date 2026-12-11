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
function pfMedals(all){
 var M=MC().map(function(c){return {c:c,p:progOf(c.id)}}),won=M.filter(function(m){return m.p.p>=1}),near=M.filter(function(m){return m.p.p<1}).sort(function(a,b){return b.p.p-a.p.p||a.p.total-a.p.done-(b.p.total-b.p.done)}).slice(0,all?99:Math.max(3,8-won.length));
 if(!M.length)return "";
 var md=function(m,on){var left=m.p.total-m.p.done;return '<button type="button" class="pf-md'+(on?' is-on':'')+'" data-id="'+m.c.id+'" style="--c:'+m.c.color+';--v:'+m.p.p.toFixed(3)+'" aria-label="Medalla de '+esc(m.c.name)+(on?', ganada':', te faltan '+left+' lecciones')+'">'+pfMedalArt(m.c,on)+
  '<b>'+esc(shortName(m.c))+'</b><small>'+(on?'¡Ganada!':'<i class="pf-md-bar"><i style="width:'+Math.round(m.p.p*100)+'%"></i></i>'+(left===1?'Falta 1':'Faltan '+left))+'</small></button>'};
 return '<section class="at-sec at-in pf-meds" style="--i:5"><div class="at-sh"><h3>Tus medallas <span class="pf-count num">'+won.length+'/'+M.length+'</span></h3></div>'+
  '<div class="pf-mds">'+won.map(function(m){return md(m,1)}).join("")+near.map(function(m){return md(m,0)}).join("")+'</div></section>'}
/* ---------- vitrina de medallas (v105) ----------
   Una pantalla propia: arriba la medalla que tienes más cerca, grande y girando despacio, con lo que te falta;
   abajo una vitrina con repisas de madera, tres medallas por repisa. Las ganadas brillan a todo color;
   las que faltan se ven en su color pero apagadas, con una barrita de avance. Al tocar una, sale sola y da una vuelta. */
function mdList(){return MC().map(function(c){return {c:c,p:progOf(c.id)}}).sort(function(a,b){return (b.p.p>=1)-(a.p.p>=1)||b.p.p-a.p.p||(a.p.total-a.p.done)-(b.p.total-b.p.done)})}
function mdLeft(m){var l=m.p.total-m.p.done;return l===1?"Te falta 1 lección":"Te faltan "+l+" lecciones"}
function mdItem(m,i){var on=m.p.p>=1;
 return '<button type="button" class="md-it'+(on?' is-on':'')+'" data-id="'+m.c.id+'" style="--c:'+m.c.color+';--k:'+i+'" aria-label="Medalla de '+esc(m.c.name)+(on?', ganada':', '+m.p.done+' de '+m.p.total+' lecciones')+'">'+
  '<span class="md-art">'+pfMedalArt(m.c,on)+'</span><b>'+esc(shortName(m.c))+'</b>'+
  (on?'<small class="md-ok">'+ico("check")+'Ganada</small>':'<i class="md-pr" aria-hidden="true"><i style="width:'+Math.max(4,Math.round(m.p.p*100))+'%"></i></i>')+'</button>'}
function openMedals(){
 var L=mdList(),w=L.filter(function(m){return m.p.p>=1}).length,nx=L.filter(function(m){return m.p.p<1})[0],rows="";
 for(var i=0;i<L.length;i+=3)rows+='<div class="md-row" style="--r:'+(i/3)+'">'+L.slice(i,i+3).map(function(m,j){return mdItem(m,i+j)}).join("")+'<i class="md-plank" aria-hidden="true"></i></div>';
 var hero=!L.length?'<section class="md-hero is-none"><div class="md-hero-t"><h3>Aún no hay medallas</h3><p>Cada carrera de tu mapa tiene su medalla. Agrega una para empezar.</p><button type="button" class="md-go" data-a="add">Agregar carrera'+ico("plus")+'</button></div></section>':
  nx?'<section class="md-hero" style="--c:'+nx.c.color+'"><span class="md-hero-art" data-id="'+nx.c.id+'">'+pfMedalArt(nx.c,true)+'</span><div class="md-hero-t"><small>Tu siguiente medalla</small><h3>'+esc(nx.c.name)+'</h3>'+
   '<i class="md-pr md-pr-b" aria-hidden="true"><i style="width:'+Math.max(4,Math.round(nx.p.p*100))+'%"></i></i><p>'+mdLeft(nx)+'</p><button type="button" class="md-go" data-go="'+nx.c.id+'">Ir a ganarla'+ico("next")+'</button></div></section>':
  '<section class="md-hero is-all"><div class="md-hero-t"><small>Vitrina completa</small><h3>¡Ganaste todas!</h3><p>Agrega otra carrera a tu mapa para seguir coleccionando.</p></div></section>';
 var el=atSub("Medallas",'<div class="md">'+hero+(L.length?'<div class="md-case">'+rows+'</div>':'')+'</div>',"md-sub");
 var h2=el.querySelector(".at-subh h2");if(h2)h2.insertAdjacentHTML("beforeend",' <span class="pf-count num">'+w+'/'+L.length+'</span>');
 var close=function(){var x=el.querySelector(".at-x");if(x)x.click()};
 each(el.querySelectorAll(".md-it,.md-hero-art"),function(b){b.onclick=function(){openMedal(b.getAttribute("data-id"),close)}});
 each(el.querySelectorAll("[data-go]"),function(b){b.onclick=function(){var id=b.getAttribute("data-go");close();setTimeout(function(){openCareer(id)},RM()?0:320)}});
 var ad=el.querySelector('[data-a="add"]');if(ad)ad.onclick=function(){close();setTimeout(function(){openPicker("edit")},RM()?0:320)};
 if(w&&typeof sfx==="function")setTimeout(function(){sfx("shine")},RM()?0:500);
}
/* una medalla sola: sale de la vitrina, da una vuelta completa y se queda flotando */
function openMedal(id,closeAll){var c=byId[id];if(!c)return;var p=progOf(id),on=p.p>=1;
 var el=document.createElement("div");el.className="ui-sheet md-one"+(on?" is-on":"");el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","mdOneT");el.style.setProperty("--c",c.color);
 el.innerHTML='<div class="grab"></div><span class="md-one-art"><i class="md-one-glow" aria-hidden="true"></i>'+pfMedalArt(c,true)+'</span><h3 id="mdOneT">'+esc(c.name)+'</h3>'+
  (on?'<p class="md-one-ok">'+ico("check")+'¡Ganada! Completaste sus '+p.total+' lecciones.</p>':'<i class="md-pr md-pr-b" aria-hidden="true"><i style="width:'+Math.max(4,Math.round(p.p*100))+'%"></i></i><p>'+p.done+' de '+p.total+' lecciones · '+mdLeft({p:p}).toLowerCase()+'</p>')+
  '<div class="acts"><button type="button" class="ui-btn is-block" data-a="go">'+(on?'Ver '+esc(shortName(c)):'Ir a ganarla')+ico("next")+'</button><button type="button" class="ui-btn is-block is-ghost" data-a="x">Cerrar</button></div>';
 var close=uiLayer(el,true);if(typeof sfx==="function")sfx(on?"shine":"tap");
 el.querySelector('[data-a="x"]').onclick=close;
 el.querySelector('[data-a="go"]').onclick=function(){close();if(closeAll)closeAll();setTimeout(function(){openCareer(id)},RM()?0:320)};
 setTimeout(function(){uiFocus(el.querySelector(".ui-btn"))},60)}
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
 var v=$("#v-yo"),sc=keep?v.scrollTop:0,NP=S.pick.length,Y=yoMeta(),en=edoName(),nt=S.interests.length+S.custom.length;
 var won=skinsWon().length+1,tot=Object.keys(RUMBO.SKINS).length+1,stamps=earnedStamps().length,cl=clarity(),LN=pfLessons(),RK=pfRank(LN),DAYS=typeof LEC!=="undefined"&&LEC.streak?LEC.streak():0;
 var row=function(id,ic,t,sub){return '<button type="button" class="pf-row" id="'+id+'"><span class="pf-row-ic">'+ico(ic)+'</span><span class="pf-row-t"><b>'+t+'</b><span>'+sub+'</span></span>'+ico("next","pf-chev")+'</button>'};
 var h='<div class="vwrap pf at'+(keep?" is-still":"")+'">';
 /* 1. el camarote de Rumbo: una escena viva en vez de secciones. Cada objeto se toca:
    el armario abre tus trajes, la repisa tus medallas y el pasaporte de la mesa tu perfil.
    Por el ojo de buey se ve el mar; arriba cuelgan banderitas con los colores de tus carreras. */
 var PC=(MC()[0]||{}).color||"#2F80ED",MS=MC(),MW=MS.filter(function(c){return progOf(c.id).p>=1}).length;
 var GR=PF_GEAR;
 var ps=[!!S.nick,!!S.edo,!!S.grado,S.edad!=null&&S.edad!=="",(S.edoGo||[]).length>0],pd=ps.filter(Boolean).length;
 /* banderitas: una por carrera de tu mapa (máximo 9), cada una de su color */
 var FL=MS.slice(0,9),bunt='<svg class="cb-bunt" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 4Q200 34 410 4" fill="none" stroke="currentColor" stroke-width="1.6"/>'+
  FL.map(function(c,i){var t=(i+.5)/FL.length,x=-10+420*t,y=4+30*4*t*(1-t)*.98;return '<path class="cb-fl" style="--k:'+i+';transform-origin:'+x.toFixed(1)+'px '+y.toFixed(1)+'px" d="M'+(x-9).toFixed(1)+' '+(y-1).toFixed(1)+'L'+(x+9).toFixed(1)+' '+(y-1).toFixed(1)+'L'+x.toFixed(1)+' '+(y+17).toFixed(1)+'Z" fill="'+c.color+'"/>'}).join("")+'</svg>';
 /* el armario: tres trajes colgados (el que traes puesto primero) */
 var hk=[S.skin||""].concat(skinOrder().filter(function(k){return k!==(S.skin||"")})).slice(0,3);
 var ward='<button type="button" class="cb-obj cb-ward" id="pfAll" aria-label="Tu armario: '+won+' de '+tot+' trajes"><span class="cb-ward-in"><i class="cb-rod"></i>'+
  hk.map(function(k,i){return '<span class="cb-hg" style="--k:'+i+'"><i class="cb-hook"></i>'+skinImg(k,!skinOn(k))+'</span>'}).join("")+'</span><span class="cb-door"><i></i></span><span class="cb-door cb-door2"><i></i></span><em class="cb-tag">'+won+'/'+tot+'</em></button>';
 /* la repisa: tus medallas ganadas primero y luego las más cercanas */
 var mk=MS.map(function(c){return {c:c,p:progOf(c.id).p}}).sort(function(x,y){return (y.p>=1)-(x.p>=1)||y.p-x.p}).slice(0,3);
 var shelf='<button type="button" class="cb-obj cb-shelf" id="pfMeds" aria-label="Tus medallas: '+MW+' de '+MS.length+'"><span class="cb-mds">'+
  mk.map(function(m,i){return '<span class="cb-md'+(m.p>=1?' is-on':'')+'" style="--k:'+i+'">'+pfMedalArt(m.c,m.p>=1).replace(/<img [^>]*>/,"").replace(/<b class="pf-md-in"[^>]*>.*?<\/b>/,"")+'</span>'}).join("")+'</span><i class="cb-plank"></i><em class="cb-tag">'+MW+'/'+MS.length+'</em></button>';
 /* la mesa: el pasaporte (sus sellos son tus datos) y una lámpara */
 var desk='<button type="button" class="cb-obj cb-desk" id="edPerf" aria-label="Mi pasaporte: '+pd+' de 5 sellos. Tócalo para editar tu perfil"><span class="cb-lamp"><i></i></span><span class="cb-book"><i class="cb-globe"></i><b>Pasaporte</b></span><i class="cb-table"></i><em class="cb-tag">'+pd+'/5</em></button>';
 h+='<section class="cb at-in" style="--i:0;--pc:'+PC+'"><div class="cb-top"><h2>'+(S.nick?esc(S.nick):"Explorador")+'</h2><button type="button" class="cb-gear" id="pfGear" aria-label="Ajustes">'+GR+'</button></div>'+bunt+
  '<div class="cb-room"><i class="cb-floor" aria-hidden="true"></i><span class="cb-win" aria-hidden="true"><i class="cb-sea"><b class="cb-cl"></b><b class="cb-wv"></b><b class="cb-wv cb-wv2"></b><b class="cb-boat"></b><b class="cb-moon"></b></i></span>'+
  ward+shelf+desk+'<i class="cb-rug" aria-hidden="true"></i><div class="pf-stage cb-rb">'+rumboEl()+'</div></div></section>';
 /* 2. debajo, solo lo que cambia: tu rango con su barra y tres números */
 h+='<div class="cb-st at-in" style="--i:1"><button type="button" class="cb-rk" id="pfRk" aria-label="Rango '+RK.n+'. Ver cómo subir">'+pfBadge(RK.i,40)+'<span class="cb-rk-t"><b>'+RK.n+'</b><span class="py-xp"><i style="--v:'+(keep?RK.p.toFixed(3):0)+'" data-v="'+RK.p.toFixed(3)+'"></i></span><small>'+(RK.next?RK.left+' '+(RK.left===1?'lección':'lecciones')+' para '+RK.next:'Rango máximo')+'</small></span>'+ico("next","cb-rk-go")+'</button>'+
  '<div class="cb-3"><div class="cb-n cb-n-f"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1.4 4.1 6.6 6.2 6.6 12.2A6.6 6.6 0 0 1 12 21a6.6 6.6 0 0 1-6.6-6.8c0-2.8 1.3-4.6 2.6-5.8.3 2.3 1.4 3.5 2.8 3.8C10.3 9.4 10.4 5.6 12 2Z" fill="#FF6B5A"/><path d="M12 12.5c.8 1.9 3 2.7 3 5.2A3 3 0 0 1 12 21a3 3 0 0 1-3-3.3c0-1.7 1.3-2.4 3-5.2Z" fill="#FFC447"/></svg><b class="num" data-to="'+DAYS+'">'+DAYS+'</b><small>'+(DAYS===1?'día':'días')+'</small></div>'+
  '<div class="cb-n"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#2F80ED"/><path d="m7.6 12.4 3 3 5.8-6.4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><b class="num" data-to="'+LN+'">'+LN+'</b><small>lecci'+(LN===1?'ón':'ones')+'</small></div>'+
  '<div class="cb-n"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#2E9E62"/><path d="M12 5.5 14 12l-2 6.5L10 12Z" fill="#fff"/><circle cx="12" cy="12" r="1.6" fill="#2E9E62"/></svg><b class="num"><span data-to="'+cl+'">'+cl+'</span>%</b><small>claridad</small></div></div></div>';
  h+='</div>';
 v.innerHTML=h;if(keep)v.scrollTop=sc;
 wireRumbo(v.querySelector(".pf-stage .rb"));
 if(!keep){pfCount(v);requestAnimationFrame(function(){requestAnimationFrame(function(){var x=v.querySelector(".cb-st .py-xp i");if(x)x.style.setProperty("--v",x.getAttribute("data-v"))})})}
 skBind(v);escBind(v);
 /* cada objeto del camarote se mueve al tocarlo y luego abre lo suyo */
 var tapObj=function(el,snd,fn){el.onclick=function(){if(typeof sfx==="function")sfx(snd);el.classList.remove("is-tap");void el.offsetWidth;el.classList.add("is-tap");setTimeout(fn,RM()?0:340)}};
 tapObj($("#pfAll"),"whoosh",openSkins);tapObj($("#pfMeds"),"shine",openMedals);
 tapObj($("#edPerf"),"book",function(){showFlow("perfil",1,"edit")});
 $("#pfRk").onclick=openRanks;
 /* el engrane gira y abre los ajustes en su propia pantalla */
 $("#pfGear").onclick=function(){var g=this;if(typeof sfx==="function")sfx("tap");g.classList.remove("is-spin");void g.offsetWidth;g.classList.add("is-spin");setTimeout(openAjustes,RM()?0:220)};
}

/* ---------- ajustes (v105): una pantalla aparte a la que lleva el engrane ----------
   Lo que no es «tu perfil» (sonidos, día o noche, tus estados, tu cuenta) ya no vive en Yo. */
var PF_GEAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill-rule="evenodd" d="M19.96 10.02L22.69 10.5L22.69 13.5L19.96 13.98L19.03 16.22L20.63 18.5L18.5 20.63L16.22 19.03L13.98 19.96L13.5 22.69L10.5 22.69L10.02 19.96L7.78 19.03L5.5 20.63L3.37 18.5L4.97 16.22L4.04 13.98L1.31 13.5L1.31 10.5L4.04 10.02L4.97 7.78L3.37 5.5L5.5 3.37L7.78 4.97L10.02 4.04L10.5 1.31L13.5 1.31L13.98 4.04L16.22 4.97L18.5 3.37L20.63 5.5L19.03 7.78ZM8.2 12a3.8 3.8 0 1 0 7.6 0a3.8 3.8 0 1 0 -7.6 0Z"/></svg>';
function ajHTML(){var NP=S.pick.length,nt=S.interests.length+S.custom.length,en=edoName();
 var row=function(id,ic,t,sub){return '<button type="button" class="pf-row" id="'+id+'"><span class="pf-row-ic">'+ico(ic)+'</span><span class="pf-row-t"><b>'+t+'</b><span>'+sub+'</span></span>'+ico("next","pf-chev")+'</button>'};
 var r2=function(id,ic,t,sub,c){return '<button type="button" class="pf-r2" id="'+id+'" style="--tc:'+c+'"><span class="pf-r2-ic">'+ico(ic)+'</span><span class="pf-r2-t"><b>'+t+'</b><span>'+sub+'</span></span>'+ico("next","pf-r2-go")+'</button>'};
 var go=(S.edoGo||[]).filter(edoOk).map(function(id){return id==="CMX"?"CDMX":"Morelos"}).join(" y ");
 return '<p class="aj-h">Tú</p>'+
  r2("edPerf2","flag","Mi perfil y mi meta",(S.nick?esc(S.nick):"Sin apodo")+(S.grado?" · "+esc(gradoName(S.grado)):""),"#2F80ED")+
  r2("edoRow","globe","Mis estados",(en?"Vives en "+esc(en):"Sin elegir")+(go?" · estudiar en "+go:""),"#2E9E62")+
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
 q("#edoRow").onclick=openEdos;
 if(q("#ctOut"))q("#ctOut").onclick=CUENTA.confirmOut;
 if(q("#ctPrem"))q("#ctPrem").onclick=function(){CUENTA.paywall("Activa Premium")};
 q("#pfSnd").onclick=function(){sfxSet(!SFX.on);if(SFX.on)sfx("ok");ajRefresh()};
 each(el.querySelectorAll("#yTema button"),function(b){b.onclick=function(){var was=TEMA.dark();TEMA.set(b.getAttribute("data-t"));if(was!==TEMA.dark())themeChanged();ajRefresh();if(curView==="yo")renderYo(true)}});
}
/* tus estados: el globo con dónde vives y dónde quieres estudiar, en una hoja */
function openEdos(){var el=document.createElement("div");el.className="ui-sheet pf-edsh";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","yEdoLab");
 el.innerHTML='<div class="grab"></div><h3 id="yEdoLab">Mis estados</h3>'+edoWidget("y","yEdoLab")+'<div class="acts"><button type="button" class="ui-btn is-block" data-a="x">Listo</button></div>';
 var close=uiLayer(el,true,function(){ajRefresh()});el.querySelector("[data-a]").onclick=close;
 bindEdo("y",function(id,go){toast(go?"Guardado":(edoOk(id)?"Guardado: "+edoById(id).n:"Por ahora tenemos escuelas de Morelos y CDMX"))});
 setTimeout(function(){uiFocus(el.querySelector(".ui-btn"))},60)}

