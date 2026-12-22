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
  r:"Sigue con la carrera de «Empieza por aquí» en Atlas, o haz el reto de una que todavía no hayas probado. Probar dos o tres carreras distintas te dice más que profundizar en una sola.",a:"atlas"},
 /* v158: más dudas */
 {c:"dudas",q:"Estoy muy estresado por decidir",k:"estres estresado ansiedad presion nervios agobiado decidir",
  r:"Tiene sentido: es una decisión grande y todos te preguntan. Respira: no tienes que decidir hoy ni de una vez para siempre. Divide el problema en pasos chicos, como probar una carrera esta semana o platicar con alguien que la estudie. Y si el estrés no te deja dormir o comer, platícalo con un adulto de confianza o tu orientador."},
 {c:"entrar",q:"¿Puedo estudiar dos carreras al mismo tiempo?",k:"dos carreras al mismo tiempo a la vez doble simultanea",
  r:"Algunas universidades lo permiten, pero es muy pesado y casi siempre piden buen promedio. Lo más común es terminar una y luego hacer la otra, o elegir una carrera y complementarla con cursos, una especialidad o una maestría en lo otro que te gusta."},
 {c:"uni",q:"¿Cuánto dura una carrera?",k:"cuanto dura anos semestres duracion tiempo",
  r:"La mayoría de las licenciaturas e ingenierías duran entre cuatro y cinco años. Medicina dura más porque suma el internado y el servicio social. Un TSU dura unos dos años. En cada universidad el plan de estudios dice cuántos semestres son."},
 {c:"uni",q:"¿Qué es el servicio social?",k:"servicio social horas practicas profesionales",
  r:"Es un requisito para titularte en México: trabajas cierto número de horas (normalmente unas 480) en algo útil para la sociedad, casi siempre a la mitad o al final de la carrera. Las prácticas profesionales son otra cosa: trabajar en una empresa o institución de tu área para ganar experiencia."},
 {c:"uni",q:"¿Qué es titularse?",k:"titularse titulo cedula titulacion tesis",
  r:"Es el paso final para recibir tu título y tu cédula profesional, que necesitas para ejercer algunas carreras. Hay varias formas según la universidad: tesis, examen, por promedio o con un posgrado, entre otras. Pregunta las opciones desde que entres."},
 {c:"otras",q:"¿Cuál es la diferencia entre licenciatura e ingeniería?",k:"diferencia licenciatura ingenieria",
  r:"Las dos son carreras universitarias del mismo nivel. «Ingeniería» se usa para carreras que diseñan y construyen soluciones técnicas con mucha mate y ciencia; «licenciatura» para el resto. Lo que importa es qué hace cada carrera, no cómo se llama."},
 {c:"familia",q:"Mis papás no me apoyan para estudiar",k:"no me apoyan papas no quieren que estudie trabajar",
  r:"Es difícil, pero no estás sin opciones. Busca becas de manutención, universidades públicas o sistemas abiertos que te dejen trabajar y estudiar. Platica con tu orientador: conoce los apoyos de tu zona. Y si en casa hay algo más grave que solo no estar de acuerdo, cuéntaselo a un adulto de confianza."}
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
 return PQ.map(function(p,i){var hay=" "+pqN(p.q+" "+p.k)+" ",s=0;w.forEach(function(x){var st=x.length>4?x.replace(/(es|s)$/,""):x;if(hay.indexOf(" "+st)>-1)s+=x.length>4?2:1});return [s,i]}).filter(function(x){return x[0]>0}).sort(function(a,b){return b[0]-a[0]}).filter(function(x,k,A){return x[0]*3>=A[0][0]}).slice(0,5).map(function(x){return x[1]})}
var PQ_GO={comparar:["Ir a Comparar",function(){showView("comparar")}],test:["Hacer el test de intereses",function(){if(typeof ipsfRun==="function")ipsfRun()}],
 atlas:["Ir a Atlas",function(){showView("atlas")}],mapa:["Ver mi mapa",function(){showView("map")}]};
function pqCrisis(){return '<div class="pq-crisis" role="alert"><b>Gracias por contármelo.</b><p>Lo que sientes importa, y no tienes que cargarlo solo. Ahorita lo más importante eres tú, no la carrera.</p>'+
 '<p>Habla hoy con un adulto de confianza: alguien de tu familia, un maestro o tu orientador.</p>'+
 '<p>Y si necesitas hablar ya con alguien, llama o manda mensaje a la <b>Línea de la Vida: <a href="tel:8009112000">800 911 2000</a></b>. Es gratis, confidencial y atiende las 24 horas.</p>'+
 '<p>Si estás en peligro ahora mismo, llama al <a href="tel:911">911</a>.</p></div>'}
/* ---------- v158: la pestaña Rumbo, como una plática ----------
   Tú preguntas (botón o texto) y Rumbo contesta con burbujas; después sugiere preguntas del mismo tema que no has hecho.
   La plática se guarda solo en este dispositivo (localStorage), NO en S: no viaja a la nube. Lo que activa el protocolo de
   crisis no se guarda nunca, ni la pregunta ni la respuesta. */
var PQ_ICO={dudas:"compass",miedos:"heart",familia:"user",genero:"scale",dinero:"chart",futuro:"rocket",entrar:"book",uni:"clock",otras:"wrench",app:"star"};
var RQ={log:null,busy:false};
function rqLoad(){if(RQ.log)return RQ.log;try{RQ.log=JSON.parse(localStorage.getItem("vocatlas_rumbo_chat")||"[]")||[]}catch(e){RQ.log=[]}return RQ.log}
function rqKeep(){try{localStorage.setItem("vocatlas_rumbo_chat",JSON.stringify(RQ.log.slice(-60)))}catch(e){}}
function rqAsked(){var o={};rqLoad().forEach(function(m){if(m.i!=null)o[m.i]=1});return o}
function rqCarIn(t){var n=" "+pqN(t)+" ";for(var k=0;k<C.length;k++){var c=C[k],a=[c.name,c.short].filter(Boolean).map(pqN);for(var j=0;j<a.length;j++)if(a[j].length>3&&n.indexOf(" "+a[j]+" ")>-1)return c}return null}
function rqSug(){var asked=rqAsked(),L=rqLoad(),last=null;for(var k=L.length-1;k>=0;k--)if(L[k].i!=null){last=PQ[L[k].i];break}
 var pool=PQ.map(function(p,i){return i}).filter(function(i){return !asked[i]});
 var same=last?pool.filter(function(i){return PQ[i].c===last.c}):[],feat=[0,2,6,12,16,19,23,27,30,40].filter(function(i){return !asked[i]});
 return same.slice(0,2).concat(feat.filter(function(i){return same.indexOf(i)<0})).slice(0,4)}
function rqBubble(m){
 if(m.w==="u")return '<div class="rq-m is-u"><p>'+esc(m.t)+'</p></div>';
 var h='';
 if(m.k==="hola")h='<p>¡Hola'+(S.nick?', '+esc(S.nick):'')+'! Soy Rumbo. Pregúntame lo que te preocupe de escoger carrera: tu familia, los miedos, el examen, el dinero… Las respuestas las escribieron personas, no una IA.</p>'+
   '<div class="rq-temas">'+PQ_CATS.map(function(c){var n=PQ.filter(function(p){return p.c===c[0]}).length;return '<button type="button" class="rq-tema" data-cat="'+c[0]+'">'+ico(PQ_ICO[c[0]]||"info")+'<b>'+esc(c[1])+'</b><small>'+n+' dudas</small></button>'}).join("")+'</div>';
 else if(m.k==="tema"){var cn=PQ_CATS.filter(function(c){return c[0]===m.c})[0];h='<p>Esto es lo que más se pregunta de <b>'+esc(cn?cn[1].toLowerCase():"")+'</b>:</p><div class="rq-opts">'+PQ.map(function(p,i){return p.c===m.c?'<button type="button" class="rq-opt" data-i="'+i+'">'+esc(p.q)+'</button>':''}).join("")+'</div>'}
 else if(m.i!=null){var p=PQ[m.i];if(!p)return '';var g=p.a&&PQ_GO[p.a];h='<p>'+esc(p.r)+'</p>'+(g?'<button type="button" class="rq-go" data-g="'+p.a+'">'+esc(g[0])+ico("next")+'</button>':'')}
 else if(m.k==="car"){var c=byId[m.id];if(!c)return '';h='<p>¿Quieres ver cómo es <b>'+esc(c.name)+'</b> por dentro? Su reto toma unos minutos.</p><button type="button" class="rq-go" data-car="'+c.id+'">Probar '+esc(c.short||c.name)+ico("next")+'</button>'}
 else if(m.k==="quiza")h='<p>¿Te refieres a alguna de estas?</p><div class="rq-opts">'+m.o.map(function(i){return '<button type="button" class="rq-opt" data-i="'+i+'">'+esc(PQ[i].q)+'</button>'}).join("")+'</div>';
 else if(m.k==="nada")h='<p>'+(m.alt?'¿No es ninguna de esas? Puedo guardar tu pregunta.':'Esa todavía no la tengo. ¿Quieres que la guarde?')+' Así la agregamos si más gente la pregunta. No guardo tu nombre.</p>'+(m.done?'<p class="rq-ok">'+(m.done===1?'¡Guardada! Gracias.':'Va, no la guardo.')+'</p>':'<div class="rq-yn"><button type="button" class="rq-go" data-save="1">Sí, guárdala</button><button type="button" class="rq-no" data-save="0">No</button></div>');
 else if(m.k==="egg")h='<p>'+(m.nw?'¡Me descubriste! Así me veía antes de que me terminaran de dibujar. Te lo regalo: ya está en tu armario.':'Así me veía antes. Ya lo tienes en tu armario.')+'</p>'+
   (typeof skinImg==="function"?'<span class="rq-egg">'+skinImg("clasico")+'</span>':'')+'<button type="button" class="rq-go" data-egg="1">'+(S.skin==="clasico"?'Ver mi armario':'Ponérmelo')+ico("next")+'</button>';
 else if(m.k==="fuera")h='<p>Con eso no te puedo ayudar, pero con todo lo de carreras y universidades sí. ¿Qué te gustaría saber?</p>';
 else if(m.k==="crisis")return '<div class="rq-m is-r is-crisis">'+pqCrisis()+'</div>';
 return '<div class="rq-m is-r">'+h+'</div>'}
function renderRumbo(){
 var v=$("#v-rumbo");if(!v)return;var L=rqLoad();if(!L.length){L.push({w:"r",k:"hola"});rqKeep()}
 /* v162: la plática pasa en el cuarto de Rumbo: él sentado a la izquierda y sus burbujas salen hacia él; las tuyas, a la derecha */
 var FLC=["#7FB8A4","#5E9FC4","#A9C98B","#E7B65C","#7FB8A4","#5E9FC4","#A9C98B","#E7B65C","#7FB8A4","#5E9FC4","#A9C98B"];
 var bunt='<svg class="rq-bunt" viewBox="0 0 1200 44" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M-10 4Q600 40 1210 4" fill="none" stroke="rgba(20,50,63,.3)" stroke-width="1.4"/>'+
  Array.apply(null,Array(30)).map(function(_,i){var x=20+i*40,c=FLC[i%FLC.length],y=4+36*(1-Math.pow((x-600)/610,2))*.92;return '<path class="rq-fl" style="--k:'+i+'" d="M'+(x-12)+' '+(y-1).toFixed(1)+'L'+(x+12)+' '+(y-1).toFixed(1)+'L'+x+' '+(y+20).toFixed(1)+'Z" fill="'+c+'"/>'}).join("")+'</svg>';
 v.innerHTML='<div class="rq">'+
  '<header class="rq-h"><span class="rq-av" aria-hidden="true">'+rumboEl("idle")+'</span><div class="rq-ht"><h2>Rumbo</h2><small>Escrito por personas, sin IA</small></div>'+
   '<button type="button" class="rq-hb" id="rqTemas">'+ico("book")+'<span>Temas</span></button><button type="button" class="rq-hb is-ic" id="rqNew" aria-label="Empezar otra plática">'+ico("refresh")+'</button></header>'+
  '<div class="rq-stage">'+
   '<div class="rq-wall" aria-hidden="true">'+bunt+(S.nick?'<b class="rq-nick">'+esc(S.nick)+'</b>':'')+'<span class="rq-winw"><i></i></span><span class="rq-ward"><i></i><i></i></span><span class="rq-port"><i></i></span><span class="rq-shelf"><i></i><i></i><i></i></span><span class="rq-plant"></span></div>'+
   '<div class="rq-floor" aria-hidden="true"><i class="rq-rug"></i></div>'+
   '<div class="rq-scene"><div class="rq-rb" aria-hidden="true"><i class="rq-pouf"></i>'+rumboEl("sit")+'</div>'+
    '<div class="rq-log" id="rqLog" aria-live="polite">'+L.map(rqBubble).join("")+'</div></div>'+
   '<div class="rq-dock"><div class="rq-sug" id="rqSug"></div>'+
    '<form class="rq-in" id="rqF" autocomplete="off"><input id="rqQ" type="text" maxlength="300" enterkeyhint="send" aria-label="Escribe tu pregunta" placeholder="Pregúntale algo a Rumbo…"><button type="submit" aria-label="Enviar" id="rqSend" disabled>'+ico("next")+'</button></form>'+
    '<p class="rq-aviso">Las decisiones importantes platícalas también con tu orientador.</p></div></div></div>';
 var log=v.querySelector("#rqLog"),Q=v.querySelector("#rqQ"),SB=v.querySelector("#rqSend");
 function sug(){var el=v.querySelector("#rqSug");el.innerHTML=rqSug().map(function(i){return '<button type="button" class="rq-chip" data-i="'+i+'">'+esc(PQ[i].q)+'</button>'}).join("")}
 function down(sm){requestAnimationFrame(function(){log.scrollTo({top:log.scrollHeight,behavior:sm&&!RM()?"smooth":"auto"})})}
 function add(m,keep){if(keep!==false){L.push(m);rqKeep()}log.insertAdjacentHTML("beforeend",rqBubble(m));var e=log.lastElementChild;if(e&&!RM())e.classList.add("is-in");down(true);return e}
 function say(ms,keep){/* Rumbo «escribe» un momento antes de contestar */
  RQ.busy=true;var t=document.createElement("div");t.className="rq-m is-r rq-typing";t.innerHTML='<i></i><i></i><i></i>';log.appendChild(t);down(true);
  var rb=v.querySelector(".rq-rb .rb");if(rb)mood(rb,"think");
  setTimeout(function(){t.remove();ms.forEach(function(m){add(m,keep)});RQ.busy=false;sfx("note");if(rb)mood(rb,ms[0].k==="crisis"?"idle":"happy","jump");sug()},RM()?0:520+Math.random()*300)}
 function ask(i){if(RQ.busy)return;add({w:"u",t:PQ[i].q});say([{w:"r",i:i}])}
 function send(t){t=t.trim();if(!t||RQ.busy)return;var nt=pqN(t);Q.value="";SB.disabled=true;
  if(PQ_CRISIS.test(nt)){add({w:"u",t:t},false);say([{w:"r",k:"crisis"}],false);return}
  add({w:"u",t:t});
  /* el secreto de la plática: preguntarle cómo se veía antes */
  if(/(como|cuando) (eras|te veias|estabas)|antes te veias|te veias antes|rumbo (viejo|clasico|original|de antes)|tu (version|modelo|forma) (anterior|vieja|de antes|original)|como (eras|te veias) antes/.test(nt)){var nw=typeof eggFind==="function"&&eggFind();say([{w:"r",k:"egg",nw:nw?1:0}]);if(nw)setTimeout(function(){sfx("premium")},RM()?0:900);return}
  if(PQ_FUERA.test(nt)){say([{w:"r",k:"fuera"}]);return}
  var w=nt.split(" ").filter(function(x){return x.length>2&&PQ_STOP.indexOf(" "+x+" ")<0});
  var sc=PQ.map(function(p,i){var hay=" "+pqN(p.q+" "+p.k)+" ",s=0;w.forEach(function(x){var st=x.length>4?x.replace(/(es|s)$/,""):x;if(hay.indexOf(" "+st)>-1)s+=x.length>4?2:1});return [s,i]}).filter(function(x){return x[0]>0}).sort(function(a,b){return b[0]-a[0]});
  var car=rqCarIn(t),out=[];
  if(sc.length&&(sc.length===1||sc[0][0]>=sc[1][0]+2||sc[0][0]>=4&&sc[0][0]>sc[1][0])){out.push({w:"r",i:sc[0][1]});var more=sc.slice(1,4).filter(function(x){return x[0]*2>=sc[0][0]}).map(function(x){return x[1]});if(more.length)out.push({w:"r",k:"quiza",o:more})}
  else if(sc.length){out.push({w:"r",k:"quiza",o:sc.slice(0,4).map(function(x){return x[1]})});if(sc[0][0]<=3&&!car)out.push({w:"r",k:"nada",alt:1,q:t.slice(0,300)})}
  else if(!car)out.push({w:"r",k:"nada",q:t.slice(0,300)});
  if(car)out.push({w:"r",k:"car",id:car.id});
  say(out)}
 log.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  if(b.hasAttribute("data-i"))ask(+b.getAttribute("data-i"));
  else if(b.hasAttribute("data-cat")){if(RQ.busy)return;var c=b.getAttribute("data-cat"),cn=PQ_CATS.filter(function(x){return x[0]===c})[0];add({w:"u",t:cn[1]});say([{w:"r",k:"tema",c:c}])}
  else if(b.hasAttribute("data-g")){var g=PQ_GO[b.getAttribute("data-g")];if(g)g[1]()}
  else if(b.hasAttribute("data-car"))openTest(b.getAttribute("data-car"));
  else if(b.hasAttribute("data-egg")){if(S.skin!=="clasico"&&typeof setSkin==="function"){setSkin("clasico");sfx("traje");uiToast("Listo: ahora eres Rumbo Clásico");b.innerHTML="Ver mi armario"+ico("next");var rb=v.querySelector(".rq-rb .rb");if(rb)mood(rb,"joy","jump")}else if(typeof openSkins==="function")openSkins()}
  else if(b.hasAttribute("data-save")){var m=null;for(var k=L.length-1;k>=0;k--)if(L[k].k==="nada"&&!L[k].done){m=L[k];break}if(!m)return;
   var yes=b.getAttribute("data-save")==="1";m.done=yes?1:2;if(yes){S.dudas=(S.dudas||[]).concat([{t:Date.now(),q:m.q}]).slice(-30);save();sfx("guarda")}
   delete m.q;rqKeep();var box=b.closest(".rq-m");if(box)box.outerHTML=rqBubble(m)}});
 v.querySelector("#rqSug").addEventListener("click",function(e){var b=e.target.closest("[data-i]");if(b)ask(+b.getAttribute("data-i"))});
 Q.oninput=function(){SB.disabled=!Q.value.trim()};
 v.querySelector("#rqF").onsubmit=function(e){e.preventDefault();send(Q.value)};
 v.querySelector("#rqNew").onclick=function(){RQ.log=[{w:"r",k:"hola"}];rqKeep();renderRumbo()};
 v.querySelector("#rqTemas").onclick=function(){
  var el=atSub("Todas las dudas",PQ_CATS.map(function(c){return '<section class="rq-all"><h3>'+ico(PQ_ICO[c[0]]||"info")+esc(c[1])+'</h3>'+PQ.map(function(p,i){return p.c===c[0]?'<button type="button" class="rq-opt" data-i="'+i+'">'+esc(p.q)+'</button>':''}).join("")+'</section>'}).join(""),"rq-sub");
  el.addEventListener("click",function(e){var b=e.target.closest("[data-i]");if(!b)return;var x=el.querySelector(".at-x");if(x)x.click();var i=+b.getAttribute("data-i");setTimeout(function(){ask(i)},RM()?0:320)})};
 var rb=v.querySelector(".rq-rb .rb");if(rb)wireRumbo(rb);
 sug();down(false);
}
/* lo de antes abría una subpantalla; ahora todo lleva a la pestaña */
function openPreguntas(){showView("rumbo")}
