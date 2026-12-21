/* Catálogo de servicios y packs. Los PRECIOS son de ejemplo: ajústalos aquí. */
(function () {
  const eq = (n) => Array.from({ length: n }, (_, i) => `<span style="--i:${i};height:${30 + ((i * 37) % 60)}%"></span>`).join("");

  const art = {
    logo: `<svg class="art-logo" viewBox="0 0 120 120" aria-hidden="true"><g class="orbit" fill="none" stroke="#fff" stroke-width="3"><rect x="30" y="30" width="60" height="60" rx="14" transform="rotate(45 60 60)"/><circle cx="60" cy="60" r="24"/></g><circle cx="60" cy="60" r="9" fill="#fff"/></svg>`,
    flyer: `<div class="art-reel" aria-hidden="true"><i></i><i></i><i></i><b>▶</b></div>`,
    musica: `<div class="art-eq" aria-hidden="true">${eq(15)}</div>`,
    spot: `<div class="art-air" aria-hidden="true"><u></u><u></u><u></u><span>🎙️</span><em>ON AIR</em></div>`,
    web: `<div class="art-browser" aria-hidden="true"><div class="bar"><i></i><i></i><i></i></div><div class="ln w70"></div><div class="ln w50"></div><div class="blk"></div><div class="ln w60"></div></div>`,
    portada: `<div class="art-cover" aria-hidden="true"><div class="vinyl"><i></i></div><div class="sleeve"><b>♪</b></div></div>`,
    banners: `<div class="art-ban" aria-hidden="true"><div class="b1"><i></i></div><div class="b2"><u></u><u></u></div><div class="b3">▶</div></div>`,
    video: `<div class="art-film" aria-hidden="true"><div class="strip">${"<i></i>".repeat(10)}</div><div class="strip s2">${"<i></i>".repeat(10)}</div><b>✂</b></div>`,
    mezcla: `<div class="art-mix" aria-hidden="true">${[0,1,2,3,4].map((i) => `<div class="fd" style="--i:${i}"><span></span></div>`).join("")}</div>`,
    locucion: `<div class="art-voice" aria-hidden="true"><span class="mic">🎙️</span><svg viewBox="0 0 200 50"><path d="M0 25 Q12 0 25 25 T50 25 T75 25 T100 25 T125 25 T150 25 T175 25 T200 25"/></svg></div>`,
    epk: `<div class="art-epk" aria-hidden="true"><div class="cd c3"></div><div class="cd c2"></div><div class="cd c1"><b>EPK</b><u></u><u></u></div></div>`,
    redes: `<div class="art-grid" aria-hidden="true">${[0,1,2,3,4,5,6,7,8].map((i) => `<i style="--i:${i}"></i>`).join("")}<em>♥ 2.4K</em></div>`,
    tickets: `<div class="art-ticket" aria-hidden="true"><div class="tk-l"><small>ENTRADA</small><b>VIP</b></div><div class="tk-r"><span></span><span></span><span></span><span></span></div></div>`,
    carta: `<div class="art-qr" aria-hidden="true"><div class="ph"><div class="qr">${[0,1,2,3,4,5,6,7,8].map((i) => `<i style="--i:${i}"></i>`).join("")}</div><u></u><u></u></div><em>📲 Escanea</em></div>`,
    catalogo: `<div class="art-cat" aria-hidden="true"><div class="pg p3"></div><div class="pg p2"></div><div class="pg p1"><i></i><u></u><u></u></div><b>%</b></div>`,
    tienda: `<div class="art-shop" aria-hidden="true"><div class="bag"><span>🛍️</span></div><i class="d d1">+1</i><i class="d d2">$</i><i class="d d3">★</i></div>`,
    planificador: `<div class="art-plan" aria-hidden="true"><div class="cal">${[0,1,2,3,4,5,6,7,8,9,10,11,12,13].map((i) => `<i class="${[2,5,9,12].includes(i) ? "on" : ""}" style="--i:${i}"></i>`).join("")}</div><em>📅 Programado</em></div>`,
    audiencia: `<div class="art-grow" aria-hidden="true"><div class="bars">${[1,2,3,4,5].map((i) => `<i style="--i:${i}"></i>`).join("")}</div><em>👥 +Real</em></div>`,
    auto: `<svg class="art-auto" viewBox="0 0 160 100" aria-hidden="true"><path d="M30 50 C60 10 100 10 130 50" /><path d="M30 50 C60 90 100 90 130 50" /><circle cx="30" cy="50" r="13"/><circle cx="130" cy="50" r="13"/><circle cx="80" cy="20" r="9"/><circle cx="80" cy="80" r="9"/></svg>`,
    "ads-meta": `<div class="art-ico" aria-hidden="true"><i></i><i></i><span>📣</span></div>`,
    "ads-tiktok": `<div class="art-ico" aria-hidden="true"><i></i><i></i><span>🎬</span></div>`,
    "ads-google": `<div class="art-ico" aria-hidden="true"><i></i><i></i><span>🔎</span></div>`,
    "ads-360": `<div class="art-ico" aria-hidden="true"><i></i><i></i><span>🌐</span></div>`,
    "seo": `<div class="art-ico" aria-hidden="true"><i></i><i></i><span>📍</span></div>`,
    "email": `<div class="art-ico" aria-hidden="true"><i></i><i></i><span>✉️</span></div>`,
    "foto": `<div class="art-ico" aria-hidden="true"><i></i><i></i><span>📷</span></div>`,
    "ugc": `<div class="art-ico" aria-hidden="true"><i></i><i></i><span>🎥</span></div>`,
    "influencers": `<div class="art-ico" aria-hidden="true"><i></i><i></i><span>⭐</span></div>`,
    "chatbot": `<div class="art-ico" aria-hidden="true"><i></i><i></i><span>🤖</span></div>`,
    "embudo": `<div class="art-ico" aria-hidden="true"><i></i><i></i><span>🔻</span></div>`,
    "resenas": `<div class="art-ico" aria-hidden="true"><i></i><i></i><span>🌟</span></div>`,
    "publicacion": `<div class="art-ico" aria-hidden="true"><i></i><i></i><span>📲</span></div>`,
    "dashboard": `<div class="art-ico" aria-hidden="true"><i></i><i></i><span>📊</span></div>`
  };

  const services = [
    { id: "logo", n: "01", cat: "Diseño", title: "Logo & Identidad", tagline: "Una marca que se reconoce en un segundo.", price: 25, delivery: "48 h", c1: "#ff3d8b", c2: "#6a3cf0",
      includes: ["3 propuestas de logo", "Archivos PNG, SVG y PDF", "Paleta y tipografías"] },
    { id: "flyer", n: "02", cat: "Motion", title: "Flyer Animado", tagline: "Tus ofertas y eventos en movimiento para stories, reels y pantallas.", price: 15, delivery: "24–48 h", c1: "#ffc21a", c2: "#ff3d8b",
      includes: ["Video MP4 vertical y cuadrado", "Animación de textos y logo", "1 ronda de cambios"] },
    { id: "musica", n: "03", cat: "Audio", title: "Música Personalizada", tagline: "Jingles, intros y pistas hechas a tu medida.", price: 40, delivery: "3–5 días", c1: "#22d3ee", c2: "#6a3cf0",
      includes: ["Pista original de 30–60 s", "Archivos WAV y MP3", "Uso comercial"] },
    { id: "spot", n: "04", cat: "Publicidad", title: "Spot Publicitario", tagline: "Spots de radio y video para vender tu negocio, producto o evento.", price: 35, delivery: "2–4 días", c1: "#ff5a36", c2: "#ffc21a",
      includes: ["Guion y locución", "Música y mezcla", "Versiones de 20 y 30 s"] },
    { id: "web", n: "05", cat: "Digital", title: "Página Web", tagline: "La web de tu negocio, marca o proyecto, lista para vender.", price: 120, delivery: "5–7 días", c1: "#4ade80", c2: "#22d3ee",
      includes: ["Diseño a medida", "Adaptada a móvil", "Formulario conectado a tu CRM"] },
    { id: "auto", n: "06", cat: "Automatización", title: "Automatizaciones", tagline: "Respuestas, reservas y seguimiento sin mover un dedo.", price: 60, delivery: "3–5 días", c1: "#a78bfa", c2: "#22d3ee",
      includes: ["Flujos de seguimiento de leads", "Mensajes automáticos", "Agente de IA opcional"] },
    { id: "portada", n: "07", cat: "Diseño", title: "Portada de Single / Álbum", tagline: "Una portada que se ve bien en Spotify y en vinilo.", price: 20, delivery: "48 h", c1: "#6a3cf0", c2: "#22d3ee",
      includes: ["Diseño a 3000×3000 px", "Versión para plataformas", "2 rondas de cambios"] },
    { id: "banners", n: "08", cat: "Diseño", title: "Banners y Miniaturas", tagline: "Portadas de YouTube, Twitch y redes con gancho.", price: 12, delivery: "24 h", c1: "#ff5a36", c2: "#ff3d8b",
      includes: ["Tamaños para cada red", "Textos y logo incluidos", "Archivos listos para subir"] },
    { id: "video", n: "09", cat: "Motion", title: "Edición de Video y Reels", tagline: "Tus mejores momentos, montados para enganchar.", price: 30, delivery: "48–72 h", c1: "#22d3ee", c2: "#4ade80",
      includes: ["Montaje con ritmo y música", "Subtítulos y textos animados", "Formato vertical para reels"] },
    { id: "mezcla", n: "10", cat: "Audio", title: "Mezcla y Mastering", tagline: "Tu tema, listo para sonar al nivel de las plataformas.", price: 35, delivery: "3–4 días", c1: "#ffc21a", c2: "#ff5a36",
      includes: ["Mezcla profesional", "Mastering para plataformas", "1 revisión incluida"] },
    { id: "locucion", n: "11", cat: "Audio", title: "Locución Profesional", tagline: "La voz que le falta a tu spot, intro o podcast.", price: 25, delivery: "24–48 h", c1: "#ff3d8b", c2: "#ffc21a",
      includes: ["Locución con tu texto", "Archivo WAV y MP3", "Tono a elegir (energético, cálido…)"] },
    { id: "epk", n: "12", cat: "Diseño", title: "Press Kit y Dossier de Marca", tagline: "El dossier que abre puertas: para artistas, marcas y proyectos.", price: 45, delivery: "3–5 días", c1: "#a78bfa", c2: "#ff3d8b",
      includes: ["Dossier PDF de 4 a 8 páginas", "Bio, fotos y enlaces", "Versión web para compartir"] },
    { id: "redes", n: "13", cat: "Digital", title: "Gestión de Redes", tagline: "Contenido y calendario, para que solo tengas que actuar.", price: 99, delivery: "Mensual", c1: "#4ade80", c2: "#6a3cf0",
      includes: ["Calendario de publicaciones", "Diseño de cada post", "Informe mensual"] },
    { id: "carta", n: "15", cat: "Digital", title: "Carta o Menú Digital con QR", tagline: "Tu carta, catálogo o lista de precios siempre actualizada en el móvil del cliente.", price: 40, delivery: "2–3 días", c1: "#22d3ee", c2: "#4ade80",
      includes: ["Carta o catálogo online", "Código QR listo para imprimir", "Cambios de precios sin reimprimir"] },
    { id: "catalogo", n: "16", cat: "Diseño", title: "Catálogo y Presentación Comercial", tagline: "El PDF que cierra ventas: productos, precios y tu historia.", price: 35, delivery: "3–4 días", c1: "#ffc21a", c2: "#6a3cf0",
      includes: ["Diseño de 4 a 12 páginas", "Tu marca y tus productos", "PDF listo para enviar"] },
    { id: "tienda", n: "17", cat: "Digital", title: "Tienda Online", tagline: "Vende tus productos o servicios las 24 horas, con cobro y pedidos.", price: 299, delivery: "7–10 días", c1: "#ff5a36", c2: "#ffc21a",
      includes: ["Tienda con carrito y pagos", "Catálogo de productos", "Panel para gestionar pedidos"] },
    { id: "planificador", n: "18", cat: "Digital", title: "Planificador de Publicaciones", tagline: "Planifica todas tus publicaciones desde un calendario, en tu panel.", price: 9, delivery: "Acceso inmediato", c1: "#22d3ee", c2: "#6a3cf0",
      includes: ["Calendario de publicaciones", "Todas tus redes en un sitio", "Estados: borrador, planificada, publicada"] },
    { id: "audiencia", n: "19", cat: "Publicidad", title: "Crecimiento de Audiencia Real", tagline: "Campañas de anuncios para ganar seguidores y clientes reales e interesados.", price: 149, delivery: "Mensual", c1: "#ff3d8b", c2: "#ffc21a",
      includes: ["Estrategia y segmentación", "Anuncios creados y gestionados", "Informe mensual de resultados"] },
    { id: "tickets", n: "14", cat: "Digital", title: "Entradas y Reservas Online", tagline: "Vende entradas o mesas sin intermediarios.", price: 90, delivery: "4–6 días", c1: "#ff3d8b", c2: "#6a3cf0",
      includes: ["Página de evento con compra", "Reservas y control de aforo", "Avisos automáticos al cliente"] },
    { id: "publicacion", n: "33", cat: "Digital", title: "Gestión de Redes Sociales: creamos y publicamos por ti", tagline: "Creamos y publicamos tu contenido en todas tus redes. Tú ves todas las estadísticas en tu panel.", price: 50, delivery: "Mensual", c1: "#22b8a0", c2: "#6a3cf0",
      includes: ["Publicamos en todas tus redes sociales", "Envíanos tus videos o los creamos nosotros", "Estadísticas de todas tus redes en tu panel"] },
    { id: "ads-meta", n: "20", cat: "Publicidad", title: "Campañas en Meta (Instagram y Facebook)", tagline: "Anuncios que llevan clientes a tu negocio desde Instagram y Facebook.", price: 79, delivery: "Activa en 3–5 días", c1: "#6a3cf0", c2: "#ff3d8b",
      includes: ["Estrategia y público objetivo", "Anuncios diseñados y gestionados", "Informe de resultados"] },
    { id: "ads-tiktok", n: "21", cat: "Publicidad", title: "Campañas en TikTok Ads", tagline: "Llega a nuevos clientes con anuncios en video que se sienten nativos.", price: 129, delivery: "Activa en 3–5 días", c1: "#ff3d8b", c2: "#ffc21a",
      includes: ["Estrategia y creatividades", "Anuncios gestionados y optimizados", "Informe de resultados"] },
    { id: "ads-google", n: "22", cat: "Publicidad", title: "Google Ads y YouTube Ads", tagline: "Aparece cuando tus clientes te buscan, en Google y en video.", price: 149, delivery: "Activa en 3–5 días", c1: "#ffc21a", c2: "#6a3cf0",
      includes: ["Búsqueda de palabras clave", "Anuncios de texto y video", "Informe de llamadas y ventas"] },
    { id: "ads-360", n: "23", cat: "Publicidad", title: "Campaña 360° Multicanal", tagline: "Meta, TikTok y Google coordinados como un solo plan de ventas.", price: 399, delivery: "Activa en 5–7 días", c1: "#ff3d8b", c2: "#6a3cf0",
      includes: ["Plan único en los tres canales", "Creatividades para cada plataforma", "Panel de resultados unificado"] },
    { id: "seo", n: "24", cat: "Digital", title: "SEO Local y Ficha de Google", tagline: "Que te encuentren primero en Google y Google Maps.", price: 59, delivery: "Primeros resultados en 4–8 semanas", c1: "#22d3ee", c2: "#6a3cf0",
      includes: ["Ficha de Google optimizada", "Palabras clave de tu zona", "Informe de posiciones"] },
    { id: "email", n: "25", cat: "Digital", title: "Email Marketing y WhatsApp", tagline: "Vuelve a vender a quien ya te conoce, con mensajes que se leen.", price: 69, delivery: "Primer envío en 5–7 días", c1: "#ffc21a", c2: "#ff3d8b",
      includes: ["Diseño de los mensajes", "Listas segmentadas", "Informe de aperturas y ventas"] },
    { id: "foto", n: "26", cat: "Diseño", title: "Fotografía de Producto y Local", tagline: "Fotos limpias y atractivas para tu tienda, carta y redes.", price: 79, delivery: "Entrega en 3–5 días", c1: "#ff7ab5", c2: "#ffc21a",
      includes: ["Sesión o retoque de tus fotos", "Fondo limpio y color corregido", "Formatos para web y redes"] },
    { id: "ugc", n: "27", cat: "Publicidad", title: "Videos UGC y Testimonios", tagline: "Videos con aspecto natural, hechos por creadores reales, listos para anunciar.", price: 89, delivery: "Entrega en 7–10 días", c1: "#ff3d8b", c2: "#ffc21a",
      includes: ["Guion natural y creador", "Edición con subtítulos", "Versiones para Meta y TikTok"] },
    { id: "influencers", n: "28", cat: "Publicidad", title: "Campañas con Influencers", tagline: "Creadores de tu zona o sector que hablan de tu negocio de forma real.", price: 99, delivery: "Propuesta en 5 días", c1: "#ffc21a", c2: "#ff3d8b",
      includes: ["Búsqueda y selección de perfiles", "Acuerdo y seguimiento", "Informe de alcance"] },
    { id: "chatbot", n: "29", cat: "Digital", title: "Asistente IA para WhatsApp e Instagram", tagline: "Responde y agenda citas por ti, a cualquier hora.", price: 120, delivery: "Activo en 5–10 días", c1: "#6a3cf0", c2: "#22d3ee",
      includes: ["Respuestas a tus preguntas frecuentes", "Citas y reservas", "Paso a una persona cuando hace falta"] },
    { id: "embudo", n: "30", cat: "Publicidad", title: "Embudo de Ventas Completo", tagline: "Del anuncio a la venta: página, mensajes y seguimiento listos.", price: 299, delivery: "Activo en 10–14 días", c1: "#ff3d8b", c2: "#6a3cf0",
      includes: ["Página de captación", "Anuncios y mensajes automáticos", "Panel de resultados"] },
    { id: "resenas", n: "31", cat: "Digital", title: "Reputación y Reseñas", tagline: "Consigue más reseñas reales y responde a todas con buena imagen.", price: 49, delivery: "Activo en 3–5 días", c1: "#ffc21a", c2: "#6a3cf0",
      includes: ["Sistema para pedir reseñas", "Respuesta a cada reseña", "Informe de valoración"] },
    { id: "dashboard", n: "32", cat: "Digital", title: "Panel de Resultados y Analítica", tagline: "Ve en un solo panel qué te trae clientes y cuánto vendes.", price: 79, delivery: "Activo en 5–7 días", c1: "#22d3ee", c2: "#ff3d8b",
      includes: ["Panel con tus cifras clave", "Conexión con tus campañas y web", "Informe explicado en claro"] }
  ];


  /* Opciones de cada servicio (PRECIOS DE EJEMPLO: se editan desde el superadmin).
     per: "único" = pago una vez · "mes" = pago mensual. hot = opción destacada. */
  const T = (id, title, price, per, desc, includes, hot) => ({ id, title, price, per, desc, includes, hot: !!hot });
  const tiers = {
    "ads-meta": [
      T("meta0", "Puesta a punto", 79, "único", "Cuenta publicitaria, píxel y medición bien configurados.", ["Business Manager y píxel", "Eventos de conversión", "Plan de campaña"]),
      T("meta1", "Arranque", 149, "mes", "Tu primera campaña, optimizada cada semana.", ["1 campaña y 2 anuncios", "Presupuesto de anuncios aparte", "Informe mensual"]),
      T("meta2", "Crecimiento", 299, "mes", "Más anuncios, pruebas A/B y remarketing.", ["Hasta 3 campañas", "Pruebas A/B y remarketing", "Informe quincenal"], true),
      T("meta3", "Escala", 549, "mes", "Para negocios que ya venden y quieren más.", ["Campañas ilimitadas", "Creatividades nuevas cada mes", "Reunión mensual de estrategia"])
    ],
    "ads-tiktok": [
      T("tt1", "Prueba", 129, "mes", "Tus primeras creatividades en TikTok.", ["1 campaña y 3 videos", "Presupuesto de anuncios aparte", "Informe mensual"]),
      T("tt2", "Crecimiento", 259, "mes", "Más pruebas y más alcance.", ["2 campañas y 6 videos", "Pruebas A/B", "Informe quincenal"], true),
      T("tt3", "Viral", 449, "mes", "Creatividades nuevas cada semana.", ["Videos nuevos cada semana", "Campañas de venta y remarketing", "Reunión mensual"])
    ],
    "ads-google": [
      T("g1", "Búsqueda local", 149, "mes", "Anuncios cuando buscan tu servicio en tu zona.", ["Campaña de búsqueda", "Seguimiento de llamadas", "Informe mensual"]),
      T("g2", "Búsqueda + YouTube", 299, "mes", "Anuncios de texto y de video juntos.", ["Búsqueda y video", "1 video de 15 s incluido", "Informe quincenal"], true),
      T("g3", "Performance Max", 499, "mes", "Todos los canales de Google con una sola campaña.", ["Campaña Performance Max", "Catálogo y remarketing", "Reunión mensual de estrategia"])
    ],
    "ads-360": [
      T("c360a", "Lanzamiento 30 días", 399, "único", "Un mes intenso para lanzar tu producto o negocio.", ["Meta, TikTok y Google", "Creatividades incluidas", "Informe final"]),
      T("c360b", "Mensual", 790, "mes", "Campañas continuas en los tres canales.", ["Gestión de los 3 canales", "Creatividades nuevas cada mes", "Informe quincenal"], true),
      T("c360c", "Premium", 1290, "mes", "Todo el marketing de pago en manos de un equipo.", ["Estrategia y embudo completo", "Video, diseño y remarketing", "Reunión semanal"])
    ],
    "seo": [
      T("seo1", "Ficha optimizada", 59, "único", "Tu ficha de Google completa y bien posicionada.", ["Datos, fotos y categorías", "Primeras publicaciones", "Guía para pedir reseñas"]),
      T("seo2", "SEO local mensual", 129, "mes", "Trabajo continuo para subir posiciones.", ["Publicaciones y respuestas", "Mejoras en tu web", "Informe mensual"], true),
      T("seo3", "Web + SEO", 249, "mes", "Tu web y tu ficha creciendo juntas.", ["Todo lo del SEO mensual", "Contenido nuevo cada mes", "Reunión trimestral"])
    ],
    "email": [
      T("em1", "Plantilla + lista", 69, "único", "Tu plantilla de email y tu lista bien montadas.", ["Plantilla con tu marca", "Formulario de suscripción", "Cumplimiento RGPD"]),
      T("em2", "Campañas mensuales", 99, "mes", "Envíos regulares que traen ventas.", ["2 envíos al mes", "Segmentación", "Informe mensual"], true),
      T("em3", "Automatizado", 189, "mes", "Mensajes que se envían solos según lo que hace cada cliente.", ["Bienvenida y carrito abandonado", "Email y WhatsApp", "Informe mensual"])
    ],
    "foto": [
      T("f1", "10 fotos editadas", 79, "único", "Perfecto para empezar tu catálogo.", ["10 fotos editadas", "Fondo limpio", "Formatos web y redes"]),
      T("f2", "25 fotos editadas", 149, "único", "Para tienda online completa.", ["25 fotos editadas", "Estilo coherente", "Formatos web y redes"], true),
      T("f3", "Fotos + video corto", 299, "único", "Las fotos y un video para tus anuncios.", ["40 fotos editadas", "1 video de 30 s", "Todos los formatos"])
    ],
    "ugc": [
      T("u1", "3 videos", 89, "único", "Tres piezas para probar qué funciona.", ["3 videos de 20–30 s", "Subtítulos", "Formato vertical"]),
      T("u2", "8 videos", 199, "único", "Variedad para tus campañas.", ["8 videos con distintos mensajes", "Subtítulos y música", "Formatos vertical y cuadrado"], true),
      T("u3", "Videos cada mes", 349, "mes", "Creatividades nuevas todos los meses.", ["8 videos al mes", "Pruebas de gancho", "Entrega en 7 días"])
    ],
    "influencers": [
      T("i1", "Búsqueda y propuesta", 99, "único", "Te presentamos los perfiles que encajan con tu marca.", ["Selección de 8 perfiles", "Estimación de alcance", "Propuesta de colaboración"]),
      T("i2", "Campaña gestionada", 249, "único", "Nos encargamos de la campaña de principio a fin.", ["Contacto y acuerdos", "Seguimiento de publicaciones", "Informe final"], true),
      T("i3", "Mensual", 449, "mes", "Colaboraciones nuevas cada mes.", ["Campañas continuas", "Contenido reutilizable", "Informe mensual"])
    ],
    "chatbot": [
      T("b1", "Básico", 120, "único", "Responde las preguntas de siempre.", ["Preguntas frecuentes", "WhatsApp o Instagram", "Puesta en marcha"]),
      T("b2", "Con reservas", 249, "único", "Además de responder, agenda citas.", ["Todo lo del básico", "Calendario conectado", "Recordatorios"], true),
      T("b3", "Completo con CRM", 399, "único", "Atiende, agenda y guarda cada contacto.", ["Todo lo anterior", "CRM conectado", "Soporte durante 30 días"])
    ],
    "embudo": [
      T("e1", "Landing + anuncio", 299, "único", "Una página y un anuncio listos para captar.", ["Landing a medida", "1 anuncio en Meta", "Formulario conectado"]),
      T("e2", "Embudo con email", 549, "único", "Captación y seguimiento automático.", ["Todo lo anterior", "Secuencia de email o WhatsApp", "Panel de resultados"], true),
      T("e3", "Embudo + 3 meses de campañas", 990, "único", "Lo montamos y lo hacemos funcionar durante 3 meses.", ["Embudo completo", "3 meses de gestión de anuncios", "Informe mensual"])
    ],
    "resenas": [
      T("r1", "Sistema de reseñas", 49, "único", "Un mensaje automático para pedir reseñas tras cada compra.", ["Enlace y mensaje", "Código QR", "Guía de uso"]),
      T("r2", "Gestión mensual", 79, "mes", "Respondemos y cuidamos tu imagen.", ["Respuesta a todas las reseñas", "Sistema de peticiones", "Informe mensual"], true),
      T("r3", "Reputación total", 149, "mes", "Reseñas, ficha y redes cuidadas.", ["Todo lo anterior", "Ficha de Google al día", "Reunión trimestral"])
    ],
    "dashboard": [
      T("d1", "Panel básico", 79, "único", "Tus números principales, en un solo sitio.", ["Visitas, leads y ventas", "Conexión con tu web", "Guía de lectura"]),
      T("d2", "Panel + informe mensual", 99, "mes", "Te explicamos qué hacer con los datos.", ["Panel actualizado", "Informe mensual explicado", "Recomendaciones"], true),
      T("d3", "Auditoría + plan", 149, "único", "Revisamos todo tu marketing y te damos un plan.", ["Auditoría de web, redes y anuncios", "Plan de 90 días", "Reunión de 45 min"])
    ],
    logo: [
      T("esencial", "Logo esencial", 25, "único", "Para empezar con una imagen limpia.", ["3 propuestas de logo", "Archivos PNG, SVG y PDF", "2 rondas de cambios"]),
      T("identidad", "Identidad básica", 49, "único", "Logo y lo necesario para una marca coherente.", ["Logo y variantes (claro / oscuro)", "Paleta de colores y tipografías", "Avatar y portada para redes"], true),
      T("completa", "Identidad completa", 89, "único", "Una marca lista para tienda, redes y pantallas.", ["Todo lo de Identidad básica", "Mini manual de marca (PDF)", "5 plantillas editables para redes"])
    ],
    flyer: [
      T("unico", "1 flyer animado", 15, "único", "Ideal para promocionar una fecha.", ["Video MP4 vertical y cuadrado", "Animación de textos y logo", "1 ronda de cambios"]),
      T("mes4", "4 flyers al mes", 49, "mes", "Un flyer por semana para mantener tus redes vivas.", ["4 flyers animados al mes", "Formatos vertical y cuadrado", "2 rondas de cambios por flyer", "Entrega en 24–48 h"], true),
      T("mes8", "8 flyers al mes", 89, "mes", "Para negocios y artistas con mucho que contar.", ["8 flyers animados al mes", "Todos los formatos", "Cambios rápidos en 24 h", "Prioridad en la cola"])
    ],
    musica: [
      T("jingle", "Jingle corto", 40, "único", "30–60 segundos con tu nombre o marca.", ["Pista original de 30–60 s", "Archivos WAV y MP3", "Uso comercial"]),
      T("pack3", "Pack de 3 jingles", 99, "único", "Tres piezas para intros, cortinillas y redes.", ["3 pistas originales", "Versiones corta y larga", "Archivos WAV y MP3", "Uso comercial"], true),
      T("cancion", "Canción completa", 149, "único", "Una canción a tu medida, de principio a fin.", ["Composición y producción", "Hasta 3 minutos", "Mezcla y masterización", "Uso comercial"])
    ],
    spot: [
      T("spot15", "Spot de 15 s", 35, "único", "Directo al grano para redes y radio.", ["Guion y locución", "Música y mezcla", "1 versión de 15 s"]),
      T("spot30", "Spot de 30 s", 59, "único", "El formato clásico para vender tu producto o evento.", ["Guion y locución", "Música y mezcla", "Versiones de 20 y 30 s"], true),
      T("spotredes", "Spot + versiones para redes", 89, "único", "Un spot y todas las versiones que necesitas.", ["Spot de 30 s", "Cortes de 15 s y 10 s", "Formato vertical para reels", "Subtítulos incluidos"])
    ],
    web: [
      T("landing", "Landing de 1 página", 120, "único", "Una página que presenta y vende.", ["Diseño a medida", "Adaptada a móvil", "Formulario conectado a tu CRM"]),
      T("web5", "Web de hasta 5 secciones", 249, "único", "Tu web completa de negocio, marca o artista.", ["Diseño a medida", "Hasta 5 secciones", "Galería y música / video", "Formulario y mapa"], true),
      T("tienda", "Web con reservas o tienda", 449, "único", "Para vender entradas, servicios o productos.", ["Todo lo de la web de 5 secciones", "Reservas o tienda online", "Panel para gestionarlo", "Formación de uso"])
    ],
    portada: [
      T("single", "Portada de single", 20, "único", "Una portada para tu próximo lanzamiento.", ["Diseño 3000×3000 px", "Versión para plataformas", "2 rondas de cambios"]),
      T("single-ep", "Single + versión canvas", 39, "único", "La portada y el video corto que acompaña tu tema en Spotify.", ["Portada 3000×3000 px", "Canvas animado de 8 s", "Versión para redes"], true),
      T("album", "Álbum o EP completo", 79, "único", "Portada, contraportada y arte de cada tema.", ["Portada y contraportada", "Hasta 8 artes de pista", "Plantilla para redes"])
    ],
    banners: [
      T("uno", "1 banner o miniatura", 12, "único", "Una pieza a medida para tu canal.", ["Tamaño a elegir", "Textos y logo incluidos", "1 ronda de cambios"]),
      T("pack5", "Pack de 5 miniaturas", 39, "único", "Mantén todo tu canal con la misma imagen.", ["5 miniaturas", "Estilo coherente", "Archivos editables"], true),
      T("mes10", "10 piezas al mes", 69, "mes", "Para quien publica cada semana.", ["10 miniaturas o banners al mes", "Entrega en 24 h", "Cambios incluidos"])
    ],
    video: [
      T("reel", "1 reel o video corto", 30, "único", "Hasta 60 s con tu material.", ["Montaje con ritmo", "Música y subtítulos", "Formato vertical"]),
      T("reels4", "4 reels al mes", 99, "mes", "Un video por semana, siempre activo.", ["4 reels al mes", "Subtítulos animados", "2 rondas de cambios"], true),
      T("aftermovie", "Aftermovie de evento", 149, "único", "El resumen de tu fiesta en 1–2 minutos.", ["Montaje de hasta 2 min", "Música y color", "Versión corta para redes"])
    ],
    mezcla: [
      T("mezcla1", "Mezcla de 1 tema", 35, "único", "Equilibrio, claridad y pegada.", ["Mezcla profesional", "1 revisión incluida", "Archivo WAV"]),
      T("mastering", "Mezcla + mastering", 55, "único", "Listo para plataformas.", ["Mezcla profesional", "Mastering a nivel de streaming", "2 revisiones"], true),
      T("ep", "EP de 4 temas", 179, "único", "Un sonido coherente de principio a fin.", ["4 mezclas", "Mastering de cohesión", "3 revisiones"])
    ],
    locucion: [
      T("loc1", "Locución de hasta 30 s", 25, "único", "Para spots, intros y cortinillas.", ["Locución con tu texto", "WAV y MP3", "1 repetición incluida"]),
      T("loc3", "Pack de 3 locuciones", 59, "único", "Varias piezas con la misma voz.", ["3 locuciones de hasta 30 s", "Tonos a elegir", "WAV y MP3"], true),
      T("podcast", "Intro y cierre de podcast", 79, "único", "Tu identidad sonora de principio a fin.", ["Locución de intro y cierre", "Mezcla con música", "Versiones corta y larga"])
    ],
    epk: [
      T("epk1", "Press kit básico", 45, "único", "Un dossier claro y profesional.", ["PDF de 4 páginas", "Bio, fotos y enlaces", "1 ronda de cambios"]),
      T("epk2", "Press kit + web", 99, "único", "Dossier y versión online para compartir.", ["PDF de hasta 8 páginas", "Página web del EPK", "2 rondas de cambios"], true),
      T("epk3", "Pack booking completo", 169, "único", "Todo lo que pide un promotor.", ["Dossier PDF y web", "Rider técnico editable", "Plantilla de correo de booking"])
    ],
    redes: [
      T("rs8", "8 publicaciones al mes", 99, "mes", "Presencia constante sin esfuerzo.", ["8 posts diseñados", "Calendario mensual", "Informe de resultados"]),
      T("rs16", "16 publicaciones al mes", 179, "mes", "Más alcance, más ventas.", ["16 posts y stories", "Calendario y copys", "Informe mensual"], true),
      T("rs30", "Gestión completa", 299, "mes", "Nos encargamos de todo.", ["30 piezas al mes", "Reels incluidos", "Respuesta a mensajes", "Informe y estrategia"])
    ],
    publicacion: [
      T("rp8", "8 publicaciones al mes", 50, "mes", "Presencia constante en todas tus redes.", ["8 publicaciones al mes en todas tus redes", "Con tus videos o creados por nosotros", "Estadísticas en tu panel"]),
      T("rp12", "12 publicaciones al mes", 70, "mes", "Tres publicaciones por semana.", ["12 publicaciones al mes en todas tus redes", "Con tus videos o creados por nosotros", "Estadísticas en tu panel"], true),
      T("rp16", "16 publicaciones al mes", 90, "mes", "Cuatro publicaciones por semana.", ["16 publicaciones al mes en todas tus redes", "Con tus videos o creados por nosotros", "Estadísticas en tu panel"]),
      T("rpfull", "Mes completo", 150, "mes", "Publicamos todos los días del mes.", ["Una publicación al día, todo el mes", "Con tus videos o creados por nosotros", "Estadísticas en tu panel"])
    ],
    planificador: [
      T("plan1", "Planificador Básico", 9, "mes", "Para empezar a organizarte.", ["Hasta 30 publicaciones al mes", "Todas las redes", "Calendario y recordatorios"]),
      T("plan2", "Planificador Pro", 19, "mes", "Para marcas con presencia constante.", ["Hasta 120 publicaciones al mes", "Todas las redes", "Calendario y recordatorios"], true),
      T("plan3", "Planificador Agencia", 39, "mes", "Para equipos y varias marcas.", ["Hasta 500 publicaciones al mes", "Todas las redes", "Soporte prioritario"])
    ],
    audiencia: [
      T("aud1", "Arranque", 149, "mes", "Una campaña para empezar a crecer.", ["1 red social", "Presupuesto de anuncios aparte", "Informe mensual"]),
      T("aud2", "Crecimiento", 299, "mes", "Más campañas y optimización continua.", ["2 redes sociales", "Pruebas A/B de anuncios", "Informe quincenal"], true),
      T("aud3", "Autoridad", 549, "mes", "Presencia fuerte y constante para tu marca.", ["Todas tus redes", "Contenido + anuncios coordinados", "Reunión mensual de estrategia"])
    ],
    carta: [
      T("carta1", "Carta digital básica", 40, "único", "Tu carta o lista de precios en una página con QR.", ["Hasta 30 productos", "QR listo para imprimir", "1 ronda de cambios"]),
      T("carta2", "Carta con fotos y categorías", 79, "único", "Más visual y fácil de actualizar.", ["Hasta 100 productos con foto", "Categorías y buscador", "Panel para cambiar precios"], true),
      T("carta3", "Carta + pedidos por WhatsApp", 149, "único", "El cliente elige y te envía el pedido ya escrito.", ["Todo lo de la carta con fotos", "Carrito y pedido por WhatsApp", "Horarios y zonas de reparto"])
    ],
    catalogo: [
      T("cat1", "Catálogo de 4 páginas", 35, "único", "Lo esencial para enseñar tu oferta.", ["Diseño con tu marca", "PDF listo para enviar", "1 ronda de cambios"]),
      T("cat2", "Catálogo de hasta 12 páginas", 69, "único", "Productos, precios y tu historia.", ["Maquetación completa", "Plantilla editable", "2 rondas de cambios"], true),
      T("cat3", "Presentación comercial + plantillas", 119, "único", "Para presentar tu negocio a clientes e inversores.", ["Presentación de hasta 15 diapositivas", "Catálogo en PDF", "Plantilla de presupuesto"])
    ],
    tienda: [
      T("ti1", "Tienda básica (hasta 20 productos)", 299, "único", "Empieza a vender online ya.", ["Carrito y cobro online", "Hasta 20 productos", "Panel de pedidos"]),
      T("ti2", "Tienda completa", 549, "único", "Para negocios que quieren crecer.", ["Hasta 150 productos", "Envíos y cupones de descuento", "Formación de uso"], true),
      T("ti3", "Tienda + automatización de ventas", 899, "único", "Recupera carritos y fideliza clientes.", ["Todo lo de la tienda completa", "Emails y WhatsApp automáticos", "Integración con tu CRM"])
    ],
    tickets: [
      T("tk1", "Página de evento", 90, "único", "Una página con información y reserva.", ["Diseño a medida", "Formulario de reserva", "Avisos automáticos"]),
      T("tk2", "Venta de entradas", 199, "único", "Cobra y controla tu aforo.", ["Compra online de entradas", "Control de aforo y QR", "Panel de asistentes"], true),
      T("tk3", "Plataforma para tu sala", 399, "único", "Todos tus eventos en un solo sitio.", ["Agenda de eventos", "Entradas y reservas de mesa", "Panel y formación de uso"])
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
    { id: "pro", title: "Pro", price: 79, tagline: "El favorito de negocios y creadores.", hot: true,
      includes: ["8 flyers + 4 animados", "1 spot o jingle al mes", "Retoques incluidos", "Prioridad en entregas"] },
    { id: "estudio", title: "Estudio", price: 199, tagline: "Tu estudio creativo completo.", hot: false,
      includes: ["Diseño + música + spots", "Web y mantenimiento", "Automatizaciones", "Gestor dedicado"] }
  ];


  /* Formación y novedades: CONTENIDO DE EJEMPLO. Sustitúyelo por el tuyo. */
  const day = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
  const courses = [
    { id: "vender-redes", example: true, title: "Cómo vender más con tus redes sociales", level: "Básico", c1: "#ff3d8b", c2: "#6a3cf0",
      desc: "Un método simple para atraer clientes y convertir seguidores en ventas.",
      lessons: [
        { id: "l1", t: "Define a quién le vendes", m: 8, s: "Cliente ideal, oferta clara y mensaje principal." },
        { id: "l2", t: "Un contenido semanal que enganche", m: 12, s: "Calendario sencillo de publicaciones con flyers y videos cortos." },
        { id: "l3", t: "Convierte seguidores en clientes", m: 10, s: "Llamadas a la acción, mensajes directos y seguimiento." }] },
    { id: "marca-personal", example: true, title: "Marca personal para creadores, artistas y negocios", level: "Intermedio", c1: "#ffc21a", c2: "#ff3d8b",
      desc: "Construye una imagen reconocible dentro y fuera del escenario.",
      lessons: [
        { id: "l1", t: "Tu historia y tu estilo", m: 9, s: "Qué te hace diferente y cómo contarlo." },
        { id: "l2", t: "Identidad visual coherente", m: 11, s: "Logo, colores y tipografías en todos tus canales." },
        { id: "l3", t: "Cómo presentar tu música y tus shows", m: 10, s: "Portadas, flyers y dossier para contratar." }] },
    { id: "automatiza", example: true, title: "Automatiza la atención a tus clientes", level: "Intermedio", c1: "#22d3ee", c2: "#6a3cf0",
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

    const samples = {"logo": {"title": "Identidad visual para «Café Aurora»", "img": "samples/img/logo.svg", "note": "Ejemplo ilustrativo con una marca ficticia, creado por nuestro estudio. Tu resultado se diseña para tu marca."}, "flyer": {"title": "Flyer animado de discoteca: «Neon Night»", "img": "samples/img/flyer.svg", "note": "Muestra animada de un flyer para evento. Se entrega en MP4 vertical y cuadrado, listo para stories y pantallas."}, "musica": {"title": "Escucha estilos de música personalizada", "img": "samples/img/musica.svg", "note": "Pistas de demostración generadas por ordenador para que oigas estilos y calidad de referencia. El servicio real se compone y se produce a medida contigo.", "audios": [{"t": "Pop veraniego", "src": "samples/audio/pop-veraniego.wav"}, {"t": "Urbano · dembow", "src": "samples/audio/urbano.wav"}, {"t": "Electrónica de club", "src": "samples/audio/electronica.wav"}, {"t": "Acústica suave", "src": "samples/audio/acustica.wav"}, {"t": "Jingle comercial", "src": "samples/audio/jingle-comercial.wav"}]}, "spot": {"title": "Cuña de radio con voz de locutor", "img": "samples/img/spot.svg", "note": "Muestra con voz de locutor sintética y música de demostración. En el servicio grabamos voz profesional, producimos la música y mezclamos a tu medida.", "audios": [{"t": "Cuña: Bar El Patio (voz de locutor + música)", "src": "samples/audio/cuna-bar-el-patio.wav"}, {"t": "Jingle para spot (cama musical)", "src": "samples/audio/jingle-comercial.wav"}]}, "web": {"title": "Página web para «Café Aurora»", "img": "samples/img/web.svg", "note": "Ejemplo ilustrativo con una marca ficticia, creado por nuestro estudio. Tu resultado se diseña para tu marca."}, "auto": {"title": "Automatización: del formulario a la cita", "img": "samples/img/auto.svg", "note": "Ejemplo ilustrativo con una marca ficticia, creado por nuestro estudio. Tu resultado se diseña para tu marca."}, "portada": {"title": "Portadas de single con estilos distintos", "img": "samples/img/portada.svg", "note": "Ejemplo ilustrativo con una marca ficticia, creado por nuestro estudio. Tu resultado se diseña para tu marca."}, "banners": {"title": "Banners y miniaturas para redes", "img": "samples/img/banners.svg", "note": "Ejemplo ilustrativo con una marca ficticia, creado por nuestro estudio. Tu resultado se diseña para tu marca."}, "video": {"title": "Reel vertical con textos y subtítulos", "img": "samples/img/video.svg", "note": "Muestra animada del estilo de edición. Se entrega en MP4 9:16 listo para subir."}, "mezcla": {"title": "Antes y después de una mezcla", "img": "samples/img/mezcla.svg", "note": "Pistas de demostración generadas por ordenador para que oigas estilos y calidad de referencia. El servicio real se compone y se produce a medida contigo.", "audios": [{"t": "1. Sin mezclar (pistas a nivel parejo)", "src": "samples/audio/mezcla-antes.wav"}, {"t": "2. Mezclado (equilibrio, espacio y volumen)", "src": "samples/audio/mezcla-despues.wav"}]}, "locucion": {"title": "Locución de un anuncio", "img": "samples/img/locucion.svg", "audios": [{"t": "Cuña: Bar El Patio (voz de locutor + música)", "src": "samples/audio/cuna-bar-el-patio.wav"}], "note": "Voz de demostración sintética de tu navegador. En el servicio grabamos voz profesional con el tono que elijas.", "tts": "En Heladería Lola creemos que cada tarde merece un final dulce. Ven este viernes y lleva el segundo helado gratis. Heladería Lola. Dulce de verdad."}, "epk": {"title": "Dossier de prensa para un DJ", "img": "samples/img/epk.svg", "note": "Ejemplo ilustrativo con una marca ficticia, creado por nuestro estudio. Tu resultado se diseña para tu marca."}, "publicacion": {"title": "Feed publicado y estadísticas en tu panel", "img": "samples/img/redes.svg", "note": "Ejemplo ilustrativo con una marca ficticia y cifras inventadas, creado por nuestro estudio. Los resultados reales dependen de tu sector y tu contenido: no se garantizan cifras concretas.", "audios": [], "tts": ""}, "redes": {"title": "Feed de Instagram con estilo coherente", "img": "samples/img/redes.svg", "note": "Ejemplo ilustrativo con una marca ficticia, creado por nuestro estudio. Tu resultado se diseña para tu marca."}, "carta": {"title": "Carta digital con código QR", "img": "samples/img/carta.svg", "note": "Ejemplo ilustrativo con una marca ficticia, creado por nuestro estudio. Tu resultado se diseña para tu marca."}, "catalogo": {"title": "Catálogo comercial en dos páginas", "img": "samples/img/catalogo.svg", "note": "Ejemplo ilustrativo con una marca ficticia, creado por nuestro estudio. Tu resultado se diseña para tu marca."}, "tienda": {"title": "Tienda online de zapatillas", "img": "samples/img/tienda.svg", "note": "Ejemplo ilustrativo con una marca ficticia, creado por nuestro estudio. Tu resultado se diseña para tu marca."}, "planificador": {"title": "Calendario de publicaciones del mes", "img": "samples/img/planificador.svg", "note": "Ejemplo ilustrativo con una marca ficticia, creado por nuestro estudio. Tu resultado se diseña para tu marca."}, "audiencia": {"title": "Informe de crecimiento de audiencia real", "img": "samples/img/audiencia.svg", "note": "Ejemplo ilustrativo de un informe. Crecimiento orgánico y de anuncios con público real, sin bots ni seguidores comprados."}, "tickets": {"title": "Entradas con QR para un evento", "img": "samples/img/tickets.svg", "note": "Ejemplo ilustrativo con una marca ficticia, creado por nuestro estudio. Tu resultado se diseña para tu marca."}, "ads-meta": {"title": "Campaña de captación para «Fit Studio»", "img": "samples/img/ads-meta.svg", "note": "Ejemplo ilustrativo con una marca ficticia y cifras inventadas, creado por nuestro estudio. Los resultados reales dependen de tu sector, tu oferta y tu inversión: no se garantizan cifras concretas.", "audios": [], "tts": ""}, "ads-tiktok": {"title": "Campaña de lanzamiento para «Gloss Beauty»", "img": "samples/img/ads-tiktok.svg", "note": "Ejemplo ilustrativo con una marca ficticia y cifras inventadas, creado por nuestro estudio. Los resultados reales dependen de tu sector, tu oferta y tu inversión: no se garantizan cifras concretas.", "audios": [], "tts": ""}, "ads-google": {"title": "Campaña de búsqueda local para «Fontanería Rápida»", "img": "samples/img/ads-google.svg", "note": "Ejemplo ilustrativo con una marca ficticia y cifras inventadas, creado por nuestro estudio. Los resultados reales dependen de tu sector, tu oferta y tu inversión: no se garantizan cifras concretas.", "audios": [], "tts": ""}, "ads-360": {"title": "Plan 360° para una tienda online", "img": "samples/img/ads-360.svg", "note": "Ejemplo ilustrativo con una marca ficticia y cifras inventadas, creado por nuestro estudio. Los resultados reales dependen de tu sector, tu oferta y tu inversión: no se garantizan cifras concretas.", "audios": [], "tts": ""}, "seo": {"title": "Ficha optimizada de «Panadería Los Olivos»", "img": "samples/img/seo.svg", "note": "Ejemplo ilustrativo con una marca ficticia y cifras inventadas, creado por nuestro estudio. Los resultados reales dependen de tu sector, tu oferta y tu inversión: no se garantizan cifras concretas.", "audios": [], "tts": ""}, "email": {"title": "Campaña para «Librería Marea»", "img": "samples/img/email.svg", "note": "Ejemplo ilustrativo con una marca ficticia y cifras inventadas, creado por nuestro estudio. Los resultados reales dependen de tu sector, tu oferta y tu inversión: no se garantizan cifras concretas.", "audios": [], "tts": ""}, "foto": {"title": "Sesión de producto para varias marcas ficticias", "img": "samples/img/foto.svg", "note": "Ejemplo ilustrativo con una marca ficticia y cifras inventadas, creado por nuestro estudio. Los resultados reales dependen de tu sector, tu oferta y tu inversión: no se garantizan cifras concretas.", "audios": [], "tts": ""}, "ugc": {"title": "Pack de testimonios para «Gloss Beauty»", "img": "samples/img/ugc.svg", "note": "Ejemplo ilustrativo con una marca ficticia y cifras inventadas, creado por nuestro estudio. Los resultados reales dependen de tu sector, tu oferta y tu inversión: no se garantizan cifras concretas.", "audios": [], "tts": ""}, "influencers": {"title": "Campaña de microinfluencers", "img": "samples/img/influencers.svg", "note": "Ejemplo ilustrativo con una marca ficticia y cifras inventadas, creado por nuestro estudio. Los resultados reales dependen de tu sector, tu oferta y tu inversión: no se garantizan cifras concretas.", "audios": [], "tts": ""}, "chatbot": {"title": "Asistente para «Clínica Sonrisa»", "img": "samples/img/chatbot.svg", "note": "Ejemplo ilustrativo con una marca ficticia y cifras inventadas, creado por nuestro estudio. Los resultados reales dependen de tu sector, tu oferta y tu inversión: no se garantizan cifras concretas.", "audios": [], "tts": ""}, "embudo": {"title": "Embudo para un centro de estética", "img": "samples/img/embudo.svg", "note": "Ejemplo ilustrativo con una marca ficticia y cifras inventadas, creado por nuestro estudio. Los resultados reales dependen de tu sector, tu oferta y tu inversión: no se garantizan cifras concretas.", "audios": [], "tts": ""}, "resenas": {"title": "Panel de reputación de «Panadería Los Olivos»", "img": "samples/img/resenas.svg", "note": "Ejemplo ilustrativo con una marca ficticia y cifras inventadas, creado por nuestro estudio. Los resultados reales dependen de tu sector, tu oferta y tu inversión: no se garantizan cifras concretas.", "audios": [], "tts": ""}, "dashboard": {"title": "Panel de resultados de una tienda online", "img": "samples/img/dashboard.svg", "note": "Ejemplo ilustrativo con una marca ficticia y cifras inventadas, creado por nuestro estudio. Los resultados reales dependen de tu sector, tu oferta y tu inversión: no se garantizan cifras concretas.", "audios": [], "tts": ""}};
  window.CMP_DATA = { samples, services, packs, art, courses, news, TERMS_VERSION: "2026-12b" };
})();
