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
/* v173: plática casual (saludos, gracias, despedidas, «quién eres») para que Rumbo no conteste «esa no la tengo» a un «¿qué onda?» */
var PQ_CHARLA=[["saludo",/^(hola+|holi+s?|ola+|hey+|ey+|buenas( (tardes|noches|dias))?|buen dia|que (onda|pedo|peo|pex|tal|hubo|show|rollo|cuentas|haces)|q onda|k onda|quiubo|quihubo|wena+s?|saludos|hi|hello|alo)( rumbo| bro| we| wey| guey| amigo)?$/],
 ["como",/^(y )?(como (estas|andas|te va|te sientes|amaneciste)|todo bien|estas bien)( rumbo)?$/],
 ["gracias",/^(muchas |mil )?(gracias+|grax|thx|thanks|ty|gracias rumbo|muy amable|eres (el mejor|lo maximo)|te quiero|ok gracias|va gracias)( rumbo)?$/],
 ["adios",/^(adios+|bye+|nos vemos|hasta luego|chao|chau|me voy|bai|sale bye)( rumbo)?$/],
 ["quien",/^(quien eres|que eres|eres (una )?(ia|robot|bot|humano|persona|real|chatgpt)|como te llamas|cual es tu nombre)( rumbo)?$/],
 ["ok",/^(ok+|okay|va+|vale|sale|si+|no+|aja|mmm+|ah+|oh+|ya|bien|nel|simon|chido|genial|perfecto|(ja|je|ji|ha)+j?|xd+|lol)$/]];
function pqCharla(nt){nt=nt.replace(/[?!¿¡.,]+/g,"").trim();var nc=nt.replace(/([a-z])\1+/g,"$1");for(var i=0;i<PQ_CHARLA.length;i++)if(PQ_CHARLA[i][1].test(nt)||PQ_CHARLA[i][1].test(nc))return PQ_CHARLA[i][0];return null}
var PQ_CHARLA_R={saludo:["¡Qué onda{n}! Aquí andamos. ¿Qué te trae por acá: escoger carrera, el examen, tu familia…?","¡Hola{n}! Qué gusto verte. Cuéntame, ¿qué duda traes de tu carrera?"],
 como:["¡Muy bien, gracias! Con la brújula apuntando al norte, como siempre. ¿Y tú cómo vas con eso de escoger carrera?"],
 gracias:["¡De nada{n}! Aquí sigo para lo que necesites.","¡Para eso estoy! Si te surge otra duda, pregúntame."],
 adios:["¡Nos vemos{n}! Vuelve cuando quieras, aquí te espero en mi puf."],
 quien:["Soy Rumbo, tu brújula para escoger carrera. No soy una IA: mis respuestas las escribieron personas que orientan a estudiantes. Pregúntame lo que quieras de carreras y universidades."],
 ok:["Va. Si quieres, escoge un tema o escríbeme tu duda con tus palabras.","Sale. Aquí abajo tienes unas preguntas por si no sabes por dónde empezar."]};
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
 else if(m.k==="charla"){var rs=PQ_CHARLA_R[m.c]||PQ_CHARLA_R.ok,tx=rs[(m.v||0)%rs.length].replace("{n}",S.nick?", "+S.nick:"");h='<p>'+esc(tx)+'</p>'+(m.c==="saludo"||m.c==="ok"?'<div class="rq-temas">'+PQ_CATS.map(function(c){return '<button type="button" class="rq-tema" data-cat="'+c[0]+'">'+ico(PQ_ICO[c[0]]||"info")+'<b>'+esc(c[1])+'</b></button>'}).join("")+'</div>':'')}
 else if(m.k==="fuera")h='<p>Con eso no te puedo ayudar, pero con todo lo de carreras y universidades sí. ¿Qué te gustaría saber?</p>';
 else if(m.k==="crisis")return '<div class="rq-m is-r is-crisis">'+pqCrisis()+'</div>';
 return '<div class="rq-m is-r">'+h+'</div>'}
/* v163: el cuarto de Rumbo para la plática, dibujado como ilustración: pared cálida con banderines, ventana con cortinas,
   ropero, ojo de buey con un barquito, repisa con libros, notas en la pared, escritorio con pasaporte y silla, duela y tapete.
   preserveAspectRatio xMinYMax: en celular siempre se ve el lado de Rumbo (ventana y ropero); en pantalla ancha, todo. */
function rqRoom(nick){
 var bf=[],C=["#7FB8A4","#5E9FC4","#A9C98B","#E7B65C"];for(var i=0;i<26;i++){var x=14+i*62,y=34+92*(1-Math.pow((x-800)/820,2));bf.push('<path class="rq-fl" style="--k:'+i+'" d="M'+(x-20)+' '+(y-2).toFixed(1)+'L'+(x+20)+' '+(y-2).toFixed(1)+'L'+x+' '+(y+34).toFixed(1)+'Z" fill="'+C[i%4]+'"/>')}
 var pl=[];for(var k=-12;k<=12;k++)pl.push('<path d="M'+(800+k*16)+' 724L'+(800+k*150)+' 1000"/>');
 var leaf=function(cx,cy,s,r,c){return '<path d="M0 0C'+(8*s)+' '+(-14*s)+' '+(26*s)+' '+(-18*s)+' '+(34*s)+' '+(-30*s)+'C'+(20*s)+' '+(-30*s)+' '+(4*s)+' '+(-20*s)+' 0 0Z" fill="'+c+'" transform="translate('+cx+' '+cy+') rotate('+r+')"/>'};
 var plant=function(x,y,s){var o='';[[-70,"#5E9C6C"],[-110,"#6FAF7E"],[-30,"#6FAF7E"],[-150,"#5E9C6C"],[-90,"#7DBB8B"],[-50,"#5E9C6C"],[-130,"#7DBB8B"]].forEach(function(a){o+=leaf(x,y,s,a[0],a[1])});return o};
 var books=function(x,y,list){var o='',cx=x;list.forEach(function(b){o+='<rect x="'+cx+'" y="'+(y-b[1])+'" width="'+b[0]+'" height="'+b[1]+'" rx="2" fill="'+b[2]+'"/><rect x="'+cx+'" y="'+(y-b[1]+8)+'" width="'+b[0]+'" height="3" fill="rgba(255,255,255,.35)"/>';cx+=b[0]+2});return o};
 return '<svg class="rq-room" viewBox="0 0 1600 1000" preserveAspectRatio="xMinYMax slice" aria-hidden="true">'+
  '<defs><linearGradient id="rqWallG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6EBD8"/><stop offset="1" stop-color="#EEDCC0"/></linearGradient>'+
  '<linearGradient id="rqFloorG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6CFA6"/><stop offset="1" stop-color="#D7B888"/></linearGradient>'+
  '<linearGradient id="rqSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE3F6"/><stop offset="1" stop-color="#EEF8FC"/></linearGradient>'+
  '<radialGradient id="rqGoldG" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#F6DE97"/><stop offset=".7" stop-color="#C99B45"/><stop offset="1" stop-color="#A97C30"/></radialGradient>'+
  '<linearGradient id="rqBeam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF6DD" stop-opacity=".55"/><stop offset="1" stop-color="#FFF6DD" stop-opacity="0"/></linearGradient>'+
  '<clipPath id="rqFc"><rect x="0" y="724" width="1600" height="276"/></clipPath></defs>'+
  /* pared, con lambrín abajo */
  '<rect width="1600" height="730" fill="url(#rqWallG)"/><rect y="0" width="1600" height="16" fill="#E8D5B5"/>'+
  '<rect y="500" width="1600" height="224" fill="#E9D6B6" opacity=".55"/><rect y="494" width="1600" height="10" rx="3" fill="#DCC5A0"/>'+
  '<g stroke="#D9C29C" stroke-width="3" opacity=".7">'+(function(){var o='';for(var x=40;x<1600;x+=120)o+='<path d="M'+x+' 516V710"/>';return o})()+'</g>'+
  /* ventana con cortinas */
  '<rect x="54" y="138" width="300" height="400" rx="10" fill="#FFF9EE"/><rect x="72" y="156" width="264" height="364" rx="4" fill="url(#rqSky)"/>'+
  '<g fill="#fff" opacity=".95"><ellipse cx="140" cy="230" rx="34" ry="14"/><ellipse cx="166" cy="220" rx="26" ry="16"/><ellipse cx="270" cy="300" rx="30" ry="11"/></g>'+
  '<g fill="#9CC9A0"><ellipse cx="110" cy="520" rx="70" ry="54"/><ellipse cx="230" cy="526" rx="80" ry="48"/><ellipse cx="320" cy="516" rx="50" ry="56"/></g><g fill="#86B98C"><ellipse cx="170" cy="530" rx="50" ry="30"/></g>'+
  '<rect x="200" y="156" width="10" height="364" fill="#FFF9EE"/><rect x="72" y="334" width="264" height="10" fill="#FFF9EE"/>'+
  '<rect x="40" y="532" width="328" height="20" rx="5" fill="#F3E7D2"/><rect x="40" y="548" width="328" height="6" rx="3" fill="#D8C3A0"/>'+
  '<rect x="20" y="112" width="372" height="10" rx="5" fill="#8B6038"/><circle cx="22" cy="117" r="10" fill="#8B6038"/><circle cx="390" cy="117" r="10" fill="#8B6038"/>'+
  '<path d="M30 120H118C112 220 120 330 104 420C98 480 110 540 100 590H30Z" fill="#EAC98F"/><path d="M54 124C58 260 50 420 60 588M84 124C80 260 90 420 80 588" stroke="#D6AF6E" stroke-width="5" fill="none"/>'+
  '<path d="M382 120H296C302 220 292 330 308 420C314 480 302 540 312 590H382Z" fill="#EAC98F"/><path d="M356 124C352 260 362 420 350 588M326 124C330 260 320 420 334 588" stroke="#D6AF6E" stroke-width="5" fill="none"/>'+
  '<path d="M104 400Q140 410 176 398M300 400Q270 410 236 398" stroke="#C99B5A" stroke-width="7" fill="none" stroke-linecap="round" opacity="0"/>'+
  /* banderines */
  '<path d="M-10 32Q800 220 1610 32" fill="none" stroke="#9AA9AE" stroke-width="3"/>'+bf.join("")+
  /* nombre en la pared */
  (nick?'<text x="820" y="196" text-anchor="middle" font-family="var(--ff),system-ui,sans-serif" font-weight="900" font-size="76" fill="#2F5D73" opacity=".82" transform="rotate(-3 820 170)">'+esc(nick).slice(0,14)+'</text>':'')+
  /* ropero, con una caja y una planta arriba */
  '<rect x="420" y="246" width="40" height="14" fill="#D9B27A"/><rect x="430" y="196" width="120" height="58" rx="3" fill="#D9B27A"/><rect x="430" y="196" width="120" height="14" fill="#C99E64"/><rect x="478" y="210" width="24" height="44" fill="#E8C690" opacity=".6"/>'+
  '<rect x="580" y="212" width="40" height="42" rx="5" fill="#C77D4F"/>'+plant(600,214,1.1)+
  '<rect x="404" y="254" width="262" height="22" rx="5" fill="#2E6487"/><rect x="414" y="272" width="242" height="500" rx="4" fill="#4381A8"/><rect x="636" y="272" width="20" height="500" fill="#36709A"/>'+
  '<rect x="430" y="292" width="98" height="440" rx="6" fill="none" stroke="#33698D" stroke-width="5"/><rect x="540" y="292" width="88" height="440" rx="6" fill="none" stroke="#33698D" stroke-width="5"/>'+
  '<rect x="510" y="470" width="9" height="56" rx="4.5" fill="#F0CE7A"/><rect x="550" y="470" width="9" height="56" rx="4.5" fill="#F0CE7A"/>'+
  '<rect x="424" y="770" width="20" height="18" fill="#2E6487"/><rect x="626" y="770" width="20" height="18" fill="#2E6487"/>'+
  /* ojo de buey */
  '<circle cx="830" cy="350" r="92" fill="url(#rqGoldG)"/><circle cx="830" cy="350" r="68" fill="#A9DCF4"/><path d="M762 360H898A68 68 0 0 1 762 360Z" fill="#3C86B6"/><path d="M765 370H895" stroke="#5FA3CF" stroke-width="6"/>'+
  '<path d="M822 300V352M824 304L852 348H824ZM818 312L796 348H818Z" fill="#fff" stroke="#E9EEF2" stroke-width="2"/><path d="M800 352H858L850 364H808Z" fill="#B5643C"/>'+
  '<g fill="#B48433">'+[0,45,90,135,180,225,270,315].map(function(a){return '<circle cx="'+(830+80*Math.cos(a*Math.PI/180)).toFixed(1)+'" cy="'+(350+80*Math.sin(a*Math.PI/180)).toFixed(1)+'" r="5"/>'}).join("")+'</g>'+
  /* repisa con libros, planta y frasco */
  '<rect x="1180" y="330" width="340" height="16" rx="4" fill="#8B6038"/><path d="M1210 346L1230 380H1222L1206 346ZM1480 346L1460 380H1468L1484 346Z" fill="#6E4A2B"/>'+
  books(1196,330,[[26,92,"#E07A5F"],[22,104,"#3D5A80"],[30,84,"#81B29A"],[20,98,"#F2CC8F"],[26,78,"#5E9FC4"]])+'<rect x="1350" y="292" width="44" height="38" rx="6" fill="#CFE6EE" opacity=".9"/><rect x="1410" y="300" width="38" height="30" rx="5" fill="#C77D4F"/>'+plant(1429,302,1)+
  /* notas en la pared */
  '<g><rect x="1260" y="410" width="58" height="58" rx="3" fill="#FFF3C4" transform="rotate(-6 1289 439)"/><rect x="1334" y="420" width="66" height="54" rx="3" fill="#fff" transform="rotate(4 1367 447)"/><rect x="1342" y="428" width="50" height="32" fill="#9ED3F0" transform="rotate(4 1367 447)"/><rect x="1420" y="408" width="54" height="54" rx="3" fill="#FFD7C4" transform="rotate(-3 1447 435)"/>'+
  '<circle cx="1288" cy="414" r="5" fill="#E07A5F"/><circle cx="1368" cy="424" r="5" fill="#3D5A80"/><circle cx="1447" cy="412" r="5" fill="#81B29A"/></g>'+
  /* zoclo y piso de duela */
  '<rect y="712" width="1600" height="16" fill="#D9C19A"/><rect y="724" width="1600" height="276" fill="url(#rqFloorG)"/>'+
  '<g clip-path="url(#rqFc)" stroke="#C9A877" stroke-width="2.4" opacity=".55">'+pl.join("")+'<path d="M0 790H1600M0 880H1600" stroke-width="1.6"/></g>'+
  /* luz de la ventana */
  '<path d="M72 552L336 552L760 1000L180 1000Z" fill="url(#rqBeam)" opacity=".6"/>'+
  /* escritorio con pasaporte, lapicero y cuadernos; silla amarilla */
  '<rect x="1170" y="612" width="400" height="20" rx="5" fill="#C69466"/><rect x="1180" y="632" width="380" height="12" fill="#A97A50"/><rect x="1190" y="644" width="18" height="236" fill="#A97A50"/><rect x="1532" y="644" width="18" height="236" fill="#A97A50"/><rect x="1400" y="644" width="150" height="110" rx="4" fill="#B98858"/><rect x="1462" y="690" width="26" height="7" rx="3.5" fill="#F0CE7A"/>'+
  '<rect x="1390" y="532" width="62" height="80" rx="5" fill="#26406B" transform="rotate(-8 1421 572)"/><path d="M1410 556L1421 578L1432 556" stroke="#E7C25E" stroke-width="4" fill="none" transform="rotate(-8 1421 572)"/>'+
  '<rect x="1480" y="560" width="36" height="52" rx="6" fill="#C77D4F"/><path d="M1488 560L1480 520M1498 560L1500 512M1508 560L1520 524" stroke-width="6" stroke-linecap="round" stroke="#3D5A80"/><path d="M1498 560L1500 512" stroke="#E07A5F" stroke-width="6" stroke-linecap="round"/>'+
  '<rect x="1250" y="592" width="110" height="20" rx="3" fill="#81B29A"/><rect x="1258" y="576" width="96" height="18" rx="3" fill="#F2CC8F"/>'+
  '<path d="M1120 560Q1124 540 1144 540H1212Q1232 540 1234 560L1228 690H1126Z" fill="#E9B949"/><rect x="1100" y="684" width="150" height="26" rx="12" fill="#F2C75A"/><path d="M1114 710L1104 880M1236 710L1246 880M1130 710L1138 850M1220 710L1212 850" stroke="#8B6038" stroke-width="9" stroke-linecap="round"/>'+
  /* tapete redondo donde está el puf, y una planta grande en la esquina */
  '<ellipse cx="300" cy="910" rx="330" ry="84" fill="#A6CDB6"/><ellipse cx="300" cy="910" rx="262" ry="62" fill="none" stroke="#8DBCA1" stroke-width="12"/><ellipse cx="300" cy="910" rx="190" ry="42" fill="none" stroke="#B9D9C6" stroke-width="8"/>'+
  '</svg>'}
var RQ_POUF='<svg class="rq-pouf" viewBox="0 0 200 110" aria-hidden="true"><ellipse cx="100" cy="100" rx="96" ry="10" fill="#14323F" opacity=".14"/><path d="M14 40C14 22 186 22 186 40V78C186 104 14 104 14 78Z" fill="#D8BC8E"/><path d="M14 56C40 70 160 70 186 56" stroke="#C4A574" stroke-width="3" fill="none"/><ellipse cx="100" cy="38" rx="86" ry="18" fill="#EBD5AE"/><circle cx="100" cy="38" r="4" fill="#C4A574"/><path d="M40 34Q70 46 100 38Q130 30 160 42" stroke="#D9BF92" stroke-width="2.4" fill="none"/></svg>';
/* v176: manos de la pose sentada, en el mismo ángulo que la cabeza (dibujadas mirando a la izquierda; el espejo las voltea).
   v180: sin piernas; está hundido en el puf y las manos descansan sobre la orilla. */
var RQ_DEFS='<defs><radialGradient id="rqG" cx=".38" cy=".25" r=".85"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#F7F6F3"/><stop offset="1" stop-color="#C3CADB"/></radialGradient><linearGradient id="rqH" gradientUnits="userSpaceOnUse" x1="0" y1="-4" x2="0" y2="12"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#F6F7FA"/><stop offset="1" stop-color="#C9D1E2"/></linearGradient><linearGradient id="rqJ"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#FBFBFC"/><stop offset="1" stop-color="#CDD4E4"/></linearGradient></defs>';
function rqMano(){/* v177: guante de una sola silueta. Cada dedo es un trazo curvo: sale del nudillo, dobla en la orilla del cojín y cuelga */
 var D=[["M4.2 -1.8Q6.5 1.6 5.9 6.2",4.5],["M-3.4 -1.8Q-5.4 2 -4.7 7.2",4.7],["M.4 -1.8Q.9 3 .6 8.6",5]],T=["M-3.4 -4.2Q-8.4 -4.4 -11 -.4",4.5],
  P="M-6 -2.6C-6.2 -6 -4.4 -7.6 -3.4 -10L4.6 -10C5.2 -7.6 7 -5.8 6.8 -2.4C6.4 1.4 -5.6 1.6 -6 -2.6Z",C="M-4.2 -8.8L-5.8 -13.6Q.6 -15.6 7 -13.6L5.4 -8.8Q.6 -7.4 -4.2 -8.8Z";
 var l=function(d,c,w,o){return '<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"'+(o?' opacity="'+o+'"':'')+'/>'};
 var sil=function(c,e){var h="";D.concat([T]).forEach(function(q){h+=l(q[0],c,q[1]+e)});return h+'<path d="'+P+'" fill="'+c+'" stroke="'+c+'" stroke-width="'+e+'" stroke-linejoin="round"/>'};
 var h='<path d="'+C+'" fill="#717C9A" stroke="#717C9A" stroke-width="2.1"/>'+sil("#717C9A",2.1);
 /* pulgar, recostado sobre el cojín */
 h+=l(T[0],"url(#rqH)",T[1])+l("M-5.6 -2.6Q-8.6 -2 -10.2 .6","#B9C2D7",1.1,.8)+l("M-6 -5.2Q-8.6 -4.8 -10.4 -2.6","#FFFFFF",1.1);
 D.forEach(function(q,k){h+=(k?l(q[0],"#A3ADC6",q[1]+1.1):"")+l(q[0],"url(#rqH)",q[1])});
 /* sombra a un costado de cada dedo, y el pliegue donde dobla */
 h+=l("M7.4 1.6Q7.6 4 7 6.4","#B4BDD3",1,.8)+l("M-3 2.6Q-3 5 -3.1 7.2","#B4BDD3",1,.7)+l("M2.4 2.8Q2.5 6 2.2 8.6","#B4BDD3",1,.7)+
  l("M-6.1 3Q-6.3 5 -5.9 6.8","#FFFFFF",1,.95)+l("M-.6 3.2Q-.6 6 -.7 8","#FFFFFF",1,.95)+l("M4.9 2.6Q5.1 4.4 4.9 5.8","#FFFFFF",.9,.95);
 /* dorso con luz arriba; el nudillo de cada dedo hace un bultito */
 h+='<path d="M-6 -2.6C-6.2 -6 -4.4 -7.6 -3.4 -10L4.6 -10C5.2 -7.6 7 -5.8 6.8 -2.4C6.8 -.4 5.2 .7 3.7 .2C2.7 1.5 -.4 1.5 -1.4 .3C-3 1.2 -5.7 .2 -6 -2.6Z" fill="url(#rqG)"/>'+
  l("M-5.4 -.9C-4.6 .7 -2.6 .9 -1.4 .3C-.4 1.5 2.7 1.5 3.7 .2C4.9 .6 6 .1 6.5 -.9","#C3CBDD",.7,.9)+
  l("M-2.7 -5.2Q-3.2 -3.8 -3.2 -2.4M.7 -5.6V-2.4M3.9 -5.2Q4.5 -3.8 4.5 -2.4","#98A2BD",.95)+l("M-4.4 -4.4Q-4 -6.4 -2.9 -7.8","#FFFFFF",1.1);
 /* puño acolchado, con su sombra sobre la muñeca */
 return h+l("M-3.2 -8Q.8 -6.6 4.6 -8","#A9B2C9",1.3,.65)+'<path d="'+C+'" fill="url(#rqG)" stroke="#8A94B0" stroke-width=".6"/>'+l("M-4.4 -10.4Q.6 -9 5.6 -10.4","#B4BDD3",.9,.9)+l("M-4.8 -12Q.6 -10.6 6 -12","#B4BDD3",.9,.9)}
function rqMix(c,k,to){var h=function(x){return [1,3,5].map(function(i){return parseInt(x.substr(i,2),16)})},a=h(c),b=h(to);return "#"+a.map(function(v,i){v=Math.round(v+(b[i]-v)*k);return (v<16?"0":"")+v.toString(16)}).join("")}
function rqTenis(c){var I=rqMix(c,.62,"#1D2C55"),S=' stroke="'+I+'" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round"',W=' stroke="#7C6A58" stroke-width="1.2" stroke-linejoin="round"';
 /* v181: tenis suelto, sin pierna: en la boca se asoma una bolita de calcetín, como el puño de los guantes */
 /* suela: banda gruesa que rodea la punta y se va angostando hacia el talón; abajo se ve un poco la planta */
 return '<path d="M11.2 3C12 7 11 9.2 8.6 10.2L-3.6 14.2C-9.6 15.8 -14.8 12.8 -14.2 6.4Z" fill="#B99B74"'+W+'/><path d="M11.4 2.4C11.8 5.8 10.8 7.6 8.6 8.4L-4 12.2C-9.8 13.6 -14.6 10.6 -14 5Z" fill="url(#rqC)"'+W+'/><path d="M-12.4 8.6C-10.4 11 -7.4 11.2 -4 10.2L9.4 6" stroke="'+c+'" stroke-width=".9" fill="none" opacity=".75"/>'+
  /* empeine y puntera */
  '<path d="M10 -7.6C11.4 -4 11.8 -.6 11.4 2.8C10.6 4.4 9.2 5 7.4 5.6L-4.2 9.2C-9.4 10.6 -14.4 8 -14 3C-13.6 -1.4 -9.2 -3.8 -5.2 -4.2C-3 -5 -1.4 -6.6 -.2 -8.6Z" fill="url(#rqU)"'+S+'/>'+
  '<path d="M9 -5C10.4 -1.6 10.4 1.4 9.8 3.2C8.4 4.2 6.6 4.6 5.2 5C7.4 2 8.4 -1.4 9 -5Z" fill="'+I+'" opacity=".35"/>'+
  '<path d="M-4.6 9C-2.4 5 -2.6 -.6 -5.2 -4" fill="none" stroke="'+I+'" stroke-width=".9" stroke-linecap="round" opacity=".75"/><path d="M-11.6 1.6C-10.8 -.8 -8.8 -2 -6.8 -2.2" stroke="#fff" stroke-width="1.7" fill="none" stroke-linecap="round" opacity=".75"/><circle cx="-12" cy="4.4" r=".7" fill="#fff" opacity=".6"/>'+
  /* calcetín, cuello, lengüeta y agujetas */
  '<path d="M.2 -8.4C-.4 -12.6 2.4 -13.6 5.2 -13.4C8.4 -13.2 10.4 -11.8 9.9 -7.8Z" fill="url(#rqS)"'+W+'/><path d="M2 -11.4Q4.4 -12.4 7 -11.8" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M-.4 -8.4C1.6 -6.8 7.8 -6.4 10 -7.6C9.6 -5.2 1.4 -4.8 -.4 -8.4Z" fill="'+I+'"'+S+'/>'+
  '<path d="M-2.6 -3.2C-2 -5.4 -1 -7.8 .4 -9.8C2.2 -9.6 3.6 -8.4 4 -6.6C2.8 -4 1.2 -1.6 -.8 -.2Z" fill="'+rqMix(c,.25,"#ffffff")+'"'+S.replace("1.35","1")+'/>'+
  '<path d="M-3.2 -2.6L2 -1.4M-2.2 -4.6L3.2 -3.4M-1.2 -6.6L4.2 -5.4M-3.2 -2.6L3.2 -3.4M-2.2 -4.6L4.2 -5.4" stroke="'+I+'" stroke-width="1.7" stroke-linecap="round" opacity=".5"/><path d="M-3.2 -2.9L2 -1.7M-2.2 -4.9L3.2 -3.7M-1.2 -6.9L4.2 -5.7M-3.2 -2.9L3.2 -3.7M-2.2 -4.9L4.2 -5.7" stroke="#FFF9EC" stroke-width="1.05" stroke-linecap="round"/>'}
function rqPies(svg,root,pf){var sk=svg.getAttribute("data-skin"),c=sk&&RUMBO.SKINS[sk]?RUMBO.SKINS[sk].boot:svg.classList.contains("rbx-U")?"#3F78C8":"#8B5231",g=document.createElementNS("http://www.w3.org/2000/svg","g");
 var rg=function(n,x,y,r,a){return '<radialGradient id="'+n+'" gradientUnits="userSpaceOnUse" cx="'+x+'" cy="'+y+'" r="'+r+'">'+a.map(function(q){return '<stop offset="'+q[0]+'" stop-color="'+q[1]+'"/>'}).join("")+'</radialGradient>'};
 /* quietos, frente al puf como si estuviera sentado con los pies al aire: puntas arriba, sin sombra */
 var pie=function(k,x,y,z,a){return '<g class="'+k+'"><g transform="translate('+x+' '+y+') rotate('+a+') scale('+z+')">'+rqTenis(c)+'</g></g>'};
 g.setAttribute("class","rq-pies");g.innerHTML='<defs>'+rg("rqU",-7,-1,20,[[0,rqMix(c,.38,"#ffffff")],[.35,c],[1,rqMix(c,.5,"#1D2C55")]])+rg("rqC",-6,5,19,[[0,"#FFFFFF"],[.6,"#F1E7D4"],[1,"#C9B491"]])+'<linearGradient id="rqS"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#F4EBDA"/><stop offset="1" stop-color="#CDBB9C"/></linearGradient></defs>'+
  pie("rq-pieL",39.8,86,.62,12)+pie("rq-pieR",58.6,87.4,.71,8);
 root.insertBefore(g,pf.nextSibling)}
function rqAngulo(rb,svg,root,pf){var NS="http://www.w3.org/2000/svg";
 var mk=function(k,h){var g=document.createElementNS(NS,"g");g.setAttribute("class",k);g.innerHTML=h;return g};
 var hd=mk("rq-manos",RQ_DEFS+'<g class="rq-mL"><g transform="translate(22.6 74.4) scale(1 .84) rotate(32) scale(-.65 .65)">'+rqMano()+'</g></g><g class="rq-mR"><g transform="translate(77.6 74.8) scale(1 .84) rotate(-32) scale(.74)">'+rqMano()+'</g></g>');
 root.insertBefore(hd,pf.nextSibling);
 var a=hd.querySelector(".rq-mL"),b=hd.querySelector(".rq-mR"),L0=svg.querySelector(".rk-handL"),R0=svg.querySelector(".rk-handR"),was="";
 /* el motor avisa si cada mano está en reposo: entonces se ve la apoyada; si gesticula, la articulada */
 /* la articulada (saluda, piensa): del mismo tamaño que la apoyada de su lado y con el mismo volumen */
 [[L0,-.76],[R0,.94]].forEach(function(q){if(!q[0])return;var g=q[0].lastElementChild,m=/^translate\([^)]*\)/.exec(g.getAttribute("transform")||"");if(m&&!q[0].querySelector(".rk-prop"))g.setAttribute("transform",m[0]+" scale("+q[1]+" "+Math.abs(q[1])+")");[].forEach.call(g.querySelectorAll('[fill="#FFFDF8"]'),function(e){e.setAttribute("fill","url(#rqJ)")})});
 svg.__rqH=function(l,r){var k=l+"|"+r;if(k===was)return;was=k;a.classList.toggle("off",!l);b.classList.toggle("off",!r);if(L0)L0.classList.toggle("rq-off",l);if(R0)R0.classList.toggle("rq-off",r)};svg.__rqH(!svg.getAttribute("data-pose-l"),true);
 rb.classList.add("rq-ang")}
function rqLimbs(rb){if(!rb)return;var svg=rb.querySelector("svg"),B=svg&&svg.querySelector(".rk-body");if(!B||svg.querySelector(".rq-limbs"))return;
 /* v175: con el Rumbo de siempre, el gorro se cambia por el de tres cuartos (los trajes traen el suyo) */
 if(svg.classList.contains("rbx-U")&&!svg.hasAttribute("data-skin")&&rb.hasAttribute("data-side")){var h0=svg.querySelector(".rk-hat"),tg=document.createElementNS("http://www.w3.org/2000/svg","g");tg.innerHTML=RUMBO.hat34("rq34");if(h0){h0.parentNode.replaceChild(tg.firstChild,h0);svg.setAttribute("data-h34","1")}[].forEach.call(B.querySelectorAll('path[fill="#D9534F"]'),function(e){e.style.display="none"})}
 var NS="http://www.w3.org/2000/svg",mk=function(c,h){var g=document.createElementNS(NS,"g");g.setAttribute("class","rq-limbs "+c);g.innerHTML=h;return g};
 /* v180: puf tipo costal, con volumen: el respaldo se levanta detrás de él, y por delante el cojín se hunde al centro (donde
    cae su peso) y sube a los lados, donde apoya las manos */
 var PS='stroke="#2B5F5B" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"',ln=function(d,c,w,o){return '<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" opacity="'+o+'"/>'};
 var LIP="M14 78C15 71.4 23 70 29.4 72.6C36 75.6 43 76.8 50 76.8C57 76.8 64 75.6 70.6 72.6C77 70 85 71.4 86 78",PF=LIP+"C88.4 86 87 94.4 78 97.8Q50 103 22 97.8C13 94.4 11.6 86 14 78Z";
 var pb=mk("rq-pb",'<defs><radialGradient id="rqPa" gradientUnits="userSpaceOnUse" cx="36" cy="74" r="56"><stop offset="0" stop-color="#8FD0C8"/><stop offset=".4" stop-color="#5FA9A2"/><stop offset=".75" stop-color="#46877F"/><stop offset="1" stop-color="#2F6662"/></radialGradient><linearGradient id="rqPb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7CC0B8"/><stop offset="1" stop-color="#3B7A74"/></linearGradient><clipPath id="rqPc"><path d="'+PF+'"/></clipPath></defs>'+
  '<ellipse cx="50" cy="99.8" rx="42" ry="4" fill="#5A3F22" opacity=".24"/><path d="M15 80C12.6 69 22 63.4 34 65C44 66.4 56 66.4 66 65C78 63.4 87.4 69 85 80Z" fill="url(#rqPb)" '+PS+'/>'+ln("M19 70.4Q23 66.6 31 66.8","#B5E3DD",1.3,.7));
 var pf=mk("rq-pf",'<path d="'+PF+'" fill="url(#rqPa)"/><g clip-path="url(#rqPc)">'+
  /* orilla redonda con luz */
  ''+ln("M17 78.6C18.6 74.4 24 73.6 29 75.6C36 78.8 43 80.2 50 80.2C57 80.2 64 78.8 71 75.6C76 73.6 81.4 74.4 83 78.6","#B5E3DD",1.6,.6)+
  /* gajos cosidos y arrugas donde lo aplasta */
  ln("M34 77.6C28.6 84 27 91 30 100","#2B5F5B",1,.6)+ln("M66 77.6C71.4 84 73 91 70 100","#2B5F5B",1,.6)+ln("M35.4 78.4C30.2 84.6 28.6 91 31.4 99","#A5DAD3",.6,.7)+ln("M67.4 78.4C72.6 84.6 74.2 91 71.4 99","#A5DAD3",.6,.55)+
  /* el cojín cede bajo cada mano: pliegues que siguen los dedos */
  ln("M72.6 83.6Q78 86 83.6 82.8","#2B5F5B",1.1,.55)+ln("M16.4 81.6Q21 84.4 26.4 82.4","#2B5F5B",1.1,.55)+
  ln("M42.6 80.6Q41.6 83.4 42 86","#2B5F5B",1,.4)+ln("M50 81.2V84.4","#2B5F5B",1,.35)+ln("M57.4 80.6Q58.4 83.4 58 86","#2B5F5B",1,.4)+
  ln("M22 84Q19.6 88 21.4 92","#D6F2EE",2,.35)+ln("M40 90Q50 92 58 90.4","#D6F2EE",2.2,.16)+'<path d="M10 93Q50 106 90 93V106H10Z" fill="#1F4F4B" opacity=".22"/></g><path d="'+PF+'" fill="none" '+PS+'/>');
 var root=B.parentNode;root.insertBefore(pb,root.firstChild);root.insertBefore(pf,B.nextSibling);
 rb.setAttribute("data-idle","nod,sway,compass,wave,nod");rb.classList.add("rq-own");
 rqPies(svg,root,pf);if(svg.classList.contains("rbx-U"))rqAngulo(rb,svg,root,pf)}
function renderRumbo(){
 var v=$("#v-rumbo");if(!v)return;var L=rqLoad();if(!L.length){L.push({w:"r",k:"hola"});rqKeep()}
 /* v163: la plática pasa en el cuarto de Rumbo (dibujado completo en rqRoom) y él sentado en su puf, con las piernas colgando */
 v.innerHTML='<div class="rq">'+
  '<header class="rq-h"><span class="rq-av" aria-hidden="true">'+rumboEl("idle")+'</span><div class="rq-ht"><h2>Rumbo</h2><small>Escrito por personas, sin IA</small></div>'+
   '</header>'+
  '<div class="rq-stage">'+
   rqRoom(S.nick)+
   '<div class="rq-scene"><div class="rq-rb" aria-hidden="true">'+rumboEl("dangle left").replace('data-mood="idle"','data-mood="idle" data-side=".64"')+'</div>'+
    '<div class="rq-log" id="rqLog" aria-live="polite">'+L.map(rqBubble).join("")+'</div></div>'+
   '<div class="rq-dock"><div class="rq-acts"><button type="button" class="rq-hb" id="rqTemas">'+ico("book")+'<span>Temas</span></button><button type="button" class="rq-hb is-ic" id="rqNew" aria-label="Empezar otra plática">'+ico("refresh")+'</button></div><div class="rq-sug" id="rqSug"></div>'+
    '<form class="rq-in" id="rqF" autocomplete="off"><input id="rqQ" type="text" maxlength="300" enterkeyhint="send" aria-label="Escribe tu pregunta" placeholder="'+(innerWidth<600?'Pregúntale algo…':'Pregúntale algo a Rumbo…')+'"><button type="submit" aria-label="Enviar" id="rqSend" disabled>'+ico("next")+'</button></form>'+
    '<p class="rq-aviso">Las decisiones importantes platícalas también con tu orientador.</p></div></div></div>';
 rqLimbs(v.querySelector(".rq-rb .rb"));/* v189: la barra para escribir va junto a Rumbo; la plática deja libre lo que mide la barra (cambia con las sugerencias) */(function(){var st=v.querySelector(".rq-stage"),dk=v.querySelector(".rq-dock");if(!st||!dk)return;var m=function(){st.style.setProperty("--dockh",dk.offsetHeight+"px")};m();if(window.ResizeObserver)new ResizeObserver(m).observe(dk)})();var log=v.querySelector("#rqLog"),Q=v.querySelector("#rqQ"),SB=v.querySelector("#rqSend");
 function sug(){var el=v.querySelector("#rqSug");el.innerHTML=rqSug().map(function(i){return '<button type="button" class="rq-chip" data-i="'+i+'">'+esc(PQ[i].q)+'</button>'}).join("")}
 function down(sm){requestAnimationFrame(function(){/* v178: si la respuesta no cabe, se muestra desde su principio (no se corta arriba); si cabe, al fondo */
  var last=log.__from&&log.__from.isConnected?log.__from:log.lastElementChild,top=log.scrollHeight;if(last&&log.scrollHeight-last.offsetTop>log.clientHeight-10){var pt=parseFloat(getComputedStyle(log).paddingTop)||0;top=Math.max(0,last.offsetTop-pt+4)}
  log.scrollTo({top:top,behavior:sm&&!RM()?"smooth":"auto"})})}
 function add(m,keep){if(keep!==false){L.push(m);rqKeep()}log.insertAdjacentHTML("beforeend",rqBubble(m));var e=log.lastElementChild;if(!log.__batch)log.__from=null;else if(!log.__from)log.__from=e;if(e&&!RM())e.classList.add("is-in");down(true);return e}
 function say(ms,keep){/* Rumbo «escribe» un momento antes de contestar */
  RQ.busy=true;var t=document.createElement("div");t.className="rq-m is-r rq-typing";t.innerHTML='<i></i><i></i><i></i>';log.appendChild(t);down(true);
  var rb=v.querySelector(".rq-rb .rb");if(rb)mood(rb,"think");
  setTimeout(function(){t.remove();var said=[];log.__from=null;log.__batch=true;ms.forEach(function(m){var e=add(m,keep);var pp=e&&e.querySelector("p");if(pp)said.push(pp.textContent)});log.__batch=false;down(true);RQ.busy=false;sfx("note");
   /* v176: mueve la boca al ritmo de lo que contesta, como en el resto de la app (RUMBO.talk); en crisis no gesticula */
   if(rb&&ms[0].k==="crisis")mood(rb,"idle");
   else if(rb){var tx=said.join(" ").slice(0,44),dur=typeof RUMBO!=="undefined"&&RUMBO.talk&&!RM()?RUMBO.talk(rb,tx,{cps:6}):0;/* v177: más despacio (6 letras por segundo) y unos 7 s como mucho */mood(rb,dur?"happy":"talk","nod");rb.classList.add("rq-talk");clearTimeout(rb.__tk);rb.__tk=setTimeout(function(){rb.classList.remove("rq-talk");if(rb.isConnected)mood(rb,"happy")},Math.max(2800,dur*1000))}sug()},RM()?0:520+Math.random()*300)}
 function ask(i){if(RQ.busy)return;add({w:"u",t:PQ[i].q});say([{w:"r",i:i}])}
 function send(t){t=t.trim();if(!t||RQ.busy)return;var nt=pqN(t);Q.value="";SB.disabled=true;
  if(PQ_CRISIS.test(nt)){add({w:"u",t:t},false);say([{w:"r",k:"crisis"}],false);return}
  add({w:"u",t:t});
  /* el secreto de la plática: preguntarle cómo se veía antes */
  if(/(como|cuando) (eras|te veias|estabas)|antes te veias|te veias antes|rumbo (viejo|clasico|original|de antes)|tu (version|modelo|forma) (anterior|vieja|de antes|original)|como (eras|te veias) antes/.test(nt)){var nw=typeof eggFind==="function"&&eggFind();say([{w:"r",k:"egg",nw:nw?1:0}]);if(nw)setTimeout(function(){sfx("premium")},RM()?0:900);return}
  var ch=pqCharla(nt);if(ch){say([{w:"r",k:"charla",c:ch,v:Math.floor(Math.random()*4)}]);return}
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
 v.querySelector("#rqNew").onclick=function(){var rb0=v.querySelector(".rq-rb .rb");if(rb0&&typeof RUMBO!=="undefined"&&RUMBO.stopTalk)RUMBO.stopTalk(rb0);RQ.log=[{w:"r",k:"hola"}];rqKeep();renderRumbo()};
 v.querySelector("#rqTemas").onclick=function(){
  var el=atSub("Todas las dudas",PQ_CATS.map(function(c){return '<section class="rq-all"><h3>'+ico(PQ_ICO[c[0]]||"info")+esc(c[1])+'</h3>'+PQ.map(function(p,i){return p.c===c[0]?'<button type="button" class="rq-opt" data-i="'+i+'">'+esc(p.q)+'</button>':''}).join("")+'</section>'}).join(""),"rq-sub");
  el.addEventListener("click",function(e){var b=e.target.closest("[data-i]");if(!b)return;var x=el.querySelector(".at-x");if(x)x.click();var i=+b.getAttribute("data-i");setTimeout(function(){ask(i)},RM()?0:320)})};
 var rb=v.querySelector(".rq-rb .rb");if(rb)wireRumbo(rb);
 sug();down(false);
}
/* lo de antes abría una subpantalla; ahora todo lleva a la pestaña */
function openPreguntas(){showView("rumbo")}
