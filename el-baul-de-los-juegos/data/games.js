/* ============================================================
   El Baúl de los Juegos — data/games.js
   Catálogo de juegos del baúl.
   Para añadir un juego nuevo: añade un objeto a BAUL_GAMES y
   crea sus preguntas en data/questions.js con el mismo id.
   ============================================================ */

/* global window */

window.BAUL_GAMES = [
  {
    id: 'sentence-builder',
    name: 'Sentence Builder',
    icon: '🧩',
    skillLabel: 'Gramática y orden de palabras',
    shortDescription:
      'Ordena las palabras para construir oraciones correctas en inglés.',
    instructions:
      'Toca (o usa el teclado para elegir) las palabras en el orden correcto ' +
      'y forma la oración en inglés. Cuando esté lista, pulsa «Comprobar». ' +
      'Puedes borrar palabras si te equivocas.',
    discover:
      'En español muchas veces omitimos el sujeto («Soy profesor»), pero en ' +
      'inglés el sujeto casi siempre es obligatorio y el orden de las ' +
      'palabras es más rígido: Sujeto + Verbo + Complemento.',
    type: 'sentence',
    questionsPerSession: 6,
    lockedByKeys: 0
  },
  {
    id: 'false-friend-trap',
    name: 'False Friend Trap',
    icon: '🎭',
    skillLabel: 'Vocabulario: falsos amigos',
    shortDescription:
      'Descubre las palabras inglesas que parecen españolas… pero no lo son.',
    instructions:
      'Lee la palabra en inglés y elige su significado real en español. ' +
      '¡Cuidado! Estas palabras se parecen a palabras españolas, pero ' +
      'significan otra cosa. Tienes dos intentos por pregunta.',
    discover:
      'Los «falsos amigos» son palabras inglesas que se parecen a palabras ' +
      'españolas pero significan algo diferente. Por ejemplo, «library» no ' +
      'es una librería: es una biblioteca.',
    type: 'choice',
    questionsPerSession: 6,
    lockedByKeys: 0
  },
  {
    id: 'listening-detective',
    name: 'Listening Detective',
    icon: '🎧',
    skillLabel: 'Comprensión auditiva',
    shortDescription:
      'Escucha frases en inglés y resuelve el misterio de lo que se dijo.',
    instructions:
      'Pulsa «Escuchar» para oír la frase (usa la voz del navegador). ' +
      'Después responde a la pregunta. Puedes escucharla varias veces. ' +
      'Si tu navegador no puede leer en voz alta, verás el texto escrito.',
    discover:
      'Escuchar inglés real es difícil al principio: las palabras se unen y ' +
      'los sonidos finales a veces casi desaparecen. Escucha primero la idea ' +
      'general y después los detalles.',
    type: 'listening',
    questionsPerSession: 5,
    lockedByKeys: 0
  },
  {
    id: 'vocabulary-match',
    name: 'Vocabulary Match',
    icon: '🗺️',
    skillLabel: 'Vocabulario esencial',
    shortDescription:
      'Une cada palabra en inglés con su significado en español.',
    instructions:
      'Elige una palabra en inglés y después su pareja en español. ' +
      'Si aciertas, la pareja queda unida. Completa todas las parejas de ' +
      'cada ronda. ¡Consigues estrellas extra si aciertas a la primera!',
    discover:
      'Aprender vocabulario por temas (viajes, comida, trabajo…) ayuda a tu ' +
      'memoria a crear conexiones. Estas palabras aparecen constantemente ' +
      'en la vida real.',
    type: 'match',
    pairsPerRound: 5,
    lockedByKeys: 0
  },
  {
    id: 'mystery-drawer',
    name: 'Mystery Drawer',
    icon: '🗝️',
    skillLabel: 'Reto mixto: gramática, vocabulario y lectura',
    shortDescription:
      'Un cajón secreto con retos sorpresa de todo tipo. Se abre con llaves.',
    instructions:
      'Este cajón mezcla preguntas de vocabulario, gramática y lectura. ' +
      'Lee con calma cada reto y elige la mejor respuesta. Tienes dos ' +
      'intentos por pregunta.',
    discover:
      'En la vida real el inglés no viene separado por temas: mezclarás ' +
      'gramática, vocabulario y lectura a la vez. Este cajón entrena esa ' +
      'flexibilidad.',
    type: 'choice',
    questionsPerSession: 6,
    lockedByKeys: 4
  }
];

/* Insignias disponibles. `check` se evalúa en script.js. */
window.BAUL_BADGES = [
  {
    id: 'primer-paso',
    name: 'Primer Paso',
    icon: '👣',
    description: 'Completa tu primer juego.'
  },
  {
    id: 'cazador-de-palabras',
    name: 'Cazador de Palabras',
    icon: '🔤',
    description: 'Completa Vocabulary Match.'
  },
  {
    id: 'detective-del-ingles',
    name: 'Detective del Inglés',
    icon: '🕵️',
    description: 'Completa Listening Detective.'
  },
  {
    id: 'maestro-de-oraciones',
    name: 'Maestro de Oraciones',
    icon: '📜',
    description: 'Completa Sentence Builder con un 80 % de aciertos o más.'
  },
  {
    id: 'cinco-juegos',
    name: 'Cinco Juegos Completados',
    icon: '🏅',
    description: 'Completa cinco partidas en total.'
  },
  {
    id: 'baul-desbloqueado',
    name: 'Baúl Desbloqueado',
    icon: '🧳',
    description: 'Reúne 4 llaves y abre el Mystery Drawer.'
  }
];
