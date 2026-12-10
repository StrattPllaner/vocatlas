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
 PFSUB._close=function(){var b=PFSUB.querySelector(".at-subh .ui-iconbtn");if(b)b.click()};
 skBind(PFSUB);
}

/* isla pequeña donde se para Rumbo en el perfil: mismos colores del mapa */
function pfIsle(){
 return '<svg class="pf-isle" viewBox="0 0 240 90" aria-hidden="true"><ellipse cx="120" cy="50" rx="112" ry="36" fill="var(--pf-sh1)"/><ellipse cx="120" cy="49" rx="98" ry="30" fill="var(--pf-sh2)"/>'+
  '<ellipse cx="120" cy="50" rx="86" ry="25" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="12 9" stroke-linecap="round" opacity=".7"/>'+
  '<ellipse cx="120" cy="47" rx="80" ry="22" fill="var(--pf-cliff)"/><ellipse cx="120" cy="43" rx="80" ry="22" fill="var(--pf-sand)"/><ellipse cx="120" cy="41" rx="64" ry="16.5" fill="var(--pf-grass2)"/><ellipse cx="120" cy="39.6" rx="64" ry="16.5" fill="var(--pf-grass)"/></svg>';
}
/* rangos de explorador: suben con las lecciones que terminas (no inventan puntos) */
var PF_RANKS=[[0,"Grumete"],[3,"Marinero"],[10,"Navegante"],[25,"Capitán"],[50,"Almirante"]];
function pfLessons(){var n=0;MC().forEach(function(c){n+=progOf(c.id).done});return n}
function pfRank(n){var r=0;for(var i=0;i<PF_RANKS.length;i++)if(n>=PF_RANKS[i][0])r=i;var nx=PF_RANKS[r+1];return {i:r,n:PF_RANKS[r][1],next:nx?nx[1]:"",left:nx?nx[0]-n:0,p:nx?(n-PF_RANKS[r][0])/(nx[0]-PF_RANKS[r][0]):1}}
/* los números del perfil cuentan hacia arriba al abrir la pestaña */
function pfCount(root){if(RM())return;[].forEach.call(root.querySelectorAll("[data-to]"),function(el){var to=+el.getAttribute("data-to"),t0=performance.now(),D=700+Math.min(600,to*20);if(!to)return;el.textContent="0";
 (function f(now){var t=Math.min(1,(now-t0)/D),e=1-Math.pow(1-t,3);el.textContent=Math.round(to*e);if(t<1)requestAnimationFrame(f)})(t0)})}
function renderYo(keep){
 var v=$("#v-yo"),sc=keep?v.scrollTop:0,NP=S.pick.length,Y=yoMeta(),en=edoName(),nt=S.interests.length+S.custom.length;
 var won=skinsWon().length+1,tot=Object.keys(RUMBO.SKINS).length+1,stamps=earnedStamps().length,cl=clarity(),LN=pfLessons(),RK=pfRank(LN),DAYS=typeof LEC!=="undefined"&&LEC.streak?LEC.streak():0;
 var row=function(id,ic,t,sub){return '<button type="button" class="pf-row" id="'+id+'"><span class="pf-row-ic">'+ico(ic)+'</span><span class="pf-row-t"><b>'+t+'</b><span>'+sub+'</span></span>'+ico("next","pf-chev")+'</button>'};
 var h='<div class="vwrap pf at'+(keep?" is-still":"")+'">';
 /* 1. portada: cielo, Rumbo en su isla, tu nombre y tu rango */
 h+='<section class="pf-cov at-in" style="--i:0"><div class="pf-sky" aria-hidden="true"><i class="pf-sun"></i><i class="pf-cl pf-cl1"></i><i class="pf-cl pf-cl2"></i><i class="pf-sea"></i></div>'+
  '<div class="pf-me"><div class="pf-stage">'+pfIsle()+rumboEl()+'</div>'+
  '<div class="pf-id"><span class="pf-rk" style="--rk:'+RK.i+'">'+ico("starF")+'<span>'+RK.n+'</span></span>'+(DAYS?'<span class="pf-day" title="Días seguidos con al menos una lección"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c1 3.2 4.5 5 4.5 9.6A4.5 4.5 0 0 1 12 16.6a4.5 4.5 0 0 1-4.5-4.5c0-1.9.9-3.1 1.8-4 .2 1.6 1 2.4 1.9 2.6C11 8.4 11 5.4 12 2.5Z" fill="currentColor"/></svg>'+DAYS+' '+(DAYS===1?'día':'días')+'</span>':'')+'<h2>'+(S.nick?esc(S.nick):"Explorador")+'</h2>'+
   '<p>'+esc(skinName(S.skin||""))+'</p>'+
   '<div class="pf-xp"><div class="pf-xpb"><i style="--v:'+(keep?RK.p.toFixed(3):0)+'" data-v="'+RK.p.toFixed(3)+'"></i></div><span>'+(RK.next?'<b class="num">'+RK.left+'</b> '+(RK.left===1?'lección':'lecciones')+' para <b>'+RK.next+'</b>':'Rango máximo. ¡Leyenda!')+'</span></div></div></div></section>';
 /* 2. tus números, de colores */
 var R=2*Math.PI*26;
 h+='<section class="pf-nums at-in" style="--i:1">'+
  '<div class="pf-n pf-n-cl"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" class="tr"/><circle cx="32" cy="32" r="26" class="fg" style="stroke-dasharray:'+R.toFixed(1)+';stroke-dashoffset:'+(keep?R*(1-cl/100):R).toFixed(1)+'" data-off="'+(R*(1-cl/100)).toFixed(1)+'"/></svg><b class="num"><span data-to="'+cl+'">'+cl+'</span><i>%</i></b><small>claridad</small></div>'+
  '<div class="pf-n pf-n-ln"><span class="pf-ni">'+ico("check")+'</span><b class="num" data-to="'+LN+'">'+LN+'</b><small>lecci'+(LN===1?"ón":"ones")+'</small></div>'+
  '<div class="pf-n pf-n-cr"><span class="pf-ni">'+ico("map")+'</span><b class="num"><span data-to="'+Y.done+'">'+Y.done+'</span><i>/'+NP+'</i></b><small>probada'+(Y.done===1?"":"s")+'</small></div>'+
  '<div class="pf-n pf-n-st"><span class="pf-ni">'+ico("starF")+'</span><b class="num" data-to="'+stamps+'">'+stamps+'</b><small>sello'+(stamps===1?"":"s")+'</small></div></section>';
 /* 3. tu pasaporte, en chiquito: tocarlo lo abre para cambiar lo que quieras */
 var ps=[["Nombre",!!S.nick],["Estado",!!S.edo],["Grado",!!S.grado],["Edad",S.edad!=null&&S.edad!==""],["Estudiar",(S.edoGo||[]).length>0]],pd=ps.filter(function(x){return x[1]}).length;
 var who=[S.grado?gradoName(S.grado):"",typeof S.edad==="number"?S.edad+" años":"",en||""].filter(Boolean);
 h+='<button type="button" class="pf-pas at-in" style="--i:2" id="edPerf" aria-label="Abrir mi pasaporte para editarlo"><span class="pf-pas-l"><small>Pasaporte de explorador</small><b>'+(S.nick?esc(S.nick):"Sin nombre")+'</b><span>'+(who.length?esc(who.join(" · ")):"Toca para llenarlo")+'</span></span>'+
  '<span class="pf-pas-s" aria-label="'+pd+' de 5 sellos">'+ps.map(function(x,i){return '<i class="'+(x[1]?"on":"")+'" style="--c:'+["#E8603C","#2F86C6","#2E9E62","#C98A0B","#8A5CC7"][i]+'" title="'+x[0]+'"></i>'}).join("")+'</span><span class="pf-pas-go">'+(pd<5?"Completar":"Editar")+ico("next")+'</span></button>';
 /* 4. colección */
 h+='<section class="at-sec at-in pf-col" style="--i:3"><div class="at-sh"><h3>Tus Rumbos <span class="pf-count num">'+won+'/'+tot+'</span></h3><button type="button" class="at-link" id="pfAll">Ver todos</button></div>'+
  '<p class="pf-lead">Se ganan al terminar «Pruébala». Toca uno para ponértelo.</p>'+skGrid(skinOrder().slice(0,6))+'<div class="pf-colbar" role="img" aria-label="'+won+' de '+tot+' Rumbos"><i style="--v:'+(won/tot).toFixed(3)+'"></i></div></section>';
 /* 3. meta */
 h+='<section class="pf-goal at-in" style="--i:4"><span class="pf-goal-ic" aria-hidden="true">'+ico("flag")+'</span><div class="pf-goal-t"><div class="pf-eb">Tu siguiente misión</div>'+Y.meta+'<div class="ui-prog is-gold" style="--v:'+(keep?Y.pr.toFixed(3):0)+'" data-v="'+Y.pr.toFixed(3)+'"><i></i></div>'+(Y.pr<1?'<button type="button" class="pf-goal-go" id="pfGoMap">Ir al mapa'+ico("next")+'</button>':'')+'</div></section>';
 /* 4. ajustes */
 h+='<section class="at-sec at-in pf-aj" style="--i:5"><div class="at-sh"><h3>Ajustes</h3></div><div class="ui-card pf-list">'+
  row("edPick","map","Mis carreras",NP+" elegida"+(NP===1?"":"s")+" en tu mapa")+
  row("chg","heart","Mis temas",nt+" tema"+(nt===1?"":"s")+" elegido"+(nt===1?"":"s"))+
  row("fmOpen","heart","Mi familia",FAM.sub())+
  row("edPerf2","user","Mi perfil y mi meta",(S.nick?esc(S.nick):"Sin apodo")+(S.grado?" · "+esc(gradoName(S.grado)):""))+
  '<div class="pf-edo pf-tema"><span class="pf-row-ic">'+ico(TEMA.dark()?"moon":"sun")+'</span><div class="pf-row-t"><b id="yTemaLab">Día o noche</b><div class="ui-seg" id="yTema" role="group" aria-labelledby="yTemaLab">'+[["auto","Automático"],["light","Día"],["dark","Noche"]].map(function(o){return '<button type="button" data-t="'+o[0]+'" aria-pressed="'+(TEMA.get()===o[0])+'">'+o[1]+'</button>'}).join("")+'</div></div></div>'+
  '<div class="pf-edo"><span class="pf-row-ic">'+ico("globe")+'</span><div class="pf-row-t"><b id="yEdoLab">Mis estados</b><span>Dónde vives y dónde quieres estudiar</span>'+edoWidget("y","yEdoLab")+'</div></div></div>'+
  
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
 $("#pfAll").onclick=openSkins;
 if($("#pfGoMap"))$("#pfGoMap").onclick=function(){showView("map")};
 [].forEach.call(v.querySelectorAll("#yTema button"),function(b){b.onclick=function(){var was=TEMA.dark();TEMA.set(b.getAttribute("data-t"));if(was!==TEMA.dark())themeChanged();renderYo(true)}});
}
