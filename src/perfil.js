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
/* ---------- medallas únicas ----------
   Cada carrera tiene su propia medalla, armada de piezas elegidas por su nombre (siempre la misma para la misma carrera):
   forma del cuerpo, listón y sus franjas, borde, dibujo del esmalte, adornos (laurel, rayos, estrellas, gema) y al centro su símbolo 3D. */
var PF_MD2=["#F6B53D","#2F86C6","#E8603C","#2E9E62","#8A5CC7","#D9487A","#14323F","#FFFFFF"];
function pfHash(t){var h=2166136261;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function pfMedalArt(c,on){
 var h=pfHash(c.id),pick=function(n,sh){return (h>>>sh)%n},col=c.color,c2=PF_MD2[pick(8,3)];if(c2.toLowerCase()===String(col).toLowerCase())c2=PF_MD2[(pick(8,3)+3)%8];
 var uid="md"+h.toString(36),f=function(n){return n.toFixed(1)},P=[],i,a,r;
 var MT=[["#FFE7A0","#F2C14E","#B57A12","#8A5A0A","#FFF3CF"],["#FFFFFF","#C9D3DC","#7C8B98","#56636E","#F4F7FA"],["#FFD9B0","#D08A4E","#8E4E22","#6A3615","#FFE8D2"],["#FFE3DC","#E8A196","#A65E55","#7E3F38","#FFF0EC"]][pick(4,24)];
 /* 1. listón: dos colas en V con franjas */
 var rb=pick(3,6),tail=function(x,rot){return '<g transform="translate('+x+' 6) rotate('+rot+')"><path d="M-11 0H11V58L0 48L-11 58Z" fill="'+col+'"/>'+
  (rb===0?'<rect x="-3" y="0" width="6" height="50" fill="'+c2+'"/>':rb===1?'<rect x="-8" y="0" width="3.5" height="52" fill="'+c2+'"/><rect x="4.5" y="0" width="3.5" height="52" fill="'+c2+'"/>':'<path d="M-11 12L0 20L11 12M-11 26L0 34L11 26" fill="none" stroke="'+c2+'" stroke-width="3.5"/>')+
  '<path d="M-11 0H11V58L0 48L-11 58Z" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1.2"/></g>'};
 P.push(tail(-11,20)+tail(11,-20));
 /* 2. detrás: rayos o laurel */
 var deco=pick(5,9);
 if(deco===4){var wg=function(sx){var q="";for(var j=0;j<4;j++)q+='<path d="M'+(sx*28)+' '+(-14+j*7)+'Q'+(sx*(48-j*3))+' '+(-22+j*9)+' '+(sx*(52-j*6))+' '+(-4+j*9)+'Q'+(sx*40)+' '+(-2+j*7)+' '+(sx*28)+' '+(-6+j*7)+'Z"/>';return q};
  P.push('<g fill="'+MT[4]+'" stroke="'+MT[2]+'" stroke-width="1.3">'+wg(1)+wg(-1)+'</g>')}
 if(deco===0){var rs="";for(i=0;i<16;i++){a=i/16*Math.PI*2;rs+='<path d="M0 0L'+f(Math.cos(a-.09)*50)+' '+f(Math.sin(a-.09)*50)+'L'+f(Math.cos(a+.09)*50)+' '+f(Math.sin(a+.09)*50)+'Z"/>'}P.push('<g class="md-rays" fill="'+c2+'" opacity=".35">'+rs+'</g>')}
 if(deco===1||deco===3){var lf="";for(i=0;i<7;i++){a=(115+i*19)*Math.PI/180;var lx=Math.cos(a)*38,ly=Math.sin(a)*38,ang=(a*180/Math.PI)+90;
   lf+='<ellipse cx="'+f(lx)+'" cy="'+f(ly)+'" rx="4.2" ry="9" transform="rotate('+f(ang+25)+' '+f(lx)+' '+f(ly)+')"/><ellipse cx="'+f(-lx)+'" cy="'+f(ly)+'" rx="4.2" ry="9" transform="rotate('+f(-ang-25)+' '+f(-lx)+' '+f(ly)+')"/>'}
  P.push('<g fill="#5FA463" stroke="#2F6E3A" stroke-width="1">'+lf+'</g>')}
 /* 3. cuerpo: forma propia */
 var sh=pick(8,12),R=34,d="";
 if(sh===0){var n=14+pick(4,15)*2;for(i=0;i<n;i++){a=i/n*Math.PI*2;var a2=(i+.5)/n*Math.PI*2;d+=(i?"L":"M")+f(Math.cos(a)*R)+" "+f(Math.sin(a)*R)+"Q"+f(Math.cos(a2)*(R+5))+" "+f(Math.sin(a2)*(R+5))+" "+f(Math.cos((i+1)/n*Math.PI*2)*R)+" "+f(Math.sin((i+1)/n*Math.PI*2)*R)}d+="Z"}
 else if(sh===1||sh===2){var k=sh===1?6:8;for(i=0;i<k;i++){a=i/k*Math.PI*2-Math.PI/2;d+=(i?"L":"M")+f(Math.cos(a)*(R+3))+" "+f(Math.sin(a)*(R+3))}d+="Z"}
 else if(sh===3){var np=8+pick(3,15)*2;for(i=0;i<np*2;i++){a=i/(np*2)*Math.PI*2-Math.PI/2;r=i%2?R-3:R+7;d+=(i?"L":"M")+f(Math.cos(a)*r)+" "+f(Math.sin(a)*r)}d+="Z"}
 else if(sh===4){d="M0 -38C14 -31 26 -30 34 -30C34 2 26 24 0 38C-26 24 -34 2 -34 -30C-26 -30 -14 -31 0 -38Z"}
 else if(sh===6){var pn=8+pick(2,27)*2;for(i=0;i<pn;i++){a=i/pn*Math.PI*2;var b1=(i+.5)/pn*Math.PI*2;d+=(i?"":"M"+f(Math.cos(a)*(R-4))+" "+f(Math.sin(a)*(R-4)))+"Q"+f(Math.cos(b1)*(R+12))+" "+f(Math.sin(b1)*(R+12))+" "+f(Math.cos((i+1)/pn*Math.PI*2)*(R-4))+" "+f(Math.sin((i+1)/pn*Math.PI*2)*(R-4))}d+="Z"}
 else if(sh===7){d="M0 -42L40 0L0 42L-40 0Z"}
 else{var nt=12;for(i=0;i<nt*4;i++){a=i/(nt*4)*Math.PI*2;r=(i%4<2)?R+5:R;d+=(i?"L":"M")+f(Math.cos(a)*r)+" "+f(Math.sin(a)*r)}d+="Z"}
 P.push('<defs><linearGradient id="'+uid+'g" x1="0" y1="-1" x2=".4" y2="1"><stop offset="0" stop-color="'+MT[0]+'"/><stop offset=".45" stop-color="'+MT[1]+'"/><stop offset="1" stop-color="'+MT[2]+'"/></linearGradient>'+
  '<radialGradient id="'+uid+'e" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".55"/><stop offset=".35" stop-color="'+col+'"/><stop offset="1" stop-color="'+col+'" stop-opacity=".85"/></radialGradient></defs>');
 P.push('<path d="'+d+'" fill="'+MT[3]+'" transform="translate(0 3)"/><path d="'+d+'" fill="url(#'+uid+'g)" stroke="'+MT[2]+'" stroke-width="1.5"/>');
 /* 4. esmalte con su dibujo */
 P.push('<circle r="23" fill="url(#'+uid+'e)" stroke="'+MT[4]+'" stroke-width="2.2"/>');
 var pat=pick(4,18);
 if(pat===0){var dts="";for(i=0;i<12;i++){a=i/12*Math.PI*2;dts+='<circle cx="'+f(Math.cos(a)*27.5)+'" cy="'+f(Math.sin(a)*27.5)+'" r="1.6"/>'}P.push('<g fill="'+MT[4]+'">'+dts+'</g>')}
 else if(pat===1)P.push('<circle r="27.5" fill="none" stroke="'+MT[4]+'" stroke-width="1.4" stroke-dasharray="3 3"/>');
 else if(pat===2){var wv="";for(i=0;i<=36;i++){a=i/36*Math.PI*2;r=27.5+Math.sin(i*1.75)*1.6;wv+=(i?"L":"M")+f(Math.cos(a)*r)+" "+f(Math.sin(a)*r)}P.push('<path d="'+wv+'" fill="none" stroke="'+MT[4]+'" stroke-width="1.3"/>')}
 /* 5. arriba: gema o estrellitas */
 var top=pick(3,20);
 if(top===0)P.push('<path d="M0 -44L6 -38L0 -31L-6 -38Z" fill="'+c2+'" stroke="#FFFFFF" stroke-width="1.5"/>');
 else if(top===1){var st=function(x,y,s){var q="";for(var j=0;j<10;j++){var aa=j/10*Math.PI*2-Math.PI/2,rr=j%2?s*.45:s;q+=(j?"L":"M")+f(x+Math.cos(aa)*rr)+" "+f(y+Math.sin(aa)*rr)}return '<path d="'+q+'Z"/>'};P.push('<g fill="#FFE07A" stroke="#B57A12" stroke-width="1">'+st(0,-41,6)+st(-14,-37,4)+st(14,-37,4)+'</g>')}
 if(pick(3,29)===0)P.push('<path d="M-26 27H26L22 34L26 41H-26L-22 34Z" fill="'+c2+'" stroke="rgba(0,0,0,.2)" stroke-width="1"/><path d="M-18 34H18" stroke="#FFFFFF" stroke-width="1.6" stroke-dasharray="2 3" opacity=".8"/>');
 /* brillo que pasa */
 P.push('<path class="md-gl" d="M-30 -40L-18 -40L18 40L6 40Z" fill="#FFFFFF" opacity=".0"/>');
 var img=typeof SIMB!=="undefined"&&SIMB.has&&SIMB.has(c.id)?SIMB.icon(c.id,"a",50).replace('class="sy"','class="sy pf-md-sy"'+(on?'':' data-sp="0"')):'<b class="pf-md-in">'+esc(c.name.charAt(0))+'</b>';
 return '<span class="pf-md-art"><svg viewBox="-50 -50 100 130" aria-hidden="true"><g transform="translate(0 4)">'+P.join("")+'</g></svg>'+img+'</span>'}
function pfMedals(){
 var M=MC().map(function(c){return {c:c,p:progOf(c.id)}}),won=M.filter(function(m){return m.p.p>=1}),near=M.filter(function(m){return m.p.p<1}).sort(function(a,b){return b.p.p-a.p.p||a.p.total-a.p.done-(b.p.total-b.p.done)}).slice(0,Math.max(3,8-won.length));
 if(!M.length)return "";
 var md=function(m,on){var left=m.p.total-m.p.done;return '<button type="button" class="pf-md'+(on?' is-on':'')+'" data-id="'+m.c.id+'" style="--c:'+m.c.color+';--v:'+m.p.p.toFixed(3)+'" aria-label="Medalla de '+esc(m.c.name)+(on?', ganada':', te faltan '+left+' lecciones')+'">'+pfMedalArt(m.c,on)+
  '<b>'+esc(shortName(m.c))+'</b><small>'+(on?'¡Ganada!':'<i class="pf-md-bar"><i style="width:'+Math.round(m.p.p*100)+'%"></i></i>'+(left===1?'Falta 1':'Faltan '+left))+'</small></button>'};
 return '<section class="at-sec at-in pf-meds" style="--i:5"><div class="at-sh"><h3>Tus medallas <span class="pf-count num">'+won.length+'/'+M.length+'</span></h3></div>'+
  '<p class="pf-lead">'+(won.length?'Una distinta por cada carrera que terminas. Desliza para verlas.':'Cada carrera tiene su propia medalla: termina su torre y es tuya. Desliza para verlas.')+'</p>'+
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
 h+='<section class="pf-cov at-in" style="--i:0"><div class="pf-sky" aria-hidden="true"><i class="pf-sun"><i class="pf-rays"></i></i>'+
  '<i class="pf-stars"></i>'+
  '<svg class="pf-far" viewBox="0 0 400 120" preserveAspectRatio="xMidYMax meet"><g class="pf-fi pf-fi1"><path d="M40 70h46l-6 8c-4 10-12 18-17 26-5-8-13-16-17-26z" fill="var(--pf-far2)"/><path d="M40 70c4-10 14-14 23-12 8-6 18-3 23 4v8H40z" fill="var(--pf-far1)"/><path d="M60 58v-9m0 0 5 3m-5-3-5 3" stroke="var(--pf-far2)" stroke-width="2" fill="none"/></g>'+
  '<g class="pf-fi pf-fi2"><path d="M300 40h30l-4 6c-3 7-8 12-11 18-3-6-8-11-11-18z" fill="var(--pf-far2)"/><path d="M300 40c3-7 9-9 15-8 5-4 12-2 15 3v5h-30z" fill="var(--pf-far1)"/></g></svg>'+
  '<i class="pf-cl pf-cl1"></i><i class="pf-cl pf-cl2"></i>'+
  '<span class="pf-plane"><svg viewBox="-60 -20 80 40"><path class="pf-trail" d="M-58 10C-46 -6 -34 14 -22 2S-8 -2 -2 2" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-dasharray="3 4" stroke-linecap="round"/><path d="M18 -4L-8 -12L0 4Z" fill="#FFFFFF"/><path d="M18 -4L0 4L-2 12Z" fill="#E3EEF5"/><path d="M18 -4L0 4" stroke="#9DB7C9" stroke-width="1"/></svg></span>'+
  '<svg class="pf-birds" viewBox="0 0 60 24"><path d="M2 10q5-6 10 0q5-6 10 0M30 4q4-5 8 0q4-5 8 0M40 18q3-4 6 0q3-4 6 0" fill="none" stroke="var(--pf-bird)" stroke-width="2" stroke-linecap="round"/></svg>'+
  '<i class="pf-fl pf-fl1"></i><i class="pf-fl pf-fl2"></i><i class="pf-fl pf-fl3"></i></div>'+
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
 /* una libretita: la tapa se abre sola y adentro están tu foto, tus datos y los sellos que ya tienes */
 var SG=['M0 -6L6 0L0 6L-6 0Z','M-6 4L0 -6L6 4Z','M-5 -5H5V5H-5Z','M0 -6L1.8 -1.8L6 -1.8L2.6 1L3.8 5.6L0 3L-3.8 5.6L-2.6 1L-3.8 -1.8L-1.8 -1.8Z','M-6 0A6 6 0 1 0 6 0A6 6 0 1 0 -6 0'];
 h+='<button type="button" class="pf-pp at-in" style="--i:2" id="edPerf" aria-label="Mi pasaporte: '+pd+' de 5 sellos. Tócalo para editarlo">'+
  '<span class="pf-bk" aria-hidden="true"><span class="pf-bk-l"><i class="pf-bk-ph">'+esc((S.nick||"?").charAt(0).toUpperCase())+'</i><i class="pf-bk-ln"></i><i class="pf-bk-ln s"></i><i class="pf-bk-ln"></i></span>'+
  '<span class="pf-bk-r">'+ps.map(function(x,i){var c=["#E8603C","#2F86C6","#2E9E62","#C98A0B","#8A5CC7"][i];return '<svg class="pf-st'+(x[1]?' on':'')+'" style="--c:'+c+';--r:'+((i*37)%30-15)+'deg;--d:'+(i*.12+.9).toFixed(2)+'s" viewBox="-10 -10 20 20"><circle r="8.5" fill="none" stroke="'+c+'" stroke-width="1.6"'+(x[1]?'':' stroke-dasharray="2 2"')+'/>'+(x[1]?'<path d="'+SG[i]+'" fill="'+c+'" transform="scale(.75)"/>':'')+'</svg>'}).join("")+'</span>'+
  '<span class="pf-bk-c"><svg viewBox="-20 -20 40 40"><circle r="11" fill="none" stroke="#E8C46A" stroke-width="1.6"/><path d="M-11 0H11M0 -11C-6 -5 -6 5 0 11M0 -11C6 -5 6 5 0 11" fill="none" stroke="#E8C46A" stroke-width="1.3"/></svg><b>PASAPORTE</b></span></span>'+
  '<span class="pf-pp-t"><small>Pasaporte · '+pd+'/5 sellos</small><b>'+(S.nick?esc(S.nick):"Sin nombre")+'</b><span>'+(who.length?esc(who.join(" · ")):"Toca para llenarlo")+'</span></span>'+
  '<span class="pf-pp-go">'+(pd<5?"Completar":"Editar")+ico("next")+'</span></button>';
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
 $("#edPerf2").onclick=function(){showFlow("perfil",1,"edit")};
 /* el pasaporte: suena a libro, la tapa se cierra un instante y se abre la edición */
 $("#edPerf").onclick=function(){var b=this;if(typeof sfx==="function")sfx("book");b.classList.add("is-tap");setTimeout(function(){showFlow("perfil",1,"edit")},RM()?0:380)};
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
