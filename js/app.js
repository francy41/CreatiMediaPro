(function () {
  const C = window.CMP_CONFIG, D = window.CMP_DATA, S = window.CMP_STORE;
  const $app = document.getElementById("app"), $modal = document.getElementById("modal");
  const skip = document.querySelector(".skip"); if (skip) skip.addEventListener("click", (e) => { e.preventDefault(); $app.focus(); });
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => C.CURRENCY + Number(n).toLocaleString("es");
  const fdate = (t) => new Date(t).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });
  const go = (p) => { location.hash = "#/" + p; };
  const svc = (id) => D.services.find((s) => s.id === id);
  const pack = (id) => D.packs.find((p) => p.id === id);
  const LABEL = { recibido: "Recibido", produccion: "En producción", listo: "Listo" };

  S.applyContent(D);

  /* ---------- integración GHL (webhook) ---------- */
  /* Marca blanca: la tienda de un revendedor se detecta por dominio propio o por ?r=slug */
  let brand = null;
  const OWN_HOSTS = /(^localhost$|^127\.|creatimediapro\.com$|\.vercel\.app$)/;
  async function resolveBrand() {
    try {
      const q = /[?&]r=([a-z0-9-]{3,30})/i.exec(location.search);
      const qa = /[?&]a=([A-Za-z0-9]{4,16})/.exec(location.search); if (qa) sessionStorage.setItem("cmp.baff", qa[1].toUpperCase());
      if (q) { sessionStorage.setItem("cmp.brand", q[1].toLowerCase()); history.replaceState(null, "", location.pathname + location.hash); }
      const slug = sessionStorage.getItem("cmp.brand"), host = location.hostname.toLowerCase(), own = OWN_HOSTS.test(host);
      if (!S.brandFor || (own && !slug)) return;
      brand = await S.brandFor(own ? null : host, slug);
      if (brand) applyBrand(); else sessionStorage.removeItem("cmp.brand");
    } catch (e) {}
  }
  function applyBrand() {
    const r = document.documentElement.style; [["--pink", brand.c1], ["--violet", brand.c1], ["--amber", brand.c2], ["--accent", brand.c1]].forEach(([k, v]) => r.setProperty(k, v));
    const lum = (h) => { const n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
    const st = document.createElement("style"); st.textContent = `.btn:not(.ghost){color:${(lum(brand.c1) + lum(brand.c2)) / 2 > 0.6 ? "#111" : "#fff"}}`; document.head.appendChild(st);
    document.title = brand.name; C.BRAND = brand.name;
  }
  const logoHtml = () => brand ? `<a class="logo brandlogo" href="#/">${brand.logo ? `<img class="blogo" src="${esc(brand.logo)}" alt="">` : ""}<span class="bname">${esc(brand.name)}</span></a>` : `<a class="logo" href="#/"><img class="lmark" src="assets/favicon.svg" alt="">Creati<b>Media</b><i>Pro</i></a>`;
  function claimBrand() { if (brand && S.cloud && S.claimReseller) setTimeout(() => { const u = S.user(); if (u && !S.isStaff(u)) S.claimReseller(brand.slug, sessionStorage.getItem("cmp.baff")); }, 900); }

  /* Afiliados: guarda ?ref=CODIGO 30 días y lo reclama cuando el cliente tiene cuenta */
  try { const m = /[?&]ref=([A-Za-z0-9]{4,16})/.exec(location.search); if (m) { localStorage.setItem("cmp.ref", JSON.stringify({ code: m[1].toUpperCase(), ts: Date.now() })); history.replaceState(null, "", location.pathname + location.hash); } } catch (e) {}
  function claimRef() {
    try {
      const v = JSON.parse(localStorage.getItem("cmp.ref") || "null"); if (!v) return;
      if (Date.now() - v.ts > 30 * 864e5) return localStorage.removeItem("cmp.ref");
      if (!S.cloud || !S.claimReferral) return;
      setTimeout(() => { const u = S.user(); if (u && !S.isStaff(u)) S.claimReferral(v.code).then(() => localStorage.removeItem("cmp.ref")); }, 900);
    } catch (e) {}
  }
  const affLink = (code) => location.origin + location.pathname + "?ref=" + code;
  /* Sincroniza al cliente con GHL a través del servidor (silencioso si GHL aún no está conectado). */
  function ghlSync(event, extra) { try { if (S.cloud && S.ghl && S.user() && !S.isStaff(S.user())) setTimeout(() => S.ghl("sync", Object.assign({ event }, extra || {})), event === "order" ? 1800 : 0); } catch (e) {} }
  async function notify(event, data) {
    if (event === "registro") ghlSync("register"); else if (event === "pedido" && data && data.order_id) ghlSync("order", { orderId: data.order_id });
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
  const fromPrice = (s) => Math.min(s.price, ...((s.tiers || []).map((t) => t.price)));
  const isRec = (o) => o.kind === "pack" || !!o.recurring;
  const bgMedia = (m) => (m && m.src && /^(https?:\/\/|data:(image|video)\/)/i.test(m.src)
    ? (m.type === "video" ? `<video class="bgm" src="${esc(m.src)}" autoplay muted loop playsinline></video>` : `<img class="bgm" src="${esc(m.src)}" alt="" loading="lazy">`) : "");
  const poster = (s, mini, extra) => `
    <article class="poster ${mini ? "mini-art" : ""} ${extra ? "extra" : ""} reveal" data-cat="${esc(s.cat)}" style="--c1:${s.c1};--c2:${s.c2}">
      <div class="poster-art ${s.media && s.media.src ? "has-bg" : ""}">${bgMedia(s.media)}<span class="num">${s.n}</span><span class="cat">${esc(s.cat)}</span>
        <div class="art-wrap">${D.art[s.id]}</div>
        <h3 class="big">${esc(s.title)}</h3>
        <div class="sticker"><small>desde</small><b>${money(fromPrice(s))}</b></div></div>
      <div class="poster-body">
        <p>${esc(s.tagline)}</p>
        <ul>${s.includes.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
        <div class="foot"><span class="eta">⏱ ${esc(s.delivery)}</span>
        <div class="pbtns">${D.samples && D.samples[s.id] ? `<button type="button" class="btn sm white" data-action="sample" data-id="${s.id}" aria-label="Ver muestra">▶<span class="lg"> Muestra</span></button>` : ""}<a class="btn sm" href="#/producto/${s.id}"><span class="lg">Ver opciones</span><span class="sh">Ver</span></a></div></div>
      </div>
    </article>`;

  const packCard = (p) => `
    <div class="pack ${p.hot ? "hot" : ""} reveal">
      ${p.hot ? '<span class="tag">MÁS POPULAR</span>' : ""}
      <h3>${esc(p.title)}</h3><div class="p">${money(p.price)}<small> /mes</small></div><p>${esc(p.tagline)}</p>
      <ul>${p.includes.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
      <a class="btn ${p.hot ? "" : "ghost"}" href="#/producto/${p.id}">Suscribirme</a>
    </div>`;

  const theme = () => document.documentElement.dataset.theme || "light";
  const themeIcon = () => (theme() === "dark" ? "☀️" : "🌙");
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("cmp.theme.v2", t); } catch (e) {}
    document.querySelectorAll("[data-action=theme]").forEach((b) => { b.textContent = themeIcon(); b.setAttribute("aria-label", t === "dark" ? "Activar modo claro" : "Activar modo oscuro"); });
  }

  function nav(user) {
    return `<header class="nav"><div class="wrap in">
      ${logoHtml()}
      <nav class="menu"><a href="#/servicios">Servicios</a><a href="#/packs">Packs</a><a href="#/proceso">Cómo funciona</a><a href="#/reservar">Videollamada</a><a href="#/contacto">Contacto</a></nav>
      <div class="nav-cta">
        <a class="icon-btn cartbtn" href="#/carrito" aria-label="Carrito">🛒${cartGet().length ? `<i class="cbadge">${cartGet().length}</i>` : ""}</a>
        <button class="icon-btn" data-action="theme" aria-label="${theme() === "dark" ? "Activar modo claro" : "Activar modo oscuro"}" title="Cambiar tema">${themeIcon()}</button>
        ${user
        ? `<a class="btn sm" href="${S.isStaff(user) ? "#/admin" : "#/panel"}">${S.isStaff(user) ? "Back office" : "Mi panel"}</a><button class="btn sm ghost" data-action="logout">Salir</button>`
        : `<a class="btn sm ghost" href="#/login">Entrar</a><a class="btn sm" href="#/registro"><span class="dk">Crear cuenta</span><span class="mb">Registro</span></a>`}</div>
    </div></header>`;
  }
  const waFloat = () => { const n = String(C.WHATSAPP || "").replace(/\D/g, ""); return n.length >= 8 ? `<a class="wafloat" href="https://wa.me/${n}?text=${encodeURIComponent("Hola, quiero información sobre vuestros servicios.")}" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp"><span>💬</span><b>WhatsApp</b></a>` : ""; };
  const footer = () => waFloat() + `<footer><div class="wrap">
    <div class="fgrid">
      <div>${logoHtml()}<p>${brand ? "Servicios creativos y digitales para tu negocio." : "Estudio digital low cost para negocios, marcas, emprendedores, artistas y eventos."}</p></div>
      <div><b>Servicios</b>${D.services.slice(0, 5).map((x) => `<a href="#/servicios">${esc(x.title)}</a>`).join("")}</div>
      <div><b>Tu cuenta</b><a href="#/login">Entrar</a><a href="#/registro">Crear cuenta</a><a href="#/panel">Mi panel</a>${brand ? "" : '<a href="#/afiliados">Afiliados</a><a href="#/revendedores">Marca blanca</a>'}<a href="#/reservar">Videollamada</a><a href="#/contacto">Contacto</a></div>
      <div><b>Legal</b>${(window.CMP_LEGAL ? window.CMP_LEGAL.list : []).map(([k, l]) => `<a href="#/legal/${k}">${l}</a>`).join("")}</div>
    </div>
    <div class="copy">© ${new Date().getFullYear()} ${esc(C.BRAND)}${brand ? "" : ' · creatimediapro.com · <a href="#/equipo">Acceso equipo</a>'}</div></div></footer>`;

  /* ---------- vistas públicas ---------- */
  const bars = (n) => Array.from({ length: n }, (_, i) => `<span style="--i:${i};height:${30 + ((i * 37) % 60)}%"></span>`).join("");

  /* ---------- Marca blanca y afiliados: diseño gráfico ---------- */
  const gxPlans = () => {
    const cl = S.publicPlans && S.publicPlans();
    if (cl && cl.length) return cl;
    return [{ id: "p1", name: "Inicial", price: 99, maxAff: 10 }, { id: "p2", name: "Crece", price: 199, maxAff: 30 }, { id: "p3", name: "Agencia", price: 399, maxAff: 100 }, { id: "pu", name: "Ilimitado", price: 799, maxAff: null }];
  };
  const gxFaq = (items) => `<div class="gx-faq">${items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>`;
  const gxSteps = (items) => `<div class="gx-steps">${items.map(([ic, t, d], i) => `<div class="gx-step reveal"><span class="gx-n">${i + 1}</span><div class="gx-ic">${ic}</div><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join("")}</div>`;
  const gxFinal = (title, text, cta) => `<section class="s" style="padding-top:10px"><div class="wrap"><div class="ctaband reveal"><h2>${title}</h2><p>${text}</p><div class="cta">${cta}</div></div></div></section>`;

  function affiliatesPage(user) {
    const cfg = S.affiliateCfg(), rate = cfg.rate, isClient = user && !S.isStaff(user);
    const cta = isClient ? `<a class="btn lg" href="#/panel/afiliados">Ir a mi panel de afiliado</a>` : `<a class="btn lg" data-action="aff-go" href="#/registro">Crear cuenta y empezar</a><a class="btn white lg" href="#/login">Ya tengo cuenta</a>`;
    const ex = [100, 300, 1000].map((v) => `<div class="gx-ex"><small>Tus referidos compran</small><b>${money(v)}</b><span>Tú ganas</span><strong>${money(Math.round(v * rate) / 100)}</strong></div>`).join("");
    return `<section class="gx"><div class="wrap gx-in">
      <div class="gx-copy"><span class="gx-pill">Programa de afiliados</span>
        <h1>Recomienda y <span class="gx-hl">gana ${rate}%</span> de cada venta</h1>
        <p class="gx-lead">Comparte tu enlace con negocios, marcas, emprendedores y artistas. Cuando compren, te llevas una comisión. Sin coste, sin mínimos.</p>
        <div class="gx-cta">${cta}</div>
        <div class="gx-chips"><span>✓ Gratis</span><span>✓ Sin mínimos</span><span>✓ 12 meses por referido</span></div></div>
      <div class="gx-art" aria-hidden="true"><div class="gx-orb"><b>${rate}%</b><small>comisión</small></div>
        <span class="gx-av a1">M</span><span class="gx-av a2">L</span><span class="gx-av a3">A</span><span class="gx-av a4">C</span>
        <div class="gx-fl f1"><i>💸</i><span><small>Comisión generada</small><b>+${money(Math.round(120 * rate) / 100)}</b></span></div>
        <div class="gx-fl f2"><i>🔗</i><span><small>Tu enlace</small><b>…/?ref=TUCODIGO</b></span></div></div></div></section>
      <section class="s"><div class="wrap"><div class="eyebrow">Cómo funciona</div><h2>Tres pasos y a cobrar</h2>
      ${gxSteps([["🚀", "Activa tu enlace", "Crea tu cuenta y activa el programa desde tu panel. Tu enlace personal está listo al instante."], ["📲", "Compártelo", "Por WhatsApp, redes o con tus clientes. Quien entre con tu enlace queda asociado a ti."], ["💰", "Cobra tu comisión", `Ganas un ${rate}% de cada pedido pagado de tus referidos durante sus primeros 12 meses.`]])}
      <h3 class="gx-h3">¿Cuánto puedes ganar?</h3><div class="gx-exs">${ex}</div>
      <p class="muted" style="text-align:center;font-size:.8rem">Ejemplos con una comisión del ${rate}%. Los resultados dependen de las ventas reales de tus referidos.</p>
      ${gxFaq([["¿Tiene algún coste?", "No. Unirte y usar tu enlace es gratis."], ["¿Cuándo se genera mi comisión?", "Cuando el pedido de tu referido está pagado. Si el pago se anula, la comisión también."], ["¿Cuándo y cómo cobro?", "Los pagos se hacen a la cuenta que indiques en tu panel."]])}
      <div class="card reveal" style="margin-top:22px"><h3>Condiciones</h3><ul class="plain"><li>La comisión se genera cuando el pedido del cliente referido está <b>pagado</b>.</li><li>No se puede usar tu propio enlace para tus compras.</li><li>Los pagos se hacen a la cuenta que indiques en tu panel.</li>${cfg.terms ? `<li>${esc(cfg.terms)}</li>` : ""}</ul></div></div></section>
      ${gxFinal("Empieza a ganar hoy", "Crea tu cuenta, activa tu enlace y compártelo.", cta)}`;
  }

  function resellersPage(user) {
    const isClient = user && !S.isStaff(user), plans = gxPlans();
    const cta = isClient ? `<a class="btn lg" href="#/panel/marca">Crear mi marca</a>` : `<a class="btn lg" data-action="aff-go" data-next="panel/marca" href="#/registro">Crear cuenta y empezar</a><a class="btn white lg" href="#/login">Ya tengo cuenta</a>`;
    const from = Math.min(...plans.map((p) => p.price));
    const planCards = plans.map((p, i) => `<div class="gx-plan ${i === 1 ? "hot" : ""} reveal">${i === 1 ? '<em>Más elegido</em>' : ""}<h4>${esc(p.name)}</h4><div class="pp"><b>${money(p.price)}</b><small>/mes</small></div><ul><li>${p.maxAff == null ? "Afiliados ilimitados" : `Hasta ${p.maxAff} afiliados`}</li><li>Tienda con tu marca y dominio</li><li>Todo el catálogo</li></ul></div>`).join("");
    return `<section class="gx"><div class="wrap gx-in">
      <div class="gx-copy"><span class="gx-pill">Marca blanca</span>
        <h1>Vende nuestros servicios con <span class="gx-hl">tu propia marca</span></h1>
        <p class="gx-lead">Tu tienda con tu nombre, tu logo y tus colores, en tu dominio. Nosotros producimos y entregamos los flyers, audios, spots, webs y campañas; tú vendes y te quedas con el margen. Y con tu propia red de afiliados.</p>
        <div class="gx-cta">${cta}</div>
        <div class="gx-chips"><span>Desde ${money(from)}/mes</span><span>+30 servicios</span><span>Red de afiliados propia</span></div></div>
      <div class="gx-art" aria-hidden="true"><div class="gx-browser"><div class="gx-bar"><i></i><i></i><i></i><u>tumarca.com</u></div>
        <div class="gx-site"><div class="gx-brand"><span>TM</span><b>TU MARCA</b></div><div class="gx-tiles"><i style="background:linear-gradient(135deg,#ff3d8b,#ff9a3c)"></i><i style="background:linear-gradient(135deg,#6a3cf0,#22d3ee)"></i><i style="background:linear-gradient(135deg,#ffc21a,#ff3d8b)"></i><i style="background:linear-gradient(135deg,#22b8a0,#6a3cf0)"></i></div><div class="gx-line"></div><div class="gx-line s"></div></div></div>
        <div class="gx-fl f1"><i>✅</i><span><small>Pedido pagado</small><b>+${money(45)} para ti</b></span></div>
        <div class="gx-fl f2"><i>🌳</i><span><small>Tu red</small><b>12 afiliados</b></span></div></div></div></section>
      <section class="s"><div class="wrap"><div class="eyebrow">Cómo funciona</div><h2>Tu agencia, sin montar un equipo</h2>
      ${gxSteps([["🏷️", "Crea tu marca", "Nombre, logo y colores propios. Tus clientes solo ven tu marca, no la nuestra."], ["🌐", "Conecta tu dominio", "Un registro DNS y tu tienda vive en tu propia dirección. Te guiamos paso a paso."], ["🛍️", "Vende el catálogo", "Más de 30 servicios con opciones y precios listos. Nosotros los producimos."], ["🌳", "Crece con afiliados", "Invita a tu red: ellos venden, tú fijas lo que les pagas y ves todo en tu árbol."]])}
      <h3 class="gx-h3">Elige tu plan mensual</h3><div class="gx-plans">${planCards}</div>
      <p class="muted" style="text-align:center;font-size:.8rem">El plan incluye la tienda y la red de afiliados. Además, nuestra parte es un 10% de lo que vendan tus afiliados. Tú decides cuánto cobra cada afiliado.</p>
      <h3 class="gx-h3">Simula tus ganancias</h3>
      <form class="sim gx-sim"><div class="sim-in"><label>Ventas mensuales de tus afiliados<input type="range" name="v" min="200" max="10000" step="100" value="2000"><output data-o="v">$2.000</output></label>
        <label>Lo que pagas a tus afiliados<input type="range" name="a" min="5" max="50" step="1" value="20"><output data-o="a">20%</output></label></div>
        <div class="sim-out"><div><small>Afiliados cobran</small><b data-r="aff">$400</b></div><div><small>Plataforma (10%)</small><b data-r="plat">$200</b></div><div class="me"><small>Te quedas tú</small><b data-r="me">$1.400</b></div></div>
        <p class="muted" style="font-size:.76rem;margin:8px 0 0">Antes de tu cuota mensual y del coste de los trabajos que superen tu plan. Simulación orientativa, no una promesa de ventas.</p></form>
      ${gxFaq([["¿Quién produce los trabajos?", "Nosotros: flyers, audios, spots, webs y campañas, entregados con tu marca."], ["¿Quién fija los precios y el % de mis afiliados?", "Tú decides el porcentaje de cada afiliado. Nuestra parte es el 10% de sus ventas, además de la cuota mensual del plan."], ["¿Puedo ver y gestionar a mis afiliados?", "Sí: ves tu red en forma de árbol, quién tiene un pago pendiente y puedes activar, desactivar o añadir afiliados."], ["¿Hay permanencia?", "El plan es mensual. Si no se paga la cuota, la tienda y los afiliados quedan en pausa."]])}
      <div class="card reveal" style="margin-top:22px"><h3>Condiciones</h3><ul class="plain"><li>Tu solicitud se revisa antes de activar la tienda.</li><li>Tu plan mensual debe estar activo para usar la tienda y crear afiliados.</li><li>Nuestra parte es el 10% de las ventas pagadas de los afiliados de tu marca; tú fijas lo que cobra cada afiliado.</li><li>Tus clientes pagan el precio del catálogo y el reparto se calcula cuando el pedido está <b>pagado</b>.</li><li>Nosotros producimos y entregamos; tú te ocupas de vender y atender a tus clientes.</li><li>El dominio propio se activa tras tu aprobación.</li></ul></div></div></section>
      ${gxFinal("Lanza tu marca esta semana", "Crea tu cuenta, elige tu plan y empieza a vender con tu nombre.", cta)}`;
  }

  /* Dos tarjetas de la portada: marca blanca y afiliados */
  function growthDuo() {
    const rate = S.affiliateCfg().rate, from = Math.min(...gxPlans().map((p) => p.price));
    return `<section class="s"><div class="wrap"><div class="eyebrow">Crece con nosotros</div><h2>Gana dinero con tus contactos</h2><div class="gx-duo">
      <a class="gx-card wl reveal" href="#/marca-blanca"><div class="gx-card-art" aria-hidden="true"><div class="mini-br"><i></i><i></i><i></i></div><div class="mini-tiles"><i></i><i></i><i></i></div></div><span class="gx-tag">Marca blanca</span><h3>Tu propia agencia, con tu marca</h3><p>Tienda con tu logo y dominio, todo el catálogo y red de afiliados propia.</p><div class="gx-row"><b>desde ${money(from)}<small>/mes</small></b><span class="btn sm">Ver planes →</span></div></a>
      <a class="gx-card af reveal" href="#/afiliados"><div class="gx-card-art" aria-hidden="true"><div class="mini-pct">${rate}%</div></div><span class="gx-tag">Afiliados</span><h3>Recomienda y cobra comisión</h3><p>Tu enlace personal, sin coste ni mínimos, durante 12 meses por referido.</p><div class="gx-row"><b>${rate}%<small> por venta</small></b><span class="btn sm">Quiero mi enlace →</span></div></a>
    </div></div></section>`;
  }

  document.addEventListener("submit", (e) => { if (e.target.closest && e.target.closest("form.sim")) e.preventDefault(); });
  document.addEventListener("input", (e) => {
    const f = e.target.closest && e.target.closest("form.sim"); if (!f) return;
    const v = Number(f.v.value), a = Number(f.a.value), fm = (n) => money(Math.round(n));
    f.querySelector('[data-o="v"]').textContent = fm(v); f.querySelector('[data-o="a"]').textContent = a + "%";
    f.querySelector('[data-r="aff"]').textContent = fm(v * a / 100); f.querySelector('[data-r="plat"]').textContent = fm(v * 0.1); f.querySelector('[data-r="me"]').textContent = fm(v * (1 - a / 100 - 0.1));
  });

  function home() {
    const names = D.services.map((s) => `<span>${esc(s.title)}</span>`).join("");
    const minPack = Math.min(...D.packs.map((p) => p.price));
    const faqs = [
      ["¿Cuánto tardan las entregas?", "Los flyers animados salen desde 24 horas. Música, spots y webs tardan unos días: el plazo aparece en cada servicio y se confirma en tu pedido."],
      ["¿Puedo pedir cambios?", "Sí. Los servicios incluyen rondas de retoques y los packs mensuales los incluyen sin coste extra. El detalle de cada uno se confirma en el presupuesto."],
      ["¿Puedo cancelar mi pack mensual?", "Sí, cuando quieras y sin permanencia."],
      ["¿Cómo pago?", "Puedes pagar por transferencia o pedirnos que te indiquemos el método. El pago con tarjeta se activará pronto. Cada pedido queda reservado y lo ves en tu panel."],
      ["¿Trabajáis con cualquier tipo de negocio?", "Sí: tiendas, hostelería, belleza, salud, servicios, artistas, eventos y marcas personales. Adaptamos cada servicio a tu sector."],
      ["¿Los archivos son míos?", "Te entregamos los archivos finales para tu uso. Las condiciones de uso comercial de cada trabajo se confirman en el presupuesto."]
    ];
    return `
    <div class="tkr" aria-label="Servicios y precios"><div class="track">${[0, 1].map(() => D.services.map((s) => `<a href="#/producto/${s.id}"><b>${esc(s.title)}</b> <em>desde ${money(s.price)}</em> <i class="up">▲ ${esc(s.delivery)}</i></a>`).join("")).join("")}</div></div>
    <section class="hx"><div class="wrap hx-in">
      <div class="hx-copy">
        <span class="pill live"><i></i> Plataforma de servicios digitales</span>
        <h1>Marketing, diseño y web <span class="grad">con panel de resultados.</span></h1>
        <p class="lead">Campañas, contenido y tiendas para tu negocio. Pide, sigue y mide todo desde tu panel.</p>
        <div class="cta"><a class="btn lg" href="#/servicios">Ver servicios</a><a class="btn ghost lg" href="#/packs">Packs ${money(minPack)}/mes</a></div>
        <div class="hx-kpis">
          <div><small>Servicios</small><b>${D.services.length}</b><i class="up">▲ ${D.services.length - 19} nuevos</i></div>
          <div><small>Desde</small><b>${money(Math.min(...D.services.map((x) => x.price)))}</b><i class="up">sin permanencia</i></div>
          <div><small>Entrega</small><b>24 h</b><i class="up">en flyers</i></div>
          <div><small>Soporte</small><b>Chat</b><i class="up">en tu panel</i></div>
        </div>
      </div>
      <div class="hx-term" aria-hidden="true">
        <div class="tm-head"><span><i></i><i></i><i></i></span><b>campaña · ejemplo ilustrativo</b><em>DEMO</em></div>
        <div class="tm-main"><div><small>ALCANCE MENSUAL</small><strong>128.4K</strong></div><span class="chg up">▲ 34,2%</span></div>
        <svg class="tm-chart" viewBox="0 0 400 150" preserveAspectRatio="none"><defs><linearGradient id="hxa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7ab5" stop-opacity=".5"/><stop offset="1" stop-color="#ff7ab5" stop-opacity="0"/></linearGradient><linearGradient id="hxl" x1="0" x2="1"><stop offset="0" stop-color="#ffc21a"/><stop offset="1" stop-color="#ff3d8b"/></linearGradient></defs>
          ${[0, 1, 2, 3].map((g) => `<line x1="0" x2="400" y1="${g * 40 + 10}" y2="${g * 40 + 10}" stroke="currentColor" opacity=".12"/>`).join("")}
          <path d="M0 130 L33 118 L66 124 L100 96 L133 104 L166 80 L200 86 L233 58 L266 66 L300 40 L333 46 L366 22 L400 14 L400 150 L0 150Z" fill="url(#hxa)"/>
          <path class="tm-line" d="M0 130 L33 118 L66 124 L100 96 L133 104 L166 80 L200 86 L233 58 L266 66 L300 40 L333 46 L366 22 L400 14" fill="none" stroke="url(#hxl)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>
          <circle class="tm-dot" cx="400" cy="14" r="6" fill="#fff" stroke="#ff3d8b" stroke-width="3"/></svg>
        <div class="tm-rows">${[["Meta", 82, "#6a3cf0"], ["TikTok", 64, "#ff3d8b"], ["Google", 47, "#ffc21a"]].map(([n, v, c]) => `<div><span>${n}</span><u><s style="width:${v}%;background:${c}"></s></u><b>${v}%</b></div>`).join("")}</div>
        <div class="tm-foot"><span>Clics <b>4.2K</b></span><span>Coste/clic <b>0,31€</b></span><span>Reservas <b>312</b></span></div>
        <div class="tm-note">Cifras inventadas para mostrar cómo ves tus resultados. No son una promesa.</div>
      </div>
    </div></section>


    <section class="s" id="servicios"><div class="wrap">
      <div class="eyebrow">Catálogo</div><h2>Todo lo que tu proyecto necesita</h2>
      <p class="sub">Cada servicio, como un flyer: elige, pide y recíbelo en tu panel.</p>
      <div class="svsearch"><span aria-hidden="true">🔎</span><input type="search" id="svq" placeholder="Busca un servicio: logo, video, anuncios, web…" aria-label="Buscar servicios" autocomplete="off"><button type="button" class="btn sm ghost" data-action="svq-clear" hidden>Borrar</button></div><div class="svnone" id="svnone" hidden>No encontramos ese servicio. <a href="#/contacto">Cuéntanos qué necesitas</a> y lo preparamos.</div>
      <div class="catf" role="tablist" aria-label="Categorías">${["Todos"].concat([...new Set(D.services.map((x) => x.cat))]).map((c, i) => `<button type="button" class="chip-f ${i ? "" : "on"}" data-action="cat" data-cat="${esc(c)}">${esc(c)} <b>${c === "Todos" ? D.services.length : D.services.filter((x) => x.cat === c).length}</b></button>`).join("")}</div>
      <div class="posters collapsed" id="homeposters">${D.services.map((s, i) => poster(s, false, i >= 8)).join("")}</div>
      <div class="morebar"><button type="button" class="btn white" data-action="more-svc">Ver los ${D.services.length} servicios ↓</button></div>
    </div></section>
    <div class="marquee"><div class="track">${names}${names}${names}${names}</div></div>

    ${S.portfolio().length ? `<section class="s" id="trabajo"><div class="wrap">
      <div class="eyebrow">Portafolio</div><h2>Nuestro trabajo</h2><p class="sub">Algunas piezas hechas para negocios, marcas y artistas.</p>
      <div class="work">${S.portfolio().map((p) => `<figure class="wk reveal">${p.type === "video" ? `<video src="${esc(p.src)}" muted loop playsinline controls preload="metadata"></video>` : `<img src="${esc(p.src)}" alt="${esc(p.title)}" loading="lazy">`}<figcaption><b>${esc(p.title)}</b><span>${esc(p.tag)}</span></figcaption></figure>`).join("")}</div>
    </div></section>` : ""}

    <section class="s"><div class="wrap">
      <div class="eyebrow">Para quién</div><h2>Para cualquiera que quiera vender más</h2>
      <p class="sub">Si tienes un negocio, una marca o un talento que mostrar, aquí tienes todo lo que necesitas para que te vean y te compren.</p>
      <div class="aud">
        <div class="card reveal"><div class="ic">🏪</div><h3>Negocios locales</h3><p>Restaurantes, bares, tiendas y peluquerías: ofertas animadas, carta digital y tu web con reservas.</p></div>
        <div class="card reveal"><div class="ic">🚀</div><h3>Emprendedores y marcas</h3><p>Logo, identidad, web y automatizaciones para vender online desde el primer día.</p></div>
        <div class="card reveal"><div class="ic">💼</div><h3>Servicios y clínicas</h3><p>Gimnasios, academias y consultas: capta clientes y haz seguimiento automático.</p></div>
        <div class="card reveal"><div class="ic">🛒</div><h3>Tiendas online</h3><p>Tienda, catálogo, banners y videos que convierten visitas en ventas.</p></div>
        <div class="card reveal"><div class="ic">🎤</div><h3>Artistas y DJs</h3><p>Portadas, jingles, press kit y flyers para tus lanzamientos y sets.</p></div>
        <div class="card reveal"><div class="ic">🎉</div><h3>Eventos y productoras</h3><p>Entradas online, spots y aftermovies para llenar cada fecha.</p></div>
        <div class="card reveal"><div class="ic">🎙️</div><h3>Radios, podcasts y creadores</h3><p>Cortinas, locuciones, miniaturas y una identidad con carácter.</p></div>
      </div>
    </div></section>

    <section class="s"><div class="wrap">
      <div class="eyebrow">Por qué CreatiMediaPro</div><h2>Más que un catálogo: un estudio a tu alcance</h2>
      <p class="sub">Pides, sigues el estado y descargas. Sin correos eternos ni sorpresas.</p>
      <div class="bento">
        <div class="cell b1 reveal"><div class="big-ic">📱</div><h3>Tu panel de cliente</h3><p>Sigue cada pedido en tiempo real y descarga tus archivos finales cuando estén listos.</p>
          <div class="mock">
            <div class="mrow"><div>Spot para tu negocio<small>En producción</small><div class="mini-bar"><i style="width:66%"></i></div></div><span>🎵</span></div>
            <div class="mrow"><div>Flyer animado · Fiesta<small>Listo para descargar</small></div><span>⬇</span></div>
            <div class="mrow"><div>Logo & identidad<small>Recibido</small><div class="mini-bar"><i style="width:20%"></i></div></div><span>🎨</span></div>
          </div></div>
        <div class="cell b2 reveal"><div class="big-ic">🚀</div><h3>Entregas rápidas</h3><p>Flyers animados desde 24 horas. Cada servicio muestra su plazo antes de que pidas.</p></div>
        <div class="cell b3 reveal"><div class="big-ic">🔁</div><h3>Packs mensuales</h3><p>Contenido constante con cuota fija.</p></div>
        <div class="cell b4 reveal"><div class="big-ic">🎧</div><h3>Para todo tipo de negocio</h3><p>Diseño, video, audio y web para locales, marcas y proyectos de cualquier sector.</p></div>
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

    <section class="s"><div class="wrap"><div class="eyebrow">Compra con tranquilidad</div><h2>Así trabajamos contigo</h2><div class="trust">
      ${[["💬", "Chat directo", "Hablas con el equipo desde tu panel, sin intermediarios ni esperas largas."], ["🔁", "Retoques incluidos", "Cada servicio incluye rondas de cambios. El detalle se confirma en tu pedido."], ["📦", "Todo en tu panel", "Pedidos, archivos, estados y facturación en un solo sitio, siempre a mano."], ["🗓️", "Sin permanencia", "Los servicios mensuales se cancelan cuando quieras, sin letra pequeña."], ["🔒", "Tus datos, protegidos", "Cuentas con acceso seguro y tus archivos solo los ves tú."], ["🎥", "Videollamada gratis", "Antes de comprar puedes reservar 20 minutos para contarnos tu idea."]].map(([i, t, d]) => `<div class="tr reveal"><i>${i}</i><h3>${t}</h3><p>${d}</p></div>`).join("")}</div></div></section>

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

    ${brand ? "" : growthDuo()}

    ${brand ? "" : `<section class="s" id="reservar" style="padding-top:30px"><div class="wrap narrow"><div class="eyebrow">Videollamada gratis</div><h2>¿Dudas? Reserva 20 minutos con nuestro equipo</h2><p class="sub">Elige el día y la hora que mejor te vayan y resolvemos tus dudas sobre lo que vendemos, en directo.</p>${bookingWidget()}</div></section>`}

    <section class="s" id="contacto" style="padding-top:30px"><div class="wrap narrow">
      <div class="eyebrow">Contacto</div><h2>¿Dudas? Hablemos</h2><p class="sub">Cuéntanos tu proyecto y te respondemos en minutos.</p>
      <form class="f card reveal" data-form="lead" novalidate>
        <label>Nombre o nombre artístico<input name="name" autocomplete="name" required></label>
        <label>Email<input name="email" type="email" autocomplete="email" required></label>
        <label>Teléfono / WhatsApp<input name="phone" type="tel" autocomplete="tel" required></label>
        <label>Servicio de interés<select name="service">${D.services.map((s) => `<option>${esc(s.title)}</option>`).join("")}<option>Pack mensual</option></select></label>
        <label>Mensaje<textarea name="message" rows="3"></textarea></label>
        <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <label class="chk"><input type="checkbox" name="consent"> <span>Acepto ser contactado por email, SMS o WhatsApp para responder a mi consulta y la <a href="#/legal/privacidad" target="_blank">política de privacidad</a>.</span></label>
        <button class="btn" type="submit">Enviar mensaje</button><div class="msg" role="status"></div>
      </form>
    </div></section>
    <div class="sticky-cta"><a class="btn" href="#/servicios">🛍️ Ver servicios</a><a class="btn ghost" href="#/contacto">💬 Hablar con nosotros</a></div>`;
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
        ${reg ? '<label class="chk"><input type="checkbox" name="terms"> <span>He leído y acepto los <a href="#/legal/terminos" target="_blank">Términos</a>, la <a href="#/legal/privacidad" target="_blank">Política de privacidad</a>, las <a href="#/legal/reembolsos" target="_blank">Reembolsos y cambios</a> y el <a href="#/legal/uso-aceptable" target="_blank">Uso aceptable</a>.</span></label><label class="chk"><input type="checkbox" name="consent"> <span>Quiero recibir novedades y ofertas por email, SMS o WhatsApp (opcional).</span></label>' : ""}
        <button class="btn" type="submit">${reg ? "Crear cuenta" : "Entrar"}</button><div class="msg" role="status"></div>
      </form>
      <p class="switch">${team ? '<a href="#/equipo/registro">Primer acceso o invitación</a> · <a href="#/login">Soy cliente</a>' : reg ? '¿Ya tienes cuenta? <a href="#/login">Entra aquí</a>' : '¿Primera vez? <a href="#/registro">Crea tu cuenta</a>'}</p>
    </div></div>`;
  }

  /* ---------- panel de cliente ---------- */
  function orderCard(o, withDemo) {
    const idx = S.STATUS.indexOf(o.status);
    return `<div class="order reveal">
      <div class="top"><div><h3>${esc(o.title)}</h3><small>Pedido #${esc(o.id)} · ${fdate(o.createdAt)} · ${money(o.price)}${isRec(o) ? " /mes" : ""}</small></div>
        <span class="badge ${o.status}">${LABEL[o.status]}</span></div>
      <div><div class="stepper">${S.STATUS.map((_, i) => `<i class="${i <= idx ? "on" : ""}"></i>`).join("")}</div>
        <div class="labels"><span>Recibido</span><span>En producción</span><span>Listo</span></div></div>
      ${o.brief ? `<small>Tu brief: ${esc(o.brief)}</small>` : ""}
      <small>Pago: <b>${o.payStatus === "pagado" ? "Pagado ✅" : "Pendiente" + (PAYM[o.payMethod] ? " · " + PAYM[o.payMethod] : "")}</b> · Ref. ${esc(refOf(o))}</small>
      ${o.review === "pendiente" ? `<div class="rvbox"><b>⏳ Tu trabajo está listo para revisar</b><p class="muted">Descarga los archivos, comprueba que todo esté bien y dinos si lo apruebas o si quieres cambios.</p><div class="row"><button class="btn sm" data-action="rv-ok" data-id="${esc(o.id)}">✅ Aprobar</button><button class="btn sm ghost" data-action="rv-open" data-id="${esc(o.id)}">✏️ Pedir cambios</button></div><form class="chat-in" data-form="rv-chg" data-id="${esc(o.id)}" hidden novalidate><input name="note" maxlength="900" placeholder="¿Qué quieres cambiar?" autocomplete="off"><button class="btn sm" type="submit">Enviar</button><div class="msg"></div></form></div>` : o.review === "aceptado" ? '<span class="rvb rv-ok">✅ Aprobado por ti</span>' : o.review === "cambios" ? `<span class="rvb rv-chg">✏️ Cambios solicitados${o.reviewNote ? ": " + esc(o.reviewNote) : ""} · estamos con ello</span>` : ""}
      <div class="row">${o.payStatus !== "pagado" && o.payMethod === "transferencia" ? `<a class="btn sm ghost" href="#/panel/pagos">Datos de pago</a>` : ""}${o.status === "listo" ? `<button class="btn sm" data-action="download" data-order="${esc(o.id)}">⬇ Descargar archivos</button>` : ""}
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
  const BK = { promo: ["🔥", "Promoción"], formacion: ["🎓", "Formación"], aviso: ["📣", "Aviso"] };
  const bcastCard = (b) => { const k = BK[b.kind] || BK.aviso, href = /^(#\/|https:\/\/)/.test(b.ctaUrl || "") ? b.ctaUrl : ""; return `<article class="bcast ${b.kind} ${b.read ? "" : "new"}"><div class="bi">${k[0]}</div><div class="bt"><div class="nh"><span class="tagc">${k[1]}</span>${b.read ? "" : '<span class="newb">Nuevo</span>'}<small>${fdate(b.ts)}</small></div><h3>${esc(b.title)}</h3>${b.body ? `<p>${esc(b.body)}</p>` : ""}${href ? `<a class="btn sm" href="${esc(href)}" ${href.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>${esc(b.ctaLabel || "Ver más")}</a>` : ""}</div></article>`; };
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
    const bList = S.broadcasts ? S.broadcasts(user.id) : [], bUnread = bList.filter((b) => !b.read).length;
    const calls = S.calls(user.id);
    const upcoming = calls.filter((c) => c.status === "solicitada" && c.date >= today);
    const tabs = [["resumen", "🏠", "Resumen"], ["servicios", "📦", "Mis servicios"], ["descargas", "⬇️", "Descargas"], ["mensajes", "💬", "Mensajes"], ["llamadas", "📞", "Llamadas"], ["tienda", "🛍️", "Tienda"], ["formacion", "🎓", "Formación"], ["novedades", "📰", "Novedades"], ["pagos", "💳", "Pagos"], ["planificador", "📅", "Planificador"], ["afiliados", "🤝", "Afiliados"], ["marca", "🏷️", "Marca blanca"], ["cuenta", "⚙️", "Mi cuenta"]];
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
      const nowT = Date.now(), bks = S.bookings(), up = bks.filter((x) => x.status === "confirmada" && new Date(x.end) > nowT).sort((p, q) => p.start.localeCompare(q.start)), pastB = bks.filter((x) => !up.includes(x)).sort((p, q) => q.start.localeCompare(p.start)).slice(0, 8);
      const card = (x, live) => { const hn = S.hostName(x.hostId); return `<div class="order"><div class="top"><div><h3>📹 ${new Date(x.start).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" })} · ${new Date(x.start).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })}</h3><small>Con ${esc(hn)} · 20 min${x.topic ? " · " + esc(x.topic) : ""}</small></div>${live ? "" : `<span class="badge">${x.status === "cancelada" ? "Cancelada" : "Realizada"}</span>`}</div>
        ${live ? `<div class="row"><a class="btn sm" target="_blank" rel="noopener" href="${esc(x.room)}">Unirse a la videollamada</a><a class="btn sm ghost" target="_blank" rel="noopener" href="${esc(gcalUrl(x, hn))}">Añadir a Google Calendar</a><button class="btn sm ghost" data-action="bkc" data-id="${esc(x.id)}">Cancelar</button></div>` : ""}</div>`; };
      body = `<div class="ph"><div><h2>Videollamadas</h2><p>Reserva 20 minutos con nuestro equipo para resolver tus dudas.</p></div></div>
        ${S.cloud ? `<div class="two" style="align-items:start"><div><h3 class="shop-h" style="margin-top:0">Reservar</h3>${bookingWidget()}</div>
          <div><h3 class="shop-h" style="margin-top:0">Próximas</h3><div class="list">${up.length ? up.map((x) => card(x, true)).join("") : '<div class="empty">No tienes videollamadas pendientes.</div>'}</div>
          ${pastB.length ? `<h3 class="shop-h">Historial</h3><div class="list">${pastB.map((x) => card(x, false)).join("")}</div>` : ""}</div></div>` : demoNote("Las videollamadas funcionan con el servidor real.")}`;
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
      body = `<div class="ph"><div><h2>Novedades</h2><p>Promociones, formación y lo último de CreatiMediaPro.</p></div></div>${exNote()}
        ${bList.length ? `<h3 class="shop-h">📣 Para ti</h3><div class="list">${bList.map(bcastCard).join("")}</div><h3 class="shop-h">📰 Novedades</h3>` : ""}
        <div class="list">${D.news.map(newsCard).join("")}</div>`;
      if (bUnread) setTimeout(() => { if (location.hash.startsWith("#/panel/novedades")) { S.markBroadcastsRead(user.id); route(true); } }, 1500);
    } else if (tab === "pagos") {
      const total = orders.reduce((a, o) => a + o.price, 0), paid = orders.filter((o) => o.payStatus === "pagado").reduce((a, o) => a + o.price, 0), hasTr = orders.some((o) => o.payMethod === "transferencia" && o.payStatus !== "pagado");
      body = `<div class="ph"><div><h2>Pagos</h2><p>Importes de tus pedidos y facturas.</p></div></div>
        <div class="stats"><div class="stat"><b>${money(total)}</b><span>Total contratado</span></div><div class="stat"><b>${money(total - paid)}</b><span>Pendiente de pago</span></div><div class="stat"><b>${money(paid)}</b><span>Pagado</span></div></div>
        ${hasTr || (S.paymentInfo && (S.paymentInfo().iban || S.paymentInfo().holder)) ? `<div class="card paybox" style="margin-bottom:20px"><h3>🏦 Datos para pagar por transferencia</h3>${payInfoHtml("")}<p class="muted">Usa como concepto la referencia de tu pedido (CMP-…) y envíanos el justificante por el chat.</p></div>` : ""}
        <div class="card" style="margin-bottom:20px"><h3>💳 Pasarela de pago · próximamente</h3><p style="color:var(--mut);margin-top:6px">Aquí podrás pagar tus pedidos y packs y descargar tus facturas. Mientras tanto, te indicaremos cómo pagar por mensaje cuando tu pedido esté confirmado.</p><div class="row" style="margin-top:14px"><button class="btn" disabled>Pagar (próximamente)</button><a class="btn ghost" href="#/panel/mensajes">Preguntar por el pago</a></div></div>
        <div class="tbl"><div class="tr th"><span>Pedido</span><span>Fecha</span><span>Importe</span><span>Estado</span></div>
          ${orders.length ? orders.map((o) => `<div class="tr"><span>${esc(o.title)}<br><small style="color:var(--mut)">Ref. ${esc(refOf(o))}</small></span><span>${fdate(o.createdAt)}</span><span>${money(o.price)}${isRec(o) ? "/mes" : ""}</span><span><b class="badge ${o.payStatus === "pagado" ? "listo" : "recibido"}">${o.payStatus === "pagado" ? "Pagado" : "Pendiente"}</b>${PAYM[o.payMethod] ? `<br><small style="color:var(--mut)">${PAYM[o.payMethod]}</small>` : ""}</span></div>`).join("") : `<div class="tr"><span style="grid-column:1/-1;color:var(--mut)">Aún no hay pedidos.</span></div>`}</div>`;
    } else if (tab === "afiliados") {
      const a = S.myAffiliate ? S.myAffiliate() : null, cfg = S.affiliateCfg();
      if (!S.cloud) body = `<div class="ph"><div><h2>Afiliados</h2><p>Gana comisiones recomendando CreatiMediaPro.</p></div></div><div class="card"><p>El programa de afiliados funciona con el servidor real. En modo demostración no está disponible.</p></div>`;
      else if (!a) body = `<div class="ph"><div><h2>Afiliados</h2><p>Gana comisiones recomendando CreatiMediaPro.</p></div></div>
        <div class="card aff-pitch"><h3>Gana un ${cfg.rate}% de cada venta que nos traigas</h3><p class="muted">Activa tu enlace personal, compártelo y cobra cuando tus referidos paguen sus pedidos (durante sus primeros 12 meses).</p><div class="row" style="margin-top:14px"><button class="btn lg" data-action="aff-join">Activar mi enlace de afiliado</button><a class="btn ghost" href="#/afiliados">Ver condiciones</a></div></div>`;
      else {
        const link = affLink(a.code), pend = a.commissions.filter((c) => c.status === "pending").reduce((t, c) => t + Number(c.amount), 0), paid = a.commissions.filter((c) => c.status === "paid").reduce((t, c) => t + Number(c.amount), 0);
        const stl = { pending: "Pendiente de pago", paid: "Pagada", void: "Anulada" };
        body = `<div class="ph"><div><h2>Afiliados</h2><p>Tu comisión actual: <b>${a.rate}%</b> de cada pedido pagado de tus referidos.</p></div></div>
          <div class="card aff-link"><small>Tu enlace personal</small><div class="linkbox"><code id="afflink">${esc(link)}</code><button class="btn sm" data-action="aff-copy" data-link="${esc(link)}">Copiar</button></div>
            <div class="row" style="margin-top:10px"><a class="btn sm ghost" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent("Mira este estudio digital para negocios, marcas y eventos: " + link)}">Compartir por WhatsApp</a></div></div>
          <div class="stats"><div class="stat"><b>${a.referrals.length}</b><span>Referidos</span></div><div class="stat"><b>${money(pend)}</b><span>Por cobrar</span></div><div class="stat"><b>${money(paid)}</b><span>Cobrado</span></div></div>
          <div class="two"><div class="card"><h3>Tus referidos</h3>${a.referrals.length ? a.referrals.map((r) => `<div class="tr2"><span>${esc(r.name)}</span><small>${fdate(Date.parse(r.since))} · ${r.orders} pedido${r.orders === 1 ? "" : "s"}</small></div>`).join("") : '<p class="muted">Aún no tienes referidos. Comparte tu enlace.</p>'}</div>
            <div class="card"><h3>Tus comisiones</h3>${a.commissions.length ? a.commissions.map((c) => `<div class="tr2"><span>${esc(c.title)}</span><small>${money(Number(c.amount))} · ${stl[c.status]}</small></div>`).join("") : '<p class="muted">Aquí aparecerán cuando tus referidos paguen.</p>'}</div></div>
          <form class="f card" data-form="aff-payout" novalidate style="max-width:560px;margin-top:16px"><h3>¿Dónde te pagamos?</h3><label>PayPal, IBAN u otro método<input name="payout" maxlength="300" value="${esc(a.payout || "")}" placeholder="Ej.: tu correo de PayPal"></label><button class="btn sm" type="submit">Guardar</button><div class="msg" role="status"></div></form>`;
      }
    } else if (tab === "planificador") {
      const pl = S.plan ? S.plan() : { limit: 0, used: 0 }, posts = S.posts ? S.posts() : [];
      const NET = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", x: "X", linkedin: "LinkedIn", youtube: "YouTube", whatsapp: "WhatsApp", otra: "Otra" };
      const now = new Date(), ym = sub && /^\d{4}-\d{2}$/.test(sub) ? sub : now.toISOString().slice(0, 7), [yy, mm] = ym.split("-").map(Number);
      const first = new Date(yy, mm - 1, 1), start = (first.getDay() + 6) % 7, days = new Date(yy, mm, 0).getDate(), pm = new Date(yy, mm - 2, 1), nm = new Date(yy, mm, 1);
      const key = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
      const cells = []; for (let i = 0; i < start; i++) cells.push('<div class="pl-day out"></div>');
      for (let d = 1; d <= days; d++) { const ds = `${ym}-${String(d).padStart(2, "0")}`, dp = posts.filter((p) => new Date(p.at).toLocaleDateString("sv") === ds); cells.push(`<div class="pl-day${ds === now.toLocaleDateString("sv") ? " today" : ""}"><b>${d}</b>${dp.map((p) => `<span class="pl-chip ${p.status === "publicado" ? "done" : p.status === "borrador" ? "dr" : ""}" title="${esc(p.caption)}">${esc(NET[p.network])}</span>`).join("")}</div>`); }
      const month = new Date(yy, mm - 1, 1).toLocaleDateString("es", { month: "long", year: "numeric" });
      const list = posts.filter((p) => new Date(p.at).toLocaleDateString("sv").startsWith(ym)).sort((a, b) => a.at.localeCompare(b.at));
      const head = `<div class="ph"><div><h2>Planificador de publicaciones</h2><p>Organiza todo lo que vas a publicar. Te lo dejamos listo para copiar y publicar en el momento. <small class="muted">(No publica automáticamente en tus redes.)</small></p></div><a class="btn sm ghost" href="#/producto/planificador">${pl.limit ? "Cambiar plan" : "Ver planes"}</a></div>`;
      if (!S.cloud) body = head + `<div class="card"><p>El planificador funciona con el servidor real. En modo demostración no está disponible.</p></div>`;
      else body = head + `${pl.limit ? `<div class="card"><b>${pl.used} de ${pl.limit}</b> publicaciones este mes<div class="pl-bar"><i style="width:${Math.min(100, Math.round(pl.used / pl.limit * 100))}%"></i></div></div>` : `<div class="card"><p><b>Aún no tienes un plan activo.</b> Contrata el Planificador (desde $9/mes) y, cuando el pago esté confirmado, podrás programar tus publicaciones aquí.</p><a class="btn sm" href="#/producto/planificador">Contratar</a></div>`}
        <div class="two" style="margin-top:16px;align-items:start"><div class="card"><div class="row" style="justify-content:space-between;align-items:center"><a class="btn sm ghost" href="#/panel/planificador/${key(pm)}">‹</a><b style="text-transform:capitalize">${month}</b><a class="btn sm ghost" href="#/panel/planificador/${key(nm)}">›</a></div>
          <div class="pl-month" style="margin-top:10px">${["L","M","X","J","V","S","D"].map((d) => `<div class="dh">${d}</div>`).join("")}${cells.join("")}</div></div>
          <form class="f card" data-form="pl-add" novalidate><h3>Nueva publicación</h3>
            <label>Red<select name="network">${Object.entries(NET).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label>
            <label>Fecha y hora<input type="datetime-local" name="at" required></label>
            <label>Texto<textarea name="caption" rows="4" maxlength="2200" placeholder="Escribe aquí el texto de tu publicación…"></textarea></label>
            <label>Enlace a la imagen o video (opcional, https)<input name="media" placeholder="https://…"></label>
            <label>Estado<select name="status"><option value="planificado">Planificada</option><option value="borrador">Borrador</option></select></label>
            <button class="btn" type="submit"${pl.limit ? "" : " disabled"}>Guardar publicación</button><div class="msg" role="status"></div></form></div>
        <div class="card" style="margin-top:16px"><h3>Publicaciones de ${month}</h3>${list.length ? list.map((p) => `<div class="tr2"><span><b>${esc(NET[p.network])}</b> · ${new Date(p.at).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" })} <span class="badge ${p.status === "publicado" ? "listo" : "recibido"}">${p.status}</span><br><small>${esc(p.caption.slice(0, 120))}</small></span>
          <span class="row">${p.status !== "publicado" ? `<button class="btn sm" data-action="pl-done" data-id="${esc(p.id)}">Marcar publicada</button>` : ""}<button class="btn sm ghost" data-action="pl-copy" data-id="${esc(p.id)}">Copiar texto</button><button class="btn sm ghost" data-action="pl-del" data-id="${esc(p.id)}">Eliminar</button></span></div>`).join("") : '<p class="muted">No hay publicaciones este mes.</p>'}</div>`;
    } else if (tab === "marca") {
      const rs = S.myReseller ? S.myReseller() : null;
      const head = `<div class="ph"><div><h2>Marca blanca</h2><p>Vende nuestros servicios con tu propia marca.</p></div></div>`;
      if (!S.cloud) body = head + window.CMP_NET.myView();
      else if (!rs) body = head + `<form class="f card" data-form="res-apply" novalidate style="max-width:560px"><h3>Solicita tu tienda con tu marca</h3><p class="muted">Eliges el nombre de tu marca y una dirección corta. Revisamos tu solicitud y activamos tu tienda. Después podrás poner tu logo, tus colores y tu dominio. <a href="#/revendedores">Ver condiciones</a></p>
          <label>Nombre de tu marca<input name="name" required maxlength="40" placeholder="Ej.: Estudio Luna"></label>
          <label>Dirección corta (solo minúsculas, números y guiones)<input name="slug" required maxlength="30" placeholder="estudio-luna"></label>
          <button class="btn" type="submit">Enviar solicitud</button><div class="msg" role="status"></div></form>`;
      else {
        const link = location.origin + location.pathname + "?r=" + rs.slug, st = { pending: "⏳ En revisión", approved: "✅ Aprobada", rejected: "❌ Rechazada" }[rs.status];
        const pend = rs.commissions.filter((c) => c.status === "pending").reduce((t, c) => t + Number(c.amount), 0), paid = rs.commissions.filter((c) => c.status === "paid").reduce((t, c) => t + Number(c.amount), 0);
        body = head + `<div class="stats"><div class="stat"><b>${st}</b><span>Estado de tu tienda</span></div><div class="stat"><b>${rs.margin}%</b><span>Tu margen</span></div><div class="stat"><b>${rs.customers.length}</b><span>Clientes de tu tienda</span></div><div class="stat"><b>${money(pend)}</b><span>Por cobrar</span></div></div>
          ${rs.status === "approved" ? `<div class="card aff-link"><small>Tu tienda (vista previa)</small><div class="linkbox"><code id="afflink">${esc(link)}</code><button class="btn sm" data-action="aff-copy" data-link="${esc(link)}">Copiar</button><a class="btn sm ghost" target="_blank" rel="noopener" href="${esc(link)}">Abrir</a></div></div>` : `<div class="card"><p>${rs.status === "rejected" ? "Tu solicitud no ha sido aprobada. Escríbenos por mensajes si quieres más información." : "Estamos revisando tu solicitud. Mientras tanto puedes preparar tu marca aquí abajo."}</p></div>`}
          <form class="f card" data-form="res-brand" novalidate style="max-width:620px;margin-top:16px"><h3>Tu marca</h3>
            <label>Nombre<input name="name" required maxlength="40" value="${esc(rs.name)}"></label>
            <label>Logo (PNG, JPG o WEBP, máx. 2 MB)<input type="file" name="logo" accept="image/png,image/jpeg,image/webp"></label>
            ${rs.logo ? `<div class="mprev"><img src="${esc(rs.logo)}" alt="Logo actual"><label class="chk"><input type="checkbox" name="rmlogo"> Quitar logo</label></div>` : ""}
            <div class="row"><label style="flex:1">Color principal<input type="color" name="c1" value="${esc(rs.c1)}"></label><label style="flex:1">Color secundario<input type="color" name="c2" value="${esc(rs.c2)}"></label></div>
            <label>Tu dominio o subdominio (opcional)<input name="domain" maxlength="100" placeholder="tienda.tudominio.com" value="${esc(rs.domain || "")}"></label>
            <button class="btn" type="submit">Guardar marca</button><div class="msg" role="status"></div></form>
          ${rs.domain ? `<div class="card" style="max-width:620px;margin-top:16px"><h3>Conecta tu dominio</h3><ol class="steps-l"><li>En el proveedor de tu dominio crea un registro <b>CNAME</b> para <code>${esc(rs.domain)}</code> que apunte a <code>cname.vercel-dns.com</code>. (Si usas el dominio principal sin subdominio, crea un registro <b>A</b> a <code>76.76.21.21</code>.)</li><li>Avísanos por el chat: añadimos el dominio y se activa el certificado de seguridad automáticamente.</li></ol><p class="muted">Mientras tanto tu tienda ya funciona con el enlace de vista previa.</p></div>` : ""}
          <div class="two" style="margin-top:16px"><div class="card"><h3>Tus clientes</h3>${rs.customers.length ? rs.customers.map((r) => `<div class="tr2"><span>${esc(r.name)}</span><small>${fdate(Date.parse(r.since))} · ${r.orders} pedido${r.orders === 1 ? "" : "s"}</small></div>`).join("") : '<p class="muted">Aún no tienes clientes en tu tienda.</p>'}</div>
            <div class="card"><h3>Tus ganancias</h3><p class="muted">Cobrado: ${money(paid)}</p>${rs.commissions.length ? rs.commissions.map((c) => `<div class="tr2"><span>${esc(c.title)}</span><small>${money(Number(c.amount))} · ${{ pending: "Pendiente", paid: "Pagada", void: "Anulada" }[c.status]}</small></div>`).join("") : '<p class="muted">Aquí aparecerán cuando tus clientes paguen.</p>'}</div></div>`;
        if (rs.status === "approved") body += `<div class="netwrap">${window.CMP_NET.myView()}</div>`;
      }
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
      const nb = S.bookings().filter((x) => x.status === "confirmada" && new Date(x.end) > Date.now()).sort((p, q) => p.start.localeCompare(q.start))[0], nextCall = nb ? { date: dkey(new Date(nb.start)), time: new Date(nb.start).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }) } : upcoming[0], c0 = D.courses[0], st0 = courseStat(user.id, c0);
      body = `<div class="ph"><div><h2>Hola, ${esc(user.name.split(" ")[0])} 👋</h2><p>Aquí tienes todo bajo control.</p></div><a class="btn sm" href="#/panel/tienda">+ Nuevo pedido</a></div>
        ${bList.find((b) => !b.read) ? `<a class="bnotice" href="#/panel/novedades"><span>${(BK[bList.find((b) => !b.read).kind] || BK.aviso)[0]}</span><div><b>${esc(bList.find((b) => !b.read).title)}</b><small>${bUnread > 1 ? "y " + (bUnread - 1) + " más para ti" : "Nuevo para ti"} · Ver</small></div></a>` : ""}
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
        ${tabs.filter((t) => !(brand && (t[0] === "afiliados" || t[0] === "marca"))).map(([k, ic, l]) => `<a href="#/panel${k === "resumen" ? "" : "/" + k}" class="${tab === k ? "on" : ""}"><i class="ni">${ic}</i><span class="nl">${l}</span>${k === "mensajes" && unread ? `<span class="cnt">${unread}</span>` : ""}${k === "novedades" && bUnread ? `<span class="cnt">${bUnread}</span>` : ""}</a>`).join("")}</aside>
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
  const closeModal = () => { try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} $modal.innerHTML = ""; };
  function sampleBlock(id) {
    const sm = D.samples && D.samples[id]; if (!sm) return "";
    const aud = (sm.audios || []).map((x) => `<div class="aud"><b>${esc(x.t)}</b><audio controls preload="none" src="${esc(x.src)}"></audio></div>`).join("");
    const tts = sm.tts ? `<div class="aud"><b>Voz de demostración</b><button type="button" class="btn sm white" data-action="tts" data-id="${id}">🔊 Escuchar locución de ejemplo</button><small class="muted">Voz sintética de tu navegador. En el servicio grabamos voz profesional.</small></div>` : "";
    return `<div class="sm-media">${sm.img ? `<img src="${esc(sm.img)}" alt="Muestra de ${esc(sm.title)}" loading="lazy">` : ""}</div>${aud}${tts}`;
  }
  function openSample(id) {
    const sm = D.samples && D.samples[id], s = svc(id); if (!sm || !s) return;
    $modal.innerHTML = `<div class="modal" data-action="close"><div class="box sample" role="dialog" aria-modal="true"><button class="xbtn" data-action="close-btn" aria-label="Cerrar">✕</button>
      <div class="eyebrow">Muestra · ${esc(s.title)}</div><h3>${esc(sm.title)}</h3>${sampleBlock(id)}
      <p class="muted note">${esc(sm.note || "Ejemplo ilustrativo creado por nuestro estudio. Tu resultado se adapta a tu marca.")}</p>
      <div class="row"><a class="btn" href="#/producto/${id}" data-action="close-btn">Ver opciones y precios</a><button class="btn white" data-action="close-btn">Cerrar</button></div></div></div>`;
  }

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

  /* ---------- venta cruzada ---------- */
  const REL = { publicacion: ["video", "ugc", "dashboard"], "ads-meta": ["ugc", "embudo", "dashboard"], "ads-tiktok": ["ugc", "video", "ads-meta"], "ads-google": ["seo", "embudo", "dashboard"], "ads-360": ["dashboard", "ugc", "embudo"], seo: ["resenas", "web", "ads-google"], email: ["auto", "embudo", "tienda"], foto: ["catalogo", "tienda", "ads-meta"], ugc: ["ads-tiktok", "ads-meta", "video"], influencers: ["ugc", "ads-tiktok", "publicacion"], chatbot: ["auto", "web", "resenas"], embudo: ["ads-meta", "email", "web"], resenas: ["seo", "chatbot", "redes"], dashboard: ["ads-360", "seo", "email"], flyer: ["logo", "video", "banners"], logo: ["banners", "flyer", "epk"], musica: ["mezcla", "spot", "portada"], spot: ["locucion", "musica", "flyer"], web: ["tienda", "carta", "redes"], auto: ["web", "redes", "tickets"], portada: ["musica", "mezcla", "banners"], banners: ["flyer", "logo", "redes"], video: ["flyer", "musica", "redes"], mezcla: ["musica", "portada", "locucion"], locucion: ["spot", "musica", "video"], epk: ["logo", "web", "portada"], redes: ["planificador", "flyer", "video", "banners"], tickets: ["flyer", "web", "spot"], planificador: ["redes", "audiencia", "banners"], audiencia: ["banners", "video", "planificador"], carta: ["flyer", "web", "logo"], catalogo: ["logo", "web", "banners"], tienda: ["banners", "redes", "auto"] };
  const xcard = (x) => `<a class="xcard" style="--c1:${x.c1};--c2:${x.c2}" href="#/producto/${x.id}"><span class="xa" aria-hidden="true">${D.art[x.id] || ""}</span><b>${esc(x.title)}</b><small>desde ${money(fromPrice(x))}</small></a>`;
  const crossSell = (id, title) => { const ids = (REL[id] || D.services.filter((x) => x.id !== id).slice(0, 3).map((x) => x.id)).filter((k) => k !== id); const l = ids.map(svc).filter(Boolean); return l.length ? `<section class="xsell"><h3>${title}</h3><div class="xgrid">${l.map(xcard).join("")}</div></section>` : ""; };

  /* ---------- productos: opciones de precio y flujo por pasos ---------- */
  const PAYM = { pendiente: "", transferencia: "Transferencia", consultar: "A consultar", pasarela: "Pago con tarjeta" };
  const refOf = (o) => "CMP-" + String(o.id).slice(0, 8).toUpperCase();
  function getProduct(id) {
    const s = svc(id);
    if (s) return { kind: "service", item: s, tiers: (s.tiers && s.tiers.length ? s.tiers : [{ id: "base", title: "Estándar", price: s.price, per: "único", desc: s.tagline, includes: s.includes }]) };
    const p = pack(id);
    if (p) return { kind: "pack", item: p, tiers: [{ id: "mensual", title: "Plan mensual", price: p.price, per: "mes", desc: p.tagline, includes: p.includes, hot: true }] };
    return null;
  }
  let flow = null;
  const saveFlow = () => { try { if (flow && !flow.done) sessionStorage.setItem("cmp.flow", JSON.stringify({ id: flow.id, tier: flow.tier, brief: flow.brief, due: flow.due, step: flow.step, mode: flow.mode, nets: flow.nets })); else sessionStorage.removeItem("cmp.flow"); } catch (e) {} };
  const nextPath = () => { let n = null; try { n = sessionStorage.getItem("cmp.next"); sessionStorage.removeItem("cmp.next"); } catch (e) {} return n || "panel"; };
  function initFlow(prod) {
    if (flow && flow.id === prod.item.id) return;
    let saved = null; try { saved = JSON.parse(sessionStorage.getItem("cmp.flow") || "null"); } catch (e) {}
    if (saved && saved.id === prod.item.id && prod.tiers.some((t) => t.id === saved.tier)) flow = Object.assign({ done: null, busy: false }, saved);
    else { const def = prod.tiers.find((t) => t.hot) || prod.tiers[0]; flow = { id: prod.item.id, tier: def.id, brief: "", due: "", step: 1, done: null, busy: false }; }
  }
  const payInfoHtml = (ref) => {
    const i = (S.paymentInfo && S.paymentInfo()) || {};
    if (!(i.iban || i.holder || i.bank || i.note)) return `<p class="muted">Aún no hemos publicado los datos de transferencia: te los enviaremos por mensaje en breve.</p>`;
    return `<dl class="paydl">${i.holder ? `<dt>Titular</dt><dd>${esc(i.holder)}</dd>` : ""}${i.bank ? `<dt>Banco</dt><dd>${esc(i.bank)}</dd>` : ""}${i.iban ? `<dt>IBAN</dt><dd><code>${esc(i.iban)}</code></dd>` : ""}${ref ? `<dt>Concepto</dt><dd><code>${esc(ref)}</code></dd>` : ""}</dl>${i.note ? `<p class="muted">${esc(i.note)}</p>` : ""}`;
  };

  /* ---------- reservas de videollamada ---------- */
  const bk = { hosts: null, host: null, slots: [], day: null, pick: null };
  const dkey = (d) => d.toLocaleDateString("sv");
  const gcalUrl = (b, who) => { const f = (t) => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, ""); return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent("Videollamada " + C.BRAND + (who ? " con " + who : "")) + "&dates=" + f(b.start) + "/" + f(b.end) + "&details=" + encodeURIComponent((b.topic || "") + "\nEnlace: " + b.room) + "&location=" + encodeURIComponent(b.room); };
  const bookingWidget = () => `<div class="bk card" id="bk"><p class="muted">Cargando horarios…</p></div>`;
  async function bkLoad() {
    const to = new Date(Date.now() + 14 * 864e5);
    bk.slots = (await S.freeSlots(bk.host, dkey(new Date()), dkey(to))).map((x) => new Date(x).toISOString());
    const days = [...new Set(bk.slots.map((x) => dkey(new Date(x))))];
    if (!days.includes(bk.day)) bk.day = days[0] || null;
    if (bk.pick && !bk.slots.includes(bk.pick)) bk.pick = null;
  }
  async function bkInit() {
    if (!document.getElementById("bk")) return;
    try {
      if (!bk.hosts) {
        bk.hosts = await S.hostsPublic();
        try { const sv = JSON.parse(sessionStorage.getItem("cmp.bk") || "null"); if (sv && bk.hosts.some((h) => h.id === sv.host)) { bk.host = sv.host; bk.pick = sv.start; bk.day = sv.day; } } catch (e) {}
      }
      if (!bk.host && bk.hosts.length) bk.host = bk.hosts[0].id;
      if (bk.host) await bkLoad();
    } catch (e) { bk.hosts = bk.hosts || []; }
    bkRender();
  }
  function bkRender() {
    const el = document.getElementById("bk"); if (!el) return;
    if (!bk.hosts || !bk.hosts.length) { el.innerHTML = `<p>Estamos preparando la agenda de videollamadas. Mientras tanto, escríbenos y te respondemos enseguida.</p><div class="row"><a class="btn sm" href="#/contacto">Escribir un mensaje</a></div>`; return; }
    const user = S.user(), days = [...new Set(bk.slots.map((x) => dkey(new Date(x))))].slice(0, 14);
    const hostBtns = bk.hosts.length > 1 ? `<div class="chips-f">${bk.hosts.map((h) => `<button type="button" class="chip-f ${h.id === bk.host ? "on" : ""}" data-action="bk-host" data-id="${esc(h.id)}">${esc(h.name)} · ${esc(h.title)}</button>`).join("")}</div>` : `<p class="muted">Con <b>${esc(bk.hosts[0].name)}</b> · ${esc(bk.hosts[0].title)}</p>`;
    const lbl = (k) => new Date(k + "T12:00:00").toLocaleDateString("es", { weekday: "short", day: "numeric", month: "short" });
    const times = bk.slots.filter((x) => dkey(new Date(x)) === bk.day);
    let confirm = "";
    if (bk.pick) {
      const when = new Date(bk.pick).toLocaleString("es", { dateStyle: "full", timeStyle: "short" });
      confirm = `<div class="bk-sum"><b>📹 ${esc(when)}</b> · 20 min</div>` + (user && !S.isStaff(user)
        ? `<label>¿Sobre qué quieres hablar? (opcional)<textarea id="bk-topic" rows="2" maxlength="400" placeholder="Ej.: dudas sobre el flyer animado o la tienda online"></textarea></label><button class="btn" data-action="bk-confirm">Confirmar videollamada</button>`
        : user ? '<p class="muted">Las cuentas del equipo no reservan. Usa una cuenta de cliente.</p>'
        : `<p class="muted">Para confirmar necesitas una cuenta (es gratis). Tu horario se guarda.</p><div class="row"><a class="btn" data-action="bk-auth" href="#/registro">Crear cuenta</a><a class="btn ghost" data-action="bk-auth" href="#/login">Ya tengo cuenta</a></div>`);
    }
    el.innerHTML = `${hostBtns}${days.length ? `<div class="bk-days">${days.map((k) => `<button type="button" class="bk-day ${k === bk.day ? "on" : ""}" data-action="bk-day" data-day="${k}">${esc(lbl(k))}</button>`).join("")}</div>
      <div class="bk-times">${times.map((x) => `<button type="button" class="bk-time ${x === bk.pick ? "on" : ""}" data-action="bk-slot" data-iso="${esc(x)}">${new Date(x).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })}</button>`).join("")}</div>
      <small class="muted">Horarios en tu zona horaria (${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}). Videollamada de 20 minutos.</small>${confirm}` : '<p class="muted" style="margin-top:12px">No hay horarios libres en los próximos días. Vuelve a mirar pronto o escríbenos por el chat.</p>'}`;
  }
  async function bkAction(act, t) {
    if (act === "bk-host") { bk.host = t.dataset.id; bk.pick = null; await bkLoad(); }
    else if (act === "bk-day") { bk.day = t.dataset.day; bk.pick = null; }
    else if (act === "bk-slot") { bk.pick = t.dataset.iso; }
    else if (act === "bk-auth") { try { sessionStorage.setItem("cmp.bk", JSON.stringify({ host: bk.host, start: bk.pick, day: bk.day })); sessionStorage.setItem("cmp.next", "panel/llamadas"); } catch (e) {} return; }
    else if (act === "bk-confirm") {
      const tp = document.getElementById("bk-topic"); t.disabled = true;
      const r = await S.bookSlot(bk.host, bk.pick, tp ? tp.value.trim() : "");
      if (!r.ok) { toast(r.error); t.disabled = false; await bkLoad(); return bkRender(); }
      bk.pick = null; try { sessionStorage.removeItem("cmp.bk"); } catch (e) {}
      toast("¡Videollamada confirmada! 📹"); return location.hash === "#/panel/llamadas" ? route(true) : go("panel/llamadas");
    }
    bkRender();
  }

  function cookieBar() {
    try { if (localStorage.getItem("cmp.cookies") || document.getElementById("cookiebar")) return; } catch (e) { return; }
    const d = document.createElement("div"); d.id = "cookiebar"; d.className = "cookiebar"; d.setAttribute("role", "region"); d.setAttribute("aria-label", "Aviso de cookies");
    d.innerHTML = `<p>Usamos solo almacenamiento técnico necesario (sesión, carrito y tema). No usamos cookies de publicidad ni de seguimiento. <a href="#/legal/cookies">Más info</a> · <a href="#/legal/privacidad">Privacidad</a></p><button class="btn sm" data-action="cookies-ok">Entendido</button>`;
    document.body.appendChild(d);
  }

  /* ---------- carrito ---------- */
  const cartGet = () => { try { return JSON.parse(localStorage.getItem("cmp.cart") || "[]").filter((i) => getProduct(i.id)); } catch (e) { return []; } };
  const cartSet = (c) => { try { localStorage.setItem("cmp.cart", JSON.stringify(c)); } catch (e) {} };
  let cartDone = null;
  const cartLine = (i) => { const p = getProduct(i.id), t = p.tiers.find((x) => x.id === i.tier) || p.tiers[0]; return { p, t, i }; };
  function cartPage(user) {
    if (cartDone) {
      const d = cartDone;
      return `<section class="s"><div class="wrap narrow"><div class="card fdone"><div class="big-ok">✅</div><h2>${d.method === "transferencia" ? "¡Pedidos creados! Falta tu transferencia" : d.method === "consultar" ? "¡Pedidos creados! Te indicamos cómo pagar" : "¡Pedidos reservados!"}</h2>
        <p class="muted">${d.refs.map((r) => `<code>${esc(r)}</code>`).join(" · ")} · Total <b>${money(d.total)}</b></p>
        ${d.method === "transferencia" ? `<div class="paybox"><h3>🏦 Datos para la transferencia</h3>${payInfoHtml(d.refs.join(" "))}<p class="muted">Haz una sola transferencia por el total e indica las referencias. Después escríbenos por el chat con el justificante.</p></div>` : ""}
        ${d.method === "consultar" ? "<p>Os hemos enviado un mensaje preguntando por el mejor método de pago. Te responderemos por el chat.</p>" : ""}
        ${d.method === "pasarela" ? "<p>Tus pedidos quedan <b>reservados</b>. El pago online estará disponible muy pronto; escríbenos por el chat y te indicamos cómo pagar.</p>" : ""}
        <div class="row" style="justify-content:center;margin-top:18px"><a class="btn" href="#/panel/servicios">Ver mis pedidos</a><a class="btn ghost" href="#/servicios">Seguir comprando</a></div></div></div></section>`;
    }
    const items = cartGet().map(cartLine);
    if (!items.length) return `<section class="s"><div class="wrap narrow"><div class="empty"><div style="font-size:2.4rem">🛒</div><h2>Tu carrito está vacío</h2><p>Añade servicios y págalos todos juntos.</p><a class="btn" href="#/servicios">Ver servicios</a></div></div></section>`;
    const once = items.filter((x) => x.t.per !== "mes").reduce((t, x) => t + x.t.price, 0), monthly = items.filter((x) => x.t.per === "mes").reduce((t, x) => t + x.t.price, 0);
    const pay = user && !S.isStaff(user)
      ? `<div class="methods"><button class="method" data-action="cart-transfer"><b>🏦 Transferencia</b><small>Una transferencia por el total</small></button><button class="method" data-action="cart-ask"><b>❓ Dime cómo pagar</b><small>Te lo explicamos por el chat</small></button><button class="method" data-action="cart-buy"><b>💳 Pagar online</b><small>Reserva ahora, pago online muy pronto</small></button></div>`
      : user ? '<p class="muted">Las cuentas del equipo no pueden comprar. Usa una cuenta de cliente.</p>'
      : `<p class="muted">Para terminar la compra necesitas una cuenta (tu carrito se conserva).</p><div class="row"><a class="btn" data-action="cart-auth" data-mode="registro" href="#/registro">Crear cuenta</a><a class="btn ghost" data-action="cart-auth" data-mode="login" href="#/login">Ya tengo cuenta</a></div>`;
    return `<section class="s"><div class="wrap narrow"><h1 style="font-size:2rem">🛒 Tu carrito</h1>
      <div class="card">${items.map((x, n) => `<div class="tr2 cartrow"><span><b>${esc(x.p.item.title)}</b><br><small>${esc(x.t.title)}${x.i.brief ? " · " + esc(x.i.brief.slice(0, 80)) : ""}</small></span><span class="row"><b>${money(x.t.price)}${x.t.per === "mes" ? "/mes" : ""}</b><button class="btn sm ghost" data-action="cart-rm" data-n="${n}" aria-label="Quitar">✕</button></span></div>`).join("")}
        <div class="tr2" style="margin-top:8px"><span><b>Total</b>${monthly ? '<br><small>Las suscripciones se cobran cada mes</small>' : ""}</span><b style="font-size:1.3rem">${money(once + monthly)}</b></div></div>
      <div class="card f" style="margin-top:16px"><label>Cuéntanos tu idea para estos pedidos (opcional)<textarea data-flow="cartnote" rows="3" maxlength="800" placeholder="Nombre de tu negocio, estilo, referencias…">${esc(sessionStorage.getItem("cmp.cartnote") || "")}</textarea></label></div>
      <h3 style="margin-top:20px">Cómo quieres continuar</h3>${user && !S.isStaff(user) ? `<label class="chk termsbox"><input type="checkbox" id="terms-ok"> <span>He leído y acepto los <a href="#/legal/terminos" target="_blank">Términos</a> y la <a href="#/legal/reembolsos" target="_blank">política de reembolsos y cambios</a>.</span></label>` : ""}${pay}<p style="margin-top:16px"><a href="#/servicios">← Seguir comprando</a></p></div></section>`;
  }
  /* Cobro con tarjeta: solo si el servidor tiene la pasarela configurada; si no, el pedido queda reservado */
  async function payOnline(ids) {
    if (!S.cloud || !S.startCheckout || !ids.length) return;
    const r = await S.startCheckout(ids);
    if (r.ok && /^https:\/\/checkout\.stripe\.com\//.test(r.url)) { toast("Te llevamos al pago seguro…"); location.href = r.url; }
  }
  function cartCheckout(method) {
    const user = S.user(), items = cartGet().map(cartLine); if (!user || !items.length || S.isStaff(user)) return;
    const tk = document.getElementById("terms-ok"); if (tk && !tk.checked) return toast("Acepta los términos para continuar.");
    const note = (sessionStorage.getItem("cmp.cartnote") || "").slice(0, 800), refs = [], oids = []; let total = 0;
    items.forEach((x) => {
      const title = `${x.p.item.title} — ${x.t.title}`, brief = [x.i.brief, note].filter(Boolean).join("\n").slice(0, 1800);
      const o = S.createOrder(user.id, { kind: "service", refId: x.p.item.id, refTitle: x.p.item.title, title, price: x.t.price, brief, payMethod: method, payStatus: "pendiente", recurring: x.t.per === "mes" });
      notify("pedido", { email: user.email, phone: user.phone, first_name: user.name, order_id: o.id, item: title, price: x.t.price, brief, pay_method: method });
      refs.push(refOf(o)); oids.push(o.id); total += x.t.price;
    });
    if (method === "consultar") S.sendMessage(user.id, `Acabo de pedir ${items.length} servicios (${refs.join(", ")}) por ${money(total)}. ¿Qué métodos de pago aceptáis y cómo puedo pagar?`, C.DEMO_MODE);
    cartDone = { method, refs, total }; cartSet([]); try { sessionStorage.removeItem("cmp.cartnote"); } catch (e) {}
    route();
    if (method === "pasarela") payOnline(oids);
  }

  /* Bloque de presentación del servicio de publicación en redes */
  const MODES = { crear: "Lo creáis vosotros: contenido nuevo para mí", videos: "Os envío mis videos y vosotros los editáis y publicáis", mixto: "Mixto: algunos videos míos y el resto lo creáis vosotros" };
  function pubShowcase() {
    const nets = ["Instagram", "Facebook", "TikTok", "YouTube Shorts", "LinkedIn", "X", "Pinterest", "Google Business"];
    return `<section class="pb">
      <div class="pb-modes"><div class="pb-mode"><i>🎬</i><h3>Tú nos envías tus videos</h3><p>Grabas lo que pasa en tu negocio con el móvil. Nosotros lo editamos, le ponemos textos, música y título, y lo publicamos.</p></div>
        <div class="pb-mode alt"><i>✨</i><h3>O lo creamos nosotros</h3><p>Sin enviarnos nada: diseñamos y producimos tu contenido (videos, carruseles, imágenes y textos) y lo publicamos.</p></div></div>
      <div class="pb-nets">${nets.map((n) => `<span>${n}</span>`).join("")}</div>
      <h2 class="pb-h">Así lo ves en tu panel</h2>
      <div class="pb-panel" aria-hidden="true"><div class="pb-top"><b>Resumen del mes</b><small>ejemplo ilustrativo</small></div>
        <div class="pb-kpis"><div><small>Publicaciones</small><b>12</b></div><div><small>Alcance</small><b>38,4K</b></div><div><small>Interacciones</small><b>2,1K</b></div><div><small>Seguidores</small><b>+312</b></div></div>
        <div class="pb-chart">${[34, 46, 40, 58, 52, 70, 64, 82, 76, 94].map((h, i) => `<i style="height:${h}%;--i:${i}"></i>`).join("")}</div>
        <div class="pb-rows"><div><span>📸 Instagram</span><u><i style="width:82%"></i></u><em>82%</em></div><div><span>🎵 TikTok</span><u><i style="width:64%"></i></u><em>64%</em></div><div><span>👍 Facebook</span><u><i style="width:41%"></i></u><em>41%</em></div></div>
        <p class="muted" style="font-size:.7rem;margin:10px 0 0">Cifras inventadas para mostrar el panel. No son una promesa de resultados.</p></div>
      ${gxSteps([["📋", "Eliges tu paquete", "8, 12, 16 o un mes completo de publicaciones."], ["🎬", "Nos das el material", "Tus videos o nada: nosotros lo creamos."], ["📲", "Publicamos por ti", "En todas tus redes, con el calendario acordado."], ["📊", "Lo mides en tu panel", "Estadísticas de todas tus redes en un solo sitio."]])}
      ${gxFaq([["¿Tengo que enviaros contenido?", "No es obligatorio. Puedes enviarnos tus videos o dejar que lo creemos nosotros. También puedes mezclar las dos cosas."], ["¿En qué redes publicáis?", "En las que uses: Instagram, Facebook, TikTok, YouTube, LinkedIn y más. Lo acordamos al empezar."], ["¿Puedo cambiar de paquete?", "Sí. Es mensual y sin permanencia: hablas con nosotros y lo ajustamos."], ["¿Cómo veo los resultados?", "En tu panel, con las estadísticas de tus redes. No prometemos cifras concretas: dependen de tu sector y tu contenido."]])}
    </section>`;
  }

  function productView(id, user) {
    const prod = getProduct(id); if (!prod) return null;
    initFlow(prod);
    const it = prod.item, tier = prod.tiers.find((t) => t.id === flow.tier) || prod.tiers[0];
    const c1 = it.c1 || "#6a3cf0", c2 = it.c2 || "#ff3d8b", step = flow.step, done = flow.done;
    const STEPS = ["Elige tu opción", "Cuéntanos tu idea", "Cómo seguir"];
    const stepper = `<ol class="fsteps">${STEPS.map((l, i) => { const n = i + 1, ok = done || step > n; return `<li class="${step === n && !done ? "on" : ""} ${ok ? "ok" : ""}"><button type="button" data-action="f-step" data-step="${n}" ${done || n >= step ? "disabled" : ""}><b>${ok ? "✓" : n}</b><span>${l}</span></button></li>`; }).join("")}</ol>`;
    const price = (t) => `${money(t.price)}<small>${t.per === "mes" ? " /mes" : ""}</small>`;
    let main = "";
    if (done) {
      const o = S.order(done.orderId), ref = o ? refOf(o) : "";
      main = `<div class="card fdone"><div class="big-ok">✅</div><h2>${done.method === "transferencia" ? "¡Pedido creado! Falta tu transferencia" : done.method === "consultar" ? "¡Pedido creado! Te indicamos cómo pagar" : "¡Pedido reservado!"}</h2>
        <p class="muted">${esc(o ? o.title : tier.title)} · <b>${money(tier.price)}${tier.per === "mes" ? "/mes" : ""}</b> · Ref. <code>${esc(ref)}</code></p>
        ${done.method === "transferencia" ? `<div class="paybox"><h3>🏦 Datos para la transferencia</h3>${payInfoHtml(ref)}<p class="muted">Cuando la hagas, escríbenos por el chat con el justificante y empezamos enseguida.</p></div>` : ""}
        ${done.method === "consultar" ? `<p>Os hemos enviado un mensaje preguntando por el mejor método de pago. Te responderemos por el chat lo antes posible.</p>` : ""}
        ${done.method === "pasarela" ? `<p>Tu pedido queda <b>reservado</b>. El pago online estará disponible muy pronto; mientras tanto, escríbenos por el chat y te indicamos cómo pagar.</p>` : ""}
        <div class="row" style="justify-content:center;margin-top:18px"><a class="btn" href="#/panel/servicios">Ver mi pedido</a><a class="btn ghost" href="#/panel/mensajes">💬 Hablar con el equipo</a></div></div>${crossSell(it.id, "✨ Sigue comprando: completa tu proyecto")}<p style="text-align:center"><a class="btn ghost" href="#/servicios">Ver todo el catálogo</a></p>`;
    } else if (step === 1) {
      main = `<h2 class="fh">Elige la opción que mejor te encaja</h2><div class="tiers">${prod.tiers.map((t) => `
        <button type="button" class="tier ${t.id === flow.tier ? "on" : ""} ${t.hot ? "hot" : ""}" data-action="f-tier" data-tier="${esc(t.id)}">
          ${t.hot ? '<span class="tg">Más elegido</span>' : ""}
          <div class="th"><b>${esc(t.title)}</b><span class="tp">${price(t)}</span></div>
          <p>${esc(t.desc || "")}</p><ul>${(t.includes || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
          <span class="tsel">${t.id === flow.tier ? "✓ Seleccionada" : "Elegir esta opción"}</span></button>`).join("")}</div>
        <div class="fnav"><span class="muted">${it.delivery ? "⏱ Entrega: " + esc(it.delivery) : ""}</span><span class="row"><button class="btn lg ghost" data-action="cart-add">🛒 Añadir al carrito</button><button class="btn lg" data-action="f-next">Comprar solo esto →</button></span></div>`;
    } else if (step === 2) {
      const pubSel = it.id === "publicacion" ? `<div class="pb-sel"><b>¿Quién pone el contenido?</b>${Object.entries(MODES).map(([k, v]) => `<label class="chk"><input type="radio" name="pbmode" data-flow="mode" value="${k}" ${(flow.mode || "crear") === k ? "checked" : ""}> <span>${esc(v)}</span></label>`).join("")}</div><label>¿En qué redes quieres publicar?<input data-flow="nets" maxlength="160" value="${esc(flow.nets || "")}" placeholder="Ej.: Instagram, TikTok y Facebook"></label>` : "";
      main = `<h2 class="fh">Cuéntanos tu idea</h2><div class="card f">${pubSel}
        <label>¿Qué necesitas? (nombre del proyecto, estilo, referencias…)<textarea data-flow="brief" rows="6" maxlength="1500" placeholder="Ej.: Flyer para la fiesta del sábado en Discoteca Misón, estilo neón, con el logo y la hora…">${esc(flow.brief)}</textarea></label>
        <label>¿Para qué fecha lo necesitas? (opcional)<input type="date" data-flow="due" value="${esc(flow.due)}"></label>
        <p class="muted">No te preocupes si no lo tienes todo claro: podrás ampliar la información por el chat.</p></div>
        <div class="fnav"><button class="btn ghost" data-action="f-back">← Atrás</button><button class="btn lg" data-action="f-next">Continuar →</button></div>`;
    } else {
      const sum = `<div class="card fsum"><div><small>Tu selección</small><h3>${esc(it.title)} — ${esc(tier.title)}</h3>${flow.brief ? `<p class="muted">${esc(flow.brief.length > 160 ? flow.brief.slice(0, 160) + "…" : flow.brief)}</p>` : ""}</div><div class="tp big">${price(tier)}</div></div>`;
      main = `<h2 class="fh">¿Cómo quieres seguir?</h2>${sum}` + (user
        ? `${`<label class="chk termsbox"><input type="checkbox" id="terms-ok"> <span>He leído y acepto los <a href="#/legal/terminos" target="_blank">Términos</a> y la <a href="#/legal/reembolsos" target="_blank">política de reembolsos y cambios</a>.</span></label>`}<div class="methods">
            <button type="button" class="method" data-action="f-talk" ${flow.busy ? "disabled" : ""}><span>💬</span><div><b>Hablar con vosotros primero</b><small>Abrimos el chat con tu consulta ya escrita. Sin compromiso.</small></div></button>
            <button type="button" class="method" data-action="f-transfer" ${flow.busy ? "disabled" : ""}><span>🏦</span><div><b>Pagar por transferencia</b><small>Creamos tu pedido y te mostramos los datos para transferir.</small></div></button>
            <button type="button" class="method" data-action="f-ask" ${flow.busy ? "disabled" : ""}><span>🧾</span><div><b>Que me indiquéis cómo pagar</b><small>Creamos tu pedido y te explicamos por mensaje los métodos de pago.</small></div></button>
            <button type="button" class="method pri" data-action="f-buy" ${flow.busy ? "disabled" : ""}><span>🛒</span><div><b>Comprar directamente</b><small>Reserva tu pedido ahora. El pago online estará disponible muy pronto.</small></div></button></div>
            <div class="fnav"><button class="btn ghost" data-action="f-back">← Atrás</button><span class="muted">Sin permanencia · puedes cambiar de opción hablando con nosotros</span></div>`
        : `<div class="card authbox"><h3>Un último paso: tu cuenta</h3><p class="muted">Crea tu cuenta (o entra) para guardar tu pedido y hablar con el equipo. Tu selección se mantiene.</p>
            <div class="row"><button class="btn" data-action="f-auth" data-mode="registro">Crear cuenta</button><button class="btn ghost" data-action="f-auth" data-mode="login">Ya tengo cuenta</button></div></div>
            <div class="fnav"><button class="btn ghost" data-action="f-back">← Atrás</button><span></span></div>`);
    }
    const art = D.art[it.id] || `<div class="pk-emoji">🎁</div>`;
    return `<div class="wrap prod"><a class="back" href="#/servicios">← Volver al catálogo</a>
      <div class="pgrid"><section>
        <div class="eyebrow">${esc(it.cat || (prod.kind === "pack" ? "Pack mensual" : ""))}</div><h1>${prod.kind === "pack" ? "Pack " : ""}${esc(it.title)}</h1><p class="sub">${esc(it.tagline)}</p>
        <button type="button" class="btn sm ghost shr" data-action="share" data-id="${esc(it.id)}">🔗 Compartir este servicio</button>
        ${D.samples && D.samples[it.id] && prod.kind !== "pack" ? `<div class="psample card"><div class="eyebrow">Muestra</div>${sampleBlock(it.id)}</div>` : ""}${stepper}<div class="fbody">${main}</div>${it.id === "publicacion" && !done && step === 1 ? pubShowcase() : ""}${done ? "" : crossSell(it.id, "Suele combinarse con")}</section>
        <aside class="pside"><div class="pv" style="--c1:${c1};--c2:${c2}"><div class="poster-art ${it.media && it.media.src ? "has-bg" : ""}">${bgMedia(it.media)}<div class="art-wrap">${art}</div><h3 class="big">${esc(it.title)}</h3></div>
          <div class="pvs"><small>Opción elegida</small><b>${esc(tier.title)}</b><div class="tp">${price(tier)}</div>${it.delivery ? `<small>⏱ Entrega ${esc(it.delivery)}</small>` : ""}</div></div></aside></div></div>`;
  }

  function makeOrder(method) {
    const user = S.user(), prod = getProduct(flow.id), tier = prod.tiers.find((t) => t.id === flow.tier) || prod.tiers[0];
    const pub = prod.item.id === "publicacion" ? ["Contenido: " + (MODES[flow.mode || "crear"]), flow.nets ? "Redes: " + String(flow.nets).trim() : ""].filter(Boolean).join("\n") : "";
    const brief = [pub, flow.brief.trim(), flow.due ? "Fecha necesaria: " + flow.due : ""].filter(Boolean).join("\n").slice(0, 1800);
    const title = prod.kind === "pack" ? `Pack ${prod.item.title} (mensual)` : `${prod.item.title} — ${tier.title}`;
    const o = S.createOrder(user.id, { kind: prod.kind, refId: prod.item.id, refTitle: prod.item.title, title, price: tier.price, brief, payMethod: method, payStatus: "pendiente", recurring: tier.per === "mes" });
    notify("pedido", { email: user.email, phone: user.phone, first_name: user.name, order_id: o.id, item: title, price: tier.price, brief, pay_method: method });
    return o;
  }
  function flowAction(act, t) {
    const user = S.user();
    if (!flow) return;
    if (act === "f-tier") flow.tier = t.dataset.tier;
    else if (act === "f-next") flow.step = Math.min(3, flow.step + 1);
    else if (act === "f-back") flow.step = Math.max(1, flow.step - 1);
    else if (act === "f-step") flow.step = Math.min(flow.step, Number(t.dataset.step));
    else if (act === "f-auth") { try { sessionStorage.setItem("cmp.next", "producto/" + flow.id); } catch (e) {} saveFlow(); return go(t.dataset.mode); }
    else if (user && !flow.busy && /^f-(talk|transfer|ask|buy)$/.test(act)) {
      const tk = document.getElementById("terms-ok"); if (act !== "f-talk" && tk && !tk.checked) return toast("Acepta los términos para continuar.");
      flow.busy = true;
      const prod = getProduct(flow.id), tier = prod.tiers.find((x) => x.id === flow.tier) || prod.tiers[0];
      const label = `${prod.item.title} — ${tier.title} (${money(tier.price)}${tier.per === "mes" ? "/mes" : ""})`;
      if (act === "f-talk") {
        const msg = `Hola, me interesa «${label}».` + (flow.brief.trim() ? `\nMi idea: ${flow.brief.trim()}` : "") + (flow.due ? `\nLo necesitaría para: ${flow.due}` : "") + "\n¿Podéis ayudarme?";
        S.sendMessage(user.id, msg.slice(0, 1800), C.DEMO_MODE);
        notify("mensaje", { email: user.email, phone: user.phone, first_name: user.name, message: msg });
        flow = null; saveFlow(); return go("panel/mensajes");
      }
      const method = act === "f-transfer" ? "transferencia" : act === "f-ask" ? "consultar" : "pasarela";
      const o = makeOrder(method);
      if (act === "f-ask") S.sendMessage(user.id, `Acabo de pedir «${label}» (ref. ${refOf(o)}). ¿Qué métodos de pago aceptáis y cómo puedo pagar?`, C.DEMO_MODE);
      flow.done = { method, orderId: o.id }; flow.busy = false; saveFlow();
      if (method === "pasarela") setTimeout(() => payOnline([o.id]), 0);
    } else return;
    saveFlow(); route(true);
    const el = document.querySelector(".fsteps"); if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
  }

  /* ---------- router ---------- */
  const ANCHORS = ["servicios", "packs", "proceso", "faq", "contacto", "trabajo", "reservar"];
  function route(keep) {
    const [a, b, c] = (location.hash || "#/").replace(/^#\/?/, "").split("/");
    const user = S.user();
    let html;
    if (a !== "producto") flow = null;
    if (a !== "carrito") cartDone = null;
    if (a === "producto") {
      const v = productView(b, user);
      if (!v) { go(""); return; }
      html = nav(user) + v + footer();
    } else if (a === "admin") {
      if (!user || !S.isStaff(user)) { go(S.hasStaff() ? "equipo" : "equipo"); return; }
      html = window.CMP_ADMIN.render(b || "resumen", c, user);
    } else if (a === "equipo") {
      if (user && S.isStaff(user) && b !== "invitacion") { go("admin"); return; }
      html = nav(user) + (b === "invitacion" ? window.CMP_ADMIN.inviteView() : b === "registro" || !S.hasStaff() ? window.CMP_ADMIN.setupView() : authView("login", true)) + footer();
    } else if ((a === "afiliados" || a === "revendedores") && brand) {
      go(""); return;
    } else if (a === "afiliados") {
      html = nav(user) + affiliatesPage(user) + footer();
    } else if (a === "legal") {
      const pg = window.CMP_LEGAL && window.CMP_LEGAL.page(b); if (!pg) { go("legal/terminos"); return; }
      html = nav(user) + pg + footer();
    } else if (a === "carrito") {
      html = nav(user) + cartPage(user) + footer();
    } else if (a === "revendedores") {
      html = nav(user) + resellersPage(user) + footer();
    } else if (a === "panel") {
      if (!user) { go("login"); return; }
      if (S.isStaff(user)) { go("admin"); return; }
      html = nav(user) + panel(b === "pedidos" ? "servicios" : (b || "resumen"), c, user);
    } else if (a === "login" || a === "registro") {
      if (user) { go(S.isStaff(user) ? "admin" : "panel"); return; }
      html = nav(user) + authView(a) + footer();
    } else if (a && !ANCHORS.includes(a) && a !== "") {
      html = nav(user) + `<section class="s"><div class="wrap narrow"><div class="empty nf"><div class="nf-n">404</div><h1>Esta página no existe</h1><p class="muted">Puede que el enlace esté mal escrito o que la página haya cambiado.</p><div class="row" style="justify-content:center"><a class="btn lg" href="#/">Ir al inicio</a><a class="btn ghost lg" href="#/servicios">Ver servicios</a></div></div></div></section>` + footer();
    } else {
      html = nav(user) + home() + footer();
    }
    if (brand && a !== "admin" && a !== "equipo") html = html.replace(/CreatiMediaPro/g, esc(brand.name));
    $app.innerHTML = html;
    if (!$app.querySelector("h1")) { const h = $app.querySelector("main h2, .wrap h2, h2"); if (h) h.setAttribute("aria-level", "1"); }
    if (!keep) window.scrollTo(0, 0);
    if (ANCHORS.includes(a)) { const el = document.getElementById(a); if (el) el.scrollIntoView(); }
    observe(); bkInit(); cookieBar();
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
    if (act.startsWith("n-")) return window.CMP_NET.click(act, t);
    if (act === "buy") openCheckout(t.dataset.kind, t.dataset.id);
    else if (act === "close" || act === "close-btn") closeModal();
    else if (act === "theme") setTheme(theme() === "dark" ? "light" : "dark");
    else if (act === "logout") { S.logout(); go(""); route(); }
    else if (act === "advance") { S.advance(t.dataset.order); route(); }
    else if (act === "download") download(t.dataset.order);
    else if (act === "aff-join") { S.becomeAffiliate().then((r) => { toast(r.ok ? "¡Enlace de afiliado activado! 🤝" : "No se pudo activar."); route(true); }); }
    else if (act === "aff-go") { try { sessionStorage.setItem("cmp.next", t.dataset.next || "panel/afiliados"); } catch (e) {} }
    else if (act === "pl-done") { S.setPost(t.dataset.id, { status: "publicado" }); route(true); }
    else if (act === "pl-del") { if (confirm("¿Eliminar esta publicación?")) { S.delPost(t.dataset.id); route(true); } }
    else if (act === "pl-copy") { const p = S.posts().find((x) => x.id === t.dataset.id); if (p && navigator.clipboard) navigator.clipboard.writeText(p.caption + (p.media ? "\n" + p.media : "")).then(() => toast("Texto copiado ✅")); }
    else if (act === "aff-copy") { const l = t.dataset.link; (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject()).then(() => toast("Enlace copiado ✅"), () => { const r = document.createRange(); r.selectNode(document.getElementById("afflink")); getSelection().removeAllRanges(); getSelection().addRange(r); toast("Selecciona y copia el enlace"); }); }
    else if (act === "svq-clear") { const q = document.getElementById("svq"); if (q) { q.value = ""; q.dispatchEvent(new Event("input", { bubbles: true })); q.focus(); } }
    else if (act === "share") {
      const sv = D.services.find((x) => x.id === t.dataset.id) || {}; const url = location.origin + location.pathname + "#/producto/" + t.dataset.id;
      const data = { title: sv.title || C.BRAND, text: (sv.title || "") + " · " + C.BRAND, url };
      if (navigator.share) navigator.share(data).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast("Enlace copiado")).catch(() => toast(url));
      else toast(url);
    }
    else if (act === "more-svc") { const hp = document.getElementById("homeposters"); hp && hp.classList.remove("collapsed"); t.parentElement.remove(); }
    else if (act === "cat") { const hp0 = document.getElementById("homeposters"); if (hp0) { hp0.classList.remove("collapsed"); const mb = document.querySelector(".morebar"); mb && mb.remove(); } const c = t.dataset.cat; document.querySelectorAll('[data-action="cat"]').forEach((b) => b.classList.toggle("on", b === t)); document.querySelectorAll(".posters .poster, .mtable .mkrow").forEach((p) => { p.hidden = !(c === "Todos" || p.dataset.cat === c); }); }
    else if (act === "theme-set") setTheme(t.dataset.theme);
    else if (act === "sample") openSample(t.dataset.id);
    else if (act === "tts") { try { const sm = D.samples[t.dataset.id]; const u = new SpeechSynthesisUtterance(sm.tts); u.lang = "es-ES"; u.rate = 1.02; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); } catch (e) { toast("Tu navegador no admite voz de demostración"); } }
    else if (act === "cookies-ok") { try { localStorage.setItem("cmp.cookies", "1"); } catch (e) {} const c = document.getElementById("cookiebar"); c && c.remove(); }
    else if (act.startsWith("bk-")) bkAction(act, t);
    else if (act === "cart-add") { if (!flow) return; const c = cartGet(); c.push({ id: flow.id, tier: flow.tier, brief: (flow.brief || "").trim().slice(0, 300) }); cartSet(c); toast("Añadido al carrito 🛒"); flow = null; saveFlow(); go("carrito"); }
    else if (act === "cart-rm") { const c = cartGet(); c.splice(Number(t.dataset.n), 1); cartSet(c); route(true); }
    else if (act === "cart-auth") { try { sessionStorage.setItem("cmp.next", "carrito"); } catch (e) {} }
    else if (/^cart-(transfer|ask|buy)$/.test(act)) cartCheckout(act === "cart-transfer" ? "transferencia" : act === "cart-ask" ? "consultar" : "pasarela");
    else if (act.startsWith("f-")) flowAction(act, t);
    else if (act === "lesson") { const u = S.user(); if (u) { S.toggleLesson(u.id, t.dataset.course, t.dataset.lesson); route(true); } }
    else if (act === "bkc") { if (confirm("¿Cancelar esta videollamada?")) { S.cancelBooking(t.dataset.id); toast("Videollamada cancelada"); route(true); } }
    else if (act === "rv-ok") { S.reviewOrder(t.dataset.id, "aceptado").then((r) => { toast(r.ok ? "¡Gracias! Trabajo aprobado ✅" : r.error); if (r.ok) route(true); }); }
    else if (act === "rv-open") { const fm = document.querySelector('[data-form="rv-chg"][data-id="' + t.dataset.id + '"]'); if (fm) { fm.hidden = !fm.hidden; const i = fm.querySelector("input"); i && i.focus(); } }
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
      else if (kind.startsWith("n-")) await window.CMP_NET.submit(kind, f, d, say);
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
        if (!f.terms.checked) return say("Debes aceptar los términos y la política de privacidad para crear la cuenta.", "err");
        const r = await S.register(d);
        if (!r.ok) return say(r.error, "err");
        notify("registro", { first_name: d.name.trim().split(/\s+/)[0], last_name: d.name.trim().split(/\s+/).slice(1).join(" "), email: d.email, phone: d.phone });
        if (r.pending) return say("Te hemos enviado un email para confirmar tu cuenta. Confírmala y después entra.", "ok");
        claimRef(); claimBrand(); toast("¡Cuenta creada! Bienvenido 🎉"); go(nextPath()); route();
      } else if (kind === "login") {
        if (!emailOk || !d.password) return say("Introduce email y contraseña.", "err");
        const r = await S.login(d);
        if (!r.ok) return say(r.error, "err");
        if (!S.isStaff(r.user)) { try { if (!sessionStorage.getItem("cmp.gs")) { sessionStorage.setItem("cmp.gs", "1"); setTimeout(() => ghlSync("login"), 600); } } catch (e) {} }
        if (!S.isStaff(r.user)) { claimRef(); claimBrand(); }
        go(S.isStaff(r.user) ? "admin" : nextPath()); route();
      } else if (kind === "message") {
        const user = S.user(); const text = (d.text || "").trim(); if (!user || !text) return;
        S.sendMessage(user.id, text, C.DEMO_MODE);
        notify("mensaje", { email: user.email, phone: user.phone, first_name: user.name, message: text });
        route(true); const inp = document.querySelector("[data-form=message] input"); inp && inp.focus();
      } else if (kind === "rv-chg") {
        const note = (d.note || "").trim(); if (!note) return say("Cuéntanos qué quieres cambiar.", "err");
        const r = await S.reviewOrder(f.dataset.id, "cambios", note); if (!r.ok) return say(r.error, "err"); toast("Cambios solicitados ✅ El equipo ya lo sabe."); route(true);
      } else if (kind === "call") {
        const user = S.user(); if (!user) return;
        S.requestCall(user.id, { date: d.date, time: d.time, topic: d.topic, notes: (d.notes || "").trim() });
        notify("llamada", { email: user.email, phone: user.phone, first_name: user.name, date: d.date, time: d.time, topic: d.topic, notes: d.notes });
        toast("Llamada solicitada 📞"); route(true);
      } else if (kind === "pl-add") {
        if (!d.at) return say("Elige fecha y hora.", "err");
        if (d.media && !/^https:\/\//i.test(d.media)) return say("El enlace debe empezar por https://", "err");
        if (!(d.caption || d.media).trim()) return say("Escribe un texto o añade un enlace.", "err");
        say("Guardando…"); const r = await S.addPost({ network: d.network, caption: (d.caption || "").trim(), media: (d.media || "").trim(), at: new Date(d.at).toISOString(), status: d.status });
        if (!r.ok) return say(r.error, "err"); toast("Publicación guardada ✅"); route(true);
      } else if (kind === "res-apply") {
        const slug = (d.slug || "").trim().toLowerCase(), name = (d.name || "").trim();
        if (name.length < 2 || !/^[a-z0-9][a-z0-9-]{2,29}$/.test(slug)) return say("Revisa el nombre y la dirección corta (3–30 letras minúsculas, números o guiones).", "err");
        say("Enviando…"); const r = await S.applyReseller(slug, name);
        if (!r.ok) return say(r.error, "err"); toast("Solicitud enviada ✅"); route(true);
      } else if (kind === "res-brand") {
        const cur = S.myReseller(); let logo = cur ? cur.logo : "";
        if (d.rmlogo) logo = "";
        const file = f.logo && f.logo.files[0];
        if (file) { try { say("Subiendo logo…"); logo = await S.uploadBrandLogo(file); } catch (e) { return say(e.message, "err"); } }
        const r = await S.updateBrand({ name: (d.name || "").trim(), logo, c1: d.c1, c2: d.c2, domain: (d.domain || "").trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "") });
        if (!r.ok) return say(r.error, "err"); toast("Marca guardada ✅"); route(true);
      } else if (kind === "aff-payout") {
        S.setPayout((d.payout || "").trim().slice(0, 300)); say("Guardado ✅", "ok");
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

  document.addEventListener("input", (e) => { const t = e.target; if (t.dataset && t.dataset.flow === "cartnote") { try { sessionStorage.setItem("cmp.cartnote", t.value); } catch (x) {} return; } if (flow && t.dataset && t.dataset.flow) { flow[t.dataset.flow] = t.value; saveFlow(); } });
  document.addEventListener("input", (e) => {
    const q = e.target; if (!q || q.id !== "svq") return;
    const v = q.value.trim().toLowerCase(), hp = document.getElementById("homeposters");
    if (hp && v) { hp.classList.remove("collapsed"); const mb = document.querySelector(".morebar"); mb && mb.remove(); }
    let n = 0; document.querySelectorAll("#homeposters .poster").forEach((p) => { const txt = (p.textContent || "").toLowerCase(); const ok = !v || txt.includes(v); p.style.display = ok ? "" : "none"; if (ok) n++; });
    const none = document.getElementById("svnone"); if (none) none.hidden = !(v && !n);
    const cl = document.querySelector('[data-action="svq-clear"]'); if (cl) cl.hidden = !v;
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
  Promise.resolve(S.init ? S.init() : null).catch((e) => console.error(e)).then(() => resolveBrand()).then(() => { S.applyContent(D); route(); });
})();
