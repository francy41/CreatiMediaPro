(function () {
  const C = window.CMP_CONFIG, D = window.CMP_DATA, S = window.CMP_STORE;
  const $app = document.getElementById("app"), $modal = document.getElementById("modal");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => C.CURRENCY + Number(n).toLocaleString("es");
  const fdate = (t) => new Date(t).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });
  const go = (p) => { location.hash = "#/" + p; };
  const svc = (id) => D.services.find((s) => s.id === id);
  const pack = (id) => D.packs.find((p) => p.id === id);
  const LABEL = { recibido: "Recibido", produccion: "En producción", listo: "Listo" };

  S.applyContent(D);

  /* ---------- integración GHL (webhook) ---------- */
  async function notify(event, data) {
    if (!C.WEBHOOK_URL) return false;
    try {
      await fetch(C.WEBHOOK_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" },
        body: JSON.stringify(Object.assign({ event, source: "creatimediapro.com", page: location.href }, data)) });
      return true;
    } catch (e) { return false; }
  }

  function toast(t) {
    const el = document.createElement("div"); el.className = "toast"; el.textContent = t;
    document.body.appendChild(el); setTimeout(() => el.remove(), 3200);
  }

  /* ---------- piezas de UI ---------- */
  const poster = (s, mini) => `
    <article class="poster ${mini ? "mini-art" : ""} reveal" style="--c1:${s.c1};--c2:${s.c2}">
      <div class="poster-art"><span class="num">${s.n}</span><span class="cat">${esc(s.cat)}</span>
        <div class="art-wrap">${D.art[s.id]}</div>
        <h3 class="big">${esc(s.title)}</h3>
        <div class="sticker"><small>desde</small><b>${money(s.price)}</b></div></div>
      <div class="poster-body">
        <p>${esc(s.tagline)}</p>
        <ul>${s.includes.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
        <div class="foot"><span class="eta">⏱ ${esc(s.delivery)}</span>
        <button class="btn sm" data-action="buy" data-kind="service" data-id="${s.id}">Pedir ahora</button></div>
      </div>
    </article>`;

  const packCard = (p) => `
    <div class="pack ${p.hot ? "hot" : ""} reveal">
      ${p.hot ? '<span class="tag">MÁS POPULAR</span>' : ""}
      <h3>${esc(p.title)}</h3><div class="p">${money(p.price)}<small> /mes</small></div><p>${esc(p.tagline)}</p>
      <ul>${p.includes.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
      <button class="btn ${p.hot ? "" : "ghost"}" data-action="buy" data-kind="pack" data-id="${p.id}">Suscribirme</button>
    </div>`;

  const theme = () => document.documentElement.dataset.theme || "light";
  const themeIcon = () => (theme() === "dark" ? "☀️" : "🌙");
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("cmp.theme", t); } catch (e) {}
    document.querySelectorAll("[data-action=theme]").forEach((b) => { b.textContent = themeIcon(); b.setAttribute("aria-label", t === "dark" ? "Activar modo claro" : "Activar modo oscuro"); });
  }

  function nav(user) {
    return `<header class="nav"><div class="wrap in">
      <a class="logo" href="#/">Creati<b>Media</b><i>Pro</i></a>
      <nav class="menu"><a href="#/servicios">Servicios</a><a href="#/packs">Packs</a><a href="#/proceso">Cómo funciona</a><a href="#/contacto">Contacto</a></nav>
      <div class="nav-cta">
        <button class="icon-btn" data-action="theme" aria-label="${theme() === "dark" ? "Activar modo claro" : "Activar modo oscuro"}" title="Cambiar tema">${themeIcon()}</button>
        ${user
        ? `<a class="btn sm" href="${S.isStaff(user) ? "#/admin" : "#/panel"}">${S.isStaff(user) ? "Back office" : "Mi panel"}</a><button class="btn sm ghost" data-action="logout">Salir</button>`
        : `<a class="btn sm ghost" href="#/login">Entrar</a><a class="btn sm" href="#/registro">Crear cuenta</a>`}</div>
    </div></header>`;
  }
  const footer = () => `<footer><div class="wrap">
    <div class="fgrid">
      <div><a class="logo" href="#/">Creati<b>Media</b><i>Pro</i></a><p>Estudio creativo low cost para artistas, DJs, productoras y eventos.</p></div>
      <div><b>Servicios</b>${D.services.slice(0, 5).map((x) => `<a href="#/servicios">${esc(x.title)}</a>`).join("")}</div>
      <div><b>Tu cuenta</b><a href="#/login">Entrar</a><a href="#/registro">Crear cuenta</a><a href="#/panel">Mi panel</a><a href="#/contacto">Contacto</a></div>
    </div>
    <div class="copy">© ${new Date().getFullYear()} ${esc(C.BRAND)} · creatimediapro.com · <a href="#/equipo">Acceso equipo</a></div></div></footer>`;

  /* ---------- vistas públicas ---------- */
  const bars = (n) => Array.from({ length: n }, (_, i) => `<span style="--i:${i};height:${30 + ((i * 37) % 60)}%"></span>`).join("");

  function home() {
    const names = D.services.map((s) => `<span>${esc(s.title)}</span>`).join("");
    const minPack = Math.min(...D.packs.map((p) => p.price));
    const faqs = [
      ["¿Cuánto tardan las entregas?", "Los flyers animados salen desde 24 horas. Música, spots y webs tardan unos días: el plazo aparece en cada servicio y se confirma en tu pedido."],
      ["¿Puedo pedir cambios?", "Sí. Los servicios incluyen rondas de retoques y los packs mensuales los incluyen sin coste extra. El detalle de cada uno se confirma en el presupuesto."],
      ["¿Puedo cancelar mi pack mensual?", "Sí, cuando quieras y sin permanencia."],
      ["¿Los archivos son míos?", "Te entregamos los archivos finales para tu uso. Las condiciones de uso comercial de cada trabajo se confirman en el presupuesto."]
    ];
    return `
    <section class="banner"><div class="wrap banner-in">
      <div>
        <span class="pill">Estudio creativo para el mundo del entretenimiento</span>
        <h1>Tu marca <span class="grad">suena, brilla y se mueve.</span></h1>
        <p class="lead">Logos, flyers animados, música y spots a medida, webs y automatizaciones para artistas, DJs, productoras y eventos. Todo en un solo estudio y a precio low cost.</p>
        <div class="cta"><a class="btn lg" href="#/servicios">Explorar servicios</a><a class="btn ghost lg" href="#/packs">Packs desde ${money(minPack)}/mes</a></div>
        <div class="trust"><span>Entregas desde 24 h</span><span>Sin permanencia</span><span>Sigue y descarga tus pedidos</span></div>
      </div>
      <div class="stage" aria-hidden="true">
        <div class="disc"></div>
        <div class="phone"><div class="screen">
          <div class="scr-top"><span>LIVE SET</span><b>● REC</b></div>
          <div class="scr-title"><small>ESTE SÁBADO</small>TU EVENTO<br>AQUÍ</div>
          <div class="art-eq">${bars(14)}</div>
          <div class="scr-foot"><span>ENTRADAS</span><em style="font-style:normal">♪ 00:30</em></div>
        </div></div>
        <div class="chip c1">🎵 Jingle listo <b>✓</b></div>
        <div class="chip c2">✨ Flyer animado · 24 h</div>
        <div class="chip c3">🌐 Tu web online</div>
      </div>
    </div></section>

    <div class="strip">
      <div><b class="grad">${D.services.length}</b><span>servicios creativos</span></div>
      <div><b class="grad">24 h</b><span>entregas desde</span></div>
      <div><b class="grad">${money(minPack)}</b><span>packs desde, al mes</span></div>
      <div><b class="grad">0</b><span>permanencia</span></div>
    </div>

    <section class="s" id="servicios"><div class="wrap">
      <div class="eyebrow">Catálogo</div><h2>Todo lo que tu proyecto necesita</h2>
      <p class="sub">Cada servicio, como un flyer: elige, pide y recíbelo en tu panel.</p>
      <div class="posters">${D.services.map((s) => poster(s)).join("")}</div>
    </div></section>
    <div class="marquee"><div class="track">${names}${names}${names}${names}</div></div>

    ${S.portfolio().length ? `<section class="s" id="trabajo"><div class="wrap">
      <div class="eyebrow">Portafolio</div><h2>Nuestro trabajo</h2><p class="sub">Algunas piezas hechas para artistas, DJs y locales.</p>
      <div class="work">${S.portfolio().map((p) => `<figure class="wk reveal">${p.type === "video" ? `<video src="${esc(p.src)}" muted loop playsinline controls preload="metadata"></video>` : `<img src="${esc(p.src)}" alt="${esc(p.title)}" loading="lazy">`}<figcaption><b>${esc(p.title)}</b><span>${esc(p.tag)}</span></figcaption></figure>`).join("")}</div>
    </div></section>` : ""}

    <section class="s"><div class="wrap">
      <div class="eyebrow">Para quién</div><h2>Creado para quienes viven del show</h2>
      <p class="sub">Si tu trabajo es subirse a un escenario, a una cabina o a una pantalla, esto es para ti.</p>
      <div class="aud">
        <div class="card reveal"><div class="ic">🎤</div><h3>Artistas</h3><p>Portadas, videoclips cortos y tu web oficial.</p></div>
        <div class="card reveal"><div class="ic">🎧</div><h3>DJs</h3><p>Logo, flyers animados y jingles para tus sets.</p></div>
        <div class="card reveal"><div class="ic">🎬</div><h3>Productoras</h3><p>Spots y piezas de motion para tus clientes.</p></div>
        <div class="card reveal"><div class="ic">🎉</div><h3>Eventos y locales</h3><p>Flyers de cada fecha y entradas online.</p></div>
        <div class="card reveal"><div class="ic">📻</div><h3>Radios y podcasts</h3><p>Cortinas, spots y una identidad con carácter.</p></div>
      </div>
    </div></section>

    <section class="s"><div class="wrap">
      <div class="eyebrow">Por qué CreatiMediaPro</div><h2>Más que un catálogo: un estudio a tu alcance</h2>
      <p class="sub">Pides, sigues el estado y descargas. Sin correos eternos ni sorpresas.</p>
      <div class="bento">
        <div class="cell b1 reveal"><div class="big-ic">📱</div><h3>Tu panel de cliente</h3><p>Sigue cada pedido en tiempo real y descarga tus archivos finales cuando estén listos.</p>
          <div class="mock">
            <div class="mrow"><div>Jingle para sesión DJ<small>En producción</small><div class="mini-bar"><i style="width:66%"></i></div></div><span>🎵</span></div>
            <div class="mrow"><div>Flyer animado · Fiesta<small>Listo para descargar</small></div><span>⬇</span></div>
            <div class="mrow"><div>Logo & identidad<small>Recibido</small><div class="mini-bar"><i style="width:20%"></i></div></div><span>🎨</span></div>
          </div></div>
        <div class="cell b2 reveal"><div class="big-ic">🚀</div><h3>Entregas rápidas</h3><p>Flyers animados desde 24 horas. Cada servicio muestra su plazo antes de que pidas.</p></div>
        <div class="cell b3 reveal"><div class="big-ic">🔁</div><h3>Packs mensuales</h3><p>Contenido constante con cuota fija.</p></div>
        <div class="cell b4 reveal"><div class="big-ic">🎧</div><h3>Pensado para el show</h3><p>Música, motion y diseño para escenarios, redes y pantallas.</p></div>
        <div class="cell b5 reveal"><div class="big-ic">🤖</div><h3>Automatizado</h3><p>Respuestas y seguimiento de clientes conectados a tu CRM.</p></div>
      </div>
    </div></section>

    <section class="s" id="packs"><div class="wrap">
      <div class="eyebrow">Packs mensuales</div><h2>Contenido constante, cuota fija</h2>
      <p class="sub">Suscríbete y mantén tus redes activas todo el mes. Cancela cuando quieras.</p>
      <div class="packs">${D.packs.map(packCard).join("")}</div>
    </div></section>

    <section class="s" id="proceso"><div class="wrap">
      <div class="eyebrow">Cómo funciona</div><h2>De la idea a tu descarga</h2><p class="sub">Cuatro pasos, todo desde tu cuenta.</p>
      <div class="steps">
        <div class="step reveal"><h3>Crea tu cuenta</h3><p>Regístrate gratis en menos de un minuto.</p></div>
        <div class="step reveal"><h3>Elige y cuéntanos</h3><p>Selecciona un servicio o pack y deja tu brief.</p></div>
        <div class="step reveal"><h3>Seguimiento</h3><p>Mira si está recibido, en producción o listo.</p></div>
        <div class="step reveal"><h3>Descarga</h3><p>Baja tus archivos finales desde tu panel.</p></div>
      </div>
    </div></section>

    <section class="s" id="faq"><div class="wrap">
      <div class="eyebrow">Dudas</div><h2>Preguntas frecuentes</h2><p class="sub"></p>
      ${faqs.map(([q, a]) => `<details class="reveal"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
    </div></section>

    <section class="s" style="padding-top:20px"><div class="wrap">
      <div class="ctaband reveal">
        <h2>¿Listo para que tu marca brille?</h2>
        <p>Crea tu cuenta gratis, elige tu primer servicio y sigue tu pedido desde el panel.</p>
        <div class="cta"><a class="btn white lg" href="#/registro">Crear mi cuenta gratis</a><a class="btn outline-w lg" href="#/servicios">Ver servicios</a></div>
      </div>
    </div></section>

    <section class="s" id="contacto" style="padding-top:30px"><div class="wrap narrow">
      <div class="eyebrow">Contacto</div><h2>¿Dudas? Hablemos</h2><p class="sub">Cuéntanos tu proyecto y te respondemos en minutos.</p>
      <form class="f card reveal" data-form="lead" novalidate>
        <label>Nombre o nombre artístico<input name="name" autocomplete="name" required></label>
        <label>Email<input name="email" type="email" autocomplete="email" required></label>
        <label>Teléfono / WhatsApp<input name="phone" type="tel" autocomplete="tel" required></label>
        <label>Servicio de interés<select name="service">${D.services.map((s) => `<option>${esc(s.title)}</option>`).join("")}<option>Pack mensual</option></select></label>
        <label>Mensaje<textarea name="message" rows="3"></textarea></label>
        <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <label class="chk"><input type="checkbox" name="consent"> Acepto ser contactado por email, SMS o WhatsApp y la política de privacidad.</label>
        <button class="btn" type="submit">Enviar mensaje</button><div class="msg" role="status"></div>
      </form>
    </div></section>`;
  }

  function authView(mode, team) {
    const reg = mode === "registro";
    return `<div class="wrap auth"><div class="narrow">
      <div class="eyebrow">${team ? "Equipo" : reg ? "Nueva cuenta" : "Bienvenido"}</div>
      <h2>${team ? "Acceso del equipo" : reg ? "Crea tu cuenta" : "Entra a tu panel"}</h2>
      <p class="sub">${reg ? "Pide servicios, sigue tus pedidos y descarga tus archivos." : "Consulta tus pedidos y descargas."}</p>
      ${C.DEMO_MODE ? '<div class="demo-note">Modo demostración: tu cuenta se guarda solo en este navegador.</div>' : ""}
      <form class="f card" data-form="${reg ? "register" : "login"}" novalidate>
        ${reg ? '<label>Nombre o nombre artístico<input name="name" autocomplete="name" required></label>' : ""}
        <label>Email<input name="email" type="email" autocomplete="email" required></label>
        ${reg ? '<label>Teléfono / WhatsApp<input name="phone" type="tel" autocomplete="tel" required></label>' : ""}
        <label>Contraseña${reg ? " (mínimo 8 caracteres)" : ""}<input name="password" type="password" autocomplete="${reg ? "new-password" : "current-password"}" required></label>
        ${reg ? '<label class="chk"><input type="checkbox" name="consent"> Acepto ser contactado por email, SMS o WhatsApp y la política de privacidad.</label>' : ""}
        <button class="btn" type="submit">${reg ? "Crear cuenta" : "Entrar"}</button><div class="msg" role="status"></div>
      </form>
      <p class="switch">${team ? '<a href="#/equipo/registro">Primer acceso o invitación</a> · <a href="#/login">Soy cliente</a>' : reg ? '¿Ya tienes cuenta? <a href="#/login">Entra aquí</a>' : '¿Primera vez? <a href="#/registro">Crea tu cuenta</a>'}</p>
    </div></div>`;
  }

  /* ---------- panel de cliente ---------- */
  function orderCard(o, withDemo) {
    const idx = S.STATUS.indexOf(o.status);
    return `<div class="order reveal">
      <div class="top"><div><h3>${esc(o.title)}</h3><small>Pedido #${esc(o.id)} · ${fdate(o.createdAt)} · ${money(o.price)}${o.kind === "pack" ? " /mes" : ""}</small></div>
        <span class="badge ${o.status}">${LABEL[o.status]}</span></div>
      <div><div class="stepper">${S.STATUS.map((_, i) => `<i class="${i <= idx ? "on" : ""}"></i>`).join("")}</div>
        <div class="labels"><span>Recibido</span><span>En producción</span><span>Listo</span></div></div>
      ${o.brief ? `<small>Tu brief: ${esc(o.brief)}</small>` : ""}
      <div class="row">${o.status === "listo" ? `<button class="btn sm" data-action="download" data-order="${esc(o.id)}">⬇ Descargar archivos</button>` : ""}
        ${withDemo && C.DEMO_MODE && !S.hasStaff() && o.status !== "listo" ? `<button class="btn sm ghost" data-action="advance" data-order="${esc(o.id)}">Avanzar estado (demo)</button>` : ""}</div>
    </div>`;
  }


  const dayLabel = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("es", { weekday: "short", day: "numeric", month: "short" });
  const timeLabel = (t) => new Date(t).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
  function slotDays(n) {
    const out = [], d = new Date(); d.setHours(12, 0, 0, 0);
    while (out.length < n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6 === 0) continue; out.push(d.toISOString().slice(0, 10)); }
    return out;
  }
  const SLOTS = ["10:00", "12:00", "16:00", "18:00"];
  const courseStat = (userId, c) => { const done = (S.progress(userId)[c.id] || []).filter((id) => c.lessons.some((l) => l.id === id)).length; return { done, total: c.lessons.length, pct: Math.round((done / c.lessons.length) * 100) }; };
  const demoNote = (t) => (C.DEMO_MODE ? `<div class="demo-note">${t}</div>` : "");
  const exNote = () => (C.DEMO_MODE ? `<div class="demo-note">Contenido de ejemplo: lo sustituiremos por vuestros cursos y novedades.</div>` : "");

  const fileRow = (o) => `<div class="file reveal"><span class="ic">📁</span><div><b>${esc(o.title)}</b><br><small>Entregado ${fdate(o.updatedAt)}</small></div>
    <button class="btn sm" data-action="download" data-order="${esc(o.id)}">Descargar</button></div>`;
  const newsCard = (n) => `<article class="news reveal"><div class="nh"><span class="tagc">${esc(n.tag)}</span><small>${fdate(n.date)}</small></div><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p></article>`;
  const courseCard = (c, userId) => { const st = courseStat(userId, c); return `
    <a class="course reveal" href="#/panel/formacion/${c.id}" style="--c1:${c.c1};--c2:${c.c2}">
      <div class="cv"><span>${esc(c.level)}</span><b>🎓</b></div>
      <div class="cb"><h3>${esc(c.title)}</h3><p>${esc(c.desc)}</p>
        <div class="pbar"><i style="width:${st.pct}%"></i></div><small>${st.done}/${st.total} clases · ${st.pct}%</small></div></a>`; };

  function panel(tab, sub, user) {
    if (tab === "mensajes") S.markRead(user.id);
    const orders = S.orders(user.id);
    const ready = orders.filter((o) => o.status === "listo");
    const active = orders.filter((o) => o.status !== "listo");
    const subOrder = orders.find((o) => o.kind === "pack");
    const unread = S.unread(user.id);
    const today = new Date().toISOString().slice(0, 10);
    const calls = S.calls(user.id);
    const upcoming = calls.filter((c) => c.status === "solicitada" && c.date >= today);
    const tabs = [["resumen", "🏠", "Resumen"], ["servicios", "📦", "Mis servicios"], ["descargas", "⬇️", "Descargas"], ["mensajes", "💬", "Mensajes"], ["llamadas", "📞", "Llamadas"], ["tienda", "🛍️", "Tienda"], ["formacion", "🎓", "Formación"], ["novedades", "📰", "Novedades"], ["pagos", "💳", "Pagos"], ["cuenta", "⚙️", "Mi cuenta"]];
    let body = "";

    if (tab === "servicios") {
      const f = sub === "pendientes" ? "pendientes" : sub === "entregados" ? "entregados" : "todos";
      const list = f === "pendientes" ? active : f === "entregados" ? ready : orders;
      const chip = (k, l, n) => `<a class="chip-f ${f === k ? "on" : ""}" href="#/panel/servicios${k === "todos" ? "" : "/" + k}">${l} <b>${n}</b></a>`;
      body = `<div class="ph"><div><h2>Mis servicios</h2><p>Todo lo que has contratado y en qué punto está.</p></div><a class="btn sm" href="#/panel/tienda">+ Contratar más</a></div>
        <div class="chips-f">${chip("todos", "Todos", orders.length)}${chip("pendientes", "Pendientes de entrega", active.length)}${chip("entregados", "Entregados", ready.length)}</div>
        <div class="list">${list.length ? list.map((o) => orderCard(o, true)).join("") : `<div class="empty">No hay servicios en esta lista.<br><a class="btn sm" href="#/panel/tienda">Ir a la tienda</a></div>`}</div>`;
    } else if (tab === "descargas") {
      body = `<div class="ph"><div><h2>Descargas</h2><p>Tus archivos finales, listos para usar.</p></div></div>
        <div class="list">${ready.length ? ready.map(fileRow).join("") : `<div class="empty">Todavía no tienes archivos listos.<br>Cuando un pedido pase a <b>Listo</b>, aparecerá aquí.</div>`}</div>`;
    } else if (tab === "mensajes") {
      const msgs = S.messages(user.id);
      body = `<div class="ph"><div><h2>Mensajes</h2><p>Habla directamente con nuestro equipo.</p></div><a class="btn sm ghost" href="#/panel/llamadas">📞 Agendar llamada</a></div>
        ${demoNote(C.WEBHOOK_URL ? "Modo demostración: la conversación se guarda en este navegador." : "Modo demostración: la conversación se guarda solo en este navegador y el equipo aún no la recibe (falta conectar GHL).")}
        <div class="chat"><div class="chat-log" id="chatlog">${msgs.length ? msgs.map((m) => `<div class="bub ${m.from === "client" ? "me" : "team"}"><small>${m.from === "client" ? "Tú" : esc(m.by || "CreatiMediaPro")} · ${timeLabel(m.ts)}</small>${m.text ? `<p>${esc(m.text)}</p>` : ""}${(m.files || []).length ? `<div class="atts">${m.files.map((f) => /^image\//.test(f.type) ? `<a href="${f.dataUrl}" target="_blank" rel="noopener" download="${esc(f.name)}"><img class="att-img" src="${f.dataUrl}" alt="${esc(f.name)}"></a>` : `<a class="att" href="${f.dataUrl}" target="_blank" rel="noopener" download="${esc(f.name)}">📎 ${esc(f.name)}</a>`).join("")}</div>` : ""}</div>`).join("") : `<div class="empty">Aún no hay mensajes. Escríbenos cuando quieras.</div>`}</div>
        <form class="chat-in" data-form="message" novalidate><input name="text" placeholder="Escribe tu mensaje…" autocomplete="off" maxlength="800"><button class="btn sm" type="submit">Enviar</button><div class="msg"></div></form></div>`;
    } else if (tab === "llamadas") {
      const past = calls.filter((c) => !(c.status === "solicitada" && c.date >= today));
      body = `<div class="ph"><div><h2>Llamadas</h2><p>Reserva una llamada con nuestro equipo.</p></div></div>
        ${demoNote("Horarios de ejemplo. Con GHL conectado se mostrará la disponibilidad real del calendario.")}
        <div class="two"><form class="f card" data-form="call" novalidate>
          <h3>Solicitar llamada</h3>
          <label>Día<select name="date">${slotDays(10).map((d) => `<option value="${d}">${esc(dayLabel(d))}</option>`).join("")}</select></label>
          <label>Hora<select name="time">${SLOTS.map((t) => `<option>${t}</option>`).join("")}</select></label>
          <label>Tema<select name="topic"><option>Estado de un pedido</option><option>Nuevo proyecto</option><option>Packs mensuales</option><option>Otro</option></select></label>
          <label>Notas (opcional)<textarea name="notes" rows="3" maxlength="400"></textarea></label>
          <button class="btn" type="submit">Solicitar llamada</button><div class="msg" role="status"></div></form>
          <div><h3 class="shop-h" style="margin-top:0">Próximas</h3><div class="list">${upcoming.length ? upcoming.map((c) => `<div class="order"><div class="top"><div><h3>📞 ${esc(dayLabel(c.date))} · ${esc(c.time)}</h3><small>${esc(c.topic)}</small></div><span class="badge produccion">Solicitada</span></div>
              <small>Te confirmaremos la hora por mensaje o email.</small><div class="row"><button class="btn sm ghost" data-action="cancel-call" data-id="${esc(c.id)}">Cancelar</button></div></div>`).join("") : `<div class="empty">No tienes llamadas pendientes.</div>`}</div>
          ${past.length ? `<h3 class="shop-h">Historial</h3><div class="list">${past.map((c) => `<div class="file"><span class="ic">📞</span><div><b>${esc(dayLabel(c.date))} · ${esc(c.time)}</b><br><small>${esc(c.topic)} · ${c.status === "cancelada" ? "Cancelada" : "Realizada"}</small></div></div>`).join("")}</div>` : ""}</div></div>`;
    } else if (tab === "tienda") {
      body = `<div class="ph"><div><h2>Tienda</h2><p>Contrata servicios sueltos o suscríbete a un pack.</p></div></div>
        <h3 class="shop-h">Servicios</h3><div class="posters tight">${D.services.map((s) => poster(s)).join("")}</div>
        <h3 class="shop-h">Packs mensuales</h3><div class="packs">${D.packs.map(packCard).join("")}</div>`;
    } else if (tab === "formacion") {
      const course = D.courses.find((c) => c.id === sub);
      if (course) {
        const st = courseStat(user.id, course), done = S.progress(user.id)[course.id] || [];
        body = `<div class="ph"><div><a class="back" href="#/panel/formacion">← Formación</a><h2>${esc(course.title)}</h2><p>${esc(course.desc)}</p></div></div>
          ${exNote()}
          <div class="card"><div class="pbar big"><i style="width:${st.pct}%"></i></div><small style="color:var(--mut)">${st.done} de ${st.total} clases completadas · ${st.pct}%</small></div>
          <div class="list" style="margin-top:16px">${course.lessons.map((l, i) => `<div class="lesson ${done.includes(l.id) ? "ok" : ""}"><button class="tick" data-action="lesson" data-course="${course.id}" data-lesson="${l.id}" aria-label="Marcar como completada">${done.includes(l.id) ? "✓" : i + 1}</button>
            <div><b>${esc(l.t)}</b><br><small>${esc(l.s)} · ${l.m} min</small></div></div>`).join("")}</div>`;
      } else {
        body = `<div class="ph"><div><h2>Formación</h2><p>Cursos para vender más y hacer crecer tu negocio.</p></div></div>${exNote()}
          <div class="courses">${D.courses.map((c) => courseCard(c, user.id)).join("")}</div>
          <p style="color:var(--mut);margin-top:22px">Iremos añadiendo nuevos cursos y formaciones. Los verás aquí y en Novedades.</p>`;
      }
    } else if (tab === "novedades") {
      body = `<div class="ph"><div><h2>Novedades</h2><p>Lo último de CreatiMediaPro.</p></div></div>${exNote()}
        <div class="list">${D.news.map(newsCard).join("")}</div>`;
    } else if (tab === "pagos") {
      const total = orders.reduce((a, o) => a + o.price, 0);
      body = `<div class="ph"><div><h2>Pagos</h2><p>Importes de tus pedidos y facturas.</p></div></div>
        <div class="stats"><div class="stat"><b>${money(total)}</b><span>Total contratado</span></div><div class="stat"><b>${money(total)}</b><span>Pendiente de pago</span></div><div class="stat"><b>${money(0)}</b><span>Pagado</span></div></div>
        <div class="card" style="margin-bottom:20px"><h3>💳 Pasarela de pago · próximamente</h3><p style="color:var(--mut);margin-top:6px">Aquí podrás pagar tus pedidos y packs y descargar tus facturas. Mientras tanto, te indicaremos cómo pagar por mensaje cuando tu pedido esté confirmado.</p><div class="row" style="margin-top:14px"><button class="btn" disabled>Pagar (próximamente)</button><a class="btn ghost" href="#/panel/mensajes">Preguntar por el pago</a></div></div>
        <div class="tbl"><div class="tr th"><span>Pedido</span><span>Fecha</span><span>Importe</span><span>Estado</span></div>
          ${orders.length ? orders.map((o) => `<div class="tr"><span>${esc(o.title)}</span><span>${fdate(o.createdAt)}</span><span>${money(o.price)}${o.kind === "pack" ? "/mes" : ""}</span><span><b class="badge recibido">Pendiente</b></span></div>`).join("") : `<div class="tr"><span style="grid-column:1/-1;color:var(--mut)">Aún no hay pedidos.</span></div>`}</div>`;
    } else if (tab === "cuenta") {
      body = `<div class="ph"><div><h2>Mi cuenta</h2><p>Tus datos y preferencias.</p></div></div>
        <div class="two"><form class="f card" data-form="profile" novalidate><h3>Datos personales</h3>
          <label>Nombre<input name="name" value="${esc(user.name)}" required></label>
          <label>Email<input value="${esc(user.email)}" disabled></label>
          <label>Teléfono / WhatsApp<input name="phone" type="tel" value="${esc(user.phone)}" required></label>
          <button class="btn" type="submit">Guardar cambios</button><div class="msg" role="status"></div></form>
          <div class="card"><h3>Preferencias</h3><p style="color:var(--mut);margin:6px 0 14px">Elige el aspecto de la web.</p>
            <div class="row"><button class="btn ghost" data-action="theme-set" data-theme="light">☀️ Claro</button><button class="btn ghost" data-action="theme-set" data-theme="dark">🌙 Oscuro</button></div>
            <hr style="border:0;border-top:1px solid var(--line);margin:20px 0"><button class="btn ghost" data-action="logout">Cerrar sesión</button></div></div>`;
    } else {
      const nextCall = upcoming[0], c0 = D.courses[0], st0 = courseStat(user.id, c0);
      body = `<div class="ph"><div><h2>Hola, ${esc(user.name.split(" ")[0])} 👋</h2><p>Aquí tienes todo bajo control.</p></div><a class="btn sm" href="#/panel/tienda">+ Nuevo pedido</a></div>
        <div class="stats">
          <a class="stat link" href="#/panel/servicios/pendientes"><b>${active.length}</b><span>Pendientes de entrega</span></a>
          <a class="stat link" href="#/panel/servicios/entregados"><b>${ready.length}</b><span>Entregados</span></a>
          <a class="stat link" href="#/panel/mensajes"><b>${unread}</b><span>Mensajes sin leer</span></a>
          <a class="stat link" href="#/panel/llamadas"><b>${nextCall ? esc(dayLabel(nextCall.date)) : "—"}</b><span>${nextCall ? "Próxima llamada · " + esc(nextCall.time) : "Próxima llamada"}</span></a>
        </div>
        <div class="quick">
          <a class="qa reveal" href="#/panel/mensajes"><span>💬</span><div><b>Escribir al equipo</b><small>Mensaje directo</small></div></a>
          <a class="qa reveal" href="#/panel/llamadas"><span>📞</span><div><b>Agendar una llamada</b><small>Elige día y hora</small></div></a>
          <a class="qa reveal" href="#/panel/tienda"><span>🛍️</span><div><b>Contratar más servicios</b><small>Servicios y packs</small></div></a>
        </div>
        ${subOrder ? `<div class="sub-box"><div><b>Pack ${esc(subOrder.refTitle)} activo</b><br><small>Desde ${fdate(subOrder.createdAt)} · ${money(subOrder.price)}/mes</small></div><a class="btn sm ghost" href="#/panel/servicios">Ver detalle</a></div>` : ""}
        <h3 class="shop-h">Pendientes de entrega</h3>
        <div class="list">${active.length ? active.slice(0, 3).map((o) => orderCard(o, false)).join("") : `<div class="empty">No tienes nada pendiente.${orders.length ? " 🎉" : `<br><a class="btn sm" href="#/panel/tienda">Explorar la tienda</a>`}</div>`}</div>
        ${ready.length ? `<h3 class="shop-h">Entregados recientemente</h3><div class="list">${ready.slice(0, 3).map(fileRow).join("")}</div>` : ""}
        <div class="two" style="margin-top:8px">
          <div><h3 class="shop-h">Sigue aprendiendo</h3>${courseCard(c0, user.id)}</div>
          <div><h3 class="shop-h">Novedades</h3><div class="list">${D.news.slice(0, 2).map(newsCard).join("")}</div></div>
        </div>`;
    }
    return `<div class="wrap panel">
      <aside class="side"><div class="who"><b>${esc(user.name)}</b><span>${esc(user.email)}</span></div>
        ${tabs.map(([k, ic, l]) => `<a href="#/panel${k === "resumen" ? "" : "/" + k}" class="${tab === k ? "on" : ""}">${ic} ${l}${k === "mensajes" && unread ? `<span class="cnt">${unread}</span>` : ""}</a>`).join("")}</aside>
      <main>${body}</main></div>`;
  }

  /* ---------- modal de compra ---------- */
  function openCheckout(kind, id) {
    const user = S.user();
    if (!user) { toast("Crea tu cuenta o entra para comprar"); go("registro"); return; }
    const item = kind === "pack" ? pack(id) : svc(id);
    if (!item) return;
    $modal.innerHTML = `<div class="modal" data-action="close"><div class="box" role="dialog" aria-modal="true">
      <h3>${kind === "pack" ? "Pack " : ""}${esc(item.title)}</h3>
      <p style="color:var(--mut);margin-bottom:14px">${esc(item.tagline)}</p>
      ${C.DEMO_MODE ? '<div class="demo-note">Modo demostración: no se realiza ningún cobro. El pedido se registra en tu panel.</div>' : ""}
      <form class="f" data-form="order" data-kind="${kind}" data-id="${id}" novalidate>
        <label>Cuéntanos qué necesitas (nombre del proyecto, estilo, referencias…)<textarea name="brief" rows="4"></textarea></label>
        <div class="tot"><span>Total</span><span>${money(item.price)}${kind === "pack" ? " /mes" : ""}</span></div>
        <button class="btn" type="submit">Confirmar pedido</button>
        <button class="btn ghost" type="button" data-action="close-btn">Cancelar</button>
        <div class="msg" role="status"></div></form></div></div>`;
  }
  const closeModal = () => { $modal.innerHTML = ""; };

  /* ---------- descarga (archivo de demostración) ---------- */
  function download(orderId) {
    const o = S.order(orderId); if (!o) return;
    if ((o.files || []).length) {
      o.files.forEach((f, i) => setTimeout(async () => {
        let href = f.dataUrl;
        if (/^https?:/i.test(href)) { try { href = URL.createObjectURL(await (await fetch(href)).blob()); } catch (e) { window.open(f.dataUrl, "_blank", "noopener"); return; } }
        const a = document.createElement("a"); a.href = href; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
      }, i * 400));
      return;
    }
    const txt = `${C.BRAND} · Entrega de demostración\n\nPedido: ${o.title} (#${o.id})\nFecha: ${fdate(o.updatedAt)}\n\nEste archivo es un marcador. En producción aquí se entregará el archivo final (diseño, audio, video o web).\n`;
    const url = URL.createObjectURL(new Blob([txt], { type: "text/plain" }));
    const a = document.createElement("a"); a.href = url;
    a.download = `CreatiMediaPro_${o.title.replace(/[^a-z0-9]+/gi, "_")}_${o.id}.txt`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ---------- router ---------- */
  const ANCHORS = ["servicios", "packs", "proceso", "faq", "contacto", "trabajo"];
  function route(keep) {
    const [a, b, c] = (location.hash || "#/").replace(/^#\/?/, "").split("/");
    const user = S.user();
    let html;
    if (a === "admin") {
      if (!user || !S.isStaff(user)) { go(S.hasStaff() ? "equipo" : "equipo"); return; }
      html = window.CMP_ADMIN.render(b || "resumen", c, user);
    } else if (a === "equipo") {
      if (user && S.isStaff(user)) { go("admin"); return; }
      html = nav(user) + (b === "registro" || !S.hasStaff() ? window.CMP_ADMIN.setupView() : authView("login", true)) + footer();
    } else if (a === "panel") {
      if (!user) { go("login"); return; }
      if (S.isStaff(user)) { go("admin"); return; }
      html = nav(user) + panel(b === "pedidos" ? "servicios" : (b || "resumen"), c, user);
    } else if (a === "login" || a === "registro") {
      if (user) { go(S.isStaff(user) ? "admin" : "panel"); return; }
      html = nav(user) + authView(a) + footer();
    } else {
      html = nav(user) + home() + footer();
    }
    $app.innerHTML = html;
    if (!keep) window.scrollTo(0, 0);
    if (ANCHORS.includes(a)) { const el = document.getElementById(a); if (el) el.scrollIntoView(); }
    observe();
    const log = document.getElementById("chatlog"); if (log) log.scrollTop = log.scrollHeight;
  }
  let io;
  function observe() {
    if (!("IntersectionObserver" in window)) { document.querySelectorAll(".reveal").forEach((e) => e.classList.add("in")); return; }
    io && io.disconnect();
    io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.08 });
    document.querySelectorAll(".reveal:not(.in)").forEach((e) => io.observe(e));
  }

  /* ---------- eventos ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-action]"); if (!t) return;
    const act = t.dataset.action;
    if (act === "close" && e.target !== t) return;
    if (act.startsWith("a-")) return window.CMP_ADMIN.click(act, t);
    if (act === "buy") openCheckout(t.dataset.kind, t.dataset.id);
    else if (act === "close" || act === "close-btn") closeModal();
    else if (act === "theme") setTheme(theme() === "dark" ? "light" : "dark");
    else if (act === "logout") { S.logout(); go(""); route(); }
    else if (act === "advance") { S.advance(t.dataset.order); route(); }
    else if (act === "download") download(t.dataset.order);
    else if (act === "theme-set") setTheme(t.dataset.theme);
    else if (act === "lesson") { const u = S.user(); if (u) { S.toggleLesson(u.id, t.dataset.course, t.dataset.lesson); route(true); } }
    else if (act === "cancel-call") { S.cancelCall(t.dataset.id); route(true); }
  });

  document.addEventListener("submit", async (e) => {
    const f = e.target.closest("form[data-form]"); if (!f) return;
    e.preventDefault();
    const kind = f.dataset.form, d = Object.fromEntries(new FormData(f));
    const msg = f.querySelector(".msg"), btn = f.querySelector("button[type=submit]");
    const say = (t, c) => { msg.textContent = t; msg.className = "msg " + (c || ""); };
    const emailOk = /^\S+@\S+\.\S+$/.test(d.email || "");
    btn.disabled = true;
    try {
      if (kind.startsWith("a-")) await window.CMP_ADMIN.submit(kind, f, d, say);
      else if (kind === "lead") {
        if (d.website) return;
        if (!d.name || !emailOk || !d.phone || !f.consent.checked) return say("Revisa nombre, email, teléfono y el consentimiento.", "err");
        if (!C.WEBHOOK_URL) return say("El formulario aún no está conectado a GHL (falta WEBHOOK_URL).", "err");
        const [first, ...rest] = d.name.trim().split(/\s+/);
        await notify("lead", { first_name: first, last_name: rest.join(" "), email: d.email, phone: d.phone, service: d.service, message: d.message });
        say("¡Gracias! Te contactaremos en unos minutos.", "ok"); f.reset();
      } else if (kind === "register") {
        if (!d.name || !emailOk || !d.phone) return say("Completa nombre, email y teléfono.", "err");
        if ((d.password || "").length < 8) return say("La contraseña debe tener al menos 8 caracteres.", "err");
        if (!f.consent.checked) return say("Debes aceptar el consentimiento.", "err");
        const r = await S.register(d);
        if (!r.ok) return say(r.error, "err");
        notify("registro", { first_name: d.name.trim().split(/\s+/)[0], last_name: d.name.trim().split(/\s+/).slice(1).join(" "), email: d.email, phone: d.phone });
        if (r.pending) return say("Te hemos enviado un email para confirmar tu cuenta. Confírmala y después entra.", "ok");
        toast("¡Cuenta creada! Bienvenido 🎉"); go("panel"); route();
      } else if (kind === "login") {
        if (!emailOk || !d.password) return say("Introduce email y contraseña.", "err");
        const r = await S.login(d);
        if (!r.ok) return say(r.error, "err");
        go(S.isStaff(r.user) ? "admin" : "panel"); route();
      } else if (kind === "message") {
        const user = S.user(); const text = (d.text || "").trim(); if (!user || !text) return;
        S.sendMessage(user.id, text, C.DEMO_MODE);
        notify("mensaje", { email: user.email, phone: user.phone, first_name: user.name, message: text });
        route(true); const inp = document.querySelector("[data-form=message] input"); inp && inp.focus();
      } else if (kind === "call") {
        const user = S.user(); if (!user) return;
        S.requestCall(user.id, { date: d.date, time: d.time, topic: d.topic, notes: (d.notes || "").trim() });
        notify("llamada", { email: user.email, phone: user.phone, first_name: user.name, date: d.date, time: d.time, topic: d.topic, notes: d.notes });
        toast("Llamada solicitada 📞"); route(true);
      } else if (kind === "profile") {
        const user = S.user(); if (!user) return;
        if (!(d.name || "").trim() || !(d.phone || "").trim()) return say("Completa nombre y teléfono.", "err");
        S.updateUser(user.id, d); toast("Datos guardados ✅"); route(true);
      } else if (kind === "order") {
        const user = S.user(); if (!user) { closeModal(); return go("login"); }
        const isPack = f.dataset.kind === "pack", item = isPack ? pack(f.dataset.id) : svc(f.dataset.id);
        const o = S.createOrder(user.id, { kind: isPack ? "pack" : "service", refId: item.id, refTitle: item.title,
          title: (isPack ? "Pack " : "") + item.title + (isPack ? " (mensual)" : ""), price: item.price, brief: (d.brief || "").trim().slice(0, 600) });
        notify("pedido", { email: user.email, phone: user.phone, first_name: user.name, order_id: o.id, item: o.title, price: o.price, brief: o.brief });
        closeModal(); toast("Pedido creado ✅"); go("panel/servicios"); route();
      }
    } finally { btn.disabled = false; }
  });

  document.addEventListener("pointermove", (e) => {
    const p = e.target.closest && e.target.closest(".poster"); if (!p || e.pointerType === "touch") return;
    const r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    p.style.setProperty("--ry", (x * 10).toFixed(2) + "deg"); p.style.setProperty("--rx", (-y * 10).toFixed(2) + "deg");
  });
  document.addEventListener("pointerout", (e) => {
    const p = e.target.closest && e.target.closest(".poster");
    if (p && !p.contains(e.relatedTarget)) { p.style.removeProperty("--rx"); p.style.removeProperty("--ry"); }
  });
  document.addEventListener("change", (e) => { const t = e.target.closest("[data-change]"); if (t) window.CMP_ADMIN.change(t.dataset.change, t); });
  const refresh = (force) => {
    S.applyContent(D);
    if (force === true) { if (!S.user() && /^#\/(panel|admin)/.test(location.hash)) go(""); return route(); }
    const a = document.activeElement;
    if (!(a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && (a.value || a.type === "file"))) route(true);
  };
  S.onChange = refresh;
  window.addEventListener("storage", (e) => { if (e.key !== "cmp.v1" || S.cloud) return; S._reload(); refresh(); });
  window.CMP_UI = { esc, money, fdate, toast, go, route, theme, themeIcon };
  window.addEventListener("hashchange", () => { closeModal(); route(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  if (C.CHAT_WIDGET_ID) {
    const s = document.createElement("script");
    s.src = "https://widgets.leadconnectorhq.com/loader.js";
    s.setAttribute("data-resources-url", "https://widgets.leadconnectorhq.com/chat-widget/loader.js");
    s.setAttribute("data-widget-id", C.CHAT_WIDGET_ID);
    document.body.appendChild(s);
  }
  Promise.resolve(S.init ? S.init() : null).catch((e) => console.error(e)).then(() => { S.applyContent(D); route(); });
})();
