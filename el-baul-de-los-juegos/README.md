# 🧳 El Baúl de los Juegos

**Discover. Play. Learn.**

Sitio web educativo para estudiantes hispanohablantes que aprenden inglés
jugando. Un baúl de viaje mágico guarda cinco juegos interactivos: abre sus
compartimentos, supera desafíos, gana llaves y estrellas, y desbloquea el
cajón secreto.

Funciona 100 % en el navegador: **sin backend, sin instalación, sin
dependencias**. Solo HTML5, CSS3 y JavaScript puro (vanilla).

---

## ✨ Características

- **5 juegos interactivos**, todos jugables con teclado:
  - 🧩 **Sentence Builder** — ordena palabras y construye oraciones (gramática, preguntas, negaciones).
  - 🎭 **False Friend Trap** — desenmascara falsos amigos (*actually*, *embarrassed*, *library*…).
  - 🎧 **Listening Detective** — comprensión auditiva con la voz del navegador (SpeechSynthesis) y texto de respaldo.
  - 🗺️ **Vocabulary Match** — une palabras inglés ↔ español por temas (viajes, comida, escuela, trabajo, objetos).
  - 🗝️ **Mystery Drawer** — reto mixto que se desbloquea al reunir 4 llaves.
- **Método Discover → Play → Learn** en cada actividad: mini-introducción,
  desafío interactivo y panel de aprendizaje con explicación en español,
  ejemplo extra en inglés e idea clave.
- **Recompensas**: estrellas (con bonus por acertar a la primera), llaves,
  insignias, niveles y reto del día.
- **Progreso guardado en `localStorage`**: nombre, dificultad, sonido,
  estrellas, llaves, insignias, partidas y actividad reciente.
- **Contenido para hispanohablantes**: falsos amigos, *do/does*, *make/do*,
  *say/tell*, ser/estar vs. *to be*, orden del adjetivo, preposiciones…
- **Dos dificultades**: Principiante e Intermedio.
- **Accesible**: HTML semántico, navegación por teclado, foco visible,
  `aria-live` para el feedback, soporte de `prefers-reduced-motion`.
- **Adaptable**: móvil, tableta y escritorio (el baúl se convierte en
  tarjetas en pantallas pequeñas).
- **Sonido opcional** generado con Web Audio (desactivado por defecto).

---

## 📁 Estructura de carpetas

```text
el-baul-de-los-juegos/
├── index.html          # Estructura de todas las vistas (SPA)
├── styles.css          # Estilos, paleta de marca y diseño adaptable
├── script.js           # Lógica: navegación, estado, juegos y recompensas
├── README.md           # Este archivo
├── data/
│   ├── games.js        # Catálogo de juegos e insignias
│   └── questions.js    # Banco de preguntas de todos los juegos
└── assets/
    ├── icons/          # SVG originales (baúl, llave, estrella)
    └── images/         # Reservada para imágenes futuras
```

---

## 🚀 Cómo ejecutarlo en local

No necesitas Node.js, npm ni ningún servidor:

1. Descarga o clona el repositorio.
2. Abre la carpeta `el-baul-de-los-juegos/`.
3. Haz doble clic en `index.html` (o arrástralo a tu navegador).

¡Eso es todo! Si prefieres un servidor local (opcional), cualquier estático
sirve, por ejemplo: `python3 -m http.server` dentro de la carpeta.

---

## 🌐 Cómo publicarlo con GitHub Pages

1. **Crea un repositorio en GitHub** (por ejemplo, `el-baul-de-los-juegos`).
2. **Sube o haz push de todos los archivos del proyecto** a ese repositorio
   (los archivos de esta carpeta deben quedar en la raíz del repositorio para
   que la URL sea directa).
3. **Abre los ajustes del repositorio** (pestaña *Settings*).
4. **Abre la sección *Pages*** en el menú lateral.
5. En *Build and deployment*, **elige "Deploy from a branch"**.
6. **Selecciona la rama `main` y la carpeta raíz (`/root`)** y confirma.
7. **Guarda** y espera 1-2 minutos: GitHub mostrará la URL generada
   (`https://tu-usuario.github.io/el-baul-de-los-juegos/`). Ábrela y ¡a jugar!

> 💡 Si el proyecto vive en una **subcarpeta** de otro repositorio (como en
> este repo), la URL será `https://tu-usuario.github.io/NOMBRE-REPO/el-baul-de-los-juegos/`.
> Todas las rutas del proyecto son relativas, así que funciona igual.

---

## ✏️ Cómo editar o añadir preguntas

Todo el contenido vive en `data/questions.js`, organizado por juego:

1. Abre `data/questions.js`.
2. Busca la sección del juego (por ejemplo, `'false-friend-trap'`).
3. Copia un objeto de pregunta existente, pégalo al final de la lista y
   cambia sus campos. **El `id` debe ser único** (p. ej. `ff-13`).
4. Guarda el archivo y recarga la página. No hay que tocar nada más.

Campos importantes:

| Campo | Uso |
|---|---|
| `difficulty` | `'beginner'` o `'intermediate'` (filtra por nivel elegido) |
| `prompt` | Enunciado que ve el estudiante (en español) |
| `options` | Opciones de respuesta (o palabras en Sentence Builder) |
| `correctAnswer` | Respuesta correcta exacta |
| `explanationSpanish` | Explicación breve en español (etapa Aprende) |
| `exampleEnglish` | Ejemplo extra en inglés |
| `audioText` | Solo Listening: frase que se lee en voz alta |
| `english` / `spanish` | Solo Vocabulary Match: la pareja de palabras |

Para añadir un **juego nuevo**, crea su entrada en `data/games.js` y su lista
de preguntas en `data/questions.js` con el mismo `id`.

---

## 🎨 Cómo cambiar colores y marca

- **Colores y tipografías**: edita las variables CSS al principio de
  `styles.css` (bloque `:root`): `--teal`, `--gold`, `--terracotta`,
  `--cream`, `--navy`, `--coral`, `--green`…
- **Nombre y eslogan**: búscalos en `index.html` (cabecera y pantalla de
  bienvenida).
- **Insignias y niveles**: `data/games.js` (insignias) y la constante
  `LEVELS` en `script.js` (niveles por estrellas).
- **Datos de contacto**: sección «Acerca de» de `index.html` — los
  marcadores están señalados con `[corchetes]` y la clase `.placeholder`.

---

## 🧭 Navegadores compatibles

- Chrome, Edge, Firefox y Safari actuales (escritorio y móvil): ✅
- La voz de **Listening Detective** usa la API `SpeechSynthesis`; si el
  navegador no la soporta, el juego muestra el texto escrito automáticamente.
- El sonido usa Web Audio; si no está disponible, el juego funciona en
  silencio.
- Se requiere JavaScript activado. El progreso necesita `localStorage`
  (en modo incógnito estricto se puede jugar, pero sin guardar).

---

## ⚠️ Limitaciones conocidas

- El progreso se guarda **solo en ese navegador y dispositivo** (no hay
  cuentas ni sincronización).
- La calidad de la voz de Listening Detective depende de las voces en inglés
  instaladas en el sistema del estudiante.
- El «Reto del día» se calcula con la fecha local del dispositivo.
- Borrar los datos de navegación elimina el progreso guardado.

---

## 💡 Ideas para futuras versiones

- Más preguntas por juego y un nivel «Avanzado».
- Juego de pronunciación con la API de reconocimiento de voz.
- Modo de repaso inteligente que repita las preguntas falladas.
- Tabla de récords compartida (requeriría un backend ligero).
- Exportar/importar el progreso como archivo JSON.
- Traducción de la interfaz a otros idiomas de partida.
- Ilustraciones propias para cada categoría de vocabulario.
- Modo oscuro y más temas visuales para el baúl.

---

Hecho con cariño para quienes aprenden inglés desde el español. 🌟
