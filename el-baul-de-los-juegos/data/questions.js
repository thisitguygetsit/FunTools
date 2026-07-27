/* ============================================================
   El Baúl de los Juegos — data/questions.js
   Banco de preguntas de todos los juegos.

   Para añadir preguntas: copia un objeto existente del juego
   correspondiente, cambia el `id` (debe ser único) y edita los
   campos. No hace falta tocar ningún otro archivo.

   Campos comunes:
   - id                 identificador único
   - game               id del juego (ver data/games.js)
   - difficulty         'beginner' | 'intermediate'
   - category           tema o destreza de la pregunta
   - discoverSpanish    mini-introducción (etapa DESCUBRE)
   - prompt             enunciado que ve el estudiante
   - options            opciones (o palabras en Sentence Builder)
   - correctAnswer      respuesta correcta
   - hintSpanish        pista opcional
   - explanationSpanish explicación breve (etapa APRENDE)
   - exampleEnglish     ejemplo extra en inglés
   - takeawaySpanish    idea clave para recordar
   - points             puntos de la pregunta
   Campos extra:
   - audioText          (Listening) frase que se lee en voz alta
   - english / spanish  (Vocabulary Match) pareja de palabras
   ============================================================ */

/* global window */

window.BAUL_QUESTIONS = {

  /* ==========================================================
     SENTENCE BUILDER — ordenar palabras (12 preguntas)
     `options` son las palabras disponibles (se barajan solas).
     ========================================================== */
  'sentence-builder': [
    {
      id: 'sb-01',
      game: 'sentence-builder',
      difficulty: 'beginner',
      category: 'Sujeto obligatorio',
      discoverSpanish:
        'En español decimos «Soy estudiante», pero en inglés el sujeto (I, ' +
        'you, she…) casi nunca se puede omitir.',
      prompt: 'Construye en inglés: «Soy estudiante».',
      options: ['I', 'am', 'a', 'student'],
      correctAnswer: 'I am a student',
      hintSpanish: 'Empieza con el sujeto: I.',
      explanationSpanish:
        'En inglés el sujeto es obligatorio. «Soy estudiante» necesita «I» ' +
        'al principio, y las profesiones llevan «a/an»: a student.',
      exampleEnglish: 'She is a doctor.',
      takeawaySpanish: 'En inglés, nunca olvides el sujeto de la oración.',
      points: 10
    },
    {
      id: 'sb-02',
      game: 'sentence-builder',
      difficulty: 'beginner',
      category: 'Adjetivo antes del sustantivo',
      discoverSpanish:
        'En inglés el adjetivo va normalmente ANTES del sustantivo: ' +
        'a red car, no “a car red”.',
      prompt: 'Construye en inglés: «Ella tiene un coche rojo».',
      options: ['She', 'has', 'a', 'red', 'car'],
      correctAnswer: 'She has a red car',
      hintSpanish: 'El color va antes de «car».',
      explanationSpanish:
        'El orden correcto es adjetivo + sustantivo: «red car». Decir ' +
        '«car red» es una traducción directa del español.',
      exampleEnglish: 'They live in a big house.',
      takeawaySpanish: 'Adjetivo primero, sustantivo después.',
      points: 10
    },
    {
      id: 'sb-03',
      game: 'sentence-builder',
      difficulty: 'beginner',
      category: 'Preguntas con do',
      discoverSpanish:
        'En inglés, para preguntar en presente casi siempre necesitas el ' +
        'auxiliar «do» o «does» al principio.',
      prompt: 'Construye la pregunta: «¿Te gusta el café?».',
      options: ['Do', 'you', 'like', 'coffee', '?'],
      correctAnswer: 'Do you like coffee ?',
      hintSpanish: 'Las preguntas en presente empiezan con «Do».',
      explanationSpanish:
        'Las preguntas en presente simple usan el auxiliar «do»: ' +
        'Do + sujeto + verbo. No se dice “You like coffee?” en inglés formal.',
      exampleEnglish: 'Do they play football on Sundays?',
      takeawaySpanish: 'Pregunta en presente = Do/Does + sujeto + verbo.',
      points: 10
    },
    {
      id: 'sb-04',
      game: 'sentence-builder',
      difficulty: 'beginner',
      category: 'Negación con don’t',
      discoverSpanish:
        'Para negar en presente, el inglés usa «don’t» o «doesn’t» antes ' +
        'del verbo principal.',
      prompt: 'Construye en inglés: «No hablo francés».',
      options: ['I', 'do', 'not', 'speak', 'French'],
      correctAnswer: 'I do not speak French',
      hintSpanish: 'La negación es «do not» (don’t) y va antes de «speak».',
      explanationSpanish:
        'La negación en presente simple es sujeto + do not (don’t) + verbo: ' +
        '«I do not speak French». No se dice “I no speak French”.',
      exampleEnglish: 'We do not eat meat.',
      takeawaySpanish: 'Negación en presente = don’t / doesn’t + verbo.',
      points: 10
    },
    {
      id: 'sb-05',
      game: 'sentence-builder',
      difficulty: 'beginner',
      category: 'Tercera persona -s',
      discoverSpanish:
        'Con he, she o it, el verbo en presente lleva una -s final: ' +
        'work → works. ¡Ese sonido final es fácil de olvidar!',
      prompt: 'Construye en inglés: «Él trabaja en un hospital».',
      options: ['He', 'works', 'in', 'a', 'hospital'],
      correctAnswer: 'He works in a hospital',
      hintSpanish: 'Con «he», el verbo termina en -s.',
      explanationSpanish:
        'Con tercera persona singular (he/she/it) el verbo lleva -s: ' +
        '«He works». Además, se dice «in a hospital», con artículo.',
      exampleEnglish: 'My sister lives in Mexico City.',
      takeawaySpanish: 'He/She/It + verbo con -s final. Pronúnciala siempre.',
      points: 10
    },
    {
      id: 'sb-06',
      game: 'sentence-builder',
      difficulty: 'beginner',
      category: 'Ser y estar = to be',
      discoverSpanish:
        '«Ser» y «estar» son un solo verbo en inglés: «to be». ' +
        '«Estamos contentos» y «somos amigos» usan el mismo verbo.',
      prompt: 'Construye en inglés: «Estamos contentos hoy».',
      options: ['We', 'are', 'happy', 'today'],
      correctAnswer: 'We are happy today',
      hintSpanish: 'Sujeto + are + adjetivo + momento.',
      explanationSpanish:
        'El inglés usa «to be» tanto para «ser» como para «estar»: ' +
        '«We are happy». El adjetivo no cambia de género ni número.',
      exampleEnglish: 'I am tired, but I am happy.',
      takeawaySpanish: 'Ser y estar = to be. Los adjetivos nunca cambian.',
      points: 10
    },
    {
      id: 'sb-07',
      game: 'sentence-builder',
      difficulty: 'intermediate',
      category: 'Preguntas con does',
      discoverSpanish:
        'Con he/she/it las preguntas usan «does», y entonces el verbo ' +
        'principal pierde la -s: Does she live…?',
      prompt: 'Construye la pregunta: «¿Vive ella en Madrid?».',
      options: ['Does', 'she', 'live', 'in', 'Madrid', '?'],
      correctAnswer: 'Does she live in Madrid ?',
      hintSpanish: 'Empieza con «Does» y usa «live» sin -s.',
      explanationSpanish:
        'Con «does», el verbo principal va en forma base: «Does she live», ' +
        'no “Does she lives”. La -s ya está en el auxiliar.',
      exampleEnglish: 'Does he work at the weekend?',
      takeawaySpanish: 'Does + sujeto + verbo SIN -s.',
      points: 15
    },
    {
      id: 'sb-08',
      game: 'sentence-builder',
      difficulty: 'intermediate',
      category: 'Present perfect + for',
      discoverSpanish:
        'Para decir cuánto tiempo llevas haciendo algo, el inglés usa el ' +
        'present perfect: «I have lived here for two years» ' +
        '(= llevo dos años viviendo aquí).',
      prompt: 'Construye en inglés: «Llevo dos años viviendo aquí».',
      options: ['I', 'have', 'lived', 'here', 'for', 'two', 'years'],
      correctAnswer: 'I have lived here for two years',
      hintSpanish: 'Sujeto + have + participio… y «for» antes del tiempo.',
      explanationSpanish:
        '«Llevar + tiempo + gerundio» se expresa con have/has + participio ' +
        '+ for + periodo. No se traduce con “I take two years…”.',
      exampleEnglish: 'She has worked there for six months.',
      takeawaySpanish: '«Llevo X tiempo…» = present perfect + for.',
      points: 15
    },
    {
      id: 'sb-09',
      game: 'sentence-builder',
      difficulty: 'intermediate',
      category: 'Make y do',
      discoverSpanish:
        '«Hacer» tiene dos verbos en inglés: «make» (crear, producir) y ' +
        '«do» (actividades y tareas). La cama se hace con «make».',
      prompt: 'Construye en inglés: «Ella no hace su cama todos los días».',
      options: ['She', 'does', 'not', 'make', 'her', 'bed', 'every', 'day'],
      correctAnswer: 'She does not make her bed every day',
      hintSpanish: 'La negación con «she» es «does not», y la cama se «make».',
      explanationSpanish:
        'Se dice «make the bed» (no “do the bed”). Con she, la negación es ' +
        '«does not» + verbo en forma base: «does not make».',
      exampleEnglish: 'I always make my bed, but I never do the dishes.',
      takeawaySpanish: 'make the bed / do your homework: memorízalos en pareja.',
      points: 15
    },
    {
      id: 'sb-10',
      game: 'sentence-builder',
      difficulty: 'intermediate',
      category: 'Preguntas con partícula interrogativa',
      discoverSpanish:
        'Las preguntas con what, where, when… siguen el orden: ' +
        'partícula + auxiliar + sujeto + verbo.',
      prompt: 'Construye la pregunta: «¿A qué hora te levantas?».',
      options: ['What', 'time', 'do', 'you', 'get', 'up', '?'],
      correctAnswer: 'What time do you get up ?',
      hintSpanish: 'Empieza con «What time» y después el auxiliar «do».',
      explanationSpanish:
        'El orden es: What time + do + you + get up. «Levantarse» es el ' +
        'phrasal verb «get up».',
      exampleEnglish: 'What time does the film start?',
      takeawaySpanish: 'Wh- + auxiliar + sujeto + verbo: orden fijo.',
      points: 15
    },
    {
      id: 'sb-11',
      game: 'sentence-builder',
      difficulty: 'intermediate',
      category: 'Expresiones con preposición',
      discoverSpanish:
        '«Tener ganas de algo» se dice «look forward to» y siempre va ' +
        'seguido de «to» + sustantivo o -ing.',
      prompt: 'Construye en inglés: «Tengo muchas ganas del viaje».',
      options: ['I', 'am', 'looking', 'forward', 'to', 'the', 'trip'],
      correctAnswer: 'I am looking forward to the trip',
      hintSpanish: 'Es una expresión fija: look forward to + algo.',
      explanationSpanish:
        '«Look forward to» es una expresión fija que significa «tener ' +
        'ganas de / esperar con ilusión». El «to» forma parte de la expresión.',
      exampleEnglish: 'We are looking forward to the party.',
      takeawaySpanish: 'look forward TO: la preposición no se puede quitar.',
      points: 15
    },
    {
      id: 'sb-12',
      game: 'sentence-builder',
      difficulty: 'intermediate',
      category: 'Say y tell',
      discoverSpanish:
        '«Tell» necesita decir A QUIÉN: tell me, tell her. «Say» no lleva ' +
        'persona directa: say something.',
      prompt: 'Construye en inglés: «Ellos no me dijeron la verdad».',
      options: ['They', 'did', 'not', 'tell', 'me', 'the', 'truth'],
      correctAnswer: 'They did not tell me the truth',
      hintSpanish: 'Pasado negativo: did not + verbo. Usa «tell me».',
      explanationSpanish:
        'Con «tell» siempre se indica la persona: «tell me the truth». ' +
        'La negación en pasado es «did not» + verbo en forma base.',
      exampleEnglish: 'She told me a funny story yesterday.',
      takeawaySpanish: 'tell + persona / say + palabras. «Tell me», nunca «say me».',
      points: 15
    }
  ],

  /* ==========================================================
     FALSE FRIEND TRAP — falsos amigos (12 preguntas)
     ========================================================== */
  'false-friend-trap': [
    {
      id: 'ff-01',
      game: 'false-friend-trap',
      difficulty: 'beginner',
      category: 'Falsos amigos',
      discoverSpanish:
        '«Actually» se parece a «actualmente»… pero no significa eso.',
      prompt: '¿Qué significa realmente «actually»?',
      options: ['En realidad', 'Actualmente', 'Activamente', 'Ahora mismo'],
      correctAnswer: 'En realidad',
      hintSpanish: 'Se usa para corregir o aclarar algo.',
      explanationSpanish:
        '«Actually» significa «en realidad / de hecho». Para decir ' +
        '«actualmente» usa «currently» o «nowadays».',
      exampleEnglish: 'Actually, I am from Colombia, not Spain.',
      takeawaySpanish: 'actually = en realidad · currently = actualmente',
      points: 10
    },
    {
      id: 'ff-02',
      game: 'false-friend-trap',
      difficulty: 'beginner',
      category: 'Falsos amigos',
      discoverSpanish:
        '«Embarrassed» es uno de los falsos amigos más famosos del inglés.',
      prompt: '¿Qué significa «embarrassed»?',
      options: ['Avergonzado/a', 'Embarazada', 'Abrazado/a', 'Emocionado/a'],
      correctAnswer: 'Avergonzado/a',
      hintSpanish: 'Describe cómo te sientes cuando cometes un error en público.',
      explanationSpanish:
        '«Embarrassed» significa «avergonzado». «Embarazada» se dice ' +
        '«pregnant». ¡Confundirlos crea situaciones muy graciosas!',
      exampleEnglish: 'I was so embarrassed when I forgot her name.',
      takeawaySpanish: 'embarrassed = avergonzado · pregnant = embarazada',
      points: 10
    },
    {
      id: 'ff-03',
      game: 'false-friend-trap',
      difficulty: 'beginner',
      category: 'Falsos amigos',
      discoverSpanish:
        'En una «library» no se compran libros.',
      prompt: '¿Qué es una «library»?',
      options: ['Una biblioteca', 'Una librería', 'Una papelería', 'Una editorial'],
      correctAnswer: 'Una biblioteca',
      hintSpanish: 'Los libros allí se prestan, no se venden.',
      explanationSpanish:
        '«Library» es una biblioteca (los libros se prestan). La tienda ' +
        'donde compras libros es un «bookshop» o «bookstore».',
      exampleEnglish: 'I study at the library every afternoon.',
      takeawaySpanish: 'library = biblioteca · bookshop = librería',
      points: 10
    },
    {
      id: 'ff-04',
      game: 'false-friend-trap',
      difficulty: 'beginner',
      category: 'Falsos amigos',
      discoverSpanish:
        '«Carpet» no sirve para guardar documentos.',
      prompt: '¿Qué es una «carpet»?',
      options: ['Una alfombra', 'Una carpeta', 'Una cortina', 'Una cartera'],
      correctAnswer: 'Una alfombra',
      hintSpanish: 'Está en el suelo.',
      explanationSpanish:
        '«Carpet» es una alfombra o moqueta. La carpeta de documentos es ' +
        'un «folder» (o «binder»).',
      exampleEnglish: 'The cat is sleeping on the carpet.',
      takeawaySpanish: 'carpet = alfombra · folder = carpeta',
      points: 10
    },
    {
      id: 'ff-05',
      game: 'false-friend-trap',
      difficulty: 'beginner',
      category: 'Falsos amigos',
      discoverSpanish:
        '«Exit» aparece en carteles de todos los edificios… y no habla de triunfar.',
      prompt: '¿Qué significa «exit»?',
      options: ['Salida', 'Éxito', 'Examen', 'Entrada'],
      correctAnswer: 'Salida',
      hintSpanish: 'Lo ves en letreros verdes junto a las puertas.',
      explanationSpanish:
        '«Exit» significa «salida». «Éxito» se dice «success». ' +
        '«The exit is on the left» = la salida está a la izquierda.',
      exampleEnglish: 'Please use the emergency exit.',
      takeawaySpanish: 'exit = salida · success = éxito',
      points: 10
    },
    {
      id: 'ff-06',
      game: 'false-friend-trap',
      difficulty: 'beginner',
      category: 'Falsos amigos',
      discoverSpanish:
        '«Rope» no se guarda en el armario con tu ropa.',
      prompt: '¿Qué es una «rope»?',
      options: ['Una cuerda', 'Ropa', 'Una bata', 'Un cordón de zapato'],
      correctAnswer: 'Una cuerda',
      hintSpanish: 'Sirve para atar o escalar.',
      explanationSpanish:
        '«Rope» es una cuerda. La ropa que vistes se dice «clothes».',
      exampleEnglish: 'They climbed the mountain with a rope.',
      takeawaySpanish: 'rope = cuerda · clothes = ropa',
      points: 10
    },
    {
      id: 'ff-07',
      game: 'false-friend-trap',
      difficulty: 'intermediate',
      category: 'Falsos amigos',
      discoverSpanish:
        '«Sensible» existe en los dos idiomas, pero cambia de personalidad.',
      prompt: '¿Qué significa «sensible» en inglés?',
      options: ['Sensato/a', 'Sensible', 'Sentimental', 'Delicado/a'],
      correctAnswer: 'Sensato/a',
      hintSpanish: 'Describe a alguien que toma buenas decisiones.',
      explanationSpanish:
        'En inglés «sensible» significa «sensato, con sentido común». ' +
        'Para «sensible» (emocional) se usa «sensitive».',
      exampleEnglish: 'Wearing a helmet is a sensible decision.',
      takeawaySpanish: 'sensible = sensato · sensitive = sensible',
      points: 15
    },
    {
      id: 'ff-08',
      game: 'false-friend-trap',
      difficulty: 'intermediate',
      category: 'Falsos amigos',
      discoverSpanish:
        '«Assist» no es lo que haces cuando vas a clase.',
      prompt: '¿Qué significa «assist»?',
      options: ['Ayudar', 'Asistir a un evento', 'Insistir', 'Sentarse'],
      correctAnswer: 'Ayudar',
      hintSpanish: 'Piensa en un «assistant» (asistente/ayudante).',
      explanationSpanish:
        '«Assist» significa «ayudar». Para «asistir a» (ir a un lugar) se ' +
        'usa «attend»: attend a class, attend a meeting.',
      exampleEnglish: 'The nurse assisted the doctor during the operation.',
      takeawaySpanish: 'assist = ayudar · attend = asistir',
      points: 15
    },
    {
      id: 'ff-09',
      game: 'false-friend-trap',
      difficulty: 'intermediate',
      category: 'Falsos amigos',
      discoverSpanish:
        'Si le dices al médico «I am constipated», quizá no hable de tu resfriado…',
      prompt: '¿Qué significa «constipated»?',
      options: ['Estreñido/a', 'Resfriado/a', 'Congestionado/a', 'Cansado/a'],
      correctAnswer: 'Estreñido/a',
      hintSpanish: 'Es un problema digestivo, no respiratorio.',
      explanationSpanish:
        '«Constipated» significa «estreñido». Para un resfriado, di ' +
        '«I have a cold».',
      exampleEnglish: 'Eat more fruit if you are constipated.',
      takeawaySpanish: 'constipated = estreñido · have a cold = estar resfriado',
      points: 15
    },
    {
      id: 'ff-10',
      game: 'false-friend-trap',
      difficulty: 'intermediate',
      category: 'Falsos amigos',
      discoverSpanish:
        '«Fabric» no tiene máquinas ni chimeneas.',
      prompt: '¿Qué significa «fabric»?',
      options: ['Tela', 'Fábrica', 'Fibra', 'Taller'],
      correctAnswer: 'Tela',
      hintSpanish: 'Con este material se hace la ropa.',
      explanationSpanish:
        '«Fabric» es tela o tejido. La fábrica donde se producen cosas es ' +
        'una «factory».',
      exampleEnglish: 'This dress is made of soft fabric.',
      takeawaySpanish: 'fabric = tela · factory = fábrica',
      points: 15
    },
    {
      id: 'ff-11',
      game: 'false-friend-trap',
      difficulty: 'intermediate',
      category: 'Falsos amigos',
      discoverSpanish:
        '«Realize» casi nunca se traduce como «realizar».',
      prompt: '¿Qué significa «realize»?',
      options: ['Darse cuenta', 'Realizar una tarea', 'Hacer realidad', 'Organizar'],
      correctAnswer: 'Darse cuenta',
      hintSpanish: 'Es algo que pasa en tu mente, de repente.',
      explanationSpanish:
        '«Realize» significa «darse cuenta de algo». Para «realizar (hacer) ' +
        'una tarea» se usa «do» o «carry out».',
      exampleEnglish: 'I realized I had left my keys at home.',
      takeawaySpanish: 'realize = darse cuenta · carry out = realizar',
      points: 15
    },
    {
      id: 'ff-12',
      game: 'false-friend-trap',
      difficulty: 'intermediate',
      category: 'Falsos amigos',
      discoverSpanish:
        '«Success» y «suceso» se parecen mucho, pero uno es mucho mejor que el otro.',
      prompt: '¿Qué significa «success»?',
      options: ['Éxito', 'Suceso', 'Sucesión', 'Sorpresa'],
      correctAnswer: 'Éxito',
      hintSpanish: 'Es lo que todos queremos tener en un proyecto.',
      explanationSpanish:
        '«Success» significa «éxito». Un «suceso» (acontecimiento) es an ' +
        '«event»; si es una noticia, a «news story».',
      exampleEnglish: 'The concert was a great success.',
      takeawaySpanish: 'success = éxito · event = suceso',
      points: 15
    }
  ],

  /* ==========================================================
     LISTENING DETECTIVE — comprensión auditiva (10 preguntas)
     `audioText` es la frase que se lee con SpeechSynthesis.
     ========================================================== */
  'listening-detective': [
    {
      id: 'ld-01',
      game: 'listening-detective',
      difficulty: 'beginner',
      category: 'Rutinas',
      discoverSpanish:
        'Las horas en inglés usan «at»: at seven o’clock.',
      audioText: 'I get up at seven o’clock every morning.',
      prompt: '¿A qué hora se levanta la persona?',
      options: ['At seven o’clock', 'At six o’clock', 'At eight o’clock', 'At nine o’clock'],
      correctAnswer: 'At seven o’clock',
      hintSpanish: 'El número que oyes rima con «heaven».',
      explanationSpanish:
        'La frase dice «at seven o’clock» (a las siete). «Get up» significa ' +
        'levantarse.',
      exampleEnglish: 'She gets up at six o’clock on Mondays.',
      takeawaySpanish: 'Para las horas: at + hora. «Get up» = levantarse.',
      points: 10
    },
    {
      id: 'ld-02',
      game: 'listening-detective',
      difficulty: 'beginner',
      category: 'Trabajo',
      discoverSpanish:
        'Recuerda: «library» es biblioteca, un lugar tranquilo con libros.',
      audioText: 'My sister works in a library near the station.',
      prompt: '¿Dónde trabaja su hermana?',
      options: ['In a library', 'In a bookshop', 'In a station', 'In a school'],
      correctAnswer: 'In a library',
      hintSpanish: 'Es un lugar donde se prestan libros.',
      explanationSpanish:
        'Dice «works in a library» (trabaja en una biblioteca). ' +
        '«Near the station» solo indica dónde está la biblioteca.',
      exampleEnglish: 'He works in a hospital in the city centre.',
      takeawaySpanish: 'Escucha el lugar principal, no los detalles extra.',
      points: 10
    },
    {
      id: 'ld-03',
      game: 'listening-detective',
      difficulty: 'beginner',
      category: 'Peticiones',
      discoverSpanish:
        '«Can you…?» es la forma más común de pedir un favor.',
      audioText: 'Can you close the window, please? It is very cold.',
      prompt: '¿Qué pide la persona?',
      options: [
        'To close the window',
        'To open the window',
        'To close the door',
        'To turn on the heating'
      ],
      correctAnswer: 'To close the window',
      hintSpanish: 'Hace frío… ¿qué harías tú con la ventana?',
      explanationSpanish:
        'Pide «close the window» (cerrar la ventana) porque hace frío. ' +
        '«Open» sería abrir, lo contrario.',
      exampleEnglish: 'Can you turn off the light, please?',
      takeawaySpanish: 'Can you + verbo = petición amable.',
      points: 10
    },
    {
      id: 'ld-04',
      game: 'listening-detective',
      difficulty: 'beginner',
      category: 'En el café',
      discoverSpanish:
        '«I would like…» (I’d like) es la forma educada de pedir algo.',
      audioText: 'I would like a cup of tea with milk, please.',
      prompt: '¿Qué quiere la persona?',
      options: [
        'A cup of tea with milk',
        'A cup of coffee with milk',
        'A glass of milk',
        'A cup of tea with lemon'
      ],
      correctAnswer: 'A cup of tea with milk',
      hintSpanish: 'Es la bebida más británica que existe.',
      explanationSpanish:
        'Pide «a cup of tea with milk»: una taza de té con leche, ' +
        'costumbre muy típica del Reino Unido.',
      exampleEnglish: 'I would like a sandwich and an orange juice, please.',
      takeawaySpanish: 'I would like = quisiera (más educado que «I want»).',
      points: 10
    },
    {
      id: 'ld-05',
      game: 'listening-detective',
      difficulty: 'beginner',
      category: 'Planes',
      discoverSpanish:
        '«Be going to» expresa planes de futuro.',
      audioText: 'They are going to travel to London next week.',
      prompt: '¿Cuándo van a viajar?',
      options: ['Next week', 'Next month', 'This weekend', 'Tomorrow'],
      correctAnswer: 'Next week',
      hintSpanish: 'Escucha las dos últimas palabras de la frase.',
      explanationSpanish:
        'La frase termina con «next week» (la próxima semana). ' +
        '«Are going to travel» indica un plan.',
      exampleEnglish: 'I am going to visit my grandmother next month.',
      takeawaySpanish: 'going to + verbo = plan de futuro.',
      points: 10
    },
    {
      id: 'ld-06',
      game: 'listening-detective',
      difficulty: 'intermediate',
      category: 'Sonidos parecidos',
      discoverSpanish:
        'El inglés distingue vocales cortas y largas: ship (corta) y ' +
        'sheep (larga) son palabras distintas.',
      audioText: 'Look! There is a sheep in the field.',
      prompt: '¿Qué palabra escuchaste?',
      options: ['Sheep', 'Ship', 'Shop', 'Cheap'],
      correctAnswer: 'Sheep',
      hintSpanish: 'Está en un campo (field), no en el mar.',
      explanationSpanish:
        'La frase dice «sheep» (oveja), con vocal larga /iː/. «Ship» ' +
        '(barco) tiene vocal corta /ɪ/. El contexto «field» te da la pista.',
      exampleEnglish: 'The ship arrived at the port at noon.',
      takeawaySpanish: 'Vocal larga o corta puede cambiar el significado.',
      points: 15
    },
    {
      id: 'ld-07',
      game: 'listening-detective',
      difficulty: 'intermediate',
      category: 'Causas',
      discoverSpanish:
        '«Because» introduce la razón de algo. ¡Y recuerda: cheap = barato!',
      audioText: 'I bought this jacket because it was very cheap.',
      prompt: '¿Por qué compró la chaqueta?',
      options: [
        'Because it was cheap',
        'Because it was beautiful',
        'Because it was warm',
        'Because it was a gift'
      ],
      correctAnswer: 'Because it was cheap',
      hintSpanish: '«Cheap» es lo contrario de «expensive».',
      explanationSpanish:
        'La compró «because it was very cheap» (porque era muy barata). ' +
        '«Cheap» = barato; «expensive» = caro.',
      exampleEnglish: 'She stayed at home because it was raining.',
      takeawaySpanish: 'because + razón. cheap = barato.',
      points: 15
    },
    {
      id: 'ld-08',
      game: 'listening-detective',
      difficulty: 'intermediate',
      category: 'Horas',
      discoverSpanish:
        '«Half past nine» = las nueve y media. «Half past» = «y media».',
      audioText: 'The meeting starts at half past nine, so please be on time.',
      prompt: '¿A qué hora empieza la reunión?',
      options: ['At 9:30', 'At 8:30', 'At 9:00', 'At 10:30'],
      correctAnswer: 'At 9:30',
      hintSpanish: '«Half past» significa «y media».',
      explanationSpanish:
        '«Half past nine» son las 9:30. «Be on time» significa ser puntual.',
      exampleEnglish: 'The class starts at half past two.',
      takeawaySpanish: 'half past = y media · quarter past = y cuarto.',
      points: 15
    },
    {
      id: 'ld-09',
      game: 'listening-detective',
      difficulty: 'intermediate',
      category: 'Comida',
      discoverSpanish:
        '«But» introduce un contraste: escucha lo que viene después.',
      audioText: 'He does not eat meat, but he loves fish and vegetables.',
      prompt: '¿Qué le encanta a esta persona?',
      options: [
        'Fish and vegetables',
        'Meat and fish',
        'Only vegetables',
        'Meat and vegetables'
      ],
      correctAnswer: 'Fish and vegetables',
      hintSpanish: 'Escucha lo que viene después de «but he loves…».',
      explanationSpanish:
        'No come carne («does not eat meat»), pero le encantan «fish and ' +
        'vegetables» (el pescado y las verduras).',
      exampleEnglish: 'I do not drink coffee, but I love tea.',
      takeawaySpanish: 'Tras «but» suele llegar la información clave.',
      points: 15
    },
    {
      id: 'ld-10',
      game: 'listening-detective',
      difficulty: 'intermediate',
      category: 'Direcciones',
      discoverSpanish:
        'turn left = gira a la izquierda · turn right = gira a la derecha.',
      audioText: 'Turn left at the second street, and the museum is on your right.',
      prompt: '¿Qué indicación dio la persona?',
      options: [
        'Turn left at the second street',
        'Turn right at the second street',
        'Turn left at the first street',
        'Go straight for two streets'
      ],
      correctAnswer: 'Turn left at the second street',
      hintSpanish: '«Left» suena parecido a «lift», con f al final.',
      explanationSpanish:
        'Dice «turn left at the second street»: gira a la izquierda en la ' +
        'segunda calle. El museo queda luego a la derecha.',
      exampleEnglish: 'Go straight on and turn right at the traffic lights.',
      takeawaySpanish: 'left = izquierda · right = derecha. ¡No los confundas!',
      points: 15
    }
  ],

  /* ==========================================================
     VOCABULARY MATCH — parejas inglés-español (15 parejas)
     Se juegan en rondas de 5 parejas.
     ========================================================== */
  'vocabulary-match': [
    {
      id: 'vm-01', game: 'vocabulary-match', difficulty: 'beginner',
      category: 'Viajes', english: 'suitcase', spanish: 'la maleta',
      exampleEnglish: 'My suitcase is too heavy.', points: 5
    },
    {
      id: 'vm-02', game: 'vocabulary-match', difficulty: 'beginner',
      category: 'Viajes', english: 'ticket', spanish: 'el billete',
      exampleEnglish: 'I bought a train ticket to Manchester.', points: 5
    },
    {
      id: 'vm-03', game: 'vocabulary-match', difficulty: 'beginner',
      category: 'Viajes', english: 'passport', spanish: 'el pasaporte',
      exampleEnglish: 'Please show your passport at the airport.', points: 5
    },
    {
      id: 'vm-04', game: 'vocabulary-match', difficulty: 'beginner',
      category: 'Comida', english: 'bread', spanish: 'el pan',
      exampleEnglish: 'We need bread for the sandwiches.', points: 5
    },
    {
      id: 'vm-05', game: 'vocabulary-match', difficulty: 'beginner',
      category: 'Comida', english: 'chicken', spanish: 'el pollo',
      exampleEnglish: 'The chicken with rice was delicious.', points: 5
    },
    {
      id: 'vm-06', game: 'vocabulary-match', difficulty: 'intermediate',
      category: 'Comida', english: 'grapes', spanish: 'las uvas',
      exampleEnglish: 'In Spain, people eat twelve grapes on New Year’s Eve.',
      points: 5
    },
    {
      id: 'vm-07', game: 'vocabulary-match', difficulty: 'beginner',
      category: 'Escuela', english: 'notebook', spanish: 'el cuaderno',
      exampleEnglish: 'Write the new words in your notebook.', points: 5
    },
    {
      id: 'vm-08', game: 'vocabulary-match', difficulty: 'beginner',
      category: 'Escuela', english: 'teacher', spanish: 'el profesor / la profesora',
      exampleEnglish: 'Our teacher explains everything with games.', points: 5
    },
    {
      id: 'vm-09', game: 'vocabulary-match', difficulty: 'intermediate',
      category: 'Escuela', english: 'homework', spanish: 'los deberes',
      exampleEnglish: 'I always do my homework after dinner.', points: 5
    },
    {
      id: 'vm-10', game: 'vocabulary-match', difficulty: 'intermediate',
      category: 'Trabajo', english: 'meeting', spanish: 'la reunión',
      exampleEnglish: 'The meeting starts at nine o’clock.', points: 5
    },
    {
      id: 'vm-11', game: 'vocabulary-match', difficulty: 'intermediate',
      category: 'Trabajo', english: 'salary', spanish: 'el sueldo',
      exampleEnglish: 'She negotiated a better salary.', points: 5
    },
    {
      id: 'vm-12', game: 'vocabulary-match', difficulty: 'intermediate',
      category: 'Trabajo', english: 'boss', spanish: 'el jefe / la jefa',
      exampleEnglish: 'My boss is very friendly.', points: 5
    },
    {
      id: 'vm-13', game: 'vocabulary-match', difficulty: 'beginner',
      category: 'Objetos cotidianos', english: 'keys', spanish: 'las llaves',
      exampleEnglish: 'I can’t find my keys anywhere!', points: 5
    },
    {
      id: 'vm-14', game: 'vocabulary-match', difficulty: 'beginner',
      category: 'Objetos cotidianos', english: 'towel', spanish: 'la toalla',
      exampleEnglish: 'Take a towel to the swimming pool.', points: 5
    },
    {
      id: 'vm-15', game: 'vocabulary-match', difficulty: 'intermediate',
      category: 'Objetos cotidianos', english: 'wallet', spanish: 'la cartera',
      exampleEnglish: 'He left his wallet at the restaurant.', points: 5
    }
  ],

  /* ==========================================================
     MYSTERY DRAWER — reto mixto (10 preguntas)
     ========================================================== */
  'mystery-drawer': [
    {
      id: 'md-01',
      game: 'mystery-drawer',
      difficulty: 'beginner',
      category: 'Make y do',
      discoverSpanish:
        'Las tareas y actividades («los deberes») usan «do», no «make».',
      prompt: 'Completa: «I need to ___ my homework before dinner.»',
      options: ['do', 'make', 'work', 'take'],
      correctAnswer: 'do',
      hintSpanish: 'Los deberes son una tarea, no algo que se fabrica.',
      explanationSpanish:
        'Se dice «do your homework». «Make» se usa para crear o producir ' +
        'algo (make a cake, make a decision).',
      exampleEnglish: 'She does her homework in the library.',
      takeawaySpanish: 'do homework · make a cake: apréndelos en pareja.',
      points: 10
    },
    {
      id: 'md-02',
      game: 'mystery-drawer',
      difficulty: 'intermediate',
      category: 'Say y tell',
      discoverSpanish:
        '«Tell» siempre lleva la persona justo después: tell me, tell us.',
      prompt: 'Completa: «She ___ me a secret yesterday.»',
      options: ['told', 'said', 'talked', 'spoke'],
      correctAnswer: 'told',
      hintSpanish: 'El verbo va seguido directamente de «me».',
      explanationSpanish:
        'Con persona directa se usa «tell»: «She told me a secret». ' +
        '«Said» iría sin persona o con «to»: «She said (to me) that…».',
      exampleEnglish: 'Please tell us the truth.',
      takeawaySpanish: 'tell + persona · say + palabras.',
      points: 15
    },
    {
      id: 'md-03',
      game: 'mystery-drawer',
      difficulty: 'beginner',
      category: 'La edad con to be',
      discoverSpanish:
        'En español «tenemos» años; en inglés los años se «son»: I am 20.',
      prompt: 'Completa: «I ___ twenty years old.»',
      options: ['am', 'have', 'has', 'do'],
      correctAnswer: 'am',
      hintSpanish: 'En inglés la edad no usa el verbo «tener».',
      explanationSpanish:
        'La edad en inglés se expresa con «to be»: «I am twenty years old». ' +
        'Decir “I have twenty years” es una traducción directa del español.',
      exampleEnglish: 'My brother is fifteen years old.',
      takeawaySpanish: 'Edad = to be: I am, she is… nunca «have».',
      points: 10
    },
    {
      id: 'md-04',
      game: 'mystery-drawer',
      difficulty: 'intermediate',
      category: 'Preposiciones',
      discoverSpanish:
        'Muchos adjetivos ingleses van con una preposición fija: ' +
        'interested IN, good AT, afraid OF.',
      prompt: 'Completa: «I am very interested ___ music.»',
      options: ['in', 'on', 'of', 'at'],
      correctAnswer: 'in',
      hintSpanish: 'No es la traducción de «interesado en»… ¡o sí!',
      explanationSpanish:
        'Se dice «interested in»: I am interested in music. Cada adjetivo ' +
        'tiene su preposición fija y hay que memorizarla.',
      exampleEnglish: 'She is interested in photography.',
      takeawaySpanish: 'interested in · good at · afraid of: parejas fijas.',
      points: 15
    },
    {
      id: 'md-05',
      game: 'mystery-drawer',
      difficulty: 'beginner',
      category: 'Lectura',
      discoverSpanish:
        'Lee el texto completo antes de responder. Busca la palabra clave ' +
        'de la pregunta.',
      prompt:
        'Lee: «Anna is a nurse. She works at night and sleeps in the ' +
        'morning. In the afternoon she studies English.» — ' +
        '¿Cuándo duerme Anna?',
      options: ['In the morning', 'At night', 'In the afternoon', 'At noon'],
      correctAnswer: 'In the morning',
      hintSpanish: 'Busca el verbo «sleeps» en el texto.',
      explanationSpanish:
        'El texto dice «sleeps in the morning» (duerme por la mañana), ' +
        'porque trabaja de noche.',
      exampleEnglish: 'He works at night, so he sleeps during the day.',
      takeawaySpanish: 'in the morning/afternoon · at night: fíjate en la preposición.',
      points: 10
    },
    {
      id: 'md-06',
      game: 'mystery-drawer',
      difficulty: 'beginner',
      category: 'Vocabulario: opuestos',
      discoverSpanish:
        'Aprender palabras con su contrario duplica tu vocabulario: ' +
        'big/small, hot/cold…',
      prompt: '¿Cuál es el contrario de «expensive» (caro)?',
      options: ['cheap', 'free', 'poor', 'low'],
      correctAnswer: 'cheap',
      hintSpanish: 'Ya apareció en Listening Detective…',
      explanationSpanish:
        'El contrario de «expensive» es «cheap» (barato). «Free» significa ' +
        'gratis, que no es lo mismo que barato.',
      exampleEnglish: 'This restaurant is cheap and the food is great.',
      takeawaySpanish: 'expensive = caro · cheap = barato · free = gratis.',
      points: 10
    },
    {
      id: 'md-07',
      game: 'mystery-drawer',
      difficulty: 'beginner',
      category: 'Orden del adjetivo',
      discoverSpanish:
        'Recuerda: en inglés el adjetivo va antes del sustantivo.',
      prompt: 'Elige la oración correcta:',
      options: [
        'She has a big house.',
        'She has a house big.',
        'She has big a house.',
        'She has house a big.'
      ],
      correctAnswer: 'She has a big house.',
      hintSpanish: 'Artículo + adjetivo + sustantivo.',
      explanationSpanish:
        'El orden correcto es «a big house»: artículo + adjetivo + ' +
        'sustantivo. “A house big” es una traducción directa del español.',
      exampleEnglish: 'They bought a small red car.',
      takeawaySpanish: 'a/an + adjetivo + sustantivo, siempre en ese orden.',
      points: 10
    },
    {
      id: 'md-08',
      game: 'mystery-drawer',
      difficulty: 'intermediate',
      category: 'Preposiciones',
      discoverSpanish:
        'En español «depende DE», pero en inglés el verbo elige otra ' +
        'preposición.',
      prompt: 'Completa: «It depends ___ the weather.»',
      options: ['on', 'of', 'in', 'from'],
      correctAnswer: 'on',
      hintSpanish: 'No es «of», aunque lo parezca.',
      explanationSpanish:
        'Se dice «depend on»: It depends on the weather. Es un error muy ' +
        'común traducir «depende de» como “depends of”.',
      exampleEnglish: 'Success depends on daily practice.',
      takeawaySpanish: 'depend ON, nunca “depend of”.',
      points: 15
    },
    {
      id: 'md-09',
      game: 'mystery-drawer',
      difficulty: 'intermediate',
      category: 'People es plural',
      discoverSpanish:
        '«People» (gente) es plural en inglés: people ARE, no “people is”.',
      prompt: 'Completa: «The people in this town ___ very friendly.»',
      options: ['are', 'is', 'be', 'am'],
      correctAnswer: 'are',
      hintSpanish: 'Aunque «la gente» sea singular en español…',
      explanationSpanish:
        'En inglés «people» es plural y va con «are»: «People are friendly». ' +
        'En español «la gente es» es singular, ¡por eso confunde!',
      exampleEnglish: 'Many people are learning English online.',
      takeawaySpanish: 'people are · everybody is: memoriza la diferencia.',
      points: 15
    },
    {
      id: 'md-10',
      game: 'mystery-drawer',
      difficulty: 'intermediate',
      category: 'Lectura',
      discoverSpanish:
        'Las postales usan frases cortas y tiempos sencillos. Busca los ' +
        'datos concretos.',
      prompt:
        'Lee la postal: «Hi Marta! Greetings from Edinburgh. The castle is ' +
        'amazing, but the weather is cold and rainy. Tomorrow we are ' +
        'visiting a whisky museum. See you soon, Diego.» — ' +
        '¿Qué van a visitar mañana?',
      options: [
        'A whisky museum',
        'The castle',
        'A rainy park',
        'A history museum'
      ],
      correctAnswer: 'A whisky museum',
      hintSpanish: 'Busca la palabra «tomorrow» en la postal.',
      explanationSpanish:
        'La postal dice «Tomorrow we are visiting a whisky museum». ' +
        'El presente continuo también sirve para planes de futuro.',
      exampleEnglish: 'Next week we are visiting the Tower of London.',
      takeawaySpanish: 'Presente continuo + tomorrow/next week = plan futuro.',
      points: 15
    }
  ]
};
