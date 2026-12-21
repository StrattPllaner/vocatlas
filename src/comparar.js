/* ================= Comparar: dos carreras frente a frente =================
   Pestaña propia. Dos lugares (izquierda y derecha) con las carreras de tu mapa y, debajo, pocas tarjetas muy visuales:
   lo que sentiste (barras en espejo), los intereses que pide cada una (hexágono, con los tuyos si hiciste el test),
   tu avance, los datos verificados (o «pendiente») y una pregunta final: ¿cuál te late más hoy?
   Nada de cifras inventadas: los datos salen de CAT.cif. */
var CMP={a:null,b:null};
function cmpMine(id){var A=(S.auto||{})[id]||{},n=0,si=0,sc=0;for(var k in A){n++;si+=A[k].i;sc+=A[k].c}return {i:n?si/n:null,c:n?sc/n:null}}
/* puntaje de cada tipo de interés que pide una carrera, según su código (primera letra 3, segunda 2, tercera 1), de 0 a 1 */
function cmpRia(id){var r=CAT.regla.carreras[id],o={};IPA.forEach(function(a){o[a]=0});if(!r)return o;r.intereses.split("").forEach(function(l,i){o[IPK[l]]=[1,.66,.4][i]||.3});return o}
function cmpPair(){var cs=MC();if(cs.length<2)return null;var ids=cs.map(function(c){return c.id});
 if(!CMP.a||ids.indexOf(CMP.a)<0)CMP.a=null;if(!CMP.b||ids.indexOf(CMP.b)<0||CMP.b===CMP.a)CMP.b=null;
 var by=cs.slice().sort(function(x,y){return progOf(y.id).p-progOf(x.id).p||scoreOf(y.id)-scoreOf(x.id)});
 if(!CMP.a)CMP.a=by[0].id;if(!CMP.b)CMP.b=(by.filter(function(c){return c.id!==CMP.a})[0]).id;return [byId[CMP.a],byId[CMP.b]]}
/* hexágono de intereses: los dos de las carreras y, punteado, el tuyo */
function cmpHex(A,B){var R=78,cx=110,cy=100,ang=function(i){return -Math.PI/2+i*Math.PI/3},pt=function(i,v){return [cx+Math.cos(ang(i))*R*v,cy+Math.sin(ang(i))*R*v]};
 var poly=function(o){return IPA.map(function(a,i){var p=pt(i,.12+.88*o[a]);return p[0].toFixed(1)+","+p[1].toFixed(1)}).join(" ")};
 var g="";[1,.66,.33].forEach(function(k){g+='<polygon points="'+IPA.map(function(a,i){var p=pt(i,k);return p[0].toFixed(1)+","+p[1].toFixed(1)}).join(" ")+'" class="cx-grid"/>'});
 IPA.forEach(function(a,i){var p=pt(i,1);g+='<line x1="'+cx+'" y1="'+cy+'" x2="'+p[0].toFixed(1)+'" y2="'+p[1].toFixed(1)+'" class="cx-grid"/>';var q=pt(i,1.24);g+='<text x="'+q[0].toFixed(1)+'" y="'+(q[1]+4).toFixed(1)+'" text-anchor="middle" class="cx-lab">'+IPL[a][1]+'</text>'});
 var last=(S.ip||[])[(S.ip||[]).length-1],me="";
 if(last){var mx=ipMax(last.v),o={};IPA.forEach(function(a){o[a]=last.s[a]/mx});me='<polygon points="'+poly(o)+'" class="cx-me"/>'}
 return '<svg viewBox="-12 -8 244 220" class="cx-hex" role="img" aria-label="Intereses que pide cada carrera">'+g+
  '<polygon points="'+poly(cmpRia(A.id))+'" class="cx-a" style="--k:'+A.color+'"/><polygon points="'+poly(cmpRia(B.id))+'" class="cx-b" style="--k:'+B.color+'"/>'+me+'</svg>'+
  '<div class="cx-key"><span><i style="background:'+A.color+'"></i>'+esc(A.short||A.name)+'</span><span><i style="background:'+B.color+'"></i>'+esc(B.short||B.name)+'</span>'+(last?'<span><i class="me"></i>Tú</span>':'')+'</div>'}
/* barras en espejo: la carrera de la izquierda crece hacia la izquierda y la otra hacia la derecha */
function cmpBar(lab,va,vb,max,fmt,A,B){var w=function(v){return v==null?0:Math.max(4,v/max*100)},t=function(v){return v==null?"—":fmt(v)};
 var win=va!=null&&vb!=null&&va!==vb?(va>vb?"a":"b"):"";
 return '<div class="cx-row"><b class="cx-v'+(win==="a"?" w":"")+'">'+t(va)+'</b><div class="cx-l"><i style="width:'+w(va)+'%;background:'+A.color+'"></i></div><span>'+lab+'</span><div class="cx-r"><i style="width:'+w(vb)+'%;background:'+B.color+'"></i></div><b class="cx-v'+(win==="b"?" w":"")+'">'+t(vb)+'</b></div>'}
function cmpDato(id,k){var d=(CAT.cif||{})[id+"."+k];return d&&d.estado!=="pendiente"&&d.valor!=null?'<b class="num">'+esc(String(d.valor))+'</b><small>'+esc(d.unidad||"")+(d.estado==="confirmar"?' · por confirmar':'')+'</small>':'<em class="cxk-pend">Pendiente</em>'}
/* ---------- pantalla: duelo arriba, marcador, datos como barras partidas y la pregunta final ----------
   Cada dato es una barra partida entre las dos carreras (de su color) y la que gana lleva corona.
   En compu va en cuadrícula de dos columnas con lugares fijos (ya no columnas sueltas que dejaban huecos). */
var CX_AREA={salud:"Salud",ing:"Ingenierías",tec:"Tecnología y ciencias",neg:"Negocios y sociedad",arte:"Arte y comunicación"};
var CX_CROWN='<svg class="cx2-cr" viewBox="0 0 20 14" aria-hidden="true"><path d="M2 12L1 3l5 4 4-6 4 6 5-4-1 9z" fill="currentColor"/></svg>';
function renderComparar(){
 artDefs();var v=$("#v-comparar"),P=cmpPair();
 if(!P){v.innerHTML='<div class="vwrap cx"><div class="cx-empty">'+rumboEl()+'<h2>Comparar</h2><p>Necesitas al menos dos carreras en tu mapa.</p><button type="button" class="ui-btn is-block" id="cxAdd">Agregar carrera</button></div></div>';
  wireRumbo(v.querySelector(".rb"));v.querySelector("#cxAdd").onclick=function(){openPicker("edit")};return}
 var A=P[0],B=P[1],ma=cmpMine(A.id),mb=cmpMine(B.id),key=[A.id,B.id].sort().join("|"),pick=(S.duel||{})[key];
 var ka=A.color,kb=A.color===B.color?'color-mix(in srgb,'+B.color+' 55%,#14323F)':B.color;
 var K=CAT.cmp||{},a=K[A.id]||{},b=K[B.id]||{},nm=function(c){return esc(c.short||c.name)};
 var side=function(c,sd){var p=progOf(c.id);return '<button type="button" class="cx2-side" data-s="'+sd+'" aria-label="Cambiar '+esc(c.name)+'">'+
  '<span class="cx2-art">'+artSVG(c.id,p.p)+'</span><span class="cx2-info"><b>'+nm(c)+'</b><small>'+(CX_AREA[c.area]||"")+'</small>'+
  '<span class="cx2-pg"><i style="width:'+Math.round(p.p*100)+'%"></i></span><em>'+p.done+' de '+p.total+' lecciones · <u>Cambiar</u></em></span></button>'};
 /* datos: [etiqueta, a, b, formato, 1 gana el mayor / −1 el menor / 0 sin ganador, nota, valor para la barra] */
 var $f=function(n){return "$"+Math.round(n).toLocaleString("es-MX")},pct=function(v){return v+"%"},sa=a.sueldo||{},sb=b.sueldo||{};
 var M=[["Sueldo promedio al mes",sa.prom,sb.prom,$f,1,(sa.aprox||sb.aprox)?"Algunas, con dato de una carrera parecida":""],
  ["Recién egresado (menos de 30)",sa.jov,sb.jov,$f,1],["Con experiencia (30 o más)",sa.exp,sb.exp,$f,1],
  ["Lugar en sueldo, de 79",sa.rank,sb.rank,function(v){return v+".º"},-1,"",function(v){return 80-v}],
  ["Trabajan en algo de su carrera",a.ejerce,b.ejerce,pct,1],["Desempleo",a.desempleo,b.desempleo,pct,-1],
  ["Trabajo informal",a.informal,b.informal,pct,-1,"Sin prestaciones ni seguro"],["Mujeres que la ejercen",a.mujeres,b.mujeres,pct,0]];
 var wa=0,wb=0,cells="";
 var met=function(m){var va=m[1],vb=m[2],w=null;if(va!=null&&vb!=null&&m[4]&&va!==vb){w=(m[4]>0?va>vb:va<vb)?"a":"b";if(w==="a")wa++;else wb++;cells+='<i class="'+w+'"></i>'}
  var bv=m[6]||function(x){return x},fa=va==null?0:Math.max(.0001,bv(va)),fb=vb==null?0:Math.max(.0001,bv(vb));
  var num=function(x,sd){return '<b class="cx2-n '+sd+(w===sd?' is-w':'')+'">'+(w===sd?CX_CROWN:'')+(x==null?'<em class="cxk-pend">Pendiente</em>':m[3](x))+'</b>'};
  return '<div class="cx2-m"><div class="cx2-mh">'+m[0]+(m[5]?'<small>'+m[5]+'</small>':'')+'</div><div class="cx2-mv">'+num(va,"a")+
   '<div class="cx2-tug">'+(fa+fb?'<i class="a" style="flex-grow:'+fa+'"></i><i class="b" style="flex-grow:'+fb+'"></i>':'')+'</div>'+num(vb,"b")+'</div></div>'};
 var money=M.slice(0,4).map(met).join(""),job=M.slice(4).map(met).join(""),tot=wa+wb;
 /* marcador: en cuántos datos gana cada una */
 var lead=wa===wb?null:wa>wb?A:B,score='<section class="cx2-card cx2-score"><div class="cx2-sc"><b class="a">'+wa+'</b><div><h3>'+(tot?(lead?nm(lead)+' gana en '+Math.max(wa,wb)+' de '+tot+' datos':'Empate: '+wa+' y '+wb):'Todavía sin datos para comparar')+'</h3>'+
  '<div class="cx2-cells">'+cells+'</div></div><b class="b">'+wb+'</b></div><p>Sueldo y empleo, promedio de todo México. Lo que más pesa es lo que tú sientes al probarlas.</p></section>';
 var pill=function(x){return x==null?'<em class="cxk-pend">Pendiente</em>':'<b>'+esc(String(x))+'</b>'};
 var yrs=function(t){if(t==null)return null;var mm=String(t).match(/^[\d.]+(\s*a\s*[\d.]+)?/);return mm?mm[0]+" años":String(t).split(";")[0]};
 var duo=function(lab,x,y){return '<div class="cx2-duo"><span>'+lab+'</span><div>'+pill(x)+pill(y)+'</div></div>'};
 var esc2=function(o,e){var x=o.escuelas&&o.escuelas[e];var pl=function(n,w){return n+" "+w+(n==1?"":"s")};return x?pl(x.pub,"pública")+" · "+pl(x.pri,"privada"):null};
 var study='<section class="cx2-card cx2-study"><h3>Estudiarla</h3><div class="cx2-hd"><span></span><div><b class="a">'+nm(A)+'</b><b class="b">'+nm(B)+'</b></div></div>'+
  duo("Duración",yrs(a.duracion),yrs(b.duracion))+duo("Dificultad",a.dificultad,b.dificultad)+duo("Escuelas en Morelos",esc2(a,"MOR"),esc2(b,"MOR"))+duo("Escuelas en CDMX",esc2(a,"CMX"),esc2(b,"CMX"))+
  [[A,a,"a"],[B,b,"b"]].filter(function(q){return q[1].requiere||q[1].competencia}).map(function(q){return '<p class="cx2-note '+q[2]+'"><b>'+nm(q[0])+':</b> '+esc([q[1].requiere,q[1].competencia].filter(Boolean).join(" "))+'</p>'}).join("")+'</section>';
 var felt=ma.i!=null||mb.i!=null||S.rate[A.id]!=null||S.rate[B.id]!=null;
 var feel='<section class="cx2-card cx2-feel"><h3>Lo que sentiste</h3>'+(felt?
   cmpBar("Interés",ma.i,mb.i,5,function(x){return x.toFixed(1)},{color:ka},{color:kb})+cmpBar("Qué tan capaz",ma.c,mb.c,5,function(x){return x.toFixed(1)},{color:ka},{color:kb})+cmpBar("Cuánto te late",S.rate[A.id],S.rate[B.id],10,function(x){return String(x)},{color:ka},{color:kb}):
   '<p class="cx2-empty">Todavía no las pruebas. Al terminar unidades aquí ves cuál te interesó más y en cuál te sentiste capaz.</p><div class="cx2-go"><button type="button" data-go="'+A.id+'" class="a">Probar '+nm(A)+'</button><button type="button" data-go="'+B.id+'" class="b">Probar '+nm(B)+'</button></div>')+'</section>';
 var hex='<section class="cx2-card cx2-hex"><h3>Intereses que pide</h3>'+cmpHex({id:A.id,color:ka,short:A.short,name:A.name},{id:B.id,color:kb,short:B.short,name:B.name})+((S.ip||[]).length?'':'<button type="button" class="cx-link" id="cxIP">Haz el test de intereses para verte aquí</button>')+'</section>';
 var fin='<section class="cx2-card cx2-final"><h3>Hoy, ¿cuál te late más?</h3><div class="cx2-pick">'+[[A,"a"],[B,"b"]].map(function(q){var c=q[0];return '<button type="button" class="'+q[1]+'" data-p="'+c.id+'" aria-pressed="'+(pick===c.id)+'"><span class="cx2-art">'+artSVG(c.id,progOf(c.id).p)+'</span>'+nm(c)+'</button>'}).join("")+'</div>'+
  '<button type="button" class="cx-link" data-p="empate" aria-pressed="'+(pick==="empate")+'">Todavía no sé</button></section>';
 v.innerHTML='<div class="vwrap cx2" style="--ka:'+ka+';--kb:'+kb+'"><h2 class="cx2-t">Comparar</h2>'+
  '<div class="cx2-hero">'+side(A,"a")+'<button type="button" class="cx2-vs" id="cxSwap" aria-label="Intercambiar lados"><span>VS</span></button>'+side(B,"b")+'</div>'+score+
  /* por secciones: el VS y el marcador quedan arriba y abajo se ve una sola sección a la vez (antes eran más de tres pantallas
     de alto en el celular). Pestañas con flechas del teclado, deslizar a los lados y un «Sigue» al final de cada una. */
  (function(){var T=CX_TABS,cur=CMP.tab&&T.some(function(x){return x[0]===CMP.tab})?CMP.tab:T[0][0];
   var body={dinero:'<section class="cx2-card cx2-money"><h3>Sueldo</h3>'+money+'</section><section class="cx2-card cx2-job"><h3>Empleo</h3>'+job+'</section>',
    tu:feel+hex,estudiar:study,elegir:fin};
   return '<div class="cx2-tabs" role="tablist" aria-label="Secciones de la comparación">'+T.map(function(x){return '<button type="button" role="tab" id="cxt-'+x[0]+'" data-t="'+x[0]+'" aria-controls="cxp-'+x[0]+'" aria-selected="'+(x[0]===cur)+'" tabindex="'+(x[0]===cur?0:-1)+'"><i aria-hidden="true">'+x[2]+'</i><span>'+x[1]+'</span></button>'}).join('')+'</div>'+
    '<div class="cx2-panes">'+T.map(function(x,i){var nx=T[i+1];return '<div class="cx2-pane cx2-p-'+x[0]+'" role="tabpanel" id="cxp-'+x[0]+'" aria-labelledby="cxt-'+x[0]+'"'+(x[0]===cur?'':' hidden')+'>'+body[x[0]]+
     (nx?'<button type="button" class="cx2-next" data-t="'+nx[0]+'">Sigue: '+nx[1]+' <span aria-hidden="true">→</span></button>':'')+'</div>'}).join('')+'</div>'})()+
  '<p class="cxk-src cx2-src">Sueldo y empleo: IMCO, Compara Carreras 2026 (ENOE, INEGI), promedios de todo México. Escuelas: sitios oficiales de cada universidad'+(a.corte||b.corte?', corte '+esc(a.corte||b.corte):'')+'. Cambian según la universidad y el año.</p></div>';
 cxTabs(v);
 each(v.querySelectorAll(".cx2-side"),function(b2){b2.onclick=function(){cmpChoose(b2.getAttribute("data-s"))}});
 v.querySelector("#cxSwap").onclick=function(){var t=CMP.a;CMP.a=CMP.b;CMP.b=t;renderComparar()};
 var ip=v.querySelector("#cxIP");if(ip)ip.onclick=openIP;
 each(v.querySelectorAll("[data-go]"),function(b2){b2.onclick=function(){openCareer(b2.getAttribute("data-go"))}});
 each(v.querySelectorAll("[data-p]"),function(b2){b2.onclick=function(){S.duel=S.duel||{};S.duel[key]=b2.getAttribute("data-p");save();if(typeof sfx==="function")sfx("tap");
  each(v.querySelectorAll("[data-p]"),function(x){x.setAttribute("aria-pressed",x===b2?"true":"false")});
  /* elegir da gusto: la carta salta y suelta chispas de su color */
  var side=b2.classList.contains("a")?"a":b2.classList.contains("b")?"b":"";
  if(side&&!RM()){b2.classList.remove("cx2-yes");void b2.offsetWidth;b2.classList.add("cx2-yes")}
  if(typeof FX!=="undefined"&&side){FX.burst(b2,[side==="a"?ka:kb,"#F6B53D","#FFFFFF"],18,.9);FX.buzz(12)}if(side&&typeof sfx==="function")sfx("guarda")}});
 /* el marcador cuenta hacia arriba */
 if(!RM())each(v.querySelectorAll(".cx2-sc>b"),function(b3){var to=+b3.textContent;if(!(to>0))return;b3.textContent="0";var t0=performance.now()+350;
  (function f(now){var t=Math.max(0,Math.min(1,(now-t0)/700));b3.textContent=Math.round(to*(1-Math.pow(1-t,3)));if(t<1)requestAnimationFrame(f);else if(typeof FX!=="undefined")FX.bump(b3)})(performance.now())});
}
var CX_TABS=[["dinero","Dinero","$"],["tu","Tú","♥"],["estudiar","Estudiarla","✎"],["elegir","Elegir","★"]];
function cxTabs(v){var tl=v.querySelector(".cx2-tabs");if(!tl)return;var bs=[].slice.call(tl.querySelectorAll("[role=tab]"));
 function go(id,focus,dir){var on=v.querySelector("#cxp-"+id);if(!on)return;CMP.tab=id;
  bs.forEach(function(b){var y=b.getAttribute("data-t")===id;b.setAttribute("aria-selected",y);b.tabIndex=y?0:-1;if(y&&focus)b.focus({preventScroll:true})});
  each(v.querySelectorAll(".cx2-pane"),function(p){p.hidden=p!==on});
  if(!RM()){on.classList.remove("cx2-in","cx2-inL");void on.offsetWidth;on.classList.add(dir<0?"cx2-inL":"cx2-in")}
  if(typeof sfx==="function")sfx("tap");
  /* si la pestaña quedó fuera de vista (al usar «Sigue»), sube hasta ella */
  var r=tl.getBoundingClientRect();if(r.top<0)tl.scrollIntoView({block:"start",behavior:RM()?"auto":"smooth"})}
 function idx(){return bs.findIndex(function(b){return b.getAttribute("aria-selected")==="true"})}
 function step(d,focus){var i=idx(),n=Math.max(0,Math.min(bs.length-1,i+d));if(n!==i)go(bs[n].getAttribute("data-t"),focus,d)}
 bs.forEach(function(b,i){b.onclick=function(){go(b.getAttribute("data-t"),false,i-idx())};
  b.onkeydown=function(e){if(e.key==="ArrowRight"){e.preventDefault();step(1,true)}else if(e.key==="ArrowLeft"){e.preventDefault();step(-1,true)}
   else if(e.key==="Home"){e.preventDefault();go(bs[0].getAttribute("data-t"),true,-1)}else if(e.key==="End"){e.preventDefault();go(bs[bs.length-1].getAttribute("data-t"),true,1)}}});
 each(v.querySelectorAll(".cx2-next"),function(b){b.onclick=function(){step(1,false)}});
 /* deslizar a los lados cambia de sección (sin estorbar al desplazar hacia abajo) */
 var ps=v.querySelector(".cx2-panes"),x0=null,y0=0;
 ps.addEventListener("touchstart",function(e){if(e.touches.length!==1)return;x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
 ps.addEventListener("touchend",function(e){if(x0==null)return;var t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)>60&&Math.abs(dy)<Math.abs(dx)*.6)step(dx<0?1:-1,false)},{passive:true})}
/* elegir qué carrera va en cada lado */
function cmpChoose(side){
 var cur=side==="a"?CMP.a:CMP.b,other=side==="a"?CMP.b:CMP.a;
 var el=document.createElement("div");el.className="ui-sheet";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Elegir carrera");
 el.innerHTML='<h3>Elige una carrera</h3><div class="cx-list">'+MC().filter(function(c){return c.id!==other}).map(function(c){return '<button type="button" data-id="'+c.id+'" aria-pressed="'+(c.id===cur)+'"><i style="background:'+c.color+'"></i>'+esc(c.name)+'</button>'}).join("")+'</div>';
 var close=uiLayer(el,true);
 each(el.querySelectorAll("[data-id]"),function(b){b.onclick=function(){if(side==="a")CMP.a=b.getAttribute("data-id");else CMP.b=b.getAttribute("data-id");close();renderComparar()}});
}

/* ---------- la carrera, lado a lado: datos verificados (IMCO 2026 y universidades de Morelos y CDMX) ---------- */
function cmpCarrera(A,B){var K=CAT.cmp||{},a=K[A.id]||{},b=K[B.id]||{};
 var $f=function(n){return "$"+Math.round(n).toLocaleString("es-MX")},P='<em class="cxk-pend">Pendiente</em>';
 function row(lab,va,vb,fmt,hi,note){var x=va==null?P:fmt(va),y=vb==null?P:fmt(vb),w=null;if(va!=null&&vb!=null&&hi&&va!==vb)w=(hi>0?va>vb:va<vb)?"a":"b";
  return '<div class="cxk-r"><div class="'+(w==="a"?"is-w":"")+'">'+x+'</div><span>'+lab+(note?'<small>'+note+'</small>':'')+'</span><div class="'+(w==="b"?"is-w":"")+'">'+y+'</div></div>'}
 function sal(o){return o.sueldo?o.sueldo:null}
 var pct=function(v){return v+'%'},yrs=function(t){var m=String(t||"").match(/^[\d.]+(\s*a\s*[\d.]+)?/);return m?m[0]+' años':String(t).split(";")[0]};
 var h='<section class="ui-card cx-card"><h3>La carrera</h3>';
 h+='<h4 class="cxk-h">Sueldo y empleo <small>Promedio nacional</small></h4>';
 h+=row("Sueldo promedio al mes",sal(a)&&a.sueldo.prom,sal(b)&&b.sueldo.prom,$f,1,(a.sueldo&&a.sueldo.aprox)||(b.sueldo&&b.sueldo.aprox)?"Algunas, con dato de una carrera parecida":"");
 h+=row("Rango típico",sal(a)&&a.sueldo.rango,sal(b)&&b.sueldo.rango,function(r){return $f(r[0])+' a '+$f(r[1])},0);
 h+=row("Menores de 30 años",sal(a)&&a.sueldo.jov,sal(b)&&b.sueldo.jov,$f,1,"Cerca de lo que gana un recién egresado");
 h+=row("Con 30 años o más",sal(a)&&a.sueldo.exp,sal(b)&&b.sueldo.exp,$f,1);
 h+=row("Lugar en sueldo (de 79)",sal(a)&&a.sueldo.rank,sal(b)&&b.sueldo.rank,function(v){return v+'.º'},-1);
 h+=row("Trabajan en algo de su carrera",a.ejerce,b.ejerce,pct,1);
 h+=row("Desempleo",a.desempleo,b.desempleo,pct,-1);
 h+=row("Trabajo informal",a.informal,b.informal,pct,-1,"Sin prestaciones ni seguro");
 h+=row("Mujeres que la ejercen",a.mujeres,b.mujeres,pct,0);
 h+='<h4 class="cxk-h">Estudiarla</h4>';
 h+=row("Duración",a.duracion,b.duracion,yrs,0);
 h+=row("Dificultad",a.dificultad,b.dificultad,function(v){return v},0);
 h+='<h4 class="cxk-h">Escuelas <small>Públicas · privadas</small></h4>';
 ["MOR","CMX"].forEach(function(e){var f=function(o){var x=o.escuelas&&o.escuelas[e];return x?x.pub+' · '+x.pri:null};h+=row(e==="MOR"?"En Morelos":"En CDMX",f(a),f(b),function(v){return v},0)});
 var req=[[A,a],[B,b]].filter(function(q){return q[1].requiere});if(req.length)h+='<h4 class="cxk-h">Para ejercer</h4>'+req.map(function(q){return '<p class="cxk-note" style="--k:'+q[0].color+'"><b>'+esc(q[0].short||q[0].name)+':</b> '+esc(q[1].requiere)+'</p>'}).join("");
 var cp=[[A,a],[B,b]].filter(function(q){return q[1].competencia});if(cp.length)h+='<h4 class="cxk-h">Competencia para entrar</h4>'+cp.map(function(q){return '<p class="cxk-note" style="--k:'+q[0].color+'"><b>'+esc(q[0].short||q[0].name)+':</b> '+esc(q[1].competencia)+'</p>'}).join("");
 h+='<p class="cxk-src">Sueldo y empleo: IMCO, Compara Carreras 2026 (ENOE, INEGI), promedios de todo México. Escuelas: sitios oficiales de cada universidad, corte '+esc(a.corte||b.corte||"")+'. Cambian según la universidad y el año.</p>';
 return h+'</section>'}
