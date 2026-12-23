(function(){
"use strict";
var KEY="vocatlas_v1", NS="http://www.w3.org/2000/svg";
var $=function(s){return document.querySelector(s)};
var each=function(list,fn){Array.prototype.forEach.call(list,fn)};
var norm=function(s){return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"")};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function rgb(h){return [1,3,5].map(function(i){return parseInt(h.substr(i,2),16)})}
function lum(h){var c=rgb(h);return (0.299*c[0]+0.587*c[1]+0.114*c[2])/255}

/* ---------- sistema de movimiento ---------- */
var T={fast:150,med:300,long:600};
var RMQ=window.matchMedia?window.matchMedia("(prefers-reduced-motion: reduce)"):null;
function RM(){return !!(RMQ&&RMQ.matches)}
function restart(el,cls){el.classList.remove(cls);void el.getBoundingClientRect();el.classList.add(cls)}
function tab(n){return String(n).split("").map(function(d){return "<i>"+d+"</i>"}).join("")}

/* ---------- datos ---------- */
var TOPICS=("cuerpo:Cuerpo humano|salud:Salud y medicina|deportes:Deportes|animales:Animales y mascotas|ambiente:Naturaleza y medio ambiente|espacio:Espacio y astronomía|mate:Matemáticas|fisica:Física|code:Programación e IA|robots:Robots y electrónica|videojuegos:Videojuegos|construccion:Construcción y casas|moda:Moda|diseno:Diseño|dibujo:Dibujo y arte|cine:Cine y series|escribir:Escribir y leer|leyes:Justicia y leyes|negocios:Negocios y dinero|marketing:Redes y publicidad|ayudar:Ayudar a las personas|mente:Psicología y mente").split("|").map(function(s){var i=s.indexOf(":");return {id:s.slice(0,i),label:s.slice(i+1)}});
var LAB={};TOPICS.forEach(function(t){LAB[t.id]=t.label});
var DOTC=["#7FB59A","#8FC9E8","#F2B544"];

var K=1.6;
var AREAS={salud:{n:"Salud"},ing:{n:"Ingenierías"},tec:{n:"Tecnología y ciencias"},neg:{n:"Negocios y sociedad"},arte:{n:"Arte y comunicación"}};
var LANDOF={salud:"salud",ing:"ing",arte:"arte",tec:"cont",neg:"cont"};
/* siluetas en coordenadas de la imagen de referencia; K las agranda */
var LANDS={
 salud:[[300,222],[360,200],[430,204],[485,225],[500,265],[480,310],[455,350],[445,395],[410,370],[350,365],[285,350],[255,320],[262,275]],
 ing:[[430,372],[480,352],[545,355],[580,375],[640,395],[640,440],[620,490],[590,520],[540,540],[510,555],[480,530],[430,500],[405,455],[400,410]],
 arte:[[690,455],[740,425],[800,430],[850,460],[862,510],[840,545],[790,570],[735,590],[680,600],[655,565],[660,500]],
 cont:[[522,190],[556,156],[632,146],[722,152],[800,149],[860,166],[905,158],[965,168],[1012,176],[1036,214],[1030,262],[1008,292],[1058,314],[1108,352],[1150,402],[1152,470],[1126,522],[1086,560],[1040,592],[982,616],[932,616],[894,590],[884,548],[872,500],[842,470],[818,430],[816,380],[832,332],[806,316],[760,322],[716,312],[668,336],[640,346],[598,314],[556,278],[526,236]]
};
var SITE={medicina:[395,250],nutricion:[450,305],psicologia:[318,282],veterinaria:[375,335],civil:[460,395],mecatronica:[565,415],aeroespacial:[450,465],ambiental:[555,490],arquitectura:[715,475],moda:[810,475],comunicacion:[700,550],cine:[790,540],computacion:[585,220],datos:[700,215],biotec:[800,235],fisica:[950,225],derecho:[910,360],negocios:[1040,390],finanzas:[930,490],educacion:[1030,500]};
var ISLETS=[[368,178,32,18],[458,178,18,18],[255,388,20,18],[298,420,28,24],[540,545,25,15]];
var ALABELS=[["SALUD",378,140],["INGENIERÍAS",520,592],["ARTE Y COMUNICACIÓN",760,640],["TECNOLOGÍA Y CIENCIAS",700,122],["NEGOCIOS Y SOCIEDAD",1015,652]];
var WW=Math.round(1408*K), WH=Math.round(768*K);

var C=[
 {id:"medicina",name:"Medicina",area:"salud",color:"#3F9C7A",tags:"cuerpo salud bio ayudar quimica",desc:"Diagnosticas y tratas personas. Muchos años de estudio y prácticas en hospital.",
  q:"Llega a urgencias alguien con dolor fuerte en el pecho. ¿Qué haces primero?",o:["Preguntarle desde cuándo le duele y qué sintió","Pedir un electrocardiograma de inmediato","Revisar si respira y tiene pulso"],
  r:"Las tres sirven y se hacen casi a la vez. Eso se llama triaje: decidir en segundos qué es más urgente con información incompleta. Si esa presión te emociona, Medicina puede ser lo tuyo."},
 {id:"nutricion",name:"Nutrición",area:"salud",color:"#8CC7A1",tags:"nutricion cocina cuerpo deportes salud ayudar",desc:"Diseñas planes de alimentación para personas, deportistas o pacientes.",
  q:"Una atleta quiere rendir más pero casi no desayuna. ¿Qué haces?",o:["Preguntar cómo es un día normal suyo","Armarle un menú completo","Pedirle análisis de laboratorio"],
  r:"Primero se escucha y se investiga, y luego se diseña el plan, porque un menú perfecto que nadie sigue no sirve. Es mucho trato con personas y cambio de hábitos."},
 {id:"psicologia",name:"Psicología",area:"salud",color:"#4BAAA3",tags:"mente ayudar escribir salud ensenar",desc:"Estudias la conducta y las emociones, con terapia, investigación o trabajo en empresas y escuelas.",
  q:"Un amigo dice que ya nada le emociona. ¿Qué le respondes?",o:["¿Desde cuándo te sientes así?","Aquí estoy, cuéntame más","Vamos a hacer algo para distraerte"],
  r:"Quien estudia Psicología aprende a preguntar y a escuchar sin dar consejos rápidos. Una buena parte de la carrera es investigación y observación, no solo conversar."},
 {id:"veterinaria",name:"Veterinaria",area:"salud",color:"#A5CF8E",tags:"animales bio salud agro naturaleza",desc:"Cuidas la salud de mascotas, ganado y fauna silvestre.",
  q:"Un perro cojea pero no deja que nadie le toque la pata. ¿Cómo empiezas?",o:["Ganarme su confianza con calma","Pedir una radiografía","Preguntar al dueño cuándo empezó"],
  r:"Tus pacientes no hablan, así que observas, le preguntas al dueño y te apoyas en estudios. Hay clínica, campo, laboratorio y fauna silvestre."},

 {id:"civil",name:"Ing. Civil",area:"ing",color:"#1E9AAE",tags:"construccion mate fisica lider ambiente",desc:"Diseñas y supervisas puentes, edificios, carreteras y sistemas de agua.",
  q:"Un puente peatonal debe cruzar un río de 40 metros. ¿Qué decides primero?",o:["Dónde apoyarlo según el suelo","Cuánto peso aguantará","Cuánto costará"],
  r:"Un ingeniero civil balancea seguridad, suelo, presupuesto y tiempo, y casi siempre hay que ceder algo. Hay oficina, pero también mucho trabajo en obra."},
 {id:"mecatronica",name:"Mecatrónica",area:"ing",color:"#33B5C2",tags:"robots code fisica autos mate videojuegos",desc:"Mezclas mecánica, electrónica y programación para crear robots y máquinas inteligentes.",
  q:"Tu robot aspiradora choca siempre con la pared izquierda. ¿Qué revisas?",o:["El sensor de ese lado","El código que decide el giro","Las ruedas y el motor"],
  r:"Depurar un sistema es ir descartando causas entre mecánica, electrónica y código. Mecatrónica junta las tres."},
 {id:"aeroespacial",name:"Aeroespacial",area:"ing",color:"#167C93",tags:"aviones espacio fisica mate robots",desc:"Diseñas aviones, drones, cohetes y satélites.",
  q:"Un dron se queda sin batería antes de llegar. ¿Qué mejoras primero?",o:["Hacerlo más ligero","Una forma que corte mejor el aire","Una batería más grande"],
  r:"Cada opción tiene un precio: más batería pesa más, menos peso resta resistencia. En esta ingeniería casi todo es un compromiso que se mide con física y simulación."},
 {id:"ambiental",name:"Ing. Ambiental",area:"ing",color:"#4CC3BC",tags:"ambiente energia naturaleza mar agro quimica",desc:"Resuelves problemas de agua, residuos y energía limpia.",
  q:"Un pueblo quiere luz sin contaminar. ¿Por dónde empiezas?",o:["Medir cuánto sol y viento hay","Preguntar cuánta energía usan","Calcular cuánto costaría"],
  r:"Primero se mide y luego se diseña. La carrera mezcla ingeniería con ciencias de la tierra y mucho trabajo con comunidades y normas."},

 {id:"computacion",name:"Computación",area:"tec",color:"#3F7DA6",tags:"code ia videojuegos juegos seguridad mate robots",desc:"Programas software, apps, videojuegos y sistemas de inteligencia artificial.",
  q:"Una app se cierra cada vez que tocas un botón. ¿Qué haces?",o:["Leer el mensaje de error","Repetir el fallo paso a paso","Revisar lo último que cambié"],
  r:"Encontrar errores es la mitad del trabajo de programar. Si disfrutaste cazar el problema vas bien, y si te frustró, ten presente que eso pasa a diario."},
 {id:"datos",name:"Ciencia de datos",area:"tec",color:"#5BA3D0",tags:"datos mate ia code negocios dinero juegos",desc:"Encuentras patrones en datos para ayudar a tomar decisiones.",
  q:"Las ventas de una tienda bajaron en marzo. ¿Qué miras primero?",o:["Las ventas por producto","Las ventas por día","Qué cambió ese mes: precios, promos, competencia"],
  r:"Los datos no hablan solos: tú decides qué preguntas hacerles. Esta carrera junta estadística, programación y mucha curiosidad por el porqué."},
 {id:"biotec",name:"Biotecnología",area:"tec",color:"#2D6A8A",tags:"bio quimica salud cuerpo agro ambiente",desc:"Usas organismos vivos para crear medicinas, alimentos y materiales.",
  q:"Quieres que una bacteria produzca insulina. ¿Qué resuelves primero?",o:["Qué gen necesita","Cómo meterlo en la bacteria","Cómo comprobar que funciona"],
  r:"Se trabaja por ciclos de hipótesis, experimento y revisión, y a veces los resultados no salen. Mucho laboratorio y paciencia."},
 {id:"fisica",name:"Física",area:"tec",color:"#6FA8DC",tags:"fisica mate espacio energia juegos",desc:"Estudias cómo funciona el universo, desde partículas hasta galaxias.",
  q:"¿Por qué una cuchara metálica enfría más rápido el café? Elige tu idea.",o:["Conduce el calor hacia el aire","Revolver mueve el café","Es el vapor"],
  r:"Los físicos proponen una explicación y buscan cómo ponerla a prueba. Hay mucha matemática, y a veces la respuesta es que fueron varias cosas a la vez."},

 {id:"derecho",name:"Derecho",area:"neg",color:"#A8793A",tags:"leyes politica escribir lider idiomas historia",desc:"Defiendes derechos, redactas contratos y trabajas con las leyes.",
  q:"Alguien alquiló un departamento y el dueño lo quiere sacar sin avisar. ¿Qué buscas?",o:["El contrato","La ley de arrendamiento","Hablar con las dos partes"],
  r:"Un abogado arma el caso con evidencia, ley y negociación. Hay mucha lectura y redacción, y la mayoría de los casos se resuelven sin juicio."},
 {id:"negocios",name:"Administración",area:"neg",color:"#F2B544",tags:"negocios lider dinero marketing viajes eventos",desc:"Creas y diriges empresas, desde un emprendimiento hasta una compañía grande.",
  q:"Vas a vender galletas en tu escuela. ¿Qué haces antes de hornear?",o:["Preguntar a 20 compañeros qué quieren","Calcular cuánto me cuesta cada galleta","Hacer una muestra y regalarla"],
  r:"Son las tres patas de emprender: validar, calcular y probar. Aquí se estudia tanto cómo fallar barato como cómo crecer."},
 {id:"finanzas",name:"Finanzas",area:"neg",color:"#D4A12E",tags:"dinero mate datos negocios politica juegos",desc:"Manejas inversiones, riesgos y presupuestos de personas y empresas.",
  q:"Tienes 1,000 pesos para dejar crecer un año. ¿Qué te importa más?",o:["Que no pierda nada","Que gane lo más posible","Poder sacarlo cuando quiera"],
  r:"Riesgo, rendimiento y liquidez: siempre sacrificas uno por otro. Finanzas es aprender a medir ese intercambio, con muchas matemáticas y datos."},
 {id:"educacion",name:"Educación",area:"neg",color:"#EAD06B",tags:"ensenar ayudar mente escribir idiomas lider",desc:"Enseñas y diseñas cómo aprenden niños, jóvenes o adultos.",
  q:"Un grupo no entiende las fracciones. ¿Cómo las enseñas?",o:["Con una pizza dividida de verdad","Con un juego por equipos","Preguntando qué parte les confunde"],
  r:"Enseñar es diagnosticar primero y explicar después. Esta carrera combina psicología, tu materia y mucha paciencia."},

 {id:"arquitectura",name:"Arquitectura",area:"arte",color:"#B88AA8",tags:"construccion diseno dibujo mate ambiente",desc:"Diseñas espacios donde vive y trabaja la gente, desde casas hasta ciudades.",
  q:"Una familia quiere una casa luminosa en un terreno angosto. ¿Qué piensas primero?",o:["Por dónde entra el sol","Cómo se mueven las personas adentro","Cómo se ve desde la calle"],
  r:"Un arquitecto resuelve a la vez uso, luz, estructura, presupuesto y estética. No todo es dibujar bonito: hay planos técnicos, trámites y obra."},
 {id:"moda",name:"Moda",area:"arte",color:"#D98C9C",tags:"moda diseno dibujo belleza marketing",desc:"Diseñas ropa y accesorios, de la idea al producto terminado.",
  q:"Diseñas una chamarra para la lluvia. ¿Qué eliges primero?",o:["La tela","El corte y la forma","A quién se la vendo"],
  r:"Diseñar ropa mezcla creatividad con materiales, costos y tendencias. Dibujar es solo una parte: hay patronaje, producción y trato con proveedores."},
 {id:"comunicacion",name:"Comunicación",area:"arte",color:"#9E86BF",tags:"marketing foto escribir cine idiomas diseno",desc:"Cuentas historias y construyes mensajes para medios, marcas y redes.",
  q:"Lanzas un jugo nuevo para estudiantes. ¿Qué cuentas primero?",o:["Que es natural","Que te da energía para tus clases","Que cuesta menos que un refresco"],
  r:"Elegir qué decir y a quién es el trabajo central. Se mezcla creatividad con datos de cómo reacciona la gente."},
 {id:"cine",name:"Cine",area:"arte",color:"#7C5C8E",tags:"cine foto musica teatro escribir dibujo videojuegos",desc:"Creas películas, series y videos: guion, cámara, sonido y edición.",
  q:"Tienes una escena de dos personas que se despiden. ¿Cómo la cuentas?",o:["Un primer plano de sus caras","Un plano general desde lejos","Solo sus manos soltándose"],
  r:"Esa decisión se llama puesta en cámara. El cine es trabajo en equipo, con horarios largos y mucha colaboración."}
];
var byId={};
/*@extra*/
/*@extra-fin*/
/* las carreras nuevas no tienen lugar en el mapa general: van junto a su área */
var AREA_AT={salud:[380,300],ing:[520,450],tec:[800,210],neg:[990,430],arte:[760,520]};
C.forEach(function(c,i){byId[c.id]=c;var q=SITE[c.id];if(!q){var a=AREA_AT[c.area]||[700,400],k=i*2.399;q=[a[0]+Math.cos(k)*48,a[1]+Math.sin(k)*36]}c.cx=q[0]*K;c.cy=q[1]*K});
var R={yes:"Me encendió",mid:"Más o menos",no:"No es lo mío"};

/* ---------- mundo: red de caminos ----------
   Nodos = carreras + extremos de los puentes. Las aristas siguen tierra firme
   y solo cruzan el mar por los puentes, así Rumbo nunca camina sobre el agua. */
var BRN={b1a:[430,345],b1b:[452,402],b2a:[650,350],b2b:[612,388],b3a:[626,488],b3b:[700,517],b4a:[858,516],b4b:[906,522]};
var NODES={};
C.forEach(function(c){NODES[c.id]=[c.cx,c.cy]});
Object.keys(BRN).forEach(function(k){NODES[k]=[BRN[k][0]*K,BRN[k][1]*K]});
var EDGES=("psicologia-medicina medicina-nutricion psicologia-veterinaria veterinaria-nutricion veterinaria-b1a nutricion-b1a "+
 "b1a-b1b b2a-b2b b3a-b3b b4a-b4b "+
 "b1b-civil civil-mecatronica civil-aeroespacial aeroespacial-ambiental mecatronica-ambiental mecatronica-b2b ambiental-b3a "+
 "b3b-arquitectura b3b-comunicacion arquitectura-moda comunicacion-cine moda-cine moda-b4a cine-b4a "+
 "b2a-computacion b2a-datos computacion-datos datos-biotec biotec-fisica biotec-derecho fisica-derecho derecho-negocios derecho-finanzas negocios-educacion finanzas-educacion finanzas-b4b").split(" ").map(function(s){
 var q=s.split("-"),a=q[0],b=q[1],A=NODES[a],B=NODES[b],bridge=a.charAt(0)==="b"&&b.charAt(0)==="b"&&a.length===3&&b.length===3,pts=[];
 if(bridge)pts=[A,B];
 else{
  /* camino curvo: bezier cuadrática con un desvío estable por arista */
  var L=Math.hypot(B[0]-A[0],B[1]-A[1]),off=((hash(s)%1000)/1000-.5)*.24*L,mx=(A[0]+B[0])/2-(B[1]-A[1])/L*off,my=(A[1]+B[1])/2+(B[0]-A[0])/L*off,n=Math.max(6,Math.round(L/18));
  for(var i=0;i<=n;i++){var t=i/n,u=1-t;pts.push([u*u*A[0]+2*u*t*mx+t*t*B[0],u*u*A[1]+2*u*t*my+t*t*B[1]])}
 }
 return {a:a,b:b,pts:pts,bridge:bridge};
});
function dirEdge(a,b,pts){var cum=[0];for(var i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return {a:a,b:b,pts:pts,cum:cum,len:cum[cum.length-1]}}
var ADJ={};Object.keys(NODES).forEach(function(k){ADJ[k]=[]});
EDGES.forEach(function(E){var f=dirEdge(E.a,E.b,E.pts),r=dirEdge(E.b,E.a,E.pts.slice().reverse());f.rev=r;r.rev=f;ADJ[E.a].push(f);ADJ[E.b].push(r)});
/* Dijkstra desde el destino: da la distancia y el siguiente tramo desde cualquier nodo */
function routesTo(t){
 var dist={},nxt={},done={},keys=Object.keys(NODES);
 keys.forEach(function(k){dist[k]=Infinity});dist[t]=0;
 for(;;){
  var u=null;keys.forEach(function(k){if(!done[k]&&(u===null||dist[k]<dist[u]))u=k});
  if(u===null||dist[u]===Infinity)break;done[u]=1;
  ADJ[u].forEach(function(e){var alt=dist[u]+e.len;if(alt<dist[e.b]){dist[e.b]=alt;nxt[e.b]=e.rev}});
 }
 return {dist:dist,nxt:nxt};
}
function pathFrom(n,R){var out=[];while(R.nxt[n]){out.push(R.nxt[n]);n=R.nxt[n].b}return out}
function edgePos(e,d){
 var p=e.pts,cum=e.cum;if(d<=0)return p[0];if(d>=e.len)return p[p.length-1];
 for(var i=1;i<cum.length;i++)if(cum[i]>=d){var t=(d-cum[i-1])/(cum[i]-cum[i-1]);return [p[i-1][0]+(p[i][0]-p[i-1][0])*t,p[i-1][1]+(p[i][1]-p[i-1][1])*t]}
 return p[p.length-1];
}

/* ---------- edificios: mismas piezas para todos, cinco con más detalle ---------- */
var CIC={
 medicina:'<path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"/>',
 nutricion:'<path d="M12 8c-3-2.5-8-1-8 4.5S7.5 21 12 20c4.5 1 8-3 8-7.5S15 5.5 12 8z"/><path d="M12 8c0-2 1-4 3-5"/>',
 psicologia:'<path d="M9 21v-3H7a2 2 0 0 1-2-2v-3l-1.5-1L5 9a7 7 0 0 1 14 1c0 3-1.5 5-3 6v5"/>',
 veterinaria:'<circle cx="6.5" cy="10.5" r="1.6"/><circle cx="17.5" cy="10.5" r="1.6"/><circle cx="9.8" cy="6" r="1.6"/><circle cx="14.2" cy="6" r="1.6"/><path d="M8.5 17c0-2.5 1.5-4.5 3.5-4.5s3.5 2 3.5 4.5c0 1.5-1.5 2.5-3.5 2.5S8.5 18.5 8.5 17z"/>',
 civil:'<path d="M3 18h18M5 18v-4a7 7 0 0 1 14 0v4M3 10h18"/>',
 mecatronica:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
 aeroespacial:'<path d="M12 3c3 3 4 7 3 11H9C8 10 9 6 12 3z"/><path d="M9 13l-3 4h3.5M15 13l3 4h-3.5M12 17v4"/>',
 ambiental:'<path d="M5 19C5 10 11 5 19 5c0 8-5 14-14 14z"/><path d="M5 19l8-8"/>',
 computacion:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
 datos:'<path d="M5 20v-7M10 20V6M15 20v-9M20 20V9"/>',
 biotec:'<path d="M8 3c0 6 8 6 8 9s-8 3-8 9M16 3c0 6-8 6-8 9s8 3 8 9M9 7h6M9 17h6"/>',
 fisica:'<circle cx="12" cy="12" r="1.8"/><ellipse cx="12" cy="12" rx="9" ry="3.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(-60 12 12)"/>',
 derecho:'<path d="M12 4v16M7 20h10M4 8h16M7 8l-3 6c0 1.5 6 1.5 6 0zM17 8l-3 6c0 1.5 6 1.5 6 0z"/>',
 negocios:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 12h18"/>',
 finanzas:'<circle cx="12" cy="12" r="9"/><path d="M14.8 9.2c-.6-.8-1.6-1.2-2.8-1.2-1.6 0-2.8.9-2.8 2s1.1 1.6 2.8 2 2.8.9 2.8 2-1.2 2-2.8 2c-1.2 0-2.3-.5-2.8-1.3M12 6.5v11"/>',
 educacion:'<path d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.5V16c3.5 2.5 7.5 2.5 11 0v-4.5"/>',
 arquitectura:'<path d="M3 20h18M5 20V10l7-6 7 6v10M10 20v-5h4v5"/>',
 moda:'<path d="M10 6a2 2 0 1 1 2 2v1.5L3 17h18l-9-7.5"/>',
 comunicacion:'<path d="M4 10v4h3l8 5V5l-8 5z"/><path d="M18 9a4 4 0 0 1 0 6"/>',
 cine:'<rect x="3" y="10" width="18" height="10" rx="1.5"/><path d="M3 10l1.6-5 16 2.4L19.5 10M8.5 5.7l-1.2 4.1M14 6.5l-1.2 3.5"/>'
};
function icon(inner,cls){return '<svg'+(cls?' class="'+cls+'"':'')+' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+inner+'</svg>'}
function mixHex(a,b,t){var x=rgb(a),y=rgb(b);return "#"+x.map(function(v,i){var r=Math.round(v+(y[i]-v)*t);return (r<16?"0":"")+r.toString(16)}).join("")}
function dk(h,t){return mixHex(h,"#14323F",t)}
function lt(h,t){return mixHex(h,"#FFFBF2",t)}
var CR="#FFF7EA";
function R_(x,y,w,h,f,rx,ex){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'+(rx?' rx="'+rx+'"':'')+' fill="'+f+'"'+(ex||"")+'/>'}
function padE(rx){return '<ellipse class="pad" cx="0" cy="1" rx="'+rx+'" ry="'+(rx*.27).toFixed(1)+'"/>'}
function signE(x,y,col,ic){return '<path d="M'+x+' '+(y+13)+'V'+(y+19)+'" stroke="'+dk(col,.4)+'" stroke-width="2.5"/><circle cx="'+x+'" cy="'+y+'" r="13" fill="'+CR+'" stroke="'+col+'" stroke-width="2.5"/><g transform="translate('+(x-8.5)+' '+(y-8.5)+') scale(.7083)" fill="none" stroke="'+dk(col,.3)+'" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+ic+'</g>'}
function gearD(cx,cy,ro,ri,n){var d="";for(var i=0;i<n*2;i++){var a0=(i-.5)/(n*2)*Math.PI*2,a1=(i+.5)/(n*2)*Math.PI*2,r=i%2?ri:ro;d+=(i?"L":"M")+(cx+Math.cos(a0)*r).toFixed(1)+" "+(cy+Math.sin(a0)*r).toFixed(1)+"L"+(cx+Math.cos(a1)*r).toFixed(1)+" "+(cy+Math.sin(a1)*r).toFixed(1)}return d+"Z"}
/* ---------- edificios: un hito por carrera que se reconoce de un vistazo ----------
   Kit común: plataforma de pasto con volumen, cajas en 3/4 (frente, lado en sombra y techo
   iluminado) y un objeto emblema grande. Origen en el centro de la base. */
var OUTC="#25343C",WALL="#F7F2E8",GLASS="#A6D6EF",WOOD="#B98A5A";
var INKC="#14323F",GRY="#9AA9B2";
function lmP(pts,f,ex){return '<path d="M'+pts.map(function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1)}).join('L')+'Z" fill="'+f+'" stroke="'+OUTC+'" stroke-width="1.6" stroke-linejoin="round"'+(ex||'')+'/>'}
function lmT(x,y,s){return '<g transform="translate('+x+' '+y+')">'+s+'</g>'}
function lmBox(x,w,h,d,f){var dy=d*.5;return lmP([[x+w,0],[x+w+d,-dy],[x+w+d,-h-dy],[x+w,-h]],dk(f,.24))+lmP([[x,-h],[x+d,-h-dy],[x+w+d,-h-dy],[x+w,-h]],lt(f,.3))+lmP([[x,0],[x+w,0],[x+w,-h],[x,-h]],f)}
function lmGable(x,w,h,d,rh,f){var dy=d*.5;return lmP([[x+w/2,-h-rh],[x+w/2+d,-h-rh-dy],[x+w+d,-h-dy],[x+w,-h]],dk(f,.22))+lmP([[x-2,-h],[x+w/2,-h-rh],[x+w+2,-h]],f)}
function lmWin(x,y,cols,rows,w,h,gx,gy){var s="";for(var r=0;r<rows;r++)for(var k=0;k<cols;k++)s+='<rect x="'+(x+k*(w+gx))+'" y="'+(y+r*(h+gy))+'" width="'+w+'" height="'+h+'" rx="1.2" fill="'+GLASS+'" stroke="'+OUTC+'" stroke-width="1.1"/>';return s}
function lmDoor(x,w,h,f){return '<rect x="'+x+'" y="'+(-h)+'" width="'+w+'" height="'+h+'" rx="'+(w/2.4)+'" fill="'+(f||WOOD)+'" stroke="'+OUTC+'" stroke-width="1.4"/>'}
function lmBase(rx,top){var ry=rx*.34;return '<ellipse cx="0" cy="12" rx="'+(rx+4)+'" ry="'+(ry+3)+'" fill="#14323F" fill-opacity=".16"/><ellipse cx="0" cy="6" rx="'+rx+'" ry="'+ry+'" fill="'+dk(top||"#A9D18E",.28)+'" stroke="'+OUTC+'" stroke-width="1.6"/><ellipse cx="0" cy="0" rx="'+rx+'" ry="'+ry+'" fill="'+(top||"#A9D18E")+'" stroke="'+OUTC+'" stroke-width="1.6"/>'}
function lmSign(x,y,r,col,inner){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" stroke="'+OUTC+'" stroke-width="1.8"/>'+inner}
function lmTree(x,y,s){s=s||1;return '<path d="M'+x+' '+y+'v'+(-9*s)+'" stroke="#7A5638" stroke-width="'+(3*s)+'" stroke-linecap="round"/><circle cx="'+x+'" cy="'+(y-15*s)+'" r="'+(9*s)+'" fill="#6FAE7E" stroke="'+OUTC+'" stroke-width="1.4"/>'}
var LM={
 medicina:function(c){return lmBase(52)+lmBox(-34,46,44,16,WALL)+lmWin(-28,-36,3,2,8,7,6,8)+lmDoor(-15,10,14,GLASS)+
  lmBox(-36,50,6,17,"#E25B4F").replace(/^/,'<g transform="translate(0 -44)">')+'</g>'+
  lmSign(-6,-72,14,"#FFFFFF",'<path d="M-9 -79h6v-6h6v6h6v6h-6v6h-6v-6h-6z" transform="translate(0 7)" fill="#E25B4F"/>')+
  lmT(26,4,lmBox(-8,22,12,8,WALL)+'<rect x="-8" y="-8" width="22" height="3" fill="#E25B4F"/><circle cx="-3" cy="1" r="3" fill="#2A3640"/><circle cx="10" cy="1" r="3" fill="#2A3640"/>')},
 nutricion:function(c){return lmBase(50)+lmBox(-36,38,24,12,"#F4E3C3")+
  '<path d="M-38 -24h42l-4 9h-34z" fill="#7FB59A" stroke="'+OUTC+'" stroke-width="1.6"/><path d="M-30 -24l-3 9M-20 -24l-2 9M-10 -24l-1 9" stroke="#FFFBF2" stroke-width="3"/>'+
  lmT(-30,-2,'<rect x="0" y="-8" width="24" height="8" fill="'+WOOD+'" stroke="'+OUTC+'" stroke-width="1.3"/><circle cx="5" cy="-10" r="3.5" fill="#2F80ED"/><circle cx="12" cy="-10" r="3.5" fill="#F2B544"/><circle cx="19" cy="-10" r="3.5" fill="#7FB59A"/>')+
  '<path d="M24 -10c-14 0-20-12-18-26 2-12 12-16 18-11 6-5 16-1 18 11 2 14-4 26-18 26z" fill="#E25B4F" stroke="'+OUTC+'" stroke-width="1.8"/><path d="M14 -40c-3 6-2 14 1 18" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M24 -47q1-8 6-11" stroke="#7A5638" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M26 -52q9-6 15 0q-8 5-15 0z" fill="#7FB59A" stroke="'+OUTC+'" stroke-width="1.4"/>'},
 psicologia:function(c){return lmBase(50)+lmBox(-30,40,30,14,"#F2E4D7")+lmGable(-30,40,30,14,18,"#4BAAA3")+lmWin(-24,-24,2,1,9,9,12,0)+lmDoor(-11,9,14)+
  lmT(22,-6,'<path d="M0 0v-30" stroke="'+OUTC+'" stroke-width="3"/>'+'<path d="M-14 -44c-6-10 2-20 10-17 2-7 14-7 16 0 8-2 13 8 8 15 4 6-2 14-9 12-3 6-14 6-17 0-7 1-11-5-8-10z" fill="#F4A6B8" stroke="'+OUTC+'" stroke-width="1.8"/><path d="M-6 -50q4 4 0 9M4 -54q-3 6 2 10M11 -46q-5 2-4 7" fill="none" stroke="#C9708A" stroke-width="2" stroke-linecap="round"/>')},
 veterinaria:function(c){return lmBase(50)+lmBox(-36,40,30,14,WALL)+lmGable(-36,40,30,14,14,"#A5CF8E")+lmWin(-30,-24,2,1,9,8,10,0)+lmDoor(-17,10,15)+
  lmSign(-14,-60,11,"#FFFFFF",'<g transform="translate(-14 -60)" fill="#7A5638"><ellipse cx="0" cy="3" rx="4.6" ry="3.8"/><circle cx="-5" cy="-2" r="2"/><circle cx="-1.8" cy="-5.5" r="2"/><circle cx="1.8" cy="-5.5" r="2"/><circle cx="5" cy="-2" r="2"/></g>')+
  lmT(24,4,lmBox(-10,20,14,8,"#E9C08A")+lmGable(-10,20,14,8,9,"#C8823C")+'<path d="M-3 0v-7a3 3 0 0 1 6 0v7z" fill="#5A3A22"/>'+
   '<g transform="translate(-20 2)"><ellipse cx="0" cy="-4" rx="7" ry="4.5" fill="#F2C88A" stroke="'+OUTC+'" stroke-width="1.3"/><circle cx="-7" cy="-9" r="4" fill="#F2C88A" stroke="'+OUTC+'" stroke-width="1.3"/><path d="M-9 -12l-2-4 3 1z" fill="#B98A5A"/><path d="M6 -6q5-3 4-7" stroke="#F2C88A" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>')},
 civil:function(c){return lmBase(54,"#D8C8A8")+
  '<path d="M-46 -22h92" stroke="'+OUTC+'" stroke-width="2"/><rect x="-46" y="-26" width="92" height="6" fill="#8A97A0" stroke="'+OUTC+'" stroke-width="1.6"/>'+
  '<path d="M-42 -20q42-36 84 0" fill="none" stroke="#2F80ED" stroke-width="4"/><path d="M-30 -20v-12M-15 -20v-22M0 -20v-25M15 -20v-22M30 -20v-12" stroke="#2F80ED" stroke-width="2.4"/>'+
  '<rect x="-44" y="-20" width="8" height="22" fill="#B7AFA2" stroke="'+OUTC+'" stroke-width="1.4"/><rect x="36" y="-20" width="8" height="22" fill="#B7AFA2" stroke="'+OUTC+'" stroke-width="1.4"/>'+
  lmT(-26,-26,'<path d="M0 0v-58M0 -58h40M0 -50l10-8M34 -58v14" stroke="#F2B544" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="28" y="-44" width="12" height="8" fill="#8A97A0" stroke="'+OUTC+'" stroke-width="1.2"/>')+
  '<path d="M30 4l5-14 5 14z" fill="#2F80ED" stroke="'+OUTC+'" stroke-width="1.3"/><path d="M32 -2h6" stroke="#fff" stroke-width="2"/>'},
 mecatronica:function(c){return lmBase(52)+lmBox(-38,44,30,14,"#D9DEE2")+lmP([[-38,-30],[-30,-38],[-22,-30],[-14,-38],[-6,-30],[2,-38],[6,-30]],"#F2894F")+lmWin(-32,-22,3,1,8,8,6,0)+lmDoor(-12,12,14,"#8A97A0")+
  '<path d="M-28 -38v-14" stroke="#8A97A0" stroke-width="6"/><circle cx="-28" cy="-56" r="5" fill="#E9EEF1" fill-opacity=".8"/>'+
  lmT(26,2,'<rect x="-10" y="-6" width="20" height="8" rx="2" fill="#5E6B73" stroke="'+OUTC+'" stroke-width="1.4"/><path d="M0 -6L-6 -34L12 -52" fill="none" stroke="#F2894F" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-6" cy="-34" r="4.5" fill="#5E6B73" stroke="'+OUTC+'" stroke-width="1.4"/><path d="M12 -52l8-2M12 -52l4 7" stroke="'+OUTC+'" stroke-width="3" stroke-linecap="round"/>'+
   '<path d="'+gearD(18,-66,10,7,8)+'Z" fill="#F2B544" stroke="'+OUTC+'" stroke-width="1.4"/><circle cx="18" cy="-66" r="3.2" fill="'+WALL+'"/>')},
 aeroespacial:function(c){return lmBase(48,"#C9C2B4")+
  '<path d="M-26 0v-74M-14 0v-74M-26 -18h12M-26 -36h12M-26 -54h12M-26 -10l12-8M-26 -28l12-8M-26 -46l12-8" stroke="#8A97A0" stroke-width="2.2"/>'+
  lmT(8,-4,'<path d="M0 -92c10 10 13 28 11 54H-11c-2-26 1-44 11-54z" fill="#FFFFFF" stroke="'+OUTC+'" stroke-width="1.8"/><path d="M0 -92c5 5 8 11 9 18H-9c1-7 4-13 9-18z" fill="#D8574A" stroke="'+OUTC+'" stroke-width="1.6"/>'+
   '<circle cx="0" cy="-60" r="5.5" fill="'+GLASS+'" stroke="'+OUTC+'" stroke-width="1.6"/><path d="M-11 -46l-10 16h10zM11 -46l10 16h-10z" fill="#D8574A" stroke="'+OUTC+'" stroke-width="1.6"/><path d="M-7 -38h14l-3 8h-8z" fill="#5E6B73" stroke="'+OUTC+'" stroke-width="1.4"/><path d="M-4 -30q4 12 8 0" fill="#F2B544"/>')},
 ambiental:function(c){return lmBase(52)+
  lmT(-18,0,'<path d="M-2 0L0 -78L2 0z" fill="#FFFFFF" stroke="'+OUTC+'" stroke-width="1.6"/><g transform="translate(0 -78)"><path d="M0 0L-4 -30Q0 -34 3 -30z" fill="#FFFFFF" stroke="'+OUTC+'" stroke-width="1.4"/><path d="M0 0L-4 -30Q0 -34 3 -30z" transform="rotate(120)" fill="#FFFFFF" stroke="'+OUTC+'" stroke-width="1.4"/><path d="M0 0L-4 -30Q0 -34 3 -30z" transform="rotate(240)" fill="#FFFFFF" stroke="'+OUTC+'" stroke-width="1.4"/><circle r="3.5" fill="#8A97A0" stroke="'+OUTC+'" stroke-width="1.2"/></g>')+
  lmT(16,2,'<path d="M-12 0v-8M12 0v-8" stroke="#5E6B73" stroke-width="2.2"/><path d="M-16 -8L-8 -22H20L12 -8z" fill="#3F6DA4" stroke="'+OUTC+'" stroke-width="1.6"/><path d="M-12 -15h28M-2 -22l-4 14M8 -22l-4 14" stroke="#9FC2E4" stroke-width="1.2"/>')+lmTree(36,0,.9)},
 computacion:function(c){return lmBase(52)+
  lmT(-2,0,'<rect x="-36" y="-66" width="64" height="44" rx="5" fill="#2A3A46" stroke="'+OUTC+'" stroke-width="1.8"/><rect x="-31" y="-61" width="54" height="34" rx="2" fill="#3F7DA6"/><path d="M-16 -50l-7 6 7 6M8 -50l7 6-7 6M-1 -53l-4 18" fill="none" stroke="#E9F4FB" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'+
   '<path d="M-8 -22h12l3 12h-18z" fill="#8A97A0" stroke="'+OUTC+'" stroke-width="1.5"/>'+lmBox(-26,48,10,14,"#D9DEE2")+lmWin(-22,-8,6,1,4,3,3,0))},
 datos:function(c){return lmBase(50)+lmBox(-34,30,52,12,"#E7EEF3")+lmWin(-29,-46,2,4,8,6,4,5)+lmDoor(-24,9,10,GLASS)+
  lmT(16,-2,'<path d="M-2 0v-20M22 0v-20" stroke="#5E6B73" stroke-width="2.4"/><rect x="-8" y="-62" width="36" height="42" rx="3" fill="#FFFFFF" stroke="'+OUTC+'" stroke-width="1.7"/><rect x="-3" y="-34" width="6" height="10" fill="#5BA3D0"/><rect x="5" y="-44" width="6" height="20" fill="#3F7DA6"/><rect x="13" y="-40" width="6" height="16" fill="#5BA3D0"/><rect x="21" y="-54" width="5" height="30" fill="#F2B544"/><path d="M-3 -46l9-6 8 4 10-8" fill="none" stroke="#2F80ED" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>')},
 biotec:function(c){return lmBase(50)+lmBox(-36,36,26,12,WALL)+'<path d="M-36 -26h36l12-6" fill="none" stroke="#2D6A8A" stroke-width="3"/>'+lmWin(-30,-20,3,1,7,7,4,0)+
  lmT(20,0,'<path d="M-10 0C-10 -20 10 -24 10 -44S-10 -68 -10 -86M10 0C10 -20 -10 -24 -10 -44S10 -68 10 -86" fill="none" stroke="#2D6A8A" stroke-width="4.5" stroke-linecap="round"/><path d="M-7 -10h14M-6 -24h12M-8 -36h16M-7 -54h14M-6 -66h12M-8 -78h16" stroke="#7FB59A" stroke-width="3" stroke-linecap="round"/>')+
  lmT(-22,-26,'<path d="M-5 0v-14h10V0l7 14a3 3 0 0 1-3 4H-11a3 3 0 0 1-3-4z" transform="translate(0 -6) scale(.9)" fill="#BFE6D3" stroke="'+OUTC+'" stroke-width="1.6"/>')},
 fisica:function(c){return lmBase(50)+lmBox(-30,48,26,14,"#E3E7EE")+
  '<path d="M-28 -26a26 24 0 0 1 52 0z" fill="#8FA9C2" stroke="'+OUTC+'" stroke-width="1.8"/><path d="M-2 -50v24" stroke="#5E7C96" stroke-width="5"/><path d="M-6 -38l26 -24" stroke="#2A3640" stroke-width="7" stroke-linecap="round"/><path d="M16 -58l6-6" stroke="'+GLASS+'" stroke-width="7" stroke-linecap="round"/>'+lmDoor(-6,10,13)+
  lmT(30,-62,'<circle r="3.4" fill="#F2B544"/><ellipse rx="15" ry="5.5" fill="none" stroke="#6FA8DC" stroke-width="2.2"/><ellipse rx="15" ry="5.5" transform="rotate(60)" fill="none" stroke="#6FA8DC" stroke-width="2.2"/><ellipse rx="15" ry="5.5" transform="rotate(-60)" fill="none" stroke="#6FA8DC" stroke-width="2.2"/>')},
 derecho:function(c){var cols="";for(var i=0;i<5;i++)cols+='<rect x="'+(-30+i*13)+'" y="-36" width="6" height="30" fill="#FFFFFF" stroke="'+OUTC+'" stroke-width="1.3"/>';
  return lmBase(52)+lmBox(-36,62,6,12,"#E9E3D6")+cols+lmT(0,-36,lmBox(-36,62,5,12,"#E9E3D6"))+lmP([[-38,-41],[-5,-58],[28,-41]],"#F2EBDD")+
  lmT(-5,-60,'<path d="M0 0v-22M-16 -18h32" stroke="#A8793A" stroke-width="2.8" stroke-linecap="round"/><path d="M-16 -18l-6 11h12zM16 -18l-6 11h12z" fill="#F2B544" stroke="'+OUTC+'" stroke-width="1.3"/><circle cx="0" cy="-24" r="3" fill="#A8793A"/>')},
 negocios:function(c){return lmBase(52)+lmBox(-34,22,72,10,"#BFD6E6")+lmWin(-30,-66,2,6,6,5,4,5)+lmBox(-8,20,50,10,"#F4E7C4")+lmWin(-4,-44,2,4,5,5,4,5)+
  lmT(30,-6,'<path d="M-14 0h28v-20h-28z" fill="#A8793A" stroke="'+OUTC+'" stroke-width="1.7"/><path d="M-5 -20v-5h10v5" fill="none" stroke="'+OUTC+'" stroke-width="2.2"/><path d="M-14 -11h28" stroke="#7A5638" stroke-width="1.6"/><rect x="-2.5" y="-14" width="5" height="5" fill="#F2B544"/>')+
  '<path d="M-28 -84l8-10 6 6 10-14" fill="none" stroke="#7FB59A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-6 -102h4v4" fill="none" stroke="#7FB59A" stroke-width="3" stroke-linecap="round"/>'},
 finanzas:function(c){var cols="";for(var i=0;i<4;i++)cols+='<rect x="'+(-26+i*14)+'" y="-30" width="6" height="26" fill="#FFFFFF" stroke="'+OUTC+'" stroke-width="1.3"/>';
  return lmBase(50)+lmBox(-32,52,4,12,"#E9E3D6")+cols+lmT(0,-30,lmBox(-32,52,5,12,"#E9E3D6"))+lmP([[-34,-35],[-6,-50],[22,-35]],"#F2EBDD")+
  lmT(30,-40,'<ellipse cx="0" cy="4" rx="16" ry="16" fill="#C98F2A" stroke="'+OUTC+'" stroke-width="1.6"/><circle r="16" fill="#F2B544" stroke="'+OUTC+'" stroke-width="1.8"/><circle r="11.5" fill="none" stroke="#C98F2A" stroke-width="1.6"/><path d="M4.5 -5.5c-1-1.6-2.7-2.4-4.5-2.4-2.6 0-4.5 1.4-4.5 3.2s1.8 2.6 4.5 3.2 4.5 1.4 4.5 3.2-2 3.2-4.5 3.2c-2 0-3.8-.8-4.6-2.2M0 -10v20" fill="none" stroke="#7A5420" stroke-width="2" stroke-linecap="round"/>')},
 educacion:function(c){return lmBase(52)+lmBox(-38,52,30,12,"#F3D9A6")+lmGable(-38,52,30,12,14,"#D8574A")+lmWin(-33,-24,4,1,7,8,6,0)+lmDoor(-16,10,14)+
  lmT(-12,-44,'<rect x="-5" y="-16" width="10" height="16" fill="#F3D9A6" stroke="'+OUTC+'" stroke-width="1.4"/><path d="M-7 -16l7-9 7 9z" fill="#D8574A" stroke="'+OUTC+'" stroke-width="1.4"/><path d="M-2.5 -4a2.5 3 0 0 1 5 0z" fill="#F2B544"/>')+
  lmT(30,2,'<g transform="rotate(-18)"><rect x="-4.5" y="-50" width="9" height="40" fill="#F2B544" stroke="'+OUTC+'" stroke-width="1.6"/><rect x="-4.5" y="-56" width="9" height="6" fill="#E8A0A8" stroke="'+OUTC+'" stroke-width="1.4"/><path d="M-4.5 -10L0 2L4.5 -10z" fill="#F4E3C3" stroke="'+OUTC+'" stroke-width="1.4"/><path d="M-1.5 -2L0 2L1.5 -2z" fill="'+OUTC+'"/></g>')},
 arquitectura:function(c){return lmBase(52)+lmBox(-34,30,22,12,"#ECE6DE")+lmT(-14,-22,lmBox(-14,40,16,12,"#B88AA8"))+lmWin(-30,-16,2,1,10,8,6,0)+'<rect x="-10" y="-34" width="30" height="7" fill="'+GLASS+'" stroke="'+OUTC+'" stroke-width="1.1"/>'+
  lmT(26,0,'<path d="M0 -70L-14 0M0 -70L14 0" stroke="#5E6B73" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="-70" r="5" fill="#F2B544" stroke="'+OUTC+'" stroke-width="1.6"/><path d="M-10 -24q10 6 20 0" fill="none" stroke="#5E6B73" stroke-width="2.4"/><path d="M14 0l2 4" stroke="#2F80ED" stroke-width="3" stroke-linecap="round"/>')+
  '<path d="M-40 4l20-6 10 8-20 6z" fill="#7EA9D8" stroke="'+OUTC+'" stroke-width="1.3"/><path d="M-34 4l10-3M-30 7l10-3" stroke="#FFFFFF" stroke-width="1"/>'},
 moda:function(c){return lmBase(50)+lmBox(-34,40,32,12,"#F7E8EC")+'<path d="M-36 -32h44l-4 9h-36z" fill="#D98C9C" stroke="'+OUTC+'" stroke-width="1.6"/><path d="M-26 -32l-2 9M-14 -32l-1 9M-2 -32l0 9" stroke="#FFFFFF" stroke-width="3"/>'+lmWin(-29,-18,1,1,18,14,0,0)+lmDoor(-6,10,15)+
  lmT(-20,-56,'<path d="M0 -10a4 4 0 1 1 4 4v3L-16 8h32L4 -3" fill="none" stroke="#5E6B73" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>')+
  lmT(26,2,'<path d="M0 0v-10M-7 0h14" stroke="#5E6B73" stroke-width="2.4" stroke-linecap="round"/><path d="M-9 -10c-2-14 2-22 4-30h10c2 8 6 16 4 30z" fill="#D98C9C" stroke="'+OUTC+'" stroke-width="1.6"/><path d="M-5 -40c0-6 10-6 10 0" fill="#F2C9A8" stroke="'+OUTC+'" stroke-width="1.4"/><path d="M-6 -30h12" stroke="#F2B544" stroke-width="2.4"/><circle cx="0" cy="-48" r="4" fill="#5E6B73"/>')},
 comunicacion:function(c){return lmBase(50)+lmBox(-36,34,26,12,"#E8E2F0")+lmWin(-31,-20,3,1,7,7,4,0)+
  '<path d="M-22 -26l-8 -50h4l8 50M-22 -26l8 -50h-4l-8 50M-30 -60h16M-28 -46h12" stroke="#9E86BF" stroke-width="2.2" fill="none"/><circle cx="-22" cy="-78" r="4" fill="#2F80ED" stroke="'+OUTC+'" stroke-width="1.3"/><path d="M-33 -86a14 14 0 0 1 22 0M-37 -91a20 20 0 0 1 30 0" fill="none" stroke="#9E86BF" stroke-width="2" stroke-linecap="round"/>'+
  lmT(24,2,'<path d="M0 0v-14M-8 0h16" stroke="#5E6B73" stroke-width="2.6" stroke-linecap="round"/><path d="M-10 -26a10 10 0 0 0 20 0" fill="none" stroke="#5E6B73" stroke-width="2.4"/><rect x="-7" y="-50" width="14" height="28" rx="7" fill="#2A3640" stroke="'+OUTC+'" stroke-width="1.4"/><path d="M-7 -40h14M-7 -34h14" stroke="#8A97A0" stroke-width="1.4"/>')},
 cine:function(c){var bulbs="";for(var i=0;i<7;i++)bulbs+='<circle cx="'+(-34+i*8)+'" cy="-30" r="2" fill="#F2B544"/>';
  return lmBase(52)+lmBox(-38,50,34,12,"#5C4470")+'<rect x="-36" y="-36" width="46" height="12" fill="#2A2033" stroke="'+OUTC+'" stroke-width="1.4"/>'+bulbs+'<rect x="-27" y="-34" width="28" height="7" fill="#F7F2E8"/><path d="M-24 -30.5h22" stroke="#7C5C8E" stroke-width="2"/>'+lmDoor(-20,14,16,"#C8823C")+
  lmT(28,-4,'<rect x="-14" y="-24" width="28" height="22" rx="2" fill="#2A3640" stroke="'+OUTC+'" stroke-width="1.6"/><path d="M-10 -20h20M-10 -14h20M-10 -8h14" stroke="#8A97A0" stroke-width="1.4"/><g transform="rotate(-18 -14 -24)"><rect x="-14" y="-32" width="28" height="8" fill="#FFFFFF" stroke="'+OUTC+'" stroke-width="1.6"/><path d="M-9 -32l-4 8M-1 -32l-4 8M7 -32l-4 8" stroke="#2A3640" stroke-width="2.4"/></g>')+
  lmT(-26,-58,'<circle r="11" fill="#2A3640" stroke="'+OUTC+'" stroke-width="1.4"/><circle r="3" fill="#8A97A0"/><circle cx="0" cy="-6" r="2.4" fill="#8A97A0"/><circle cx="5.7" cy="1.9" r="2.4" fill="#8A97A0"/><circle cx="-5.7" cy="1.9" r="2.4" fill="#8A97A0"/>')}
};
function poiSVG(c){
 /* carreras con ilustración isométrica: se usa la estructura (el lugar donde se ejerce), centrada en la puerta del nodo */
 if(typeof ART!=="undefined"&&ART.has(c.id)){isoDefs();return '<g transform="translate(0 8) scale(.84)">'+ART.get(c.id,1,"s")+'</g>'}
 return '<g transform="scale(.92)">'+(LM[c.id]?LM[c.id](c):lmBase(40))+'</g>'}
/* degradados de las ilustraciones (halos, reflectores): una sola vez en el documento */
function isoDefs(){if(document.getElementById("isoDefsDoc")||typeof ENV==="undefined")return;var d=document.createElement("div");d.innerHTML='<svg id="isoDefsDoc" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+ENV.DEFS+'</defs></svg>';document.body.insertBefore(d.firstChild,document.body.firstChild)}



/* ---------- estado ---------- */
function blankState(){return {interests:[],custom:[],res:{},rate:{},seen:{},st:{},chest:{},at:null,edo:null,nick:"",grado:null,edad:null,meta:null,flow:null,pick:[],pk:0,stp:{},skin:null,ip:[],ipd:null,les:{},int:{},auto:{},ver:{},lp:{},bet:{},mig:{},skw:{}}}
var S=blankState();
/* lo guardado puede venir viejo o dañado: cada campo se acepta solo si tiene la forma esperada */
function OBJ(x,d){return x&&typeof x==="object"&&!Array.isArray(x)?x:(d===undefined?{}:d)}
try{var raw=localStorage.getItem(KEY);if(raw){var p=JSON.parse(raw);S.interests=Array.isArray(p.interests)?p.interests.filter(function(x){return typeof x==="string"}):[];S.custom=(Array.isArray(p.custom)?p.custom:[]).filter(function(w){return typeof w==="string"}).map(function(w){return w.replace(/\s+/g," ").trim()}).filter(function(w,i,a){return w.length>1&&a.findIndex(function(x){return topicKey(x)===topicKey(w)})===i});S.res=OBJ(p.res);S.rate=OBJ(p.rate);S.seen=OBJ(p.seen);S.st=OBJ(p.st);S.chest=OBJ(p.chest);S.at=p.at||null;S.edo=typeof p.edo==="string"?p.edo:null;S.nick=typeof p.nick==="string"?p.nick.slice(0,20):"";S.grado=typeof p.grado==="string"?p.grado:null;S.edad=typeof p.edad==="number"&&p.edad>0&&p.edad<100?p.edad:null;S.meta=OBJ(p.meta,null);S.flow=typeof p.flow==="string"?p.flow:null;S.stp=OBJ(p.stp);S.pk=p.pk?1:0;
 /* mapa personal: quien ya tenía avance con el mapa completo conserva sus carreras con avance como elegidas y ve una vez la pantalla de elección */
 S.skin=typeof p.skin==="string"?p.skin:null;
 /* v161: las dudas que se guardan desde Rumbo (antes se perdían al recargar) y los secretos encontrados (S.eggs) */
 S.dudas=Array.isArray(p.dudas)?p.dudas.filter(function(x){return x&&typeof x.q==="string"}).map(function(x){return {t:+x.t||0,q:x.q.slice(0,1000)}}).slice(-30):[];
 S.eggs=OBJ(p.eggs);S.days=Array.isArray(p.days)?p.days.filter(function(x){return typeof x==="string"&&/^\d{4}-\d\d-\d\d$/.test(x)}).slice(-60):[];S.dia=p.dia&&typeof p.dia==="object"?p.dia:{};S.edoGo=Array.isArray(p.edoGo)?p.edoGo.filter(function(x){return typeof x==="string"&&/^[A-Z]{3}$/.test(x)}).slice(0,32):[];S.edoJob=Array.isArray(p.edoJob)?p.edoJob.filter(function(x){return typeof x==="string"&&/^[A-Z]{3}$/.test(x)}).slice(0,32):[];S.door=p.door&&typeof p.door==="object"?p.door:{};S.chest=p.chest&&typeof p.chest==="object"?p.chest:(S.chest||{});["les","int","auto","ver","lp","bet","mig","skw"].forEach(function(k){S[k]=p[k]&&typeof p[k]==="object"?p[k]:{}});S.ip=Array.isArray(p.ip)?p.ip:[];S.ipd=p.ipd&&typeof p.ipd.a==="string"?p.ipd:null;S.pick=Array.isArray(p.pick)?p.pick.filter(function(id,i,a){return byId[id]&&a.indexOf(id)===i}):C.filter(function(c){return S.res[c.id]||S.rate[c.id]!=null||(S.st[c.id]&&S.st[c.id].hace)}).map(function(c){return c.id})}}catch(e){}
S.interests=S.interests.filter(function(id){return LAB[id]});
/* si el navegador no deja guardar (modo privado estricto, almacenamiento lleno), se avisa una sola vez */
var saveWarned=false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){if(!saveWarned){saveWarned=true;setTimeout(function(){toast("Este navegador no deja guardar: tu avance se borrará al cerrar")},900)}}}

var AFF={};
var IPM=null;
function computeAff(){
 var sel=new Set(S.interests),max=0;AFF={};
 IPM=null;try{var le=S.ip&&S.ip.length?S.ip[S.ip.length-1]:null;if(le&&le.v==="sf"){IPM={};ipMatch(le.s,10).forEach(function(x){IPM[x.id]=x.m})}else if(le&&typeof ipReady==="function"&&ipReady(le.v)){IPM={};ipMatch(le.s,ipMax(le.v)).forEach(function(x){IPM[x.id]=x.m})}}catch(e){IPM=null}
 C.forEach(function(c){
  var tags=c.tags.split(" ");
  var m=tags.filter(function(t){return sel.has(t)}).map(function(t){return LAB[t]});
  var hay=norm(c.name+" "+c.desc+" "+tags.map(function(t){return LAB[t]||t}).join(" ")+" "+AREAS[c.area].n);
  S.custom.forEach(function(w){
   var hit=norm(w).split(/\s+/).some(function(q){return q.length>2&&hay.indexOf(q)>-1});
   if(hit)m.push(w);
  });
  AFF[c.id]={score:m.length,matches:m};
  /* si hiciste el test de intereses, tus resultados también cuentan (hasta 2 puntos) */
  if(IPM&&IPM[c.id]!=null){AFF[c.id].score+=2*IPM[c.id];if(IPM[c.id]>.6)m.push("tu test de intereses")}
  if(AFF[c.id].score>max)max=AFF[c.id].score;
 });
 C.forEach(function(c){var a=AFF[c.id];a.aff=max?Math.max(.12,a.score/max):.35;a.r=55+70*a.aff});
}

/* ---------- iconos, logo y Rumbo ---------- */
var IC={
 x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
 arrow:'<svg class="ico go" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 check:'<svg class="ck" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 bulb:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5a6.5 6.5 0 0 0-4 11.6c.6.5 1 1.2 1 1.9v.5h6V16c0-.7.4-1.4 1-1.9a6.5 6.5 0 0 0-4-11.6zM9.5 18.5h5a.5.5 0 0 1 .5.5v.5a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2V19a.5.5 0 0 1 .5-.5z"/></svg>',
 yes:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l2.2 6.3 6.3 2.2-6.3 2.2L12 19.5l-2.2-6.3L3.5 11l6.3-2.2z"/><circle cx="19" cy="19" r="1.8"/></svg>',
 mid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3.5 12c2.2-3 4.5-3 6.5 0s4.3 3 6.5 0 3-3 4 0"/></svg>',
 no:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>'
};
function logo(){return '<svg viewBox="44 62 388 388" width="100%" height="100%" aria-hidden="true" style="color:var(--ink)"><g fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"><path d="M80 108L110 98L256 334L222 352Z"/><path d="M396 108L366 98L220 334L254 352Z"/></g><path d="M80 78L110 98L80 108Z" fill="#8E929C" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/><path d="M396 78L366 98L396 108Z" fill="#26408A" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/><circle cx="238" cy="378" r="41" fill="var(--bg,#F7F5EA)" stroke="currentColor" stroke-width="24"/><circle cx="238" cy="378" r="11" fill="currentColor"/></svg>'}
/* Rumbo en capas, calcado de la ilustración (coordenadas en px del original, escaladas por M):
   sombra, piernas, capucha (detrás), flecha, globo, cara, correa que cruza la frente (delante) y gafas */
var rbN=0;
/* versión anterior, solo para la comparación en #art */
function rumboSVGOld(){
 var INK="#111C3C",W="#FFFFFF",OL="#412D19",GOL="#1E1A1C",SHELL="#90512D",STRAP="#C8823C",STRAPL="#DA9A58",LEG="#3B6296",LEGD="#2F5079",LAND="#789198",SEA="#F7DCBC",GLD="#F1A43E",RIM="#F4D2A7",LENS="#9EB4B3",LSH="#3B4766",CHK="#EFA187",id="rbc"+(++rbN);
 var M='<g transform="matrix(.195 0 0 .195 .275 -5.41)">',E='</g>',C='cx="263" cy="322"';
 return '<svg viewBox="0 0 100 100" aria-hidden="true">'+
 '<defs><clipPath id="'+id+'"><circle '+C+' r="118"/></clipPath></defs>'+
 '<ellipse class="rb-sh" cx="49.4" cy="91.5" rx="24.4" ry="3.1"/>'+
 '<g class="rb-f"><g class="rb-b">'+
  '<g class="rb-legL">'+M+'<path d="M180 366H222V482Q222 498 206 498H170Q150 498 152 482Q154 466 170 452Z" fill="'+LEG+'"/><path d="M152 484Q154 498 170 498H206Q222 498 222 484Z" fill="'+LEGD+'"/>'+E+'</g>'+
  '<g class="rb-legR">'+M+'<path d="M268 366H312L318 410Q322 452 334 466Q342 482 332 494Q326 498 312 498H282Q268 498 268 484Z" fill="'+LEG+'"/><path d="M268 484Q268 498 282 498H312Q326 498 332 494Q338 490 338 484Z" fill="'+LEGD+'"/>'+E+'</g>'+
  '<g class="rb-head">'+M+
   /* capucha detrás: hombros, orejera izquierda colgante y lado derecho */
   '<path d="M132 392Q112 382 108 350Q104 300 108 252Q113 222 130 200Q160 165 205 148Q245 138 285 142Q330 152 362 190Q388 226 395 262Q400 294 390 314Q378 322 370 308Q300 262 263 300Q170 330 158 382Q150 398 132 392Z" fill="'+SHELL+'" stroke="'+OL+'" stroke-width="7" stroke-linejoin="round"/>'+
   '<path d="M156 205Q176 162 245 144Q324 148 356 198Z" fill="'+OL+'"/>'+
   '<path d="M112 240Q116 214 132 196L158 176L166 196Q148 214 140 244Z" fill="'+STRAP+'" stroke="'+OL+'" stroke-width="5" stroke-linejoin="round"/>'+
   E+
   '<g class="rb-n">'+M+'<rect x="236" y="92" width="14" height="54" rx="7" fill="#F2C88A"/><path d="M243 36Q248 36 251 42L279 88Q284 98 272 98H214Q202 98 207 88L235 42Q238 36 243 36Z" fill="'+GLD+'"/>'+E+'</g>'+
   M+
   /* globo */
   '<circle '+C+' r="120" fill="'+SEA+'"/>'+
   '<g clip-path="url(#'+id+')">'+
    '<g fill="none" stroke="'+LAND+'" stroke-opacity=".14" stroke-width="3"><ellipse '+C+' rx="56" ry="120"/><path d="M143 322H383M150 270Q263 290 376 270M150 374Q263 354 376 374"/></g>'+
    '<g fill="'+LAND+'">'+
     '<path d="M130 200H262Q274 220 262 232Q248 236 246 250Q244 266 226 266Q212 268 214 282Q212 300 192 298Q178 296 172 306Q166 318 150 318H130Z"/>'+
     '<path d="M256 200H300Q292 220 278 226Q268 236 258 230Z"/>'+
     '<path d="M130 352Q150 344 166 352Q180 344 196 354Q214 352 226 366Q244 374 240 392Q236 404 242 418Q244 434 228 446L130 460Z"/>'+
     '<path d="M296 460L300 410Q296 394 312 388Q318 376 334 380Q344 368 360 370Q372 364 392 368L400 460Z"/>'+
    '</g>'+
   '</g>'+
   '<circle '+C+' r="120" fill="none" stroke="'+GOL+'" stroke-width="7"/>'+
   '<circle cx="188" cy="333" r="20" fill="'+CHK+'"/><circle cx="334" cy="333" r="20" fill="'+CHK+'"/>'+
   E+
   '<g class="rb-face">'+M+
    '<g data-p="idle meh talk sad"><g class="rb-gaze"><g class="rb-eyes"><g class="rb-eL"><ellipse cx="220" cy="295" rx="17" ry="19" fill="'+INK+'"/><circle cx="225" cy="287" r="5.5" fill="'+W+'"/></g><g class="rb-eR"><ellipse cx="303" cy="295" rx="17" ry="19" fill="'+INK+'"/><circle cx="308" cy="287" r="5.5" fill="'+W+'"/></g></g></g></g><g data-p="wow"><g class="rb-gaze"><g class="rb-eyes"><ellipse cx="220" cy="292" rx="21" ry="25" fill="'+INK+'"/><ellipse cx="303" cy="292" rx="21" ry="25" fill="'+INK+'"/><circle cx="227" cy="282" r="7" fill="'+W+'"/><circle cx="310" cy="282" r="7" fill="'+W+'"/><circle cx="214" cy="302" r="3" fill="'+W+'"/><circle cx="297" cy="302" r="3" fill="'+W+'"/></g></g></g><ellipse data-p="wow" cx="262" cy="346" rx="12" ry="15" fill="'+INK+'"/><g data-p="wink"><g class="rb-eyes"><ellipse cx="220" cy="295" rx="17" ry="19" fill="'+INK+'"/><circle cx="225" cy="287" r="5.5" fill="'+W+'"/></g><path d="M287 298Q303 282 319 298" fill="none" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"/></g><path data-p="wink" d="M236 334Q266 360 294 328" fill="none" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"/>'+
    '<g data-p="happy" fill="none" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"><path d="M204 300Q220 278 236 300"/><path d="M287 300Q303 278 319 300"/></g>'+
    '<g data-p="think"><g class="rb-eyes"><ellipse cx="227" cy="287" rx="16" ry="18" fill="'+INK+'"/><ellipse cx="310" cy="287" rx="16" ry="18" fill="'+INK+'"/><circle cx="232" cy="280" r="5" fill="'+W+'"/><circle cx="315" cy="280" r="5" fill="'+W+'"/></g></g>'+
    '<g data-p="no" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"><path d="M205 296H235"/><path d="M288 296H318"/></g>'+
    '<path data-p="idle" d="M232 330Q262 362 292 330" fill="none" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"/>'+
    '<path data-p="happy" d="M230 326Q262 372 294 326Z" fill="'+INK+'" stroke="'+INK+'" stroke-width="7" stroke-linejoin="round"/>'+
    '<circle data-p="think" cx="270" cy="342" r="10" fill="'+INK+'"/>'+
    '<ellipse data-p="talk" class="rb-mouth" cx="262" cy="340" rx="17" ry="14" fill="'+INK+'"/>'+
    '<path data-p="meh" d="M240 340H284" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"/>'+
    '<path data-p="no sad" d="M238 352Q262 332 286 352" fill="none" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"/>'+
   E+'</g>'+
   M+
   /* correa: cruza la frente, baja por la derecha y sale a la izquierda como lengüeta */
   '<path d="M70 268Q66 252 86 248Q120 244 152 238Q190 214 238 200Q290 188 335 208Q368 226 384 254Q394 272 392 290Q388 300 380 290Q374 268 358 246Q336 220 300 214Q262 210 222 226Q186 240 162 258Q150 268 140 276Q110 284 84 282Q72 280 70 268Z" fill="'+STRAP+'" stroke="'+OL+'" stroke-width="7" stroke-linejoin="round"/>'+
   '<path d="M90 258Q126 254 158 247Q198 222 240 210Q290 200 328 216Q356 232 372 256" fill="none" stroke="'+STRAPL+'" stroke-width="5" stroke-linecap="round" stroke-opacity=".75"/>'+
   /* gafas */
   '<g transform="rotate(12 306 163)"><ellipse cx="306" cy="163" rx="46" ry="31" fill="'+RIM+'" stroke="'+OL+'" stroke-width="7"/><ellipse cx="306" cy="167" rx="30" ry="17" fill="'+LENS+'" stroke="'+OL+'" stroke-width="5"/><path d="M277 166Q281 151 306 150Q331 151 335 165Q324 158 306 158Q288 158 277 166Z" fill="'+LSH+'"/></g>'+
   '<g transform="rotate(-8 208 167)"><ellipse cx="208" cy="167" rx="52" ry="33" fill="'+RIM+'" stroke="'+OL+'" stroke-width="7"/><ellipse cx="205" cy="172" rx="33" ry="18" fill="'+LENS+'" stroke="'+OL+'" stroke-width="5"/><path d="M173 171Q178 155 205 154Q232 155 237 169Q225 162 205 162Q185 162 173 171Z" fill="'+LSH+'"/></g>'+
   E+
  '</g>'+
 '</g></g></svg>';
}
/* Rumbo: globo terráqueo con gorro de aviador, gafas, flecha dorada y piernas.
   Construcción: esfera con luz arriba a la izquierda y continentes proyectados sobre su curva; el gorro envuelve la cabeza,
   sus solapas cuelgan de los lados y proyectan sombra; las gafas descansan en el gorro con su correa; la flecha nace de un anillo.
   Coordenadas del dibujo original (520), escaladas por M. Las clases (rb-b, rb-head, rb-n, rb-face, rb-eyes…) mueven las animaciones. */
/* pasada anterior (gorro y solapas por delante), solo para comparar en #art */
function rumboSVGv2(){
 var INK="#111C3C",W="#FFFFFF",id="rbc"+(++rbN),gs=id+"s",gc=id+"k",gh=id+"h";
 var LEG="#3B6296",LEGL="#5C84B8",LEGD="#2B4B73",SOLE="#22395A";
 var CAP="#9C5B33",CAPL="#BD7C4E",CAPS="#7A4424",CAPD="#5E331A",LIN="#EBCFA6",STRAP="#C8823C",STRAPL="#E3A866",BR="#D9A15A",BRD="#A8743A",LENS="#9EC3C8",LAND="#7E9AA5";
 var M='<g transform="matrix(.195 0 0 .195 .275 -5.41)">',E='</g>',C='cx="263" cy="322"';
 /* continentes en coordenadas planas del disco; se proyectan sobre la esfera (más apretados cerca del borde) */
 function sph(pts){return pts.map(function(q){var r=Math.hypot(q[0],q[1])||1e-6,t=Math.min(1,r)*Math.PI/2,k=Math.sin(t)/r;return [263+q[0]*k*120,322+q[1]*k*120]})}
 function sm(q){var n=q.length,d="M"+q[0][0].toFixed(1)+" "+q[0][1].toFixed(1);for(var i=0;i<n;i++){var p0=q[(i-1+n)%n],p1=q[i],p2=q[(i+1)%n],p3=q[(i+2)%n];d+="C"+(p1[0]+(p2[0]-p0[0])/6).toFixed(1)+" "+(p1[1]+(p2[1]-p0[1])/6).toFixed(1)+" "+(p2[0]-(p3[0]-p1[0])/6).toFixed(1)+" "+(p2[1]-(p3[1]-p1[1])/6).toFixed(1)+" "+p2[0].toFixed(1)+" "+p2[1].toFixed(1)}return d+"Z"}
 var LANDS=[[[-1.02,-.36],[-.78,-.74],[-.4,-.95],[-.04,-.9],[-.08,-.64],[-.26,-.52],[-.34,-.28],[-.58,-.12],[-.86,-.06]],[[.2,-.9],[.46,-.84],[.42,-.66],[.24,-.7]],[[-1.02,.24],[-.74,.2],[-.52,.32],[-.32,.46],[-.27,.72],[-.46,.98],[-.92,.74]],[[.34,.98],[.32,.62],[.5,.5],[.72,.4],[1.02,.42],[1.02,.82]]];
 var land=LANDS.map(function(L){return '<path d="'+sm(sph(L.map(function(q){return [q[0]*.8,q[1]*.8]})))+'"/>'}).join("");
 var flapL="M148 246C140 276 140 308 152 326C162 340 180 334 182 318C184 296 182 270 178 246Z",flapR="M378 246C386 276 386 308 374 326C364 340 346 334 344 318C342 296 344 270 348 246Z";
 var cap="M146 250C142 184 194 136 263 132C332 136 384 184 380 250C350 222 310 208 263 208C216 208 176 222 146 250Z";
 var band="M146 250C176 222 216 208 263 208C310 208 350 222 380 250L380 264C350 236 310 222 263 222C216 222 176 236 146 264Z";
 var legL="M184 396C182 426 180 452 178 466C162 468 150 476 150 486C150 494 160 498 176 498L212 498C222 498 226 492 224 482C222 462 222 426 224 396Z";
 var legR="M302 396C304 426 306 452 310 466C326 468 338 476 338 486C338 494 328 498 312 498L276 498C266 498 262 492 264 482C266 462 266 426 264 396Z";
 function leg(d,cls,lit){return '<g class="'+cls+'">'+M+'<clipPath id="'+id+cls+'"><path d="'+d+'"/></clipPath><path d="'+d+'" fill="'+LEG+'"/><g clip-path="url(#'+id+cls+')"><path d="M'+(lit?"150 380L196 380L190 500L140 500":"240 380L320 380L340 500L250 500")+'Z" fill="'+(lit?LEGL:LEGD)+'" opacity=".75"/><rect x="140" y="384" width="220" height="62" fill="'+LEGD+'" opacity=".45"/><rect x="140" y="486" width="220" height="14" fill="'+SOLE+'"/></g>'+E+'</g>'}
 return '<svg viewBox="0 0 100 100" aria-hidden="true">'+
 '<defs><clipPath id="'+id+'"><circle '+C+' r="120"/></clipPath>'+
  '<radialGradient id="'+gs+'" cx="38%" cy="32%" r="72%"><stop offset="0" stop-color="#FFF6E6"/><stop offset=".42" stop-color="#F7DCBC"/><stop offset=".82" stop-color="#E7BE94"/><stop offset="1" stop-color="#D2A57A"/></radialGradient>'+
  '<radialGradient id="'+gh+'" cx="34%" cy="28%" r="70%"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".24"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".78" stop-color="#5B3A1E" stop-opacity="0"/><stop offset="1" stop-color="#5B3A1E" stop-opacity=".22"/></radialGradient>'+
  '<radialGradient id="'+gc+'"><stop offset="0" stop-color="#EE8270" stop-opacity="1"/><stop offset=".6" stop-color="#EE8270" stop-opacity=".45"/><stop offset="1" stop-color="#F08C78" stop-opacity="0"/></radialGradient>'+
 '</defs>'+
 '<ellipse class="rb-sh" cx="49.4" cy="91.5" rx="22.4" ry="2.9"/>'+
 /* sombras de contacto bajo cada pie */
 '<g class="rb-sh2">'+M+'<ellipse cx="188" cy="499" rx="40" ry="6" fill="#13213F" opacity=".22"/><ellipse cx="300" cy="499" rx="40" ry="6" fill="#13213F" opacity=".22"/>'+E+'</g>'+
 '<g class="rb-f"><g class="rb-b">'+
  leg(legL,"rb-legL",true)+leg(legR,"rb-legR",false)+
  '<g class="rb-head">'+
   /* flecha: nace dentro del gorro; el anillo la sujeta (va con el gorro) */
   '<g class="rb-n">'+M+'<rect x="236" y="92" width="14" height="60" rx="5" fill="#E8B36A"/><rect x="243" y="92" width="7" height="60" fill="#C98A3A"/><path d="M243 36Q248 36 251 42L279 88Q284 98 272 98H214Q202 98 207 88L235 42Q238 36 243 36Z" fill="#F1A43E"/><path d="M243 36Q248 36 251 42L279 88Q284 98 272 98H243Z" fill="#D9862A"/><path d="M226 84L243 50" stroke="#FFD9A0" stroke-width="5" stroke-linecap="round"/>'+E+'</g>'+
   M+
   /* globo: esfera con degradado, continentes que siguen la curva y luz/sombra encima */
   '<circle '+C+' r="120" fill="url(#'+gs+')"/>'+
   '<g clip-path="url(#'+id+')">'+
    '<g fill="none" stroke="'+LAND+'" stroke-opacity=".16" stroke-width="3"><ellipse '+C+' rx="62" ry="120"/><path d="'+sm(sph([[-1,0],[-.5,.06],[0,.08],[.5,.06],[1,0],[.5,-.02],[0,-.02],[-.5,-.02]]))+'"/></g>'+
    '<g fill="'+LAND+'">'+land+'</g>'+
    '<circle '+C+' r="120" fill="url(#'+gh+')"/>'+
    /* sombra del gorro sobre la frente y de las solapas sobre los lados */
    '<path d="'+band+'" fill="#3A2412" opacity=".16" transform="translate(4 12)"/>'+
    '<path d="'+flapL+'" fill="#3A2412" opacity=".2" transform="translate(12 8)"/><path d="'+flapR+'" fill="#3A2412" opacity=".22" transform="translate(-6 10)"/>'+
   '</g>'+
   '<path d="M170 400A120 120 0 0 0 383 322" fill="none" stroke="#C99C70" stroke-width="5" opacity=".5"/>'+
   '<path d="M152 270A120 120 0 0 1 210 214" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".55"/>'+
   /* mejillas: degradado suave, no círculos pegados */
   '<ellipse cx="192" cy="334" rx="34" ry="26" fill="url(#'+gc+')"/><ellipse cx="332" cy="334" rx="34" ry="26" fill="url(#'+gc+')"/>'+
   E+
   '<g class="rb-face">'+M+
    '<g data-p="idle meh talk sad"><g class="rb-gaze"><g class="rb-eyes"><g class="rb-eL"><ellipse cx="220" cy="295" rx="17" ry="19" fill="'+INK+'"/><circle cx="225" cy="287" r="5.5" fill="'+W+'"/><circle cx="214" cy="303" r="2.4" fill="'+W+'" opacity=".6"/></g><g class="rb-eR"><ellipse cx="303" cy="295" rx="17" ry="19" fill="'+INK+'"/><circle cx="308" cy="287" r="5.5" fill="'+W+'"/><circle cx="297" cy="303" r="2.4" fill="'+W+'" opacity=".6"/></g></g></g>'+
     /* párpados: bajan al parpadear */
     '<path class="rb-lid" d="M201 280Q220 268 239 280L239 296Q220 284 201 296Z" fill="#F2D2AC"/><path class="rb-lid" d="M284 280Q303 268 322 280L322 296Q303 284 284 296Z" fill="#F2D2AC"/></g>'+
    '<g data-p="happy" fill="none" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"><path d="M204 300Q220 278 236 300"/><path d="M287 300Q303 278 319 300"/></g>'+
    '<g data-p="think"><g class="rb-eyes"><ellipse cx="227" cy="287" rx="16" ry="18" fill="'+INK+'"/><ellipse cx="310" cy="287" rx="16" ry="18" fill="'+INK+'"/><circle cx="232" cy="280" r="5" fill="'+W+'"/><circle cx="315" cy="280" r="5" fill="'+W+'"/></g></g>'+
    '<g data-p="no" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"><path d="M205 296H235"/><path d="M288 296H318"/></g>'+
    '<path data-p="idle" d="M232 330Q262 362 292 330" fill="none" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"/>'+
    '<path data-p="happy" d="M230 326Q262 372 294 326Z" fill="'+INK+'" stroke="'+INK+'" stroke-width="7" stroke-linejoin="round"/><path data-p="happy" d="M246 352Q262 362 278 352Q270 346 262 346Q254 346 246 352Z" fill="#E86A6A"/>'+
    '<circle data-p="think" cx="270" cy="342" r="10" fill="'+INK+'"/>'+
    '<ellipse data-p="talk" class="rb-mouth" cx="262" cy="340" rx="17" ry="14" fill="'+INK+'"/>'+
    '<path data-p="meh" d="M240 340H284" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"/>'+
    '<path data-p="no sad" d="M238 352Q262 332 286 352" fill="none" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"/>'+
   E+'</g>'+
   /* gorro, solapas, gafas y anillo de la flecha: se mueven juntos con un ligero retraso */
   '<g class="rb-hat">'+M+
    '<clipPath id="'+id+'c"><path d="'+cap+'"/></clipPath>'+
    '<path d="'+cap+'" fill="'+CAP+'"/>'+
    '<g clip-path="url(#'+id+'c)"><ellipse cx="214" cy="170" rx="100" ry="46" transform="rotate(-16 214 170)" fill="'+CAPL+'"/><ellipse cx="358" cy="226" rx="74" ry="56" fill="'+CAPS+'"/><path d="M263 132Q271 170 263 210" stroke="'+CAPD+'" stroke-width="5" fill="none"/><path d="M269 136Q277 170 269 210" stroke="'+CAPL+'" stroke-width="2.6" fill="none" stroke-dasharray="7 7" opacity=".9"/><path d="M160 222Q182 152 250 138" stroke="#D9965F" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/></g>'+
    /* borde del gorro con grosor */
    '<path d="'+band+'" fill="'+CAPS+'"/><path d="M140 266C174 238 216 228 263 228C310 228 352 238 386 266" stroke="'+CAPL+'" stroke-width="3" fill="none" opacity=".9"/>'+
    /* solapas: cuelgan de los lados, con forro */
    '<path d="'+flapL+'" fill="'+CAP+'"/><path d="M150 296C150 314 156 326 164 330C170 332 176 330 179 322" stroke="'+LIN+'" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M154 256C150 276 150 296 154 312" stroke="'+CAPL+'" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".8"/>'+
    '<path d="'+flapR+'" fill="'+CAPS+'"/><path d="M376 296C376 314 370 326 362 330C356 332 350 330 347 322" stroke="#CDAF86" stroke-width="6" fill="none" stroke-linecap="round"/>'+
    /* correa de las gafas: rodea el gorro y se pierde detrás por los lados */
    '<path d="M164 178C154 192 148 208 147 228" stroke="'+STRAP+'" stroke-width="15" fill="none"/><path d="M360 174C372 188 378 204 379 224" stroke="#A86A2E" stroke-width="15" fill="none"/><path d="M160 180C152 194 148 208 148 222" stroke="'+STRAPL+'" stroke-width="3.5" fill="none"/>'+
    /* gafas: marco con grosor, cristal con reflejo */
    '<g transform="rotate(-8 208 172)"><ellipse cx="211" cy="176" rx="50" ry="32" fill="'+BRD+'"/><ellipse cx="208" cy="172" rx="50" ry="32" fill="'+BR+'"/><ellipse cx="208" cy="174" rx="36" ry="21" fill="#5E7E86"/><ellipse cx="208" cy="172" rx="34" ry="19" fill="'+LENS+'"/><path d="M182 168Q190 156 210 156" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/><path d="M220 186Q232 182 238 172" stroke="#FFFFFF" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".5"/></g>'+
    '<g transform="rotate(10 310 168)"><ellipse cx="313" cy="172" rx="44" ry="30" fill="'+BRD+'"/><ellipse cx="310" cy="168" rx="44" ry="30" fill="'+BR+'"/><ellipse cx="310" cy="170" rx="31" ry="19" fill="#5E7E86"/><ellipse cx="310" cy="168" rx="29" ry="17" fill="'+LENS+'"/><path d="M288 164Q296 153 312 153" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/></g>'+
    '<path d="M250 170Q260 162 270 168" stroke="'+BRD+'" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M250 168Q260 160 270 166" stroke="'+BR+'" stroke-width="5" fill="none" stroke-linecap="round"/>'+
    /* anillo de la flecha sobre el gorro */
    '<ellipse cx="243" cy="142" rx="17" ry="7" fill="'+BRD+'"/><ellipse cx="243" cy="138" rx="17" ry="7" fill="'+BR+'"/><path d="M230 136Q243 132 256 136" stroke="#F4D49A" stroke-width="2.4" fill="none" stroke-linecap="round"/>'+
   E+'</g>'+
  '</g>'+
 '</g></g></svg>';
}
function rumboSVG(){
 var INK="#111C3C",W="#FFFFFF",id="rbc"+(++rbN),gs=id+"s",gc=id+"k",gh=id+"h";
 var LEG="#3B6296",LEGL="#5C84B8",LEGD="#2B4B73",SOLE="#22395A";
 var CAP="#9C5B33",CAPL="#BD7C4E",CAPS="#7A4424",CAPD="#5E331A",LIN="#EBCFA6",STRAP="#C8823C",STRAPL="#E3A866",BR="#D9A15A",BRD="#A8743A",LENS="#9EC3C8",LAND="#7290A0";
 var M='<g transform="matrix(.195 0 0 .195 .275 -5.41)">',E='</g>',C='cx="263" cy="322"';
 /* continentes en coordenadas planas del disco; se proyectan sobre la esfera (más apretados cerca del borde) */
 function sph(pts){return pts.map(function(q){var r=Math.hypot(q[0],q[1])||1e-6,t=Math.min(1,r)*Math.PI/2,k=Math.sin(t)/r;return [263+q[0]*k*120,322+q[1]*k*120]})}
 function sm(q){var n=q.length,d="M"+q[0][0].toFixed(1)+" "+q[0][1].toFixed(1);for(var i=0;i<n;i++){var p0=q[(i-1+n)%n],p1=q[i],p2=q[(i+1)%n],p3=q[(i+2)%n];d+="C"+(p1[0]+(p2[0]-p0[0])/6).toFixed(1)+" "+(p1[1]+(p2[1]-p0[1])/6).toFixed(1)+" "+(p2[0]-(p3[0]-p1[0])/6).toFixed(1)+" "+(p2[1]-(p3[1]-p1[1])/6).toFixed(1)+" "+p2[0].toFixed(1)+" "+p2[1].toFixed(1)}return d+"Z"}
 var LANDS=[[[-1.02,-.36],[-.78,-.74],[-.4,-.95],[-.04,-.9],[-.08,-.64],[-.26,-.52],[-.34,-.28],[-.58,-.12],[-.86,-.06]],[[.2,-.9],[.46,-.84],[.42,-.66],[.24,-.7]],[[-1.02,.24],[-.74,.2],[-.52,.32],[-.32,.46],[-.27,.72],[-.46,.98],[-.92,.74]],[[.34,.98],[.32,.62],[.5,.5],[.72,.4],[1.02,.42],[1.02,.82]]];
 var land=LANDS.map(function(L){return '<path d="'+sm(sph(L.map(function(q){return [q[0]*.9,q[1]*.9]})))+'"/>'}).join("");
 var flapL="M148 246C140 276 140 308 152 326C162 340 180 334 182 318C184 296 182 270 178 246Z",flapR="M378 246C386 276 386 308 374 326C364 340 346 334 344 318C342 296 344 270 348 246Z";
var hood="M132 392Q112 382 108 350Q104 300 108 252Q113 222 130 200Q160 165 205 148Q245 138 285 142Q330 152 362 190Q388 226 395 262Q400 294 390 314Q378 322 368 306Q340 272 300 270L190 300Q166 330 160 380Q154 398 132 392Z";
 var cap="M146 250C142 184 194 136 263 132C332 136 384 184 380 250C350 222 310 208 263 208C216 208 176 222 146 250Z";
 var band="M70 268Q66 252 86 248Q120 244 152 238Q190 214 238 200Q290 188 335 208Q368 226 384 254Q394 272 392 290Q388 300 380 290Q374 268 358 246Q336 220 300 214Q262 210 222 226Q186 240 162 258Q150 268 140 276Q110 284 84 282Q72 280 70 268Z";
 var legL="M180 366H222V482Q222 498 206 498H170Q150 498 152 482Q154 466 170 452Z";
 var legR="M268 366H312L318 410Q322 452 334 466Q342 482 332 494Q326 498 312 498H282Q268 498 268 484Z";
 function leg(d,cls,lit){return '<g class="'+cls+'">'+M+'<clipPath id="'+id+cls+'"><path d="'+d+'"/></clipPath><path d="'+d+'" fill="'+LEG+'"/><g clip-path="url(#'+id+cls+')"><path d="M'+(lit?"140 360L192 360L186 500L130 500":"290 360L360 360L360 500L300 500")+'Z" fill="'+(lit?LEGL:LEGD)+'" opacity=".7"/><rect x="140" y="360" width="220" height="80" fill="'+LEGD+'" opacity=".4"/><rect x="140" y="486" width="220" height="14" fill="'+SOLE+'"/></g>'+E+'</g>'}
 return '<svg viewBox="0 0 100 100" aria-hidden="true">'+
 '<defs><clipPath id="'+id+'"><circle '+C+' r="120"/></clipPath>'+
  '<radialGradient id="'+gs+'" cx="38%" cy="32%" r="72%"><stop offset="0" stop-color="#FFF6E6"/><stop offset=".42" stop-color="#F7DCBC"/><stop offset=".82" stop-color="#E7BE94"/><stop offset="1" stop-color="#D2A57A"/></radialGradient>'+
  '<radialGradient id="'+gh+'" cx="34%" cy="28%" r="70%"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".24"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".78" stop-color="#5B3A1E" stop-opacity="0"/><stop offset="1" stop-color="#5B3A1E" stop-opacity=".22"/></radialGradient>'+
  '<radialGradient id="'+gc+'"><stop offset="0" stop-color="#EE8270" stop-opacity="1"/><stop offset=".6" stop-color="#EE8270" stop-opacity=".45"/><stop offset="1" stop-color="#F08C78" stop-opacity="0"/></radialGradient>'+
 '</defs>'+
 '<ellipse class="rb-sh" cx="49.4" cy="91.5" rx="22.4" ry="2.9"/>'+
 /* sombras de contacto bajo cada pie */
 '<g class="rb-sh2">'+M+'<ellipse cx="188" cy="499" rx="40" ry="6" fill="#13213F" opacity=".22"/><ellipse cx="300" cy="499" rx="40" ry="6" fill="#13213F" opacity=".22"/>'+E+'</g>'+
 '<g class="rb-f"><g class="rb-b">'+
  leg(legL,"rb-legL",true)+leg(legR,"rb-legR",false)+
  '<g class="rb-head">'+
   /* flecha: nace dentro del gorro; el anillo la sujeta (va con el gorro) */
   '<g class="rb-n">'+M+'<rect x="236" y="92" width="14" height="60" rx="5" fill="#E8B36A"/><rect x="243" y="92" width="7" height="60" fill="#C98A3A"/><path d="M243 36Q248 36 251 42L279 88Q284 98 272 98H214Q202 98 207 88L235 42Q238 36 243 36Z" fill="#F1A43E"/><path d="M243 36Q248 36 251 42L279 88Q284 98 272 98H243Z" fill="#D9862A"/><path d="M226 84L243 50" stroke="#FFD9A0" stroke-width="5" stroke-linecap="round"/>'+E+'</g>'+
   /* capucha de piel detrás del globo: asoma arriba y a los lados, con forro en las orejeras */
   '<g class="rb-hood">'+M+'<clipPath id="'+id+'hd"><path d="'+hood+'"/></clipPath><path d="'+hood+'" fill="'+CAP+'"/><g clip-path="url(#'+id+'hd)"><path d="M100 100L250 100L180 420L100 420Z" fill="'+CAPL+'" opacity=".8"/><path d="M330 100L430 100L430 420L340 420Z" fill="'+CAPD+'" opacity=".7"/></g><path d="M114 352C118 378 128 390 138 390C148 390 154 382 156 370" stroke="'+LIN+'" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M388 268C394 286 394 300 388 310" stroke="#CDAF86" stroke-width="7" fill="none" stroke-linecap="round"/>'+E+'</g>'+
   M+
   /* globo: esfera con degradado, continentes que siguen la curva y luz/sombra encima */
   '<circle '+C+' r="120" fill="url(#'+gs+')"/>'+
   '<g clip-path="url(#'+id+')">'+
    '<g fill="none" stroke="'+LAND+'" stroke-opacity=".16" stroke-width="3"><ellipse '+C+' rx="62" ry="120"/><path d="'+sm(sph([[-1,0],[-.5,.06],[0,.08],[.5,.06],[1,0],[.5,-.02],[0,-.02],[-.5,-.02]]))+'"/></g>'+
    '<g fill="'+LAND+'">'+land+'</g>'+
    '<circle '+C+' r="120" fill="url(#'+gh+')"/>'+
    /* sombra del gorro sobre la frente y de las solapas sobre los lados */
    '<path d="'+band+'" fill="#3A2412" opacity=".14" transform="translate(3 10)"/>'+
   '</g>'+
   '<circle '+C+' r="118" fill="none" stroke="#B9875A" stroke-width="5" opacity=".55"/>'+
   '<path d="M152 270A120 120 0 0 1 210 214" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".55"/>'+
   /* mejillas: degradado suave, no círculos pegados */
   '<ellipse cx="192" cy="334" rx="34" ry="26" fill="url(#'+gc+')"/><ellipse cx="332" cy="334" rx="34" ry="26" fill="url(#'+gc+')"/>'+
   E+
   '<g class="rb-face">'+M+
    '<g data-p="idle meh talk sad"><g class="rb-gaze"><g class="rb-eyes"><g class="rb-eL"><ellipse cx="220" cy="295" rx="17" ry="19" fill="'+INK+'"/><circle cx="225" cy="287" r="5.5" fill="'+W+'"/><circle cx="214" cy="303" r="2.4" fill="'+W+'" opacity=".6"/></g><g class="rb-eR"><ellipse cx="303" cy="295" rx="17" ry="19" fill="'+INK+'"/><circle cx="308" cy="287" r="5.5" fill="'+W+'"/><circle cx="297" cy="303" r="2.4" fill="'+W+'" opacity=".6"/></g></g></g>'+
     /* párpados: bajan al parpadear */
     '<path class="rb-lid" d="M201 280Q220 268 239 280L239 296Q220 284 201 296Z" fill="#F2D2AC"/><path class="rb-lid" d="M284 280Q303 268 322 280L322 296Q303 284 284 296Z" fill="#F2D2AC"/></g>'+
    '<g data-p="happy" fill="none" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"><path d="M204 300Q220 278 236 300"/><path d="M287 300Q303 278 319 300"/></g>'+
    '<g data-p="think"><g class="rb-eyes"><ellipse cx="227" cy="287" rx="16" ry="18" fill="'+INK+'"/><ellipse cx="310" cy="287" rx="16" ry="18" fill="'+INK+'"/><circle cx="232" cy="280" r="5" fill="'+W+'"/><circle cx="315" cy="280" r="5" fill="'+W+'"/></g></g>'+
    '<g data-p="no" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"><path d="M205 296H235"/><path d="M288 296H318"/></g>'+
    '<path data-p="idle" d="M232 330Q262 362 292 330" fill="none" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"/>'+
    '<path data-p="happy" d="M230 326Q262 372 294 326Z" fill="'+INK+'" stroke="'+INK+'" stroke-width="7" stroke-linejoin="round"/><path data-p="happy" d="M246 352Q262 362 278 352Q270 346 262 346Q254 346 246 352Z" fill="#E86A6A"/>'+
    '<circle data-p="think" cx="270" cy="342" r="10" fill="'+INK+'"/>'+
    '<ellipse data-p="talk" class="rb-mouth" cx="262" cy="340" rx="17" ry="14" fill="'+INK+'"/>'+
    '<path data-p="meh" d="M240 340H284" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"/>'+
    '<path data-p="no sad" d="M238 352Q262 332 286 352" fill="none" stroke="'+INK+'" stroke-width="11" stroke-linecap="round"/>'+
   E+'</g>'+
   /* gorro, solapas, gafas y anillo de la flecha: se mueven juntos con un ligero retraso */
   '<g class="rb-hat">'+M+
    '<clipPath id="'+id+'c"><path d="'+cap+'"/></clipPath>'+
    '<path d="'+cap+'" fill="'+CAP+'"/>'+
    '<g clip-path="url(#'+id+'c)"><ellipse cx="216" cy="176" rx="90" ry="40" transform="rotate(-20 216 176)" fill="'+CAPL+'"/><ellipse cx="362" cy="224" rx="60" ry="50" fill="'+CAPS+'"/><path d="M262 142Q272 176 266 212" stroke="'+CAPD+'" stroke-width="5" fill="none"/><path d="M268 146Q278 176 272 212" stroke="'+CAPL+'" stroke-width="2.6" fill="none" stroke-dasharray="7 7" opacity=".9"/></g>'+
    /* borde del gorro con grosor */
    '<path d="'+band+'" fill="'+CAPS+'"/><path d="M140 266C174 238 216 228 263 228C310 228 352 238 386 266" stroke="'+CAPL+'" stroke-width="3" fill="none" opacity=".9"/>'+
    /* gafas: marco con grosor, cristal con reflejo */
    '<g transform="rotate(-8 208 168) translate(0 -4) scale(1.06) translate(-12 -10)"><ellipse cx="211" cy="176" rx="50" ry="32" fill="'+BRD+'"/><ellipse cx="208" cy="172" rx="50" ry="32" fill="'+BR+'"/><ellipse cx="208" cy="174" rx="36" ry="21" fill="#5E7E86"/><ellipse cx="208" cy="172" rx="34" ry="19" fill="'+LENS+'"/><path d="M182 168Q190 156 210 156" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/><path d="M220 186Q232 182 238 172" stroke="#FFFFFF" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".5"/></g>'+
    '<g transform="rotate(12 306 163) translate(0 -6) scale(1.06) translate(-18 -10)"><ellipse cx="313" cy="172" rx="44" ry="30" fill="'+BRD+'"/><ellipse cx="310" cy="168" rx="44" ry="30" fill="'+BR+'"/><ellipse cx="310" cy="170" rx="31" ry="19" fill="#5E7E86"/><ellipse cx="310" cy="168" rx="29" ry="17" fill="'+LENS+'"/><path d="M288 164Q296 153 312 153" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/></g>'+
    '<path d="M250 166Q260 158 270 164" stroke="'+BRD+'" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M250 164Q260 156 270 162" stroke="'+BR+'" stroke-width="5" fill="none" stroke-linecap="round"/>'+
    /* anillo de la flecha sobre el gorro */
    '<ellipse cx="243" cy="142" rx="17" ry="7" fill="'+BRD+'"/><ellipse cx="243" cy="138" rx="17" ry="7" fill="'+BR+'"/><path d="M230 136Q243 132 256 136" stroke="#F4D49A" stroke-width="2.4" fill="none" stroke-linecap="round"/>'+
   E+'</g>'+
  '</g>'+
 '</g></g></svg>';
}
/* usa el modelo de Rumbo elegido en #rumbo (por defecto, el modelo A) */
function rumboEl(extra,model){return '<div class="rb float '+(extra||"")+'" data-mood="idle">'+(typeof RUMBO!=="undefined"?RUMBO.svg(model):rumboSVG())+'<div class="burst"></div></div>'}
function wireRumbo(el){
 if(!el)return;
 el.addEventListener("animationend",function(e){if(/^(jump|tilt|shake|look)$/.test(e.animationName))el.classList.remove("a-jump","a-tilt","a-shake","a-look")});
}
function mood(el,m,act){
 if(!el)return;
 el.setAttribute("data-mood",m);
 if(act&&!RM()){el.classList.remove("a-jump","a-tilt","a-shake","a-look");void el.getBoundingClientRect();el.classList.add("a-"+act)}
}
/* parpadeo aleatorio: cada Rumbo visible parpadea por su cuenta, a veces dos veces */
(function blinkLoop(){
 setTimeout(function(){
  if(!RM())each(document.querySelectorAll(".rb"),function(e){
   if(Math.random()<.55||!e.offsetWidth)return;
   var twice=Math.random()<.2;
   e.classList.add("blink");setTimeout(function(){e.classList.remove("blink");if(twice)setTimeout(function(){e.classList.add("blink");setTimeout(function(){e.classList.remove("blink")},120)},140)},120);
  });
  blinkLoop();
 },900+Math.random()*1600);
})();
/* microexpresiones en reposo: mirar a los lados o arriba, guiñar, sonreír, sorprenderse o reír */
(function faceLoop(){
 setTimeout(function(){
  if(!RM())each(document.querySelectorAll(".rb"),function(e){
   if(!e.offsetWidth||e.classList.contains("walk")||e.getAttribute("data-mood")!=="idle"||Math.random()<.6)return;
   var r=Math.random(),m=null,c=null,ms=900;
   if(r<.3)c="g-l";else if(r<.6)c="g-r";else if(r<.75){c="wk";ms=260}else{m="happy";ms=1500}
   if(c){e.classList.add(c);setTimeout(function(){e.classList.remove(c)},ms)}
   else{e.setAttribute("data-mood",m);setTimeout(function(){if(e.getAttribute("data-mood")===m)e.setAttribute("data-mood","idle")},ms)}
  });
  faceLoop();
 },3500+Math.random()*3500);
})();
function burst(el){
 if(!el||RM())return;
 var b=el.querySelector(".burst"),cols=["#F2B544","#7FB59A","#8FC9E8","#2F80ED"],n=12;b.innerHTML="";
 var parts=[];
 for(var i=0;i<n;i++){
  var s=document.createElement("i"),a=i*(360/n)+(i%2?8:-8);
  s.style.background=cols[i%4];s.style.borderRadius=i%3?"50%":"2px";
  s.style.transform="rotate("+a+"deg) translateY(-30px) scale(.3)";
  b.appendChild(s);parts.push([s,a,i]);
 }
 void b.getBoundingClientRect();
 parts.forEach(function(q){q[0].style.transform="rotate("+q[1]+"deg) translateY("+(-62-(q[2]%3)*10)+"px) scale(1)";q[0].style.opacity="0"});
 setTimeout(function(){b.innerHTML=""},T.long+100);
}
$("#logoq").innerHTML=logo();
$("#rq").outerHTML=rumboEl();
var RQ=$(".q2-rb .rb");wireRumbo(RQ);

/* ---------- cuestionario ---------- */
var sel=new Set(),customs=[],prevN=0;
var TICO={cuerpo:'<circle cx="12" cy="5" r="2.2"/><path d="M12 7.5v7M8 10h8M12 14.5l-3 6M12 14.5l3 6"/>',salud:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M12 9v5M9.5 11.5h5"/>',
 mente:'<path d="M9 20v-3a6 6 0 1 1 6-6v1l2 3h-2v2a2 2 0 0 1-2 2h-1"/><path d="M10 9a2 2 0 1 1 3 1.7"/>',ayudar:'<path d="M3 13l4-3 4 2 3-1 5 3-6 4-6-1-4 1z"/><path d="M12 7.5s-2-1.3-2-2.7a1.3 1.3 0 0 1 2-.9 1.3 1.3 0 0 1 2 .9c0 1.4-2 2.7-2 2.7z"/>',
 deportes:'<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16"/>',animales:'<circle cx="7" cy="9" r="1.8"/><circle cx="17" cy="9" r="1.8"/><circle cx="10" cy="5.5" r="1.8"/><circle cx="14" cy="5.5" r="1.8"/><path d="M12 11c-3 0-5 3.5-5 6 0 1.5 1.5 2 3 1.5s2.5-.5 4 0 3 0 3-1.5c0-2.5-2-6-5-6z"/>',
 ambiente:'<path d="M5 19c0-8 6-13 14-14-1 8-6 14-14 14z"/><path d="M5 19c3-4 6-7 10-9"/>',espacio:'<path d="M12 3c3 2.5 4 6 4 10l-2 3h-4l-2-3c0-4 1-7.5 4-10z"/><circle cx="12" cy="10" r="1.6"/><path d="M8 13l-3 3 3 1M16 13l3 3-3 1M11 19l1 2 1-2"/>',
 fisica:'<circle cx="12" cy="12" r="1.8"/><ellipse cx="12" cy="12" rx="9" ry="3.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(-60 12 12)"/>',
 mate:'<path d="M5 5h6M8 2v6M14 5h5M5 16l4 4M9 16l-4 4M14 15h5M14 19h5"/>',code:'<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/>',robots:'<rect x="5" y="8" width="14" height="10" rx="2.5"/><circle cx="9.5" cy="13" r="1.3"/><circle cx="14.5" cy="13" r="1.3"/><path d="M12 8V5M10 18v2M14 18v2M3 12v3M21 12v3"/><circle cx="12" cy="4" r="1"/>',
 videojuegos:'<path d="M6 8h12a3 3 0 0 1 3 3l1 5a2.4 2.4 0 0 1-4 2l-2-2H8l-2 2a2.4 2.4 0 0 1-4-2l1-5a3 3 0 0 1 3-3z"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="11.5" r=".8"/><circle cx="17.8" cy="13.5" r=".8"/>',
 dibujo:'<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 7l3 3"/>',diseno:'<path d="M12 3l2.5 5H20l-4.3 3.3 1.6 5.7L12 13.7 6.7 17l1.6-5.7L4 8h5.5z"/>',moda:'<path d="M9 3h6l1 3 4 2-2 4-2-1v10H8V11l-2 1-2-4 4-2z"/>',
 cine:'<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M3 8l2-4 16 0-2 4M8 4l-2 4M13 4l-2 4M18 4l-2 4"/>',escribir:'<path d="M4 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z"/>',
 construccion:'<path d="M3 20h18M5 20V10l7-5 7 5v10"/><path d="M10 20v-6h4v6"/>',leyes:'<path d="M12 4v16M7 20h10M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>',
 negocios:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 12h18"/>',marketing:'<path d="M4 10v4l3 .5L17 19V5L7 9.5z"/><path d="M7 14.5l1.5 4.5h2l-1-4"/><path d="M20 9v6"/>'};
var TGRP=[["Personas y salud","#3F9C7A",["cuerpo","salud","mente","ayudar","deportes"]],["Ciencia y naturaleza","#3F7DA6",["animales","ambiente","espacio","fisica","mate"]],
 ["Tecnología","#5B6FC9",["code","robots","videojuegos"]],["Crear y construir","#C9573F",["dibujo","diseno","moda","cine","escribir","construccion"]],["Sociedad y negocios","#C99A2E",["leyes","negocios","marketing"]]];
function renderQuiz(){
 if(RQ&&!RQ.querySelector("svg.rbx-U")&&typeof RUMBO!=="undefined"){var nw=document.createElement("div");nw.innerHTML=rumboEl();var nr=nw.firstChild;RQ.parentNode.replaceChild(nr,RQ);RQ=nr;wireRumbo(RQ)}
 sel=new Set(S.interests);customs=S.custom.slice();
 var box=$("#chips"),h="",k=0;
 TGRP.forEach(function(g){h+='<section class="q2-g" style="--g:'+g[1]+'"><h2>'+esc(g[0])+'</h2><div class="q2-tiles">';
  g[2].forEach(function(id){var t=TOPICS.filter(function(x){return x.id===id})[0];if(!t)return;
   h+='<button type="button" class="q2-t chip'+(sel.has(id)?' on':'')+'" data-id="'+id+'" aria-pressed="'+sel.has(id)+'" style="--i:'+(k++)+'"><span class="q2-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(TICO[id]||"")+'</svg></span><span class="q2-l">'+esc(t.label)+'</span><span class="q2-ck" aria-hidden="true">'+IC.check+'</span></button>'});
  h+='</div></section>'});
 h+='<section class="q2-g q2-mine" style="--g:#14323F" hidden><h2>Tus temas</h2><div class="q2-tiles" id="qMine"></div></section>';
 box.innerHTML=h;
 each(box.querySelectorAll(".q2-t[data-id]"),function(b){b.onclick=function(){var id=b.getAttribute("data-id");if(sel.has(id))sel.delete(id);else sel.add(id);var on=sel.has(id);b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on));if(!RM())restart(b,"pop");qCheer(b,on);updateCount()}});
 var tb=$("#qTest");if(tb)tb.onclick=function(){if(typeof ipsfRun==="function")ipsfRun()};
 drawCustoms();prevN=sel.size+customs.length;updateCount(true);
}
function drawCustoms(fresh){
 var box=$("#qMine");if(!box)return;box.parentNode.hidden=!customs.length;box.innerHTML="";
 customs.forEach(function(w){var b=document.createElement("button");b.type="button";b.className="q2-t chip on custom";b.setAttribute("aria-label","Quitar "+w);
  b.innerHTML='<span class="q2-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 4v16M4 12h16"/></svg></span><span class="q2-l">'+esc(w)+'</span><span class="q2-ck">'+IC.x+'</span>';
  b.onclick=function(){var k=customs.indexOf(w);if(k>-1)customs.splice(k,1);updateCount();drawCustoms()};box.appendChild(b)});
}
/* v129: cada tema que eliges festeja: chispas de su color, una nota que sube con cada tema (como una escala) y Rumbo lo comenta.
   Al quitarlo suena una nota baja y suave. Al llegar a 3, un festejo más grande. */
function qCheer(b,on){var n=sel.size+customs.length,g=getComputedStyle(b).getPropertyValue("--g").trim()||"#2F80ED",lab=(b.querySelector(".q2-l")||{}).textContent||"";
 var SC=[.84,.94,1.06,1.12,1.26,1.41,1.5,1.68];
 if(!on){sfx("pop",{p:.8});qSay(n?"Va, lo quito.":"Tranqui, elige lo que quieras.");return}
 sfx("note",{p:SC[Math.min(n-1,SC.length-1)]});if(typeof FX!=="undefined"&&!RM())try{FX.burst(b,[g,"#FFFFFF","#F6C64E"],14,.8)}catch(e){}
 if(n===3){setTimeout(function(){sfx("up")},140);if(typeof FX!=="undefined"&&!RM())try{FX.rain(FX.PARTY,30)}catch(e){}qSay("¡Ya van 3! Ya puedo armar tu mapa.");return}
 var L=["¡Uy, "+lab.toLowerCase()+"!","¡"+lab+"! Buena elección.","¡Eso me late!","¡Me encanta!","¡Otra más!","¡Vas con todo!"];qSay(L[(n+lab.length)%L.length])}
function qSay(t){var e=$("#qSay");if(!e)return;e.textContent=t;if(!RM())restart(e,"pop")}
/* mientras eliges, se ve hacia qué carreras apunta tu mapa y por qué */
function quizPreview(){var el=$("#qAim");if(!el)return;var n=sel.size+customs.length;if(!n){el.textContent="";return}
 var s0=S.interests,c0=S.custom;S.interests=Array.from(sel);S.custom=customs.slice();computeAff();S.interests=s0;S.custom=c0;
 var top=C.slice().sort(function(a,b){return (AFF[b.id].score-AFF[a.id].score)||(a.name<b.name?-1:1)}).filter(function(c){return AFF[c.id].score>0}).slice(0,3);
 el.innerHTML=top.length?'Tu mapa apunta a <b>'+top.map(function(c){return esc(c.name)}).join("</b>, <b>")+'</b>…':'Todavía ninguna carrera coincide.'}
function updateCount(silent){
 try{quizPreview()}catch(e){}
 var n=sel.size+customs.length;
 $("#qcount").textContent=n?("Elegiste "+n+(n<3?" · elige al menos 3":" temas")):"Elige al menos 3 temas";
 each($("#pips").children,function(p,i){p.classList.toggle("on",i<n)});
 $("#go").disabled=n<3&&!(S.ip&&S.ip.length&&S.ip[S.ip.length-1].v==="sf");
 if(n>=3)mood(RQ,"happy",(!silent&&prevN<3)?"jump":null);
 else mood(RQ,n?"joy":"happy");
 prevN=n;
}
/* para comparar temas: sin mayúsculas, acentos ni espacios de más (la ñ se respeta) */
function topicKey(v){return v.toLocaleLowerCase("es").replace(/ñ/g,"\u0001").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\u0001/g,"ñ").replace(/\s+/g," ").trim()}
function addCustom(){
 var v=$("#custom").value.replace(/\s+/g," ").trim();
 if(v.length<2)return;
 var k=topicKey(v),fresh=null,hit=null;
 TOPICS.forEach(function(t){if(topicKey(t.label)===k)hit=t});
 if(hit){
  /* ya está en la lista: se marca ese tema en vez de duplicarlo */
  var b=$("#chips").querySelector('[data-id="'+hit.id+'"]');
  if(!sel.has(hit.id)&&b)b.click();
  $("#custom").value="";if(b&&!RM())restart(b,"pop");return;
 }
 if(!customs.some(function(w){return topicKey(w)===k})){customs.push(v);fresh=v}
 $("#custom").value="";drawCustoms(fresh);updateCount();
 var box=$(".qscroll");box.scrollTo({top:box.scrollHeight,behavior:RM()?"auto":"smooth"});
}
$("#addc").onclick=addCustom;
$("#custom").addEventListener("keydown",function(e){if(e.key==="Enter")addCustom()});
$("#go").innerHTML="Armar mi mapa"+IC.arrow;
$("#go").onclick=function(){S.interests=Array.from(sel);S.custom=customs.slice();save();quizToApp()};

function quizToApp(){
 var q=$("#quiz"),go=function(){if(S.pick.length&&S.pk)enterApp();else openPicker("new")};
 if(RM()){q.classList.remove("on");go();return}
 q.classList.add("leaving");
 setTimeout(function(){q.classList.remove("on","leaving");go()},T.med);
}

/* ---------- mapa ---------- */
function sv(tag,attrs,parent){var e=document.createElementNS(NS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e}
function sc(p){return [p[0]*K,p[1]*K]}
function smooth(pts){
 var n=pts.length,d="M"+pts[0][0].toFixed(1)+" "+pts[0][1].toFixed(1);
 for(var j=0;j<n;j++){
  var p0=pts[(j-1+n)%n],p1=pts[j],p2=pts[(j+1)%n],p3=pts[(j+2)%n];
  d+="C"+(p1[0]+(p2[0]-p0[0])/6).toFixed(1)+" "+(p1[1]+(p2[1]-p0[1])/6).toFixed(1)+","+(p2[0]-(p3[0]-p1[0])/6).toFixed(1)+" "+(p2[1]-(p3[1]-p1[1])/6).toFixed(1)+","+p2[0].toFixed(1)+" "+p2[1].toFixed(1);
 }
 return d+"Z";
}
function isletPts(it){
 var rd=rng(hash(it[0]+","+it[1])),pts=[];
 for(var i=0;i<8;i++){var a=i/8*Math.PI*2,r=.8+.35*rd();pts.push([(it[0]+Math.cos(a)*it[2]*r)*K,(it[1]+Math.sin(a)*it[3]*r)*K])}
 return pts;
}
function clipHalf(poly,a,b,c){
 var out=[],n=poly.length;
 for(var i=0;i<n;i++){
  var P=poly[i],Q=poly[(i+1)%n],fp=a*P[0]+b*P[1]-c,fq=a*Q[0]+b*Q[1]-c;
  if(fp<=0)out.push(P);
  if((fp<0&&fq>0)||(fp>0&&fq<0)){var t=fp/(fp-fq);out.push([P[0]+t*(Q[0]-P[0]),P[1]+t*(Q[1]-P[1])])}
 }
 return out;
}
function cellPoly(i,sites,ws,bb){
 var poly=[[bb[0],bb[1]],[bb[2],bb[1]],[bb[2],bb[3]],[bb[0],bb[3]]],pi=sites[i];
 for(var j=0;j<sites.length;j++){
  if(j===i)continue;
  var pj=sites[j];
  poly=clipHalf(poly,2*(pj[0]-pi[0]),2*(pj[1]-pi[1]),pj[0]*pj[0]+pj[1]*pj[1]-pi[0]*pi[0]-pi[1]*pi[1]+ws[i]-ws[j]);
  if(!poly.length)break;
 }
 return poly;
}
function ptsStr(poly){return poly.map(function(q){return q[0].toFixed(1)+","+q[1].toFixed(1)}).join(" ")}

/* textura del mar: crestas de ruido fractal estiradas en horizontal, periódica en ambos ejes;
   se pinta una sola vez y se usa como mosaico en el mapa y en la isla de cada carrera */
var SEATEX={};
function seaTile(){
 var dark=!!(DMQ&&DMQ.matches);if(SEATEX[dark])return SEATEX[dark];
 try{
  var N=256,cv=document.createElement("canvas");cv.width=cv.height=N;var g=cv.getContext("2d"),img=g.createImageData(N,N),d=img.data;
  function hsh(x,y,o){var h=(x*374761393+y*668265263+o*1442695)|0;h=(h^(h>>>13))*1274126177|0;return ((h^(h>>>16))>>>0)/4294967295}
  function vn(x,y,px,py,o){var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),
   x0=((xi%px)+px)%px,x1=(x0+1)%px,y0=((yi%py)+py)%py,y1=(y0+1)%py;
   var a=hsh(x0,y0,o),b=hsh(x1,y0,o),c=hsh(x0,y1,o),e=hsh(x1,y1,o);return a+(b-a)*u+(c-a)*v+(a-b-c+e)*u*v}
  for(var j=0;j<N;j++)for(var i=0;i<N;i++){
   var x=i/N,y=j/N,t=0,amp=.5,f=1,w=0;
   /* deformar el dominio con otro ruido da olas curvas en lugar de rayas */
   var wx=vn(x*3,y*3,3,3,9)*.9;
   for(var o=0;o<4;o++){var px=2*f,py=8*f;var n=vn((x+wx*.12)*px,(y+wx*.05)*py,px,py,o);t+=amp*(1-Math.abs(2*n-1));w+=amp;amp*=.5;f*=2}
   t/=w;
   var hi=Math.max(0,Math.min(1,(t-.84)/.1)),lo=Math.max(0,Math.min(1,(.52-t)/.3)),q=(j*N+i)*4;
   if(hi>0){d[q]=255;d[q+1]=255;d[q+2]=255;d[q+3]=Math.round(hi*hi*(dark?26:64))}
   else{d[q]=dark?2:18;d[q+1]=dark?20:70;d[q+2]=dark?32:120;d[q+3]=Math.round(lo*(dark?26:9))}
  }
  g.putImageData(img,0,0);SEATEX[dark]=cv.toDataURL("image/png");
 }catch(e){SEATEX[dark]=""}
 return SEATEX[dark];
}
function shoalImage(paths){
 try{
  var P=420,r=.3,cv=document.createElement("canvas"),W=WW+2*P,H=WH+2*P;
  cv.width=Math.round(W*r);cv.height=Math.round(H*r);
  var ctx=cv.getContext("2d");if(!ctx||!window.Path2D)return null;
  var col=getComputedStyle(document.documentElement).getPropertyValue("--shoal").trim()||"#F3FBFB";
  ctx.setTransform(r,0,0,r,P*r,P*r);ctx.lineJoin="round";ctx.strokeStyle=col;ctx.fillStyle=col;
  var ps=paths.map(function(d){return new Path2D(d)});
  /* cada banda va en un canvas propio y se compone con su opacidad, igual que un grupo SVG:
     así donde dos islas se acercan el agua no se aclara de más */
  var tmp=document.createElement("canvas");tmp.width=cv.width;tmp.height=cv.height;var tc=tmp.getContext("2d");
  tc.lineJoin="round";tc.strokeStyle=col;
  [[360,.035],[280,.04],[210,.05],[150,.06],[100,.07],[60,.09],[30,.12]].forEach(function(b){
   tc.setTransform(1,0,0,1,0,0);tc.clearRect(0,0,tmp.width,tmp.height);
   tc.setTransform(r,0,0,r,P*r,P*r);tc.lineWidth=b[0];
   ps.forEach(function(p){tc.stroke(p)});
   ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=b[1];ctx.drawImage(tmp,0,0);
  });
  return {url:cv.toDataURL("image/png"),x:-P,y:-P,w:W,h:H};
 }catch(e){return null}
}
/* vida del mapa: barcos, ballena, gaviotas, nubes y el faro (coordenadas de referencia) */
var DECO=[["cloud",170,250,1.1],["cloud",1290,300,1],["boat",300,520,1],["boat",985,690,1,"-6s"],["whale",1250,470,1],["lamp",110,96,1]];
var DECO_SVG={
 boat:'<svg viewBox="0 0 44 40"><path d="M6 30h32l-5 7H11z" fill="#B65A3A"/><path d="M8 30h28" stroke="#FFFBF2" stroke-width="1.6"/><path d="M22 4v26" stroke="#5A3824" stroke-width="1.8"/><path d="M23 6c8 6 11 14 11 22H23z" fill="#FFFBF2"/><path d="M21 9c-6 5-9 12-9 19h9z" fill="#F2B544"/><path d="M22 4l6 2.5-6 2.5z" fill="#2F80ED"/><path d="M2 38q5-3 10 0t10 0 10 0 10 0" fill="none" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/></svg>',
 whale:'<svg viewBox="0 0 60 36"><g class="spout"><path d="M31 14c-2-5-6-7-9-6M31 14c0-6 1-9 0-12M31 14c2-5 6-7 9-6" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/></g><g class="back"><path d="M8 30c2-10 12-15 24-15 10 0 17 5 20 12l5-6c1 4 0 9-3 11H8z" fill="#3E6F8C"/><path d="M14 30c3-5 9-8 16-8" fill="none" stroke="#FFFFFF" stroke-opacity=".25" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="24" r="1.4" fill="#14323F"/></g><path d="M2 32q6-3 12 0t12 0 12 0 12 0 8 0" fill="none" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/></svg>',
 gulls:'<svg viewBox="0 0 22 12"><path d="M1 8q5-7 10 0q5-7 10 0" fill="none" stroke="#14323F" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round"/></svg><svg viewBox="0 0 22 12"><path d="M1 8q5-7 10 0q5-7 10 0" fill="none" stroke="#14323F" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round"/></svg>',
 cloud:'<svg viewBox="0 0 160 60"><path d="M24 50c-12 0-18-12-8-20 0-12 16-18 26-10 6-14 30-16 38-2 10-8 28-2 28 12 14-2 22 14 10 20z" fill="#FFFFFF"/><path d="M24 50h94" stroke="#14323F" stroke-opacity=".06" stroke-width="3" stroke-linecap="round"/></svg>',
 lamp:''
};
/* islas lejanas y nombres del mar, en coordenadas de la imagen de referencia */
var FAR_ISLETS=[[110,105,36,22],[1330,92,30,20],[1288,168,16,12],[1368,335,20,14],[70,452,24,18],[640,722,32,16],[1150,738,26,16],[1385,610,18,12]];
var SEAS=[["Océano de las Posibilidades",700,58],["Mar de las Preguntas",150,600],["Bahía de la Curiosidad",738,382],["Estrecho de Prepa",512,300],["Islas por descubrir",1318,128]];

var refs={},labels=[],lod="";
function buildMap(){
 $("#occw").innerHTML="";occKey="";
 var w=$("#world");w.innerHTML="";refs={};
 var layer=$("#mlayer");layer.innerHTML="";labels=[];lod="";tight=null;layer.className="";
 var defs=sv("defs",{},w);
 var iso=isoReady();
 if(iso)isoWorld(w,defs);else{
 var lg=sv("linearGradient",{id:"landg",x1:0,y1:0,x2:0,y2:1},defs);
 sv("stop",{offset:"0","class":"lg0"},lg);sv("stop",{offset:"1","class":"lg1"},lg);
 /* oleaje: patrón continuo para que el mar nunca se corte */
 var wp=sv("pattern",{id:"waves",width:300,height:300,patternUnits:"userSpaceOnUse"},defs),tx=seaTile();
 if(tx)sv("image",{href:tx,width:300,height:300},wp);
 var X0=-3*WW,Y0=-3*WH,EW=7*WW,EH=7*WH;
 sv("rect",{x:X0,y:Y0,width:EW,height:EH,fill:"url(#waves)"},w);
 
 var allLands=Object.keys(LANDS).map(function(k){return smooth(LANDS[k].map(sc))});
 var isl=ISLETS.concat(FAR_ISLETS).map(function(it){return smooth(isletPts(it))});
 /* aguas someras: bandas translúcidas que aclaran el mar cerca de la costa */
 /* se pintan una sola vez en un canvas de baja resolución: son difusas por naturaleza y así
    el mapa no tiene que rasterizar 120 trazos gigantes cada vez que la cámara se asienta */
 var shL=sv("g",{"pointer-events":"none"},w),sh=shoalImage(allLands.concat(isl));
 if(sh)sv("image",{href:sh.url,x:sh.x,y:sh.y,width:sh.w,height:sh.h,preserveAspectRatio:"none"},shL);
 allLands.concat(isl).forEach(function(d){sv("path",{d:d,"class":"foam"},shL)});

 
 var brL=sv("g",{},w),landsL=sv("g",{},w);
 EDGES.forEach(function(E){if(!E.bridge)return;var A=E.pts[0],B=E.pts[1],at={x1:A[0],y1:A[1],x2:B[0],y2:B[1]};at["class"]="bridge-b";sv("line",at,brL);at=Object.assign({},at);at["class"]="bridge";sv("line",at,brL)});
 var beachL=sv("g",{"pointer-events":"none"},landsL);
 allLands.concat(isl).forEach(function(d){sv("path",{d:d,"class":"land-cliff",transform:"translate(0 7)"},beachL)});
 allLands.concat(isl).forEach(function(d){sv("path",{d:d,"class":"land-sand"},beachL)});
 isl.forEach(function(d){sv("path",{d:d,"class":"land-base"},landsL);sv("path",{d:d,"class":"land-edge"},landsL)});
 Object.keys(LANDS).forEach(function(k,ki){
  var pts=LANDS[k].map(sc),d=allLands[ki];
  var g=sv("g",{},landsL);
  sv("path",{d:d,"class":"land-base"},g);
  var cp=sv("clipPath",{id:"clip-"+k},defs);sv("path",{d:d},cp);
  var inner=sv("g",{"clip-path":"url(#clip-"+k+")"},g);
  var cs=C.filter(function(c){return LANDOF[c.area]===k});
  var sites=cs.map(function(c){return [c.cx,c.cy]});
  var dmin=1e9;
  for(var a=0;a<sites.length;a++)for(var b=a+1;b<sites.length;b++)dmin=Math.min(dmin,Math.hypot(sites[a][0]-sites[b][0],sites[a][1]-sites[b][1]));
  var ws=cs.map(function(c){return dmin*dmin*.6*AFF[c.id].aff});
  var xs=pts.map(function(q){return q[0]}),ys=pts.map(function(q){return q[1]});
  var bb=[Math.min.apply(null,xs)-60,Math.min.apply(null,ys)-60,Math.max.apply(null,xs)+60,Math.max.apply(null,ys)+60];
  cs.forEach(function(c,i){
   var poly=cellPoly(i,sites,ws,bb),ps=ptsStr(poly);
   var tg=sv("g",{"class":"terr","data-id":c.id},inner);
   sv("polygon",{points:ps,fill:c.color,"class":"t-base"},tg);
   var sep=sv("polygon",{points:ps,"class":"t-sep"},tg);
   sv("polygon",{points:ps,"class":"t-sel"},tg);
   var Rr=0;poly.forEach(function(q){Rr=Math.max(Rr,Math.hypot(q[0]-c.cx,q[1]-c.cy))});
   refs[c.id]={g:tg,sep:sep,ps:ps,R:Rr,host:inner};
  });
  /* relieve: pequeñas montañas alrededor de cada sitio */
  var hl="";
  cs.forEach(function(c){
   var rd=rng(hash(c.id));
   for(var h=0,tries=0;h<3&&tries<30;tries++){
    var an=rd()*Math.PI*2,rr=60+rd()*48,x=c.cx+Math.cos(an)*rr,y=c.cy+Math.sin(an)*rr*.8,s=11+rd()*7;
    if(nearWorld(x,y,s))continue;h++;
    hl+="M"+(x-s).toFixed(1)+" "+y.toFixed(1)+"l"+s.toFixed(1)+" "+(-s*.95).toFixed(1)+"l"+s.toFixed(1)+" "+(s*.95).toFixed(1)+"M"+(x+s*.45).toFixed(1)+" "+(y-s*.5).toFixed(1)+"l"+(s*.5).toFixed(1)+" "+(-s*.45).toFixed(1)+"l"+(s*.7).toFixed(1)+" "+(s*.95).toFixed(1);
   }
  });
  sv("path",{d:d,"class":"land-edge"},g);
 });

 /* caminos: borde, cuerpo claro y línea punteada al centro */
 var rdL=sv("g",{"pointer-events":"none"},w),rd="";
 EDGES.forEach(function(E){if(E.bridge)return;rd+="M"+E.pts.map(function(q){return q[0].toFixed(1)+" "+q[1].toFixed(1)}).join("L")});
 ["road-e","road","road-d"].forEach(function(cl){sv("path",{d:rd,"class":cl},rdL)});
 /* bosquecitos: árboles agrupados en tierra firme, lejos de caminos, edificios y costa */
 var trL=sv("g",{"pointer-events":"none"},w),trees=[];
 Object.keys(LANDS).forEach(function(k){
  var poly=LANDS[k].map(sc),rd=rng(hash(k+"trees")),xs=poly.map(function(q){return q[0]}),ys=poly.map(function(q){return q[1]});
  var x0=Math.min.apply(null,xs),x1=Math.max.apply(null,xs),y0=Math.min.apply(null,ys),y1=Math.max.apply(null,ys);
  for(var n=0,tries=0;n<(k==="cont"?9:4)&&tries<200;tries++){
   var cx=x0+rd()*(x1-x0),cy=y0+rd()*(y1-y0);
   if(!inPoly(cx,cy,poly)||edgeDist(cx,cy,poly)<46||nearWorld(cx,cy,14))continue;n++;
   for(var j=0,m=3+Math.floor(rd()*4);j<m;j++){
    var tx=cx+(rd()-.5)*50,ty=cy+(rd()-.5)*32;
    if(inPoly(tx,ty,poly)&&edgeDist(tx,ty,poly)>20&&!nearWorld(tx,ty,4))trees.push([tx,ty,.8+rd()*.45,rd()<.4]);
   }
  }
 });
 /* todos los árboles en seis trazos: mucho más barato de redibujar que cien grupos */
 var tp={sh:"",tk:"",c1:"",c2:"",p1:"",p2:""};
 function circ(x,y,r){return "M"+(x-r).toFixed(1)+" "+y.toFixed(1)+"a"+r.toFixed(1)+" "+r.toFixed(1)+" 0 1 0 "+(2*r).toFixed(1)+" 0a"+r.toFixed(1)+" "+r.toFixed(1)+" 0 1 0 "+(-2*r).toFixed(1)+" 0"}
 trees.sort(function(a,b){return a[1]-b[1]}).forEach(function(t){
  var x=t[0],y=t[1],k=t[2];
  tp.sh+="M"+(x-8*k).toFixed(1)+" "+(y+1).toFixed(1)+"a"+(8*k).toFixed(1)+" "+(2.4*k).toFixed(1)+" 0 1 0 "+(16*k).toFixed(1)+" 0a"+(8*k).toFixed(1)+" "+(2.4*k).toFixed(1)+" 0 1 0 "+(-16*k).toFixed(1)+" 0";
  tp.tk+="M"+(x-1.5*k).toFixed(1)+" "+(y+1).toFixed(1)+"h"+(3*k).toFixed(1)+"v"+(-9*k).toFixed(1)+"h"+(-3*k).toFixed(1)+"z";
  if(t[3]){tp.p1+="M"+x.toFixed(1)+" "+(y-24*k).toFixed(1)+"l"+(8*k).toFixed(1)+" "+(18*k).toFixed(1)+"h"+(-16*k).toFixed(1)+"z";tp.p2+="M"+x.toFixed(1)+" "+(y-24*k).toFixed(1)+"l"+(8*k).toFixed(1)+" "+(18*k).toFixed(1)+"h"+(-8*k).toFixed(1)+"z"}
  else{tp.c1+=circ(x,y-14*k,8*k);tp.c2+=circ(x+2.6*k,y-17*k,4.4*k)}
 });
 sv("path",{d:tp.sh,"class":"pad"},trL);sv("path",{d:tp.tk,fill:"#8A5A3B"},trL);
 sv("path",{d:tp.c1,fill:"#6FA88A"},trL);sv("path",{d:tp.c2,fill:"#8FC2A6"},trL);
 sv("path",{d:tp.p1,fill:"#4E8C70"},trL);sv("path",{d:tp.p2,fill:"#3F7A60"},trL);
 /* faro en la isla del noroeste */
 var lh=sv("g",{transform:"translate("+(110*K)+" "+(105*K+14)+")","pointer-events":"none"},w);
 lh.innerHTML='<ellipse class="pad" cx="0" cy="1" rx="14" ry="4"/><path d="M-7 0L-5 -34H5L7 0Z" fill="#FFFBF2"/><path d="M-6.4 -9h12.8l-.4-7H-6zM-5.5 -24h11l-.3-6h-10.4z" fill="#2F80ED"/><rect x="-6" y="-42" width="12" height="8" rx="2" fill="#F2B544"/><path d="M-8 -42h16L0 -50z" fill="#14323F"/><path d="M-2.5 0v-6a2.5 2.5 0 0 1 5 0v6z" fill="#14323F"/>';
 DECO[DECO.length-1][2]=(105*K-28)/K;
 /* edificios: la puerta queda sobre el nodo, donde se para Rumbo */
 var poiL=sv("g",{},w);
 C.slice().sort(function(a,b){return a.cy-b.cy}).forEach(function(c){
  var g=sv("g",{"class":"poi",id:"poi-"+c.id,"data-id":c.id,transform:"translate("+c.cx.toFixed(1)+" "+(c.cy-3).toFixed(1)+")"},poiL);
  g.innerHTML=poiSVG(c);
 });
 }
 buildFx();ambBuild();

 /* etiquetas HTML */
 function addLabel(cls,x,y,html){var e=document.createElement("div");e.className="ml "+cls;e.innerHTML=html;layer.appendChild(e);var l={el:e,x:x,y:y,hid:false};if(cls==="mpin")l.pin=1;if(cls.indexOf("al")===0||cls==="sl"){l.t=e.querySelector(".t");l.w=l.t?l.t.offsetWidth:null}labels.push(l);return e}
 if(iso){ISOW.areas.forEach(function(a){addLabel("al",a[1],a[2],'<span class="t">'+esc(a[0])+"</span>")});ISOW.seas.forEach(function(s){addLabel("sl",s[1],s[2],'<span class="t">'+esc(s[0])+"</span>")})}
 else{
 SEAS.forEach(function(s){addLabel("sl",s[1]*K,s[2]*K,'<span class="t">'+esc(s[0])+"</span>")});
 DECO.forEach(function(d){var e=addLabel("deco "+d[0],d[1]*K,d[2]*K,"<i>"+DECO_SVG[d[0]]+"</i>");labels[labels.length-1].z=d[3]||1;if(d[4])e.firstChild.style.animationDelay=d[4]});
 ALABELS.forEach(function(a){addLabel("al",a[1]*K,a[2]*K,'<span class="t">'+esc(a[0])+"</span>")});}
 if(iso)ISOW.ghosts.forEach(function(g,i){if(g.lbl){addLabel("al gh",g.x,g.ly,'<span class="t gh-t">Islas por descubrir</span>');labels[labels.length-1].gh=1}var e=addLabel("ghost",g.x,g.y,'<span class="gh-hit"></span>');e.setAttribute("role","button");e.setAttribute("tabindex","0");e.setAttribute("aria-label","Isla por descubrir. Agregar carrera");if(g.area)e.setAttribute("data-a",g.area)});
 (iso?mapCs():C).forEach(function(c,i){
  var e=addLabel("mpin",c.lx!=null?c.lx:c.cx,c.ly!=null?c.ly:c.cy,'<span class="pl">'+'<span class="pd"><svg class="i-yes" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><svg class="i-mid" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"><path d="M6 12h12"/></svg><svg class="i-no" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg></span><span class="pn-l">'+esc(c.name)+'</span><span class="pn-s">'+esc(PSHORT[c.id]||c.name)+"</span><small></small></span>");
  e.setAttribute("data-id",c.id);e.setAttribute("role","button");e.setAttribute("tabindex","0");e.setAttribute("aria-label",c.name+(S.res[c.id]?", ya probada":"")+". Ir con Rumbo");
  e.style.setProperty("--c",c.color);e.style.setProperty("--ic",lum(c.color)>.62?"#14323F":"#FFFBF2");e.style.setProperty("--d",(380+i*22)+"ms");e.style.setProperty("--c0",c.color);
  refs[c.id].pin=e;refs[c.id].mk=e.querySelector(".pd");refs[c.id].sm=e.querySelector("small");
 });
 /* Rumbo vive en la capa HTML: tamaño nítido y animaciones que no repintan el mapa */
 var rb=document.createElement("div");rb.className="ml rbm";rb.innerHTML='<div class="rbw">'+rumboEl()+'</div>';layer.appendChild(rb);
 RB.el=rb;RB.rb=rb.querySelector(".rb");wireRumbo(RB.rb);
 if(!RB.plan){var n=NODES[RB.at];RB.x=n[0];RB.y=n[1]}
 if(iso&&typeof sprStart==="function")sprStart();
}
function inPoly(x,y,P){var c=false;for(var i=0,j=P.length-1;i<P.length;j=i++){if((P[i][1]>y)!==(P[j][1]>y)&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c}return c}
function edgeDist(x,y,P){var m=1e9;for(var i=0,j=P.length-1;i<P.length;j=i++){var ax=P[j][0],ay=P[j][1],bx=P[i][0],by=P[i][1],dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));m=Math.min(m,Math.hypot(x-ax-t*dx,y-ay-t*dy))}return m}
/* ¿cae (x,y) sobre un edificio o un camino? sirve para no poner montañas encima */
function nearWorld(x,y,s){
 for(var i=0;i<C.length;i++){var dx=x-C[i].cx,dy=y-C[i].cy;if(Math.abs(dx)<52+s&&dy>-92-s&&dy<18+s)return true}
 for(var j=0;j<EDGES.length;j++){var p=EDGES[j].pts;for(var k=0;k<p.length;k++)if(Math.hypot(p[k][0]-x,p[k][1]-y)<18+s)return true}
 return false;
}
/* ---------- mapa isométrico (el mismo mundo generado de #art) ----------
   Se genera una vez al abrir el mapa: islas, caminos, puentes y edificios salen de MAPGEN/ISOMAP; aquí se traducen
   al motor del mapa (nodos, aristas, puertas de cada edificio y territorios) para que Rumbo camine igual que antes. */
/* nombre corto para el letrero cuando el mapa se ve alejado */
var PSHORT={datos:"Datos",biotec:"Biotec",civil:"Civil",ambiental:"Ambiental",comunicacion:"Comunica",arquitectura:"Arqui",veterinaria:"Vete",computacion:"Compu",mecatronica:"Meca",aeroespacial:"Aero",psicologia:"Psico"};
var ISOW=null;
/* carreras que están dibujadas en el mapa ahora mismo (puede ir un paso atrás de S.pick mientras se reacomoda) */
function mapCs(){return ISOW?C.filter(function(c){return ISOW.cells[c.id]}):[]}
function isoReady(){
 var sg=S.pick.join(",");if(ISOW&&ISOW.sig===sg)return true;ISOW=null;
 if(typeof MAPGEN==="undefined"||typeof ISOMAP==="undefined"||typeof ISOFIX==="undefined"||typeof ISO==="undefined")return false;
 try{isoGeo();return true}catch(e){if(window.console)console.warn("mapa isométrico:",e);ISOW=null;return false}
}
function isoGeo(){
 var FULL=ISOFIX.catalog(20),W=MAPGEN.build(FULL.filter(function(c){return picked(c.id)}),ISOFIX.AREAS,{stable:true,full:FULL,ghosts:true}),P=ISO.P,ZT=8;
 var mobile=Math.min(innerWidth,innerHeight)<700;
 /* mapa con el rediseño elegido: G · Río, selva y cenote (estructuras v3, pasto y árboles por área) */
 var I3=typeof ISLAS3!=="undefined";if(I3)ISLAS3.use("cenote");
 var R=ISOMAP.render(W,{app:true,amb:true,ver:I3?"v3":null,land3:I3?ISLAS3.land3:null,extra:I3?ISLAS3.extra:null,noDecor:I3,detail:mobile?1:2,budget:mobile?{isle:5,sea:3}:null});
 var sb=R.box,pad=240,OX=pad-sb[0],OY=pad-sb[1];
 WW=Math.round(sb[2]-sb[0]+2*pad);WH=Math.round(sb[3]-sb[1]+2*pad);
 function pj(p,z){var q=P(p[0],p[1],z||0);return [q[0]+OX,q[1]+OY]}
 var door={};
 W.nodes.forEach(function(n){var c=byId[n.id];if(!c)return;door[n.id]=[n.x+58,n.y-6];var q=pj(door[n.id],ZT);c.cx=q[0];c.cy=q[1];c.bx=pj([n.x,n.y],ZT);var ql=pj([n.x+14,n.y+50],ZT);c.lx=ql[0];c.ly=ql[1];c.isle=n.isle.id});
 Object.keys(NODES).forEach(function(k){delete NODES[k]});
 MC().forEach(function(c){NODES[c.id]=[c.cx,c.cy]});
 EDGES.length=0;
 W.bridges.forEach(function(b,i){var a="k"+i+"a",c="k"+i+"b";NODES[a]=pj(b.p0,2);NODES[c]=pj(b.p1,2);EDGES.push({a:a,b:c,pts:[NODES[a],NODES[c]],bridge:true});b.ka=a;b.kb=c});
 W.edges.forEach(function(e){
  var A=W.byId[e.a],isle=A.isle,end=null;
  if(e.dock){var last=e.pts[e.pts.length-1];W.bridges.forEach(function(b){if(Math.hypot(b.p0[0]-last[0],b.p0[1]-last[1])<1)end=b.ka;else if(Math.hypot(b.p1[0]-last[0],b.p1[1]-last[1])<1)end=b.kb});if(!end)return}
  var B=e.b?W.byId[e.b]:null;
  var mid=e.pts.filter(function(p){return Math.hypot(p[0]-A.x,p[1]-A.y)>46&&(!B||Math.hypot(p[0]-B.x,p[1]-B.y)>46)});
  if(end)mid=mid.slice(0,-1);
  var pts=[door[e.a]].concat(mid);if(B)pts.push(door[e.b]);
  var q=pts.map(function(p){return pj(p,W.inPoly(p[0],p[1],isle.plateau)?ZT:0)});
  if(end)q.push(NODES[end]);
  EDGES.push({a:e.a,b:B?e.b:end,pts:q,bridge:false});
 });
 Object.keys(ADJ).forEach(function(k){delete ADJ[k]});Object.keys(NODES).forEach(function(k){ADJ[k]=[]});
 EDGES.forEach(function(E){var f=dirEdge(E.a,E.b,E.pts),r=dirEdge(E.b,E.a,E.pts.slice().reverse());f.rev=r;r.rev=f;ADJ[E.a].push(f);ADJ[E.b].push(r)});
 /* nombres de área sobre cada isla y de mares junto a los puentes y al borde */
 var areas=W.islands.map(function(L){var top=null;L.coast.forEach(function(p){var q=pj(p,0);if(!top||q[1]<top[1])top=q});var c=pj([L.x,L.y],0);return [L.area.name.toUpperCase(),c[0],top[1]-34]});
 var SN=["Bahía de la Curiosidad","Estrecho de Prepa","Mar de las Preguntas","Canal de los Sueños"],seas=[["Mar de las Preguntas",pad*.9,WH-pad*.55]];
 seas.push(["Océano de las Posibilidades",WW/2,pad*.5]);
 /* territorio de cada carrera, en el suelo: su celda dentro de la meseta y qué tan lejos queda cada punto del edificio
    (sin contar lo que tapa la plataforma del edificio, para que la fracción con color sea la que de verdad se ve).
    Con eso se sabe hasta dónde llega el color para cubrir justo la fracción de terreno que corresponde a su avance. */
 var cells={};
 W.islands.forEach(function(L){
  var ns=L.nodes,sites=ns.map(function(n){return [n.x,n.y]}),ws=ns.map(function(){return 0}),xs=L.plateau.map(function(q){return q[0]}),ys=L.plateau.map(function(q){return q[1]});
  var bb=[Math.min.apply(null,xs)-20,Math.min.apply(null,ys)-20,Math.max.apply(null,xs)+20,Math.max.apply(null,ys)+20],samp=ns.map(function(){return []});
  for(var x=bb[0];x<bb[2];x+=9)for(var y=bb[1];y<bb[3];y+=9){if(!W.inPoly(x,y,L.plateau))continue;var bi=0,bd=1e9;for(var i=0;i<ns.length;i++){var d=Math.hypot(ns[i].x-x,ns[i].y-y);if(d<bd){bd=d;bi=i}}if(bd>48)samp[bi].push(bd)}
  ns.forEach(function(n,i){var d=samp[i].sort(function(a,b){return a-b});if(!d.length)d=[60];
   var cxs=L.coast.map(function(q){return q[0]}),cys=L.coast.map(function(q){return q[1]}),zb=[Math.min.apply(null,cxs)-260,Math.min.apply(null,cys)-260,Math.max.apply(null,cxs)+260,Math.max.apply(null,cys)+260];
   var cb=pj([n.x,n.y],ZT+34),Rz=150;L.coast.forEach(function(q){var bi=0,bd=1e9;for(var k=0;k<ns.length;k++){var dd=Math.hypot(ns[k].x-q[0],ns[k].y-q[1]);if(dd<bd){bd=dd;bi=k}}if(bi!==i)return;var sp=pj(q,0);Rz=Math.max(Rz,Math.hypot((sp[0]-cb[0])/1.3,(sp[1]+16-cb[1])/.85)+36)});
   cells[n.id]={poly:cellPoly(i,sites,ws,bb).map(function(q){return pj(q,ZT)}),zone:cellPoly(i,sites,ws,zb).map(function(q){return pj(q,ZT)}),cb:cb,Rz:Rz,d:d,R:d[d.length-1]+12,c:pj([n.x,n.y],ZT),isle:L.id,grass:typeof ISLAS3!=="undefined"?ISLAS3.grass(L.area.id,L.area.biome):ISOMAP.grass(L.area.biome)}});
 });
 var fit=[1e9,1e9,-1e9,-1e9];W.islands.forEach(function(L){L.coast.forEach(function(p){var q=pj(p,0);fit[0]=Math.min(fit[0],q[0]);fit[1]=Math.min(fit[1],q[1]-96);fit[2]=Math.max(fit[2],q[0]);fit[3]=Math.max(fit[3],q[1]+16)})});
 var ghosts=W.ghosts.map(function(g){var q=pj([g.x,g.y],6),ly=-1e9;g.coast.forEach(function(p){ly=Math.max(ly,pj(p,0)[1])});return {x:q[0],y:q[1],ly:ly+30,area:g.area&&AREAS[g.area.id]?g.area.id:""}});
 /* letreros sin choques: el nombre del área se recorre a un lado si un puente lo atraviesa, y «Islas por descubrir»
    va bajo el primer islote donde no se encima en una isla (si en ninguno cabe, no se pone). Los letreros miden
    lo mismo en pantalla a cualquier zoom, así que su ancho se pasa a unidades del mapa con la escala del encuadre. */
 (function(){var sc=Math.min(innerWidth/Math.max(1,fit[2]-fit[0]),innerHeight/Math.max(1,fit[3]-fit[1]))||1;sc=Math.max(.45,Math.min(sc,1.6));
  var tol=12/sc;
  var box=W.islands.map(function(L){var b=[1e9,1e9,-1e9,-1e9];L.coast.forEach(function(p){var q=pj(p,0);b[0]=Math.min(b[0],q[0]);b[1]=Math.min(b[1],q[1]-30);b[2]=Math.max(b[2],q[0]);b[3]=Math.max(b[3],q[1]+12)});return b});
  var gh=("Islas por descubrir".length*7.6/2+10)/sc;
  for(var i=0;i<ghosts.length;i++){var g=ghosts[i],hit=box.some(function(b){return g.x+gh>b[0]&&g.x-gh<b[2]&&g.ly+tol>b[1]&&g.ly-tol<b[3]})||areas.some(function(a){return Math.abs(a[2]-g.ly)<2*tol&&Math.abs(a[1]-g.x)<gh+(a[0].length*9.8/2)/sc});if(!hit){g.lbl=1;break}}
 })();
 /* zona del mapa: las islas con carreras y los islotes por descubrir, con un margen de mar; afuera, nubes */
 var zn=fit.slice();W.ghosts.forEach(function(g){g.coast.forEach(function(p){var q=pj(p,0);zn[0]=Math.min(zn[0],q[0]);zn[1]=Math.min(zn[1],q[1]-60);zn[2]=Math.max(zn[2],q[0]);zn[3]=Math.max(zn[3],q[1]+20)})});
 zn=[zn[0]-230,zn[1]-250,zn[2]+230,zn[3]+220];
 seas=[["Mar de las Preguntas",zn[0]+190,zn[3]-46],["Océano de las Posibilidades",(zn[0]+zn[2])/2,zn[1]+56]];
 ISOW={brs:W.bridges.map(function(b){return [pj(b.p0,2),pj(b.p1,2)]}),ibox:W.islands.map(function(L){var b=[1e9,1e9,-1e9,-1e9];L.coast.forEach(function(p){var q=pj(p,0);b[0]=Math.min(b[0],q[0]);b[1]=Math.min(b[1],q[1]-40);b[2]=Math.max(b[2],q[0]);b[3]=Math.max(b[3],q[1]+14)});return b}),W:W,R:R,OX:OX,OY:OY,pj:pj,ZT:ZT,areas:areas,seas:seas,cells:cells,ghosts:ghosts,fit:fit,zone:zn,sig:S.pick.join(",")};
}
function isoWorld(w,defs){
 var R=ISOW.R.parts,OX=ISOW.OX,OY=ISOW.OY,tr="translate("+OX.toFixed(1)+" "+OY.toFixed(1)+")",night=(DMQ&&DMQ.matches)?" is-night":"";
 /* mar liso como en el modelo de arte: solo el degradado azul del fondo y los anillos de agua baja, sin textura encima */
 var g1=sv("g",{"class":"gm isow v3"+night,transform:tr,"pointer-events":"none"},w);
 g1.innerHTML='<defs>'+R.defs+'</defs><g class="m-sea">'+R.sea+'</g><g class="m-land">'+R.land+'</g><g class="m-roads">'+R.roads+'</g>';
 /* territorios. Cada carrera tiene una sola mancha (la acuarela) y de ella salen dos recortes:
    «col-id» deja ver lo que cae dentro (versión a color) y «skc-id» lo que cae fuera (versión boceto).
    Todas las piezas de su territorio usan esos dos recortes: el suelo de su zona (arena, pasto, ladera, caminos),
    su edificio y su vegetación. Así todo se pinta a la vez y con el mismo borde. Sin filtros en vivo. */
 var tL=sv("g",{"class":"m-terr isow"+night},w);INK={};
 ISOW.W.islands.forEach(function(L,li){
  var plat=L.plateau.map(function(p){return ISOW.pj(p,ISOW.ZT)}),d="M"+plat.map(function(q){return q[0].toFixed(1)+" "+q[1].toFixed(1)}).join("L")+"Z";
  var cp=sv("clipPath",{id:"clip-"+L.id},defs);sv("path",{d:d},cp);
  var isle=sv("g",{"class":"t-isle","data-a":L.id,style:"--ei:"+li+";transform-origin:"+ISOW.pj([L.x,L.y],0)[0].toFixed(1)+"px "+ISOW.pj([L.x,L.y],0)[1].toFixed(1)+"px"},tL);
  /* silueta de la isla (costa y su ladera) para que nada del boceto ni del borde de acuarela caiga en el mar */
  var ci=sv("clipPath",{id:"isl-"+L.id},defs),cpt=L.coast.map(function(p){var q=ISOW.pj(p,0);return [q[0]-OX,q[1]-OY]});
  sv("polygon",{points:cpt.map(function(q){return q[0].toFixed(1)+" "+q[1].toFixed(1)}).join(" ")},ci);sv("polygon",{points:cpt.map(function(q){return q[0].toFixed(1)+" "+(q[1]+15).toFixed(1)}).join(" ")},ci);
  var gsk=sv("g",{transform:tr,"pointer-events":"none","class":"t-gsk"},isle),inner=sv("g",{"clip-path":"url(#clip-"+L.id+")"},isle);
  mapCs().filter(function(c){return c.isle===L.id}).forEach(function(c){
   var K=ISOW.cells[c.id],ps=ptsStr(K.poly),tg=sv("g",{"class":"terr","data-id":c.id},inner);
   sv("polygon",{points:ps,"class":"t-hit"},tg);sv("polygon",{points:ps,"class":"t-sel"},tg);
   /* los recortes viven en el sistema del mapa (sin el desplazamiento OX, OY), igual que las piezas */
   var zp=K.zone.map(function(q){return (q[0]-OX).toFixed(1)+" "+(q[1]-OY).toFixed(1)}).join(" ");
   var cz=sv("clipPath",{id:"zone-"+c.id},defs);sv("polygon",{points:zp},cz);
   var c1=sv("clipPath",{id:"skc-"+c.id},defs),cs=sv("path",{"clip-rule":"evenodd"},c1),c2=sv("clipPath",{id:"col-"+c.id},defs),cc=sv("path",{},c2);
   var gz=sv("g",{"clip-path":"url(#zone-"+c.id+")","data-c":c.id},gsk),gs=sv("g",{"class":"vbz","clip-path":"url(#skc-"+c.id+")"},gz);
   sv("use",{href:"#skl-"+L.id},gs);sv("use",{href:"#skroads"},gs);
   var ring=sv("path",{"class":"t-ring",fill:"none"},sv("g",{"clip-path":"url(#isl-"+L.id+")"},gz));
   var wob=[],wr=rng(hash(c.id+"w")),w1=wr()*6.283,w2=wr()*6.283,w3=wr()*6.283;for(var wi=0;wi<48;wi++){var wa=wi/48*6.283;wob.push([Math.cos(wa),Math.sin(wa),1+.1*Math.sin(wa*3+w1)+.07*Math.sin(wa*5+w2)+.045*Math.sin(wa*9+w3)])}
   var bx=K.cb[0]-OX,by=K.cb[1]-OY,big=K.Rz*6,outer="M"+(bx-big).toFixed(0)+" "+(by-big).toFixed(0)+"h"+(2*big).toFixed(0)+"v"+(2*big).toFixed(0)+"h-"+(2*big).toFixed(0)+"Z";
   refs[c.id]={g:tg,ps:ps,R:K.R,host:inner,cs:cs,cc:cc,ring:ring,gs:gs,wob:wob,outer:outer,bc:[bx,by],Rz:K.Rz,K:K,st:-1};
  });
 });
 var g2=sv("g",{"class":"gm isow v3"+night,transform:tr},w);
 g2.innerHTML='<g pointer-events="none">'+R.seaObjs+'</g><g class="m-objs">'+R.objs+'</g><g class="m-top" pointer-events="none">'+R.top+'</g>';
 /* lavado de acuarela: mientras la carrera no está completa, lo que ya tiene color lleva una capa de papel encima
    (más ligera conforme avanzas). Así 75 % se ve todavía en proceso y solo 100 % queda a todo color */
 /* las nubes de la orilla viven en la capa de la neblina (#cwall), no en el mapa: así la capa del mapa no crece */
 edgeStrips(!!night);

 var gw=sv("g",{"class":"m-wash","pointer-events":"none"},g2);
 Object.keys(refs).forEach(function(id){var r=refs[id];if(!r.K)return;r.wash=sv("path",{"clip-path":"url(#zone-"+id+")",fill:"var(--sk3,#F5EBD4)",style:"display:none"},sv("g",{"clip-path":"url(#isl-"+byId[id].isle+")"},gw))});
}
/* capa de efectos: niebla sobre lo no visitado y huellitas; vive en su propio svg para no repintar el mapa */
var fogs={},stepsL=null;
function buildFx(){
 var f=$("#fxw");f.innerHTML="";fogs={};
 stepsL=sv("g",{},f);
}
function clearFog(id){S.seen[id]=1}
function refreshMap(waveId){
 mapCs().forEach(function(c){
  var r=refs[c.id];if(!r||!r.pin)return;
  var d=S.res[c.id],pg=progOf(c.id);
  r.pin.classList.remove("s-yes","s-mid","s-no");if(d)r.pin.classList.add("s-"+d);
  r.pin.classList.toggle("s-full",pg.p>=1);
  r.sm.textContent=pg.p>=1?"Completa":pg.done?pg.done+" de "+pg.total+" lecciones":"Sin empezar";
  r.pin.setAttribute("aria-label",c.name+", "+Math.round(pg.p*100)+" % de avance"+(d?", "+R[d].toLowerCase():"")+". Ir con Rumbo");
  if(c.id===waveId&&!RM()&&INK[c.id]!=null&&INK[c.id]!==pg.p){inkTo(c.id,pg.p);return}
  setInk(c.id,pg.p);
 });
}
/* ---------- color según el avance ----------
   p de 0 a 1. El edificio mezcla su versión gris con la de color (opacidad = p), el terreno descubre la fracción p de
   su celda desde el edificio hacia el borde, y la vegetación y la bandera cambian cuando el color las alcanza. */
var INK={};
/* mancha de acuarela: contorno irregular centrado en el edificio */
function inkBlob(r,rad){
 if(rad<=0)return "";var c=r.bc,w=r.wob,d="";
 for(var i=0;i<w.length;i++){var q=w[i],m=rad*q[2];d+=(i?"L":"M")+(c[0]+q[0]*m*1.3).toFixed(1)+" "+(c[1]+q[1]*m*.85).toFixed(1)}
 return d+"Z";
}
/* p de 0 a 1. Estados: 0 todo boceto (la versión a color ni se dibuja), 1 a medias (los dos recortes siguen la mancha),
   2 todo a color (la versión boceto ni se dibuja). */
function setInk(id,p){
 p=1;/* sin boceto: todo a color */
 var r=refs[id];if(!r||!r.K)return;
 /* si el avance no cambió no se toca nada: cualquier cambio en los recortes obliga a redibujar el mapa */
 if(INK[id]===p&&r.st!==-1)return;INK[id]=p;
 var st=p>=1?2:p<=0?0:1,rad=st===1?(.1+.72*Math.pow(p,1.2))*r.Rz:0,blob=st===1?inkBlob(r,rad):"";
 if(r.wash){if(st===1){r.wash.setAttribute("d",blob);r.wash.setAttribute("fill-opacity",(.46-.26*p).toFixed(2));r.wash.style.display=""}else r.wash.style.display="none"}
 if(!r.sk){r.sk=[r.gs];r.co=[];each(document.querySelectorAll('#world [data-c="'+id+'"]>.vbz'),function(e){if(e!==r.gs)r.sk.push(e)});each(document.querySelectorAll('#world [data-c="'+id+'"]>.vco'),function(e){r.co.push(e)})}
 if(st===1){r.cs.setAttribute("d",r.outer+blob);r.cc.setAttribute("d",blob);r.ring.setAttribute("d",blob)}
 if(st!==r.st){r.st=st;
  if(st===0){r.cs.setAttribute("d",r.outer);r.ring.setAttribute("d","")}
  if(st===2){r.cc.setAttribute("d",r.outer);r.ring.setAttribute("d","")}
  /* el recorte solo hace falta mientras la carrera va a medias; sin él, cada pieza se dibuja directo (más barato) */
  r.sk.forEach(function(e){e.style.display=st===2?"none":"";if(st===1)e.setAttribute("clip-path","url(#skc-"+id+")");else e.removeAttribute("clip-path")});
  r.co.forEach(function(e){e.style.display=st===0?"none":"";if(st===1)e.setAttribute("clip-path","url(#col-"+id+")");else e.removeAttribute("clip-path")});
 }
 if(r.pin){var c=byId[id];r.pin.style.setProperty("--c",mixHex("#B79C74",c.color,p));r.pin.style.setProperty("--ic",lum(mixHex("#B79C74",c.color,p))>.62?"#14323F":"#FFFBF2")}
}
/* el color avanza con suavidad; al llegar a 100 % se celebra una vez */
function inkTo(id,to,done){
 var from=INK[id]||0,t0=performance.now(),dur=900+Math.abs(to-from)*900,last=0;
 if(RM()||from===to){setInk(id,to);if(to>=1&&from<1)celebrate(id);if(done)done();return}
 if(refs[id]&&refs[id].mk)setTimeout(function(){restart(refs[id].mk,"bump")},T.fast);
 (function f(now){
  var t=Math.min(1,(now-t0)/dur),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  /* a 30 cuadros por segundo: cada paso repinta la celda en el mapa */
  if(t>=1||now-last>30){last=now;setInk(id,from+(to-from)*e)}
  if(t<1)requestAnimationFrame(f);else{if(to>=1&&from<1)celebrate(id);if(done)done()}
 })(t0);
}

/* ---------- cámara ----------
   Las capas del mapa (svg) miden lo que mide el mundo a la escala actual. Moverse es solo trasladar esa capa ya dibujada
   (la tarjeta gráfica la mueve; no se redibuja nada). Al pellizcar se escala la misma capa y, cuando el dedo se detiene,
   se redibuja una sola vez a la escala nueva para que se vea nítida. */
var view={s:.5,tx:0,ty:0},cm={s:.5,tx:0,ty:0},box=$("#mapbox"),svgEls=[$("#map"),$("#fx"),$("#occl"),$("#amb"),$("#osea")],M=0,cmT=0;
var SMIN=.2,SMAX=1.8,PAD=220,LAYER_MAX=7000;
function clampS(s){return Math.min(smax(),Math.max(smin(),s))}
/* el mapa termina donde empiezan las nubes: no se aleja más de lo necesario para ver toda la zona con nubes alrededor */
function zone(){return ISOW&&ISOW.zone?ISOW.zone:[0,0,WW,WH]}
/* tamaño de la caja del mapa: se lee una vez y se invalida solo si cambia (leerlo en cada cuadro obligaba a medir la página) */
var BW=0,BH=0,SMC=null;function bsz(){if(!BW||!BH){BW=box.clientWidth;BH=box.clientHeight}}
if(typeof ResizeObserver!=="undefined")new ResizeObserver(function(){BW=0;BH=0;SMC=null}).observe(box);addEventListener("resize",function(){BW=0;BH=0;SMC=null});
function smin(){var z=zone();bsz();var vw=BW||360,vh=BH||640;if(SMC&&SMC.z===z&&SMC.w===vw&&SMC.h===vh)return SMC.v;var zw=z[2]-z[0],zh=z[3]-z[1],v=Math.max(SMIN,Math.min(vw/zw,vh/zh)*.94,Math.max(vw/zw,vh/zh)*.62);SMC={z:z,w:vw,h:vh,v:v};return v}
function smax(){return Math.max(smin()*1.5,Math.min(SMAX,LAYER_MAX/Math.max(WW||1,WH||1)))}
function layerSize(){var w=Math.ceil((WW||1)*cm.s),h=Math.ceil((WH||1)*cm.s);
 svgEls.forEach(function(e){e.style.left="0px";e.style.top="0px";e.style.width=w+"px";e.style.height=h+"px";e.style.transformOrigin="0 0"})}
function sizeSvg(){var vw=box.clientWidth,vh=box.clientHeight;lastBox=[vw,vh];layerSize()}
function commit(){
 cm={s:view.s,tx:view.tx,ty:view.ty};
 var tr="scale("+cm.s.toFixed(4)+")";
 $("#world").setAttribute("transform",tr);$("#fxw").setAttribute("transform",tr);$("#occw").setAttribute("transform",tr);
 layerSize();
 var ct="translate3d("+cm.tx.toFixed(1)+"px,"+cm.ty.toFixed(1)+"px,0)";svgEls.forEach(function(e){e.style.transform=ct});
 ambPlace();
}
var CAMHOLD=false;
document.addEventListener("visibilitychange",function(){if(!document.hidden&&typeof idleCommit==="function")setTimeout(function(){try{if(cm&&view&&cm.s!==view.s)idleCommit()}catch(e){}},200)});
function idleCommit(){
 /* mientras se entra a una carrera la cámara se acerca solo de forma visual: no se redibuja el mapa */
 if(CAMHOLD)return;
 if(raf||ptrs.size){cmT=setTimeout(idleCommit,160);return}
 if(cm.s!==view.s)commit();else ambPlace();
}
/* modo gesto: mientras la cámara se mueve, el ambiente y el Rumbo del mapa no se recalculan ni se repintan.
   Se apaga 140 ms después del último movimiento */
/* v136: solo cuenta como «moviéndose» si la cámara de verdad cambió hace poco. Antes bastaba con que hubiera una animación
   pendiente (raf): la de la entrada espera a que se abran las nubes sin mover nada y, mientras, __mapMv seguía prendido y
   el Rumbo del mapa se quedaba congelado varios segundos */
var MVON=false,MVT=0,MVL=0;
function moving(){MVL=performance.now();if(!MVON){MVON=true;window.__mapMv=true;box.classList.add("mv")}mvArm()}
function mvArm(){clearTimeout(MVT);MVT=setTimeout(function(){if(ptrs.size||(raf&&performance.now()-MVL<220)){mvArm();return}MVON=false;window.__mapMv=false;box.classList.remove("mv");if(labels.some(function(l){return l.needM}))requestAnimationFrame(function(){bsz();placeLabels(BW||box.clientWidth,BH||box.clientHeight)})},140)}
/* límites: la zona siempre llena la pantalla; a lo más una franja de nubes en cada orilla.
   Con el dedo puesto (o mientras regresa) se puede pasar del límite con resistencia, y al soltar vuelve con un rebote suave */
var SOFT=false,RUB=64;
function hardT(t,a,b,v,f,s){var lo=v*(1-f)-b*s,hi=v*f-a*s;return lo>hi?(lo+hi)/2:Math.min(hi,Math.max(lo,t))}
function hardView(){bsz();var z=zone();return {tx:hardT(view.tx,z[0],z[2],BW,.12,view.s),ty:hardT(view.ty,z[1],z[3],BH,.12,view.s)}}
function settle(){var h=hardView();if(Math.abs(h.tx-view.tx)<.5&&Math.abs(h.ty-view.ty)<.5){apply();return false}
 if(RM()){view.tx=h.tx;view.ty=h.ty;apply();return true}
 var a={x:view.tx,y:view.ty},t0=performance.now();SOFT=true;
 loop(function(dt,now){var t=Math.min(1,(now-t0)/340),e=1-Math.pow(1-t,3);view.tx=a.x+(h.tx-a.x)*e;view.ty=a.y+(h.ty-a.y)*e;apply();if(t>=1){SOFT=false;apply();return false}});return true}
function apply(){
 bsz();var vw=BW||box.clientWidth,vh=BH||box.clientHeight,s=view.s,z=zone(),soft=SOFT||(typeof ptrs!=="undefined"&&ptrs.size>0&&!zt);
 function cl(t,a,b,v,f){var h=hardT(t,a,b,v,f,s);if(!soft||h===t||v*(1-f)-b*s>v*f-a*s)return h;return h+RUB*Math.tanh((t-h)/RUB)}
 view.tx=cl(view.tx,z[0],z[2],vw,.12);view.ty=cl(view.ty,z[1],z[3],vh,.12);moving();
 var k=view.s/cm.s,ct="translate3d("+view.tx.toFixed(1)+"px,"+view.ty.toFixed(1)+"px,0)"+(Math.abs(k-1)>1e-4?" scale("+k.toFixed(4)+")":"");
 svgEls.forEach(function(e){e.style.transform=ct});
 placeLabels(vw,vh);
 clearTimeout(cmT);cmT=setTimeout(idleCommit,Math.abs(k-1)>1e-4?200:240);
}
/* muro de nubes alrededor de la zona: cuatro bandas en pantalla que siguen a la cámara (no se redibujan) */
function cloudWall(vw,vh){
 var cw=$("#cwall");if(!cw||!ISOW)return;var z=zone(),s=view.s,x0=view.tx+z[0]*s,y0=view.ty+z[1]*s,x1=view.tx+z[2]*s,y1=view.ty+z[3]*s;
 var e=cw.children,fl=Math.max(150,400*s);
 /* la neblina se vuelve sólida a la misma distancia del mapa a cualquier acercamiento (donde están las nubes de afuera) */
 if(!cw._fl||Math.abs(fl/cw._fl-1)>.08){cw._fl=fl;cw.style.setProperty("--fl",fl.toFixed(0)+"px")}
 /* la neblina se vuelve transparente justo en la orilla de la zona: nunca tapa las islas.
    Las bandas son muy largas y solo se trasladan (no cambian de tamaño): moverse no las redibuja */
 var mx=((x0+x1)/2-8000).toFixed(0),my=((y0+y1)/2-8000).toFixed(0);
 e[0].style.transform="translate3d("+mx+"px,"+(y0-3000).toFixed(0)+"px,0)";
 e[1].style.transform="translate3d("+mx+"px,"+y1.toFixed(0)+"px,0)";
 e[2].style.transform="translate3d("+(x0-3000).toFixed(0)+"px,"+my+"px,0)";
 e[3].style.transform="translate3d("+x1.toFixed(0)+"px,"+my+"px,0)";
}
function placeLabels(vw,vh){
 cloudWall(vw,vh);
 var s=view.s,layer=$("#mlayer"),L=s<(S.pick.length>10?.36:.3)?"lod-far":s>1.15?"lod-near":"lod-mid";
 if(L!==lod){if(lod)layer.classList.remove(lod);layer.classList.add(L);lod=L}
 var tg=s<.62;if(tg!==tight){tight=tg;layer.classList.toggle("tight",tg);
  /* v129: el ancho de cada letrero se guarda para cada tamaño de letra (wc[0] normal, wc[1] apretado). Si todavía no se conoce
     no se mide en pleno gesto (medir obligaba a Safari a rehacer todo el mapa): se estima y se mide al soltar */
  for(var q=0;q<labels.length;q++){var lb=labels[q];if(!lb.t)continue;lb.wc=lb.wc||{};var k0=tg?1:0;if(lb.wc[k0])lb.w=lb.wc[k0];else{lb.w=Math.round((lb.w||60)*(tg?.8:1.25))||60;lb.needM=1}}}
 var used=[];
 /* v129: los anchos se miden todos juntos ANTES de mover nada (medir y mover intercalado rehacía el diseño por cada letrero).
    En pleno gesto no se mide lo estimado: se mide al soltar, de una vez */
 var mvNow=typeof ptrs!=="undefined"&&ptrs.size>0||!!raf;
 for(var q2=0;q2<labels.length;q2++){var lq=labels[q2];if(!lq.t)continue;if(lq.w===0||(lq.needM&&!mvNow&&!MVON)){if(lq.hid){lq.el.style.visibility="";lq.hid=false}lq.w=lq.t.offsetWidth;lq.needM=0;(lq.wc=lq.wc||{})[tight?1:0]=lq.w}}
 for(var i=0;i<labels.length;i++){
  var l=labels[i],x=l.x*s+view.tx,y=l.y*s+view.ty;
  if(x<-220||x>vw+220||y<-120||y>vh+120){if(!l.hid){l.el.style.visibility="hidden";l.hid=true}continue}
  if(l.hid){l.el.style.visibility="";l.hid=false}
  if(l.w===0)l.w=l.t.offsetWidth;
  if(l.w&&!l.gh&&x>-l.w/2&&x<vw+l.w/2)x=Math.max(l.w/2+10,Math.min(vw-l.w/2-10,x));
  /* el nombre del área se recorre a un lado si un puente lo atraviesa (medido en pantalla) */
  if(l.t&&!l.gh&&l.w&&ISOW&&ISOW.brs)for(var r=0;r<ISOW.brs.length;r++){var Q=ISOW.brs[r],ya=Q[0][1]*s+view.ty,yb=Q[1][1]*s+view.ty;if(y<Math.min(ya,yb)-12||y>Math.max(ya,yb)+12)continue;
   var tt=yb===ya?.5:Math.max(0,Math.min(1,(y-ya)/(yb-ya))),bx=(Q[0][0]+tt*(Q[1][0]-Q[0][0]))*s+view.tx,hw=l.w/2+16;if(Math.abs(bx-x)<hw){var xr=bx+hw,xl=bx-hw,fr=xr+l.w/2<vw-6,fl=xl-l.w/2>6;x=fr&&(x>=bx||!fl)?xr:fl?xl:((vw-6-(xr+l.w/2))>(xl-l.w/2-6)?xr:xl);/* si no cabe de ningún lado, el lado con más espacio sin salirse de la pantalla */x=Math.max(l.w/2+6,Math.min(vw-l.w/2-6,x))}}
  /* «Islas por descubrir» se queda bajo su islote (no se jala a la pantalla) y se oculta si cae sobre una isla con carreras */
  if(l.gh&&l.t&&ISOW&&ISOW.ibox){var gx0=x-l.w/2-8,gx1=x+l.w/2+8,on=false;for(var b=0;b<ISOW.ibox.length;b++){var B=ISOW.ibox[b];if(gx1>B[0]*s+view.tx&&gx0<B[2]*s+view.tx&&y+12>B[1]*s+view.ty&&y-12<B[3]*s+view.ty){on=true;break}}
   if(on!==!!l.gon){l.gon=on;l.t.style.visibility=on?"hidden":""}}
  /* los nombres de área y de mar no se enciman: si uno choca con otro ya puesto, se oculta */
  if(l.t){var hit=false,x0=x-l.w/2-6,x1=x+l.w/2+6;for(var u=0;u<used.length;u++){var U=used[u];if(x0<U[1]&&U[0]<x1&&Math.abs(y-U[2])<20){hit=true;break}}
   if(hit!==!!l.off){l.off=hit;l.t.style.opacity=hit?"0":""}if(!hit)used.push([x0,x1,y])}
  l.el.style.transform="translate3d("+x.toFixed(1)+"px,"+y.toFixed(1)+"px,0)"+(l.z?" scale("+Math.min(2,Math.max(.4,s*l.z)).toFixed(3)+")":l.pin?" scale("+Math.max(.8,Math.min(1,s/.62)).toFixed(3)+")":"");
 }
 placeRumbo();
}
function placeRumbo(){
 if(!RB.el)return;
 var s=view.s,k=Math.min(1.3,Math.max(.6,s*1.2));
 RB.el.style.transform="translate3d("+(RB.x*s+view.tx).toFixed(1)+"px,"+(RB.y*s+view.ty).toFixed(1)+"px,0) scale("+k.toFixed(3)+")";
 occlude(s,k);
}
/* Rumbo vive en una capa encima del mapa; para que no atraviese edificios, los que quedan delante de él se vuelven a dibujar encima */
var occKey="",tight=null;
function occlude(s,k){
 var hw=36*k/s,front=[];
 if(ISOW){var Cm=mapCs();for(var i=0;i<Cm.length;i++){var c=Cm[i],b=c.bx;if(b[1]+14>RB.y&&b[1]-120<RB.y&&Math.abs(b[0]-RB.x)<64+hw)front.push(c)}front.sort(function(a,b){return a.bx[1]-b.bx[1]})}
 else{for(var i=0;i<C.length;i++){var c=C[i];if(c.cy>RB.y+3&&c.cy-96<RB.y&&Math.abs(c.cx-RB.x)<46+hw)front.push(c)}front.sort(function(a,b){return a.cy-b.cy})}
 var key=front.map(function(c){return c.id}).join(",");if(key===occKey)return;occKey=key;
 var uses=front.map(function(c){return '<use href="#poi-'+c.id+'"/>'}).join("");
 $("#occw").innerHTML=ISOW?'<g transform="translate('+ISOW.OX.toFixed(1)+' '+ISOW.OY.toFixed(1)+')">'+uses+'</g>':uses;
}
var raf=0,zt=null;
function stopAnim(){if(raf){cancelAnimationFrame(raf);raf=0}zt=null}
function loop(fn){
 if(raf)cancelAnimationFrame(raf);
 var last=performance.now();
 function f(now){var dt=Math.min(40,Math.max(1,now-last));last=now;if(fn(dt,now)===false)raf=0;else raf=requestAnimationFrame(f)}
 raf=requestAnimationFrame(f);
}
/* la caja del mapa se mide una vez (y al cambiar el tamaño de la ventana): medirla en cada gesto obligaba a recalcular toda la página */
var BOXR=null;function boxR(){if(!BOXR){var r=box.getBoundingClientRect();BOXR={left:r.left,top:r.top,width:r.width,height:r.height,right:r.right,bottom:r.bottom}}return BOXR}
addEventListener("resize",function(){BOXR=null});addEventListener("scroll",function(){BOXR=null},{passive:true});setInterval(function(){BOXR=null},2000);addEventListener("orientationchange",function(){BOXR=null});
function zoomAt(cx,cy,k){
 var r=boxR(),px=cx-r.left,py=cy-r.top;
 var ns=clampS(view.s*k),f=ns/view.s;
 view.tx=px-(px-view.tx)*f;view.ty=py-(py-view.ty)*f;view.s=ns;apply();
}
function zoomTo(px,py,target){
 target=clampS(target);
 if(RM()){var f=target/view.s;view.tx=px-(px-view.tx)*f;view.ty=py-(py-view.ty)*f;view.s=target;apply();return}
 if(raf)cancelAnimationFrame(raf);raf=0;
 zt={px:px,py:py,s:target};
 loop(function(dt){
  if(!zt)return false;
  var k=1-Math.pow(1-.2,dt/16),ns=view.s+(zt.s-view.s)*k;
  if(Math.abs(zt.s-ns)<.0006)ns=zt.s;
  var f=ns/view.s;view.tx=zt.px-(zt.px-view.tx)*f;view.ty=zt.py-(zt.py-view.ty)*f;view.s=ns;apply();
  if(ns===zt.s){zt=null;return false}
 });
}
function momentum(vx,vy){
 if(RM()||Math.hypot(vx,vy)<.05)return;
 loop(function(dt){
  var bx=view.tx+vx*dt,by=view.ty+vy*dt;view.tx=bx;view.ty=by;apply();
  if(view.tx!==bx)vx=0;if(view.ty!==by)vy=0;
  var k=Math.pow(.93,dt/16);vx*=k;vy*=k;
  return Math.hypot(vx,vy)>.015;
 });
}
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function animView(s,tx,ty,dur,cb){
 stopAnim();
 if(RM()){view.s=s;view.tx=tx;view.ty=ty;apply();if(cb)cb();return}
 var a={s:view.s,tx:view.tx,ty:view.ty},t0=performance.now();
 loop(function(dt,now){
  var t=Math.min(1,(now-t0)/dur),e=ease(t);
  view.s=a.s+(s-a.s)*e;view.tx=a.tx+(tx-a.tx)*e;view.ty=a.ty+(ty-a.ty)*e;apply();
  if(t>=1){if(cb)cb();return false}
 });
}
function framing(cx,cy,s){return {s:s,tx:box.clientWidth/2-cx*s,ty:box.clientHeight/2-cy*s}}
function fitAll(){
 var vw=box.clientWidth,vh=box.clientHeight;
 if(!ISOW||!ISOW.fit)return framing(WW/2,WH/2,clampS(Math.min(vw/WW,vh/WH)*1.08));
 /* el mapa completo son las islas con carreras; los islotes con niebla asoman alrededor. Se deja libre la barra de abajo */
 var b=ISOW.fit,top=vh<520?16:70,bot=vh<520?76:128,m=vw<600?26:70,s=clampS(Math.min((vw-2*m)/(b[2]-b[0]),(vh-top-bot)/(b[3]-b[1]),1.5)),f=framing((b[0]+b[2])/2,(b[1]+b[3])/2,s);
 f.ty+=(top-bot)/2;return f;
}
function startFrame(){
 /* cámara cerca de Rumbo: se ven sus vecinos, no todo el mundo */
 var vw=box.clientWidth,vh=box.clientHeight,n=NODES[RB.at],s=clampS(Math.max(.82,Math.min(1.25,Math.min(vw/1050,vh/760))));
 return framing(n[0],n[1]-20,s);
}
function centerStart(){var f=startFrame();view.s=f.s;view.tx=f.tx;view.ty=f.ty;sizeSvg();commit();apply()}
/* entrada de cine: la cámara empieza viendo todo el archipiélago y baja en arco hasta la isla de Rumbo (1.7 s, arranque
   y frenado suaves). Unas nubes cercanas se abren más rápido que el mar. Al llegar, Rumbo salta. Un toque, la rueda
   o una tecla la cortan al instante y la cámara se queda donde iba. Con movimiento reducido no hay viaje. */
var CAMI=null;
/* el arranque espera a que el mapa y sus nubes estén listos (INTRO.done); mientras, la V de la carga sigue girando */
var INTRO={ok:false,cb:[],done:function(){if(INTRO.ok)return;INTRO.ok=true;var c=INTRO.cb;INTRO.cb=[];c.forEach(function(f){f()})},
 wait:function(f,max){if(INTRO.ok){f();return}var once=0,g=function(){if(!once){once=1;f()}};INTRO.cb.push(g);setTimeout(g,max)}};
function camIntro(){
 if(RM()||!ISOW){INTRO.done();return}
 var f={s:view.s,tx:view.tx,ty:view.ty},w=fitAll();bsz();var vw=BW,vh=BH;
 if(!vw||w.s>=f.s*.9){INTRO.done();return}
 var s0=w.s,s1=f.s,c0=[(vw/2-w.tx)/s0,(vh/2-w.ty)/s0],c1=[(vw/2-f.tx)/s1,(vh/2-f.ty)/s1],dx=c1[0]-c0[0],dy=c1[1]-c0[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,arc=Math.min(140,L*.16);
 view.s=s0;view.tx=w.tx;view.ty=w.ty;apply();
 /* las nubes de la orilla tapan y se abren hacia los lados mientras la cámara avanza (src/nubes.js) */
 var gate=NUBES.open(box,{hold:true});
 /* la cámara arranca cuando las nubes empiezan a abrirse. Antes de abrirlas se espera a que la pantalla de carga se vaya,
    a que las nubes estén decodificadas y a que pase lo pesado de armar el mapa; luego se ven quietas un momento */
 var pf=false,t0=Infinity,dur=2300,me={g:gate};CAMI=me;
 (function(){var w0=performance.now();
  function chk(){if(CAMI!==me)return;var bt=document.getElementById("boot"),up=bt&&bt.style.display!=="none"&&getComputedStyle(bt).opacity>.05;
   if(up&&performance.now()-w0<9000){setTimeout(chk,40);return}
   requestAnimationFrame(function(){requestAnimationFrame(function(){if(CAMI!==me)return;setTimeout(function(){if(CAMI!==me)return;gate.go();if(typeof sfx==="function")sfx("whoosh");t0=performance.now()+(pf?320:120)},pf?260:120)})})}
  /* las nubes de la orilla se hornean en segundo plano (sprite.js) después de armar el mapa: mientras, tapa la niebla;
     en cuanto están, la niebla se vuelve nubes de verdad, se decodifican y entonces se abren */
  function art(){if(CAMI!==me)return;pf=gate.upgrade();if(pf||performance.now()-w0>900){var done=0;gate.ready(function(){if(!done){done=1;INTRO.done();chk()}});setTimeout(function(){if(!done){done=1;INTRO.done();chk()}},600)}else setTimeout(art,80)}
  art()})();
 function end(cut){if(CAMI!==me)return;CAMI=null;box.removeEventListener("pointerdown",cutI,true);removeEventListener("keydown",cutI,true);box.removeEventListener("wheel",cutI,true);
  if(cut){stopAnim();gate.cut();view.s=s1;view.tx=f.tx;view.ty=f.ty;apply()}}
 function cutI(){end(true)}
 box.addEventListener("pointerdown",cutI,true);addEventListener("keydown",cutI,true);box.addEventListener("wheel",cutI,true);
 loop(function(dt,now){if(CAMI!==me)return false;
  if(now<t0)return true;var t=Math.max(0,Math.min(1,(now-t0)/dur)),e=ease(t),s=Math.exp(Math.log(s0)+(Math.log(s1)-Math.log(s0))*e),a=Math.sin(Math.PI*e)*arc;
  /* el centro avanza al paso del acercamiento (no antes), así la isla de destino no se sale de cuadro */
  var cx=c0[0]+dx*e+nx*a,cy=c0[1]+dy*e+ny*a;
  view.s=s;view.tx=vw/2-cx*s;view.ty=vh/2-cy*s;apply();
  if(t>=1){end(false);if(RB.rb)setTimeout(function(){if(curView==="map")mood(RB.rb,"happy","jump")},80);return false}
 });
}

/* ---------- Rumbo camina ----------
   Velocidad constante con arranque y frenado suaves. Si tocas otro destino a medio camino,
   decide si seguir o dar la vuelta según la ruta más corta, sin saltar de posición. */
var RB={at:null,x:0,y:0,plan:null,ei:0,d:0,v:0,vmax:0,target:null,follow:true,fs:.8,raf:0,acc:0,side:1,el:null,rb:null,idleT:0};
function bestStart(){var L=MC();if(!L.length)L=C;var best=L[0];L.forEach(function(c){if(AFF[c.id].score>AFF[best.id].score)best=c});return best.id}
function setFacing(el,left){if(el)el.classList.toggle("left",!!left)}
function remaining(){var e=RB.plan[RB.ei],r=e.len-RB.d;for(var i=RB.ei+1;i<RB.plan.length;i++)r+=RB.plan[i].len;return r}
function selTerr(id){
 each(document.querySelectorAll(".terr.sel,.mpin.sel"),function(e){e.classList.remove("sel")});
 if(id&&refs[id]){refs[id].g.classList.add("sel");refs[id].pin.classList.add("sel")}
}
function walkbar(id){
 var wb=$("#walkbar");
 if(!id){wb.classList.remove("on");return}
 var c=byId[id];$("#wsw").style.background=c.color;$("#wtx").innerHTML="Rumbo va a <b>"+esc(c.name)+"</b>";wb.classList.add("on");
}
function goTo(id){
 if(plazaId||!RB.el)return;
 hideHint();clearTimeout(RB.idleT);
 if(!RB.plan&&RB.at===id){arrive(id);return}
 if(RB.plan&&RB.target===id)return;
 selTerr(id);walkbar(id);RB.target=id;RB.follow=true;
 if(RM()){teleport(id);return}
 var R=routesTo(id);
 if(RB.plan){
  /* a medio camino: seguir hasta el final del tramo o dar media vuelta, lo que sea más corto */
  var e=RB.plan[RB.ei],fwd=(e.len-RB.d)+R.dist[e.b],back=RB.d+R.dist[e.a];
  if(fwd<=back){RB.plan=[e].concat(pathFrom(e.b,R))}
  else{RB.plan=[e.rev].concat(pathFrom(e.a,R));RB.d=e.len-RB.d;RB.v*=.4}
  RB.ei=0;RB.vmax=Math.max(RB.vmax,Math.min(640,Math.max(260,remaining()/2.6)));
  return;
 }
 RB.plan=pathFrom(RB.at,R);
 RB.ei=0;RB.d=0;RB.v=0;
 if(!RB.plan.length){RB.plan=null;arrive(id);return}
 RB.vmax=Math.min(640,Math.max(260,remaining()/2.6));
 RB.fs=Math.min(1.15,Math.max(.72,view.s));
 /* v133: si el acercamiento ya está cerca del ideal, la cámara solo se desliza (no cambia de escala): en Safari cada cambio de
    escala vuelve a pintar el mapa entero y tocar varias veces seguidas trababa el teléfono */
 if(Math.abs(RB.fs-view.s)/view.s<.12)RB.fs=view.s;
 stopAnim();
 mood(RB.rb,"idle");RB.rb.classList.add("walk");
 var last=performance.now(),px=RB.x;
 cancelAnimationFrame(RB.raf);
 RB.raf=requestAnimationFrame(function f(now){
  var dt=Math.min(.04,Math.max(.001,(now-last)/1000));last=now;
  var rem=remaining(),BR=120;
  RB.v=Math.min(RB.vmax,RB.v+RB.vmax/.45*dt);
  if(rem<BR)RB.v=Math.min(RB.v,Math.max(40,RB.vmax*Math.sqrt(rem/BR)));
  RB.rb.__wv=RB.v/380;/* los pasos van al ritmo del avance */
  var mv=RB.v*dt,done=false;
  while(mv>0){
   var e=RB.plan[RB.ei],left=e.len-RB.d;
   if(mv<left){RB.d+=mv;mv=0}
   else{mv-=left;if(RB.ei<RB.plan.length-1){RB.ei++;RB.d=0}else{RB.d=e.len;mv=0;done=true}}
  }
  var p=edgePos(RB.plan[RB.ei],RB.d),ox=RB.x,oy=RB.y;RB.x=p[0];RB.y=p[1];
  /* hacia dónde camina en pantalla (lo usa el Rumbo 3D: de frente al bajar, de espaldas al subir, de lado al cruzar) */
  var mvx=RB.x-ox,mvy=RB.y-oy,ml=Math.hypot(mvx,mvy);if(ml>.01)RB.rb.__dir=[mvx/ml,mvy/ml];
  var dx=RB.x-px;if(Math.abs(dx)>1.2){setFacing(RB.rb,dx<0);px=RB.x}
  /* huellitas cada ~24 unidades */
  RB.acc+=Math.hypot(RB.x-ox,RB.y-oy);
  if(RB.acc>24){RB.acc=0;dropStep(RB.x,RB.y,Math.atan2(RB.y-oy,RB.x-ox))}
  if(RB.follow){
   bsz();var vw=BW||box.clientWidth,vh=BH||box.clientHeight,k1=1-Math.pow(.93,dt*60),k2=1-Math.pow(.87,dt*60);
   var dS=RB.fs-view.s;if(dS){view.s=Math.abs(dS)<.004?RB.fs:view.s+dS*k1}/* llega exacto y deja de cambiar */
   view.tx+=(vw/2-RB.x*view.s-view.tx)*k2;view.ty+=(vh*.5-(RB.y-28)*view.s-view.ty)*k2;
   apply();
  }else placeRumbo();
  if(done){finishWalk();return}
  RB.raf=requestAnimationFrame(f);
 });
}
function dropStep(x,y,a){
 if(!stepsL)return;
 RB.side=-RB.side;var ox=-Math.sin(a)*5*RB.side,oy=Math.cos(a)*5*RB.side;
 var e=sv("ellipse",{rx:4.2,ry:2.8,"class":"step",transform:"translate("+(x+ox).toFixed(1)+" "+(y+oy).toFixed(1)+") rotate("+(a*180/Math.PI).toFixed(0)+")"},stepsL);
 setTimeout(function(){e.remove()},1850);
}
function stopWalk(){cancelAnimationFrame(RB.raf);RB.raf=0;RB.plan=null;RB.v=0;if(RB.rb){RB.rb.classList.remove("walk");RB.rb.__wv=null;RB.rb.__dir=null}walkbar(null)}
function finishWalk(){
 var id=RB.target;stopWalk();RB.at=id;var n=NODES[id];RB.x=n[0];RB.y=n[1];placeRumbo();arrive(id);
}
/* ir directo (y movimiento reducido): Rumbo se desvanece y aparece en el destino */
function teleport(id){
 var keep=RB.target;stopWalk();RB.target=keep;
 RB.el.classList.add("hide");
 setTimeout(function(){
  RB.at=id;var n=NODES[id];RB.x=n[0];RB.y=n[1];
  var f=framing(n[0],n[1]-28,Math.max(view.s,.8));view.s=f.s;view.tx=f.tx;view.ty=f.ty;apply();
  RB.el.classList.remove("hide");arrive(id);
 },RM()?T.med:T.fast+60);
}
function arrive(id){
 RB.at=id;S.at=id;clearFog(id);save();selTerr(null);walkbar(null);
 mood(RB.rb,"happy","jump");
 setTimeout(function(){enterPlaza(id)},RM()?T.fast:T.long-60);
}
/* de vez en cuando Rumbo mira alrededor con curiosidad */
function idleLook(){
 clearTimeout(RB.idleT);
 RB.idleT=setTimeout(function(){if(RB.rb&&!RB.plan&&!plazaId&&curView==="map"&&!RM())mood(RB.rb,RB.rb.getAttribute("data-mood"),"look");idleLook()},7000+Math.random()*6000);
}

var ptrs=new Map(),down=null,lastD=0,vel={x:0,y:0,t:0},pend=null,pendRaf=0;
function pts(){return Array.from(ptrs.values())}
function dist(){var q=pts();return Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y)}
function hideHint(){$("#hint").classList.add("hide");try{localStorage.setItem("vocatlas_hint","1")}catch(e){}}
function hintSeen(){try{return localStorage.getItem("vocatlas_hint")==="1"}catch(e){return false}}
box.addEventListener("pointerdown",function(e){
 if(e.target.closest(".zoom,.clar,.walkbar,.stick,.actbtn,.addc"))return;
 stopAnim();
 /* v135: un dedo nuevo que empieza solo (isPrimary) borra los que se quedaron «puestos» sin su pointerup: en Safari a veces
    no llega el soltar (algo se abre encima) y el mapa creía que seguía un dedo: el siguiente toque contaba como pellizco y
    __mapMv se quedaba prendido para siempre, con Rumbo congelado */
 if(e.isPrimary&&ptrs.size){ptrs.clear();lastD=0;down=null}
 try{box.setPointerCapture(e.pointerId)}catch(err){}
 ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptrs.size===1){down={t:e.target,x:e.clientX,y:e.clientY,moved:false,pinch:false};vel={x:0,y:0,t:performance.now()}}
 if(ptrs.size===2){lastD=dist();if(down){down.moved=true;down.pinch=true}}
});
/* los eventos de puntero pueden llegar a 120 Hz: se acumulan y se aplican una vez por cuadro */
function flush(){
 pendRaf=0;if(!pend)return;var p=pend;pend=null;
 if(p.k!==1)zoomAt(p.cx,p.cy,p.k);
 if(p.dx||p.dy){view.tx+=p.dx;view.ty+=p.dy;apply()}
}
function queue(dx,dy,k,cx,cy){
 if(!pend)pend={dx:0,dy:0,k:1,cx:0,cy:0};
 pend.dx+=dx;pend.dy+=dy;if(k!==1){pend.k*=k;pend.cx=cx;pend.cy=cy}
 if(!pendRaf)pendRaf=requestAnimationFrame(flush);
}
box.addEventListener("pointermove",function(e){
 var p=ptrs.get(e.pointerId);if(!p)return;
 var dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(ptrs.size===1){
  if(down&&!down.moved&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>6){down.moved=true;hideHint();RB.follow=false}
  if(down&&down.moved){
   queue(dx,dy,1);
   var now=performance.now(),dt=Math.max(1,now-vel.t);
   vel.x=vel.x*.25+(dx/dt)*.75;vel.y=vel.y*.25+(dy/dt)*.75;vel.t=now;
  }
 }else if(ptrs.size===2){
  var d=dist(),q=pts();
  if(lastD)queue(0,0,d/lastD,(q[0].x+q[1].x)/2,(q[0].y+q[1].y)/2);
  RB.follow=false;
  lastD=d;hideHint();
 }
});
function endPtr(e){
 if(!ptrs.has(e.pointerId))return;
 ptrs.delete(e.pointerId);if(ptrs.size<2)lastD=0;
 if(ptrs.size===0&&down){
  if(!down.moved&&e.type==="pointerup"){
   var t=down.t.closest?down.t:null;
   var rbt=t?t.closest(".rbm"):null,g=t?(t.closest(".mpin")||t.closest(".poi")||t.closest(".terr")):null,gh=t?t.closest(".ghost"):null;
   if(gh)openPicker("edit",gh.getAttribute("data-a"));
   else if(rbt&&!RB.plan)mood(RB.rb,"think","look");
   else if(g)goTo(g.getAttribute("data-id"));
  }else if(down.moved){
   /* si quedó pasado del límite, regresa con rebote; si no, sigue con inercia */
   if(!settle()&&!down.pinch&&performance.now()-vel.t<80)momentum(vel.x,vel.y);
  }
  down=null;
 }
}
box.addEventListener("pointerup",endPtr);
/* teclado: Enter o espacio sobre el letrero de una carrera lleva a Rumbo ahí */
$("#mlayer").addEventListener("keydown",function(e){var gh=e.target.closest&&e.target.closest(".ghost");if(gh&&(e.key==="Enter"||e.key===" ")){e.preventDefault();openPicker("edit",gh.getAttribute("data-a"));return}var g=e.target.closest&&e.target.closest(".mpin");if(g&&(e.key==="Enter"||e.key===" ")){e.preventDefault();goTo(g.getAttribute("data-id"))}});
$("#mlayer").addEventListener("focusin",function(e){var g=e.target.closest&&e.target.closest(".mpin");if(!g||!KBD)return;var c=byId[g.getAttribute("data-id")],n=NODES[c.id],f=framing(n[0],n[1]-30,Math.max(view.s,.85));animView(f.s,f.tx,f.ty,T.med)});
box.addEventListener("pointercancel",endPtr);
box.addEventListener("lostpointercapture",endPtr);
box.addEventListener("wheel",function(e){
 e.preventDefault();hideHint();
 var r=boxR(),dy=e.deltaY*(e.deltaMode===1?33:1);
 var k=Math.exp(-dy*(e.ctrlKey?.01:.0022));
 zoomTo(e.clientX-r.left,e.clientY-r.top,(zt?zt.s:view.s)*k);
},{passive:false});
/* pellizco del trackpad en Safari de Mac; en iPad lo resuelven los punteros */
var gs=1;
box.addEventListener("gesturestart",function(e){e.preventDefault();gs=1});
box.addEventListener("gesturechange",function(e){e.preventDefault();if(ptrs.size<2){zoomAt(e.clientX,e.clientY,e.scale/gs)}gs=e.scale});
function zoomBtn(k){var w=box.clientWidth/2,h=box.clientHeight/2;zoomTo(w,h,(zt?zt.s:view.s)*k);hideHint()}
$("#zin").onclick=function(){RB.follow=false;zoomBtn(1.6)};
$("#zout").onclick=function(){RB.follow=false;zoomBtn(1/1.6)};
$("#wskip").onclick=function(){if(RB.target&&RB.plan)teleport(RB.target)};
$("#zfit").onclick=function(){RB.follow=false;var f=fitAll();animView(f.s,f.tx,f.ty,T.long);hideHint()};


/* al girar o cambiar el tamaño, el punto del mundo que estaba al centro sigue al centro */
var lastBox;
window.addEventListener("resize",function(){if(!$("#app").classList.contains("on"))return;var vw=box.clientWidth,vh=box.clientHeight;
 if(lastBox&&(lastBox[0]!==vw||lastBox[1]!==vh)){view.tx+=(vw-lastBox[0])/2;view.ty+=(vh-lastBox[1])/2}lastBox=[vw,vh];sizeSvg();commit();apply()});

/* ---------- puntaje del atlas ----------
   Tu calificación (0-10) pesa 50 %, tu reacción en el reto 35 % y los temas que elegiste 15 %.
   Sin calificación ni reto, solo se muestra un potencial bajo según tus temas. */
var REACT_V={yes:1,mid:.5,no:0};
function hasData(id){return S.rate[id]!=null||!!S.res[id]}
function scoreOf(id){
 var parts=[],a=AFF[id]?AFF[id].aff:0;
 if(S.rate[id]!=null)parts.push([S.rate[id]/10,.45]);
 if(S.res[id])parts.push([REACT_V[S.res[id]],.25]);
 if(!parts.length)return Math.round(a*35);
 parts.push([a,.15]);parts.push([progOf(id).p,.15]);
 var s=0,w=0;parts.forEach(function(p){s+=p[0]*p[1];w+=p[1]});
 return Math.round(s/w*100);
}
function rateW(id,preset){
 var v=S.rate[id]!=null?S.rate[id]:preset;
 return '<div class="rate" data-id="'+id+'"><div class="rate-h"><span>¿Cuánto te late?</span><b class="num rv">'+tab(v)+'</b><span class="rmax">/10</span></div><input type="range" class="range" min="0" max="10" step="1" value="'+v+'" aria-label="Cuánto te late del 0 al 10" style="--p:'+(v*10)+'%"></div>';
}
function bindRate(root,onInput,saveNow){
 each(root.querySelectorAll(".rate"),function(w){
  var id=w.getAttribute("data-id"),inp=w.querySelector("input"),rv=w.querySelector(".rv");
  inp.addEventListener("input",function(){
   var v=+inp.value;inp.style.setProperty("--p",(v*10)+"%");rv.innerHTML=tab(v);
   if(saveNow!==false){S.rate[id]=v;save()}
   if(onInput)onInput(id,v);
  });
 });
}

/* ---------- plaza de cada carrera ----------
   Escenario 300x400. Las estaciones rodean una glorieta; el edificio queda al fondo. */
function badge(d){return '<span class="rbadge r-'+d+'">'+IC[d]+R[d]+'</span>'}
function scoreLine(id){return hasData(id)?'En tu atlas: <b class="num">'+tab(scoreOf(id))+'%</b>':"Califícala para que cuente en tu atlas"}
var SIC={
 hace:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 12.5h18"/>',
 dia:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 dificil:'<path d="M3 19l6.5-10 4 6 2.5-3.5L21 19z"/><path d="M9.5 9l1.5 2.2"/>',
 reto:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 gana:'<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3 3 7 3s7-1.3 7-3v-5"/>',
 testi:'<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>'
};
var STN=[{k:"hace",n:"Qué haces",a:270},{k:"dia",n:"Un día real",a:330},{k:"dificil",n:"Lo difícil",a:30},{k:"reto",n:"Mini reto",a:90},{k:"gana",n:"Cuánto se gana",a:150},{k:"testi",n:"Testimonio",a:210}];
var PZC=[150,262],PZ={x:150,y:420,k:1,raf:0,cur:null},plazaId=null,pzReacted=false;
STN.forEach(function(st){var t=st.a*Math.PI/180;st.x=PZC[0]+Math.cos(t)*106;st.y=PZC[1]+Math.sin(t)*84;var side=st.x<=PZC[0]+1?1:-1;st.rx=st.x+side*50;st.ry=st.y+22});
function stSeen(id,k){return k==="reto"?!!S.res[id]:!!(S.st[id]&&S.st[id][k])}
/* la plaza de cada carrera es una isla en el mar: playa, espuma, pasto, glorieta y un muelle por donde llega Rumbo */
function pzBlob(cx,cy,rx,ry,seed,n,amp){var r=rng(seed),pts=[];for(var i=0;i<n;i++){var a=i/n*Math.PI*2,k=1+(r()-.5)*amp;pts.push([cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k])}return smooth(pts)}
function pzTree(x,y,s,c1,c2){return '<g transform="translate('+x+' '+y+') scale('+s+')"><ellipse class="pi-sh" cx="2" cy="1" rx="13" ry="4"/><path d="M0 0v-12" stroke="#7A5638" stroke-width="3.4" stroke-linecap="round"/><circle cx="0" cy="-20" r="12" fill="'+c1+'"/><circle cx="-4" cy="-24" r="7" fill="'+c2+'"/><circle cx="5" cy="-15" r="5" fill="'+dk(c1,.12)+'"/></g>'}
function pzPalm(x,y,s,flip){return '<g transform="translate('+x+' '+y+') scale('+(flip?-s:s)+' '+s+')"><ellipse class="pi-sh" cx="4" cy="1" rx="11" ry="3"/><path d="M0 0c2-10 1-20 6-30" fill="none" stroke="#9A6E45" stroke-width="3.6" stroke-linecap="round"/><g fill="#5FA36B"><path d="M6 -30c-8-6-16-4-20 2 6-2 12-2 20-2z"/><path d="M6 -30c6-8 15-8 20-2-6-1-13-1-20 2z"/><path d="M6 -30c-2-9-9-13-15-12 6 3 11 7 15 12z"/><path d="M6 -30c4-9 11-12 16-9-6 1-11 4-16 9z"/></g><circle cx="5" cy="-29" r="2" fill="#7A5638"/></g>'}
function plazaBg(c){
 var col=c.color,CX=PZC[0],CY=PZC[1],h='<svg viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true">';
 /* agua somera, espuma y playa */
 h+='<path class="pi-shallow" d="'+pzBlob(CX,CY,156,132,7,16,.12)+'"/>';
 h+='<path class="pi-foam" d="'+pzBlob(CX,CY,146,123,9,16,.1)+'"/>';
 h+='<path class="pi-wet" d="'+pzBlob(CX,CY,142,120,9,16,.1)+'"/>';
 h+='<path class="pi-sand" d="'+pzBlob(CX,CY-2,138,116,9,16,.1)+'"/>';
 /* muelle de madera hacia el sur */
 h+='<g class="pi-dock"><rect x="137" y="352" width="26" height="60" fill="#A97A4E"/>';
 for(var y=354;y<410;y+=7)h+='<path d="M137 '+y+'h26" stroke="#7A5638" stroke-width="1.2"/>';
 h+='<rect x="133" y="372" width="5" height="12" rx="1.5" fill="#6E4A2C"/><rect x="162" y="372" width="5" height="12" rx="1.5" fill="#6E4A2C"/><rect x="133" y="398" width="5" height="12" rx="1.5" fill="#6E4A2C"/><rect x="162" y="398" width="5" height="12" rx="1.5" fill="#6E4A2C"/></g>';
 /* pasto en dos tonos, un sendero de arena que une las estaciones y muy pocas cosas más */
 h+='<path class="pi-grass" d="'+pzBlob(CX,CY-4,124,102,13,14,.1)+'"/>';
 h+='<path class="pi-grass2" d="'+pzBlob(CX-10,CY-18,96,70,17,12,.12)+'"/>';
 h+='<path d="M141 344h18v12h-18z" class="pi-path"/><ellipse cx="'+CX+'" cy="'+CY+'" rx="106" ry="84" fill="none" class="pi-ring"/>';
 h+=pzPalm(26,276,1.1,false)+pzPalm(276,290,1,true);
 h+=pzTree(266,206,1,"#5E9E6E","#7FB98C")+pzTree(34,206,.9,"#6FAE7E","#8CC69A");
 [[262,334,7,4],[44,338,5,3]].forEach(function(q){h+='<ellipse cx="'+q[0]+'" cy="'+q[1]+'" rx="'+q[2]+'" ry="'+q[3]+'" fill="#A7A39A"/><ellipse cx="'+(q[0]-1.5)+'" cy="'+(q[1]-1.2)+'" rx="'+(q[2]*.5)+'" ry="'+(q[3]*.4)+'" fill="#C9C5BC"/>'});
 STN.forEach(function(st){h+='<ellipse cx="'+st.x.toFixed(1)+'" cy="'+(st.y+20).toFixed(1)+'" rx="22" ry="6" class="pi-sh"/>'});
 h+='<g transform="translate(150 156) scale(1.65)">'+poiSVG(c)+'</g>';
 return h+'</svg>';
}
function enterPlaza(id){
 var c=byId[id];plazaId=id;pzReacted=false;
 if(curView!=="map")showView("map",true);NAV.push("plaza",function(){var b=$("#pzx");if(b)b.click();else exitPlaza()},null,true,"map");
 /* armar la isla es lo más pesado: con nubes se arma cuando ya taparon la pantalla (no se nota el tirón) */
 var p=$("#plaza"),built=false,lazy=typeof NUBES!=="undefined"&&!RM();function bld(){if(!built){built=true;buildPlaza(id)}}
 if(!lazy)bld();
 function show(){bld();
  /* la carrera ya tapa el mapa: la cámara vuelve a donde estaba, sin redibujar nada */
  if(PZ.cam){stopAnim();view.s=PZ.cam.s;view.tx=PZ.cam.tx;view.ty=PZ.cam.ty;PZ.cam=null;apply()}CAMHOLD=false;clearTimeout(cmT);cmT=setTimeout(idleCommit,120);
  if(typeof PATH!=="undefined"){p.classList.remove("leaving");p.classList.add("on","pz-in");PATH.show();setTimeout(function(){p.classList.remove("pz-in")},1400);return}
  p.classList.remove("leaving");p.classList.add("on","pz-in");sizeStage();
  PZ.x=150;PZ.y=396;PZ.cur=null;placePz();setFacing(PZ.rb,false);
  setTimeout(function(){pzWalk(150,326,function(){mood(PZ.rb,"wow","look");setTimeout(function(){if(PZ.rb&&PZ.rb.getAttribute("data-mood")==="wow")mood(PZ.rb,"happy")},1100)})},RM()?0:T.med);
  setTimeout(function(){p.classList.remove("pz-in")},1400);
 }
 if(RM()){p.classList.add("fadein");show();setTimeout(function(){p.classList.remove("fadein")},T.med+40);return}
 /* cámara al edificio (solo un acercamiento visual, sin redibujar) y una forma que se expande con el color de la carrera */
 CAMHOLD=true;PZ.cam={s:view.s,tx:view.tx,ty:view.ty};
 var f=framing(c.cx,c.cy-40,view.s*1.3);
 animView(f.s,f.tx,f.ty,T.long);
 setTimeout(function(){
  if(typeof NUBES==="undefined"){var r=boxR();iris(r.left+box.clientWidth/2,r.top+box.clientHeight/2,c.color,true,function(){show()});return}
  /* las nubes tapan el mapa y se abren sobre la isla de la carrera; el letrero de la isla vuela y se vuelve el encabezado */
  var lab=document.querySelector('.mpin[data-id="'+id+'"] .pl'),r0=lab&&lab.getBoundingClientRect(),cl=lab&&r0&&r0.width?lab.closest(".mpin").outerHTML:"";
  NUBES.through(function(){show();var h=p.querySelector(".hd h2");if(!h||!cl)return;var r1=h.getBoundingClientRect();
   h.style.opacity="0";var w=Math.min(r1.width,h.scrollWidth||r1.width);
   NUBES.fly(r0,{left:r1.left,top:r1.top,width:Math.max(w,r0.width*.9),height:r1.height},{html:cl,dur:620,done:function(){h.style.transition="opacity .18s";h.style.opacity=""}})},null);
 },T.med);
}
function iris(x,y,color,open,mid,end){
 var ir=$("#iris"),W=window.innerWidth,H=window.innerHeight,R=Math.hypot(Math.max(x,W-x),Math.max(y,H-y))+4;
 ir.className="";ir.style.cssText="display:block;width:"+(2*R)+"px;height:"+(2*R)+"px;left:"+(x-R)+"px;top:"+(y-R)+"px;background:"+color+";transform:scale("+(open?0:1)+")";
 void ir.offsetWidth;
 if(open){
  ir.classList.add("go");ir.style.transform="scale(1)";
  setTimeout(function(){mid&&mid();requestAnimationFrame(function(){ir.classList.remove("go");ir.classList.add("fade");setTimeout(function(){ir.style.display="none";ir.className=""},T.med+40)})},T.long);
 }else{
  ir.style.opacity="0";ir.style.transition="opacity "+T.fast+"ms";void ir.offsetWidth;ir.style.opacity="1";
  setTimeout(function(){mid&&mid();ir.style.transition="";ir.classList.add("go");ir.style.transform="scale(0)";setTimeout(function(){ir.style.display="none";ir.className="";end&&end()},T.long+20)},T.fast+20);
 }
}
function buildPlaza(id){
 if(typeof PATH!=="undefined"){PATH.build(id);return}
 var tx=seaTile();if(tx)document.documentElement.style.setProperty("--sea-tex",'url("'+tx+'")');
 var c=byId[id],p=$("#plaza");p.style.setProperty("--pc",c.color);
 var st=STN.map(function(x,i){return '<div class="stn'+(stSeen(id,x.k)?" seen":"")+'" data-k="'+x.k+'" style="left:'+(x.x/3).toFixed(2)+'%;top:'+(x.y/4).toFixed(2)+'%;--d:'+(260+i*60)+'ms"><button aria-label="'+x.n+'">'+icon(SIC[x.k])+'</button><span class="vk">'+IC.check.replace(' class="ck"',"")+'</span><span class="sn">'+x.n+"</span></div>"}).join("");
 p.innerHTML='<div class="pz-tint"></div><div class="pz-head"><button class="btn sm" id="pzx" aria-label="Volver al mapa">'+IC.arrow+'<span class="bl">Mapa</span></button><div class="tpill"><span class="sw" style="background:'+c.color+'"></span><span class="tn">'+esc(c.name)+'</span></div><span class="pz-prog" id="pzprog"></span></div>'+
  '<div class="pz-body" id="pzbody"><div class="pz-stage" id="pzs">'+plazaBg(c)+st+'<div class="pz-rb" id="pzrb">'+rumboEl()+'</div></div></div>'+
  '<div class="pz-foot" id="pzfoot"></div><div id="pzcard" class="sheet glass" role="dialog"></div>'+
  '<div class="stick glass" id="pzStick" role="group" aria-label="Control para mover a Rumbo. También puedes usar las flechas o WASD."><div class="stick-k" id="pzStickK"></div></div>'+
  '<button class="actbtn" id="pzAct" hidden><span id="pzActTx">Ver</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>';
 PZ.rb=p.querySelector(".pz-rb .rb");PZ.el=$("#pzrb");wireRumbo(PZ.rb);
 $("#pzx").onclick=function(){pcStop();exitPlaza()};bindPzControls();
 each(p.querySelectorAll(".stn"),function(e){e.querySelector("button").onclick=function(){visitStation(e.getAttribute("data-k"))}});
 $("#pzs").addEventListener("click",function(e){if(!e.target.closest(".stn"))closePzCard()});
 pzState();
}
function pzState(){
 if(typeof PATH!=="undefined")return;
 var id=plazaId,n=STN.filter(function(x){return stSeen(id,x.k)}).length,done=!!S.res[id];
 $("#pzprog").textContent=n+" de "+STN.length;
 each(document.querySelectorAll("#plaza .stn"),function(e){var k=e.getAttribute("data-k");e.classList.toggle("seen",stSeen(id,k));e.classList.toggle("prime",k==="reto"&&!done)});
 $("#pzfoot").innerHTML=done?'<button class="btn primary" id="pzback">Volver al mapa'+IC.arrow+"</button>":'<span class="pz-tip">'+(matchMedia("(hover:hover) and (pointer:fine)").matches?"Camina con las flechas o WASD, o toca una estación.":"Camina con el control o toca una estación.")+'</span>';
 var bk=$("#pzback");if(bk)bk.onclick=exitPlaza;
}
function sizeStage(){
 if(typeof PATH!=="undefined")return;
 var b=$("#pzbody"),st=$("#pzs");if(!b||!st)return;
 var w=Math.min(b.clientWidth+40,(b.clientHeight+10)*.75,640);
 st.style.width=w+"px";st.style.height=(w/.75)+"px";PZ.k=w/300;placePz();
}
function placePz(){if(PZ.el)PZ.el.style.transform="translate3d("+(PZ.x*PZ.k).toFixed(1)+"px,"+(PZ.y*PZ.k).toFixed(1)+"px,0)"}
function sine(t){return -(Math.cos(Math.PI*t)-1)/2}
function pzWalk(tx,ty,cb){
 cancelAnimationFrame(PZ.raf);
 var x0=PZ.x,y0=PZ.y,d=Math.hypot(tx-x0,ty-y0);
 if(RM()||d<2){PZ.x=tx;PZ.y=ty;placePz();if(cb)cb();return}
 var dur=Math.max(420,d/150*1000),t0=performance.now();
 if(Math.abs(tx-x0)>2)setFacing(PZ.rb,tx<x0);
 PZ.rb.classList.add("walk");mood(PZ.rb,"idle");
 PZ.raf=requestAnimationFrame(function f(now){
  var t=Math.min(1,(now-t0)/dur),e=sine(t);PZ.x=x0+(tx-x0)*e;PZ.y=y0+(ty-y0)*e;placePz();
  if(t<1)PZ.raf=requestAnimationFrame(f);else{PZ.rb.classList.remove("walk");if(cb)cb()}
 });
}
/* dentro de cada carrera: Rumbo se mueve con control (joystick, flechas o WASD) por la isla */
var PC={keys:{},stick:{x:0,y:0},vx:0,vy:0,raf:0,near:null};
function pzCanWalk(x,y){
 var dx=(x-150)/121,dy=(y-256)/99,dock=x>140&&x<160&&y>336&&y<402;
 if(dx*dx+dy*dy>1&&!dock)return false;
 var bx=(x-150)/54,by=(y-170)/22;if(bx*bx+by*by<1)return false;
 return true;
}
function pcIn(){var k=PC.keys,x=(k.r?1:0)-(k.l?1:0)+PC.stick.x,y=(k.d?1:0)-(k.u?1:0)+PC.stick.y,m=Math.hypot(x,y);if(m>1){x/=m;y/=m}return [x,y]}
function pcNear(){
 var best=null,bd=40;
 STN.forEach(function(st){var d=Math.hypot(st.x-PZ.x,st.y+16-PZ.y);if(d<bd){bd=d;best=st.k}});
 if(best===PC.near)return;
 PC.near=best;var b=$("#pzAct");if(!b)return;
 each(document.querySelectorAll("#plaza .stn"),function(e){e.classList.toggle("near",e.getAttribute("data-k")===best)});
 if(best){var st=STN.filter(function(x){return x.k===best})[0];$("#pzActTx").textContent=st.n;b.hidden=false;void b.offsetWidth;b.classList.add("on")}
 else{b.classList.remove("on");setTimeout(function(){if(!PC.near&&b)b.hidden=true},T.fast)}
}
function pcStickDraw(x,y){var k=$("#pzStickK"),st=$("#pzStick");if(!k||!st)return;var m=st.offsetWidth*.31;k.style.transform="translate("+(x*m).toFixed(1)+"px,"+(y*m).toFixed(1)+"px)"}
function pcStop(){cancelAnimationFrame(PC.raf);PC.raf=0;PC.vx=PC.vy=0;PC.keys={};PC.stick={x:0,y:0};pcStickDraw(0,0);if(PZ.rb)PZ.rb.classList.remove("walk")}
function pcEnter(){var k=PC.near;if(!k)return;pcStop();visitStation(k)}
function pcGo(){
 if(PC.raf||!plazaId||!PZ.rb)return;
 cancelAnimationFrame(PZ.raf);PZ.cur=null;closePzCard();
 var last=performance.now();
 PC.raf=requestAnimationFrame(function f(now){
  var dt=Math.min(.04,Math.max(.001,(now-last)/1000));last=now;
  var inp=pcIn(),SPD=118,kk=1-Math.exp(-dt*14);
  PC.vx+=(inp[0]*SPD-PC.vx)*kk;PC.vy+=(inp[1]*SPD-PC.vy)*kk;
  if(Math.hypot(PC.vx,PC.vy)<3&&!inp[0]&&!inp[1]){PC.vx=PC.vy=0;PC.raf=0;PZ.rb.classList.remove("walk");pcNear();return}
  PZ.rb.classList.add("walk");
  var nx=PZ.x+PC.vx*dt,ny=PZ.y+PC.vy*dt;
  if(pzCanWalk(nx,ny)){PZ.x=nx;PZ.y=ny}
  else if(pzCanWalk(nx,PZ.y)){PZ.x=nx;PC.vy*=.5}
  else if(pzCanWalk(PZ.x,ny)){PZ.y=ny;PC.vx*=.5}
  else{PC.vx*=.3;PC.vy*=.3}
  if(Math.abs(PC.vx)>8)setFacing(PZ.rb,PC.vx<0);
  placePz();pcNear();
  PC.raf=requestAnimationFrame(f);
 });
}
function bindPzControls(){
 var st=$("#pzStick"),id=null;
 function upd(e){var r=st.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.34),y=(e.clientY-r.top-r.height/2)/(r.width*.34),m=Math.hypot(x,y);if(m>1){x/=m;y/=m}if(m<.18){x=0;y=0}PC.stick={x:x,y:y};pcStickDraw(x,y);if(x||y)pcGo()}
 st.addEventListener("pointerdown",function(e){e.stopPropagation();id=e.pointerId;try{st.setPointerCapture(id)}catch(_){}st.classList.add("on");upd(e)});
 st.addEventListener("pointermove",function(e){if(e.pointerId===id)upd(e)});
 function end(e){if(e.pointerId!==id)return;id=null;PC.stick={x:0,y:0};pcStickDraw(0,0);st.classList.remove("on")}
 st.addEventListener("pointerup",end);st.addEventListener("pointercancel",end);
 $("#pzAct").onclick=pcEnter;
 PC.near=null;
}
(function(){
 var MAP={ArrowUp:"u",KeyW:"u",ArrowDown:"d",KeyS:"d",ArrowLeft:"l",KeyA:"l",ArrowRight:"r",KeyD:"r"};
 function active(e){var c=$("#pzcard");return plazaId&&$("#plaza").classList.contains("on")&&!(c&&c.classList.contains("on"))&&!$("#test").classList.contains("on")&&!(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))}
 window.addEventListener("keydown",function(e){
  if(!active(e))return;var d=MAP[e.code];
  if(d){e.preventDefault();PC.keys[d]=true;pcGo()}
  else if((e.key==="Enter"||e.key===" ")&&PC.near&&!(e.target&&e.target.closest&&e.target.closest("button"))){e.preventDefault();pcEnter()}
 });
 window.addEventListener("keyup",function(e){var d=MAP[e.code];if(d)PC.keys[d]=false});
 window.addEventListener("blur",function(){PC.keys={}});
})();
function visitStation(k){
 var st=STN.filter(function(x){return x.k===k})[0],id=plazaId;closePzCard();
 each(document.querySelectorAll("#plaza .stn"),function(e){e.classList.toggle("cur",e.getAttribute("data-k")===k)});
 PZ.cur=k;
 pzWalk(st.rx,st.ry,function(){
  if(PZ.cur!==k||plazaId!==id)return;
  setFacing(PZ.rb,st.x<st.rx);mood(PZ.rb,"think","look");
  if(k!=="reto"){S.st[id]=S.st[id]||{};S.st[id][k]=1;save();pzState()}
  setTimeout(function(){if(PZ.cur===k&&plazaId===id){pzCard(k);mood(PZ.rb,"idle")}},RM()?0:T.med);
 });
}
var SOON={
 dia:["Un día real","Cómo se ve un lunes cualquiera: horarios, lugares y con quién trabajas."],
 dificil:["Lo difícil","Las partes duras de la carrera y del trabajo, contadas sin adornos."],
 gana:["Cuánto se gana","Rangos de sueldo en México con fuente verificable."],
 testi:["Testimonio","Una persona que estudió "+"esta carrera te cuenta cómo le fue."]
};
function pzCard(k){
 var id=plazaId,c=byId[id],card=$("#pzcard"),st=STN.filter(function(x){return x.k===k})[0],h;
 var head='<div class="ch st"><span class="sic" style="color:'+dk(c.color,.2)+'">'+icon(SIC[k])+'</span><div><div class="eyebrow">'+esc(c.name)+'</div><h3>'+st.n+'</h3></div><button class="iconbtn" id="pzcx" aria-label="Cerrar">'+IC.x+'</button></div>';
 if(k==="hace"){
  var a=AFF[id];
  h=head+'<p class="st">'+esc(c.desc)+'</p>'+(a.matches.length?'<div class="lbl-s st">Coincide con lo que elegiste</div><div class="tags st">'+a.matches.map(function(m){return '<span class="tag">'+esc(m)+"</span>"}).join("")+"</div>":'<p class="lbl-s st" style="margin-bottom:16px">No coincide directo con tus temas, pero puede sorprenderte.</p>')+
   '<div class="st">'+rateW(id,5)+'</div><div class="score-line st" id="cscore">'+scoreLine(id)+'</div>';
 }else if(k==="reto"){
  var d=S.res[id];
  h=head+'<div class="qcard st"><div class="eyebrow">Situación</div><b>'+esc(c.q)+'</b></div><p class="st">Elige qué harías, descubre cómo es en la vida real y di qué sentiste.</p>'+
   (d?'<div class="st" style="margin-bottom:14px"><span class="lbl-s">Tu reacción: </span>'+badge(d)+'</div>':"")+
   '<button class="btn primary wide st" id="pzgo">'+(d?"Repetir reto":"Empezar reto")+IC.arrow+'</button>';
 }else{
  var t=SOON[k];
  h='<div class="ch st" style="justify-content:flex-end;margin-bottom:0"><button class="iconbtn" id="pzcx" aria-label="Cerrar">'+IC.x+'</button></div><div class="soon"><div class="si st">'+icon(SIC[k])+'</div><div class="eyebrow st">'+esc(c.name)+' · pronto</div><h3 class="st" style="margin-top:6px">'+t[0]+'</h3><p class="st">'+t[1]+' Lo estamos reuniendo con profesionales para no inventar nada. Llega pronto.</p><button class="btn wide st" id="pzok">Entendido</button></div>';
 }
 card.innerHTML='<div class="grab"></div>'+h;
 each(card.querySelectorAll(".st"),function(e,i){e.style.animationDelay=(60+i*40)+"ms"});
 card.classList.add("on");
 $("#pzcx").onclick=closePzCard;
 var ok=$("#pzok");if(ok)ok.onclick=closePzCard;
 var go=$("#pzgo");if(go)go.onclick=function(){openTest(id)};
 if(k==="hace")bindRate(card,function(rid,v){$("#cscore").innerHTML=scoreLine(id);mood(PZ.rb,v>=7?"happy":v>=4?"meh":"no")});
}
function closePzCard(){var c=$("#pzcard");if(c)c.classList.remove("on");each(document.querySelectorAll("#plaza .stn.cur"),function(e){e.classList.remove("cur")})}
/* al volver del reto dentro de la plaza: Rumbo reacciona aquí; la onda de color espera al mapa */
function plazaReact(id){
 if(typeof PATH!=="undefined"){pzReacted=true;PATH.react(id);return}
 var k=S.res[id];pzReacted=true;closePzCard();pzState();
 var st=STN[3];PZ.cur="reto";
 pzWalk(st.rx,st.ry,function(){
  mood(PZ.rb,k==="yes"?"happy":k==="mid"?"meh":"no",k==="yes"?"jump":k==="mid"?"tilt":"shake");
  if(k==="yes")burst(PZ.rb);
 });
}
/* pre: lo que la isla hace al irse (ruta.leave). Con nubes corre ya tapado: quitar body.lp-open recalcula toda la página (~170 ms con el procesador 4× más lento) */
function exitPlaza(pre){if(prewarm.kick)prewarm.kick(1800);
 var id=plazaId,c=byId[id],p=$("#plaza");if(!id){if(pre)pre();return}NAV.drop("plaza");
 var lazy=typeof NUBES!=="undefined"&&!RM(),pre0=pre;pre=function(){if(pre0)pre0();if(typeof PATH!=="undefined")PATH.leave()};if(!lazy){pre();pre=null}
 closePzCard();cancelAnimationFrame(PZ.raf);
 var react=pzReacted?S.res[id]:null;plazaId=null;
 var drawn=false;function redraw(){if(!drawn){drawn=true;updateHud(true);refreshMap(id)}}
 function landed(){
  var m=react==="yes"?"happy":react==="mid"?"meh":react==="no"?"no":"idle";
  mood(RB.rb,m,react==="yes"?"jump":react==="mid"?"tilt":react==="no"?"shake":"look");
  redraw();if(react==="yes")burst(RB.rb);
  setTimeout(function(){if(!RB.plan)mood(RB.rb,"idle")},3200);
  idleLook();
 }
 var n=NODES[id],f=framing(n[0],n[1]-30,view.s);
 if(RM()){p.classList.remove("on");view.s=f.s;view.tx=f.tx;view.ty=f.ty;apply();landed();return}
 if(typeof NUBES!=="undefined"){
  /* de regreso: las nubes tapan la carrera, el mapa ya está en su lugar al abrirse y el encabezado vuelve a ser el letrero */
  var h=p.querySelector(".hd h2"),r0=h&&h.getBoundingClientRect();
  NUBES.through(function(){if(pre)pre();p.classList.remove("on");view.s=f.s;view.tx=f.tx;view.ty=f.ty;apply();redraw();
   var lab=document.querySelector('.mpin[data-id="'+id+'"] .pl');if(!lab||!r0)return;var r1=lab.getBoundingClientRect();if(!r1.width)return;
   lab.style.opacity="0";NUBES.fly({left:r0.left,top:r0.top,width:Math.max(r1.width,Math.min(r0.width,h.scrollWidth||r0.width)),height:r0.height},r1,{html:'<span class="cg-fly-t">'+esc(c.name)+'</span>',cls:"is-hd",dur:560,done:function(){lab.style.transition="opacity .18s";lab.style.opacity=""}})},landed);
  return}
 var r=boxR();
 iris(r.left+box.clientWidth/2,r.top+box.clientHeight/2,c.color,false,function(){
  p.classList.remove("on");
  animView(f.s,f.tx,f.ty,T.long+T.med);
 },landed);
}
window.addEventListener("resize",function(){if(plazaId)sizeStage()});

/* ---------- mini reto ---------- */
var pendingWave=null;
function closeTest(){
 NAV.drop("reto");
 var t=$("#test");if(!t.classList.contains("on"))return;
 if(RM()){t.classList.remove("on");return}
 t.classList.add("leaving");
 setTimeout(function(){t.classList.remove("on","leaving")},T.med);
}
function openTest(id){
 var c=byId[id],t=$("#test"),reacted=false;closePzCard();
 NAV.push("reto",closeTest,null,true);
 t.innerHTML='<div class="thead">'+NAV.btn("x","tx","Cerrar reto")+'<div class="tpill"><span class="sw" style="background:'+c.color+'"></span><span class="tn">'+esc(c.name)+'</span><span class="tdim">· mini reto</span></div></div>'+
  '<div class="tbody" id="tbody"><div class="tq">'+rumboEl()+'<div class="eyebrow">Situación</div><h2>'+esc(c.q)+'</h2></div>'+
  '<div class="opts" id="opts">'+c.o.map(function(o,i){return '<button class="opt sel-able" data-i="'+i+'" style="animation-delay:'+(120+i*60)+'ms"><span class="k">'+"ABC".charAt(i)+'</span><span>'+esc(o)+"</span></button>"}).join("")+'</div><div id="rev"></div></div>';
 t.classList.remove("leaving");t.classList.add("on");
 var rb=t.querySelector(".rb");wireRumbo(rb);
 $("#tx").onclick=function(){closeTest();if(reacted)afterTest(id)};
 var opts=t.querySelectorAll(".opt");
 each(opts,function(b){
  b.onclick=function(){
   if($("#opts").classList.contains("done"))return;
   each(opts,function(o){o.disabled=true});
   b.classList.add("pick");$("#opts").classList.add("done");
   mood(rb,"think");
   setTimeout(reveal,RM()?0:T.med+T.fast);
  };
 });
 function reveal(){
  var parts=c.r.match(/[^.!?]+[.!?]*\s*/g)||[c.r],step=RM()?0:240;
  $("#rev").innerHTML='<div class="reveal"><div class="eyebrow">'+IC.bulb+'Y en la vida real…</div><p>'+parts.map(function(s,i){return '<span class="ln" style="animation-delay:'+(T.fast+i*step)+'ms">'+esc(s)+"</span>"}).join("")+'</p></div>'+
   '<div class="feel" style="animation-delay:'+(T.med+parts.length*step)+'ms"><h3>¿Cómo te sentiste?</h3><div class="reacts" id="reacts">'+
   ["yes","mid","no"].map(function(k){return '<button class="react sel-able" data-k="'+k+'"><span class="ri">'+IC[k]+'</span>'+R[k]+"</button>"}).join("")+'</div></div><div id="rateslot"></div>';
  mood(rb,"idle");
  var tb=$("#tbody"),rv=$("#rev");
  tb.scrollTo({top:Math.max(0,rv.offsetTop-90),behavior:RM()?"auto":"smooth"});
  each(rv.querySelectorAll("[data-k]"),function(r){
   r.onclick=function(){
    if($("#reacts").classList.contains("done"))return;
    var k=r.getAttribute("data-k");
    $("#reacts").classList.add("done");r.classList.add("pick");
    S.res[id]=k;save();reacted=true;
    mood(rb,k==="yes"?"happy":k==="mid"?"meh":"no",k==="yes"?"jump":k==="mid"?"tilt":"shake");
    if(k==="yes")burst(rb);
    /* después de reaccionar, el alumno pone cuánto le late; eso mueve su atlas */
    var preset={yes:8,mid:5,no:2}[k];
    $("#rateslot").innerHTML='<div class="rateblock"><h3>¿Cuánto le pones?</h3>'+rateW(id,preset)+'<button class="btn primary wide" id="rsave">Guardar en mi atlas'+IC.arrow+"</button></div>";
    bindRate($("#rateslot"),function(rid,v){mood(rb,v>=7?"happy":v>=4?"meh":"no")},false);
    setTimeout(function(){var rs=$("#rateslot");tb.scrollTo({top:Math.max(0,rs.offsetTop-120),behavior:RM()?"auto":"smooth"})},T.med);
    $("#rsave").onclick=function(){
     S.rate[id]=+$("#rateslot input").value;save();
     closeTest();afterTest(id);
    };
   };
  });
 }
}
function afterTest(id){
 var c=byId[id];
 updateHud(true);
 if(plazaId===id){plazaReact(id);sfx("guarda");toast(S.res[id]==="yes"?"¡Anotado! Se colorea al volver al mapa":"Listo, se colorea al volver al mapa");return}
 if(curView==="map"){setTimeout(function(){refreshMap(id)},T.fast)}
 else{refreshMap();pendingWave=id;if(curView==="atlas")renderAtlas()}
 sfx("guarda");toast(S.res[id]==="yes"?"¡Anotado! "+c.name+" se colorea en tu mapa":"Listo, "+c.name+" se colorea en tu mapa");
}
var toastT;
function toast(msg){
 var t=$("#toast");t.innerHTML='<span class="tk">'+IC.check.replace(' class="ck"',"")+"</span><span>"+esc(msg)+"</span>";
 t.classList.remove("on");void t.getBoundingClientRect();t.classList.add("on");
 clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove("on")},2600);
}

/* ---------- barra superior: anillo de claridad ---------- */
var hudP=0;
function setRing(p){
 $("#pct").innerHTML=tab(Math.round(p))+"<i>%</i>";$("#clar").setAttribute("aria-label","Claridad vocacional, "+Math.round(p)+" por ciento. Abrir tu Atlas");
 $("#ringA").style.transform="rotate("+(Math.min(p,50)*3.6).toFixed(2)+"deg)";
 $("#ringB").style.transform="rotate("+(Math.max(0,p-50)*3.6).toFixed(2)+"deg)";
}
function updateHud(animate){
 var pct=clarity(),from=hudP;hudP=pct;
 if(!animate||RM()||from===pct){setRing(pct);return}
 var t0=performance.now();
 (function f(now){
  var t=Math.min(1,(now-t0)/T.long),e=1-Math.pow(1-t,3);setRing(from+(pct-from)*e);
  if(t<1)requestAnimationFrame(f);else restart($("#clar"),"bump");
 })(t0);
}

$("#clar").onclick=function(){showView("atlas")};
/* ---------- vistas ---------- */
var ORDER=["comparar","atlas","map","rumbo","yo"],curView="map",outT;
var VSIG=null;
/* las pestañas se arman de antemano, una por turno y en ratos libres (con el mapa quieto): la primera visita ya no se traba */
function prewarm(){
 var ric=window.requestIdleCallback||function(f){return setTimeout(function(){f({timeRemaining:function(){return 50}})},200)},q=[],run=false;
 function sigOf(){try{return JSON.stringify(S)+"|"+(TEMA&&TEMA.get())}catch(e){return null}}
 function step(){if(!q.length){run=false;return}run=true;ric(function(){
  /* nunca mientras el mapa se mueve, hay una carrera abierta o la persona acaba de cambiar de pestaña (un armado a medio cambio tira cuadros) */
  if(typeof MVON!=="undefined"&&MVON||!$("#app").classList.contains("on")||document.body.classList.contains("lp-open")||performance.now()-(showView.at||0)<2500){setTimeout(step,1200);return}
  var v=q.shift();if(v===curView){step();return}
  var sig=sigOf();if(sig==null){step();return}
  VSIG=VSIG||{};if(VSIG[v]!==sig||!document.querySelector("#v-"+v+">*")){VSIG[v]=sig;try{({probar:renderProbar,atlas:renderAtlas,comparar:renderComparar,yo:renderYo})[v]()}catch(e){VSIG[v]=null}}
  setTimeout(step,400)},{timeout:4000})}
 /* se vuelve a pedir cada vez que se regresa al mapa (al salir de una carrera o de una pestaña): el avance cambia S y las pestañas quedan viejas */
 prewarm.kick=function(wait){q=["atlas","yo","comparar"];if(!run){run=true;setTimeout(step,wait||900)}};
 /* los datos regionales (toLocaleString "es-MX", que usan Comparar, sueldos y lecciones) se cargan la primera vez: ~40 ms con CPU lenta. Se hace en un rato libre */
 ric(function(){try{(1234.5).toLocaleString("es-MX")}catch(e){}},{timeout:3000});
 prewarm.kick(3500);
}
function showView(v,instant){showView.at=performance.now();
 /* v152: «Probar» ya no es pestaña: vive en Atlas («Pruébate»). Lo que mandaba a Probar ahora lleva ahí */
 if(v==="probar"){showView("atlas",instant);setTimeout(function(){var e=$("#atPb");if(e&&e.scrollIntoView)e.scrollIntoView({behavior:RM()?"auto":"smooth",block:"start"})},RM()?0:420);return}
 if(v!=="map"&&RB.plan){var tg=RB.target;stopWalk();RB.at=tg;S.at=tg;save();var nn=NODES[tg];RB.x=nn[0];RB.y=nn[1];selTerr(null)}
 var prev=curView,from=ORDER.indexOf(prev),to=ORDER.indexOf(v),changed=prev!==v;
 /* cada pestaña solo se vuelve a armar si algo cambió desde la última vez (armarla siempre trababa el cambio) */
 var sig;try{sig=JSON.stringify(S)+"|"+(TEMA&&TEMA.get())}catch(e){sig=Math.random()}
 VSIG=VSIG||{};var fresh=VSIG[v]!==sig||!document.querySelector("#v-"+v+">*");VSIG[v]=sig;
 if(fresh){if(v==="probar")renderProbar();
 if(v==="atlas")renderAtlas();
 if(v==="rumbo"&&!document.querySelector("#v-rumbo .rq"))renderRumbo();
 if(v==="comparar")renderComparar();
 if(v==="yo")renderYo();}
 clearTimeout(outT);
 each(document.querySelectorAll(".view"),function(s){
  /* el mapa siempre está armado (display:block); cambiarle clases invalidaba el estilo de sus miles de nodos */
  if(s.id==="v-map")return;
  var name=s.id.slice(2);
  /* el deslizamiento quita su clase al terminar (abajo); solo si se interrumpió hay que forzar un acomodo para reiniciarlo */
  var had=s.classList.contains("in-r")||s.classList.contains("in-l");
  s.classList.remove("in-r","in-l","out");
  if(!s.vtEnd){s.vtEnd=1;s.addEventListener("animationend",function(e){if(e.target===s)s.classList.remove("in-r","in-l")})}
  if(name===v){s.classList.add("on");if(changed&&!instant){if(had)void s.offsetWidth;s.classList.add(to>from?"in-r":"in-l")}}
  else if(name===prev&&changed&&!instant){s.classList.remove("on");s.classList.add("out")}
  else s.classList.remove("on");
 });
 outT=setTimeout(function(){each(document.querySelectorAll(".view.out"),function(s){s.classList.remove("out")})},T.fast);
 each(document.querySelectorAll("nav button"),function(b){b.classList.toggle("on",b.getAttribute("data-v")===v)});
 $("#ind").style.setProperty("--i",to);
 curView=v;$("#app").setAttribute("data-v",v);NAV.sync();ambSync();
 /* el mapa con otra pestaña al frente: content-visibility (no se pinta ni anima y vuelve al instante); se aplica al terminar el deslizamiento */
 var vm=$("#v-map");clearTimeout(showView.cvT);if(v==="map"){vm.classList.remove("cv-off");if(prewarm.kick)prewarm.kick()}else showView.cvT=setTimeout(function(){if(curView!=="map")vm.classList.add("cv-off")},instant?0:340);window.__view=v==="map"?null:$("#v-"+v);
 if(v==="map"){
  apply();
  if(pendingWave){
   var id=pendingWave,c=byId[id];pendingWave=null;
   setTimeout(function(){var f=framing(c.cx,c.cy,Math.max(view.s,.55));animView(f.s,f.tx,f.ty,T.long,function(){refreshMap(id)})},instant?0:T.med);
  }else{refreshMap()
  }
 }
}
each(document.querySelectorAll("nav button"),function(b){b.onclick=function(){showView(b.getAttribute("data-v"))}});
function stag(i){return ' style="animation-delay:'+Math.min(420,60+i*35)+'ms"'}

function renderProbar(into){
 /* solo las carreras de tu mapa; primero lo que conviene seguir: sin probar, con más avance y más afines */
 var list=MC().sort(function(a,b){
  var da=S.res[a.id]?1:0,db=S.res[b.id]?1:0;
  if(da!==db)return da-db;
  return progOf(b.id).p-progOf(a.id).p||AFF[b.id].score-AFF[a.id].score;
 });
 var emb=!!into,v=into||$("#v-probar"),done=list.filter(function(c){return S.res[c.id]}).length,next=list.filter(function(c){return !S.res[c.id]})[0];
 /* ilustración de la carrera (media/sym); si no hay, su inicial */
 function art(c,cls){var has=typeof CAT!=="undefined"&&CAT.sym&&CAT.sym.indexOf(c.id+".a")>-1;
  return '<span class="pb-art '+(cls||"")+'" aria-hidden="true">'+(has?'<img src="media/sym/'+c.id+'.a.webp" alt="" loading="lazy" decoding="async">':'<b>'+esc(c.name.charAt(0))+'</b>')+'</span>'}
 var h='<div class="vwrap pb2">';
 /* 1. encabezado con un medidor claro: cuántas carreras de tu mapa ya probaste y cuál es tu siguiente meta */
 var gl=list.length?[1,3,5,10,15,20,30,40,52].filter(function(x){return x>done&&x<=list.length})[0]||list.length:0;
 if(emb){h+='<header class="pb-hc"><h2>Pruébate</h2>'+(list.length?'<span class="pb-hc-n"><b class="num">'+done+'</b> de '+list.length+' probadas'+(done<list.length?' · meta <b class="num">'+gl+'</b>':'')+'</span>':'')+'</header>'+
  (list.length?'<div class="pb-hc-bar" role="img" aria-label="'+done+' de '+list.length+' carreras probadas"><i style="--v:'+(done/list.length).toFixed(3)+'"></i>'+(gl>done&&gl<list.length?'<em style="--g:'+(gl/list.length).toFixed(3)+'"></em>':'')+'</div>':'')}
 else h+='<header class="pb-head st"><div class="pb-ht"><h2>Probar</h2>'+(done===list.length&&done?'<p>¡Probaste todas las carreras de tu mapa!</p>':'')+'</div>'+
  (list.length?'<div class="pb-meter" role="img" aria-label="'+done+' de '+list.length+' carreras probadas"><span class="pb-m-n"><b class="num">'+done+'</b><small>de '+list.length+'<br>probadas</small></span>'+
   '<span class="pb-m-r"><span class="pb-m-bar"><i style="--v:'+(done/list.length).toFixed(3)+'"></i>'+(gl>done&&gl<list.length?'<em style="--g:'+(gl/list.length).toFixed(3)+'" title="Meta"></em>':'')+'</span>'+
   '<small>'+(done===list.length?'¡Mapa completo!':'Siguiente meta: <b>'+gl+'</b> ('+(gl-done===1?'te falta 1':'te faltan '+(gl-done))+')')+'</small></span></div>':'')+'</header>';
 h+=probarTop();
 /* 2. el siguiente reto: carta grande del color de la carrera (dentro de Atlas no: arriba ya está «Empieza por aquí»; su reto
    va primero en la tira) */
 if(next&&!emb){
  var m=AFF[next.id].matches;
  h+='<section class="pb-next st" style="--c:'+next.color+';animation-delay:80ms"><div class="pb-nx-art">'+art(next,"big")+'</div>'+
   '<div class="pb-nx-t"><span class="pb-eb">'+ico("bolt")+'Tu siguiente reto</span><h3>'+esc(next.name)+'</h3><p>'+esc(next.desc)+'</p>'+
   (m.length?'<div class="pb-tags">'+m.map(function(x){return '<span>'+esc(x)+'</span>'}).join("")+'</div>':'')+
   '<button type="button" class="pb-go" data-id="'+next.id+'">¡Probar ahora!'+ico("next")+'</button></div></section>';
 }
 /* 3. la baraja: una tira que se desliza de lado, no una lista larga; las demás en «Ver todas» */
 var rest=emb?list.slice():list.filter(function(c){return c!==next}),SH=8;
 function card(c,i){var d=S.res[c.id],n=AFF[c.id].score;
  return '<button type="button" class="pb-c'+(d?" is-done":"")+'" data-id="'+c.id+'" style="--c:'+c.color+';--i:'+Math.min(i,8)+'" aria-label="'+esc(c.name)+(d?", ya la probaste: "+R[d]+". Repetir":", probar")+'">'+art(c)+
   '<b>'+esc(c.short||c.name)+'</b>'+(d?badge(d):'<small>'+(n?n+(n===1?" tema tuyo":" temas tuyos"):"Descúbrela")+'</small>')+
   '<span class="pb-c-go">'+(d?ico("refresh")+"Repetir":ico("play")+"Probar")+'</span></button>'}
 if(rest.length||S.pick.length<C.length){
  h+='<section class="pb-deck-s st"'+stag(2)+'><div class="pb-sh-r"><h3 class="pb-sh">'+(emb?"Retos de tus carreras":next?"Más retos":"Las carreras de tu mapa")+'</h3>'+(rest.length>SH?'<button type="button" class="at-link" id="prAll">Ver todas ('+rest.length+')</button>':'')+'</div><div class="pb-deck pb-rail">'+rest.slice(0,SH).map(card).join("")+
   (rest.length>SH?'<button type="button" class="pb-c pb-more" id="prAll2"><b class="num">+'+(rest.length-SH)+'</b><small>Ver todas</small></button>':'')+
   (S.pick.length<C.length?'<button type="button" class="pb-c pb-add" id="prAdd">'+ico("plus")+'<b>Agregar carrera</b><small>a tu mapa</small></button>':'')+'</div></section>';
 }
 v.innerHTML=h+"</div>";
 each(v.querySelectorAll("button[data-id]"),function(b){b.onclick=function(){openTest(b.getAttribute("data-id"))}});probarBind(v);
 var ad=$("#prAdd");if(ad)ad.onclick=function(){openPicker("edit")};
 if(typeof dragRail==="function")dragRail(v.querySelector(".pb-rail"));
 /* todas las carreras, en una subpantalla aparte: la pestaña no se vuelve una lista larguísima */
 function all(){var el=atSub("Todas tus carreras",'<p class="at-lead">'+done+' de '+list.length+' probadas. Toca una para hacer su reto.</p><div class="pb-deck pb-all">'+rest.map(card).join("")+'</div>',"pb-sub");
  each(el.querySelectorAll("button[data-id]"),function(b){b.onclick=function(){var cl=el.querySelector(".at-x");if(cl)cl.click();var id=b.getAttribute("data-id");setTimeout(function(){openTest(id)},RM()?0:300)}})}
 ["prAll","prAll2"].forEach(function(k){var b=$("#"+k);if(b)b.onclick=all});
}
/* Entidades federativas de México (clave ISO 3166-2:MX) con su nombre habitual.
   Los alias sirven para buscar; Ciudad de México y Estado de México nunca comparten alias. */
var EDOS=[
 ["AGU","Aguascalientes"],["BCN","Baja California"],["BCS","Baja California Sur",["bcs"]],["CAM","Campeche"],
 ["CHP","Chiapas"],["CHH","Chihuahua"],["CMX","Ciudad de México",["cdmx","df","distrito federal"],"CDMX"],["COA","Coahuila",["coahuila de zaragoza"]],
 ["COL","Colima"],["DUR","Durango"],["MEX","Estado de México",["edomex","edo de mexico","edo mex"],"Edomex"],["GUA","Guanajuato"],
 ["GRO","Guerrero"],["HID","Hidalgo"],["JAL","Jalisco"],["MIC","Michoacán",["michoacan de ocampo"]],
 ["MOR","Morelos"],["NAY","Nayarit"],["NLE","Nuevo León"],["OAX","Oaxaca"],
 ["PUE","Puebla"],["QUE","Querétaro"],["ROO","Quintana Roo"],["SLP","San Luis Potosí",["slp"]],
 ["SIN","Sinaloa"],["SON","Sonora"],["TAB","Tabasco"],["TAM","Tamaulipas"],
 ["TLA","Tlaxcala"],["VER","Veracruz",["veracruz de ignacio de la llave"]],["YUC","Yucatán"],["ZAC","Zacatecas"]
].map(function(e){return {id:e[0],n:e[1],tag:e[3]||"",k:[e[1]].concat(e[2]||[]).map(normQ)}});
var EDO_NONE="no";
function normQ(t){return String(t).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9ñ ]+/g," ").replace(/\s+/g," ").trim()}
function edoById(id){for(var i=0;i<EDOS.length;i++)if(EDOS[i].id===id)return EDOS[i];return null}
/* v135: nombre corto de un lugar del pasaporte: estado de México o país vecino (los del mapa de «Tus lugares») */
function lugarN(id){var e=edoById(id);if(e)return id==="CMX"?"CDMX":e.n;var v=typeof CAT!=="undefined"&&CAT.mxn&&CAT.mxn[id];return v?v.n:""}
/* mapas de «Tus lugares» (México, sus vecinos y los dibujitos): ~43 KB que solo usa esa pantalla, así que se descargan aparte
   (CAT.geosrc, con huella) cuando se abre el pasaporte. GEO.pre() empieza la descarga; GEO.need(fn) llama fn cuando ya están. */
var GEO={m:null,v:null,d:null,q:[],busy:false,
 pre:function(){if(GEO.m||GEO.busy||typeof CAT==="undefined"||!CAT.geosrc)return;GEO.busy=true;
  fetch(CAT.geosrc).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){GEO.m=j.m;GEO.v=j.v;GEO.d=j.d;GEO.busy=false;var q=GEO.q;GEO.q=[];q.forEach(function(f){try{f()}catch(e){}})})
   .catch(function(){GEO.busy=false;window.addEventListener("online",GEO.pre,{once:true})})},
 need:function(fn){if(GEO.m){fn();return}GEO.q.push(fn);GEO.pre()}};
/* v135: el estado que manda para escuelas y becas: primero donde quieres estudiar (si ahí hay escuelas), luego donde vives
   (dato viejo: el pasaporte ya no lo pregunta) y luego cualquier estado de México donde quieras estudiar */
function edoMain(){var g=(S.edoGo||[]).filter(function(x){return !!edoById(x)});for(var i=0;i<g.length;i++)if(edoOk(g[i]))return g[i];if(S.edo&&S.edo!==EDO_NONE&&edoById(S.edo))return S.edo;return g[0]||null}
function edoName(){var e=edoById(edoMain());return e?e.n:""}
/* cada palabra escrita debe ser el inicio de alguna palabra del nombre o de un alias */
function edoSearch(q){
 var w=normQ(q).split(" ").filter(function(x){return x&&x!=="de"&&x!=="del"&&x!=="la"});
 if(!w.length)return EDOS.slice();
 var out=[];
 EDOS.forEach(function(e){
  var best=-1;
  e.k.forEach(function(key){
   var kw=key.split(" "),ok=w.every(function(x){return kw.some(function(y){return y.indexOf(x)===0})});
   if(ok){var sc=(key===w.join(" ")?3:0)+(kw[0].indexOf(w[0])===0?2:0)+(key===e.k[0]?1:0);if(sc>best)best=sc}
  });
  if(best>=0)out.push({e:e,s:best});
 });
 out.sort(function(a,b){return b.s-a.s||a.e.n.localeCompare(b.e.n,"es")});
 return out.map(function(o){return o.e});
}
/* Oferta educativa por estado: vacía a propósito hasta tener datos con fuente.
   Forma prevista: OFERTA[claveEstado] = {unis:[{nombre, carreras:[id], fuente}], becas:[{nombre, fuente}]} */
var OFERTA={};
function ofertaEn(edo){var o=edo&&OFERTA[edo];return {unis:(o&&o.unis)||[],becas:(o&&o.becas)||[]}}
/* meta siguiente a partir del avance real */
function nextGoal(done){
 var n=Math.max(1,S.pick.length),steps=[1,Math.ceil(n/4),Math.ceil(n/2),n];
 for(var i=0;i<steps.length;i++)if(done<steps[i])return {to:steps[i],pct:Math.round(steps[i]/n*100)};
 return null;
}
function goalText(){
 var m=S.meta;if(!m)return null;
 var r=ritmoName(m.ritmo).toLowerCase();
 if(m.tipo==="top3")return "Tener tu top 3"+(m.plazo&&m.plazo!=="libre"?" "+plazoName(m.plazo).toLowerCase():"")+", "+r;
 return "Probar "+m.n+" carreras, "+r;
}
function yoMeta(){
 var NP=S.pick.length,done=MC().filter(function(c){return S.res[c.id]}).length,nt=S.interests.length+S.custom.length,en=edoName(),g=nextGoal(done),top=topCareer(),m=S.meta;
 var meta,pr;
 if(m&&m.tipo==="n"&&done<m.n){meta='<h3>Prueba '+(m.n-done)+' carrera'+(m.n-done===1?'':'s')+' más</h3><p>Tu meta: '+esc(goalText())+'.</p>';pr=done/m.n}
 else if(m&&m.tipo==="top3"&&done<3){meta='<h3>Prueba '+(3-done)+' carrera'+(3-done===1?'':'s')+' más</h3><p>Tu meta: '+esc(goalText())+'. Con 3 probadas ya tienes un top 3 en tu Atlas.</p>';pr=done/3}
 else if(!g){meta='<h3>Probaste todas las carreras</h3><p>'+(en?'Tu norte es '+esc(top.name)+'. Cuando haya opciones en '+esc(en)+', las verás abajo.':'Tu norte es '+esc(top.name)+'. Revisa tu Atlas para comparar.')+'</p>';pr=1}
 else{
  if(m)meta='<h3>¡Cumpliste tu meta!</h3><p>Vas en '+done+' carreras. Si quieres, sigue: '+(g.to-done)+' más y llegas a '+g.pct+' % de claridad.</p>';
  else if(!done)meta='<h3>Prueba tu primera carrera</h3><p>Toca un edificio en el mapa y haz su mini reto.</p>';
  else meta='<h3>Prueba '+(g.to-done)+' carrera'+(g.to-done===1?'':'s')+' más</h3><p>Así llegas a '+g.pct+' % de claridad'+(en&&g.to===NP?' y sabrás qué buscar en '+esc(en):'')+'.</p>';
  var prevTo=[0,1,Math.ceil(NP/4),Math.ceil(NP/2)].filter(function(x){return x<g.to}).pop();
  pr=Math.max(0,Math.min(1,(done-prevTo)/(g.to-prevTo)));
 }
 pr=Math.max(0,Math.min(1,pr));
 var where;
 if(edoMain()){
  var of=ofertaEn(edoMain());
  where=(of.unis.length||of.becas.length)?'':'<h3>Pronto habrá opciones en '+esc(en)+'</h3><p>Estamos reuniendo universidades y becas de tu estado con fuentes oficiales. Aquí aparecerán en cuanto estén listas.</p>';
 }else if(S.edo===EDO_NONE)where='<h3>Universidades y becas</h3><p>Pronto.</p>';
 else where='<h3>Universidades y becas</h3><p>Pronto, para tu estado.</p>';
 return {meta:meta,pr:pr,where:where,done:done};
}
/* ---------- estados: por ahora solo Morelos y Ciudad de México ----------
   Dos preguntas: dónde vives (S.edo) y dónde te gustaría estudiar (S.edoGo, uno o los dos). La información de cada estado
   (escuelas, costos, cómo se entra) se muestra por separado, nunca mezclada. */
var EDO2=[{id:"MOR",n:"Morelos"},{id:"CMX",n:"Ciudad de México"}];
function edoOk(id){return id==="MOR"||id==="CMX"}
function edosGo(){var g=(S.edoGo||[]).filter(edoOk);if(g.length)return g;if(edoOk(S.edo))return [S.edo];return ["MOR","CMX"]}
function edoWidget(px,lab){
 var go=S.edoGo||[];
 return '<div class="edo2" id="'+px+'edo">'+
  (typeof GLOBO!=="undefined"?GLOBO.html():'')+
  '<div class="edo2-q"><span class="edo2-l">Vivo en</span><div class="edo2-o" role="radiogroup"'+(lab?' aria-labelledby="'+lab+'"':'')+'>'+EDO2.map(function(e){return '<button type="button" role="radio" data-live="'+e.id+'" aria-checked="'+(S.edo===e.id)+'">'+esc(e.n)+'</button>'}).join("")+'<button type="button" role="radio" data-live="otro" aria-checked="'+(!!S.edo&&!edoOk(S.edo))+'">Otro estado</button></div></div>'+
  '<div class="edo2-q"><span class="edo2-l">Me gustaría estudiar en</span><div class="edo2-o">'+EDO2.map(function(e){return '<button type="button" aria-pressed="'+(go.indexOf(e.id)>-1)+'" data-go="'+e.id+'">'+esc(e.n)+'</button>'}).join("")+'</div><small class="edo2-n">Puedes elegir los dos. Cada estado se ve por separado.</small></div></div>';
}
function bindEdo(px,onPick){
 var w=$("#"+px+"edo");if(!w)return;
 var gh=w.querySelector(".glb");if(gh&&typeof GLOBO!=="undefined")setTimeout(function(){GLOBO.mount(gh,S.edo?(edoOk(S.edo)?S.edo:"MX"):null)},30);
 each(w.querySelectorAll("[data-live]"),function(b){b.onclick=function(){var v=b.getAttribute("data-live");S.edo=v==="otro"?EDO_NONE:v;if(typeof GLOBO!=="undefined")GLOBO.go(v==="otro"?"MX":v);
  if(edoOk(S.edo)&&!(S.edoGo&&S.edoGo.length))S.edoGo=[S.edo];save();each(w.querySelectorAll("[data-live]"),function(x){x.setAttribute("aria-checked",String(x===b))});
  each(w.querySelectorAll("[data-go]"),function(x){x.setAttribute("aria-pressed",String((S.edoGo||[]).indexOf(x.getAttribute("data-go"))>-1))});onPick&&onPick(S.edo)}});
 each(w.querySelectorAll("[data-go]"),function(b){b.onclick=function(){var v=b.getAttribute("data-go"),g=(S.edoGo||[]).slice(),k=g.indexOf(v);if(k>-1)g.splice(k,1);else g.push(v);S.edoGo=g;save();b.setAttribute("aria-pressed",String(k<0));onPick&&onPick(S.edo,true)}});
}
function appToQuiz(){
 var a=$("#app");stopWalk();FL.fromFlow=false;
 function go(){a.classList.remove("on","leaving","enter");$("#quiz").classList.add("on");$(".qscroll").scrollTop=0;renderQuiz()}
 if(RM()){go();return}
 a.classList.add("leaving");setTimeout(go,T.med);
}

/* ---------- flujo de entrada: carga, inicio, perfil y metas ---------- */
var GRADOS=[["sec3","3.º de secundaria"],["p1","1.º de prepa"],["p2","2.º de prepa"],["p3","3.º de prepa"],["fin","Ya terminé la prepa"],["uni","Universidad"],["otro","Otro"]];
var GMSG={sec3:"¡Buen momento para explorar!",p1:"¡Empezando la prepa, qué emoción!",p2:"A la mitad del camino. ¡Vamos!",p3:"Último año: vamos con todo.",fin:"¡Felicidades por terminar la prepa!",uni:"Ya en la uni, ¡qué bien!",otro:"Perfecto, vamos a tu manera."};
/* metas sugeridas por grado: proponen ritmo y objetivo, nunca fechas de admisión */
var GR={
 sec3:{por:"porque vas en 3.º de secundaria",t:"Conocer muchas áreas",w:"Todavía tienes tiempo. Probar de todo un poco te ayuda a elegir prepa o bachillerato con más idea.",m:{tipo:"n",n:8,ritmo:"calma",plazo:"libre"}},
 p1:{por:"porque vas en 1.º de prepa",t:"Explorar sin prisa",w:"Vas empezando la prepa: es el mejor momento para probar áreas que ni conocías.",m:{tipo:"n",n:8,ritmo:"calma",plazo:"libre"}},
 p2:{por:"porque vas en 2.º de prepa",t:"Ir afinando tus opciones",w:"Ya te conoces más. Toca probar bastantes y quedarte con las que de verdad te laten.",m:{tipo:"n",n:12,ritmo:"constante",plazo:"libre"}},
 p3:{por:"porque vas en 3.º de prepa",t:"Tener tu top 3 pronto",w:"Estás en el último año. Con tu top 3 claro tendrás tiempo de revisar requisitos y fechas en las universidades que te interesen.",m:{tipo:"top3",n:5,ritmo:"constante",plazo:"2s"}},
 fin:{por:"porque ya terminaste la prepa",t:"Decidir a qué aplicar",w:"Un top 3 claro te ayuda a decidir a dónde aplicar y a organizar tus siguientes pasos.",m:{tipo:"top3",n:5,ritmo:"fondo",plazo:"1s"}},
 uni:{por:"porque ya estás en la universidad",t:"Confirmar tu rumbo",w:"Compara tu carrera con otras cercanas para confirmarla o ajustar a tiempo.",m:{tipo:"n",n:5,ritmo:"constante",plazo:"libre"}},
 otro:{por:"para empezar",t:"Explorar a tu manera",w:"Prueba unas cuantas carreras y ve cuáles te laten. Tú pones el ritmo.",m:{tipo:"n",n:5,ritmo:"calma",plazo:"libre"}}
};
var RITMOS=[["calma","Con calma","Un reto cuando tengas ganas"],["constante","Constante","Unos cuantos retos por semana"],["fondo","A fondo","Varios retos de una sentada"]];
var RMSG={calma:"Sin prisa, pero sin pausa.",constante:"Paso a paso se llega lejos.",fondo:"¡Me encanta esa energía!"};
var PLAZOS=[["1s","En una semana"],["2s","En dos semanas"],["1m","En un mes"],["libre","Sin fecha"]];
var NCARR=[3,5,8,12];
var SVGI=function(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>'};
var RIC={calma:SVGI('<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14z"/><path d="M5 19l7-7"/>'),constante:SVGI('<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M8 3.5v4M16 3.5v4M4 10.5h16"/><path d="M8.5 15h.01M12 15h.01M15.5 15h.01"/>'),fondo:SVGI('<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>')};
var GIC={n:SVGI('<path d="M5 21V4"/><path d="M5 4h12l-2.5 4L17 12H5"/>'),top3:SVGI('<path d="M3 20h18"/><path d="M9 20V8h6v12"/><path d="M3 20v-7h6M15 20v-5h6v5"/>')};
var LOCK=SVGI('<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>');
var PRIV_FULL='<p>Todo lo que haces en Vocatlas se guarda solo en este dispositivo. No tenemos cuentas ni servidores que reciban tus datos.</p><ul><li>Lo que se guarda: tu apodo, tu grado y, si nos los das, tu edad y tu estado; también tu meta, tus temas, tus calificaciones, tus reacciones en los retos y tu avance en el mapa.</li><li>Tu estado sirve para personalizar tus metas y, más adelante, mostrarte universidades y becas de ahí. No pedimos tu ubicación, ciudad ni colonia.</li><li>Puedes cambiar tus datos cuando quieras con “Editar mi perfil y meta”. Para borrar todo, borra los datos de este sitio en tu navegador o desinstala la app.</li></ul>';
function gradoName(id){for(var i=0;i<GRADOS.length;i++)if(GRADOS[i][0]===id)return GRADOS[i][1];return ""}
function ritmoName(id){for(var i=0;i<RITMOS.length;i++)if(RITMOS[i][0]===id)return RITMOS[i][1];return ""}
function plazoName(id){for(var i=0;i<PLAZOS.length;i++)if(PLAZOS[i][0]===id)return PLAZOS[i][1];return ""}
/* nubes: ruido de valor fractal, periódico en x para que el mosaico se repita sin costura */
var skyDone=false;
function skyClouds(){
 if(skyDone)return;skyDone=true;
 var sky=$("#sky");if(!sky)return;
 /* el nombre en letras con volumen, suspendidas en el cielo y quietas */
 var wd=document.createElement("div");wd.className="sky-word";
 /* letra, x, y, escala, giro, opacidad: las chicas y tenues quedan lejos, las grandes cerca */
 /* repartidas por el cielo, cada una a su distancia (z) y girada hacia el centro; el volumen apunta al punto de fuga */
 var L=[["V",15,14,"near",-10],["O",36,8,"far",8],["C",80,15,"mid",10],["A",90,34,"far",-12],
  ["T",12,40,"mid",-14],["L",84,55,"near",7],["A",11,68,"far",10],["S",84,76,"mid",-8]];
 var Z={near:60,mid:-130,far:-340},N={near:12,mid:8,far:5};
 function mix(a,b,t){var o="#";for(var k=1;k<7;k+=2){var v=Math.round(parseInt(a.substr(k,2),16)*(1-t)+parseInt(b.substr(k,2),16)*t);o+=(v<16?"0":"")+v.toString(16)}return o}
 function ext(dx,dy,n,c0,c1,sh){var o=[];for(var k=1;k<=n;k++)o.push((dx*k).toFixed(2)+"px "+(dy*k).toFixed(2)+"px 0 "+mix(c0,c1,k/n));o.push((dx*n*1.6).toFixed(1)+"px "+(dy*n*1.6+14).toFixed(1)+"px 20px "+sh);return o.join(",")}
 wd.innerHTML=L.map(function(q,i){
  var vx=50-q[1],vy=45-q[2],h=Math.hypot(vx,vy)||1,dx=vx/h,dy=vy/h,n=N[q[3]];
  var ry=Math.max(-34,Math.min(34,vx*.75)),rx=Math.max(-26,Math.min(26,-vy*.7));
  /* la perspectiva acerca o aleja cada letra del centro; se compensa para que quede donde se pensó */
  var f=700/(700-Z[q[3]]),px=50+(q[1]-50)/f,py=45+(q[2]-45)/f;
  return '<span class="'+q[3]+'" style="--x:'+px.toFixed(1)+'%;--y:'+py.toFixed(1)+'%;--z:'+Z[q[3]]+'px;--ry:'+ry.toFixed(1)+'deg;--rx:'+rx.toFixed(1)+'deg;--r:'+q[4]+'deg;--d:'+(5.5+(i%4)*.9)+'s;--dl:-'+(i*1.3).toFixed(1)+'s;'+
   '--tl:'+ext(dx,dy,n,"#E2EEF7","#7FA5C3","rgba(20,60,110,.26)")+';--td:'+ext(dx,dy,n,"#CFC9BE","#24394A","rgba(0,0,0,.5)")+'">'+q[0]+"</span>"}).join("");
 sky.appendChild(wd);
 function layer(cls,W,H,P,seed,cov,soft,top){
  var cv=document.createElement("canvas");cv.className=cls;cv.width=W*2;cv.height=H;cv.style.aspectRatio=(W*2)+" / "+H;cv.style.height="auto";
  var g=cv.getContext("2d"),img=g.createImageData(W*2,H),d=img.data;
  function hsh(x,y,o){var h=(x*374761393+y*668265263+seed*1442695+o*97)|0;h=(h^(h>>>13))*1274126177|0;return ((h^(h>>>16))>>>0)/4294967295}
  function vn(x,y,per,o){var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),x0=((xi%per)+per)%per,x1=(x0+1)%per;
   var a=hsh(x0,yi,o),b=hsh(x1,yi,o),c=hsh(x0,yi+1,o),e=hsh(x1,yi+1,o);return a+(b-a)*u+(c-a)*v+(a-b-c+e)*u*v}
  function fbm(x,y){var t=0,amp=.5,f=1;for(var o=0;o<6;o++){t+=amp*vn(x*f,y*f,P*f,o);amp*=.5;f*=2}return t}
  for(var j=0;j<H;j++){
   var yy=j/H,mask=top?Math.pow(Math.sin(Math.PI*yy),1.3):Math.min(1,yy*1.8)*Math.min(1,(1-yy)*8+.6);mask=Math.min(mask,Math.min(1,yy*8),Math.min(1,(1-yy)*8));
   for(var i=0;i<W;i++){
    var x=i/W*P,y=j/W*P,n=fbm(x,y)*mask,n2=fbm(x,y-.035*P)*mask;
    var a=Math.max(0,Math.min(1,(n-cov)/soft));a=a*a*(3-2*a);
    var lit=Math.max(0,Math.min(1,.82+(n2-n)*9)),r=Math.round(196+59*lit),gg=Math.round(208+47*lit),bb=Math.round(222+33*lit);
    /* donde no hay nube el pixel queda negro y transparente: Safari mostraba el blanco escondido como franjas */
    var A=Math.round(a*255);if(!A)r=gg=bb=0;
    for(var k=0;k<2;k++){var q=((j*W*2)+i+k*W)*4;d[q]=r;d[q+1]=gg;d[q+2]=bb;d[q+3]=A}
   }
  }
  g.putImageData(img,0,0);
  /* se usa como imagen normal, no como lienzo: Safari compone mejor una imagen */
  var im=new Image();im.className="cl "+cls;im.alt="";im.style.aspectRatio=cv.style.aspectRatio;im.style.height="auto";im.src=cv.toDataURL("image/png");sky.insertBefore(im,sky.firstChild);
 }
 var lo=matchMedia("(max-width: 600px)").matches;
 layer("c1",lo?300:420,lo?110:150,6,11,.5,.22,true);
 layer("c2",lo?260:420,lo?210:200,4,23,.43,.2,false);
}
/* ---------- inicio: la cabeza de Rumbo es un globo que giras hacia arriba para entrar ---------- */
/* proyección ortográfica: cada rasgo vive en (latitud, longitud) y el giro es alrededor del eje horizontal */
var GL={a:0,blink:1,R:130,cx:200,cy:320,K:130/120,feats:null,raf:0};
var DEG=Math.PI/180;
/* coordenadas del dibujo original de Rumbo (globo centrado en 263,322 con radio 120) a latitud y longitud */
function glLL(px,py){var x=(px-263)/120,y=(322-py)/120,h=Math.hypot(x,y);if(h>.995){x*=.995/h;y*=.995/h}var lat=Math.asin(y),lon=Math.asin(Math.max(-1,Math.min(1,x/Math.cos(lat))));return [lat/DEG,lon/DEG]}
function glP(lat,lon){
 var la=lat*DEG,lo=lon*DEG,x=Math.cos(la)*Math.sin(lo),y=Math.sin(la),z=Math.cos(la)*Math.cos(lo),a=GL.a*DEG;
 var y2=y*Math.cos(a)+z*Math.sin(a),z2=-y*Math.sin(a)+z*Math.cos(a);
 return [GL.cx+GL.R*x,GL.cy-GL.R*y2,z2];
}
function glBlob(lat0,lon0,rad,n,seed){var q=rng(seed),pts=[],c=Math.max(.3,Math.cos(lat0*DEG));for(var i=0;i<n;i++){var t=i/n*2*Math.PI,k=.72+q()*.46;pts.push([lat0+rad*k*Math.sin(t),lon0+rad*k*Math.cos(t)/c])}return pts}
function glQ(p0,p1,p2,n){var o=[];for(var i=0;i<=n;i++){var t=i/n,u=1-t;o.push([u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1]])}return o}
function glFeats(){
 if(GL.feats)return GL.feats;
 var I=function(a){return a.map(function(p){return glLL(p[0],p[1])})};
 /* continentes del dibujo de Rumbo (cara) y otros en el resto del mundo */
 var front=[
  [[130,200],[262,200],[274,220],[262,232],[248,236],[246,250],[244,266],[226,266],[212,268],[214,282],[212,300],[192,298],[178,296],[172,306],[166,318],[150,318],[130,318]],
  [[256,200],[300,200],[292,220],[278,226],[268,236],[258,230]],
  [[130,352],[150,344],[166,352],[180,344],[196,354],[214,352],[226,366],[244,374],[240,392],[236,404],[242,418],[244,434],[228,446],[130,460]],
  [[296,460],[300,410],[296,394],[312,388],[318,376],[334,380],[344,368],[360,370],[372,364],[392,368],[400,460]]
 ].map(I);
 var back=[[52,150,24,5],[-8,168,28,6],[12,-148,22,7],[-58,-118,18,8],[40,-120,16,11],[-30,120,16,12],[78,-140,12,13],[30,110,14,14],[-25,-140,15,15]].map(function(b){return glBlob(b[0],b[1],b[2],22,b[3])});
 GL.feats={land:front.concat(back),isle:glBlob(-60,180,21,20,41),grass:glBlob(-57,180,12,16,42),foam:glBlob(-60,180,26,20,43),
  smile:I(glQ([232,330],[262,362],[292,330],12))};
 return GL.feats;
}
function glPath(pts){
 var vis=0,out=pts.map(function(p){var q=glP(p[0],p[1]);if(q[2]>0)vis++;else{var dx=q[0]-GL.cx,dy=q[1]-GL.cy,h=Math.hypot(dx,dy)||1;q=[GL.cx+dx/h*GL.R*1.01,GL.cy+dy/h*GL.R*1.01,0]}return q});
 return vis?smooth(out):"";
}
/* rasgo dibujado en coordenadas del dibujo original; se aplasta en vertical según el giro */
function glEll(px,py,rx,ry,fill){
 var ll=glLL(px,py),q=glP(ll[0],ll[1]);if(q[2]<=.02)return "";
 var x=(px-263)/120,y=(322-py)/120,z0=Math.sqrt(Math.max(.05,1-x*x-y*y)),k=Math.min(1.4,q[2]/z0);
 return '<ellipse cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" rx="'+(rx*GL.K).toFixed(1)+'" ry="'+Math.max(.1,ry*GL.K*k).toFixed(1)+'" fill="'+fill+'"/>';
}
function glLine(pts,stroke,w){
 var d="",pen=false;pts.forEach(function(p){var q=glP(p[0],p[1]);if(q[2]>0){d+=(pen?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1);pen=true}else pen=false});
 return d?'<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>':"";
}
function glDraw(){
 /* los gestos del globo programan redibujos; si el globo ya no está en pantalla no hay nada que pintar */
 var surf=$("#glSurf");if(!surf){var gs=$(".gl-svg");if(gs&&gs.getAttribute("data-new")){gs.setAttribute("data-spin",GL.a.toFixed(1));gs.setAttribute("data-mood",GL.ex==="wow"?"wow":GL.ex==="wink"?"wink":GL.ex==="happy"?"happy":"idle");return}cancelAnimationFrame(GL.raf);return}
 var f=glFeats(),h='',INK="#111C3C";
 f.land.forEach(function(b){var d=glPath(b);if(d)h+='<path d="'+d+'" fill="#789198"/>'});
 var d=glPath(f.foam);if(d)h+='<path d="'+d+'" fill="#FFFFFF" fill-opacity=".55"/>';
 d=glPath(f.isle);if(d)h+='<path d="'+d+'" fill="#F1E2C4"/>';
 d=glPath(f.grass);if(d)h+='<path d="'+d+'" fill="#7FB59A"/>';
 h+=glEll(188,333,20,20,"#EFA187")+glEll(334,333,20,20,"#EFA187");
 h+=glFace(GL.ex||"idle",INK);
 surf.innerHTML=h;
 /* el gorro, las gafas y la flecha se deslizan hacia atrás al girar */

}
/* expresiones de la cara del globo, en coordenadas del dibujo original */
function glArc(x0,y0,x1,y1,x2,y2){return glQ([x0,y0],[x1,y1],[x2,y2],10).map(function(p){return glLL(p[0],p[1])})}
function glShape(pts,fill){var d=glPath(pts.map(function(p){return glLL(p[0],p[1])}));return d?'<path d="'+d+'" fill="'+fill+'"/>':""}
function glFace(ex,INK){
 var gx=GL.gx||0,gy=GL.gy||0,b=GL.blink,w=11*GL.K,h="";
 function eye(x,y,rx,ry,hl){var e=glEll(x+gx,y+gy,rx,ry*b,INK);if(b>.6){e+=glEll(x+gx+rx*.3,y+gy-ry*.42,hl,hl,"#fff");if(hl>6)e+=glEll(x+gx-rx*.3,y+gy+ry*.3,3,3,"#fff")}return e}
 function arcEye(x){return glLine(glArc(x-16,300,x,280,x+16,300),INK,w)}
 if(ex==="happy"){h+=arcEye(220)+arcEye(303)+glLine(glArc(228,330,262,368,296,330),INK,w)}
 else if(ex==="wow"){h+=eye(220,292,21,25,7)+eye(303,292,21,25,7)+glEll(262,348,12,15,INK)}
 else if(ex==="wink"){h+=eye(220,295,17,19,5.5)+arcEye(303)+glLine(glArc(236,334,266,360,294,328),INK,w)}
 else{h+=eye(220,295,17,19,5.5)+eye(303,295,17,19,5.5)+glLine(glArc(232,330,262,362,292,330),INK,w)}
 return h;
}
function glSet(ex,ms){GL.ex=ex;glDraw();clearTimeout(GL.exT);if(ms)GL.exT=setTimeout(function(){if(!glBusy){GL.ex="idle";glDraw()}},ms)}
function globeSVG(){
 /* Rumbo actual: al deslizar hacia arriba gira la flecha de la brújula (data-spin) y cambia su expresión (data-mood) */
 if(typeof RUMBO!=="undefined")return '<svg class="gl-svg" data-new="1" data-mood="happy" viewBox="0 0 400 540" aria-hidden="true">'+RUMBO.svg().replace('<svg ','<svg x="-40" y="40" width="480" height="480" ')+'</svg>';
 var M='matrix('+GL.K.toFixed(4)+' 0 0 '+GL.K.toFixed(4)+' '+(GL.cx-263*GL.K).toFixed(2)+' '+(GL.cy-322*GL.K).toFixed(2)+')';
 return '<svg class="gl-svg" viewBox="0 0 400 540" aria-hidden="true"><defs><clipPath id="glClip"><circle cx="'+GL.cx+'" cy="'+GL.cy+'" r="'+GL.R+'"/></clipPath></defs>'+
  '<g class="gl-legs"><g class="gl-legL"><g transform="translate(130.7 399) rotate(16) scale(1 .7) translate(-130.7 -399)"><g transform="'+M+'"><path d="M180 366H222V482Q222 498 206 498H170Q150 498 152 482Q154 466 170 452Z" fill="#3B6296"/><path d="M152 484Q154 498 170 498H206Q222 498 222 484Z" fill="#2F5079"/></g></g></g>'+
  '<g class="gl-legR"><g transform="translate(232.5 399) rotate(-16) scale(1 .7) translate(-232.5 -399)"><g transform="'+M+'"><path d="M268 366H312L318 410Q322 452 334 466Q342 482 332 494Q326 498 312 498H282Q268 498 268 484Z" fill="#3B6296"/><path d="M268 484Q268 498 282 498H312Q326 498 332 494Q338 490 338 484Z" fill="#2F5079"/></g></g></g></g>'+
  '<g id="glHood" class="gl-cap"><g transform="'+M+'"><path d="M132 392Q112 382 108 350Q104 300 108 252Q113 222 130 200Q160 165 205 148Q245 138 285 142Q330 152 362 190Q388 226 395 262Q400 294 390 314Q378 322 370 308Q300 262 263 300Q170 330 158 382Q150 398 132 392Z" fill="#90512D" stroke="#412D19" stroke-width="7" stroke-linejoin="round"/><path d="M156 205Q176 162 245 144Q324 148 356 198Z" fill="#412D19"/><path d="M112 240Q116 214 132 196L158 176L166 196Q148 214 140 244Z" fill="#C8823C" stroke="#412D19" stroke-width="5" stroke-linejoin="round"/><rect x="236" y="92" width="14" height="54" rx="7" fill="#F2C88A"/><path d="M243 36Q248 36 251 42L279 88Q284 98 272 98H214Q202 98 207 88L235 42Q238 36 243 36Z" fill="#F1A43E"/></g></g>'+
  '<circle cx="'+GL.cx+'" cy="'+GL.cy+'" r="'+GL.R+'" fill="#F7DCBC"/><g clip-path="url(#glClip)" id="glSurf"></g>'+
  '<circle cx="'+GL.cx+'" cy="'+GL.cy+'" r="'+GL.R+'" fill="none" stroke="#1E1A1C" stroke-width="'+(7*GL.K).toFixed(1)+'"/>'+
  '<g id="glCapF" class="gl-cap"><g transform="'+M+'"><path d="M70 268Q66 252 86 248Q120 244 152 238Q190 214 238 200Q290 188 335 208Q368 226 384 254Q394 272 392 290Q388 300 380 290Q374 268 358 246Q336 220 300 214Q262 210 222 226Q186 240 162 258Q150 268 140 276Q110 284 84 282Q72 280 70 268Z" fill="#C8823C" stroke="#412D19" stroke-width="7" stroke-linejoin="round"/><path d="M90 258Q126 254 158 247Q198 222 240 210Q290 200 328 216Q356 232 372 256" fill="none" stroke="#DA9A58" stroke-width="5" stroke-linecap="round" stroke-opacity=".75"/><g transform="rotate(12 306 163)"><ellipse cx="306" cy="163" rx="46" ry="31" fill="#F4D2A7" stroke="#412D19" stroke-width="7"/><ellipse cx="306" cy="167" rx="30" ry="17" fill="#9EB4B3" stroke="#412D19" stroke-width="5"/><path d="M277 166Q281 151 306 150Q331 151 335 165Q324 158 306 158Q288 158 277 166Z" fill="#3B4766"/></g><g transform="rotate(-8 208 167)"><ellipse cx="208" cy="167" rx="52" ry="33" fill="#F4D2A7" stroke="#412D19" stroke-width="7"/><ellipse cx="205" cy="172" rx="33" ry="18" fill="#9EB4B3" stroke="#412D19" stroke-width="5"/><path d="M173 171Q178 155 205 154Q232 155 237 169Q225 162 205 162Q185 162 173 171Z" fill="#3B4766"/></g></g></g></svg>';
}
function glAnim(to,ms,ease,done){
 cancelAnimationFrame(GL.raf);var from=GL.a,t0=performance.now();
 (function step(now){var k=Math.min(1,(now-t0)/ms);GL.a=from+(to-from)*ease(k);glDraw();if(k<1)GL.raf=requestAnimationFrame(step);else if(done)done()})(t0);
}
var easeOutCubic=function(k){return 1-Math.pow(1-k,3)},easeOutBack=function(k){var c=1.5;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
var glBusy=false;
function globeEnter(then){
 if(glBusy)return;glBusy=true;
 var fl=$("#flow"),box=$("#glBox"),svg=$(".gl-svg");
 if(RM()){fl.classList.add("leaving");setTimeout(function(){fl.classList.remove("leaving");glBusy=false;then()},T.med);return}
 /* el globo pasa a una capa fija encima de todo: así nada lo recorta ni cambia el fondo mientras gira y entra */
 var r=box.getBoundingClientRect(),fly=document.createElement("div");
 fly.className="gl-fly";fly.style.cssText="left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;height:"+r.height+"px";
 box.style.height=r.height+"px";fly.appendChild(svg);document.body.appendChild(fly);
 fl.classList.add("gl-going");GL.ex="happy";
 /* tres vueltas muy rápidas, frenón seco con un rebotito, se infla un poco y entra a la isla */
 var target=120+1080,lin=function(k){return k};
 glAnim(target+10,Math.max(520,(target+10-GL.a)*.68),lin,function(){
 glAnim(target,170,easeOutCubic,function(){
  svg.classList.add("gl-pop");
  setTimeout(function(){
  var tint=document.createElement("div");tint.className="dive-tint";document.body.appendChild(tint);
  svg.classList.add("gl-zoom");tint.classList.add("go");
  setTimeout(function(){
   fl.classList.remove("gl-going");box.style.height="";then();fly.remove();
   tint.classList.add("out");
   setTimeout(function(){tint.remove();glBusy=false},T.long);
  },560);
  },260);
 });
 });
}
function bindGlobe(then){
 GL.a=0;GL.blink=1;GL.ex="idle";GL.gx=GL.gy=0;glBusy=false;glDraw();
 var box=$("#glBox"),hint=$("#swHint"),drag=false,y0=0,a0=0,ly=0,lt=0,vy=0;
 box.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "||e.key==="ArrowUp"){e.preventDefault();globeEnter(then)}});
 box.addEventListener("pointerdown",function(e){
  if(glBusy||e.button>0)return;drag=true;y0=ly=e.clientY;lt=e.timeStamp;a0=GL.a;vy=0;cancelAnimationFrame(GL.raf);
  try{box.setPointerCapture(e.pointerId)}catch(_){}
  box.classList.add("held");
 });
 box.addEventListener("pointermove",function(e){
  if(!drag)return;
  var Rpx=box.getBoundingClientRect().width*.425,dy=e.clientY-y0,a=a0-dy/Rpx/DEG;
  if(a<0)a=a*.35;GL.a=Math.max(-30,Math.min(110,a));
  var dt=e.timeStamp-lt;if(dt>0)vy=(e.clientY-ly)/dt;ly=e.clientY;lt=e.timeStamp;
  hint.style.opacity=Math.max(0,1-GL.a/40).toFixed(2);
  GL.ex=GL.a>6?"wow":"idle";
  glDraw();
 });
 function end(){
  if(!drag)return;drag=false;box.classList.remove("held");
  if(GL.a>50||(GL.a>15&&vy<-.5)){globeEnter(then);return}
  hint.style.opacity="";GL.ex="idle";glAnim(0,520,easeOutBack,function(){glSet("happy",900)});
 }
 box.addEventListener("pointerup",end);box.addEventListener("pointercancel",end);
 /* gestos del globo en reposo: mira a los lados, guiña, sonríe, se sorprende, se enamora o se ríe */
 (function face(){setTimeout(function(){
  if(!document.body.contains(box))return;
  if(!drag&&!glBusy&&!RM()&&GL.ex==="idle"){
   var r=Math.random();
   if(r<.45){var sgn=r<.22?-1:1;GL.gx=12*sgn;GL.gy=1;glDraw();setTimeout(function(){GL.gx=GL.gy=0;glDraw()},1100)}
   else if(r<.65)glSet("wink",450);else glSet("happy",1500);
  }
  face();
 },3800+Math.random()*3200)})();
 /* parpadeo propio del globo */
 (function blink(){setTimeout(function(){if(!document.body.contains(box))return;if(!drag&&!glBusy&&!RM()){GL.blink=.1;glDraw();setTimeout(function(){GL.blink=1;glDraw()},120)}blink()},2200+Math.random()*2400)})();
}
/* ya tiene mapa si eligió 3 temas o si ya armó su mapa de carreras (el camino del test no guarda temas) */
function hasMap(){return S.interests.length+S.custom.length>=3||!!(S.pick&&S.pick.length&&S.pk)}
function nickOk(v){return /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(v||"")}
var STEPLAB={perfil:"tu pasaporte",metas:"tu ruta",temas:"tus intereses"};
var AREA_ORDER_FLOW=["salud","ing","tec","neg","arte"],AREA_COL_FLOW={salud:"#3F9C7A",ing:"#1E9AAE",tec:"#3F7DA6",neg:"#C99A2E",arte:"#9E86BF"};

/* mapa armado durante la carga para quien regresa */
var MAPSIG=null;
function mapSig(){return S.pick.join(",")+"|"+(DMQ&&DMQ.matches?"d":"l")}
function prebuildMap(){computeAff();RB.at=(S.at&&picked(S.at))?S.at:bestStart();RB.el=null;buildMap();MAPSIG=mapSig()}

var FL={step:null,mode:"new",fromFlow:false},CHT=null,SCRB=null,WIDE=window.matchMedia?window.matchMedia("(min-width: 900px)"):null,sayT=0,PP=null;
var SCN=null,SCNRB=null;
/* escena del pasaporte y la meta: isla isométrica con grosor, piezas del entorno, montañas con volumen y Rumbo al centro */
function sceneHTML(){
 /* escena del pasaporte: cielo en degradado, horizonte con islas lejanas, mar en capas con brillos y una isla como las del mapa.
    Para que no haya lag solo se animan cosas baratas (opacidad y desplazamiento de capas), sin filtros. */
 var I=ISO,E=ENV,P=I.P,f=I.f1,K=2.5,ox=400,oy=650;
 function at(x,y,z,inner,k){var q=P(x,y,z);return '<g transform="translate('+f(q[0])+' '+f(q[1])+')'+(k?' scale('+k+')':'')+'">'+inner+'</g>'}
 var d='<defs>'+E.DEFS+'<linearGradient id="scSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sk0"/><stop offset=".62" class="sk1"/><stop offset="1" class="sk2"/></linearGradient>'+
  '<linearGradient id="scSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="se0"/><stop offset=".35" class="se1"/><stop offset="1" class="se2"/></linearGradient>'+
  '<radialGradient id="scSun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" class="su0"/><stop offset=".35" class="su1"/><stop offset="1" class="su2"/></radialGradient>'+
  '<radialGradient id="scShal" cx="0.5" cy="0.5" r="0.5"><stop offset=".55" stop-color="#8FE3E0"/><stop offset="1" stop-color="#8FE3E0" stop-opacity="0"/></radialGradient></defs>';
 var sky='<rect width="800" height="800" fill="url(#scSky)"/><circle cx="610" cy="190" r="150" fill="url(#scSun)"/><circle class="sc-sundisk" cx="610" cy="190" r="44"/>';
 var st="";[[120,120],[260,70],[420,150],[720,80],[540,300],[80,330],[330,250],[760,320],[200,230]].forEach(function(q,i){st+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="'+(i%3?1.8:2.6)+'"/>'});
 sky+='<g class="sc-star">'+st+'</g>';
 var cl=function(x,y,k){return '<g transform="translate('+x+' '+y+') scale('+k+')"><path d="M0 30Q0 14 18 13Q22 -4 44 0Q58 -12 78 2Q100 0 102 18Q118 20 116 30Z" class="sc-cl"/><path d="M6 30Q50 38 110 30" class="sc-clb"/></g>'};
 sky+='<g class="sc-c1">'+cl(90,150,1.3)+'</g><g class="sc-c2">'+cl(430,90,.9)+'</g>';
 /* horizonte: islas lejanas en azul verdoso */
 var hz='<path class="sc-far" d="M0 470Q60 440 120 452Q170 430 230 466L230 472L0 472Z"/><path class="sc-far2" d="M560 472Q610 446 660 458Q720 436 800 456L800 472Z"/>';
 var sea='<rect y="468" width="800" height="332" fill="url(#scSea)"/><rect y="468" width="800" height="3" class="sc-hl"/>';
 var gl="";for(var i=0;i<14;i++){var x=(i*137)%760+20,y=500+((i*71)%260);if(Math.abs(x-400)<170&&y>540)continue;gl+='<path d="M'+x+' '+y+'h'+(14+i%3*6)+'" style="--gd:'+(i%5*.6).toFixed(1)+'s"/>'}
 sea+='<g class="sc-gl">'+gl+'</g>';
 sea+='<g class="sc-boat" transform="translate(140 590) scale(2.1)">'+E.sailboat({c:"#E0434B"})+'</g>';
 /* isla: agua somera, espuma, pared de tierra, arena, pasto con manchas, palmeras, árbol, muelle, letrero y bandera */
 var cp=I.blobPts(0,0,62,48,5,.7,.1,null,48),pl=I.blobPts(-2,-2,46,35,5,1,.12,null,48);
 function pd(pts,z,dy){return I.smooth(pts.map(function(q){var r=P(q[0],q[1],z);return [r[0],r[1]+(dy||0)]}))}
 var c0=P(0,0,0),isl='<ellipse cx="'+f(c0[0])+'" cy="'+f(c0[1]+6)+'" rx="120" ry="64" fill="url(#scShal)"/>';
 isl+='<path class="sc-foam" d="'+pd(cp,0,4)+'" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linejoin="round" opacity=".85"/>';
 isl+='<path d="'+pd(cp,0,12)+'" fill="#B9864F"/><path d="'+pd(cp,0,6)+'" fill="#D6A66B"/><path d="'+pd(cp,0)+'" fill="#F2DCA6"/><path d="'+pd(cp,0)+'" fill="none" stroke="#E3C58A" stroke-width="5" opacity=".6"/>';
 isl+='<path d="'+pd(pl,0)+'" fill="#5FA347"/><path d="'+pd(pl,4)+'" fill="#78BD55"/><path d="'+pd(pl,8)+'" fill="#95D873"/><path d="'+pd(pl,8)+'" fill="none" stroke="#C8F0A8" stroke-width="1.2"/>';
 isl+='<path d="'+pd(I.blobPts(14,8,14,10,4,.3,.2,null,24),8)+'" fill="#82C962" opacity=".7"/><path d="'+pd(I.blobPts(-18,-10,12,9,4,.8,.2,null,24),8)+'" fill="#A9E38A" opacity=".6"/>';
 var pier='';for(var k=0;k<5;k++)pier+=I.box(34+k*4,18,2,3.6,8,1,"#C99A5B",{noGlint:true});pier+=I.cyl(54,18,0,.7,4,"#8E6238",{noGlint:true})+I.cyl(54,26,0,.7,4,"#8E6238",{noGlint:true});
 var sign=I.cyl(0,0,8,.7,14,"#7A5236",{noGlint:true})+'<g transform="'+I.planeX(-6,0,22)+'"><rect x="0" y="-6" width="14" height="6" rx="1" fill="#F6EBD2" stroke="#7A5236" stroke-width=".8"/><path d="M14 -6l3 3l-3 3z" fill="#F6EBD2" stroke="#7A5236" stroke-width=".8"/></g>';
 var flag=I.cyl(0,0,8,.6,30,"#5A4636",{noGlint:true})+'<g transform="'+I.planeX(0,0,38)+'"><path d="M.6 0C5 -1.4 9 1.6 14 0L14 9C9 10.6 5 7.6 .6 9Z" fill="#F2B544"/></g>';
 var objs=[[-30,-20,E.treeRound({k:1,ph:.6,c:"#4FAE52"})],[24,-26,E.palm({k:1.05})],[-38,10,E.palm({k:.95,flip:true})],[30,4,flag],[-14,24,E.flowers({k:1})],[14,22,E.bush({k:.8,ph:1})]];
 objs.sort(function(a,b){return a[0]+a[1]-b[0]-b[1]});
 isl+=pier;objs.forEach(function(o){isl+=at(o[0],o[1],8,o[2])});
 var w='<g transform="translate('+ox+' '+oy+') scale('+K+') translate('+f(-c0[0])+' '+f(-c0[1])+')">'+isl+'</g>';
 return '<div class="scene sc2" aria-hidden="true"><svg class="sc-bg" viewBox="0 0 800 800" preserveAspectRatio="xMidYMax slice">'+d+sky+'<g class="sc-world">'+hz+sea+w+'</g></svg><div class="sc-say" id="scSay"></div><div class="sc-rb">'+rumboEl()+'</div></div>';
}
function sceneHTMLOld(){
 var cl='<path d="M0 60Q0 41 20 39Q23 15 52 17Q67-4 95 7Q119-1 129 23Q151 23 153 42Q166 46 164 60Z"/>';
 return '<div class="scene" aria-hidden="true"><svg class="sc-bg" viewBox="0 0 800 800" preserveAspectRatio="xMidYMax slice">'+
 '<rect class="sc-sky" width="800" height="800"/>'+
 '<g class="sc-star"><circle cx="120" cy="120" r="3"/><circle cx="260" cy="70" r="2"/><circle cx="420" cy="150" r="2.5"/><circle cx="720" cy="80" r="2"/><circle cx="540" cy="300" r="2"/><circle cx="80" cy="330" r="2.5"/><circle cx="330" cy="270" r="2"/><circle cx="760" cy="380" r="2"/></g>'+
 '<circle class="sc-sun" cx="610" cy="200" r="62"/><circle class="sc-moon" cx="636" cy="180" r="52"/>'+
 '<g class="sc-c1"><g class="sc-cloud" transform="translate(70 236)">'+cl+'</g></g>'+
 '<g class="sc-c2"><g class="sc-cloud" transform="translate(470 350) scale(.62)">'+cl+'</g></g>'+
 '<path class="sc-far" d="M30 506Q110 440 190 476Q240 450 310 506Z"/><path class="sc-far" d="M500 506Q580 432 660 468Q722 456 780 506Z"/>'+
 '<rect class="sc-sea" y="500" width="800" height="300"/><rect class="sc-sea2" y="660" width="800" height="140"/>'+
 '<g class="sc-waves"><path class="sc-wv" d="M60 560q14-10 28 0t28 0"/><path class="sc-wv" d="M640 584q14-10 28 0t28 0"/><path class="sc-wv" d="M320 546q14-10 28 0t28 0"/><path class="sc-wv" d="M70 712q14-10 28 0t28 0"/><path class="sc-wv" d="M664 728q14-10 28 0t28 0"/></g>'+
 '<g class="sc-boat"><path class="sc-pole" d="M150 520V584"/><path class="sc-sail" d="M155 524L198 580H155Z"/><path class="sc-sail" d="M145 536L118 580H145Z" opacity=".8"/><path class="sc-hull" d="M106 588H206L191 608H121Z"/></g>'+
 '<ellipse class="sc-foam" cx="400" cy="716" rx="292" ry="40"/>'+
 '<path class="sc-sand2" d="M130 700Q400 612 670 700Q560 752 400 754Q240 752 130 700Z"/>'+
 '<path class="sc-sand" d="M140 690Q400 602 660 690Q560 736 400 738Q240 736 140 690Z"/>'+
 '<path class="sc-grass" d="M196 670Q400 590 604 670Q500 648 400 648Q300 648 196 670Z"/>'+
 '<circle class="sc-grass2" cx="232" cy="668" r="16"/><circle class="sc-grass" cx="254" cy="662" r="20"/><circle class="sc-grass2" cx="562" cy="666" r="14"/>'+
 '<path class="sc-pole" d="M596 664V590"/><path class="sc-flag" d="M598 592L640 605L598 619Z"/>'+
 '</svg><div class="sc-say" id="scSay"></div><div class="sc-rb">'+rumboEl()+'</div></div>';
}
function isWide(){return !!(WIDE&&WIDE.matches)}
function ensureFlow(){
 if(CHT)return;
 $("#logof").innerHTML=logo();
 var d=document.createElement("div");
 d.innerHTML='<div class="chart" id="chart"><div class="ch-rbw" id="chRbw"><div class="ch-rb">'+rumboEl()+'</div></div><div class="ch-sayw" id="chSayw" aria-live="polite"><div class="ch-say" id="chSay"></div></div></div>';
 CHT=d.firstChild;SCRB=CHT.querySelector(".rb");wireRumbo(SCRB);
 placeChart();
 if(WIDE){var f=function(){placeChart();placePP()};if(WIDE.addEventListener)WIDE.addEventListener("change",f);else if(WIDE.addListener)WIDE.addListener(f)}
 if(window.ResizeObserver)new ResizeObserver(function(){chartView(true)}).observe(CHT);else window.addEventListener("resize",function(){chartView(true)});
 $("#flBack").onclick=flowBack;
}
function placeChart(){
 if(!CHT)return;var t=isWide()?$("#flRight"):$("#flSlot");
 if(FL.step==="inicio"){if(CHT.parentNode)CHT.parentNode.removeChild(CHT);if(SCN&&SCN.parentNode)SCN.parentNode.removeChild(SCN);return}
 if(FL.step==="metas"||FL.step==="perfil"){
  if(!SCN){var d=document.createElement("div");d.innerHTML=sceneHTML();SCN=d.firstChild;SCNRB=SCN.querySelector(".rb");wireRumbo(SCNRB)}
  if(CHT.parentNode)CHT.parentNode.removeChild(CHT);
  if(SCN.parentNode!==t)t.appendChild(SCN);
  return;
 }
 if(SCN&&SCN.parentNode)SCN.parentNode.removeChild(SCN);
 if(CHT.parentNode!==t){t.appendChild(CHT);chartView(true)}
}
/* encuadre: el puerto (donde está Rumbo) cae en (fx,fy) de la carta con zoom z */
function chartView(){
 if(!CHT)return;
 var side=!isWide()&&FL.step!=="inicio";
 CHT.querySelector(".ch-sayw").classList.toggle("side",side);CHT.querySelector(".ch-say").style.maxWidth=side?"min(56vw,230px)":"";
}
function say(t,m,act){var hb=$("#flBody")&&$("#flBody").querySelector(".hb-say");if(hb&&(FL.step==="metas"||FL.step==="perfil")){if(!t)return;hb.textContent=t;if(!RM())restart(hb,"pop");var hr=$("#flBody").querySelector(".hb-rb .rb");/* v129: aquí Rumbo siempre está emocionado (nada de dudas ni caras serias) */if(hr)mood(hr,/^(think|confused|worried|sad|meh|no|idle)$/.test(m||"idle")?"joy":m,act);return}var sc=(FL.step==="metas"||FL.step==="perfil")&&SCN,b=sc?$("#scSay"):$("#chSay");if(!b)return;b.textContent=t||"";if(!RM())restart(b,"pop");mood(sc?SCNRB:SCRB,m||"idle",act)}
/* pasaporte: se llena mientras escribes */
function ppHTML(){return '<div class="pp" id="pp" aria-hidden="true"><div class="pp-h"><span>Pasaporte de exploración</span><span>Vocatlas</span></div><dl><div style="grid-column:1/-1"><dt>Nombre</dt><dd class="nm" id="ppN"></dd></div><div><dt>Grado</dt><dd id="ppG"></dd></div><div><dt>Edad</dt><dd id="ppA"></dd></div><div style="grid-column:1/-1"><dt>Estado</dt><dd id="ppE"></dd></div></dl><div class="pp-st" id="ppS">Listo<br>para<br>zarpar</div></div>'}
function ppSet(id,v){var e=$("#"+id);if(!e)return;e.textContent=v||"—";e.classList.toggle("ppe",!v)}
function ppUpd(){
 if(!PP)return;
 ppSet("ppN",S.nick);ppSet("ppG",gradoName(S.grado));
 ppSet("ppA",typeof S.edad==="number"?S.edad+" años":S.edad==="no"?"Prefiero no decirlo":"");
 ppSet("ppE",(function(){var g=(S.edoGo||[]).map(lugarN).filter(Boolean).join(", "),j=(S.edoJob||[]).map(lugarN).filter(Boolean).join(", ");return (g?"Estudiar en "+g:"")+(g&&j?" · ":"")+(j?"Trabajar en "+j:"")||edoName()})());
 var ok=nickOk(S.nick)&&!!S.grado,st=$("#ppS");
 if(st&&ok!==st.classList.contains("on")){st.classList.toggle("on",ok);if(ok)mood(SCRB,"happy","jump")}
}
function placePP(){
 if(!PP)return;
 var b=$("#flBody");b.insertBefore(PP,b.querySelector(".fl-p").nextSibling);
}
function dropPP(){if(PP&&PP.parentNode)PP.parentNode.removeChild(PP);PP=null}
function radioCard(name,val,label,on,o){
 o=o||{};
 return '<label class="rc'+(on?' on':'')+(o.cls?' '+o.cls:'')+'"><input type="radio" name="'+name+'" value="'+val+'"'+(on?' checked':'')+'>'+(o.icon?'<span class="ri">'+o.icon+'</span>':o.viz?'':'<span class="mk"></span>')+'<span class="tx">'+label+(o.sub?'<small>'+o.sub+'</small>':'')+'</span>'+(o.viz||'')+'</label>';
}
function bindRadios(root,name,cb){
 var ins=root.querySelectorAll('input[name="'+name+'"]');
 each(ins,function(inp){inp.addEventListener("change",function(){
  each(ins,function(x){x.closest(".rc,.tl-o").classList.toggle("on",x.checked)});
  if(!RM())restart(inp.closest(".rc,.tl-o"),"pop");
  cb(inp.value);
 })});
}
/* sin pantalla de inicio: al terminar la carga se entra directo a donde toca */
function startApp(dir){
 var has=hasMap(),mid=!has&&S.flow&&STEPLAB[S.flow];
 if(has){if(S.pick.length&&S.pk)enterApp(false);else openPicker(S.pick.length?"migra":"new");return}
 if(mid&&S.flow==="temas"){ensureFlow();$("#flow").classList.remove("on");$("#app").classList.remove("on");FL.fromFlow=true;$("#quiz").classList.add("on");$(".qscroll").scrollTop=0;renderQuiz();return}
 showFlow(mid?S.flow:"perfil",dir||1,"new");
}
function showFlow(step,dir,mode){
 ensureFlow();FL.mode=mode||"new";
 var fl=$("#flow"),was=fl.classList.contains("on");
 $("#quiz").classList.remove("on","leaving");$("#app").classList.remove("on","leaving");
 fl.classList.remove("leaving");fl.classList.add("on");
 goStep(step,dir||1,!was);
}
function goStep(step,dir,fresh){
 var body=$("#flBody"),foot=$("#flFoot"),fl=$("#flow");
 fl.style.setProperty("--dir",dir<0?-1:1);
 function draw(){
  dropPP();if(typeof PAS!=="undefined")PAS.drop();
  FL.step=step;fl.setAttribute("data-step",step);
  if(FL.mode==="new"&&step!=="inicio"){S.flow=step;save()}
  var v=STEPS[step]();
  body.className="fl-in";foot.className="fl-foot-in";
  body.innerHTML=v.body;foot.innerHTML=v.foot;
  each(body.children,function(c,i){c.style.setProperty("--i",i)});
  each(foot.children,function(c,i){c.style.setProperty("--i",i+2)});
  void body.offsetWidth;body.classList.add("in");foot.classList.add("in");
  var idx={perfil:0,metas:1}[step],st=$("#flSteps");
  st.hidden=idx==null||FL.mode==="edit";
  each(st.children,function(li,i){li.className=i<idx?"done":i===idx?"cur":"";if(i===idx)li.setAttribute("aria-current","step");else li.removeAttribute("aria-current")});
  $("#flBack").hidden=step==="inicio"||(step==="perfil"&&FL.mode!=="edit");
  placeChart();$("#flMain").scrollTop=0;
  chartView();
  if(v.bind)v.bind();
  clearTimeout(sayT);sayT=setTimeout(function(){say(v.say,v.mood,v.act)},fresh?T.med:T.long);
  if(!fresh){var h=body.querySelector(".fl-focus");if(h)try{h.focus({preventScroll:true})}catch(e){}}
 }
 if(fresh||RM()){draw();return}
 body.classList.add("out");foot.classList.add("out");
 setTimeout(draw,T.fast);
}
function flowBack(){
 if(FL.step==="metas")goStep("perfil",-1);
 else if(FL.step==="perfil"){if(FL.mode==="edit")flowToYo();}
}
function leaveFlow(then){
 var fl=$("#flow");
 if(RM()){fl.classList.remove("on");then();return}
 fl.classList.add("leaving");
 setTimeout(function(){fl.classList.remove("on","leaving");then()},T.med);
}
function flowToApp(){leaveFlow(enterApp)}
function flowToYo(){leaveFlow(function(){$("#app").classList.add("on");showView("yo",true)})}
function flowToQuiz(){
 S.flow="temas";save();FL.fromFlow=true;
 leaveFlow(function(){$("#quiz").classList.add("on");$(".qscroll").scrollTop=0;renderQuiz()});
}
var TLG=[["sec3","3.º","secu"],["p1","1.º","prepa"],["p2","2.º","prepa"],["p3","3.º","prepa"],["fin","Egresé","de prepa"],["uni","Uni","ya estoy"]];
function rhythmViz(g){var h='<svg class="viz" viewBox="0 0 64 22" aria-hidden="true">';for(var x=4;x<=60;x+=g)h+='<circle cx="'+x+'" cy="11" r="2.6" fill="currentColor"/>';return h+'</svg>'}

var STEPS={
 inicio:function(){
  var has=hasMap(),mid=!has&&S.flow&&STEPLAB[S.flow],done=Object.keys(S.res).length,res="";
  if(has){
   computeAff();var top=topCareer();
   res='<div class="resume"><b>'+(S.nick?'Qué bueno verte, '+esc(S.nick)+'.':'Qué bueno verte de nuevo.')+'</b><span>Llevas '+done+' de '+C.length+' carreras probadas'+(done?'. Por ahora te late más '+esc(top.name):'')+'.</span><div class="rbar"><i style="transform:scaleX('+(done/C.length).toFixed(3)+')"></i></div></div>';
  }else if(mid)res='<div class="resume"><b>'+(S.nick?'Hola otra vez, '+esc(S.nick)+'.':'Hola otra vez.')+'</b><span>Te quedaste en '+STEPLAB[S.flow]+'. Lo que llevabas sigue aquí.</span></div>';
  function dest(){
   if(has)return function(){enterApp(true)};
   if(mid&&S.flow==="temas")return function(){$("#flow").classList.remove("on");FL.fromFlow=true;$("#quiz").classList.add("on");$(".qscroll").scrollTop=0;renderQuiz()};
   return function(){goStep(mid?S.flow:"perfil",1,true)};
  }
  return {
   body:'<div class="splash"><span id="swHint" hidden></span>'+
    '<div class="gl-box" id="glBox" role="button" tabindex="0" aria-label="'+(has?'Girar la brújula y entrar a mi mapa':'Girar la brújula y entrar')+'">'+globeSVG()+'</div>'+
    '<h1 class="sp-h fl-focus" tabindex="-1"><svg class="sp-up" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>Gira la brújula hacia arriba</h1></div>',
   foot:'<button class="btn quiet sp-skip" id="iGo">'+(has?'Entrar a mi mapa':mid?'Seguir donde me quedé':'Entrar sin girar')+'</button>',
   say:"",mood:"happy",
   bind:function(){var d=dest();try{skyClouds()}catch(e){}bindGlobe(d);$("#iGo").onclick=function(){globeEnter(d)}}
  };
 },
 perfil:function(){
  var ed=FL.mode==="edit";
  return {
   body:PAS.shell(ed),
   foot:'',
   say:"",mood:"idle",
   bind:function(){PP=null;PAS.start()}
  };
 },
 metas:function(){
  var g=S.grado&&GR[S.grado]?S.grado:"otro",G=GR[g],ed=FL.mode==="edit";
  var M=(S.meta&&S.meta.g===g)?S.meta:{g:g,tipo:G.m.tipo,n:G.m.n,ritmo:G.m.ritmo,plazo:G.m.plazo};
  S.meta=M;save();
  var cmp='<svg class="cmp" viewBox="0 0 44 44" fill="none" aria-hidden="true"><circle cx="22" cy="22" r="19" stroke="currentColor" stroke-width="2.5" opacity=".5"/><g class="nd"><path d="M22 7l5 15h-10z" fill="currentColor"/><path d="M22 37l-5-15h10z" fill="currentColor" opacity=".45"/></g><circle cx="22" cy="22" r="2.5" fill="currentColor"/></svg>';
  function sub(){
   if(M.tipo==="top3")return '<fieldset class="fld" style="margin:0"><legend class="lbl">¿Para cuándo?</legend><div class="seg">'+PLAZOS.map(function(p){return radioCard("plazo",p[0],p[1],M.plazo===p[0])}).join("")+'</div></fieldset>';
   return '<fieldset class="fld" style="margin:0"><legend class="lbl">¿Cuántas carreras?</legend><div class="seg">'+NCARR.map(function(n){return radioCard("ncar",n,n+" carreras",M.n===n)}).join("")+'</div></fieldset>';
  }
  function sum(){
   var en=edoName(),t=M.tipo==="top3"?"Tener tu top 3"+(M.plazo!=="libre"?" "+plazoName(M.plazo).toLowerCase():""):"Probar "+M.n+" carreras";
   return GIC[M.tipo]+'<p><b style="color:var(--ink)">Tu meta: '+t+', '+ritmoName(M.ritmo).toLowerCase()+'.</b>'+(M.tipo==="top3"&&en?' Cuando la tengas, en Yo verás opciones para estudiar en '+esc(en)+' en cuanto estén listas.':'')+'</p>';
  }
  return {
   body:'<div class="mt">'+PAS.hero("Te armé una propuesta. ¿Qué dices?")+'<h2 class="fl-h fl-focus" tabindex="-1">'+(S.nick?'Tu meta, '+esc(S.nick):'Tu meta')+'</h2><p class="fl-p">Te propongo esto '+G.por+'. Ajústalo como quieras.</p>'+
    '<div class="sug">'+cmp+'<div class="eyebrow">Meta sugerida</div><h3>'+G.t+'</h3><p>'+G.w+'</p></div>'+
    '<fieldset class="fld"><legend class="lbl">¿A qué ritmo quieres ir?</legend><div class="rstack">'+RITMOS.map(function(r){return radioCard("ritmo",r[0],r[1],M.ritmo===r[0],{icon:RIC[r[0]],sub:r[2]})}).join("")+'</div></fieldset>'+
    '<fieldset class="fld"><legend class="lbl">¿Qué quieres lograr?</legend><div class="rstack">'+radioCard("tipo","n","Probar cierto número de carreras",M.tipo==="n",{icon:GIC.n,sub:"Tú eliges cuántas"})+radioCard("tipo","top3","Tener mi top 3",M.tipo==="top3",{icon:GIC.top3,sub:"Las 3 que más te laten, para compararlas"})+'</div><div class="sub-q" id="mSub">'+sub()+'</div></fieldset>'+
    '<div class="privnote goal" id="mSum" aria-live="polite">'+sum()+'</div></div>',
   foot:'<button class="btn primary wide" id="mGo">'+(ed?'Guardar cambios':'Guardar mi meta')+IC.arrow+'</button>',
   say:"Te armé una propuesta. ¿Qué dices?",mood:"think",act:"look",
   bind:function(){
    var body=$("#flBody");PAS.wire();
    function upd(){S.meta=M;save();var sm=$("#mSum");sm.innerHTML=sum();FX.bump(sm,"mt-flip")}
    /* al elegir: la opción da un saltito y el teléfono vibra poquito (el confeti se guarda para el sello de la meta) */
    function cheer(name){var c=body.querySelector('input[name="'+name+'"]:checked');c=c&&c.closest(".rc");if(c){FX.bump(c.querySelector(".ri")||c);FX.buzz(8)}}
    function bindSub(){
     bindRadios($("#mSub"),"plazo",function(v){M.plazo=v;upd();cheer("plazo")});
     bindRadios($("#mSub"),"ncar",function(v){M.n=+v;upd();cheer("ncar")});
    }
    bindRadios(body,"ritmo",function(v){M.ritmo=v;upd();cheer("ritmo");say(RMSG[v],"happy","tilt")});
    bindRadios(body,"tipo",function(v){M.tipo=v;$("#mSub").innerHTML=sub();bindSub();upd();cheer("tipo");say(v==="top3"?"Un top 3 claro vale oro.":"Cada carrera que pruebes suma.","happy")});
    bindSub();
    $("#mGo").onclick=function(){
     var go=$("#mGo");if(go.getAttribute("aria-busy")==="true")return;go.setAttribute("aria-busy","true");
     S.meta=M;save();
     /* sello «Meta fijada» sobre el resumen, confeti y luego sigue */
     var sm=$("#mSum"),st=document.createElement("span");st.className="mt-stamp";st.setAttribute("aria-hidden","true");st.innerHTML="<b>Meta</b><b>fijada</b>";sm.appendChild(st);
     sm.scrollIntoView({block:"center",behavior:RM()?"auto":"smooth"});
     setTimeout(function(){st.classList.add("on");setTimeout(function(){FX.burst(st,["#2E9E62","#F6B53D","#FFFFFF","#2F80ED"],30,1.3);FX.rain(FX.PARTY,70);FX.buzz([25,40,25,40,40]);sfx("win")},RM()?0:240)},RM()?0:250);
     say(ed?"¡Listo, cambios guardados!":"¡Anotado! Ahora sí, a zarpar.","happy","jump");
     setTimeout(function(){if(ed){toast("Listo, guardamos tus cambios");flowToYo()}else flowToQuiz()},RM()?0:1700);
    };
   }
  };
 }
};

/* carga: progreso real (fuentes, carta y, para quien regresa, el mapa); Rumbo camina sobre la barra */
function boot(){
 if(typeof migrateLessons==="function")migrateLessons();
 if(location.hash==="#kit"||location.hash==="#art"||location.hash==="#rumbo"||location.hash==="#din"){var b0=document.getElementById("boot");if(b0)b0.style.display="none";if(location.hash==="#art")renderArt();else if(location.hash==="#rumbo")renderRumbo();else if(location.hash==="#din")renderDin();else renderKit();return}
 var ret=false,bt=$("#boot"),trail=$("#btTrail"),sayEl=$("#btSay");
 /* la V de la carga: si a 1 s el mapa no está listo, las manecillas se quedan girando como aguja de brújula (y todo lo demás
    se detiene ahí); al estar listo frenan con suavidad hasta formar la V, sale la palabra y se va la pantalla */
 BTV.t=setTimeout(function(){if(!BTV.go&&!RM()){BTV.held=performance.now();bt.classList.add("bt-hold")}},Math.max(0,950-performance.now()));
 var now=function(){return window.performance?performance.now():Date.now()};
 var total=0,fin=0,ended=false,shownAt=ret?0:now(),phr=0,timer=0;
 var PH=["Trazando tu atlas","Cada carrera es una isla","Probar quita dudas","Lo que te gusta es una pista"];
 $("#logob").innerHTML=logo();
 setTimeout(function(){var r0=bt.querySelector(".rb");if(r0&&!ended)r0.classList.remove("walk")},RM()?0:760);
 /* paradas del trazo: un sello por área, puesto sobre la ruta; aparece cuando el trazo llega a él */
 var stops=[],route=$("#btRoute"),SG=$("#btStops"),GL={salud:"M0 -5V5M-5 0H5",ing:"M-5 4.5H5M-3.5 4.5V-1L0 -5L3.5 -1V4.5",tec:"M-2.5 -4L-6 0L-2.5 4M2.5 -4L6 0L2.5 4",neg:"M-5 5V1M0 5V-5M5 5V-2",arte:"M-5 5.4C-5 2.6 -2.6 2 -1.6 3C-.4 4.2 -1.4 6 -5 5.4ZM-.6 2.2L5.4 -5"};
 try{var RL=route.getTotalLength();AREA_ORDER_FLOW.forEach(function(a,i){var f=.14+i*.17,q=route.getPointAtLength(RL*f),g=document.createElementNS(NS,"g");g.setAttribute("class","bt-stop");g.setAttribute("transform","translate("+q.x.toFixed(1)+" "+q.y.toFixed(1)+")");
   g.innerHTML='<g class="bt-pop"><circle r="13" fill="'+AREA_COL_FLOW[a]+'" stroke="var(--bg)" stroke-width="3"/><path d="'+GL[a]+'" fill="none" stroke="#FFFBF2" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>';SG.appendChild(g);stops.push([f,g])})}catch(e){}
 var pin=bt.querySelector(".bt-pin"),pk=-1;
 function setP(){var k=total?fin/total:0,n=0;bt.style.setProperty("--p",k.toFixed(3));trail.setAttribute("aria-valuenow",Math.round(k*100));
  stops.forEach(function(q){if(k>=q[0]&&!q[1].classList.contains("on")){q[1].style.setProperty("--i",n++);q[1].classList.add("on")}});
  if(k>=1&&pin){pin.style.setProperty("--i",n);pin.classList.add("on")}}
 function task(){total++;var d=false;return function(){if(d)return;d=true;fin++;setP();if(fin===total)setTimeout(finish,(RM()||!shownAt)?0:T.med)}}
 function rot(){timer=setInterval(function(){sayEl.classList.add("swap");setTimeout(function(){phr=(phr+1)%PH.length;sayEl.textContent=PH[phr];sayEl.classList.remove("swap")},T.med)},2100)}
 if(ret)setTimeout(function(){if(!ended){bt.classList.add("show");shownAt=now();rot()}},220);else rot();
 var Wt=[450,600,700,780],fontT=Wt.map(function(){return task()}),sceneT=task(),mapT=(ret&&hasMap()&&S.pick.length&&S.pk)?task():null,after=false;
 function afterFonts(){
  if(after)return;after=true;fontT.forEach(function(f){f()});
  /* el trabajo pesado (escena y mapa) espera a que termine la animación del logo (~2.8 s desde que abrió la página),
     para no robarle cuadros; la pantalla de carga dura al menos 3.5 s de todos modos */
  var hold=0;/* v183: lo pesado arranca ya (la animación del logo la mueve la tarjeta gráfica); antes esperaba 2.8 s */
  setTimeout(function(){requestAnimationFrame(function(){
   ensureFlow();sceneT();
   if(mapT)requestAnimationFrame(function(){try{prebuildMap()}catch(e){MAPSIG=null}mapT()});
  })},hold);
 }
 try{
  if(document.fonts&&document.fonts.load){
   Promise.all(Wt.map(function(w,i){return document.fonts.load(w+' 16px "Nunito"').then(fontT[i],fontT[i])})).then(afterFonts,afterFonts);
   setTimeout(afterFonts,2500);
  }else afterFonts();
 }catch(e){afterFonts()}
 function finish(){
  if(ended)return;ended=true;clearInterval(timer);
  var rb=bt.querySelector(".rb");if(rb&&shownAt){rb.classList.remove("walk");mood(rb,"happy","wave")}
  /* el mapa se arma detrás de la pantalla de carga; la V sigue girando hasta que el mapa y sus nubes están listos,
     entonces termina su animación, la pantalla se va y la neblina se abre enseguida */
  startApp(1);
  if(!shownAt){bt.style.display="none";INTRO.done();return}
  if(!$("#app").classList.contains("on"))INTRO.done();
  INTRO.wait(function(){BTV.release(function(){
   bt.classList.add("out");setTimeout(function(){bt.style.display="none"},T.med+60)})},7000);
 }
}
var BTV={t:0,go:false,held:0,
 release:function(cb){if(BTV.go)return;BTV.go=true;clearTimeout(BTV.t);var bt=document.getElementById("boot"),now=performance.now();
  if(!BTV.held){setTimeout(cb,RM()?0:Math.max(150,1750-now));return}
  var hs=bt.querySelectorAll(".bt4-hl,.bt4-hr"),ang=[].map.call(hs,function(h){return parseFloat(getComputedStyle(h).rotate)||0});
  bt.classList.remove("bt-hold");
  [].forEach.call(hs,function(h,i){try{h.animate([{rotate:ang[i]+"deg"},{rotate:(Math.ceil(ang[i]/360)*360+360)+"deg"}],{duration:650,easing:"cubic-bezier(.15,.6,.3,1)"})}catch(e){}});
  /* desde 1 s, lo que falta de la animación (la V se forma y sale la palabra) dura unos 1.75 s */
  setTimeout(cb,900)}};
$("#qback").onclick=function(){
 var q=$("#quiz");
 if(hasMap()&&!FL.fromFlow){q.classList.remove("on");$("#app").classList.add("on");return}
 q.classList.remove("on");showFlow("metas",-1,"new");
};

/* ---------- arranque ---------- */
/* los degradados compartidos van primero en la página: si la primera copia quedara dentro de una pantalla oculta, los dibujos que los usan se verían sin brillo */
try{if(document.body)isoDefs();else document.addEventListener("DOMContentLoaded",isoDefs)}catch(e){}
function fontsReady(cb){
 var fired=false;function go(){if(!fired){fired=true;requestAnimationFrame(cb)}}
 try{
  if(document.fonts&&document.fonts.load){
   Promise.all([document.fonts.load('650 13px "Nunito"'),document.fonts.load('700 12px "Nunito"')]).then(go,go);
   setTimeout(go,1500);return;
  }
 }catch(e){}
 go();
}
function enterApp(fromDive,emerge){
 if(!enterApp.pw){enterApp.pw=1;prewarm()}
 var a=$("#app"),mw=$("#mapwrap"),sk=$("#mapskel"),pre=!!MAPSIG&&MAPSIG===mapSig();
 if(!S.pick.length){openPicker("new");return}
 S.pick=S.pick.filter(function(id){return byId[id]});
 MAPSIG=null;FL.fromFlow=false;
 if(S.flow){S.flow=null;save()}
 $("#quiz").classList.remove("on");$("#flow").classList.remove("on","leaving");
 if(fromDive&&!RM())restart(a,"dived");
 a.classList.remove("leaving");a.classList.add("on");
 if(!RM())restart(a,"enter");
 computeAff();updateHud(false);
 stopWalk();if(!pre){RB.at=(S.at&&picked(S.at))?S.at:bestStart();RB.el=null}
 curView="map";showView("map",true);
 if(!pre){$("#world").innerHTML="";$("#mlayer").innerHTML="";labels=[]}
 mw.classList.remove("mreveal");box.classList.remove("mreveal");
 sk.style.display=emerge?"none":"";sk.classList.remove("gone");
 var hintOn=!emerge&&!hintSeen();$("#hint").classList.toggle("hide",!hintOn);
 /* el aviso de cómo moverse sale solo la primera vez: se va solo a los pocos segundos y ya no regresa */
 if(hintOn){try{localStorage.setItem("vocatlas_hint","1")}catch(e){}clearTimeout(hideHint.t);hideHint.t=setTimeout(hideHint,9000)}
 fontsReady(function(){
  if(!pre)buildMap();refreshMap();centerStart();idleLook();ambSync();
  if(emerge){INTRO.done();emergeMap()}else camIntro();
  if(emerge)return;
  void mw.getBoundingClientRect();mw.classList.add("mreveal");box.classList.add("mreveal");
  sk.classList.add("gone");
  setTimeout(function(){sk.style.display="none"},T.med);
  setTimeout(function(){mw.classList.remove("mreveal");box.classList.remove("mreveal");a.classList.remove("enter")},1600);
 });
}
/* el agua somera se pinta en canvas: si cambia el modo claro/oscuro, se vuelve a armar el mapa */
var DMQ={get matches(){return TEMA.dark()}};
function themeChanged(){if($("#app").classList.contains("on")&&!RB.plan){buildMap();refreshMap();commit();apply()}}
if(TEMA.mq&&TEMA.mq.addEventListener)TEMA.mq.addEventListener("change",function(){if(TEMA.get()==="auto")themeChanged()});

/*@iso-js*/
/*@iso-js-fin*/
/* ================= sistema de diseño: iconos, sonidos y catálogo #kit ================= */
/* iconos propios: cuadrícula de 24, trazo 2, puntas y uniones redondas; las versiones rellenas llevan los cortes en --ico-cut */
var ICO={
 play:'<path d="M8 5.5v13l10-6.5Z" fill="currentColor"/>',
 bolt:'<path d="M13 3 5 13.5h6L10 21l8-10.5h-6Z" fill="currentColor"/>',
 refresh:'<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
 map:'<path d="M9 4.5 3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5 9 4.5Z"/><path d="M9 4.5v13M15 6.5v13"/>',
 mapF:'<path d="M9 4.5 3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5 9 4.5Z" fill="currentColor"/><path d="M9 5v12M15 7v12" stroke="var(--ico-cut)"/>',
 bulb:'<path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.1v.6h5v-.6c0-.8.4-1.6 1.1-2.1A6 6 0 0 0 12 3Z"/><path d="M9.5 20h5"/>',
 bulbF:'<path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.1v.6h5v-.6c0-.8.4-1.6 1.1-2.1A6 6 0 0 0 12 3Z" fill="currentColor"/><path d="M9.5 20h5"/><path d="M12 13v-3" stroke="var(--ico-cut)"/>',
 compass:'<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
 compassF:'<circle cx="12" cy="12" r="8.5" fill="currentColor"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" fill="var(--ico-cut)" stroke="var(--ico-cut)"/>',
 user:'<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5"/>',
 userF:'<circle cx="12" cy="8.5" r="4" fill="currentColor"/><path d="M4.5 20c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5Z" fill="currentColor"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
 x:'<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
 next:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 cols:'<rect x="4" y="5" width="6.5" height="14" rx="2"/><rect x="13.5" y="5" width="6.5" height="14" rx="2"/>',
 minus:'<path d="M5 12h14"/>',
 info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
 alert:'<path d="M10.3 4.6 3.2 17a2 2 0 0 0 1.7 3h14.2a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0Z"/><path d="M12 10v3.5M12 16.5h.01"/>',
 star:'<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z"/>',
 starF:'<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z" fill="currentColor"/>',
 flag:'<path d="M5.5 20.5v-16M5.5 4.5h11l-2.5 4 2.5 4h-11"/>',
 lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
 sound:'<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4v-5Z"/><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10"/>',
 mute:'<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4v-5Z"/><path d="m16 10 4 4M20 10l-4 4"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 heart:'<path d="M12 19.5s-7-4.3-7-9.6A3.9 3.9 0 0 1 12 7.6a3.9 3.9 0 0 1 7 2.3c0 5.3-7 9.6-7 9.6Z"/>',
 code:'<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5.5l-3 13"/>',
 flask:'<path d="M9.5 3.5h5M10.5 3.5v6L5.2 18.2A1.6 1.6 0 0 0 6.6 20.5h10.8a1.6 1.6 0 0 0 1.4-2.3L13.5 9.5v-6"/><path d="M7.6 15h8.8"/>',
 pulse:'<path d="M3.5 12h4l2-5 4 10 2-5h5"/>',
 wrench:'<path d="M14.8 4a4.5 4.5 0 0 0-4.2 6L4.6 16a2.1 2.1 0 0 0 3 3l6-6a4.5 4.5 0 0 0 6-4.2l-2.8 2.7-2.6-.6-.6-2.6L16.4 4.3a4.5 4.5 0 0 0-1.6-.3Z"/>',
 chart:'<path d="M4 20h16M7 16.5v-4M12 16.5V7.5M17 16.5v-6.5"/>',
 scale:'<path d="M12 4v16M8 20h8M5 7.5h14"/><path d="m5 7.5-2.5 6a2.5 2.5 0 0 0 5 0L5 7.5ZM19 7.5l-2.5 6a2.5 2.5 0 0 0 5 0L19 7.5Z"/>',
 leaf:'<path d="M5 19c0-7.5 4.5-12.5 14-14 0 9.5-5 14-12.5 14H5Z"/><path d="m5 19 7.5-7.5"/>',
 palette:'<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.9-1 1.5-2.1-.5-1.3.3-2.4 1.7-2.4h2.8a2.5 2.5 0 0 0 2.5-2.5c0-5.5-3.8-10-8.5-10Z"/><path d="M8 11h.01M11.5 7.5h.01M15.5 9h.01"/>',
 book:'<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5v-13ZM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5v-13Z"/>',
 camera:'<path d="M4 8.5h3l1.5-2.5h7L17 8.5h3v11H4v-11Z"/><circle cx="12" cy="13.5" r="3.5"/>',
 music:'<path d="M9 17.5V5.5l10-2v12"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
 rocket:'<path d="M12 15.5 8.5 12c1.6-4.6 5-7.6 11-8.5-.9 6-3.9 9.4-8.5 11h1Z"/><path d="M8.5 12 5 12.5 3.5 16l3.5-.5M12 15.5l-.5 3.5-3.5 1.5.5-3.5"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
 moon:'<path d="M20 14.2A8.2 8.2 0 0 1 9.8 4 8.2 8.2 0 1 0 20 14.2Z"/>',
 globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.5 3.5 5.3 3.5 8.5s-1.1 6-3.5 8.5c-2.4-2.5-3.5-5.3-3.5-8.5s1.1-6 3.5-8.5Z"/>'
};
var ICO_FILL={mapF:1,bulbF:1,compassF:1,userF:1,starF:1};
function ico(n,cls){return '<svg class="ui-ico'+(cls?" "+cls:"")+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICO[n]+"</svg>"}

/* sonidos breves con WebAudio: apagados de forma predeterminada */
var SFX={on:true,ctx:null,bus:null,noise:null,last:0,said:0};
/* el sonido viene encendido; quien lo apagó (vocatlas_sfx = "0") lo sigue teniendo apagado */
try{SFX.on=localStorage.getItem("vocatlas_sfx")!=="0"}catch(e){}
function sfxSet(v){SFX.on=!!v;try{localStorage.setItem("vocatlas_sfx",v?"1":"0")}catch(e){}}
/* sonidos grabados de verdad (media/sfx, armados con tools/sonidos-kenney.py desde los paquetes CC0 de Kenney): madera, pestillo, tela, papel,
   monedas, cristal y cuerdas en pizzicato. Antes eran campanitas sintetizadas y sonaban a computadora. Se cargan con el primer toque
   y se tocan con WebAudio: volumen propio por sonido y tono variable (p) para que una calificación más alta o una racha más
   larga suene más aguda. Si un sonido aún no llega, simplemente no suena. */
/* v129: sonidos ligeros (Interface Sounds de Kenney, tools/sonidos-ligeros.py); book, whoosh y shine son los de antes */
var SFXV={tap:.3,tab:.3,go:.36,back:.32,sel:.34,open:.32,off:.38,toggle:.42,tick:.2,pop:.36,coin:.4,ok:.36,win:.44,shine:.28,up:.38,swipe:.26,whoosh:.32,no:.36,err:.46,stamp:.5,book:.5,note:.4,drag:.22,
 /* v155: un sonido propio para cada momento (tools/sonidos-momentos.py); «ok» ya solo significa «acertaste» */
 isla:.4,hunde:.38,candado:.42,llave:.4,puerta:.4,cofre:.42,leccion:.36,parada:.38,casi:.4,aprobado:.44,carrera:.44,traje:.38,dia:.34,noche:.38,premium:.42,guarda:.36,aviso:.38};
/* v154: un sonido fijo por tipo de control (tools/sonidos-instrumentos.py: marimba, xilófono y vibráfono grabados). SFXN queda
   por si algún día un sonido vuelve a tener versiones (k-1, k-2…) */
var SFXN={/*@sfxn*/};
function sfxCtx(){var C=SFX.ctx;if(!C){var AC=window.AudioContext||window.webkitAudioContext;try{C=SFX.ctx=new AC({latencyHint:"interactive"})}catch(e){C=SFX.ctx=new AC()}var m=C.createGain();m.gain.value=.9;m.connect(C.destination);SFX.bus=m;SFX.buf={};SFX.load()}
 if(C.state==="suspended")try{C.resume()}catch(e){}return C}
SFX.load=function(){if(SFX.loading)return;SFX.loading=1;var L=[];Object.keys(SFXV).forEach(function(k){for(var j=0;j<(SFXN[k]||1);j++)L.push(j?k+"-"+j:k)});var uno=function(k){
 fetch("media/sfx/"+k+".m4a").then(function(r){return r.ok?r.arrayBuffer():null}).then(function(ab){if(!ab)return;
  /* v130: se mide dónde empieza a sonar de verdad (sin el silencio del principio) para arrancar justo ahí */
  var done=function(b){try{var d=b.getChannelData(0),pk=0,i;for(i=0;i<d.length;i++)if(Math.abs(d[i])>pk)pk=Math.abs(d[i]);for(i=0;i<d.length&&Math.abs(d[i])<pk*.06;i++);SFX.off=SFX.off||{};SFX.off[k]=Math.max(0,i/b.sampleRate-.003)}catch(e){}SFX.buf[k]=b},p=SFX.ctx.decodeAudioData(ab,done,function(){});if(p&&p.then)p.then(done,function(){})}).catch(function(){})};
 /* v155: primero los botones y las respuestas; los de momentos, segundo y medio después, para no estorbar con datos lentos */
 var mom=Object.keys(SFXV).indexOf("isla");L.forEach(function(k,i){if(i<mom)uno(k);else setTimeout(function(){uno(k)},1500)})};
/* con el primer toque se abre el audio y se cargan los sonidos (los navegadores no dejan sonar nada antes) */
document.addEventListener("pointerdown",function f(){document.removeEventListener("pointerdown",f,true);if(SFX.on)try{sfxCtx()}catch(e){}},true);
function sfxPlay(k0,rate,vol,at){var C=SFX.ctx,k=k0,n=SFXN[k0]||1;
 if(n>1){SFX.lastV=SFX.lastV||{};var j=Math.floor(Math.random()*(n-1));if(j>=(SFX.lastV[k0]||0))j++;var ok=[];for(var q=0;q<n;q++)if(SFX.buf[q?k0+"-"+q:k0])ok.push(q);if(ok.length){if(ok.indexOf(j)<0)j=ok[Math.floor(Math.random()*ok.length)];SFX.lastV[k0]=j;k=j?k0+"-"+j:k0}}
 var b=SFX.buf&&SFX.buf[k];if(!b)return;var s=C.createBufferSource(),g=C.createGain();s.buffer=b;s.playbackRate.value=rate||1;g.gain.value=(SFXV[k0]||.5)*(vol||1);s.connect(g);g.connect(SFX.bus);var o=SFX.off&&SFX.off[k]||0;if(at)s.start(C.currentTime+at,o);else s.start(0,o)}
function sfx(k,o){
 if(!SFX.on)return;SFX.said=performance.now();o=o||{};
 try{sfxCtx();var p=o.p||1;
  if(k==="win"){sfxPlay("win",1);return}
  if(k==="up"){sfxPlay("up",1);return}
  if(k==="whoosh"){sfxPlay("whoosh",1);return}
  if(k==="coin"){sfxPlay("coin",.9+(p-1)*.5);return}
  sfxPlay(k,p);
 }catch(e){}
}
/* v129: los controles que se arrastran (barras de rango) suenan distinto: una muesca cuyo tono sube con el valor */
document.addEventListener("input",function(e){var t=e.target;if(!t||t.type!=="range")return;var v=+t.value,mn=+t.min||0,mx=+t.max||100,now=performance.now();
 if(t.__sv===v||now-(t.__st||0)<40)return;t.__sv=v;t.__st=now;sfx("drag",{p:.8+.7*(mx>mn?(v-mn)/(mx-mn):.5)})},true);
/* cada botón suena al tocarlo (un clic suave). Si el botón ya hace su propio sonido en ese mismo toque, el clic se calla */
/* v130: antes el clic esperaba un setTimeout, que corre DESPUÉS de que la app dibuja la pantalla nueva (a veces 100–300 ms):
   por eso se oía tarde. Ahora se decide al terminar el mismo clic (escucha en fase de burbuja de window, que va después de los onclick). */
/* v154: cada tipo de botón suena siempre igual y distinto de los demás: pestañas, avanzar, cerrar/volver, elegir una opción,
   abrir una carta, prender/apagar y el botón común */
function sfxKind(b){
 if(b.closest("#nav"))return "tab";
 if(b.matches(".ui-seg button,.ui-switch,[aria-pressed],[role=switch]")){var on=b.getAttribute("aria-pressed")||b.getAttribute("aria-checked");return on==="false"?"off":"toggle"}
 var lb=(b.getAttribute("aria-label")||b.textContent||"").trim().toLowerCase();
 if(b.matches(".at-x,.su-x,.rk-x,.i3-close,.back,[class*=-back],[data-close]")||/^(cerrar|volver|atrás|regresar|cancelar|ahora no|saltar)/.test(lb))return "back";
 if(b.matches(".ui-chip,[role=radio],[role=option],[role=tab],.ui-seg button"))return "sel";
 if(b.matches(".nx2-go,.pb-go,.pb2-hero,.pb-c,[class$=-go],[class*='-go '],.ui-btn:not(.is-sec):not(.is-ghost)")||/^(empezar|continuar|siguiente|probar|listo|comenzar|hacer|seguir|¡)/.test(lb))return "go";
 if(b.matches(".at-cc,.at-tile,.ui-card,[class*=-card],[class*=-tile],.cb-obj,.cb-rk,.cb-gear,.lg-car"))return "open";
 return "tap"}
(function(){var t0=0,B=null;
 document.addEventListener("click",function(e){B=e.target&&e.target.closest&&e.target.closest("button,[role=button],a.ui-btn,summary,.ui-chip");t0=performance.now();
  if(B&&(B.disabled||B.hasAttribute("data-nosfx")))B=null},true);
 window.addEventListener("click",function(){var b=B;B=null;if(!b||SFX.said>=t0)return;sfx(sfxKind(b))});
 /* si algún onclick corta la burbuja, se toca igual en cuanto se libere el hilo */
 document.addEventListener("click",function(){var b=B,t=t0;if(b)setTimeout(function(){if(B===b&&SFX.said<t){B=null;sfx(sfxKind(b))}},0)},true)})();

/* capas reutilizables: modal, hoja, aviso y retroalimentación. El foco automático solo si se usa teclado */
var KBD=false;
document.addEventListener("keydown",function(e){if(e.key==="Tab")KBD=true},true);
document.addEventListener("pointerdown",function(){KBD=false},true);
function uiFocus(el){if(el&&KBD)el.focus({preventScroll:true})}
function uiLayer(el,scrim,onClose){
 var sc=null;
 if(scrim){sc=document.createElement("div");sc.className="ui-scrim";document.body.appendChild(sc);sc.onclick=close}
 document.body.appendChild(el);void el.offsetWidth;el.classList.add("on");if(sc)sc.classList.add("on");
 function key(e){if(e.key==="Escape")close()}
 document.addEventListener("keydown",key);
 var nv=/\b(ui-toast|ui-fb)\b/.test(el.className)?null:NAV.push("capa",close,el);
 function close(){if(nv)NAV.drop(nv);document.removeEventListener("keydown",key);el.classList.remove("on");if(sc)sc.classList.remove("on");setTimeout(function(){el.remove();if(sc)sc.remove();if(onClose)onClose()},RM()?0:300)}
 return close;
}
function uiToast(text,m){
 var el=document.createElement("div");el.className="ui-toast";el.setAttribute("role","status");el.innerHTML=rumboEl()+"<span>"+esc(text)+"</span>";
 el.querySelector(".rb").setAttribute("data-mood",m||"happy");
 var close=uiLayer(el,false);setTimeout(close,2600);
}
function uiFeedback(ok,title,text,btn,done){
 var el=document.createElement("div");el.className="ui-fb "+(ok?"is-ok":"is-err");el.setAttribute("role","alert");
 el.innerHTML='<div class="in">'+rumboEl(ok?"cheer":"")+'<h3>'+ico(ok?"check":"heart")+esc(title)+'</h3><p>'+esc(text)+'</p><button class="ui-btn is-block '+(ok?"is-ok":"is-danger")+'">'+esc(btn)+'</button></div>';
 el.querySelector(".rb").setAttribute("data-mood",ok?"happy":"sad");
 sfx(ok?"ok":"err");
 var close=uiLayer(el,false,done);el.querySelector(".ui-btn").onclick=function(){sfx("tap");close()};
 setTimeout(function(){uiFocus(el.querySelector(".ui-btn"))},50);
 return close;
}

/* ---------- catálogo ---------- */
function renderKit(){
 document.documentElement.classList.add("kit-on");
 var old=$("#kit");if(old)old.remove();
 var k=document.createElement("div");k.id="kit";
 var cs=getComputedStyle(document.documentElement);
 function v(n){return cs.getPropertyValue(n).trim()}
 function lum(h){var r=parseInt(h.substr(1,2),16),g=parseInt(h.substr(3,2),16),b=parseInt(h.substr(5,2),16);return (.299*r+.587*g+.114*b)/255}
 var PAL=[["crema","Crema","F6EFE2",2],["tinta","Azul verdoso","14323F",9],["terra","Terracota","E8603C",6],["mostaza","Mostaza","F2B544",4],["salvia","Salvia","7FB59A",5],["cielo","Cielo","8FC9E8",4],["niebla","Gris azulado","DDE5EA",2],["rojo","Frambuesa (error)","C8364E",7]];
 var pal=PAL.map(function(p){
  var cells="";for(var i=1;i<=9;i++){var c=v("--"+p[0]+"-"+i+"00");cells+='<i class="'+(lum(c)<.55?"dk":"")+(i===p[3]?" base":"")+'" style="background:'+c+'">'+i+'00<br>'+c.slice(1)+'</i>'}
  return '<div class="k-cell"><div class="k-lbl">'+p[1]+' · base #'+p[2]+' en '+p[3]+'00</div><div class="k-scale">'+cells+'</div></div>'}).join("");
 var sem=[["Acierto","--c-ok-bg","--c-ok-ink","Respuesta correcta, logros"],["Error","--c-err-bg","--c-err-ink","Errores, acciones que borran"],["Aviso","--c-warn-bg","--c-warn-ink","Algo que conviene revisar"],["Información","--c-info-bg","--c-info-ink","Ayudas y pistas"],["Acción principal","--c-primary","--c-on-primary","Un solo botón por pantalla"],["Selección","--c-sel","--c-sel-ink","Lo que elegiste"]].map(function(s){return '<div style="background:var('+s[1]+');color:var('+s[2]+')">'+s[0]+'<small>'+s[3]+'</small></div>'}).join("");
 var type=[["4xl · 48",48,700,"Vocatlas"],["3xl · 38",38,700,"Tu mapa de carreras"],["2xl · 30",30,700,"Prueba una isla"],["xl · 24",24,600,"¿Qué harías primero?"],["lg · 20",20,600,"Ingeniería Civil"],["md · 17",17,500,"Diseñas puentes, presas y caminos."],["sm · 15",15,400,"Cada reto dura uno o dos minutos."],["xs · 13",13,600,"3 de 20 probadas"]].map(function(t){return '<div><small>'+t[0]+' · '+t[2]+'</small><span style="font:'+t[2]+" "+t[1]+'px/1.15 var(--ff)">'+t[3]+'</span></div>'}).join("");
 var space=[1,2,3,4,5,6,8,10,12,16].map(function(n){return '<div><span style="width:56px">sp-'+n+' · '+n*4+'</span><b style="width:'+n*4+'px"></b></div>'}).join("");
 var radii=[["r-1",8],["r-2",12],["r-3",16],["r-4",20],["r-5",28],["full",999]].map(function(r){return '<div style="border-radius:'+Math.min(r[1],36)+'px">'+r[0]+'<br>'+(r[1]>99?"pastilla":r[1])+'</div>'}).join("");
 var icons=Object.keys(ICO).map(function(n){return '<div>'+ico(n,"is-lg")+n+'</div>'}).join("");
 var RBS=[["Reposo","idle","float","Carga e inicio"],["Hablando","talk","float","Cuando te explica algo"],["Pensando","think","","Mientras elige una pista"],["Contento","happy","float","Al entrar a una isla"],["Animando","wow","cheer","Antes de un reto"],["Celebrando","happy","dance","Al terminar un reto"],["Caminando","idle","walk","En el mapa y la carga"],["Triste con aliento","sad","","Error en un reto"]];
 var rbs=RBS.map(function(r){return '<div><span class="rbslot" data-m="'+r[1]+'" data-c="'+r[2]+'"></span>'+r[0]+'<small>'+r[3]+'</small></div>'}).join("");
 var TOP=[["salud","Salud","pulse","#3F9C7A"],["ing","Ingeniería","wrench","#1E9AAE"],["tec","Tecnología","code","#3F7DA6"],["neg","Negocios","chart","#C99A2E"],["arte","Arte","palette","#9E86BF"],["cien","Ciencias","flask","#3F7DA6"],["der","Leyes","scale","#C99A2E"],["amb","Ambiente","leaf","#3F9C7A"]];
 var chips=TOP.map(function(t,i){return '<button class="ui-chip" aria-pressed="'+(i===1||i===2)+'" style="--chip:'+t[3]+'">'+ico(t[2])+t[1]+'</button>'}).join("");
 function tabs(cur){return '<div class="ui-tabs" role="navigation" aria-label="Secciones">'+[["map","Mapa"],["bulb","Probar"],["compass","Claridad"],["user","Yo"]].map(function(t,i){return '<button class="ui-tab"'+(i===cur?' aria-current="page"':"")+'>'+ico(t[0],"o")+ico(t[0]+"F","f")+t[1]+'</button>'}).join("")+'</div>'}

 k.innerHTML=
 '<header class="k-head ui-top">'+NAV.btn("back","kBack","Salir del catálogo")+'<span class="ttl">Catálogo de Vocatlas</span><button class="ui-iconbtn" id="kSnd" aria-label="Sonidos">'+ico(SFX.on?"sound":"mute")+'</button></header>'+
 '<div class="k-wrap">'+
 '<div class="k-intro"><h1>Sistema de diseño</h1><p>Tokens, iconos, Rumbo y componentes con todos sus estados. Todo sale de las variables de <code>:root</code>; nada usa valores sueltos. Cambia el modo claro u oscuro del sistema para ver los dos.</p></div>'+

 '<section><h2>Color</h2><p class="k-sub">Nueve tonos por color, derivados en OKLCH para que los pasos se vean parejos. El cuadro marcado es tu color base. La terracota es solo para la acción principal; el error usa frambuesa para no confundirse con ella.</p><div class="k-grid">'+pal+'</div><h3 class="k-lbl" style="margin:24px 0 12px">Roles semánticos</h3><div class="k-sem">'+sem+'</div></section>'+

 '<section><h2>Tipografía</h2><p class="k-sub">Títulos y botones en Outfit (geométrica, pesos 500 a 800); el texto corrido en Nunito. Títulos en 600–700, texto corrido en 400–500.</p><div class="k-type">'+type+'</div></section>'+

 '<section><h2>Espaciado y radios</h2><p class="k-sub">Todo se mide en múltiplos de 4 px.</p><div class="k-grid"><div class="k-space">'+space+'</div><div class="k-radii">'+radii+'</div></div></section>'+

 '<section><h2>Iconos</h2><p class="k-sub">Set propio sobre cuadrícula de 24 px con trazo de 2 px, puntas redondas. Los de la barra inferior tienen versión rellena para el estado activo.</p><div class="k-icons">'+icons+'</div></section>'+

 '<section><h2>Rumbo</h2><p class="k-sub">La mascota en capas SVG. Cada estado tiene un momento fijo en la app.</p><div class="k-rb">'+rbs+'</div></section>'+

 '<section><h2>Botones</h2><p class="k-sub">Borde inferior sólido que da volumen y se hunde al tocar. Un solo primario por pantalla. El desactivado se lee bien y siempre va con una pista de qué falta.</p><div class="k-grid">'+
  ['<div class="k-cell"><div class="k-lbl">Primario · reposo, presionado, enfocado</div><div class="k-states"><button class="ui-btn">Probar ahora</button><button class="ui-btn is-pressed">Probar ahora</button><button class="ui-btn is-focus">Probar ahora</button></div></div>',
   '<div class="k-cell"><div class="k-lbl">Secundario</div><div class="k-states"><button class="ui-btn is-sec">Ver otra carrera</button><button class="ui-btn is-sec is-pressed">Ver otra carrera</button></div></div>',
   '<div class="k-cell"><div class="k-lbl">Fantasma y de peligro</div><div class="k-states"><button class="ui-btn is-ghost">Ahora no</button><button class="ui-btn is-danger">Borrar mi avance</button></div></div>',
   '<div class="k-cell"><div class="k-lbl">Desactivado con intención</div><div><button class="ui-btn is-block" aria-disabled="true">Seguir</button><p class="ui-hint">'+ico("info")+'Escribe tu apodo para seguir.</p></div></div>',
   '<div class="k-cell"><div class="k-lbl">Con icono y bloque</div><button class="ui-btn is-block">Entrar a la isla'+ico("next")+'</button><button class="ui-btn is-sec is-block">'+ico("back")+'Regresar al mapa</button></div>',
   '<div class="k-cell"><div class="k-lbl">Botón de icono · objetivo de 48 px</div><div class="k-states"><button class="ui-iconbtn" aria-label="Acercar">'+ico("plus")+'</button><button class="ui-iconbtn" aria-label="Alejar">'+ico("minus")+'</button><button class="ui-iconbtn" aria-label="Cerrar">'+ico("x")+'</button></div></div>'].join("")+
 '</div></section>'+

 '<section><h2>Tarjetas y chips</h2><p class="k-sub">Tarjetas con borde fino y borde inferior, sin sombras. Los chips llevan el icono del tema para que se reconozcan sin leer.</p><div class="k-grid">'+
  '<div class="k-cell"><div class="k-lbl">Tarjeta</div><div class="ui-card"><h3>Ingeniería Civil</h3><p>Diseñas puentes, presas y caminos que aguantan décadas.</p></div></div>'+
  '<div class="k-cell"><div class="k-lbl">Tarjeta tocable y seleccionada</div><div class="ui-card is-tap" tabindex="0"><h3>Con calma</h3><p>Un reto cuando tengas ganas.</p></div><div class="ui-card is-tap is-sel" tabindex="0"><h3>Constante</h3><p>Un reto cada día.</p></div></div>'+
  '<div class="k-cell"><div class="k-lbl">Chips de temas · toca para elegir</div><div class="ui-chips" id="kChips">'+chips+'</div></div>'+
 '</div></section>'+

 '<section><h2>Campos y selectores</h2><p class="k-sub">Foco visible y errores que explican qué hacer, sin regañar.</p><div class="k-grid">'+
  '<div class="k-cell"><div class="ui-field"><label for="kN">¿Cómo te llamo?</label><input class="ui-input" id="kN" placeholder="Tu apodo" autocomplete="off"><div class="ui-msg">Solo lo ves tú, se guarda en este aparato.</div></div></div>'+
  '<div class="k-cell"><div class="ui-field"><label for="kN2">Enfocado</label><input class="ui-input is-focus" id="kN2" value="Dani"></div></div>'+
  '<div class="k-cell"><div class="ui-field"><label for="kE">¿En qué estado vives?</label><input class="ui-input" id="kE" value="Jalisko" aria-invalid="true" aria-describedby="kEm"><div class="ui-msg is-err" id="kEm">'+ico("info")+'No encontramos ese estado. Prueba con “Jalisco”.</div></div></div>'+
  '<div class="k-cell"><div class="ui-field"><label for="kG">¿En qué grado vas?</label><div class="ui-selwrap"><select class="ui-select" id="kG"><option>1.º de prepa</option><option selected>2.º de prepa</option><option>3.º de prepa</option><option>Ya terminé</option></select>'+ico("down")+'</div></div></div>'+
  '<div class="k-cell"><div class="ui-field"><label>Ritmo</label><div class="ui-seg" id="kSeg"><button aria-pressed="false">Calma</button><button aria-pressed="true">Constante</button><button aria-pressed="false">Intenso</button></div></div></div>'+
  '<div class="k-cell"><div class="ui-card"><div class="ui-row"><div><b>Sonidos</b><span>Breves, al tocar y al acertar.</span></div><button class="ui-switch" role="switch" id="kSw" aria-checked="'+SFX.on+'" aria-label="Sonidos"></button></div><div class="ui-row"><div><b>Avisos de reto diario</b><span>Apagado</span></div><button class="ui-switch" role="switch" aria-checked="false" aria-label="Avisos"></button></div></div></div>'+
 '</div></section>'+

 '<section><h2>Progreso e insignias</h2><p class="k-sub">Barras gruesas con brillo interno y llenado animado.</p><div class="k-grid">'+
  '<div class="k-cell"><div class="k-lbl">Claridad vocacional</div><div class="ui-prog" id="kP1" style="--v:.35"><i></i></div><div class="ui-prog is-gold" style="--v:.7"><i></i></div><div class="ui-prog is-prim" style="--v:.15"><i></i></div><button class="ui-btn is-sec is-md" id="kPb">Avanzar</button></div>'+
  '<div class="k-cell"><div class="k-lbl">Insignias</div><div class="k-states"><span class="ui-badge is-ok">'+ico("check")+'Probada</span><span class="ui-badge is-info">'+ico("star")+'Nueva</span><span class="ui-badge is-warn">'+ico("clock")+'Pronto</span><span class="ui-badge is-err">'+ico("x")+'No es para mí</span><span class="ui-badge">3 de 20</span><span class="ui-count">4</span></div></div>'+
 '</div></section>'+

 '<section><h2>Capas</h2><p class="k-sub">Ventana modal, hoja inferior, aviso y la hoja de retroalimentación del reto. Abajo están en vivo; toca para verlas entrar.</p><div class="k-grid">'+
  '<div class="k-cell"><div class="k-lbl">En vivo</div><button class="ui-btn is-sec is-block" id="kM">Abrir ventana</button><button class="ui-btn is-sec is-block" id="kS">Abrir hoja inferior</button><button class="ui-btn is-sec is-block" id="kT">Mostrar aviso</button><button class="ui-btn is-ok is-block" id="kOk">Respuesta correcta</button><button class="ui-btn is-danger is-block" id="kNo">Respuesta incorrecta</button></div>'+
  '<div class="k-cell"><div class="k-lbl">Aviso</div><div class="ui-toast is-static"><span class="rbslot" data-m="happy"></span><span>Guardamos tu avance.</span></div><div class="k-lbl">Hoja inferior</div><div class="ui-sheet is-static"><div class="grab"></div><h3>Medicina</h3><p>Diagnosticas y acompañas a las personas en su salud. Son 6 estaciones.</p><button class="ui-btn is-block">Entrar a la isla</button></div></div>'+
  '<div class="k-cell"><div class="k-lbl">Retroalimentación · acierto</div><div class="ui-fb is-ok is-static"><div class="in"><span class="rbslot" data-m="happy"></span><h3>'+ico("check")+'¡Bien pensado!</h3><p>Primero se pregunta qué siente. Así empieza todo diagnóstico.</p><button class="ui-btn is-ok is-block">Seguir</button></div></div><div class="k-lbl">Retroalimentación · error</div><div class="ui-fb is-err is-static"><div class="in"><span class="rbslot" data-m="sad"></span><h3>'+ico("heart")+'Casi</h3><p>Lo primero era revisar si respira. Ya lo sabes para la próxima.</p><button class="ui-btn is-danger is-block">Entendido</button></div></div></div>'+
 '</div></section>'+

 '<section><h2>Navegación</h2><p class="k-sub">Barra superior y barra inferior. El icono activo pasa de contorno a relleno y la pestaña se marca con el color de selección. La barra inferior respeta la zona segura.</p><div class="k-grid">'+
  '<div class="k-cell"><div class="k-lbl">Regresar y cerrar (NAV.btn): los únicos de la app. 48 px, siempre arriba a la izquierda. La X solo cierra algo que se termina (lección, test, hoja); todo lo demás regresa. El botón atrás del teléfono y del navegador hace lo mismo.</div><div class="k-row" style="display:flex;gap:16px;align-items:center;padding:12px">'+NAV.btn("back",null,"Regresar (muestra)")+NAV.btn("x",null,"Cerrar (muestra)")+'<span style="padding:8px 12px;border-radius:14px;background:#5B8FB0">'+NAV.btn("back",null,"Regresar sobre color (muestra)")+'</span></div></div>'+
  '<div class="k-cell"><div class="k-lbl">Barra superior en un reto</div><div class="k-phone"><div class="ui-top"><button class="ui-iconbtn" aria-label="Cerrar">'+ico("x")+'</button><div class="ui-prog" style="--v:.6"><i></i></div><span class="ui-meter">'+ico("starF")+'12</span></div></div><div class="k-lbl">Barra superior con título</div><div class="k-phone"><div class="ui-top"><button class="ui-iconbtn" aria-label="Regresar">'+ico("back")+'</button><span class="ttl">Saca tu pasaporte</span></div></div></div>'+
  '<div class="k-cell"><div class="k-lbl">Barra inferior · toca para cambiar</div><div class="k-phone" id="kTabs">'+tabs(0)+'</div><div class="k-phone">'+tabs(2)+'</div></div>'+
 '</div></section>'+

 '<section><h2>Movimiento</h2><p class="k-sub">Tres duraciones. Lo que entra usa resorte; lo que sale, curva suave. Solo se animan transform y opacity. Con “reducir movimiento” activado, todo aparece sin animar.</p><div class="k-motion"><div style="--dur:150ms" class="k-dot"></div><span class="k-lbl">150 ms · toques</span><div style="--dur:300ms" class="k-dot"></div><span class="k-lbl">300 ms · capas</span><div style="--dur:600ms" class="k-dot"></div><span class="k-lbl">600 ms · celebración</span><button class="ui-btn is-sec is-md" id="kMo">Repetir</button></div></section>'+
 '</div>';
 document.body.appendChild(k);
 each(k.querySelectorAll(".rbslot"),function(s){var c=s.getAttribute("data-c")||"";s.outerHTML=rumboEl(c).replace('data-mood="idle"','data-mood="'+s.getAttribute("data-m")+'"')});
 each(k.querySelectorAll(".rb"),wireRumbo);
 /* interacción */
 k.addEventListener("pointerdown",function(e){if(e.target.closest(".ui-btn,.ui-chip,.ui-tab,.ui-iconbtn"))sfx("tap")});
 $("#kBack").onclick=function(){location.hash="";location.reload()};
 $("#kSnd").onclick=function(){sfxSet(!SFX.on);this.innerHTML=ico(SFX.on?"sound":"mute");$("#kSw").setAttribute("aria-checked",SFX.on);sfx("ok")};
 each(k.querySelectorAll(".ui-switch"),function(s){s.onclick=function(){var on=s.getAttribute("aria-checked")!=="true";s.setAttribute("aria-checked",on);if(s.id==="kSw"){sfxSet(on);$("#kSnd").innerHTML=ico(on?"sound":"mute");sfx("ok")}}});
 each(k.querySelectorAll(".ui-chip"),function(c){c.onclick=function(){c.setAttribute("aria-pressed",c.getAttribute("aria-pressed")!=="true")}});
 each(k.querySelectorAll("#kSeg button"),function(b){b.onclick=function(){each(k.querySelectorAll("#kSeg button"),function(x){x.setAttribute("aria-pressed",x===b)})}});
 each(k.querySelectorAll(".ui-tabs"),function(n){each(n.querySelectorAll(".ui-tab"),function(b){b.onclick=function(){each(n.querySelectorAll(".ui-tab"),function(x){x.removeAttribute("aria-current")});b.setAttribute("aria-current","page")}})});
 var pv=.35;$("#kPb").onclick=function(){pv=pv>=1?.1:Math.min(1,pv+.2);$("#kP1").style.setProperty("--v",pv);if(pv>=1)sfx("win")};
 var kE=$("#kE");kE.oninput=function(){var ok=/^jalisco$/i.test(kE.value.trim());kE.setAttribute("aria-invalid",!ok);$("#kEm").style.visibility=ok?"hidden":"visible"};
 $("#kM").onclick=function(){var el=document.createElement("div");el.className="ui-modal";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.innerHTML=rumboEl()+'<h3>¿Borrar tu avance?</h3><p>Se quitan tus carreras probadas y tus temas. No se puede deshacer.</p><div class="acts"><button class="ui-btn is-danger is-block">Sí, borrar</button><button class="ui-btn is-ghost is-block">Mejor no</button></div>';el.querySelector(".rb").setAttribute("data-mood","think");var close=uiLayer(el,true);each(el.querySelectorAll(".ui-btn"),function(b){b.onclick=close});uiFocus(el.querySelector(".is-ghost"))};
 $("#kS").onclick=function(){var el=document.createElement("div");el.className="ui-sheet";el.setAttribute("role","dialog");el.innerHTML='<div class="grab"></div><h3>Medicina</h3><p>Diagnosticas y acompañas a las personas en su salud. Son 6 estaciones.</p><button class="ui-btn is-block">Entrar a la isla</button>';var close=uiLayer(el,true);el.querySelector(".ui-btn").onclick=close};
 $("#kT").onclick=function(){uiToast("Guardamos tu avance.","happy")};
 $("#kOk").onclick=function(){uiFeedback(true,"¡Bien pensado!","Primero se pregunta qué siente. Así empieza todo diagnóstico.","Seguir")};
 $("#kNo").onclick=function(){uiFeedback(false,"Casi","Lo primero era revisar si respira. Ya lo sabes para la próxima.","Entendido")};
 $("#kMo").onclick=function(){each(k.querySelectorAll(".k-dot"),function(d){d.classList.remove("go");void d.offsetWidth;d.classList.add("go")})};
}
window.addEventListener("hashchange",function(){var r=document.documentElement.classList;if(location.hash==="#kit"&&!r.contains("art-on"))renderKit();else if(location.hash==="#art"&&!r.contains("kit-on"))renderArt();else if(location.hash==="#rumbo"&&!r.contains("kit-on"))renderRumbo();else if(r.contains("kit-on")||r.contains("art-on"))location.reload()});

/* teclado del celular: cuánto tapa la pantalla (--kb) y el campo activo se mantiene a la vista */
(function(){
 var vv=window.visualViewport;if(!vv)return;
 var root=document.documentElement,raf=0;
 function upd(){
  raf=0;var kb=Math.max(0,Math.round(window.innerHeight-vv.height-vv.offsetTop));
  root.style.setProperty("--kb",kb>80?kb+"px":"0px");
  var a=document.activeElement;
  if(kb>80&&a&&/INPUT|TEXTAREA/.test(a.tagName)&&!a.closest(".qfoot")){var r=a.getBoundingClientRect();if(r.bottom>vv.height-16||r.top<0)a.scrollIntoView({block:"center",behavior:RM()?"auto":"smooth"})}
 }
 function q(){if(!raf)raf=requestAnimationFrame(upd)}
 vv.addEventListener("resize",q);vv.addEventListener("scroll",q);
 document.addEventListener("focusin",function(){setTimeout(q,320)});
})();

/* instalación y uso sin conexión */
if("serviceWorker" in navigator&&location.protocol.indexOf("http")===0&&location.hash!=="#kit"){window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})})}

/* si hay una versión nueva publicada, recarga al volver a la pestaña (los datos viven en localStorage) */
(function(){
 if(!window.fetch||location.protocol.indexOf("http")!==0)return;
 /* build.py pone aquí la versión de este código: si version.json dice otra, ya hay una nueva publicada */
 var base="__APPV__",last=0;if(base.charAt(0)==="_")base=null;
 /* la versión publicada vive en version.json (unos cuantos bytes); antes se volvía a bajar la página entera (~700 KB) */
 function sig(){return fetch("version.json?u="+Date.now(),{cache:"no-store"}).then(function(r){return r.ok?r.json():null}).then(function(j){return j&&j.v||null}).catch(function(){return null})}
 function check(){var now=Date.now();if(now-last<60000)return;last=now;sig().then(function(v){if(!v)return;if(base===null)base=v;else if(v!==base)location.reload()})}
 setTimeout(check,4000);
 document.addEventListener("visibilitychange",function(){if(!document.hidden)check()});
 window.addEventListener("focus",check);
 setInterval(function(){if(!document.hidden)check()},300000);
})();
boot();
})();
