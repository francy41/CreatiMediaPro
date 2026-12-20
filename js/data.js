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

  const packs = [
    { id: "basico", title: "Básico", price: 29, tagline: "Para mantener tus redes siempre activas.", hot: false,
      includes: ["4 flyers estáticos al mes", "1 flyer animado", "Entrega en 48 h", "Soporte por email"] },
    { id: "pro", title: "Pro", price: 79, tagline: "El favorito de artistas y DJs.", hot: true,
      includes: ["8 flyers + 4 animados", "1 spot o jingle al mes", "Retoques incluidos", "Prioridad en entregas"] },
    { id: "estudio", title: "Estudio", price: 199, tagline: "Tu estudio creativo completo.", hot: false,
      includes: ["Diseño + música + spots", "Web y mantenimiento", "Automatizaciones", "Gestor dedicado"] }
  ];

  window.CMP_DATA = { services, packs, art };
})();
