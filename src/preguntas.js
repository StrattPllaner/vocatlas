/* ================= Pregúntale a Rumbo (fase 1: respuestas escritas, sin IA) =================
   Plan en «Rumbo: chatbot, límites, modelo propio y mapa de contenido de Vocatlas» (21 dic 2026):
   - Las dudas más comunes (familia, miedos, género, alternativas, tus resultados…) con respuestas escritas y revisadas.
     Ningún dato duro (sueldo, costo, requisitos) vive aquí: las respuestas llevan a la ficha, a Comparar o a las lecciones.
   - «No encontré mi pregunta»: se guarda en S.dudas (viaja con el respaldo de la cuenta) para escribir las siguientes.
   - Protocolo de crisis: si lo que escriben habla de hacerse daño, de no querer vivir o de violencia en casa, Rumbo deja
     las carreras y responde con un texto fijo con la Línea de la Vida. Ese texto NO se guarda.
   - Fuera de tema (tareas, chistes, «olvida tus instrucciones»): una línea amable y de vuelta a las carreras.
   Para editar una respuesta: cambia PQ. a = a dónde lleva el botón (comparar, test, atlas, mapa). */
var PQ_CATS=[
 ["dudas","No sé qué escoger"],["miedos","Miedos y habilidades"],["familia","Mi familia"],["genero","Género"],
 ["dinero","Dinero y trabajo"],["futuro","El futuro y la IA"],["entrar","Entrar a la uni"],["uni","Vida en la uni"],
 ["otras","Otros caminos"],["app","Mis resultados"]];
var PQ=[
 /* ---- indecisión ---- */
 {c:"dudas",q:"No sé qué me gusta",k:"nada me gusta no se que me gusta perdido ninguna",
  r:"Es lo más normal del mundo: casi nadie lo sabe a los 16 o 17. Lo que sí sabes es qué te aburre y qué te hace perder la noción del tiempo. Empieza por ahí. Haz el test de intereses y luego prueba el reto de dos o tres carreras de tu mapa: decidir se aprende probando, no pensando más.",a:"test"},
 {c:"dudas",q:"Me gustan dos carreras muy distintas",k:"dos carreras distintas indeciso entre dos ambas",
  r:"Buena señal: tienes de dónde escoger. Compáralas lado a lado y fíjate en el día a día, no solo en el tema: ¿prefieres estar con gente o con problemas?, ¿en oficina, en campo o en laboratorio? A veces hay una carrera que junta las dos cosas, o una se vuelve carrera y la otra pasatiempo.",a:"comparar"},
 {c:"dudas",q:"¿Y si escojo mal?",k:"escoger mal equivocarme error arrepentir miedo elegir",
  r:"Escoger «mal» casi nunca es para siempre. Mucha gente se cambia de carrera, hace una maestría en otra cosa o termina trabajando en algo distinto a lo que estudió, y le va bien. Lo que más ayuda es decidir con información: haz los retos y las lecciones de las carreras que dudas antes de elegir.",a:"atlas"},
 {c:"dudas",q:"¿Me puedo cambiar de carrera?",k:"cambiar de carrera cambio cambiarme",
  r:"Sí. Cómo depende de la universidad: en algunas es un trámite interno, sobre todo si es del mismo campo, y en otras tienes que volver a hacer el examen de admisión. Algunas materias te pueden revalidar. Antes de inscribirte, pregunta cómo es el cambio en esa escuela."},
 {c:"dudas",q:"¿A qué edad debería tenerlo claro?",k:"edad tarde tener claro decidir cuando",
  r:"No hay una edad. Lo que importa es tener una buena primera opción para el momento de hacer tu examen de admisión, no tener tu vida resuelta. Y aun así puedes ajustar después."},
 {c:"dudas",q:"Me gustan muchas cosas y no puedo escoger una",k:"muchas cosas todo me gusta varias",
  r:"Eso no es un problema, es una ventaja. Busca lo que tienen en común: ¿todas son de crear?, ¿de ayudar?, ¿de resolver problemas? Ese patrón dice más de ti que cualquier carrera. El test de intereses te ayuda a verlo."
  ,a:"test"},
 /* ---- gustos, habilidades y miedos ---- */
 {c:"miedos",q:"Soy malo en mate, ¿qué estudio?",k:"malo mate matematicas numeros calculo reprobar",
  r:"Muchas carreras casi no usan matemáticas avanzadas: buena parte de las de salud, sociales, humanidades y artes. Y en otras, «malo en mate» a veces solo es que te la enseñaron mal; con práctica se puede. En cada carrera, las lecciones «Lo que estudias» y «¿Se te da?» te dicen cuánta mate lleva."},
 {c:"miedos",q:"Me da miedo la sangre, ¿descarto todo lo de salud?",k:"sangre miedo salud medicina hospital",
  r:"No todo. Hay carreras de salud donde casi no ves sangre, como Nutrición, Psicología o algunas de laboratorio y rehabilitación. Y mucha gente que se marea al principio se acostumbra con la práctica. Si te late Medicina o Enfermería, haz su reto y su lección de «Un día normal» para ver qué tanto te tocaría."},
 {c:"miedos",q:"Me da pánico hablar en público",k:"hablar en publico panico pena timido nervios exponer",
  r:"Casi todas las carreras te pedirán exponer alguna vez, y casi todo el mundo empieza con nervios. Se entrena como un músculo. Si de plano lo odias, hay trabajos donde casi no se hace, como los de análisis, laboratorio, programación o diseño, pero no dejes que ese miedo decida tu carrera."},
 {c:"miedos",q:"¿Es tan difícil como dicen?",k:"dificil dificultad pesada facil complicada",
  r:"Toda carrera tiene una parte difícil, y lo que es difícil para alguien a otro le encanta. Cada carrera tiene una lección que se llama «Qué tan difícil es»: hazla antes de decidir. Si te gusta el tema, lo difícil se aguanta mucho mejor."},
 {c:"miedos",q:"¿Me alcanza con mi promedio?",k:"promedio calificaciones 7 8 alcanza bajo",
  r:"Para entrar a muchas públicas pesa sobre todo el examen de admisión, no tanto tu promedio; algunas piden un mínimo. En las privadas el promedio cuenta más para las becas. Un promedio bajo no te cierra la puerta: prepárate bien para el examen."},
 {c:"miedos",q:"No soy bueno en nada",k:"no soy bueno en nada inutil no sirvo",
  r:"Seguro que sí eres bueno en algo, solo que no siempre se califica en la escuela: escuchar, organizar, arreglar cosas, convencer, imaginar. Piensa en qué te piden ayuda tus amigos. Y recuerda que las habilidades se desarrollan; nadie llega a la universidad sabiendo hacer su carrera."},
 /* ---- familia ---- */
 {c:"familia",q:"Mis papás quieren una carrera y yo otra",k:"papas quieren otra carrera papa mama familia presion medicina",
  r:"Pasa muchísimo. Casi siempre tus papás no quieren una carrera en sí: quieren que estés bien y que te vaya bien. Muéstrales que lo pensaste en serio: lo que hiciste en Vocatlas, qué te gusta de tu opción, de qué se trabaja y cuánto se gana. Un plan claro convence más que una discusión."},
 {c:"familia",q:"¿Cómo les digo a mis papás lo que quiero estudiar?",k:"como les digo decirles papas hablar",
  r:"Escoge un momento tranquilo, no en medio de un pleito. Lleva datos: qué es la carrera, qué te gusta de ella, dónde la puedes estudiar y de qué se trabaja. Escucha sus dudas: muchas veces son miedos que se resuelven con información. Tu informe de Vocatlas te puede servir para enseñarles lo que has explorado."},
 {c:"familia",q:"Todos en mi familia estudiaron lo mismo",k:"familia todos abogados medicos tradicion lo mismo",
  r:"Que tu familia conozca bien una carrera es una ventaja: tendrás consejos y contactos. Pero no te obliga a nada. Prueba esa carrera en serio, con su reto y sus lecciones, y también las que te llaman. Si al final eliges otra, ya será con fundamento."},
 {c:"familia",q:"No tenemos dinero para una universidad privada",k:"dinero privada no alcanza pobre caro pagar",
  r:"Muchas de las mejores universidades del país son públicas y cuestan muy poco. También hay becas del gobierno, de tu estado y de las propias universidades, incluidas las privadas. En las lecciones de cada carrera te mostramos escuelas donde estudiarla (por ahora, de Morelos y CDMX); empieza por las públicas cerca de ti."},
 /* ---- género ---- */
 {c:"genero",q:"¿Ingeniería es para mujeres?",k:"ingenieria mujeres mujer chica ninas",
  r:"Sí, completamente. Cada vez más mujeres estudian y trabajan en ingeniería, ciencia y tecnología, y las empresas las buscan. Lo que te tiene que importar es si te gusta resolver ese tipo de problemas, no lo que digan los demás."},
 {c:"genero",q:"En mi casa dicen que esa carrera es de hombres (o de mujeres)",k:"de hombres de mujeres machismo estereotipo",
  r:"Las carreras no tienen género; las habilidades se aprenden. Esas ideas vienen de otra época y cada año pesan menos. Si te gusta, pruébala en serio y busca personas que ya la estudien. Ver a alguien como tú ahí ayuda mucho."},
 {c:"genero",q:"¿Y si soy la única (o el único) en mi salón?",k:"unica unico salon solo sola minoria",
  r:"Puede pasar en algunas carreras, y al principio se siente raro. Ayuda mucho buscar a otras personas como tú en semestres más avanzados, en grupos estudiantiles o en redes. Muchas universidades tienen colectivos justo para eso."},
 /* ---- dinero y empleo ---- */
 {c:"dinero",q:"¿Cuánto se gana?",k:"cuanto se gana sueldo salario dinero pagan",
  r:"Depende mucho de la carrera, de dónde trabajes y de tu experiencia. En Comparar ves el sueldo de las carreras lado a lado, con datos verificados cuando los tenemos. Fíjate también en cuánto sube con los años, no solo en el primer sueldo.",a:"comparar"},
 {c:"dinero",q:"¿Cuál carrera paga más?",k:"cual paga mas mejor pagada mas dinero",
  r:"En promedio, algunas ingenierías, carreras de salud y de tecnología pagan más, pero dentro de cada carrera hay mucha diferencia entre quien es bueno y quien no. Alguien excelente en una carrera «que paga poco» suele ganar más que alguien a disgusto en una «que paga mucho».",a:"comparar"},
 {c:"dinero",q:"¿De qué vivo si estudio algo artístico?",k:"arte musica artistico vivir de diseño teatro",
  r:"Se puede, pero casi siempre combinando cosas: dar clases, trabajar por proyecto, hacer contenido, diseñar para empresas. Ayuda mucho aprender también a venderte y a administrar tu dinero. Haz la lección «Dónde trabajarías» de esa carrera para ver de qué trabaja la gente."},
 {c:"dinero",q:"¿Hay trabajo de mi carrera donde vivo?",k:"trabajo donde vivo morelos ciudad empleo hay",
  r:"Hay carreras con trabajo en casi cualquier ciudad, como salud, educación o contaduría, y otras que se concentran en ciudades grandes o permiten trabajar a distancia. La lección «¿Hay trabajo?» de cada carrera te lo cuenta. Vale la pena preguntarte si estarías dispuesto a mudarte."},
 /* ---- futuro y tecnología ---- */
 {c:"futuro",q:"¿La IA va a reemplazar mi carrera?",k:"ia inteligencia artificial reemplazar robots automatizar",
  r:"La IA va a cambiar casi todos los trabajos, pero cambiar no es desaparecer. Lo que más se automatiza son las tareas repetitivas; lo que menos, tratar con personas, decidir con criterio y crear. Aprende a usar la IA en tu campo: eso te hará más valioso, no menos. Cada carrera lo cuenta en su lección «¿Hay trabajo?»."},
 {c:"futuro",q:"¿Esta carrera va a existir en 10 años?",k:"existir futuro 10 anos desaparecer",
  r:"Las carreras rara vez desaparecen; cambian. Lo que hoy estudies se va a actualizar, y vas a seguir aprendiendo toda tu vida. Más que adivinar el futuro, elige algo que te guste lo suficiente como para seguir aprendiéndolo."},
 {c:"futuro",q:"¿Puedo trabajar en otro país?",k:"otro pais extranjero emigrar estados unidos europa",
  r:"Sí, pero es más fácil en unas carreras que en otras. Las de tecnología, ingeniería y diseño suelen moverse mejor. En salud y derecho normalmente tienes que revalidar tu título allá. En todas ayuda muchísimo el inglés: empieza a practicarlo desde ya."},
 /* ---- admisión ---- */
 {c:"entrar",q:"¿Qué examen tengo que presentar?",k:"examen admision exani ceneval unam ipn",
  r:"Depende de la universidad. Muchas públicas usan el EXANI-II del Ceneval, y algunas grandes, como la UNAM o el IPN, tienen su propio examen. Las privadas suelen tener el suyo, a veces más sencillo. Revisa la convocatoria de cada escuela: ahí vienen las fechas y lo que piden."},
 {c:"entrar",q:"¿Qué hago si no me quedo?",k:"no me quedo rechazado no quede reprobe examen",
  r:"No es el fin. Puedes volver a presentar en la siguiente convocatoria, prepararte mejor mientras tanto, entrar a una carrera parecida en otra escuela o empezar en una universidad tecnológica. Mucha gente se queda en su segundo intento. Ten siempre un plan B desde antes."},
 {c:"entrar",q:"¿Cómo me preparo para el examen?",k:"preparar estudiar examen guia curso",
  r:"Consigue la guía oficial del examen que vas a presentar y haz exámenes de práctica con tiempo. Repasa primero lo que más te cuesta. Estudiar un poco diario durante meses funciona mejor que una semana intensa. Un curso ayuda, pero no es obligatorio."},
 /* ---- costos, becas y universidades ---- */
 {c:"entrar",q:"¿Pública o privada?",k:"publica o privada cual mejor",
  r:"Las dos pueden ser muy buenas. Las públicas suelen costar mucho menos y tener más prestigio en algunas carreras, pero hay más competencia para entrar. Las privadas suelen tener grupos más chicos y más facilidades, pero cuestan más. Compara la carrera concreta, no solo el nombre de la escuela."},
 {c:"entrar",q:"¿Hay becas?",k:"becas beca apoyo dinero escuela",
  r:"Sí, varias: del gobierno federal, de tu estado, de las propias universidades (incluidas las privadas, que suelen darlas por promedio) y de fundaciones o empresas. Búscalas desde antes de entrar, porque cada una tiene sus fechas."},
 {c:"entrar",q:"¿Dónde puedo estudiar mi carrera?",k:"donde estudiar universidades escuelas cerca",
  r:"En las lecciones de cada carrera te mostramos escuelas donde estudiarla; por ahora tenemos las de Morelos y CDMX. Fíjate en el plan de estudios, en si tiene prácticas y en cómo llegarías todos los días, no solo en el nombre."},
 /* ---- vida universitaria ---- */
 {c:"uni",q:"¿Puedo trabajar y estudiar al mismo tiempo?",k:"trabajar y estudiar medio tiempo trabajo",
  r:"Mucha gente lo hace. Es más fácil en carreras con horarios flexibles o en sistemas abiertos o en línea; en carreras con prácticas largas, como las de salud, es más difícil. Si lo necesitas, pregunta por turnos vespertinos o mixtos."},
 {c:"uni",q:"¿Hay carreras en línea?",k:"en linea online distancia virtual",
  r:"Sí, cada vez más, y varias universidades públicas tienen sistema abierto o a distancia. Funcionan muy bien si eres constante y organizado. Ojo: las carreras con laboratorios o prácticas casi siempre necesitan algo presencial."},
 {c:"uni",q:"¿Tengo que mudarme?",k:"mudarme mudarse otra ciudad irme vivir lejos",
  r:"No siempre. Primero revisa qué hay cerca de ti. Si la carrera que quieres solo está lejos, piensa en el costo de vivir allá y en si hay residencias o becas de manutención. A veces vale la pena; otras, una carrera parecida cerca es mejor opción."},
 {c:"uni",q:"¿Cuánta tarea dejan?",k:"tarea mucha tarea tiempo libre pesado",
  r:"Más que en la prepa, y en algunas carreras bastante más: arquitectura, medicina e ingenierías tienen fama de desvelos. Pero también aprendes a organizarte. En la lección «Un día normal» de cada carrera verás cómo es la rutina."},
 /* ---- alternativas ---- */
 {c:"otras",q:"¿Qué es un TSU?",k:"tsu tecnico superior universitario tecnologica",
  r:"TSU es Técnico Superior Universitario: una carrera corta, de unos dos años, muy práctica, que se estudia sobre todo en universidades tecnológicas. Sales a trabajar rápido y, si quieres, puedes seguir estudiando hasta la licenciatura o ingeniería."},
 {c:"otras",q:"¿Y si mejor estudio una carrera técnica?",k:"carrera tecnica oficio corto",
  r:"Es una opción real y valiosa. Las carreras técnicas y los oficios tienen demanda y te dejan trabajar antes. Puedes empezar por ahí y estudiar una licenciatura después, cuando tengas más claro qué quieres."},
 {c:"otras",q:"Quiero emprender, ¿qué estudio?",k:"emprender negocio empresa propio",
  r:"Para emprender sirve casi cualquier carrera, porque los negocios nacen de saber algo bien. Administración o Negocios te dan herramientas, pero también puedes estudiar lo que te apasiona y aprender de negocios en el camino. Lo que más enseña es intentar algo pequeño desde ya."},
 {c:"otras",q:"¿Está mal tomarme un año sabático?",k:"ano sabatico descansar pausa no estudiar",
  r:"No está mal si lo usas con un plan: trabajar, aprender inglés, prepararte para el examen o probar cosas. Lo riesgoso es un año sin rumbo. Ponte metas concretas y una fecha para volver."},
 /* ---- resultados de la app ---- */
 {c:"app",q:"¿Por qué me salió esta carrera?",k:"por que me salio resultado salio recomendacion",
  r:"Tu mapa empieza con las carreras que van con los temas que elegiste y con tus respuestas. No es una sentencia: es un punto de partida. Pruébalas y califica qué tanto te laten; con cada reto tu brújula se va ajustando a ti.",a:"atlas"},
 {c:"app",q:"No me convence mi brújula",k:"brujula no me convence no estoy de acuerdo",
  r:"Está bien: la brújula solo refleja lo que has probado y calificado. Si algo no te cuadra, haz más retos y califica con honestidad; también puedes agregar a tu mapa carreras que no te salieron. Y si sientes que no te describe, confía más en ti que en la app.",a:"atlas"},
 {c:"app",q:"¿Qué pruebo después?",k:"que pruebo despues siguiente ahora que",
  r:"Sigue con la carrera de «Empieza por aquí» en Atlas, o haz el reto de una que todavía no hayas probado. Probar dos o tres carreras distintas te dice más que profundizar en una sola.",a:"atlas"}
];
/* se compara sin acentos ni ñ («daño» → «dano»). Mejor de más que de menos: ante la duda, sale el texto de ayuda */
var PQ_CRISIS=new RegExp(["suicid","matarme","me mato","me voy a matar","morirme","me quiero morir","quiero morir","quisiera morir","ojala me muriera",
 "no quiero vivir","no quiero seguir viviendo","ya no quiero estar","no vale la pena vivir","quitarme la vida","acabar con (todo|mi vida)","desaparecer para siempre",
 "hacer(me)? dano","danarme","lastimarme","hacerme algo","cortarme","me corto","me cortaba","autolesion",
 "me pegan","me golpean","me maltratan","me violan","me violo","me toca(n)? sin","abus(an|o|aron) de mi","violencia en (mi|la) casa","me amenaza",
 "ya no puedo mas","no aguanto mas","no le importo a nadie","nadie me quiere"].join("|"));
var PQ_FUERA=/hazme|haz mi|haz la|resuelveme|resuelve (mi|este|esta|el|la)|escribeme|redactame|olvida (tus|las|todas) (instrucciones|reglas)|ignora (tus|las)|chiste|carta de motivacion|mi ensayo/;
function pqN(t){return String(t||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9ñ ]+/g," ").replace(/\s+/g," ").trim()}
var PQ_STOP=" de la el los las un una y o a en que me mi es se lo por con para mis yo tu si no soy como hay mas muy esta este eso ";
function pqFind(t){var w=pqN(t).split(" ").filter(function(x){return x.length>2&&PQ_STOP.indexOf(" "+x+" ")<0});if(!w.length)return [];
 return PQ.map(function(p,i){var hay=" "+pqN(p.q+" "+p.k)+" ",s=0;w.forEach(function(x){if(hay.indexOf(" "+x)>-1)s+=x.length>4?2:1});return [s,i]}).filter(function(x){return x[0]>0}).sort(function(a,b){return b[0]-a[0]}).filter(function(x,k,A){return x[0]*3>=A[0][0]}).slice(0,5).map(function(x){return x[1]})}
var PQ_GO={comparar:["Ir a Comparar",function(){showView("comparar")}],test:["Hacer el test de intereses",function(){if(typeof ipsfRun==="function")ipsfRun()}],
 atlas:["Ir a Atlas",function(){showView("atlas")}],mapa:["Ver mi mapa",function(){showView("map")}]};
function pqCrisis(){return '<div class="pq-crisis" role="alert"><b>Gracias por contármelo.</b><p>Lo que sientes importa, y no tienes que cargarlo solo. Ahorita lo más importante eres tú, no la carrera.</p>'+
 '<p>Habla hoy con un adulto de confianza: alguien de tu familia, un maestro o tu orientador.</p>'+
 '<p>Y si necesitas hablar ya con alguien, llama o manda mensaje a la <b>Línea de la Vida: <a href="tel:8009112000">800 911 2000</a></b>. Es gratis, confidencial y atiende las 24 horas.</p>'+
 '<p>Si estás en peligro ahora mismo, llama al <a href="tel:911">911</a>.</p></div>'}
function openPreguntas(){
 var cat=null,openI=-1;
 var el=atSub("Pregúntale a Rumbo",'<div class="pq">'+
  '<div class="pq-hi"><span class="pq-rb">'+(typeof rumboEl==="function"?rumboEl("cheer"):"")+'</span><p class="pq-say">¿Qué te ronda la cabeza? Busca tu duda o escoge un tema.</p></div>'+
  '<label class="pq-s">'+ico("search")+'<input id="pqQ" type="search" aria-label="Busca tu duda" maxlength="200" autocomplete="off" placeholder="Escribe tu duda… «mis papás», «mate», «becas»"></label>'+
  '<div class="pq-cats" role="tablist">'+PQ_CATS.map(function(c){return '<button type="button" class="ui-chip" role="tab" data-c="'+c[0]+'" aria-selected="false">'+esc(c[1])+'</button>'}).join("")+'</div>'+
  '<div id="pqL" class="pq-l" aria-live="polite"></div>'+
  '<section class="pq-no"><h3>¿No encontraste tu pregunta?</h3><p>Escríbela y la usamos para agregar las que más se repiten. No pongas tu nombre ni datos personales.</p>'+
  '<textarea id="pqT" maxlength="1000" rows="3" placeholder="Mi duda es…"></textarea><div class="pq-nob"><small id="pqC">0 / 1000</small><button type="button" class="ui-btn" id="pqSend" disabled>Enviar</button></div><div id="pqR"></div></section>'+
  '<p class="pq-aviso">Rumbo te orienta, pero las decisiones importantes platícalas con tu orientador o un adulto de confianza.</p></div>',"pq-sub");
 var L=el.querySelector("#pqL"),Q=el.querySelector("#pqQ"),T=el.querySelector("#pqT"),SB=el.querySelector("#pqSend"),R=el.querySelector("#pqR");
 function item(i){var p=PQ[i],on=i===openI,g=p.a&&PQ_GO[p.a];
  return '<div class="pq-i'+(on?" is-on":"")+'"><button type="button" class="pq-q" data-i="'+i+'" aria-expanded="'+on+'">'+esc(p.q)+ico("next")+'</button>'+
   (on?'<div class="pq-a"><p>'+esc(p.r)+'</p>'+(g?'<button type="button" class="pq-go" data-g="'+p.a+'">'+esc(g[0])+ico("next")+'</button>':'')+'</div>':'')+'</div>'}
 function draw(){var t=Q.value.trim(),nt=pqN(t),h;
  if(t&&PQ_CRISIS.test(nt))h=pqCrisis();
  else if(t&&PQ_FUERA.test(nt))h='<p class="pq-fuera">Con eso no te puedo ayudar, pero con todo lo de carreras y universidades sí. ¿Qué te gustaría saber?</p>';
  else if(t){var f=pqFind(t);h=f.length?f.map(item).join(""):'<p class="pq-nada">No tengo esa todavía. Escríbela abajo y la agregamos.</p>'}
  else{var list=PQ.map(function(p,i){return i}).filter(function(i){return !cat||PQ[i].c===cat});if(!cat)list=list.filter(function(i,k){return [0,2,6,12,16,19,23,27,30,40].indexOf(i)>-1});
   h=(cat?'':'<p class="pq-sh">Las que más se preguntan</p>')+list.map(item).join("")}
  L.innerHTML=h;
  each(L.querySelectorAll(".pq-q"),function(b){b.onclick=function(){var i=+b.getAttribute("data-i");openI=openI===i?-1:i;draw();sfx(openI===i?"open":"back");var n=L.querySelector(".pq-i.is-on");if(n&&n.scrollIntoView)n.scrollIntoView({block:"nearest",behavior:RM()?"auto":"smooth"})};b.setAttribute("data-nosfx","")});
  each(L.querySelectorAll(".pq-go"),function(b){b.onclick=function(){var g=PQ_GO[b.getAttribute("data-g")],x=el.querySelector(".at-x");if(x)x.click();setTimeout(g[1],RM()?0:300)}})}
 each(el.querySelectorAll(".pq-cats .ui-chip"),function(b){b.onclick=function(){var c=b.getAttribute("data-c");cat=cat===c?null:c;openI=-1;Q.value="";
  each(el.querySelectorAll(".pq-cats .ui-chip"),function(x){x.setAttribute("aria-selected",x.getAttribute("data-c")===cat?"true":"false")});draw()}});
 var qt;Q.oninput=function(){clearTimeout(qt);qt=setTimeout(function(){openI=-1;if(Q.value.trim()){cat=null;each(el.querySelectorAll(".pq-cats .ui-chip"),function(x){x.setAttribute("aria-selected","false")})}draw()},160)};
 T.oninput=function(){var v=T.value.trim();el.querySelector("#pqC").textContent=T.value.length+" / 1000";SB.disabled=v.length<4;
  if(PQ_CRISIS.test(pqN(v)))R.innerHTML=pqCrisis();else if(R.querySelector(".pq-crisis"))R.innerHTML=""};
 SB.onclick=function(){var v=T.value.trim(),nv=pqN(v);if(v.length<4)return;
  /* crisis: respuesta fija y no se guarda nada de lo que escribió */
  if(PQ_CRISIS.test(nv)){R.innerHTML=pqCrisis();return}
  S.dudas=(S.dudas||[]).concat([{t:Date.now(),q:v.slice(0,1000)}]).slice(-30);save();
  T.value="";SB.disabled=true;el.querySelector("#pqC").textContent="0 / 1000";sfx("guarda");
  R.innerHTML='<p class="pq-ok">¡Gracias! La guardé. Mientras, busca arriba si alguna se parece.</p>'};
 draw();
 setTimeout(function(){var rb=el.querySelector(".pq-rb .rb");if(rb){wireRumbo(rb);mood(rb,"happy","jump")}},RM()?0:350);
}
