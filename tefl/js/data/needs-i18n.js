/* ===================================================================
   Needs analysis questionnaire — fully translated UI.
   Every option has a canonical English `v` (value) that is what gets
   emailed to the teacher, plus per-language display labels, so the
   teacher's report is always in English no matter which language the
   student filled the form in.
   Question types: text · textarea · select · multi
   =================================================================== */

export const NEEDS_LANGS = {
  en: 'English',
  es: 'Español',
  pt: 'Português',
  fr: 'Français',
  id: 'Bahasa Indonesia'
};

export const NEEDS_UI = {
  en: { title: 'Needs analysis', intro: 'Help your teacher design the perfect course for you. There are no right or wrong answers — just tell us about yourself.', name: 'Your full name', email: 'Your email (optional)', required: 'Please answer this question', selectAll: 'Choose all that apply', submit: 'Send to my teacher', sending: 'Sending…', sent: 'Sent! Your teacher has received your answers.', next: 'Next', back: 'Back', other: 'Other' },
  es: { title: 'Análisis de necesidades', intro: 'Ayuda a tu profesor a diseñar el curso perfecto para ti. No hay respuestas correctas o incorrectas — solo cuéntanos sobre ti.', name: 'Tu nombre completo', email: 'Tu correo electrónico (opcional)', required: 'Por favor responde esta pregunta', selectAll: 'Elige todas las que correspondan', submit: 'Enviar a mi profesor', sending: 'Enviando…', sent: '¡Enviado! Tu profesor ha recibido tus respuestas.', next: 'Siguiente', back: 'Atrás', other: 'Otro' },
  pt: { title: 'Análise de necessidades', intro: 'Ajude o seu professor a criar o curso perfeito para você. Não há respostas certas ou erradas — apenas fale sobre você.', name: 'Seu nome completo', email: 'Seu e-mail (opcional)', required: 'Por favor, responda esta pergunta', selectAll: 'Escolha todas as opções aplicáveis', submit: 'Enviar ao meu professor', sending: 'Enviando…', sent: 'Enviado! Seu professor recebeu suas respostas.', next: 'Próximo', back: 'Voltar', other: 'Outro' },
  fr: { title: 'Analyse des besoins', intro: 'Aidez votre professeur à concevoir le cours parfait pour vous. Il n’y a pas de bonnes ou de mauvaises réponses — parlez-nous simplement de vous.', name: 'Votre nom complet', email: 'Votre e-mail (facultatif)', required: 'Veuillez répondre à cette question', selectAll: 'Choisissez toutes les réponses pertinentes', submit: 'Envoyer à mon professeur', sending: 'Envoi…', sent: 'Envoyé ! Votre professeur a reçu vos réponses.', next: 'Suivant', back: 'Retour', other: 'Autre' },
  id: { title: 'Analisis kebutuhan', intro: 'Bantu gurumu merancang kursus yang sempurna untukmu. Tidak ada jawaban benar atau salah — ceritakan saja tentang dirimu.', name: 'Nama lengkap', email: 'Email (opsional)', required: 'Mohon jawab pertanyaan ini', selectAll: 'Pilih semua yang sesuai', submit: 'Kirim ke guru saya', sending: 'Mengirim…', sent: 'Terkirim! Gurumu telah menerima jawabanmu.', next: 'Lanjut', back: 'Kembali', other: 'Lainnya' }
};

/* q: per-language question text · opts: [{v: canonical EN value, l: {per-language label}}] */
export const NEEDS_QUESTIONS = [
  {
    id: 'age', type: 'select',
    q: { en: 'How old are you?', es: '¿Cuántos años tienes?', pt: 'Quantos anos você tem?', fr: 'Quel âge avez-vous ?', id: 'Berapa usiamu?' },
    opts: [
      { v: 'Under 18', l: { en: 'Under 18', es: 'Menos de 18', pt: 'Menos de 18', fr: 'Moins de 18 ans', id: 'Di bawah 18' } },
      { v: '18–25', l: { en: '18–25', es: '18–25', pt: '18–25', fr: '18–25 ans', id: '18–25' } },
      { v: '26–40', l: { en: '26–40', es: '26–40', pt: '26–40', fr: '26–40 ans', id: '26–40' } },
      { v: '41–60', l: { en: '41–60', es: '41–60', pt: '41–60', fr: '41–60 ans', id: '41–60' } },
      { v: 'Over 60', l: { en: 'Over 60', es: 'Más de 60', pt: 'Mais de 60', fr: 'Plus de 60 ans', id: 'Di atas 60' } }
    ]
  },
  {
    id: 'native', type: 'text',
    q: { en: 'What is your native language?', es: '¿Cuál es tu lengua materna?', pt: 'Qual é a sua língua materna?', fr: 'Quelle est votre langue maternelle ?', id: 'Apa bahasa ibumu?' }
  },
  {
    id: 'why', type: 'multi',
    q: { en: 'Why do you want to improve your English?', es: '¿Por qué quieres mejorar tu inglés?', pt: 'Por que você quer melhorar seu inglês?', fr: 'Pourquoi voulez-vous améliorer votre anglais ?', id: 'Mengapa kamu ingin meningkatkan bahasa Inggrismu?' },
    opts: [
      { v: 'Work / career', l: { en: 'Work / career', es: 'Trabajo / carrera', pt: 'Trabalho / carreira', fr: 'Travail / carrière', id: 'Pekerjaan / karier' } },
      { v: 'Travel', l: { en: 'Travel', es: 'Viajar', pt: 'Viagens', fr: 'Voyages', id: 'Perjalanan' } },
      { v: 'Exams / certification', l: { en: 'Exams / certification (IELTS, TOEFL…)', es: 'Exámenes / certificación (IELTS, TOEFL…)', pt: 'Exames / certificação (IELTS, TOEFL…)', fr: 'Examens / certification (IELTS, TOEFL…)', id: 'Ujian / sertifikasi (IELTS, TOEFL…)' } },
      { v: 'Study abroad', l: { en: 'Studying abroad', es: 'Estudiar en el extranjero', pt: 'Estudar no exterior', fr: 'Étudier à l’étranger', id: 'Belajar di luar negeri' } },
      { v: 'Living in an English-speaking country', l: { en: 'Living in an English-speaking country', es: 'Vivir en un país angloparlante', pt: 'Morar em um país de língua inglesa', fr: 'Vivre dans un pays anglophone', id: 'Tinggal di negara berbahasa Inggris' } },
      { v: 'Social life & culture', l: { en: 'Social life, films, music & culture', es: 'Vida social, cine, música y cultura', pt: 'Vida social, filmes, música e cultura', fr: 'Vie sociale, films, musique et culture', id: 'Kehidupan sosial, film, musik & budaya' } },
      { v: 'Personal challenge', l: { en: 'Personal challenge / self-improvement', es: 'Reto personal / superación', pt: 'Desafio pessoal / crescimento', fr: 'Défi personnel / développement', id: 'Tantangan pribadi / pengembangan diri' } }
    ]
  },
  {
    id: 'skills', type: 'multi',
    q: { en: 'Which skills do you most want to improve?', es: '¿Qué habilidades quieres mejorar más?', pt: 'Quais habilidades você mais quer melhorar?', fr: 'Quelles compétences voulez-vous le plus améliorer ?', id: 'Keterampilan apa yang paling ingin kamu tingkatkan?' },
    opts: [
      { v: 'Speaking', l: { en: 'Speaking', es: 'Expresión oral', pt: 'Fala', fr: 'Expression orale', id: 'Berbicara' } },
      { v: 'Listening', l: { en: 'Listening', es: 'Comprensión auditiva', pt: 'Compreensão auditiva', fr: 'Compréhension orale', id: 'Mendengarkan' } },
      { v: 'Reading', l: { en: 'Reading', es: 'Lectura', pt: 'Leitura', fr: 'Lecture', id: 'Membaca' } },
      { v: 'Writing', l: { en: 'Writing', es: 'Escritura', pt: 'Escrita', fr: 'Expression écrite', id: 'Menulis' } },
      { v: 'Pronunciation', l: { en: 'Pronunciation', es: 'Pronunciación', pt: 'Pronúncia', fr: 'Prononciation', id: 'Pelafalan' } },
      { v: 'Grammar', l: { en: 'Grammar', es: 'Gramática', pt: 'Gramática', fr: 'Grammaire', id: 'Tata bahasa' } },
      { v: 'Vocabulary', l: { en: 'Vocabulary', es: 'Vocabulario', pt: 'Vocabulário', fr: 'Vocabulaire', id: 'Kosakata' } }
    ]
  },
  {
    id: 'selflevel', type: 'select',
    q: { en: 'How would you describe your current level of English?', es: '¿Cómo describirías tu nivel actual de inglés?', pt: 'Como você descreveria seu nível atual de inglês?', fr: 'Comment décririez-vous votre niveau d’anglais actuel ?', id: 'Bagaimana kamu menggambarkan level bahasa Inggrismu saat ini?' },
    opts: [
      { v: 'Complete beginner', l: { en: 'Complete beginner', es: 'Principiante total', pt: 'Iniciante total', fr: 'Grand débutant', id: 'Pemula total' } },
      { v: 'Beginner', l: { en: 'Beginner — I know some words and phrases', es: 'Principiante — conozco algunas palabras y frases', pt: 'Iniciante — sei algumas palavras e frases', fr: 'Débutant — je connais quelques mots et phrases', id: 'Pemula — tahu beberapa kata dan frasa' } },
      { v: 'Intermediate', l: { en: 'Intermediate — I can have simple conversations', es: 'Intermedio — puedo mantener conversaciones sencillas', pt: 'Intermediário — consigo ter conversas simples', fr: 'Intermédiaire — je peux tenir des conversations simples', id: 'Menengah — bisa percakapan sederhana' } },
      { v: 'Upper-intermediate', l: { en: 'Upper-intermediate — I communicate comfortably', es: 'Intermedio alto — me comunico con comodidad', pt: 'Intermediário avançado — me comunico com conforto', fr: 'Intermédiaire avancé — je communique avec aisance', id: 'Menengah atas — berkomunikasi dengan nyaman' } },
      { v: 'Advanced', l: { en: 'Advanced — I just want to refine my English', es: 'Avanzado — solo quiero perfeccionar mi inglés', pt: 'Avançado — só quero aperfeiçoar meu inglês', fr: 'Avancé — je veux juste perfectionner mon anglais', id: 'Mahir — hanya ingin menyempurnakan' } }
    ]
  },
  {
    id: 'background', type: 'select',
    q: { en: 'Have you studied English before?', es: '¿Has estudiado inglés antes?', pt: 'Você já estudou inglês antes?', fr: 'Avez-vous déjà étudié l’anglais ?', id: 'Apakah kamu pernah belajar bahasa Inggris sebelumnya?' },
    opts: [
      { v: 'Never', l: { en: 'Never — this is my first time', es: 'Nunca — es mi primera vez', pt: 'Nunca — é minha primeira vez', fr: 'Jamais — c’est ma première fois', id: 'Belum pernah — ini pertama kali' } },
      { v: 'At school only', l: { en: 'Only at school', es: 'Solo en la escuela', pt: 'Só na escola', fr: 'Seulement à l’école', id: 'Hanya di sekolah' } },
      { v: 'Private classes', l: { en: 'Private classes or academies', es: 'Clases particulares o academias', pt: 'Aulas particulares ou cursos', fr: 'Cours particuliers ou écoles de langues', id: 'Les privat atau kursus' } },
      { v: 'Self-taught', l: { en: 'Self-taught (apps, videos, books)', es: 'Autodidacta (apps, vídeos, libros)', pt: 'Autodidata (apps, vídeos, livros)', fr: 'Autodidacte (applis, vidéos, livres)', id: 'Belajar sendiri (aplikasi, video, buku)' } },
      { v: 'Lived abroad', l: { en: 'I have lived in an English-speaking country', es: 'He vivido en un país angloparlante', pt: 'Já morei em um país de língua inglesa', fr: 'J’ai vécu dans un pays anglophone', id: 'Pernah tinggal di negara berbahasa Inggris' } }
    ]
  },
  {
    id: 'situations', type: 'multi',
    q: { en: 'In which situations do you need English most?', es: '¿En qué situaciones necesitas más el inglés?', pt: 'Em quais situações você mais precisa de inglês?', fr: 'Dans quelles situations avez-vous le plus besoin de l’anglais ?', id: 'Dalam situasi apa kamu paling membutuhkan bahasa Inggris?' },
    opts: [
      { v: 'Meetings & presentations', l: { en: 'Meetings & presentations', es: 'Reuniones y presentaciones', pt: 'Reuniões e apresentações', fr: 'Réunions et présentations', id: 'Rapat & presentasi' } },
      { v: 'Emails & written work', l: { en: 'Emails & written work', es: 'Correos y trabajo escrito', pt: 'E-mails e trabalho escrito', fr: 'E-mails et travail écrit', id: 'Email & pekerjaan tertulis' } },
      { v: 'Phone & video calls', l: { en: 'Phone & video calls', es: 'Llamadas y videollamadas', pt: 'Chamadas e videochamadas', fr: 'Appels téléphoniques et visio', id: 'Telepon & panggilan video' } },
      { v: 'Travelling', l: { en: 'Travelling', es: 'Viajando', pt: 'Viajando', fr: 'En voyage', id: 'Bepergian' } },
      { v: 'Exams', l: { en: 'Exams', es: 'Exámenes', pt: 'Provas', fr: 'Examens', id: 'Ujian' } },
      { v: 'Everyday conversation', l: { en: 'Everyday conversation', es: 'Conversación cotidiana', pt: 'Conversas do dia a dia', fr: 'Conversation quotidienne', id: 'Percakapan sehari-hari' } },
      { v: 'Films, music & media', l: { en: 'Understanding films, music & media', es: 'Entender películas, música y medios', pt: 'Entender filmes, música e mídia', fr: 'Comprendre films, musique et médias', id: 'Memahami film, musik & media' } }
    ]
  },
  {
    id: 'topics', type: 'multi',
    q: { en: 'Which topics interest you?', es: '¿Qué temas te interesan?', pt: 'Quais temas interessam a você?', fr: 'Quels sujets vous intéressent ?', id: 'Topik apa yang menarik bagimu?' },
    opts: [
      { v: 'Business & work', l: { en: 'Business & work', es: 'Negocios y trabajo', pt: 'Negócios e trabalho', fr: 'Affaires et travail', id: 'Bisnis & pekerjaan' } },
      { v: 'Technology', l: { en: 'Technology', es: 'Tecnología', pt: 'Tecnologia', fr: 'Technologie', id: 'Teknologi' } },
      { v: 'Travel & culture', l: { en: 'Travel & culture', es: 'Viajes y cultura', pt: 'Viagens e cultura', fr: 'Voyages et culture', id: 'Perjalanan & budaya' } },
      { v: 'Science & nature', l: { en: 'Science & nature', es: 'Ciencia y naturaleza', pt: 'Ciência e natureza', fr: 'Sciences et nature', id: 'Sains & alam' } },
      { v: 'Arts & entertainment', l: { en: 'Arts & entertainment', es: 'Arte y entretenimiento', pt: 'Artes e entretenimento', fr: 'Arts et divertissement', id: 'Seni & hiburan' } },
      { v: 'Sports', l: { en: 'Sports', es: 'Deportes', pt: 'Esportes', fr: 'Sports', id: 'Olahraga' } },
      { v: 'Current events', l: { en: 'News & current events', es: 'Noticias y actualidad', pt: 'Notícias e atualidades', fr: 'Actualités', id: 'Berita & peristiwa terkini' } }
    ]
  },
  {
    id: 'style', type: 'multi',
    q: { en: 'How do you prefer to learn?', es: '¿Cómo prefieres aprender?', pt: 'Como você prefere aprender?', fr: 'Comment préférez-vous apprendre ?', id: 'Bagaimana kamu lebih suka belajar?' },
    opts: [
      { v: 'Conversation practice', l: { en: 'Lots of conversation practice', es: 'Mucha práctica de conversación', pt: 'Muita prática de conversação', fr: 'Beaucoup de pratique orale', id: 'Banyak latihan percakapan' } },
      { v: 'Grammar exercises', l: { en: 'Structured grammar exercises', es: 'Ejercicios de gramática estructurados', pt: 'Exercícios de gramática estruturados', fr: 'Exercices de grammaire structurés', id: 'Latihan tata bahasa terstruktur' } },
      { v: 'Reading articles', l: { en: 'Reading and discussing articles', es: 'Leer y comentar artículos', pt: 'Ler e discutir artigos', fr: 'Lire et discuter des articles', id: 'Membaca dan membahas artikel' } },
      { v: 'Videos & podcasts', l: { en: 'Videos & podcasts', es: 'Vídeos y pódcasts', pt: 'Vídeos e podcasts', fr: 'Vidéos et podcasts', id: 'Video & podcast' } },
      { v: 'Games & activities', l: { en: 'Games & interactive activities', es: 'Juegos y actividades interactivas', pt: 'Jogos e atividades interativas', fr: 'Jeux et activités interactives', id: 'Permainan & aktivitas interaktif' } },
      { v: 'Homework & self-study', l: { en: 'Homework & self-study between classes', es: 'Tareas y autoestudio entre clases', pt: 'Tarefas e estudo entre as aulas', fr: 'Devoirs et travail personnel entre les cours', id: 'PR & belajar mandiri di antara kelas' } }
    ]
  },
  {
    id: 'hours', type: 'select',
    q: { en: 'How much time can you dedicate to English each week (including classes)?', es: '¿Cuánto tiempo puedes dedicar al inglés cada semana (incluidas las clases)?', pt: 'Quanto tempo você pode dedicar ao inglês por semana (incluindo aulas)?', fr: 'Combien de temps pouvez-vous consacrer à l’anglais chaque semaine (cours inclus) ?', id: 'Berapa banyak waktu yang bisa kamu dedikasikan untuk bahasa Inggris setiap minggu (termasuk kelas)?' },
    opts: [
      { v: 'Less than 1 hour', l: { en: 'Less than 1 hour', es: 'Menos de 1 hora', pt: 'Menos de 1 hora', fr: 'Moins d’une heure', id: 'Kurang dari 1 jam' } },
      { v: '1–2 hours', l: { en: '1–2 hours', es: '1–2 horas', pt: '1–2 horas', fr: '1 à 2 heures', id: '1–2 jam' } },
      { v: '3–5 hours', l: { en: '3–5 hours', es: '3–5 horas', pt: '3–5 horas', fr: '3 à 5 heures', id: '3–5 jam' } },
      { v: 'More than 5 hours', l: { en: 'More than 5 hours', es: 'Más de 5 horas', pt: 'Mais de 5 horas', fr: 'Plus de 5 heures', id: 'Lebih dari 5 jam' } }
    ]
  },
  {
    id: 'notes', type: 'textarea', optional: true,
    q: { en: 'Anything else your teacher should know? Goals, deadlines, worries, past experiences…', es: '¿Algo más que tu profesor deba saber? Metas, fechas límite, preocupaciones, experiencias pasadas…', pt: 'Mais alguma coisa que seu professor deva saber? Metas, prazos, preocupações, experiências passadas…', fr: 'Autre chose que votre professeur devrait savoir ? Objectifs, échéances, inquiétudes, expériences passées…', id: 'Ada lagi yang perlu diketahui gurumu? Tujuan, tenggat, kekhawatiran, pengalaman sebelumnya…' }
  }
];
