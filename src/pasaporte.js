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
 function rise(at,t,c){if(rm()||!at)return;var p=at.nodeType?mid(at):at,s=document.createElement("b");s.className="fx-rise";s.textContent=t;s.style.color=c||"#2F80ED";s.style.left=p[0]+"px";s.style.top=p[1]+"px";layer().appendChild(s);
  var an=s.animate([{transform:"translate(-50%,-50%) scale(.4)",opacity:0},{transform:"translate(-50%,-110%) scale(1.15)",opacity:1,offset:.3},{transform:"translate(-50%,-260%) scale(1)",opacity:0}],{duration:1100,easing:"cubic-bezier(.2,.8,.3,1)"});an.onfinish=function(){s.remove()}}
 function buzz(p){try{if(!rm()&&navigator.vibrate)navigator.vibrate(p)}catch(e){}}
 function bump(el,cls){if(!el||rm())return;cls=cls||"fx-bump";el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
 var PARTY=["#2F80ED","#F6B53D","#2F86C6","#2E9E62","#FFFFFF","#E25C9B"];
 return {burst:burst,rain:rain,rise:rise,buzz:buzz,bump:bump,PARTY:PARTY,mid:mid};
})();
/* ================= el pasaporte como viaje (v3, dic 2026) =================
   No es un formulario: cada pregunta es su propia escena y se puede ir a cualquiera desde la fila de sellos de arriba.
   · Portada: escribes tu nombre y aparece en dorado sobre la tapa del pasaporte.
   · Mapa gigante: México con Estados Unidos, Centroamérica y el Caribe (Natural Earth). Se arrastra y se pellizca;
     al tocar tu estado la cámara vuela, el estado se levanta, cae el pin y llega la avioneta de Rumbo.
   · Grado: un camino de paradas; Rumbo salta a la tuya.
   · Edad: una cinta de números grandes.
   · Estudiar: el mismo mapa, cerca del centro; plantas tu bandera en Morelos o la CDMX.
   Cada respuesta gana un sello que vuela a su lugar arriba (sonido, vibración, chispas). Entre escenas pasan nubes.
   Al final el pasaporte se abre con todos los sellos y cae «Listo para zarpar».
   Guarda en los mismos campos de siempre: S.nick, S.grado, S.edad, S.edo y S.edoGo (solo MOR y CMX). */
var PAS=(function(){
 var SC=[
  {k:"n",t:"Nombre",c:"#2F80ED",req:1,ic:'<path d="M5 19l1-4L16 5l3 3L9 18z"/><path d="M14 7l3 3"/>'},
  {k:"e",t:"Ubicación",c:"#2F86C6",ic:'<path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>'},
  {k:"g",t:"Grado",c:"#2E9E62",req:1,ic:'<path d="M3 9l9-4 9 4-9 4z"/><path d="M7 11v4c0 1.4 2.2 3 5 3s5-1.6 5-3v-4"/>'},
  {k:"a",t:"Edad",c:"#C98A0B",ic:'<rect x="5" y="11" width="14" height="8" rx="2"/><path d="M12 11V8"/><path d="M12 4.5c.9 1 .9 2 0 2.6-.9-.6-.9-1.6 0-2.6z"/>'},
  {k:"v",t:"Estudiar",c:"#8A5CC7",ic:'<path d="M6 21V4"/><path d="M6 5h11l-3 4 3 4H6"/>'}
 ];
 var GRADES=[["sec3","3.º de secu","Secundaria"],["p1","1.º de prepa","Prepa"],["p2","2.º de prepa","Prepa"],["p3","3.º de prepa","Prepa"],["fin","Terminé la prepa","Después"],["uni","Ya en la uni","Universidad"]];
 var AGES=[12,13,14,15,16,17,18,19,20,21,22];
 var FLAG={MOR:"#2F80ED",CMX:"#2F86C6"};
 var cur=-1,ed=false,busy=false,closing=false,MP=null,wiping=false,edDone=false;
 function $p(s){return document.querySelector(s)}
 function off(){try{return localStorage.getItem("vocatlas_pas_fx")==="0"}catch(e){return false}}
 function rm(){return (typeof RM==="function"&&RM())||off()}
 function sf(k){if(typeof sfx==="function")try{sfx(k)}catch(e){}}
 function talk(t,m,a){if(typeof say==="function")try{say(t,m||"happy",a)}catch(e){}}
 function nk(){return nickOk(S.nick)?S.nick:""}
 function edoTxt(){var e=edoById(S.edo);return e?(e.id==="CMX"?"CDMX":e.n):S.edo===EDO_NONE?"Fuera de México":""}
 function edadTxt(){return typeof S.edad==="number"?(S.edad>=22?"22 o más":S.edad+" años"):S.edad==="no"?"Prefiero no decirlo":""}
 function gradoTxt(){return S.grado==="otro"?"Otro grado":S.grado?gradoName(S.grado):""}
 function goTxt(){return (S.edoGo||[]).filter(edoOk).map(function(id){return id==="CMX"?"CDMX":"Morelos"}).join(" y ")}
 function done(i){var k=SC[i].k;return k==="n"?!!nk():k==="g"?!!S.grado:k==="a"?S.edad!=null&&S.edad!=="":k==="e"?!!S.edo:(S.edoGo||[]).length>0}
 function ready(){return done(0)&&done(2)}
 function nextOpen(from){for(var i=from+1;i<SC.length;i++)if(!done(i))return i;for(var j=0;j<SC.length;j++)if(!done(j)&&SC[j].req)return j;return SC.length}
 function ico(i){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+SC[i].ic+'</svg>'}

 /* franja de cielo con Rumbo platicando: la sigue usando la meta */
 function hero(t){return '<div class="hb" aria-live="polite"><i class="hb-cl hb-c1"></i><i class="hb-cl hb-c2"></i><i class="hb-cl hb-c3"></i><i class="hb-sea"></i>'+
  '<span class="hb-rb"><i class="hb-isle"></i>'+(typeof rumboEl==="function"?rumboEl("idle"):'')+'</span><p class="hb-say">'+t+'</p></div>'}
 function wire(){var rb=document.querySelector("#flBody .hb-rb .rb");if(rb&&typeof wireRumbo==="function")try{wireRumbo(rb)}catch(e){}}
 function rbm(m,a){var rb=document.querySelector("#flBody .hb-rb .rb");if(rb&&typeof mood==="function")try{mood(rb,m,a)}catch(e){}}

 /* ---------- armazón: escena a pantalla completa + fila de sellos + Rumbo ---------- */
 var ROT=[-9,7,-5,10,-7,5];
 function dock(){return SC.map(function(x,i){var d=done(i);return '<button type="button" class="pv-slot'+(d?' got':'')+(i===cur?' cur':'')+'" data-i="'+i+'" style="--c:'+x.c+';--rot:'+ROT[i]+'deg" aria-label="'+x.t+(d?', listo':x.req?', falta':', opcional')+'"'+(i===cur?' aria-current="step"':'')+'>'+(i===cur?PINC:'')+ico(i)+'<span>'+x.t+'</span></button>'}).join("")+
  '<button type="button" class="pv-slot pv-end'+(cur>=SC.length?' cur':'')+(ready()?' got':'')+'" data-i="'+SC.length+'" aria-label="Ver mi pasaporte" style="--rot:'+ROT[5]+'deg">'+(cur>=SC.length?PINC:'')+'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5"/><circle cx="12" cy="10.5" r="3.2"/><path d="M9 16.5h6"/></svg><span>Pasaporte</span></button>'}
 /* «estás aquí»: el alfiler del mapa marca la hoja en la que vas */
 var PINC='<i class="pv-here" aria-hidden="true"><svg viewBox="0 0 24 30"><path d="M12 29C12 29 3 18.6 3 11.6A9 9 0 0 1 21 11.6C21 18.6 12 29 12 29Z" fill="#C2533A" stroke="#14323F" stroke-width="1.8"/><circle cx="12" cy="11.4" r="3.4" fill="#FFFDF7"/></svg></i>';
 function shell(edit){
  ed=!!edit;cur=-1;closing=false;
  var hi=ed?'Cambia lo que quieras. Toca un sello de arriba.':nk()?'¡Hola otra vez, '+esc(nk())+'!':'¡Hola! Soy Rumbo. Vamos a armar tu pasaporte.';
  return '<div class="pv" id="pv"'+(ed?' data-ed="1"':'')+'>'+(ed&&!rm()?introHTML():'')+
   '<div class="pv-sc" id="pvSc"></div>'+
   '<nav class="pv-dock" id="pvDock" aria-label="Sellos de tu pasaporte">'+dock()+'</nav>'+
   '<div class="pv-rumbo">'+portHTML()+'<p class="hb-say pv-say" aria-live="polite">'+hi+'</p></div>'+
   '<button type="button" class="pv-fx" id="pgFx" aria-pressed="'+off()+'">Sin animaciones</button>'+
  '</div>';
 }
 /* ---------- Rumbo en el ojo de buey: se asoma por un círculo sencillo (la cabeza sale por arriba), se agarra de la orilla
    con una mano y con la otra te señala lo que dice. Las manos son las suyas de siempre, con articulaciones en cada dedo.
    El círculo de atrás va detrás de él y la mitad de abajo de su orilla, delante. ---------- */
 function ringSVG(front){var s='<svg class="'+(front?'pv-po-fr':'pv-po-bk')+'" viewBox="0 0 100 100" aria-hidden="true">';
  if(!front)s+='<defs><radialGradient id="pvPoSky" cx="50%" cy="22%" r="85%"><stop offset="0" stop-color="#E6F5FC"/><stop offset=".65" stop-color="#B9DEF2"/><stop offset="1" stop-color="#93C7E6"/></radialGradient></defs><circle cx="50" cy="50" r="48" fill="url(#pvPoSky)"/>';
  else s+='<path d="M3 50A47 47 0 0 0 97 50" class="pv-po-lip" fill="none" stroke-width="5"/>';
  return s+'</svg>'}
 function handBox(cls,pose,mirror){var h=typeof RUMBO!=="undefined"&&RUMBO.hand?RUMBO.hand(pose,mirror):'';return '<i class="pv-gl '+cls+'">'+h+'</i>'}
 function portHTML(){var r=typeof rumboEl==="function"?rumboEl("idle left").replace('data-mood="idle"','data-mood="idle" data-side=".45"'):'';
  return '<span class="hb-rb pv-av rise">'+ringSVG(0)+'<span class="pv-pk">'+r+'</span>'+ringSVG(1)+handBox("pv-gl-grip","agarre",1)+handBox("pv-gl-pt","señalar",0)+'</span>'}
 /* ---------- las manos y la cara del ojo de buey ----------
    Cada apartado tiene su pose, coherente con lo que pregunta Rumbo:
      Nombre: saluda con la mano abierta junto a la cabeza (se presenta).
      Ubicación: se asoma y señala hacia abajo, al mapa, con golpecitos del índice.
      Grado: piensa, con la mano bajo la barbilla y el índice que tamborilea.
      Edad: cuenta con los dedos (uno, dos, tres, cuatro, cinco) mirando los números.
      Estudiar: se hace visera con la mano y busca a lo lejos.
      Pasaporte: festeja con las dos manos arriba.
    La otra mano se agarra de la orilla (dedos colgando por fuera) y la aprieta de vez en cuando.
    Posición y giro van con resortes (llegan con un pequeño rebote) y las poses de los dedos con handTo.
    Coordenadas: % del círculo; x,y es la muñeca; r = giro de los dedos (0 hacia arriba, 180 hacia abajo). */
 var GRIP={x:23,y:73,r:-136,p:"agarre"};
 function wv(t,per){return Math.sin(t*2*Math.PI/per)}
 function burst(t,on,off){var c=t%(on+off);return c<on?Math.sin(Math.PI*c/on):0}
 var POSE={
  n:function(t,tk){var w=burst(t,2.2,2.6);return {R:{x:93,y:34-3*w,r:12+20*w*wv(t,.62),p:"saludo"},L:GRIP,face:["happy","wink","excited","joy"],look:null}},
  e:function(t,tk){var tp=Math.max(0,wv(t,.5))*burst(t,1.6,1.8);return {R:{x:88,y:60+4*tp,r:148-6*tp,p:"uno"},L:{x:21,y:72,r:-140,p:"agarre"},face:["curious","amazed","happy","wow"],look:"#pvSc"}},
  g:function(t,tk){var tap=Math.floor(t/.34)%2&&burst(t,2,1.6)>0;return {R:{x:72,y:84,r:-38+3*wv(t,3),p:tap?"pensar2":"pensar"},L:GRIP,face:["think","confused","curious","think"],look:null}},
  a:function(t,tk){var Q=["uno","dos","tres","cuatro","abierta"],i=Math.floor(t/1.1)%6,b=Math.max(0,1-(t%1.1)/.25);return {R:{x:95,y:36-3*b,r:8+6*b,p:i<5?Q[i]:"relajada"},L:GRIP,face:["curious","wow","happy"],look:".pv-big"}},
  v:function(t,tk){return {R:{x:83,y:15+1.5*wv(t,3.2),r:-84+6*wv(t,4.4),p:"visera"},L:GRIP,face:["amazed","curious","determined","happy"],look:null,up:1}},
  /* pasaporte: completo = festeja con las dos manos arriba; si falta algo, señala hacia abajo lo que falta, pensativo */
  fin:function(t,tk){if(!ready()){var tp=Math.max(0,wv(t,.5))*burst(t,1.4,2);return {R:{x:90,y:66+3*tp,r:160,p:"uno"},L:GRIP,face:["think","worried","curious","happy"],look:null}}
   var sh=Math.max(0,wv(t,.7))*burst(t,1.4,1.6);return {R:{x:92,y:40-5*sh,r:14+10*sh,p:"pulgar"},L:GRIP,face:["excited","proud","laugh","joy"],look:null}}};
 var PO={raf:0,t0:0,k:"",H:null,fi:0,fT:0,sq:0};
 function poEls(){var av=document.querySelector("#pv .pv-av");if(!av)return null;return {av:av,rb:av.querySelector(".pv-pk .rb"),R:av.querySelector(".pv-gl-pt"),L:av.querySelector(".pv-gl-grip")}}
 function poSet(el,h){var dr=Math.max(-16,Math.min(16,-(h.vx||0)*.55)),sc=1+(h.sc||0);el.style.left=h.x.toFixed(2)+"%";el.style.top=h.y.toFixed(2)+"%";
  /* inercia: la mano se ladea hacia atrás cuando se mueve de lado; y se infla y se encoge un instante al cambiar de pose */
  el.style.transform="translate(-50%,-81%) rotate("+(h.r+dr).toFixed(1)+"deg) scale("+(sc*(1-(h.sc||0)*.3)).toFixed(3)+","+(sc).toFixed(3)+")"}
 function poStart(){var E=poEls();if(!E||typeof RUMBO==="undefined"||!RUMBO.handTo)return;var pv=document.querySelector("#pv"),k=pv.getAttribute("data-k")||"n",F=POSE[k]||POSE.n;
  PO.k=k;PO.t0=performance.now();PO.fi=0;PO.fT=0;
  /* mirada de la escena */
  if(E.rb){var f0=F(0,0);if(f0.look)E.rb.setAttribute("data-look",f0.look);else E.rb.removeAttribute("data-look");E.rb.classList.toggle("g-u",!!f0.up)}
  if(!PO.H){var f1=F(0,0);PO.H={R:{x:f1.R.x,y:f1.R.y+30,r:f1.R.r,vx:0,vy:0,vr:0,p:""},L:{x:f1.L.x,y:f1.L.y+30,r:f1.L.r,vx:0,vy:0,vr:0,p:""}}}
  if(rm()){var f2=F(0,0);["R","L"].forEach(function(s){var h=f2[s],el=E[s];if(!el)return;poSet(el,h);RUMBO.handTo(el.querySelector(".rbh"),h.p,0)});return}
  if(!PO.raf)PO.raf=requestAnimationFrame(poFrame)}
 function poFrame(now){PO.raf=0;var E=poEls();if(!E||!E.rb){PO.H=null;return}
  var t=Math.max(0,(now-PO.t0)/1000),F=POSE[PO.k]||POSE.n,tk=E.rb.classList.contains("talking"),tg=F(t,tk),dt=Math.min(.05,(now-(PO.last||now))/1000);PO.last=now;
  ["R","L"].forEach(function(s){var h=PO.H[s],g=tg[s],el=E[s];if(!el)return;
   /* al hablar, la mano que gesticula marca el ritmo (sube un poco con cada frase) */
   var gy=g.y+(s==="R"&&tk&&PO.k!=="fin"?-2.4*Math.abs(wv(t,.42)):0),gr=g.r+(s==="R"&&tk?4*wv(t,.84):0);
   /* la de la orilla: apretón cada tanto */
   var gp=g.p;if(s==="L"&&g.p==="agarre"&&(t%5.2)>4.6)gp="apretar";
   /* resortes: rigidez distinta en cada mano, así nunca se mueven igual */
   var K=s==="R"?150:120,C=s==="R"?13:12;
   h.vx+=(-K*(h.x-g.x)-C*h.vx)*dt;h.x+=h.vx*dt;h.vy+=(-K*(h.y-gy)-C*h.vy)*dt;h.y+=h.vy*dt;h.vr+=(-K*(h.r-gr)-C*h.vr)*dt;h.r+=h.vr*dt;
   h.sv=(h.sv||0)+(-300*(h.sc||0)-14*(h.sv||0))*dt;h.sc=(h.sc||0)+h.sv*dt;
   poSet(el,h);
   /* la muñeca se queda atrás cuando el brazo gira y luego alcanza (sin esto la palma iba pegada como tabla) */
   var hv=el.querySelector(".rbh");if(hv&&RUMBO.palmTf){var lg=Math.max(-22,Math.min(22,-h.vr*.06))*(s==="R"?1:-1);hv.__lag=lg;if(!hv.__raf&&hv.__h){var pgx=hv.querySelector(".hk-pg");if(pgx)pgx.setAttribute("transform",RUMBO.palmTf((hv.__h.w||0)+lg+1.5*Math.sin(t*1.7+(s==="R"?0:2)),hv.__h.cu||0))}}
   if(h.p!==gp){if(h.p&&gp!=="apretar"&&h.p!=="apretar"&&gp.indexOf("pensar")<0)h.sv+=2.2;h.p=gp;h.jt=t+1.5;RUMBO.handTo(el.querySelector(".rbh"),gp,gp==="apretar"||gp.indexOf("pensar")===0?160:300)}
   /* dedos vivos: si la pose se queda quieta, cada tanto un dedo se dobla un poco y regresa */
   else if(t>(h.jt||0)&&RUMBO.HPS&&RUMBO.HPS[gp]){h.jt=t+1.8+Math.random()*2.2;var Q=RUMBO.HPS[gp],c=Q.c.slice(),k2=Math.floor(Math.random()*4);c[k2]=Math.min(1,c[k2]+.22);var sv2=el.querySelector(".rbh");
    RUMBO.handTo(sv2,{c:c,s:Q.s*(1+(Math.random()-.5)*.08),t:Q.t+(Math.random()-.5)*10,v:Q.v},260);setTimeout(function(){if(h.p===gp)RUMBO.handTo(sv2,gp,320)},300)}});
  /* cara: gestos de la escena, uno cada ~3.5 s, sin pisar lo que dice */
  if(!tk&&t-PO.fT>3.4){PO.fT=t;var L=tg.face,m=L[PO.fi++%L.length];if(typeof mood==="function")try{mood(E.rb,m,PO.fi%2?"nod":null)}catch(e){}}
  PO.raf=requestAnimationFrame(poFrame)}
 function poStop(){if(PO.raf){cancelAnimationFrame(PO.raf);PO.raf=0}PO.H=null}
 /* el logo de la app: la V de manecillas. mono = todo en un color, para grabarlo en dorado sobre la tapa */
 function vlogo(cls,mono){var t1=mono?'currentColor" fill-opacity=".55':'#9FB3C4',t2=mono?'currentColor" fill-opacity=".85':'#2F80ED',hub=mono?'none':'#1C5FC0';
  return '<svg class="'+cls+'" viewBox="44 62 388 388" aria-hidden="true" focusable="false"><g stroke="currentColor" stroke-width="6" stroke-linejoin="round"><path d="M80 108L110 98L256 334L222 352Z" fill="currentColor"/><path d="M80 78L110 98L80 108Z" fill="'+t1+'"/><path d="M396 108L366 98L220 334L254 352Z" fill="currentColor"/><path d="M396 78L366 98L396 108Z" fill="'+t2+'"/></g><circle cx="238" cy="378" r="41" fill="'+hub+'" stroke="currentColor" stroke-width="24"/><circle cx="238" cy="378" r="11" fill="currentColor"/></svg>'}
 /* el guante de Rumbo (la misma silueta que usa el personaje), girado para pellizcar la orilla de la tapa */
 function gloveHTML(){var G="M-3.4 3.6L-3.6 .6C-5.6 .4 -6.8 -1.4 -5.8 -2.8C-5 -3.8 -3.8 -3.4 -3.3 -2.4L-3.2 -5.4C-3.2 -7.4 -.8 -7.4 -.8 -5.4L-.8 -6.6C-.8 -8.8 1.8 -8.8 1.8 -6.6L1.8 -5.8C1.8 -7.8 4.4 -7.8 4.4 -5.8L4.4 -3.2C4.8 -4.6 6.8 -4.2 6.4 -2.6L5.2 1.6C4.8 3 4.2 3.6 3.6 3.6Z";
  return '<i class="pvi-hand"><svg viewBox="-9.5 -8 17 16"><g transform="rotate(-90)" stroke="#4B2A13" stroke-linejoin="round" stroke-linecap="round"><path d="'+G+'" fill="#FFFFFF" stroke-width=".8"/><path d="M-.8 -4.8V-2.4M1.8 -4.4V-2.2M4.4 -2.6V-1" stroke="#D9D6D0" stroke-width=".8"/><rect x="-3.8" y="3" width="8" height="2.6" rx="1.3" fill="#E4E2DE" stroke-width=".75"/></g></svg></i>'}
 /* ---------- al abrirlo desde Yo: el pasaporte cae sobre la mesa, la tapa se abre y la cámara entra a la página ---------- */
 function introHTML(){var ph=typeof skinImg==="function"?skinImg(S.skin||""):(typeof rumboEl==="function"?rumboEl("happy"):'');
  return '<div class="pv-intro" id="pvIntro" aria-hidden="true"><i class="pvi-light"></i><div class="pvi-book">'+
   '<div class="pvi-pg"><div class="pvi-top"><span class="pvi-ph">'+ph+'</span><span class="pvi-lns"><i class="pvi-ln is-s"></i><i class="pvi-ln is-b"></i><i class="pvi-ln"></i><i class="pvi-ln is-s"></i></span></div><i class="pvi-mrz"></i><i class="pvi-mrz"></i><span class="pvi-stp"></span></div>'+
   '<div class="pvi-cv"><div class="pvi-f">'+vlogo("pvi-v",1)+'<b>Pasaporte</b><small>de explorador</small>'+(nk()?'<em>'+esc(nk())+'</em>':'')+'</div><div class="pvi-b"></div>'+gloveHTML()+'</div></div></div>'}
 function intro(done){var el=$p("#pvIntro");if(!el){done();return}var fin=false,T=[];
  function end(){if(fin)return;fin=true;T.forEach(clearTimeout);done();el.classList.add("out");setTimeout(function(){if(el.isConnected)el.remove()},620)}
  T.push(setTimeout(function(){sf("tap")},820),setTimeout(function(){sf("whoosh")},950),setTimeout(function(){sf("stamp")},1760));
  el.onclick=end;T.push(setTimeout(end,2300))}
 function dockUpd(){var d=$p("#pvDock");if(!d)return;d.innerHTML=dock();bindDock()}
 function bindDock(){each(document.querySelectorAll(".pv-slot"),function(b){b.onclick=function(){var i=+b.getAttribute("data-i");if(i!==cur&&!closing&&!wiping){busy=false;go(i)}}})}

 /* ---------- el sello vuela desde lo que elegiste hasta su lugar arriba ---------- */
 /* el sellador: mango de madera, base y el hule entintado del color del sello */
 /* el sellador: pomo de madera torneado (con veta y brillo), cuello con anillos, virola de latón con tornillos,
    bloque de madera oscura y el hule entintado del color del sello (con el dibujo del sello asomando) */
 var STN=0;
 function stamperHTML(c){var k="pvst"+(++STN);
  return '<svg viewBox="0 0 80 112" aria-hidden="true"><defs><radialGradient id="'+k+'w" cx="38%" cy="30%" r="70%"><stop offset="0" stop-color="#E2A56B"/><stop offset=".55" stop-color="#B0703F"/><stop offset="1" stop-color="#7A4523"/></radialGradient>'+
   '<linearGradient id="'+k+'b" x1="0" x2="1"><stop offset="0" stop-color="#B8892F"/><stop offset=".35" stop-color="#F2D48A"/><stop offset=".6" stop-color="#D9AE52"/><stop offset="1" stop-color="#9C7224"/></linearGradient>'+
   '<linearGradient id="'+k+'n" x1="0" x2="1"><stop offset="0" stop-color="#8A532C"/><stop offset=".4" stop-color="#C78A55"/><stop offset="1" stop-color="#7A4523"/></linearGradient></defs>'+
   '<g stroke="#3A2416" stroke-width="2" stroke-linejoin="round">'+
   '<path d="M33 33Q31 40 35 45Q30 50 29 57H51Q50 50 45 45Q49 40 47 33Z" fill="url(#'+k+'n)"/>'+
   '<circle cx="40" cy="19" r="16" fill="url(#'+k+'w)"/>'+
   '<rect x="23" y="56" width="34" height="8" rx="2" fill="url(#'+k+'b)"/>'+
   '<path d="M11 66Q11 63 14 63H66Q69 63 69 66V82H11Z" fill="#6B3D22"/>'+
   '<rect x="9" y="82" width="62" height="7" rx="2" fill="#2E2A28"/>'+
   '<path d="M11 89H69V93Q69 95 67 95H13Q11 95 11 93Z" fill="'+c+'"/></g>'+
   '<path d="M28 13Q31 8 37 7" stroke="#F6D2A8" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".85"/><path d="M27 22Q33 27 44 28M30 28Q38 32 49 30" stroke="#7A4523" stroke-width="1" fill="none" opacity=".45"/>'+
   '<path d="M33.5 40H46.5M31 50H49" stroke="#5E361C" stroke-width="1.2" opacity=".6"/><circle cx="28" cy="60" r="1.3" fill="#7A5A1C"/><circle cx="52" cy="60" r="1.3" fill="#7A5A1C"/>'+
   '<path d="M15 66H65" stroke="#8C5634" stroke-width="2" stroke-linecap="round"/><path d="M18 73H62" stroke="#5A321B" stroke-width="1" opacity=".5"/>'+
   '<path d="M20 91.5H34M40 91.5H60" stroke="rgba(255,255,255,.35)" stroke-width="1.4" stroke-linecap="round"/><path d="M24 95V98.6M52 95V97.8" stroke="'+c+'" stroke-width="1.6" stroke-linecap="round"/></svg>'}
 /* baja sobre el lugar, presiona (ahí aparece la tinta), y se levanta */
 function press(host,el,c,w,cb){if(!el||!host)return;var hr=host.getBoundingClientRect(),r=el.getBoundingClientRect(),t=document.createElement("span");t.className="pv-stamper";t.innerHTML=stamperHTML(c);
  t.style.left=(r.left-hr.left+r.width/2)+"px";t.style.top=(r.top-hr.top+r.height/2+w*.1)+"px";t.style.width=w+"px";host.appendChild(t);
  var an=t.animate([{transform:"translate(-50%,-190%) rotate(-12deg)",opacity:0},{transform:"translate(-50%,-135%) rotate(4deg)",opacity:1,offset:.32},{transform:"translate(-50%,-100%) scale(1.04,.9)",offset:.52},{transform:"translate(-50%,-100%) scale(1.04,.9)",offset:.64},{transform:"translate(-50%,-150%) rotate(-6deg)",opacity:1,offset:.84},{transform:"translate(-40%,-200%) rotate(-14deg)",opacity:0}],{duration:820,easing:"cubic-bezier(.45,0,.35,1)"});
  setTimeout(function(){if(el.isConnected){cb&&cb();var th=document.createElement("i");th.className="pv-thump";th.style.left=(r.left-hr.left+r.width/2)+"px";th.style.top=(r.top-hr.top+r.height/2)+"px";th.style.setProperty("--c",c);host.appendChild(th);setTimeout(function(){th.remove()},600)}},430);an.onfinish=function(){t.remove()};setTimeout(function(){if(t.isConnected)t.remove()},1300)}
 function earn(i,from){
  var slot=$p('.pv-slot[data-i="'+i+'"]');dockUpd();slot=$p('.pv-slot[data-i="'+i+'"]');if(!slot)return;
  if(rm()||!from){sf("stamp");return}
  var a=from.getBoundingClientRect(),b=slot.getBoundingClientRect(),s=document.createElement("span");s.className="pv-flystamp";s.style.setProperty("--c",SC[i].c);s.innerHTML=stamperHTML(SC[i].c);
  var sz=64;s.style.cssText+=";left:"+(a.left+a.width/2-sz/2)+"px;top:"+(a.top+a.height/2-sz/2)+"px;width:"+sz+"px;height:"+sz+"px";document.body.appendChild(s);
  slot.classList.add("wait");
  var dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2)-sz*.42,k=Math.max(.7,b.width/sz);
  var an=s.animate([{transform:"translate(0,0) scale(.3) rotate(-30deg)",opacity:0},{transform:"translate(0,-30px) scale(1.2) rotate(8deg)",opacity:1,offset:.22},{transform:"translate("+dx*.55+"px,"+(dy*.5-70)+"px) scale(1) rotate(-8deg)",offset:.5},{transform:"translate("+dx+"px,"+(dy-34)+"px) scale("+k+") rotate(0)",offset:.72},{transform:"translate("+dx+"px,"+dy+"px) scale("+k*1.05+","+k*.88+")",offset:.86},{transform:"translate("+dx+"px,"+(dy-40)+"px) scale("+k+")",opacity:0}],{duration:1050,easing:"cubic-bezier(.4,0,.3,1)"});
  setTimeout(function(){slot.classList.remove("wait");slot.classList.remove("pop");void slot.offsetWidth;slot.classList.add("pop");sf("stamp");FX.buzz(14);FX.burst(slot,[SC[i].c,"#F6B53D","#FFFFFF"],14,.7);FX.rise(slot,"+1",SC[i].c)},900);
  sf("pop");
  an.onfinish=function(){s.remove()};
  setTimeout(function(){if(s.isConnected)s.remove();slot.classList.remove("wait")},1500)}

 /* ---------- cambiar de escena: pasan nubes por enfrente ---------- */
 function wipe(mid){
  var U=(typeof SPR!=="undefined"&&SPR.edgeU)||[];
  if(rm()||!U.length){mid();return}
  wiping=true;var w=document.createElement("div");w.className="pv-wipe";w.setAttribute("aria-hidden","true");var h="",W=innerWidth,H=innerHeight;
  for(var j=0;j<7;j++){var sz=Math.max(W,H)*(.7+Math.random()*.4),y=(j/6)*H-sz*.3+(Math.random()-.5)*80;
   h+='<i style="top:'+y.toFixed(0)+'px;width:'+sz.toFixed(0)+'px;height:'+(sz*.6).toFixed(0)+'px;background-image:url(\''+U[j%U.length]+'\');animation-delay:'+(j%3*40)+'ms"></i>'}
  w.innerHTML='<b></b>'+h;document.body.appendChild(w);
  setTimeout(function(){try{mid()}catch(e){console.error(e)}},380);
  setTimeout(function(){w.remove();wiping=false},1000)}

 function go(i,quick){
  if(MP&&MP.raf)cancelAnimationFrame(MP.raf);
  var first=cur<0;
  function draw(){cur=i;edDone=i<SC.length&&done(i);var sc=$p("#pvSc"),pv=$p("#pv");if(!sc)return;MP=null;
   pv.setAttribute("data-k",i<SC.length?SC[i].k:"fin");
   var av=$p(".pv-av"),arb=av&&av.querySelector(".rb");if(arb){if(i===3)arb.setAttribute("data-look",".pv-big");else arb.removeAttribute("data-look")}if(av&&!first&&!rm()){av.classList.remove("rise");void av.offsetWidth;av.classList.add("rise")}poStart();
   sc.innerHTML=scene(i);dockUpd();bind(i);
   var cd=sc.querySelector(".pv-card:not(.pv-card-f)");if(cd&&i<SC.length)cd.setAttribute("data-hoja","Hoja "+(i+1)+" de "+SC.length+" · "+SC[i].t);
   var f=sc.querySelector(".pv-focus");if(f&&!first)setTimeout(function(){try{f.focus({preventScroll:true})}catch(e){}},rm()?0:420);
   talkFor(i,first)}
  if(first||quick)draw();else wipe(draw);
 }
 function talkFor(i,first){var n=nk();
  if(i===0)return first?null:talk(n?"¿Cambiamos tu nombre?":"¿Cómo te llamo?","idle","look");
  if(i===1)return talk(n?"¡Despegamos, "+n+"! ¿Dónde vives? Toca tu estado.":"¿Dónde vives? Toca tu estado.","happy","look");
  if(i===2)return talk("¿En qué parada del camino vas?","think","look");
  if(i===3)return talk("A ver… ¿cuántos años tienes? Desliza los números.","curious","tilt");
  if(i===4)return talk("¿Dónde te ves estudiando? Planta tu bandera.","happy","look");
  return talk(ready()?"¡Mira tu pasaporte!":"Nos falta poquito.",ready()?"happy":"think",ready()?"jump":null)}
 /* al contestar algo nuevo pasa sola a lo que falta; al CAMBIAR algo que ya tenías se queda en su página
    (antes te mandaba al pasaporte completo cada vez) y Rumbo avisa que quedó guardado */
 function advance(from,d){var n=nextOpen(from);
  if(edDone){setTimeout(function(){if(cur!==from||closing)return;savedNote(from)},rm()?150:Math.min(d||900,700));return}
  setTimeout(function(){if(cur===from&&!closing)go(n)},rm()?200:(d||900))}
 function savedNote(from){talk(["¡Listo, cambiado!","Quedó guardado.","¡Hecho! Ya lo cambié."][Math.floor(Math.random()*3)],"happy","nod");
  var sc=$p("#pvSc");if(!sc||sc.querySelector(".pv-saved"))return;var b=document.createElement("div");b.className="pv-saved";b.setAttribute("role","status");
  b.innerHTML='<span>Guardado</span><button type="button" class="pv-saved-go">Ver mi pasaporte'+ARW+'</button>';sc.appendChild(b);
  b.querySelector("button").onclick=function(){go(SC.length)}}

 /* ---------- escenas ---------- */
 function scene(i){
  if(i>=SC.length)return finale();var k=SC[i].k;
  if(k==="n")return '<section class="pv-s pv-cover-s" aria-labelledby="pvQ"><div class="pv-book" id="pvBook"><div class="pv-cover">'+vlogo("pv-emb",1)+''+
   '<b class="pv-ct">Pasaporte</b><small>de explorador · Vocatlas</small><span class="pv-gold" id="pvGold">'+esc(nk()||"")+'</span></div></div>'+
   '<div class="pv-card pv-card-n"><h2 class="pv-q" id="pvQ">¿Cómo te llamo?</h2><label class="sr" for="pgNick">Tu nombre o apodo</label>'+
   '<input id="pgNick" class="pv-in pv-focus" type="text" maxlength="20" autocomplete="nickname" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="Escribe tu nombre o apodo" value="'+esc(S.nick||"")+'">'+
   '<p class="pv-err" id="pgErr" aria-live="polite"></p><button type="button" class="pv-go" id="pvGo">Ese soy yo'+ARW+'</button></div></section>';
  if(k==="e"||k==="v")return mapScene(k);
  if(k==="g")return '<section class="pv-s pv-road-s" aria-labelledby="pvQ"><h2 class="pv-q pv-qt pv-focus" id="pvQ" tabindex="-1">¿En qué grado vas?</h2>'+
   '<div class="pv-road" id="pvRoad" role="radiogroup" aria-labelledby="pvQ"><svg class="pv-path" id="pvPath" aria-hidden="true"></svg>'+
   GRADES.map(function(g,n){return '<button type="button" role="radio" class="pv-stop" data-g="'+g[0]+'" data-n="'+n+'" aria-checked="'+(S.grado===g[0])+'" style="--n:'+n+'"><i class="pv-dot"><b>'+(n+1)+'</b></i><span><small>'+g[2]+'</small>'+g[1]+'</span></button>'}).join("")+
   '<span class="pv-hop" id="pvHop" aria-hidden="true">'+(typeof rumboEl==="function"?rumboEl("happy"):'')+'</span></div>'+
   '<button type="button" class="pv-link" data-g="otro" aria-pressed="'+(S.grado==="otro")+'">Otro grado</button></section>';
  if(k==="a")return '<section class="pv-s pv-age-s" aria-labelledby="pvQ"><h2 class="pv-q pv-qt pv-focus" id="pvQ" tabindex="-1">¿Cuántos años tienes?</h2>'+
   '<div class="pv-big" aria-hidden="true"><b id="pvAgeBig">'+(typeof S.edad==="number"?(S.edad>=22?"22+":S.edad):"15")+'</b><small>años</small></div><p class="pv-cap" id="pvAgeCap" aria-hidden="true">'+ageCap(typeof S.edad==="number"?S.edad:15)+'</p>'+
   '<div class="pv-rib-w"><div class="pv-rib" id="pvRib" tabindex="0" role="spinbutton" aria-labelledby="pvQ" aria-valuemin="12" aria-valuemax="22"><i class="pv-rpad"></i>'+AGES.map(function(n){return '<span class="pv-ri" data-a="'+n+'">'+(n===22?'22+':n)+'</span>'}).join("")+'<i class="pv-rpad"></i></div><i class="pv-lens" aria-hidden="true"></i></div>'+
   '<div class="pv-card pv-card-a"><button type="button" class="pv-go" id="pvGo">Esa es mi edad'+ARW+'</button><button type="button" class="pv-link" id="pgNoAge" aria-pressed="'+(S.edad==="no")+'">Prefiero no decirlo</button></div></section>';
  return finale();
 }
 var ARW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';

 /* ---------- el mapa gigante ---------- */
 function geo(){return typeof CAT!=="undefined"&&CAT.mx?CAT.mx:null}
 function nb(){return typeof CAT!=="undefined"&&CAT.mxv?CAT.mxv:null}
 var STC=["#9BD585","#A8DB8D","#8DCB7B","#B2DE94","#94D07F","#A2D689"];
 function mapScene(k){var G=geo(),V=nb();if(!G)return '<section class="pv-s"><p>Sin mapa.</p></section>';
  var box=V?V.box:[0,0,G.w,G.h],live=k==="e";
  var ct=V?Object.keys(V.p).map(function(c){return '<path class="pv-ctry" data-c="'+c+'" d="'+V.p[c].d+'"/>'}).join(""):'';
  var st=Object.keys(G.e).map(function(id,n){return '<path class="pv-st'+(edoOk(id)?' ok':'')+'" data-id="'+id+'" style="--f:'+STC[(id.charCodeAt(0)+id.charCodeAt(1)+id.charCodeAt(2))%STC.length]+'" d="'+G.e[id].d+'"/>'}).join("");
  var cst=Object.keys(G.e).map(function(id){return '<path d="'+G.e[id].d+'"/>'}).join("");
  var sn=Object.keys(G.e).map(function(id){var e=edoById(id),c=G.e[id].c;return e?'<text class="pv-sn" data-id="'+id+'" x="'+c[0]+'" y="'+c[1]+'">'+esc(id==="CMX"?"CDMX":e.n)+'</text>':''}).join("");
  var lb=V?Object.keys(V.p).map(function(c){var p=V.p[c],o=LBO[c]||[0,0];return '<text class="pv-cn'+(c==="USA"?' big':/^(GTM|CUB)$/.test(c)?'':' sm')+'" x="'+(p.c[0]+o[0])+'" y="'+(p.c[1]+o[1])+'">'+p.n+'</text>'}).join("")+V.mar.map(function(m){return '<text class="pv-sea" x="'+m[1]+'" y="'+m[2]+'">'+m[0]+'</text>'}).join(""):'';
  return '<section class="pv-s pv-map-s" data-mode="'+k+'" aria-labelledby="pvQ"><div class="pv-map" id="pvMap"><svg class="pv-svg" id="pvSvg" viewBox="'+box.join(" ")+'" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+
   '<defs><pattern id="pvWave" width="34" height="16" patternUnits="userSpaceOnUse"><path d="M2 9c4-4 8-4 12 0s8 4 12 0" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.6" stroke-linecap="round"/></pattern>'+
   '<filter id="pvSh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#0B3B5A" flood-opacity=".45"/></filter></defs>'+
   '<rect class="pv-sea-r" x="'+box[0]+'" y="'+box[1]+'" width="'+box[2]+'" height="'+box[3]+'"/><rect x="'+box[0]+'" y="'+box[1]+'" width="'+box[2]+'" height="'+box[3]+'" fill="url(#pvWave)"/>'+
   '<g class="pv-cts">'+ct+'</g><g class="pv-cst" aria-hidden="true">'+cst+'</g><g class="pv-dep" aria-hidden="true">'+cst+'</g><g class="pv-sts" id="pvSts">'+st+'</g><g class="pv-sns">'+sn+'</g><g class="pv-lbs">'+lb+'</g></svg>'+
   '<div class="pv-ov" id="pvOv"></div></div>'+
   (live?'<div class="pv-card pv-card-m"><h2 class="pv-q pv-focus" id="pvQ" tabindex="-1">¿Dónde vives?</h2><p class="pv-pick" id="pvPick" aria-live="polite">'+(S.edo?pickLine(S.edo):'Toca tu estado en el mapa, o búscalo.')+'</p>'+
    '<div class="pv-find"><label class="sr" for="mxQ">Busca tu estado</label><input id="mxQ" class="pv-in pv-sm" type="search" placeholder="Busca tu estado" autocomplete="off" aria-controls="mxL"><div class="pv-res" id="mxL" role="group" aria-label="Estados"></div></div>'+
    '<div class="pv-row"><button type="button" class="pv-link" id="pgAbroad" aria-pressed="'+(S.edo===EDO_NONE)+'">Vivo fuera de México</button><button type="button" class="pv-go pv-go-s" id="pvGo"'+(S.edo?'':' hidden')+'>Seguir'+ARW+'</button></div><small class="pv-cred">Mapa: Natural Earth</small></div>'
   :'<div class="pv-card pv-card-m"><h2 class="pv-q pv-focus" id="pvQ" tabindex="-1">¿Dónde te gustaría estudiar?</h2><p class="pv-pick">Por ahora tengo escuelas en estos dos. Planta tu bandera en uno o en los dos.</p>'+
    '<div class="pv-flags" role="group" aria-labelledby="pvQ">'+EDO2.map(function(e){return '<button type="button" class="pv-fb" data-go="'+e.id+'" aria-pressed="'+((S.edoGo||[]).indexOf(e.id)>-1)+'" style="--fc:'+FLAG[e.id]+'"><i aria-hidden="true"></i>'+(e.id==="CMX"?"CDMX":e.n)+'</button>'}).join("")+'</div>'+
    '<div class="pv-row"><span></span><button type="button" class="pv-go pv-go-s" id="pvGo">'+((S.edoGo||[]).length?'Listo':'Después')+ARW+'</button></div><small class="pv-cred">Mapa: Natural Earth</small></div>')+
  '</section>'}
 var LBO={BLZ:[34,-6],HTI:[-26,-24],DOM:[30,22],GTM:[-10,18],SLV:[-30,22],HND:[10,-8],CYM:[0,-14],JAM:[0,16],BHS:[0,-6]};
 function pickLine(id){if(id===EDO_NONE)return '<b>Fuera de México</b> · Igual te acompaño.';var e=edoById(id);if(!e)return '';return '<b>📍 '+esc(e.n)+'</b> · '+(edoOk(id)?'Ahí tengo escuelas.':'Pronto tendré escuelas ahí.')}

 function mapMount(k){
  var G=geo(),V=nb(),svg=$p("#pvSvg"),el=$p("#pvMap");if(!svg)return;
  var box=V?V.box:[0,0,G.w,G.h];
  MP={el:el,svg:svg,ov:$p("#pvOv"),box:box,vb:null,raf:0,k:k,pins:{}};
  var home=k==="v"?fitBox(regionGo(),1):fitBox([-160,-300,1260,900],1);
  if(k==="e"&&S.edo&&G.e[S.edo]){home=fitBox(grow(G.e[S.edo].b,3.2),1);lift(S.edo)}
  setVB(home);MP.home=home;
  if(k==="e"&&S.edo&&G.e[S.edo]){pin(S.edo,true);MP.last=S.edo}
  if(k==="v"){EDO2.forEach(function(e){beacon(e.id);if((S.edoGo||[]).indexOf(e.id)>-1)flag(e.id,true,true)})}
  /* arrastrar, pellizcar, rueda; tocar = elegir */
  var P={},down=null,moved=0;
  svg.addEventListener("pointerdown",function(e){svg.setPointerCapture(e.pointerId);P[e.pointerId]=[e.clientX,e.clientY];if(Object.keys(P).length===1){down=[e.clientX,e.clientY];moved=0}cancelAnimationFrame(MP.raf)});
  svg.addEventListener("pointermove",function(e){if(!P[e.pointerId])return;var ids=Object.keys(P),o=P[e.pointerId];
   if(ids.length===1){var dx=e.clientX-o[0],dy=e.clientY-o[1];moved+=Math.abs(dx)+Math.abs(dy);if(moved>6)pan(dx,dy)}
   else if(ids.length===2){var other=P[ids[0]==e.pointerId?ids[1]:ids[0]],d0=Math.hypot(o[0]-other[0],o[1]-other[1]),d1=Math.hypot(e.clientX-other[0],e.clientY-other[1]);if(d0>0)zoomAt((e.clientX+other[0])/2,(e.clientY+other[1])/2,d0/d1);moved=99}
   P[e.pointerId]=[e.clientX,e.clientY]});
  function up(e){var was=!!P[e.pointerId];delete P[e.pointerId];if(was&&!Object.keys(P).length&&moved<=6&&down)tap(e);if(!Object.keys(P).length)down=null}
  svg.addEventListener("pointerup",up);svg.addEventListener("pointercancel",function(e){delete P[e.pointerId]});
  svg.addEventListener("wheel",function(e){e.preventDefault();zoomAt(e.clientX,e.clientY,Math.exp(e.deltaY*.0018))},{passive:false});
  if(typeof ResizeObserver!=="undefined"){MP.ro=new ResizeObserver(function(){place()});MP.ro.observe(el)}
 }
 function grow(b,f){var cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,w=Math.max(70,(b[2]-b[0]))*f,h=Math.max(70,(b[3]-b[1]))*f;return [cx-w/2,cy-h/2,cx+w/2,cy+h/2]}
 function regionGo(){var G=geo();return grow([Math.min(G.e.MEX.b[0],G.e.MOR.b[0]),Math.min(G.e.MEX.b[1],G.e.CMX.b[1]),Math.max(G.e.MEX.b[2],G.e.MOR.b[2]),Math.max(G.e.MOR.b[3],G.e.CMX.b[3])],4)}
 /* caja del mundo → viewBox con el aspecto de la pantalla (la tarjeta de abajo tapa una parte: el centro sube) */
 function fitBox(b,pad){var r=MP.el.getBoundingClientRect(),A=(r.width||360)/(r.height||640),w=(b[2]-b[0])*pad,h=(b[3]-b[1])*pad,cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;
  if(w/h<A)w=h*A;else h=w/A;var lift=h*(MP.el.clientWidth<900?.2:0);return clampVB([cx-w/2,cy-h/2+lift,w,h])}
 function clampVB(v){var B=MP.box,w=Math.min(v[2],B[2]),h=v[3]*(w/v[2]);if(h>B[3]){h=B[3];w=v[2]*(h/v[3])}
  var x=Math.max(B[0],Math.min(B[0]+B[2]-w,v[0]+(v[2]-w)/2)),y=Math.max(B[1],Math.min(B[1]+B[3]-h,v[1]+(v[3]-h)/2));return [x,y,w,h]}
 function setVB(v){MP.vb=v;MP.svg.setAttribute("viewBox",v.map(function(x){return x.toFixed(1)}).join(" "));
  var kk=v[2]/Math.max(1,MP.el.clientWidth);MP.svg.style.setProperty("--k",kk.toFixed(3));MP.el.classList.toggle("far",kk>1.6);MP.el.classList.toggle("near",kk<.75);place()}
 function sc(){return MP.el.clientWidth/MP.vb[2]}
 function pan(dx,dy){var s=sc();setVB(clampVB([MP.vb[0]-dx/s,MP.vb[1]-dy/s,MP.vb[2],MP.vb[3]]))}
 function zoomAt(px,py,f){var r=MP.el.getBoundingClientRect(),s=sc(),wx=MP.vb[0]+(px-r.left)/s,wy=MP.vb[1]+(py-r.top)/s,w=Math.max(60,Math.min(MP.box[2],MP.vb[2]*f)),h=MP.vb[3]*(w/MP.vb[2]);
  setVB(clampVB([wx-(px-r.left)/s*(w/MP.vb[2]),wy-(py-r.top)/s*(w/MP.vb[2]),w,h]))}
 function camTo(v,cb,D){var a=MP.vb.slice();if(rm()){setVB(v);cb&&cb();return}cancelAnimationFrame(MP.raf);var t0=performance.now(),m=MP;D=D||900;
  (function f(now){if(MP!==m)return;var t=Math.min(1,(now-t0)/D),e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;setVB(a.map(function(x,i){return x+(v[i]-x)*e}));if(t<1)MP.raf=requestAnimationFrame(f);else cb&&cb()})(t0)}
 function toScr(x,y){var s=sc();return [(x-MP.vb[0])*s,(y-MP.vb[1])*s]}
 function place(){if(!MP)return;var G=geo();each(MP.ov.children,function(c){var id=c.getAttribute("data-id");if(!id||!G.e[id])return;var p=toScr(G.e[id].c[0],G.e[id].c[1]);c.style.transform="translate("+p[0].toFixed(1)+"px,"+p[1].toFixed(1)+"px)"})}
 function tap(e){var G=geo(),s=sc(),r=MP.el.getBoundingClientRect(),wx=MP.vb[0]+(e.clientX-r.left)/s,wy=MP.vb[1]+(e.clientY-r.top)/s,R=24/s,best=null,bd=1e9;
  EDO2.forEach(function(x){var c=G.e[x.id].c,d=Math.hypot(wx-c[0],wy-c[1]);if(d<R&&d<bd){bd=d;best=x.id}});
  var t=document.elementFromPoint(e.clientX,e.clientY),id=best||(t&&t.getAttribute&&t.getAttribute("data-id"));
  if(id&&G.e[id]){if(MP.k==="e")pickEdo(id,e);else if(edoOk(id))toggleGo(id,e);return}
  var c=t&&t.getAttribute&&t.getAttribute("data-c");if(c&&MP.k==="e"){var ab=$p("#pgAbroad");talk((nb().p[c]||{}).n?"¿"+nb().p[c].n+"? Si vives fuera de México, toca «Vivo fuera de México».":"","think","tilt")}}
 function lift(id){each(document.querySelectorAll(".pv-sn.on"),function(t){t.classList.remove("on")});var tn=document.querySelector('.pv-sn[data-id="'+id+'"]');if(tn)tn.classList.add("on");var g=$p("#pvSts");if(!g)return;each(g.querySelectorAll(".pv-st.on"),function(p){p.classList.remove("on")});var p=g.querySelector('[data-id="'+id+'"]');if(!p)return;g.appendChild(p);p.classList.add("on");MP.el.classList.add("pick")}
 function pin(id,still){var o=MP.ov.querySelector(".pv-pin");if(!o){o=document.createElement("span");o.className="pv-pin";o.innerHTML='<i><svg viewBox="0 0 32 44"><path d="M16 43C16 43 3 27 3 16a13 13 0 0 1 26 0c0 11-13 27-13 27Z"/><circle cx="16" cy="16" r="5.2"/></svg></i><b class="pv-tag"></b>';MP.ov.appendChild(o)}
  o.setAttribute("data-id",id);var e=edoById(id);o.querySelector(".pv-tag").textContent=e?(id==="CMX"?"CDMX":e.n):"";place();
  if(!still&&!rm()){o.classList.remove("drop");void o.offsetWidth;o.classList.add("drop")}}
 /* la avioneta: vuela desde donde estabas (o desde la orilla) hasta el estado nuevo, dejando una estela punteada */
 var PLN='<svg viewBox="-20 -20 40 40" aria-hidden="true"><path d="M17 0c0-1.5-1.3-2.4-2.8-2.4H6.4L-3.6-15.5h-4.2L-3.2-2.4h-8.6l-3.4-4.2h-3.2l2.3 6.6-2.3 6.6h3.2l3.4-4.2h8.6L-7.8 15.5h4.2L6.4 2.4h7.8C15.7 2.4 17 1.5 17 0Z" fill="#fff" stroke="#14396A" stroke-width="1.8" stroke-linejoin="round"/><path d="M-3.2-2.4L-1 0l-2.2 2.4M6.4-2.4L8 0 6.4 2.4" fill="none" stroke="#2F80ED" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 function plane(id,cb){if(rm()||!MP){cb&&cb();return}var G=geo(),to=toScr(G.e[id].c[0],G.e[id].c[1]),W=MP.el.clientWidth,H=MP.el.clientHeight,from;
  if(MP.last&&MP.last!==id&&G.e[MP.last]){from=toScr(G.e[MP.last].c[0],G.e[MP.last].c[1]);from=[Math.max(-60,Math.min(W+60,from[0])),Math.max(-60,Math.min(H+60,from[1]))]}else from=[-50,Math.min(H*.7,to[1]+H*.12)];
  to=[to[0],to[1]-34];if(Math.hypot(to[0]-from[0],to[1]-from[1])<170)from=[-50,Math.min(H*.7,to[1]+H*.12)];var d=Math.hypot(to[0]-from[0],to[1]-from[1]);
  var c=[(from[0]+to[0])/2,Math.max(150,(from[1]+to[1])/2-Math.min(120,d*.3))],m=MP;
  var tr=document.createElementNS("http://www.w3.org/2000/svg","svg");tr.setAttribute("class","pv-trail");tr.setAttribute("width",W);tr.setAttribute("height",H);
  tr.innerHTML='<path/>';MP.ov.appendChild(tr);var path=tr.firstChild;
  var pl=document.createElement("span");pl.className="pv-plane";pl.innerHTML=PLN;MP.ov.appendChild(pl);
  var t0=performance.now(),D=Math.min(1500,800+d*1.3);sf("whoosh");
  function B(u,i){return (1-u)*(1-u)*from[i]+2*(1-u)*u*c[i]+u*u*to[i]}
  (function f(now){if(MP!==m||!pl.isConnected){tr.remove();pl.remove();return}var t=Math.min(1,(now-t0)/D),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,
   x=B(e,0),y=B(e,1),dx=2*(1-e)*(c[0]-from[0])+2*e*(to[0]-c[0]),dy=2*(1-e)*(c[1]-from[1])+2*e*(to[1]-c[1]),a=Math.atan2(dy,dx)*180/Math.PI,s=1+.35*Math.sin(Math.PI*e),
   q1=[from[0]+(c[0]-from[0])*e,from[1]+(c[1]-from[1])*e];
   path.setAttribute("d","M"+from[0].toFixed(1)+" "+from[1].toFixed(1)+"Q"+q1[0].toFixed(1)+" "+q1[1].toFixed(1)+" "+x.toFixed(1)+" "+y.toFixed(1));
   pl.style.transform="translate("+x.toFixed(1)+"px,"+y.toFixed(1)+"px) rotate("+(t<1?a:0).toFixed(1)+"deg) scale("+s.toFixed(3)+")";
   if(t<1)requestAnimationFrame(f);else{pl.classList.add("land");tr.classList.add("out");cb&&cb();setTimeout(function(){pl.remove();tr.remove()},900)}})(t0)}
 function pickEdo(id,ev){
  if(busy)return;var G=geo(),e=edoById(id);if(!e||!G.e[id])return;busy=true;var first=!S.edo;
  S.edo=id;save();
  mark(".pv-r","aria-pressed",function(b){return b.getAttribute("data-id")===id});var ab=$p("#pgAbroad");if(ab)ab.setAttribute("aria-pressed","false");
  lift(id);sf("tap");
  camTo(fitBox(grow(G.e[id].b,3.2),1),function(){plane(id,function(){pin(id);if(MP)MP.last=id;sf("pop");FX.buzz(10)});
   var pk=$p("#pvPick");if(pk){pk.innerHTML=pickLine(id);FX.bump(pk,"pv-new")}var g=$p("#pvGo");if(g)g.hidden=false;
   talk(edoOk(id)?"¡"+(id==="CMX"?"La CDMX":e.n)+"! Ahí tengo escuelas para ti.":"¡"+e.n+"! Todavía no tengo escuelas ahí, pero ya vienen.","happy","jump");
   setTimeout(function(){earn(1,MP&&MP.ov.querySelector(".pv-pin"));busy=false},rm()?0:1600)},1000)}
 function beacon(id){var b=document.createElement("button");b.type="button";b.className="pv-beacon";b.setAttribute("data-id",id);b.style.setProperty("--fc",FLAG[id]);b.setAttribute("aria-label",(id==="CMX"?"CDMX":"Morelos"));
  b.innerHTML='<i></i><span>'+(id==="CMX"?"CDMX":"Morelos")+'</span>';b.onclick=function(e){toggleGo(id,e)};MP.ov.appendChild(b);place()}
 function flag(id,on,still){var f=MP.ov.querySelector('.pv-flag[data-id="'+id+'"]');
  if(on){if(!f){f=document.createElement("span");f.className="pv-flag";f.setAttribute("data-id",id);f.style.setProperty("--fc",FLAG[id]);f.innerHTML='<svg viewBox="0 0 40 56" aria-hidden="true"><path class="pole" d="M6 54V4"/><path class="cloth" d="M7 5h28l-7 9 7 9H7Z"/></svg>';MP.ov.appendChild(f);place()}
   if(!still&&!rm()){f.classList.remove("plant");void f.offsetWidth;f.classList.add("plant")}}
  else if(f){if(rm())f.remove();else{f.classList.add("pull");setTimeout(function(){f.remove()},300)}}}
 function toggleGo(id,ev){if(!edoOk(id))return;var g=(S.edoGo||[]).slice(),i=g.indexOf(id),had=g.length>0;if(i>-1)g.splice(i,1);else g.push(id);S.edoGo=g;save();
  var on=i<0;flag(id,on);mark('.pv-fb[data-go="'+id+'"]',"aria-pressed",function(){return on});
  var b=$p("#pvGo");if(b)b.firstChild.nodeValue=g.length?"Listo":"Después";
  if(on){sf("pop");FX.buzz(10);var f=MP.ov.querySelector('.pv-flag[data-id="'+id+'"]');if(f)setTimeout(function(){FX.burst(f,[FLAG[id],"#F6B53D","#FFFFFF"],16,.8)},rm()?0:300);
   talk((id==="CMX"?"¡CDMX":"¡Morelos")+", bandera plantada!","happy","jump");if(!had)setTimeout(function(){earn(4,f)},rm()?0:500)}
  else{talk("Bandera quitada.","idle");dockUpd()}}
 function listFill(q){var L=$p("#mxL");if(!L)return;if(!q){L.innerHTML="";return}var r=edoSearch(q).slice(0,5);
  L.innerHTML=r.map(function(e){return '<button type="button" class="pv-r" data-id="'+e.id+'" aria-pressed="'+(S.edo===e.id)+'">'+esc(e.n)+(edoOk(e.id)?'<small>con escuelas</small>':'')+'</button>'}).join("")||'<p class="pv-none">No encontré ese estado.</p>';
  each(L.querySelectorAll("[data-id]"),function(b){b.onclick=function(){var q2=$p("#mxQ");if(q2){q2.value="";q2.blur()}L.innerHTML="";pickEdo(b.getAttribute("data-id"))}})}
 function mark(sel,attr,val){each(document.querySelectorAll(sel),function(b){b.setAttribute(attr,String(val(b)))})}

 /* ---------- camino de grados: Rumbo salta a tu parada ---------- */
 function road(){var R=$p("#pvRoad"),svg=$p("#pvPath");if(!R||!svg)return;var r=R.getBoundingClientRect(),pts=[];
  each(R.querySelectorAll(".pv-stop .pv-dot"),function(d){var b=d.getBoundingClientRect();pts.push([b.left-r.left+b.width/2,b.top-r.top+b.height/2])});
  svg.setAttribute("viewBox","0 0 "+r.width.toFixed(0)+" "+r.height.toFixed(0));var dd="M"+pts[0][0]+" "+pts[0][1];
  for(var i=1;i<pts.length;i++){var a=pts[i-1],b=pts[i],my=(a[1]+b[1])/2;dd+=" C"+a[0]+" "+my+" "+b[0]+" "+my+" "+b[0]+" "+b[1]}
  svg.innerHTML='<path class="pv-pth-b" d="'+dd+'"/><path class="pv-pth" d="'+dd+'"/>';
  var hop=$p("#pvHop"),cur2=R.querySelector('.pv-stop[aria-checked="true"]');if(hop){if(cur2){hopTo(cur2,true);hop.classList.add("on")}else hop.classList.remove("on")}}
 function hopTo(stop,still){var R=$p("#pvRoad"),hop=$p("#pvHop");if(!R||!hop)return;var r=R.getBoundingClientRect(),d=stop.querySelector(".pv-dot").getBoundingClientRect(),x=d.left-r.left+d.width/2-26,y=d.top-r.top-50;
  var from=hop.style.transform;hop.classList.add("on");hop.style.transform="translate("+x.toFixed(0)+"px,"+y.toFixed(0)+"px)";
  if(!still&&!rm()&&from)hop.animate([{transform:from},{transform:"translate("+x.toFixed(0)+"px,"+(y-70).toFixed(0)+"px)",offset:.5},{transform:"translate("+x.toFixed(0)+"px,"+y.toFixed(0)+"px)"}],{duration:520,easing:"cubic-bezier(.3,.7,.4,1)"})}
 function pickGrado(b){if(busy)return;var g=b.getAttribute("data-g"),had=!!S.grado;busy=true;S.grado=g;save();
  mark(".pv-stop","aria-checked",function(o){return o===b});mark('.pv-link[data-g]',"aria-pressed",function(){return g==="otro"});
  if(b.classList.contains("pv-stop")){hopTo(b);var dot=b.querySelector(".pv-dot");setTimeout(function(){b.classList.remove("ping");void b.offsetWidth;b.classList.add("ping");FX.burst(dot,["#2E9E62","#F6B53D","#FFFFFF"],14,.7)},rm()?0:380)}
  sf("pop");FX.buzz(10);talk(typeof GMSG!=="undefined"&&GMSG[g]?GMSG[g]:"Anotado.","happy","jump");
  setTimeout(function(){earn(2,b.querySelector(".pv-dot")||b);busy=false;advance(2,1300)},rm()?0:560)}

 /* ---------- cinta de edad ---------- */
 var RW=76;
 /* una pista corta según la edad, para que el número diga algo */
 function ageCap(a){return a<=14?"Edad de secundaria":a<=17?"Edad de prepa":a<=21?"Edad de universidad":"Nunca es tarde para estudiar"}
 function ribbon(){var w=$p("#pvRib");if(!w)return;var items=[].slice.call(w.querySelectorAll(".pv-ri")),last=-1,raf=0,big=$p("#pvAgeBig");
  function idx(){return Math.max(0,Math.min(AGES.length-1,Math.round(w.scrollLeft/RW)))}
  function paint(){raf=0;var c=w.scrollLeft/RW;items.forEach(function(it,n){var d=Math.abs(n-c),a=Math.min(1,d/3);it.style.transform="scale("+(1.35-a*.6).toFixed(3)+")";it.style.opacity=(1-a*.7).toFixed(2)});
   var i=idx();if(i!==last){if(last>-1){sf("tap");FX.buzz(4)}last=i;big.textContent=AGES[i]===22?"22+":AGES[i];if(!rm()){big.classList.remove("tick");void big.offsetWidth;big.classList.add("tick")}
    var cap=$p("#pvAgeCap");if(cap)cap.textContent=ageCap(AGES[i]);
    if(last>-1&&!rm()){var av=$p(".pv-av");if(av){av.classList.remove("nod");void av.offsetWidth;av.classList.add("nod")}}
    w.setAttribute("aria-valuenow",AGES[i]);w.setAttribute("aria-valuetext",AGES[i]===22?"22 años o más":AGES[i]+" años")}}
  w.addEventListener("scroll",function(){if(!raf)raf=requestAnimationFrame(paint)},{passive:true});
  function to(i,sm){i=Math.max(0,Math.min(AGES.length-1,i));w.scrollTo({left:i*RW,behavior:sm&&!rm()?"smooth":"auto"})}
  w.addEventListener("keydown",function(e){var m={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key];if(m){e.preventDefault();to(idx()+m,true)}else if(e.key==="Enter"){e.preventDefault();ageOk()}});
  items.forEach(function(it,n){it.onclick=function(){to(n,true)}});
  var st=typeof S.edad==="number"?AGES.indexOf(Math.min(22,S.edad)):3;requestAnimationFrame(function(){to(st<0?3:st,false);paint()});
  ribbon.val=function(){return AGES[idx()]}}
 function ageOk(){if(busy)return;var a=ribbon.val?ribbon.val():15;S.edad=a;save();busy=true;var big=$p("#pvAgeBig");
  if(!rm()&&big){big.classList.remove("stamp");void big.offsetWidth;big.classList.add("stamp")}sf("ok");
  talk(a<=14?"¡Empiezas temprano, qué bien!":a<=17?"¡Buena edad para explorar!":"¡Nunca es tarde para elegir bien!","happy","jump");
  setTimeout(function(){earn(3,big);busy=false;advance(3,1100)},rm()?0:420)}

 /* ---------- final: el pasaporte abierto con todos los sellos ---------- */
 /* tu rango de explorador: se explica aquí, al crear el pasaporte, para que el de Yo no sea un misterio */
 function rankBox(){if(typeof PF_RANKS==="undefined"||typeof pfLessons!=="function")return "";var n=pfLessons(),r=pfRank(n);
  return '<div class="pv-rank"><span class="pv-rk-b">'+ICO_STAR+'</span><div class="pv-rk-t"><b>'+r.n+'</b><small>'+(r.next?'Tu rango sube con cada lección. Te '+(r.left===1?'falta 1':'faltan '+r.left)+' para '+r.next+'.':'Llegaste al rango más alto.')+'</small>'+
   '<i class="pv-rk-bar" role="progressbar" aria-label="Avance a '+(r.next||r.n)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(r.p*100)+'"><i style="--p:'+r.p.toFixed(3)+'"></i></i></div></div>'}
 var ICO_STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9Z" fill="currentColor"/></svg>';

 /* sellos de tinta: cada uno con su forma, su color y lo que contestaste; un filtro de ruido les da el borde gastado */
 var INK=["#2A5DB0","#17807A","#2E7D4F","#A23B72","#6E46B5"],SEAL="#C2334D";
 var POS=[[4,5,41,-7],[58,3,31,9],[7,39,44,-4],[63,37,26,10],[3,71,40,-6]];
 function up(t){return String(t||"").toUpperCase()}
 function hoy(){var d=new Date();return d.getDate()+" "+["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"][d.getMonth()]+" "+d.getFullYear()}
 /* texto que no se sale del sello: si es largo se aprieta */
 function tx(x,y,t,fs,max,w,ex){var len=String(t).length*fs*.62,fit=len>max?' textLength="'+max+'" lengthAdjust="spacingAndGlyphs"':'';
  return '<text x="'+x+'" y="'+y+'" font-size="'+fs+'" font-weight="'+(w||800)+'" text-anchor="middle"'+fit+(ex||'')+'>'+esc(t)+'</text>'}
 var PLANE='<path d="M21 12c0-.8-.7-1.4-1.5-1.4H15L10 3H8l2.5 7.6H6L4.5 8.6H3l1 3.4-1 3.4h1.5L6 13.4h4.5L8 21h2l5-7.6h4.5c.8 0 1.5-.6 1.5-1.4z"/>';
 function stampSVG(i){var c=INK[i],v,g;
  if(i===0){v=up(nk());g='<svg viewBox="0 0 140 92"><g filter="url(#pvInkF)" fill="none" stroke="'+c+'"><rect x="4" y="4" width="132" height="84" rx="9" stroke-width="3.6"/><rect x="10.5" y="10.5" width="119" height="71" rx="5" stroke-width="1.3"/><line x1="24" x2="116" y1="64" y2="64" stroke-width="1.2"/></g>'+
   '<g filter="url(#pvInkF)" fill="'+c+'">'+tx(70,27,"A BORDO · VOCATLAS",9,100,800,' letter-spacing="1"')+tx(70,55,v,v.length>7?19:24,104,900)+tx(70,77,hoy(),9,90,800,' letter-spacing="1"')+'</g></svg>'}
  else if(i===1){v=up(edoTxt());var ring="VIVE EN ✦ "+v+" ✦ ";if(ring.length<22)ring+=ring;g='<svg viewBox="0 0 120 120"><defs><path id="pvRingP" d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1-90 0"/></defs><g filter="url(#pvInkF)" fill="none" stroke="'+c+'"><circle cx="60" cy="60" r="56" stroke-width="3.6"/><circle cx="60" cy="60" r="35" stroke-width="1.4"/></g>'+
   '<g filter="url(#pvInkF)" fill="'+c+'"><text font-size="'+(ring.length>34?9:11)+'" font-weight="900"><textPath href="#pvRingP" startOffset="0" textLength="276" lengthAdjust="'+(ring.length>40?'spacingAndGlyphs':'spacing')+'">'+esc(ring)+'</textPath></text>'+
   '<g transform="translate(43 38) scale(1.45)" fill="none" stroke="'+c+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+SC[1].ic+'</g>'+tx(60,82,"MX",9,40,900,' letter-spacing="2"')+'</g></svg>'}
  else if(i===2){v=up(gradoTxt());g='<svg viewBox="0 0 150 96"><g filter="url(#pvInkF)" fill="none" stroke="'+c+'"><ellipse cx="75" cy="48" rx="71" ry="44" stroke-width="3.6"/><ellipse cx="75" cy="48" rx="62" ry="35" stroke-width="1.3"/></g>'+
   '<g filter="url(#pvInkF)" fill="'+c+'">'+tx(75,30,"GRADO",9.5,60,900,' letter-spacing="2"')+tx(75,56,v,v.length>10?14:17,104,900)+tx(75,73,"★ ★ ★",8,40,700)+'</g></svg>'}
  else if(i===3){var e=S.edad;g='<svg viewBox="0 0 120 112"><g filter="url(#pvInkF)" fill="none" stroke="'+c+'"><path d="M20 4h80l16 16v72l-16 16H20L4 92V20Z" stroke-width="3.6" stroke-linejoin="round"/><path d="M23 11h74l12 12v66l-12 12H23l-12-12V23Z" stroke-width="1.3" stroke-dasharray="4 3"/></g>'+
   '<g filter="url(#pvInkF)" fill="'+c+'">'+tx(60,32,"EDAD",10,60,900,' letter-spacing="2"')+(typeof e==="number"?tx(60,72,e>=22?"22+":String(e),38,80,900)+tx(60,90,"AÑOS",10,60,900,' letter-spacing="2"'):tx(60,66,"SECRETO",16,80,900))+'</g></svg>'}
  else{v=up(goTxt().replace(" y "," · "));g='<svg viewBox="0 0 150 86"><g filter="url(#pvInkF)" fill="none" stroke="'+c+'"><rect x="4" y="4" width="142" height="78" rx="4" stroke-width="3.6"/><rect x="11" y="11" width="128" height="64" rx="2" stroke-width="1.3" stroke-dasharray="5 3"/></g>'+
   '<g filter="url(#pvInkF)" fill="'+c+'"><g transform="translate(16 25) scale(1.5)">'+PLANE+'</g>'+tx(94,31,"DESTINO",9.5,60,900,' letter-spacing="2"')+tx(94,52,v,v.length>8?13:16,84,900)+tx(94,68,hoy(),8,70,800,' letter-spacing="1"')+'</g></svg>'}
  return g}
 /* la línea de máquina de abajo, como en los pasaportes de verdad */
 function mrzClean(t){return up(t).normalize?up(t).normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^A-Z0-9]+/g,"<"):up(t).replace(/[^A-Z0-9]+/g,"<")}
 function mrz(){function pad(t){t=t.slice(0,30);while(t.length<30)t+="<";return t}
  var gr=S.grado?mrzClean(gradoTxt()).replace(/</g,""):"",go=(S.edoGo||[]).join("<");
  return pad("P<VOC<"+(mrzClean(nk())||"")+"<<")+"\n"+pad((typeof S.edad==="number"?S.edad:"")+"<"+(S.edo||"")+"<"+gr+"<"+go+"<<")}
 function finale(){var r=ready(),ph=typeof skinImg==="function"?skinImg(S.skin||""):(typeof rumboEl==="function"?rumboEl("happy"):'');
  /* campos como en un pasaporte: número, etiqueta en dos idiomas y el dato «a máquina»; tocarlo lleva a su hoja */
  var EN=["Name","Residence","Grade","Age","Destination"],NUM={0:1,2:2,3:3,1:4,4:5};
  var row=function(i,lab,val){return '<button type="button" class="pv-f" data-i="'+i+'"><span><i>'+NUM[i]+'.</i> '+lab+' <em>/ '+EN[i]+'</em></span><b'+(val?'':' class="is-empty"')+'>'+esc(val?up(val):"+ Agregar")+'</b></button>'};
  return '<section class="pv-s pv-fin-s" aria-labelledby="pvQ"><h2 class="pv-q pv-qt pv-focus" id="pvQ" tabindex="-1">'+(r?'¡Tu pasaporte!':'Te falta poquito')+'</h2>'+
   '<svg class="pv-defs" width="0" height="0" aria-hidden="true" focusable="false"><filter id="pvInkF" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.8" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".07 .11" numOctaves="3" seed="3" result="b"/><feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 2.5" result="m"/><feComposite in="d" in2="m" operator="in"/></filter></svg>'+
   '<div class="pv-open'+(r?'':' is-miss')+(rm()?'':' pv-unf')+'" id="pvOpen">'+
    '<div class="pv-pg pv-pgl"><header class="pp-hd">'+vlogo("pp-v")+'<b>Pasaporte de explorador<small>Explorer passport</small></b><span>Vocatlas</span></header>'+
     '<div class="pp-main"><span class="pv-ph">'+ph+'<i class="pp-emb" aria-hidden="true"></i></span>'+
     '<span class="pp-ghost" aria-hidden="true">'+ph+'</span>'+
     '<div class="pv-id">'+row(0,"Nombre",nk())+row(2,"Grado",gradoTxt())+row(3,"Edad",edadTxt())+row(1,"Vive en",edoTxt())+row(4,"Quiere estudiar en",goTxt())+'</div></div>'+
     '<pre class="pp-mrz" aria-hidden="true">'+esc(mrz())+'</pre><i class="pp-n" aria-hidden="true">02</i></div>'+
    '<div class="pv-pg pv-pgr"><span class="pp-vh" aria-hidden="true">Sellos · Visas</span><i class="pp-n" aria-hidden="true">03</i><div class="pv-stamps">'+SC.map(function(x,i){var q=POS[i],st='--c:'+INK[i]+';--x:'+q[0]+'%;--y:'+q[1]+'%;--w:'+q[2]+'%;--r:'+q[3]+'deg;--d:'+(i*180)+'ms';
      return done(i)?'<span class="pv-stp pv-stp'+i+'" style="'+st+'" role="img" aria-label="Sello: '+x.t+'">'+stampSVG(i)+'</span>':'<button type="button" class="pv-stp-e pv-stp'+i+'" data-i="'+i+'" style="'+st+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+x.ic+'</svg><small>'+x.t+'</small></button>'}).join("")+'</div>'+
    (r?'<span class="pv-seal" id="pvSeal" aria-hidden="true"><svg viewBox="0 0 230 84"><g filter="url(#pvInkF)" fill="none" stroke="'+SEAL+'"><rect x="4" y="4" width="222" height="76" rx="10" stroke-width="4.5"/><rect x="12" y="12" width="206" height="60" rx="5" stroke-width="1.6"/></g><g filter="url(#pvInkF)" fill="'+SEAL+'">'+tx(115,47,"LISTO PARA ZARPAR",22,188,900,' letter-spacing="1"')+tx(115,64,"✦ APROBADO ✦",9,90,900,' letter-spacing="3"')+'</g></svg></span>':'')+'</div></div>'+
   rankBox()+
   '<div class="pv-card pv-card-f"><button type="button" class="pv-go" id="pvGo">'+(r?(ed?'Guardar y seguir':'¡Zarpar!'):(!done(0)?'Poner mi nombre':'Elegir mi grado'))+ARW+'</button></div></section>'}

 /* ---------- enlazar cada escena ---------- */
 function bind(i){
  busy=false;var k=i<SC.length?SC[i].k:"fin",g=$p("#pvGo");
  if(k==="n"){var inp=$p("#pgNick"),gold=$p("#pvGold");
   inp.addEventListener("input",function(){S.nick=inp.value.replace(/\s+/g," ").trim().slice(0,20);save();gold.textContent=S.nick;if(nickOk(S.nick))$p("#pgErr").textContent=""});
   inp.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();nameOk()}});g.onclick=nameOk;
   if(!nk())setTimeout(function(){try{inp.focus({preventScroll:true})}catch(e){}},rm()?0:500)}
  if(k==="e"||k==="v"){mapMount(k);
   if(k==="e"){var q=$p("#mxQ");q.addEventListener("input",function(){listFill(q.value)});q.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();var b=$p("#mxL [data-id]");if(b)b.click()}});
    $p("#pgAbroad").onclick=function(){if(busy)return;var first=S.edo!==EDO_NONE;S.edo=EDO_NONE;save();this.setAttribute("aria-pressed","true");var pk=$p("#pvPick");if(pk)pk.innerHTML=pickLine(EDO_NONE);g.hidden=false;
     each(MP.ov.querySelectorAll(".pv-pin"),function(x){x.remove()});MP.el.classList.remove("pick");camTo(MP.home);talk("¡Bienvenido desde lejos! Igual te acompaño.","happy","tilt");if(first)earn(1,this)}
    g.onclick=function(){go(nextOpen(1))}}
   else{each(document.querySelectorAll(".pv-fb"),function(b){b.onclick=function(e){toggleGo(b.getAttribute("data-go"),e)}});g.onclick=function(){go(nextOpen(4))}}}
  if(k==="g"){each(document.querySelectorAll(".pv-stop,.pv-link[data-g]"),function(b){b.onclick=function(){pickGrado(b)}});requestAnimationFrame(road);
   if(typeof ResizeObserver!=="undefined"){var ro=new ResizeObserver(function(){if($p("#pvRoad"))road();else ro.disconnect()});ro.observe($p("#pvRoad"))}}
  if(k==="a"){ribbon();g.onclick=ageOk;$p("#pgNoAge").onclick=function(){if(busy)return;S.edad="no";save();this.setAttribute("aria-pressed","true");talk("Sin problema.","happy","tilt");earn(3,this);advance(3,900)}}
  if(k==="fin"){each(document.querySelectorAll(".pv-f,.pv-stp-e"),function(b){b.onclick=function(){go(+b.getAttribute("data-i"))}});
   g.onclick=function(){if(!ready()){go(done(0)?2:0);return}finish()};
   if(!rm()){var st=document.querySelectorAll(".pv-stp"),host=$p("#pvOpen"),b0=$p(".pv-unf")?1000:300,gap=430;
    each(st,function(el,n){setTimeout(function(){if(!el.isConnected)return;press(host,el,INK[+el.className.match(/pv-stp(\d)/)[1]],Math.min(130,el.offsetWidth*.82),function(){el.classList.add("in");sf("stamp");FX.buzz(10)})},b0+n*gap)});
    var seal=$p("#pvSeal");if(seal)setTimeout(function(){if(!seal.isConnected)return;press(host,seal,SEAL,Math.min(170,seal.offsetWidth*.72),function(){seal.classList.add("in");sf("stamp");FX.buzz([20,30,20]);setTimeout(function(){sf("win");FX.burst(seal,["#2F80ED","#C2334D","#FFFFFF","#2E9E62"],26,1.1);FX.rain(FX.PARTY,60)},200)})},b0+st.length*gap+150)}
   else each(document.querySelectorAll(".pv-stp,.pv-seal"),function(s){s.classList.add("in","still")})}
 }
 function nameOk(){var e=$p("#pgErr");if(busy)return;
  if(!nk()){e.textContent=(S.nick||"").trim()?"Usa al menos una letra, porfa.":"Escribe cómo quieres que te llame.";sf("err");if(!rm())restart($p("#pgNick"),"shake");$p("#pgNick").focus();return}
  busy=true;try{$p("#pgNick").blur()}catch(x){}var gold=$p("#pvGold"),book=$p("#pvBook");
  if(!rm()){gold.classList.remove("shine");void gold.offsetWidth;gold.classList.add("shine");book.classList.remove("thud");void book.offsetWidth;book.classList.add("thud")}
  sf("ok");talk("¡Mucho gusto, "+nk()+"!","happy","jump");
  setTimeout(function(){FX.burst(gold,["#E9C46A","#FFF3C4","#F6B53D"],18,.9);earn(0,gold);busy=false;advance(0,1200)},rm()?0:380)}
 function finish(){if(closing)return;closing=true;var n=nk();
  function next(){if(typeof goStep==="function")goStep("metas",1)}
  talk("¡A zarpar, "+n+"!","happy","dance");rbm("happy","dance");sf("win");
  if(rm()){setTimeout(next,500);return}
  var op=$p("#pvOpen");if(op)op.animate([{transform:"none",opacity:1},{transform:"translateY(-10px) scale(1.02)",offset:.3},{transform:"translateY(-60vh) rotate(-8deg) scale(.4)",opacity:0}],{duration:800,easing:"cubic-bezier(.5,0,.6,1)",fill:"forwards"});
  setTimeout(next,700)}
 function start(){
  wire();busy=false;bindDock();
  var fx=$p("#pgFx");if(fx)fx.onclick=function(){var v=!off();try{localStorage.setItem("vocatlas_pas_fx",v?"0":"1")}catch(e){}fx.setAttribute("aria-pressed",String(v))};
  /* quien ya tiene datos ve su pasaporte abierto; quien empieza, la primera escena sin contestar */
  var first=ready()?SC.length:nextOpen(-1);
  intro(function(){go(first)});
 }
 function drop(){if(MP){cancelAnimationFrame(MP.raf);if(MP.ro)try{MP.ro.disconnect()}catch(e){}}MP=null;closing=false;busy=false;each(document.querySelectorAll(".pv-flystamp,.pv-wipe"),function(x){x.remove()});wiping=false}
 return {shell:shell,start:start,drop:drop,hero:hero,wire:wire,show:function(i){go(i,true)}};
})();
