/* ================= efectos de premio (salpicadura de tinta, confeti, vibración) =================
   Partículas con Web Animations en una capa fija que no recibe toques; sin movimiento reducido no sale nada. */
var FX=(function(){
 function rm(){return typeof RM==="function"&&RM()}
 function layer(){var l=document.getElementById("fxL");if(!l){l=document.createElement("div");l.id="fxL";l.setAttribute("aria-hidden","true");document.body.appendChild(l)}return l}
 function mid(el){var r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}
 function rnd(a,b){return a+Math.random()*(b-a)}
 function bit(c){var i=document.createElement("i"),k=Math.random();i.style.background=c;
  if(k<.4){var s=rnd(6,10);i.style.width=i.style.height=s+"px";i.style.borderRadius="50%"}
  else if(k<.75){i.style.width=rnd(5,8)+"px";i.style.height=rnd(10,15)+"px";i.style.borderRadius="2px"}
  else{var s2=rnd(7,10);i.style.width=i.style.height=s2+"px";i.style.borderRadius="2px"}return i}
 /* estallido desde un punto o un elemento */
 function burst(at,cols,n,pow){if(rm()||!at)return;var p=at.nodeType?mid(at):at,L=layer();n=n||16;pow=pow||1;
  for(var j=0;j<n;j++){var i=bit(cols[j%cols.length]);i.style.left=p[0]+"px";i.style.top=p[1]+"px";L.appendChild(i);
   var a=rnd(0,Math.PI*2),d=rnd(40,95)*pow,dx=Math.cos(a)*d,dy=Math.sin(a)*d-20*pow,r=rnd(-360,360);
   var an=i.animate([{transform:"translate(-50%,-50%) scale(.4)",opacity:1},{transform:"translate(calc(-50% + "+dx+"px),calc(-50% + "+dy+"px)) rotate("+r+"deg) scale(1)",opacity:1,offset:.55},{transform:"translate(calc(-50% + "+dx*1.15+"px),calc(-50% + "+(dy+60*pow)+"px)) rotate("+r*1.6+"deg) scale(.5)",opacity:0}],{duration:rnd(700,1100),easing:"cubic-bezier(.15,.8,.3,1)"});
   an.onfinish=(function(e){return function(){e.remove()}})(i)}}
 /* confeti que cae por toda la pantalla */
 function rain(cols,n){if(rm())return;var L=layer(),W=innerWidth,H=innerHeight;n=n||70;
  for(var j=0;j<n;j++){var i=bit(cols[j%cols.length]);i.style.left=rnd(0,W)+"px";i.style.top="-20px";L.appendChild(i);
   var sw=rnd(-80,80),r=rnd(360,1080);
   var an=i.animate([{transform:"translate(0,0) rotate(0)"},{transform:"translate("+sw+"px,"+(H*.5)+"px) rotate("+r/2+"deg)",offset:.5},{transform:"translate("+(-sw/2)+"px,"+(H+40)+"px) rotate("+r+"deg)"}],{duration:rnd(1800,3000),delay:rnd(0,500),easing:"cubic-bezier(.3,.4,.6,1)",fill:"backwards"});
   an.onfinish=(function(e){return function(){e.remove()}})(i)}}
 /* texto que sube y se desvanece («+1») */
 function rise(at,t,c){if(rm()||!at)return;var p=at.nodeType?mid(at):at,s=document.createElement("b");s.className="fx-rise";s.textContent=t;s.style.color=c||"#E8603C";s.style.left=p[0]+"px";s.style.top=p[1]+"px";layer().appendChild(s);
  var an=s.animate([{transform:"translate(-50%,-50%) scale(.4)",opacity:0},{transform:"translate(-50%,-110%) scale(1.15)",opacity:1,offset:.3},{transform:"translate(-50%,-260%) scale(1)",opacity:0}],{duration:1100,easing:"cubic-bezier(.2,.8,.3,1)"});an.onfinish=function(){s.remove()}}
 function buzz(p){try{if(!rm()&&navigator.vibrate)navigator.vibrate(p)}catch(e){}}
 function bump(el,cls){if(!el||rm())return;cls=cls||"fx-bump";el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
 var PARTY=["#E8603C","#F6B53D","#2F86C6","#2E9E62","#FFFFFF","#E25C9B"];
 return {burst:burst,rain:rain,rise:rise,buzz:buzz,bump:bump,PARTY:PARTY,mid:mid};
})();


/* ================= el pasaporte: un juego de una pregunta por hoja =================
   Cada pregunta es una hoja del pasaporte. Lo que contestas se escribe en la hoja al momento (el apodo con tinta,
   el grado impreso, la edad y el estado con sello) y la hoja pasa como página. Al final el pasaporte se cierra,
   cae el sello «Listo para zarpar» y sale volando hacia tu meta.
   Guarda en los mismos campos de siempre: S.nick, S.grado, S.edad, S.edo y S.edoGo (solo MOR y CMX). */
var PAS=(function(){
 var PG=[
  {k:"n",t:"Apodo",q:"¿Cómo te llamo?",req:1},
  {k:"g",t:"Grado",q:"¿En qué grado vas?",req:1},
  {k:"a",t:"Edad",q:"¿Cuántos años tienes?"},
  {k:"e",t:"Vivo en",q:"¿En qué estado vives?"},
  {k:"v",t:"Estudiar",q:"¿Dónde te gustaría estudiar?"}
 ];
 /* boletos de grado: cada uno de su color (paleta de la app, sin degradados) */
 var TIX=[["sec3","3.º","de secu","#F2B544"],["p1","1.º","de prepa","#7FB59A"],["p2","2.º","de prepa","#8FC9E8"],["p3","3.º","de prepa","#E8603C"],["fin","Ya","terminé la prepa","#E9C99A"],["uni","Ya","estoy en la uni","#5FB3A1"],["otro","Otro","grado","#E59A8C"]];
 var AGES=[12,13,14,15,16,17,18,19,20,21,22],IH=46;
 /* bandera de cada estado con escuelas (distinta por estado) */
 var FLAG={MOR:"#E8603C",CMX:"#2F86C6"};
 var cur=-1,ed=false,busy=false,closing=false;
 function $p(s){return document.querySelector(s)}
 function off(){try{return localStorage.getItem("vocatlas_pas_fx")==="0"}catch(e){return false}}
 function rm(){return (typeof RM==="function"&&RM())||off()}
 function sf(k){if(typeof sfx==="function")try{sfx(k)}catch(e){}}
 function talk(t,m,a){if(typeof say==="function")try{say(t,m||"happy",a)}catch(e){}}
 function nk(){return nickOk(S.nick)?S.nick:""}
 function edoTxt(){var e=edoById(S.edo);return e?e.n:S.edo===EDO_NONE?"Fuera de México":""}
 function edadTxt(){return typeof S.edad==="number"?(S.edad>=22?"22 o más":S.edad+" años"):S.edad==="no"?"Prefiero no decirlo":""}
 function gradoTxt(){return S.grado==="otro"?"Otro grado":S.grado?gradoName(S.grado):""}
 function goTxt(){return (S.edoGo||[]).filter(edoOk).map(function(id){return id==="CMX"?"CDMX":"Morelos"}).join(" y ")}
 function done(i){var k=PG[i].k;return k==="n"?!!nk():k==="g"?!!S.grado:k==="a"?S.edad!=null&&S.edad!=="":k==="e"?!!S.edo:(S.edoGo||[]).length>0}
 function ready(){return done(0)&&done(1)}
 function nextOpen(from){for(var i=from+1;i<PG.length;i++)if(!done(i))return i;for(var j=0;j<PG.length;j++)if(!done(j)&&PG[j].req)return j;return PG.length}

 /* franja de cielo con Rumbo platicando (pasaporte y meta) */
 function hero(t){return '<div class="hb" aria-live="polite"><i class="hb-cl hb-c1"></i><i class="hb-cl hb-c2"></i><i class="hb-cl hb-c3"></i><i class="hb-sea"></i>'+
  '<span class="hb-rb"><i class="hb-isle"></i>'+(typeof rumboEl==="function"?rumboEl("idle"):'')+'</span><p class="hb-say">'+t+'</p></div>'}
 function wire(){var rb=document.querySelector("#flBody .hb-rb .rb");if(rb&&typeof wireRumbo==="function")try{wireRumbo(rb)}catch(e){}}
 function rbm(m,a){var rb=document.querySelector("#flBody .hb-rb .rb");if(rb&&typeof mood==="function")try{mood(rb,m,a)}catch(e){}}

 var CHK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4L18 8"/></svg>';
 function tabs(){return PG.map(function(x,i){var d=done(i);return '<button type="button" role="tab" class="pg-tab'+(d?' is-done':'')+'" data-p="'+i+'" id="pgT'+i+'" aria-controls="pgPage" aria-selected="'+(i===cur)+'" tabindex="'+(i===cur||cur<0&&i===0?0:-1)+'">'+
  '<span class="pg-dot" aria-hidden="true">'+(d?CHK:(i+1))+'</span><span class="pg-tl">'+x.t+'</span><span class="sr">'+(d?', contestada':x.req?', falta':', opcional')+'</span></button>'}).join("")}
 function shell(edit){
  ed=!!edit;cur=-1;closing=false;
  return '<div class="pg" id="pg">'+hero(ed?'Cambia lo que quieras.':nk()?'¡Hola otra vez, '+esc(nk())+'!':'¡Hola! Soy Rumbo. Armemos tu pasaporte.')+
   '<div class="pg-tabs" role="tablist" aria-label="Hojas del pasaporte" id="pgTabs">'+tabs()+'</div>'+
   '<div class="pg-book" id="pgBook"><section class="pg-page" id="pgPage" role="tabpanel"></section></div>'+
   '<div class="pg-meta"><p class="privline">'+(typeof LOCK!=="undefined"?LOCK:'')+'<span>Se guarda solo en este dispositivo.</span></p>'+
   '<button type="button" class="pg-fx" id="pgFx" aria-pressed="'+off()+'">Sin animaciones</button></div>'+
  '</div>';
 }

 /* ---------- hojas ---------- */
 function head(i,field){return '<header class="pg-hd"><span class="pg-crest" aria-hidden="true">Pasaporte de explorador</span><span class="pg-no" aria-hidden="true">'+(i+1)+' / '+PG.length+'</span></header>'+field+
  '<h2 class="pg-q fl-focus" id="pgQ" tabindex="-1">'+PG[i].q+(PG[i].req?'':' <small>Opcional</small>')+'</h2>'}
 function field(lab,inner,cls){return '<div class="pg-f'+(cls?' '+cls:'')+'"><span class="pg-lab">'+lab+'</span><span class="pg-val">'+inner+'</span></div>'}
 function inkSVG(t,id){return '<svg class="pg-ink" viewBox="0 0 260 62" aria-hidden="true"><path class="pg-ln" d="M2 56H258"/><text x="4" y="47"'+(id?' id="'+id+'"':'')+'>'+esc(t||"")+'</text></svg>'}
 function page(i){
  if(!PG[i])return summary();var k=PG[i].k;
  if(k==="n")return head(i,field("Apodo",inkSVG(nk(),"pgInk"),"pg-sig"))+
   '<label class="sr" for="pgNick">Tu nombre o apodo</label><input id="pgNick" class="pg-in" type="text" maxlength="20" autocomplete="nickname" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Escribe tu apodo" value="'+esc(S.nick||"")+'"><p class="err" id="pgErr" aria-live="polite"></p>';
  if(k==="g")return head(i,field("Grado",'<b class="pg-print" id="pgPrint">'+esc(gradoTxt()||"—")+'</b>'))+
   '<div class="pg-tix" role="radiogroup" aria-labelledby="pgQ">'+TIX.map(function(t,n){return '<button type="button" role="radio" class="tix'+(t[0]==="otro"?' tix-w':'')+'" data-g="'+t[0]+'" aria-checked="'+(S.grado===t[0])+'" style="--c:'+t[3]+';--k:'+n+'">'+
    '<span class="tix-m"><b>'+t[1]+'</b><span>'+t[2]+'</span></span><span class="tix-s" aria-hidden="true">PASE</span></button>'}).join("")+'</div>';
  if(k==="a")return head(i,field("Edad",'<b class="pg-stamp-v" id="pgAgeV">'+esc(edadTxt()||"—")+'</b>'))+
   '<div class="whl-w"><div class="whl" id="pgWhl" tabindex="0" role="spinbutton" aria-labelledby="pgQ" aria-valuemin="12" aria-valuemax="22"><i class="whl-pad"></i>'+
    AGES.map(function(n){return '<span class="whl-i" data-a="'+n+'"><b>'+(n===22?'22+':n)+'</b></span>'}).join("")+'<i class="whl-pad"></i></div><i class="whl-lens" aria-hidden="true"></i></div>'+
   '<button type="button" class="pg-alt" id="pgNoAge" aria-pressed="'+(S.edad==="no")+'">Prefiero no decirlo</button>';
  if(k==="e")return head(i,field("Vivo en",'<b class="pg-stamp-v" id="pgEdoV">'+esc(edoTxt()||"—")+'</b>'))+mapHTML("live")+
   '<div class="mx-find"><label class="sr" for="mxQ">Busca tu estado</label><input id="mxQ" class="pg-in sm" type="search" placeholder="O escribe tu estado" autocomplete="off" aria-controls="mxL" aria-describedby="mxNote">'+
   '<div class="mx-list" id="mxL" role="group" aria-label="Estados"></div></div>'+
   '<p class="mx-note" id="mxNote"><i aria-hidden="true"></i>Con escuelas por ahora: Morelos y CDMX.</p>'+
   '<button type="button" class="pg-alt" id="pgAbroad" aria-pressed="'+(S.edo===EDO_NONE)+'">Vivo fuera de México</button>';
  if(k==="v")return head(i,field("Estudiar en",'<b class="pg-stamp-v" id="pgGoV">'+esc(goTxt()||"—")+'</b>'))+mapHTML("go")+
   '<div class="mx-go" role="group" aria-labelledby="pgQ">'+EDO2.map(function(e){return '<button type="button" class="mx-gb" data-go="'+e.id+'" aria-pressed="'+((S.edoGo||[]).indexOf(e.id)>-1)+'" style="--fc:'+FLAG[e.id]+'"><i aria-hidden="true"></i>'+e.n+'</button>'}).join("")+'</div>'+
   '<p class="mx-note">Por ahora solo hay escuelas de estos dos. Elige uno o los dos.</p>';
  return summary();
 }
 function stampsHTML(){var L=[["Apodo","#E8603C",0],["Grado","#2F86C6",1],["Edad","#2E9E62",2],["Estado","#C98A0B",3]];
  return '<div class="pg-sts" aria-hidden="true">'+L.map(function(x,n){return done(x[2])?'<span class="pg-st" style="--sc:'+x[1]+';--r:'+[-9,6,-4,11][n]+'deg"><b>'+x[0]+'</b><small>sellado</small></span>':''}).join("")+'</div>'}
 function summary(){
  return '<header class="pg-hd"><span class="pg-crest" aria-hidden="true">Pasaporte de explorador</span><span class="pg-no" aria-hidden="true">Vocatlas</span></header>'+
   '<h2 class="pg-q fl-focus" id="pgQ" tabindex="-1">'+(ready()?'Tu pasaporte':'Casi listo')+'</h2>'+
   '<div class="pg-data">'+
    field("Apodo",nk()?inkSVG(nk()):'<b class="pg-miss">Falta</b>',"pg-sig")+
    field("Grado",S.grado?'<b>'+esc(gradoTxt())+'</b>':'<b class="pg-miss">Falta</b>')+
    field("Edad",'<b>'+esc(edadTxt()||"—")+'</b>')+
    field("Vivo en",'<b>'+esc(edoTxt()||"—")+'</b>')+
    field("Estudiar en",(S.edoGo||[]).length?(S.edoGo||[]).filter(edoOk).map(function(id){return '<b class="pg-fl" style="--fc:'+FLAG[id]+'"><i aria-hidden="true"></i>'+(id==="CMX"?"CDMX":"Morelos")+'</b>'}).join(""):'<b>—</b>')+
   '</div>'+stampsHTML()+
   (ready()?'<span class="pg-big still" aria-hidden="true"><b>Listo para</b><b>zarpar</b></span>':'')+
   '<p class="pg-hint">Toca una pestaña de arriba para cambiar algo.</p>';
 }

 /* ---------- mapa de México (Natural Earth, dominio público) ---------- */
 var MX=null;
 function geo(){return typeof CAT!=="undefined"&&CAT.mx?CAT.mx:null}
 function mapHTML(mode){var G=geo();if(!G)return '';
  var ps=Object.keys(G.e).map(function(id){var o=edoOk(id);return '<path class="mx-e'+(o?' is-ok':'')+'" data-id="'+id+'" d="'+G.e[id].d+'"/>'}).join("");
  return '<div class="mx" id="mx" data-mode="'+mode+'" style="aspect-ratio:'+G.w+'/'+G.h+'"><svg class="mx-svg" viewBox="0 0 '+G.w+' '+G.h+'" aria-hidden="true"><g class="mx-g">'+ps+'</g></svg>'+
   '<svg class="mx-ov" aria-hidden="true"></svg>'+
   EDO2.map(function(e){return '<button type="button" class="mx-call" data-id="'+e.id+'" tabindex="-1" aria-hidden="true">'+(e.id==="CMX"?"CDMX":"Morelos")+'</button>'}).join("")+
   '<span class="mx-pin" hidden><svg viewBox="0 0 32 44"><path d="M16 43C16 43 3 27 3 16a13 13 0 0 1 26 0c0 11-13 27-13 27Z"/><circle cx="16" cy="16" r="5.2"/></svg></span>'+
   '<span class="mx-rb" hidden>'+(typeof rumboEl==="function"?rumboEl("happy"):'')+'</span>'+
   '<button type="button" class="mx-all" hidden>Ver todo el mapa</button>'+
   '<span class="mx-src">Mapa: Natural Earth</span></div>'}
 function vbFit(b,minW){var G=geo(),A=G.w/G.h,cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,w=Math.max((b[2]-b[0])*2.4,minW||150),h=Math.max((b[3]-b[1])*2.4,w/A);w=h*A;
  if(w>G.w){w=G.w;h=G.h}return [cx-w/2,cy-h/2,w,h]}
 function GOB(){var G=geo();return vbFit([Math.min(G.e.MEX.b[0],G.e.MOR.b[0]),Math.min(G.e.MEX.b[1],G.e.CMX.b[1]),Math.max(G.e.MEX.b[2],G.e.MOR.b[2]),Math.max(G.e.MOR.b[3],G.e.CMX.b[3])],210)}
 function mxMount(){
  var el=$p("#mx");if(!el)return;var G=geo(),svg=el.querySelector(".mx-svg");
  MX={el:el,svg:svg,mode:el.getAttribute("data-mode"),vb:[0,0,G.w,G.h],raf:0};
  if(MX.mode==="go")setVB(GOB());
  if(MX.mode==="live"&&S.edo&&G.e[S.edo]){setVB(vbFit(G.e[S.edo].b));lift(S.edo);}
  requestAnimationFrame(function(){overlays();if(MX&&MX.mode==="live"&&S.edo&&G.e[S.edo])showPin(S.edo,true);if(MX&&MX.mode==="go")(S.edoGo||[]).forEach(function(id){flag(id,true,true);var p=MX.svg.querySelector('[data-id="'+id+'"]');if(p)p.classList.add("on")})});
  if(typeof ResizeObserver!=="undefined"){MX.ro=new ResizeObserver(function(){overlays()});MX.ro.observe(el)}
  /* toque: CDMX y Morelos son diminutos; cerca de ellos gana el más cercano (zona de 48 px) */
  svg.addEventListener("click",function(e){var id=hit(e);if(!id)return;if(MX.mode==="live")pickEdo(id);else if(edoOk(id))toggleGo(id)});
  each(el.querySelectorAll(".mx-call"),function(b){b.onclick=function(){var id=b.getAttribute("data-id");if(MX.mode==="live")pickEdo(id);else toggleGo(id)}});
  var all=el.querySelector(".mx-all");all.onclick=function(){all.hidden=true;camTo([0,0,G.w,G.h],function(){overlays()})};
 }
 function setVB(v){MX.vb=v;MX.svg.setAttribute("viewBox",v.map(function(x){return x.toFixed(2)}).join(" "))}
 function k(){return MX.vb[2]/Math.max(1,MX.svg.clientWidth)}
 function toScr(x,y){var r=MX.svg.getBoundingClientRect(),o=MX.el.getBoundingClientRect(),s=r.width/MX.vb[2];return [r.left-o.left+(x-MX.vb[0])*s,r.top-o.top+(y-MX.vb[1])*s]}
 function hit(e){var G=geo(),p=MX.svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;var q=p.matrixTransform(MX.svg.getScreenCTM().inverse()),R=24*k(),best=null,bd=1e9;
  EDO2.forEach(function(x){var c=G.e[x.id].c,d=Math.hypot(q.x-c[0],q.y-c[1]);if(d<R&&d<bd){bd=d;best=x.id}});
  if(best)return best;var t=e.target.closest&&e.target.closest("[data-id]");return t?t.getAttribute("data-id"):null}
 function camTo(v,cb){var a=MX.vb.slice();if(rm()){setVB(v);cb&&cb();return}cancelAnimationFrame(MX.raf);var t0=performance.now(),D=720;MX.el.classList.add("cam");
  (function f(now){var t=Math.min(1,(now-t0)/D),e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;setVB(a.map(function(x,i){return x+(v[i]-x)*e}));
   if(t<1)MX.raf=requestAnimationFrame(f);else{MX.el.classList.remove("cam");cb&&cb()}})(t0)}
 /* letreros de CDMX y Morelos con línea guía: botones de 44 px aunque el estado mida 4 px */
 function overlays(){if(!MX||!MX.el.isConnected)return;var G=geo(),ov=MX.el.querySelector(".mx-ov"),W=MX.el.clientWidth,H=MX.el.clientHeight,lines="";
  var full=MX.vb[2]>G.w*.6,goMode=MX.mode==="go";
  EDO2.forEach(function(x,n){var b=MX.el.querySelector('.mx-call[data-id="'+x.id+'"]'),c=G.e[x.id].c,p=toScr(c[0],c[1]);
   var show=(full||goMode)&&p[0]>0&&p[0]<W&&p[1]>0&&p[1]<H;b.hidden=!show;if(!show)return;
   var bx=Math.min(W-b.offsetWidth-6,p[0]+(goMode?70:58)),by=p[1]+(n===1?-64:22);by=Math.max(4,Math.min(H-50,by));
   b.style.transform="translate("+bx.toFixed(0)+"px,"+by.toFixed(0)+"px)";
   lines+='<path d="M'+p[0].toFixed(1)+' '+p[1].toFixed(1)+'L'+(bx).toFixed(1)+' '+(by+22).toFixed(1)+'"/><circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="3.2"/>'});
  ov.setAttribute("viewBox","0 0 "+W+" "+H);ov.innerHTML=lines;
  var pin=MX.el.querySelector(".mx-pin");if(!pin.hidden&&MX.pinAt)placeAt(pin,MX.pinAt,16,42);
  var rb=MX.el.querySelector(".mx-rb");if(!rb.hidden&&MX.pinAt)placeAt(rb,MX.pinAt,-30,40);
  each(MX.el.querySelectorAll(".mx-flag"),function(f){placeAt(f,G.e[f.getAttribute("data-id")].c,4,40)});
 }
 function placeAt(el,c,ax,ay){var p=toScr(c[0],c[1]);el.style.left=(p[0]-ax).toFixed(1)+"px";el.style.top=(p[1]-ay).toFixed(1)+"px"}
 /* el estado elegido se levanta con una sombra de mar; los demás se apagan */
 function lift(id,noSh){var g=MX.svg.querySelector(".mx-g"),old=g.querySelector(".mx-sh");if(old)old.remove();
  each(g.querySelectorAll(".mx-e.on"),function(p){p.classList.remove("on")});
  var p=g.querySelector('[data-id="'+id+'"]');if(!p)return;var kk=k()||.3,sh=p.cloneNode(false);sh.setAttribute("class","mx-sh");sh.removeAttribute("data-id");
  sh.setAttribute("transform","translate("+(1.2*kk*3).toFixed(2)+" "+(2.4*kk*3).toFixed(2)+")");if(!noSh)g.appendChild(sh);g.appendChild(p);p.classList.add("on");MX.el.classList.add("pick")}
 function showPin(id,still){var G=geo(),pin=MX.el.querySelector(".mx-pin"),rb=MX.el.querySelector(".mx-rb");MX.pinAt=G.e[id].c;
  pin.hidden=false;placeAt(pin,MX.pinAt,16,42);rb.hidden=false;placeAt(rb,MX.pinAt,-30,40);
  if(still||rm())return;pin.classList.remove("drop");rb.classList.remove("sail");void pin.offsetWidth;pin.classList.add("drop");setTimeout(function(){if(rb.isConnected)rb.classList.add("sail")},260)}
 function pickEdo(id){
  if(busy||!MX)return;var G=geo();if(!G.e[id])return;var was=S.edo,e=edoById(id);busy=true;
  S.edo=id;save();
  var ab=$p("#pgAbroad");if(ab)ab.setAttribute("aria-pressed","false");
  each(document.querySelectorAll("#mxL [data-id]"),function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-id")===id))});
  MX.el.querySelector(".mx-pin").hidden=true;MX.el.querySelector(".mx-rb").hidden=true;
  lift(id,true);
  camTo(vbFit(G.e[id].b),function(){lift(id);overlays();foot();MX.el.querySelector(".mx-all").hidden=false;showPin(id);
   setTimeout(function(){stampVal("#pgEdoV",e.n,"#C98A0B");tabsUpd();
    talk(edoOk(id)?"¡Saludos hasta "+(id==="CMX"?"la CDMX":e.n)+"! Ahí tengo escuelas.":"Todavía no tengo escuelas de tu estado, pero ya vienen.",edoOk(id)?"happy":"idle",edoOk(id)?"jump":"tilt");
    setTimeout(function(){busy=false;if(cur===3)advance(3)},rm()?900:1500)},rm()?0:520)});
  if(was===id){}/* volver a tocar el mismo estado repite la llegada */
 }
 function flag(id,on,still){var el=MX.el,f=el.querySelector('.mx-flag[data-id="'+id+'"]');
  if(on){if(!f){f=document.createElement("span");f.className="mx-flag";f.setAttribute("data-id",id);f.style.setProperty("--fc",FLAG[id]);f.innerHTML='<svg viewBox="0 0 34 44" aria-hidden="true"><path class="pole" d="M5 43V4"/><path class="cloth" d="M6 5h22l-5 7 5 7H6Z"/></svg>';el.appendChild(f)}
   placeAt(f,geo().e[id].c,4,40);if(!still&&!rm()){f.classList.remove("plant");void f.offsetWidth;f.classList.add("plant")}}
  else if(f){if(rm())f.remove();else{f.classList.add("pull");setTimeout(function(){f.remove()},300)}}}
 function toggleGo(id){if(!edoOk(id))return;var g=(S.edoGo||[]).slice(),i=g.indexOf(id);if(i>-1)g.splice(i,1);else g.push(id);S.edoGo=g;save();
  var on=i<0;flag(id,on);each(document.querySelectorAll('.mx-gb[data-go="'+id+'"]'),function(b){b.setAttribute("aria-pressed",String(on))});
  var p=MX.svg.querySelector('[data-id="'+id+'"]');if(p)p.classList.toggle("on",on);
  var v=$p("#pgGoV");if(v){v.textContent=goTxt()||"—";if(on&&!rm())FX.bump(v,"pg-ink-in")}
  if(on){sf("pop");FX.buzz(8);talk((id==="CMX"?"CDMX":"Morelos")+", anotado.","happy","tilt")}else talk("Quitado. Puedes elegir otro.","idle");
  tabsUpd();foot()}
 function listFill(q){var L=$p("#mxL");if(!L)return;var r=q?edoSearch(q).slice(0,6):["MOR","CMX","MEX","JAL","NLE","PUE"].map(edoById);
  L.innerHTML=r.map(function(e){return '<button type="button" class="mx-li'+(edoOk(e.id)?' is-ok':'')+'" data-id="'+e.id+'" aria-pressed="'+(S.edo===e.id)+'">'+esc(e.n)+(edoOk(e.id)?'<small>con escuelas</small>':'')+'</button>'}).join("")||'<p class="mx-none">No encontré ese estado.</p>';
  each(L.querySelectorAll("[data-id]"),function(b){b.onclick=function(){pickEdo(b.getAttribute("data-id"))}})}

 /* ---------- escribir en la hoja ---------- */
 function stampVal(sel,t,c){var v=$p(sel);if(!v)return;v.textContent=t;if(rm())return;v.style.setProperty("--sc",c||"#E8603C");v.classList.remove("stamped");void v.offsetWidth;v.classList.add("stamped");
  setTimeout(function(){if(!v.isConnected)return;sf("stamp");FX.buzz(14);FX.burst(v,[c||"#E8603C","#FFFFFF",c||"#E8603C"],10,.6)},190)}
 function inkWrite(t){var tx=$p("#pgInk");if(!tx)return;tx.textContent=t;if(rm())return;tx.classList.remove("draw");void tx.getBBox();tx.classList.add("draw")}

 /* ---------- pasar la hoja ---------- */
 function tabsUpd(){var T=$p("#pgTabs");if(!T)return;T.innerHTML=tabs();bindTabs()}
 function show(i,dir){
  var pg=$p("#pgPage"),book=$p("#pgBook");if(!pg)return;
  if(MX&&MX.ro)try{MX.ro.disconnect()}catch(e){}MX=null;
  var first=cur<0;cur=i;tabsUpd();
  if(!first&&!rm()){var leaf=pg.cloneNode(true);leaf.removeAttribute("id");leaf.removeAttribute("role");leaf.setAttribute("aria-hidden","true");each(leaf.querySelectorAll("[id]"),function(x){x.removeAttribute("id")});each(leaf.querySelectorAll(".draw,.stamped,.printed,.tix"),function(x){x.classList.remove("draw");x.style.animation="none"});
   leaf.className="pg-page pg-leaf "+(dir<0?"back":"fwd");leaf.style.height=pg.offsetHeight+"px";book.appendChild(leaf);
   var an=leaf.animate(dir<0?[{transform:"rotateY(0)"},{transform:"rotateY(172deg)"}]:[{transform:"rotateY(0)"},{transform:"rotateY(-172deg)"}],{duration:640,easing:"cubic-bezier(.45,.05,.25,1)"});
   an.onfinish=function(){leaf.remove()};setTimeout(function(){if(leaf.isConnected)leaf.remove()},900);
   sf("tap");pg.classList.remove("under");void pg.offsetWidth;pg.classList.add("under")}
  else if(!first){pg.classList.remove("fade");void pg.offsetWidth;pg.classList.add("fade")}
  pg.setAttribute("aria-labelledby","pgQ");pg.innerHTML=page(i);bindPage(i);foot();
  var f=i===0?$p("#pgNick"):$p("#pgQ");if(f&&!first)setTimeout(function(){try{f.focus({preventScroll:true})}catch(e){}},rm()?0:360);
  talkFor(i,first);
 }
 function talkFor(i,first){var n=nk();
  if(i===0)return first?null:talk(n?"¿Cambiamos tu apodo?":"¿Cómo te llamo?","idle","look");
  if(i===1)return talk(n?"¿En qué grado vas, "+n+"?":"¿En qué grado vas?","think","look");
  if(i===2)return talk("¿Cuántos años tienes? Gira la rueda.","idle","tilt");
  if(i===3)return talk("¿En qué estado vives? Toca el mapa.","think","look");
  if(i===4)return talk("¿Dónde te gustaría estudiar? Puedes elegir los dos.","idle","look");
  return talk(ready()?"Todo en orden. ¿Zarpamos?":"Nos falta poquito.",ready()?"happy":"think",ready()?"jump":null)}
 function advance(from){var n=nextOpen(from);setTimeout(function(){if(cur===from&&!closing)show(n,1)},rm()?150:520)}

 /* ---------- cada hoja ---------- */
 function bindPage(i){
  var k=PG[i]?PG[i].k:"s";busy=false;
  if(k==="n"){var inp=$p("#pgNick"),tx=$p("#pgInk");
   inp.addEventListener("input",function(){S.nick=inp.value.replace(/\s+/g," ").trim().slice(0,20);save();tx.textContent=S.nick;tx.classList.remove("draw");if(nickOk(S.nick))$p("#pgErr").textContent="";tabsUpd()});
   inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();go()}});
   if(cur===i&&ready()===false&&!nk())setTimeout(function(){try{inp.focus({preventScroll:true})}catch(e){}},rm()?0:300)}
  if(k==="g")each(document.querySelectorAll(".tix"),function(b){b.onclick=function(){pickGrado(b)}});
  if(k==="a")wheel();
  if(k==="e"){mxMount();listFill("");var q=$p("#mxQ");q.addEventListener("input",function(){listFill(q.value)});
   q.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();var b=$p("#mxL [data-id]");if(b)b.click()}});
   $p("#pgAbroad").onclick=function(){S.edo=EDO_NONE;save();this.setAttribute("aria-pressed","true");stampVal("#pgEdoV","Fuera de México","#C98A0B");tabsUpd();talk("¡Bienvenido desde lejos! Igual te acompaño.","happy","tilt");advance(3)}}
  if(k==="v"){if(!(S.edoGo||[]).length&&edoOk(S.edo)){S.edoGo=[S.edo];save();var gv=$p("#pgGoV");if(gv)gv.textContent=goTxt();each(document.querySelectorAll('.mx-gb[data-go="'+S.edo+'"]'),function(b){b.setAttribute("aria-pressed","true")});tabsUpd()}
   mxMount();each(document.querySelectorAll(".mx-gb"),function(b){b.onclick=function(){toggleGo(b.getAttribute("data-go"))}})}
  if(i>=PG.length){var big=document.querySelector("#pgPage .pg-big");if(big&&!rm())FX.bump(big,"pg-big-in")}
 }
 function pickGrado(b){
  if(busy)return;busy=true;var g=b.getAttribute("data-g"),pr=$p("#pgPrint"),c=b.style.getPropertyValue("--c");
  S.grado=g;save();each(document.querySelectorAll(".tix"),function(o){o.setAttribute("aria-checked",String(o===b))});
  function land(){pr.textContent=gradoTxt();if(!rm()){pr.classList.remove("printed");void pr.offsetWidth;pr.classList.add("printed")}sf("stamp");FX.buzz(12);tabsUpd();
   talk(typeof GMSG!=="undefined"&&GMSG[g]?GMSG[g]:"Anotado.","happy","tilt");busy=false;advance(1)}
  if(rm()){land();return}
  /* el boleto elegido vuela a su lugar en la hoja; los demás se hacen a un lado */
  var r=b.getBoundingClientRect(),t=pr.getBoundingClientRect(),cl=b.cloneNode(true);cl.removeAttribute("role");cl.classList.add("tix-fly");cl.style.cssText+=";position:fixed;margin:0;left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;height:"+r.height+"px;z-index:320";
  document.body.appendChild(cl);b.classList.add("gone");
  each(document.querySelectorAll(".tix"),function(o,n){if(o!==b){o.style.setProperty("--dx",(o.getBoundingClientRect().left<r.left?-1:1)*34+"px");o.classList.add("away")}});
  var dx=t.left+t.width*.25-(r.left+r.width/2),dy=t.top+t.height/2-(r.top+r.height/2);
  var an=cl.animate([{transform:"translate(0,0) rotate(0) scale(1)"},{transform:"translate("+dx*.45+"px,"+(dy*.45-60)+"px) rotate(-10deg) scale(.86)",offset:.45},{transform:"translate("+dx+"px,"+dy+"px) rotate(-3deg) scale(.32)",opacity:.9,offset:.9},{transform:"translate("+dx+"px,"+dy+"px) rotate(0) scale(.24)",opacity:0}],{duration:620,easing:"cubic-bezier(.3,.6,.35,1)"});
  an.onfinish=function(){cl.remove();land()};setTimeout(function(){if(cl.isConnected){cl.remove();}},1200)}
 function wheel(){
  var w=$p("#pgWhl");if(!w)return;var items=[].slice.call(w.querySelectorAll(".whl-i")),last=-1,raf=0;
  function idx(){return Math.max(0,Math.min(AGES.length-1,Math.round(w.scrollTop/IH)))}
  function paint(){raf=0;var c=w.scrollTop/IH;items.forEach(function(it,n){var d=n-c,a=Math.min(1,Math.abs(d)/2.6);it.firstChild.style.transform="rotateX("+(-d*19).toFixed(1)+"deg) scale("+(1-a*.14).toFixed(3)+")";it.firstChild.style.opacity=(1-a*.75).toFixed(2)});
   var i=idx();if(i!==last){if(last>-1){sf("tap");FX.buzz(5);items[i].classList.remove("tick");void items[i].offsetWidth;items[i].classList.add("tick")}last=i;
    items.forEach(function(it,n){it.classList.toggle("on",n===i)});w.setAttribute("aria-valuenow",AGES[i]);w.setAttribute("aria-valuetext",AGES[i]===22?"22 años o más":AGES[i]+" años")}}
  w.addEventListener("scroll",function(){if(!raf)raf=requestAnimationFrame(paint)},{passive:true});
  /* las teclas recuerdan a dónde se pidió ir: dos flechas seguidas suman dos aunque el giro anterior no haya terminado */
  var tgt=null,tgtT=0;
  function to(i,sm){i=Math.max(0,Math.min(AGES.length-1,i));tgt=i;clearTimeout(tgtT);tgtT=setTimeout(function(){tgt=null},600);w.scrollTo({top:i*IH,behavior:sm&&!rm()?"smooth":"auto"})}
  w.addEventListener("keydown",function(e){var i=tgt!=null?tgt:idx(),m={ArrowUp:-1,ArrowDown:1,PageUp:-3,PageDown:3}[e.key];if(m){e.preventDefault();to(i+m,true)}else if(e.key==="Home"){e.preventDefault();to(0,true)}else if(e.key==="End"){e.preventDefault();to(AGES.length-1,true)}else if(e.key==="Enter"){e.preventDefault();go()}});
  items.forEach(function(it,n){it.onclick=function(){if(idx()===n)go();else to(n,true)}});
  var start=typeof S.edad==="number"?AGES.indexOf(Math.min(22,S.edad)):3;to(start<0?3:start,false);paint();
  $p("#pgNoAge").onclick=function(){S.edad="no";save();this.setAttribute("aria-pressed","true");stampVal("#pgAgeV","Prefiero no decirlo","#2E9E62");tabsUpd();talk("Sin problema.","happy","tilt");advance(2)};
  wheel.val=function(){return AGES[tgt!=null?tgt:idx()]}}
 function ageLine(a){return a<=14?"¡Empiezas temprano, qué bien!":a<=17?"Buena edad para explorar.":"Nunca es tarde para elegir bien."}

 /* ---------- botones de abajo ---------- */
 function foot(){
  var b=$p("#fGo"),sk=$p("#pgSkip"),n=$p("#fNeed");if(!b)return;var i=cur,lab="Listo",vis=true,skip=false;
  if(i===1){vis=!!S.grado;lab="Seguir"}
  else if(i===2){lab="Esa es mi edad";skip=true}
  else if(i===3){vis=!!S.edo;lab="Seguir";skip=!S.edo}
  else if(i===4){lab=(S.edoGo||[]).length?"Listo":"Dejarlo para después"}
  else if(i>=PG.length){lab=ready()?"Zarpar":"Completar"}
  b.hidden=!vis;b.firstChild&&b.firstChild.nodeType===3?b.firstChild.nodeValue=lab:b.insertBefore(document.createTextNode(lab),b.firstChild);
  b.classList.toggle("go-ready",i>=PG.length&&ready());b.setAttribute("aria-disabled","false");
  if(sk)sk.hidden=!skip;
  if(n)n.textContent=i>=PG.length&&!ready()?(!done(0)&&!done(1)?"Faltan tu apodo y tu grado.":!done(0)?"Falta tu apodo.":"Falta tu grado."):"";
 }
 function go(){
  if(busy||closing)return;var i=cur;
  if(i===0){var e=$p("#pgErr");if(!nk()){e.textContent=(S.nick||"").trim()?"Usa al menos una letra, porfa.":"Escribe cómo quieres que te llame.";sf("err");if(!rm())restart($p("#pgNick"),"shake");$p("#pgNick").focus();return}
   busy=true;try{$p("#pgNick").blur()}catch(x){}inkWrite(nk());sf("ok");
   setTimeout(function(){var tx=$p("#pgInk");if(tx){FX.burst(tx,["#2A4B8D","#2A4B8D","#5A7BC0"],9,.55);FX.buzz(10)}tabsUpd();talk("¡Mucho gusto, "+nk()+"!","happy","jump");busy=false;advance(0)},rm()?0:820);return}
  if(i===1||i===3){show(nextOpen(i),1);return}
  if(i===2){var a=wheel.val?wheel.val():15;S.edad=a;save();busy=true;stampVal("#pgAgeV",a>=22?"22 o más":a+" años","#2E9E62");tabsUpd();talk(ageLine(a),"happy","tilt");setTimeout(function(){busy=false;advance(2)},rm()?0:240);return}
  if(i===4){show(PG.length,1);return}
  if(!ready()){show(done(0)?1:0,-1);return}
  finish();
 }
 /* ---------- cierre: el pasaporte se cierra, cae el sello y sale volando ---------- */
 function finish(){
  if(closing)return;closing=true;var book=$p("#pgBook"),n=nk();
  function next(){if(typeof goStep==="function")goStep("metas",1)}
  if(rm()){talk("¡Listo para zarpar, "+n+"!","happy","jump");sf("win");setTimeout(next,700);return}
  var cv=document.createElement("div");cv.className="pg-cover";cv.setAttribute("aria-hidden","true");
  cv.innerHTML='<svg class="pg-emb" viewBox="0 0 64 64"><circle cx="32" cy="32" r="26"/><circle cx="32" cy="32" r="19"/><path d="M32 12l5 20h-10z"/><path d="M32 52l-5-20h10z" opacity=".55"/></svg><b>Pasaporte</b><small>de explorador · Vocatlas</small><span class="pg-cbig"><b>Listo para</b><b>zarpar</b></span>';
  book.appendChild(cv);
  cv.animate([{transform:"rotateY(-178deg)"},{transform:"rotateY(0)"}],{duration:620,easing:"cubic-bezier(.5,.05,.3,1)",fill:"both"});sf("tap");
  setTimeout(function(){var st=cv.querySelector(".pg-cbig");st.classList.add("on");
   setTimeout(function(){sf("stamp");FX.buzz([30,40,20]);book.classList.add("thud");FX.burst(st,["#D1431A","#F2B544","#FFFFFF","#E8603C"],30,1.3);sf("win");
    talk("¡Listo para zarpar, "+n+"!","happy","dance");rbm("happy","dance")},230)},640);
  setTimeout(function(){var r=book.getBoundingClientRect();book.animate([{transform:"none",opacity:1},{transform:"translate(0,-14px) rotate(-2deg) scale(1.02)",offset:.25},{transform:"translate("+(innerWidth*.18)+"px,"+(-r.top-r.height*.6)+"px) rotate(-14deg) scale(.22)",opacity:0}],{duration:760,easing:"cubic-bezier(.5,0,.6,1)",fill:"forwards"});
   setTimeout(next,700)},1900);
 }
 function bindTabs(){each(document.querySelectorAll(".pg-tab"),function(t){t.onclick=function(){var i=+t.getAttribute("data-p");if(i!==cur&&!closing){busy=false;show(i,i<cur?-1:1)}};
  t.onkeydown=function(e){var i=+t.getAttribute("data-p"),m={ArrowRight:1,ArrowLeft:-1}[e.key];if(m){e.preventDefault();var j=(i+m+PG.length)%PG.length,b=$p("#pgT"+j);if(b)b.focus()}}})}
 function start(){
  wire();busy=false;
  var foot0=$p("#fGo");if(foot0){foot0.onclick=go}
  var sk=$p("#pgSkip");if(sk)sk.onclick=function(){if(!busy)show(nextOpen(cur),1)};
  var fx=$p("#pgFx");if(fx)fx.onclick=function(){var v=!off();try{localStorage.setItem("vocatlas_pas_fx",v?"0":"1")}catch(e){}fx.setAttribute("aria-pressed",String(v))};
  /* quien ya tiene datos ve su pasaporte lleno; quien empieza, la primera hoja sin contestar */
  show(ready()?PG.length:nextOpen(-1),1);
 }
 function drop(){if(MX&&MX.ro)try{MX.ro.disconnect()}catch(e){}MX=null;closing=false;busy=false;each(document.querySelectorAll(".tix-fly"),function(x){x.remove()})}
 return {shell:shell,start:start,drop:drop,hero:hero,wire:wire,show:function(i){show(i,1)}};
})();
