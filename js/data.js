/* Catálogo de servicios y packs. Los PRECIOS son de ejemplo: ajústalos aquí. */
(function () {
  const eq = (n) => Array.from({ length: n }, (_, i) => `<span style="--i:${i};height:${30 + ((i * 37) % 60)}%"></span>`).join("");

  const art = {
    logo: `<svg class="art-logo" viewBox="0 0 120 120" aria-hidden="true"><g class="orbit" fill="none" stroke="#fff" stroke-width="3"><rect x="30" y="30" width="60" height="60" rx="14" transform="rotate(45 60 60)"/><circle cx="60" cy="60" r="24"/></g><circle cx="60" cy="60" r="9" fill="#fff"/></svg>`,
    flyer: `<div class="art-reel" aria-hidden="true"><i></i><i></i><i></i><b>▶</b></div>`,
    musica: `<div class="art-eq" aria-hidden="true">${eq(15)}</div>`,
    spot: `<div class="art-air" aria-hidden="true"><u></u><u></u><u></u><span>🎙️</span><em>ON AIR</em></div>`,
    web: `<div class="art-browser" aria-hidden="true"><div class="bar"><i></i><i></i><i></i></div><div class="ln w70"></div><div class="ln w50"></div><div class="blk"></div><div class="ln w60"></div></div>`,
    auto: `<svg class="art-auto" viewBox="0 0 160 100" aria-hidden="true"><path d="M30 50 C60 10 100 10 130 50" /><path d="M30 50 C60 90 100 90 130 50" /><circle cx="30" cy="50" r="13"/><circle cx="130" cy="50" r="13"/><circle cx="80" cy="20" r="9"/><circle cx="80" cy="80" r="9"/></svg>`
  };

  const services = [
    { id: "logo", n: "01", cat: "Diseño", title: "Logo & Identidad", tagline: "Una marca que se reconoce en un segundo.", price: 25, delivery: "48 h", c1: "#ff2e93", c2: "#7c4dff",
      includes: ["3 propuestas de logo", "Archivos PNG, SVG y PDF", "Paleta y tipografías"] },
    { id: "flyer", n: "02", cat: "Motion", title: "Flyer Animado", tagline: "Tu evento en movimiento para stories, reels y pantallas.", price: 15, delivery: "24–48 h", c1: "#ffb627", c2: "#ff2e93",
      includes: ["Video MP4 vertical y cuadrado", "Animación de textos y logo", "1 ronda de cambios"] },
    { id: "musica", n: "03", cat: "Audio", title: "Música Personalizada", tagline: "Jingles, intros y pistas hechas a tu medida.", price: 40, delivery: "3–5 días", c1: "#22d3ee", c2: "#7c4dff",
      includes: ["Pista original de 30–60 s", "Archivos WAV y MP3", "Uso comercial"] },
    { id: "spot", n: "04", cat: "Publicidad", title: "Spot Publicitario", tagline: "Spots de radio y video para vender tu show.", price: 35, delivery: "2–4 días", c1: "#ff5a36", c2: "#ffb627",
      includes: ["Guion y locución", "Música y mezcla", "Versiones de 20 y 30 s"] },
    { id: "web", n: "05", cat: "Digital", title: "Página Web", tagline: "Tu web de artista, evento o negocio, lista para vender.", price: 120, delivery: "5–7 días", c1: "#4ade80", c2: "#22d3ee",
      includes: ["Diseño a medida", "Adaptada a móvil", "Formulario conectado a tu CRM"] },
    { id: "auto", n: "06", cat: "Automatización", title: "Automatizaciones", tagline: "Respuestas, reservas y seguimiento sin mover un dedo.", price: 60, delivery: "3–5 días", c1: "#a78bfa", c2: "#22d3ee",
      includes: ["Flujos de seguimiento de leads", "Mensajes automáticos", "Agente de IA opcional"] }
  ];


  /* Opciones de cada servicio (PRECIOS DE EJEMPLO: se editan desde el superadmin).
     per: "único" = pago una vez · "mes" = pago mensual. hot = opción destacada. */
  const T = (id, title, price, per, desc, includes, hot) => ({ id, title, price, per, desc, includes, hot: !!hot });
  const tiers = {
    logo: [
      T("esencial", "Logo esencial", 25, "único", "Para empezar con una imagen limpia.", ["3 propuestas de logo", "Archivos PNG, SVG y PDF", "2 rondas de cambios"]),
      T("identidad", "Identidad básica", 49, "único", "Logo y lo necesario para una marca coherente.", ["Logo y variantes (claro / oscuro)", "Paleta de colores y tipografías", "Avatar y portada para redes"], true),
      T("completa", "Identidad completa", 89, "único", "Una marca lista para escenario, redes y pantallas.", ["Todo lo de Identidad básica", "Mini manual de marca (PDF)", "5 plantillas editables para redes"])
    ],
    flyer: [
      T("unico", "1 flyer animado", 15, "único", "Ideal para promocionar una fecha.", ["Video MP4 vertical y cuadrado", "Animación de textos y logo", "1 ronda de cambios"]),
      T("mes4", "4 flyers al mes", 49, "mes", "Un flyer por semana para mantener tus redes vivas.", ["4 flyers animados al mes", "Formatos vertical y cuadrado", "2 rondas de cambios por flyer", "Entrega en 24–48 h"], true),
      T("mes8", "8 flyers al mes", 89, "mes", "Para locales y artistas con agenda llena.", ["8 flyers animados al mes", "Todos los formatos", "Cambios rápidos en 24 h", "Prioridad en la cola"])
    ],
    musica: [
      T("jingle", "Jingle corto", 40, "único", "30–60 segundos con tu nombre o marca.", ["Pista original de 30–60 s", "Archivos WAV y MP3", "Uso comercial"]),
      T("pack3", "Pack de 3 jingles", 99, "único", "Tres piezas para intros, cortinillas y redes.", ["3 pistas originales", "Versiones corta y larga", "Archivos WAV y MP3", "Uso comercial"], true),
      T("cancion", "Canción completa", 149, "único", "Una canción a tu medida, de principio a fin.", ["Composición y producción", "Hasta 3 minutos", "Mezcla y masterización", "Uso comercial"])
    ],
    spot: [
      T("spot15", "Spot de 15 s", 35, "único", "Directo al grano para redes y radio.", ["Guion y locución", "Música y mezcla", "1 versión de 15 s"]),
      T("spot30", "Spot de 30 s", 59, "único", "El formato clásico para vender tu show.", ["Guion y locución", "Música y mezcla", "Versiones de 20 y 30 s"], true),
      T("spotredes", "Spot + versiones para redes", 89, "único", "Un spot y todas las versiones que necesitas.", ["Spot de 30 s", "Cortes de 15 s y 10 s", "Formato vertical para reels", "Subtítulos incluidos"])
    ],
    web: [
      T("landing", "Landing de 1 página", 120, "único", "Una página que presenta y vende.", ["Diseño a medida", "Adaptada a móvil", "Formulario conectado a tu CRM"]),
      T("web5", "Web de hasta 5 secciones", 249, "único", "Tu web completa de artista, evento o negocio.", ["Diseño a medida", "Hasta 5 secciones", "Galería y música / video", "Formulario y mapa"], true),
      T("tienda", "Web con reservas o tienda", 449, "único", "Para vender entradas, servicios o productos.", ["Todo lo de la web de 5 secciones", "Reservas o tienda online", "Panel para gestionarlo", "Formación de uso"])
    ],
    auto: [
      T("simple", "Automatización simple", 60, "único", "Un flujo que te ahorra tareas repetidas.", ["1 flujo de seguimiento de leads", "Mensajes automáticos", "Puesta en marcha"]),
      T("embudo", "Embudo + respuestas", 149, "único", "De la primera consulta a la reserva, solo.", ["Embudo completo de captación", "Respuestas automáticas", "Recordatorios", "Agente de IA opcional"], true),
      T("sistema", "Sistema completo con CRM", 299, "único", "Todo tu negocio conectado y medido.", ["CRM configurado", "Varios flujos y calendarios", "Agente de IA", "Soporte durante 30 días"])
    ]
  };
  services.forEach((s) => { s.tiers = tiers[s.id]; s.price = Math.min(...s.tiers.map((t) => t.price)); });

  const packs = [
    { id: "basico", title: "Básico", price: 29, tagline: "Para mantener tus redes siempre activas.", hot: false,
      includes: ["4 flyers estáticos al mes", "1 flyer animado", "Entrega en 48 h", "Soporte por email"] },
    { id: "pro", title: "Pro", price: 79, tagline: "El favorito de artistas y DJs.", hot: true,
      includes: ["8 flyers + 4 animados", "1 spot o jingle al mes", "Retoques incluidos", "Prioridad en entregas"] },
    { id: "estudio", title: "Estudio", price: 199, tagline: "Tu estudio creativo completo.", hot: false,
      includes: ["Diseño + música + spots", "Web y mantenimiento", "Automatizaciones", "Gestor dedicado"] }
  ];


  /* Formación y novedades: CONTENIDO DE EJEMPLO. Sustitúyelo por el tuyo. */
  const day = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
  const courses = [
    { id: "vender-redes", example: true, title: "Cómo vender más con tus redes sociales", level: "Básico", c1: "#ff2e93", c2: "#7c4dff",
      desc: "Un método simple para atraer clientes y convertir seguidores en ventas.",
      lessons: [
        { id: "l1", t: "Define a quién le vendes", m: 8, s: "Cliente ideal, oferta clara y mensaje principal." },
        { id: "l2", t: "Un contenido semanal que enganche", m: 12, s: "Calendario sencillo de publicaciones con flyers y videos cortos." },
        { id: "l3", t: "Convierte seguidores en clientes", m: 10, s: "Llamadas a la acción, mensajes directos y seguimiento." }] },
    { id: "marca-personal", example: true, title: "Marca personal para artistas y DJs", level: "Intermedio", c1: "#ffb627", c2: "#ff2e93",
      desc: "Construye una imagen reconocible dentro y fuera del escenario.",
      lessons: [
        { id: "l1", t: "Tu historia y tu estilo", m: 9, s: "Qué te hace diferente y cómo contarlo." },
        { id: "l2", t: "Identidad visual coherente", m: 11, s: "Logo, colores y tipografías en todos tus canales." },
        { id: "l3", t: "Cómo presentar tu música y tus shows", m: 10, s: "Portadas, flyers y dossier para contratar." }] },
    { id: "automatiza", example: true, title: "Automatiza la atención a tus clientes", level: "Intermedio", c1: "#22d3ee", c2: "#7c4dff",
      desc: "Responde más rápido y no pierdas ningún contacto.",
      lessons: [
        { id: "l1", t: "Del primer mensaje a la reserva", m: 9, s: "Mapa del recorrido de un cliente." },
        { id: "l2", t: "Respuestas automáticas útiles", m: 10, s: "Mensajes que ayudan sin sonar a robot." },
        { id: "l3", t: "Seguimiento que no se olvida", m: 8, s: "Recordatorios y reactivación de contactos." }] }
  ];
  const news = [
    { id: "n1", example: true, tag: "Novedad", date: day(2), title: "Nuevo pack de flyers animados para eventos", body: "Pronto añadiremos plantillas animadas para fechas especiales y festivales." },
    { id: "n2", example: true, tag: "Formación", date: day(6), title: "Arranca la formación para vender más", body: "Tres cursos cortos con ideas aplicables desde el primer día." },
    { id: "n3", example: true, tag: "Servicio", date: day(12), title: "Música y spots personalizados, más rápido", body: "Mejoramos los plazos de entrega de jingles y spots publicitarios." }
  ];

  window.CMP_DATA = { services, packs, art, courses, news };
})();
