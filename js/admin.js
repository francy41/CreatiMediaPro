/* Back office: superadmin y trabajadores. Vistas + acciones. Usa window.CMP_UI (helpers de app.js). */
(function () {
  const S = window.CMP_STORE, C = window.CMP_CONFIG, D = window.CMP_DATA;
  let esc, money, fdate, toast, go, route, theme, themeIcon;
  let hidePay = false;
  const init = () => { ({ esc, money, fdate, toast, go, route, theme, themeIcon } = window.CMP_UI); if (hidePay) money = () => "•••"; };
  const ini = (n) => String(n || "?").split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase();
  const tm = (t) => new Date(t).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
  const dtm = (t) => new Date(t).toLocaleDateString("es", { day: "numeric", month: "short" }) + " " + tm(t);
  const SL = { recibido: "Nuevo", produccion: "En producción", listo: "Entregado" };
  const ROLE = { owner: "Superadmin", admin: "Administrador", worker: "Trabajador" };
  const PERMS = [["pedidos", "📦", "Pedidos y entregas"], ["mensajes", "💬", "Chat con clientes"], ["chat", "👥", "Chat del equipo"], ["clientes", "🧑‍💼", "Clientes"], ["estadisticas", "📈", "Estadísticas"], ["pagos", "💳", "Ver pagos e importes"], ["agenda", "📅", "Agenda de videollamadas"]];
  const DEFP = { admin: PERMS.map((p) => p[0]), worker: ["pedidos", "mensajes", "chat", "agenda"] };
  const TABPERM = { pedidos: "pedidos", mensajes: "mensajes", chat: "chat", clientes: "clientes", estadisticas: "estadisticas", agenda: "agenda" };
  const can = (u, p) => !!u && (!S.cloud || u.role === "owner" || (u.perms || []).includes(p));
  const REVL = { pendiente: ["⏳ Pendiente de verificación", "rv-pend"], aceptado: ["✅ Aceptado por el cliente", "rv-ok"], cambios: ["✏️ Cambios solicitados", "rv-chg"] };
  const revBadge = (o) => (o && o.review && REVL[o.review] ? `<span class="rvb ${REVL[o.review][1]}">${REVL[o.review][0]}${o.review === "cambios" && o.reviewNote ? ": " + esc(o.reviewNote) : ""}</span>` : "");
  const gcal = (b, who) => { const f = (t) => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, ""); return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent("Videollamada CreatiMediaPro" + (who ? " · " + who : "")) + "&dates=" + f(b.start) + "/" + f(b.end) + "&details=" + encodeURIComponent((b.topic || "") + "\nEnlace: " + b.room) + "&location=" + encodeURIComponent(b.room); };
  const TZS = ["Europe/Madrid", "Europe/London", "America/New_York", "America/Chicago", "America/Los_Angeles", "America/Mexico_City", "America/Bogota", "America/Lima", "America/Santiago", "America/Argentina/Buenos_Aires", "America/Santo_Domingo", "America/Caracas"];
  const me = () => S.user();
  const attach = (files) => (files && files.length ? `<div class="atts">${files.map((f) => /^image\//.test(f.type) ? `<a href="${f.dataUrl}" target="_blank" rel="noopener" download="${esc(f.name)}"><img class="att-img" src="${f.dataUrl}" alt="${esc(f.name)}"></a>` : `<a class="att" href="${f.dataUrl}" target="_blank" rel="noopener" download="${esc(f.name)}">📎 ${esc(f.name)}</a>`).join("")}</div>` : "");
  const okUrl = (u) => /^(https?:\/\/|data:(image|video)\/)/i.test(u || "");
  const maxUp = () => (S.cloud ? S.maxUpload : 1.5e6);
  const upl = (file, scope) => (S.cloud ? S.uploadFile(scope, file) : readFile(file, scope === "portfolio" || scope === "samples" ? 3e6 : 1.5e6));
  function readFile(f, max) {
    return new Promise((res, rej) => {
      if (f.size > max) return rej(new Error("«" + f.name + "» pesa más de " + (max / 1e6).toFixed(1) + " MB (en la demo). Con el servidor real no habrá este límite."));
      const r = new FileReader(); r.onload = () => res({ name: f.name, type: f.type || "application/octet-stream", size: f.size, dataUrl: r.result }); r.onerror = () => rej(new Error("No se pudo leer el archivo.")); r.readAsDataURL(f);
    });
  }
  const lastDays = (n) => Array.from({ length: n }, (_, i) => { const d = new Date(Date.now() - (n - 1 - i) * 864e5); return { k: d.toISOString().slice(0, 10), l: d.toLocaleDateString("es", { weekday: "short" }).slice(0, 2) + " " + d.getDate() }; });
  const bars = (items, fmt) => { const mx = Math.max(1, ...items.map((i) => i.v)); return `<div class="bars">${items.map((i) => `<div class="bar" title="${esc(i.l)}: ${fmt ? fmt(i.v) : i.v}"><i style="height:${Math.max(3, (i.v / mx) * 100)}%"><em>${fmt ? fmt(i.v) : i.v}</em></i><span>${esc(i.l)}</span></div>`).join("")}</div>`; };

  const PAYL = { pendiente: "Sin elegir todavía", transferencia: "Transferencia", consultar: "Quiere que le indiquemos cómo pagar", pasarela: "Compra directa (pasarela pendiente)" };
  const tierRow = (t) => `<div class="tier-row" data-tid="${esc(t.id || "")}"><div class="tr-top"><input class="t-title" placeholder="Nombre (ej. 4 flyers al mes)" value="${esc(t.title || "")}"><input class="t-price" type="number" min="0" step="1" placeholder="Precio" value="${t.price == null ? "" : esc(t.price)}"><select class="t-per"><option value="único" ${t.per !== "mes" ? "selected" : ""}>Pago único</option><option value="mes" ${t.per === "mes" ? "selected" : ""}>Cada mes</option></select><label class="t-hot"><input type="checkbox" class="t-hotc" ${t.hot ? "checked" : ""}> Destacada</label><button type="button" class="btn sm ghost" data-action="a-rmtier">Quitar</button></div><input class="t-desc" placeholder="Descripción corta" value="${esc(t.desc || "")}"><textarea class="t-inc" rows="3" placeholder="Qué incluye (uno por línea)">${esc((t.includes || []).join("\n"))}</textarea></div>`;
  const NAV = [["resumen", "📊", "Resumen"], ["pedidos", "📦", "Pedidos"], ["mensajes", "💬", "Chat con clientes"], ["chat", "👥", "Chat del equipo"], ["clientes", "🧑‍💼", "Clientes"], ["agenda", "📅", "Agenda"], ["red", "🌳", "Red de marcas", 1], ["equipo", "🛡️", "Equipo", 1], ["estadisticas", "📈", "Estadísticas"], ["contenido", "🎬", "Contenido y catálogo", 1], ["difusiones", "📣", "Difusiones", 1], ["afiliados", "🤝", "Afiliados", 1], ["revendedores", "🏷️", "Marca blanca", 1], ["ghl", "🔗", "GoHighLevel", 1], ["ajustes", "⚙️", "Ajustes y conexiones", 1]];

  function nav(user) {
    return `<header class="nav adm-nav"><div class="wrap in"><a class="logo" href="#/admin"><img class="lmark" src="assets/favicon.svg" alt="">Creati<b>Media</b><i>Pro</i> <span class="bo">Back office</span></a>
      <div class="nav-cta"><button class="btn sm ghost pal-btn" data-action="a-palette" title="Buscador rápido (Ctrl+K)">🔍 <span>Buscar</span> <kbd>Ctrl K</kbd></button><button class="icon-btn" data-action="theme" aria-label="Cambiar tema" title="Cambiar tema">${themeIcon()}</button>
      <a class="btn sm ghost" href="#/">Ver web</a><button class="btn sm ghost" data-action="logout">Salir</button></div></div></header>`;
  }
  function shell(tab, body, user) {
    const un = S.staffUnread(), tu = S.teamUnreadAll(user.id);
    const items = NAV.filter((n) => n[3] ? user.role === "owner" : !TABPERM[n[0]] || can(user, TABPERM[n[0]]));
    return `${nav(user)}<div class="wrap panel adm"><aside class="side"><div class="who"><div class="av lg">${esc(ini(user.name))}</div><b>${esc(user.name)}</b><span>${ROLE[user.role]}</span></div>
      ${items.map(([k, ic, l]) => `<a href="#/admin${k === "resumen" ? "" : "/" + k}" class="${tab === k ? "on" : ""}"><i class="ni">${ic}</i><span class="nl">${l}</span>${k === "mensajes" && un ? `<span class="cnt">${un}</span>` : ""}${k === "chat" && tu ? `<span class="cnt">${tu}</span>` : ""}</a>`).join("")}</aside><main>${body}</main></div>`;
  }

  /* ---------- Resumen ---------- */

  /* ---------- Indicadores del dueño ---------- */
  const spark = (vals, color) => { const m = Math.max(1, ...vals), w = 120, h = 34, st = w / Math.max(1, vals.length - 1); const pts = vals.map((v, i) => `${(i * st).toFixed(1)},${(h - 3 - (v / m) * (h - 6)).toFixed(1)}`).join(" "); return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${color || "var(--accent)"}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`; };
  const delta = (cur, prev) => { if (!prev) return cur ? '<em class="dl up">nuevo</em>' : '<em class="dl">—</em>'; const p = Math.round(((cur - prev) / prev) * 100); return `<em class="dl ${p >= 0 ? "up" : "down"}">${p >= 0 ? "▲" : "▼"} ${Math.abs(p)}%</em>`; };
  function ownerKpis() {
    const orders = S.allOrders(), cl = S.clients(), now = Date.now(), D1 = 864e5;
    const inR = (o, a, b) => o.createdAt >= now - b * D1 && o.createdAt < now - a * D1;
    const sum = (l) => l.reduce((a, o) => a + o.price, 0);
    const r30 = sum(orders.filter((o) => inR(o, 0, 30))), p30 = sum(orders.filter((o) => inR(o, 30, 60)));
    const days = lastDays(14), perDay = days.map((d) => sum(orders.filter((o) => new Date(o.createdAt).toISOString().slice(0, 10) === d.k)));
    const mrr = sum(orders.filter((o) => (o.kind === "pack" || o.recurring) && o.payStatus === "pagado"));
    const buyers = new Set(orders.map((o) => o.userId)).size, conv = cl.length ? Math.round((buyers / cl.length) * 100) : 0;
    const n7 = cl.filter((c) => c.createdAt >= now - 7 * D1).length, n14 = cl.filter((c) => c.createdAt >= now - 14 * D1 && c.createdAt < now - 7 * D1).length;
    const ticket = orders.length ? Math.round(sum(orders) / orders.length) : 0;
    const cobrado = sum(orders.filter((o) => o.payStatus === "pagado")), pend = sum(orders) - cobrado;
    const card = (ic, l, v, extra, sp) => `<div class="kpi"><div class="kh"><span class="ki">${ic}</span><small>${l}</small></div><b>${v}</b><div class="kf">${extra}${sp || ""}</div></div>`;
    return `<div class="kpis">
      ${card("💰", "Ventas · 30 días", money(r30), delta(r30, p30) + "<small>vs 30 días antes</small>", spark(perDay))}
      ${card("🔁", "Ingresos mensuales (MRR)", money(mrr), "<small>packs y planes pagados</small>")}
      ${card("✅", "Cobrado", money(cobrado), `<small>${money(pend)} pendiente</small>`)}
      ${card("🧑‍💼", "Clientes", cl.length, delta(n7, n14) + `<small>${n7} ${n7 === 1 ? "nuevo" : "nuevos"} en 7 días</small>`)}
      ${card("🎯", "Conversión", conv + "%", `<small>${buyers} de ${cl.length} han comprado</small>`)}
      ${card("🧾", "Ticket medio", money(ticket), `<small>${orders.length} pedidos</small>`)}</div>`;
  }
  function ownerInsights() {
    const orders = S.allOrders(), cl = S.clients(), today = new Date().toISOString().slice(0, 10);
    const byS = {}; orders.forEach((o) => { const k = o.refTitle || o.title; byS[k] = byS[k] || { n: 0, v: 0 }; byS[k].n++; byS[k].v += o.price; });
    const top = Object.entries(byS).sort((a, b) => b[1].v - a[1].v).slice(0, 5), mx = Math.max(1, ...top.map((t) => t[1].v));
    const paid = new Set(orders.filter((o) => o.payStatus === "pagado").map((o) => o.userId)).size, buyers = new Set(orders.map((o) => o.userId)).size;
    const fun = [["Registrados", cl.length], ["Han pedido", buyers], ["Han pagado", paid]];
    const late = orders.filter((o) => o.due && o.due < today && o.status !== "listo"), unp = orders.filter((o) => o.payStatus !== "pagado" && o.status === "listo"), un = orders.filter((o) => !o.assignee && o.status !== "listo");
    const al = [[late.length, "pedidos con entrega vencida", "#/admin/pedidos"], [unp.length, "entregados pendientes de cobro", "#/admin/pedidos"], [un.length, "pedidos sin asignar", "#/admin/pedidos"], [S.staffUnread(), "mensajes de clientes sin leer", "#/admin/mensajes"]];
    return `<div class="insights">
      <div class="card"><h3>Embudo de clientes</h3><div class="funnel">${fun.map(([l, v], i) => `<div class="fr"><span>${l}</span><div class="fb"><i style="width:${fun[0][1] ? Math.max(6, Math.round((v / fun[0][1]) * 100)) : 6}%"></i></div><b>${v}</b></div>`).join("")}</div></div>
      <div class="card"><h3>Servicios que más venden</h3><div class="funnel">${top.length ? top.map(([l, t]) => `<div class="fr"><span>${esc(l)}</span><div class="fb"><i style="width:${Math.max(6, Math.round((t.v / mx) * 100))}%"></i></div><b>${money(t.v)}</b></div>`).join("") : '<small style="color:var(--mut)">Aún sin ventas.</small>'}</div></div>
      <div class="card"><h3>Requiere tu atención</h3><div class="alerts">${al.map(([n, l, h]) => `<a href="${h}" class="${n ? "hot" : ""}"><b>${n}</b><span>${l}</span></a>`).join("")}</div></div></div>`;
  }

  function vResumen(user) {
    const orders = S.allOrders(), owner = user.role === "owner";
    const nuevos = orders.filter((o) => o.status === "recibido"), prod = orders.filter((o) => o.status === "produccion"), done = orders.filter((o) => o.status === "listo");
    const unassigned = orders.filter((o) => !o.assignee && o.status !== "listo");
    const myOpen = orders.filter((o) => o.assignee === user.id && o.status !== "listo").sort((a, b) => (a.due || "9").localeCompare(b.due || "9"));
    const days = lastDays(7), cnt = {}; orders.forEach((o) => { const k = new Date(o.createdAt).toISOString().slice(0, 10); cnt[k] = (cnt[k] || 0) + 1; });
    const today = new Date().toISOString().slice(0, 10);
    const stats = owner
      ? [[money(orders.reduce((a, o) => a + o.price, 0)), "Ventas registradas"], [money(orders.filter((o) => o.payStatus === "pagado").reduce((a, o) => a + o.price, 0)), "Cobrado"], [nuevos.length, "Pedidos nuevos"], [prod.length, "En producción"], [done.length, "Entregados"], [S.clients().length, "Clientes"], [S.staffUnread(), "Mensajes sin leer"]]
      : [[myOpen.length, "Mis pendientes"], [unassigned.length, "Sin asignar"], [done.filter((o) => o.assignee === user.id).length, "Entregados por mí"], [S.staffUnread(), "Mensajes sin leer"]];
    const row = (o) => `<a class="mrow2" href="#/admin/pedidos/${o.id}"><div><b>${esc(o.title)}</b><small>${esc((S.userById(o.userId) || {}).name || "—")} · ${fdate(o.createdAt)}</small></div><span class="${o.due && o.due < today && o.status !== "listo" ? "late" : ""}">${o.due ? "Entrega " + esc(o.due.slice(5)) : ""}</span></a>`;
    return `<div class="ph"><div><h2>Hola, ${esc(user.name.split(" ")[0])} 👋</h2><p>${owner ? "Así va el negocio hoy." : "Esto es lo que tienes por hacer."}</p></div><a class="btn sm" href="#/admin/pedidos">Ir a pedidos</a></div>
      ${owner ? ownerKpis() : `<div class="stats">${stats.map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("")}</div>`}
      ${owner ? ownerInsights() : ""}
      <div class="two"><div class="card"><h3>Pedidos de los últimos 7 días</h3>${bars(days.map((d) => ({ l: d.l, v: cnt[d.k] || 0 })))}</div>
        <div class="card"><h3>Actividad reciente</h3><div class="feed">${S.activity(8).map((a) => `<div><span>${dtm(a.ts)}</span> ${esc(a.text)}${a.by ? ` <small>· ${esc((S.userById(a.by) || {}).name || "")}</small>` : ""}</div>`).join("") || '<small style="color:var(--mut)">Sin actividad todavía.</small>'}</div></div></div>
      <div class="two" style="margin-top:20px"><div><h3 class="shop-h" style="margin-top:0">Mi trabajo pendiente</h3><div class="list">${myOpen.length ? myOpen.slice(0, 6).map(row).join("") : '<div class="empty">No tienes trabajo asignado.</div>'}</div></div>
        <div><h3 class="shop-h" style="margin-top:0">Sin asignar</h3><div class="list">${unassigned.length ? unassigned.slice(0, 6).map((o) => `<div class="mrow2">${row(o).replace("<a ", "<a style='flex:1' ")}<button class="btn sm" data-action="a-claim" data-id="${o.id}">Asignarme</button></div>`).join("") : '<div class="empty">Todo está asignado 🎉</div>'}</div></div></div>`;
  }

  /* ---------- Pedidos ---------- */
  function vPedidos(user, sub) {
    if (sub && S.order(sub)) return vPedido(user, S.order(sub));
    const f = sub === "mios" || sub === "sin-asignar" ? sub : "todos";
    let list = S.allOrders(); if (f === "mios") list = list.filter((o) => o.assignee === user.id); if (f === "sin-asignar") list = list.filter((o) => !o.assignee);
    const today = new Date().toISOString().slice(0, 10);
    const card = (o) => { const w = S.userById(o.assignee); return `<a class="kcard" href="#/admin/pedidos/${o.id}"><b>${esc(o.title)}</b><small>${esc((S.userById(o.userId) || {}).name || "—")}</small><div class="kmeta"><span>${fdate(o.createdAt)}</span>${o.payStatus === "pagado" ? "<span>💰 Pagado</span>" : ""}${o.due ? `<span class="${o.due < today && o.status !== "listo" ? "late" : ""}">⏱ ${esc(o.due.slice(5))}</span>` : ""}${w ? `<span class="av" title="${esc(w.name)}">${esc(ini(w.name))}</span>` : '<span class="muted">Sin asignar</span>'}</div></a>`; };
    const chip = (k, l) => `<a class="chip-f ${f === k ? "on" : ""}" href="#/admin/pedidos${k === "todos" ? "" : "/" + k}">${l}</a>`;
    return `<div class="ph"><div><h2>Pedidos</h2><p>Tablero de trabajo del equipo.</p></div></div>
      <div class="chips-f">${chip("todos", "Todos")}${chip("mios", "Míos")}${chip("sin-asignar", "Sin asignar")}</div>
      <div class="kanban">${["recibido", "produccion", "listo"].map((s) => { const l = list.filter((o) => o.status === s); return `<section class="kcol"><h3>${SL[s]} <b>${l.length}</b></h3>${l.length ? l.map(card).join("") : '<div class="kempty">Vacío</div>'}</section>`; }).join("")}</div>`;
  }

  function vPedido(user, o) {
    const c = S.userById(o.userId) || { name: "—", email: "", phone: "" };
    const msgs = S.messages(o.userId).slice(-6);
    return `<div class="ph"><div><a class="back" href="#/admin/pedidos">← Pedidos</a><h2>${esc(o.title)}</h2><p>Pedido #${esc(o.id)} · ${fdate(o.createdAt)} · ${money(o.price)}${o.kind === "pack" || o.recurring ? "/mes" : ""}</p></div><span><span class="badge ${o.status}">${SL[o.status]}</span> ${revBadge(o)}</span></div>
      <div class="two">
        <div class="stack-v">
          <div class="card"><h3>Cliente</h3><p><b>${esc(c.name)}</b>${c.company ? " · " + esc(c.company) : ""}</p><small style="color:var(--mut)">${esc(c.email)}${c.phone ? " · " + esc(c.phone) : ""}</small><div class="row" style="margin-top:12px"><a class="btn sm ghost" href="#/admin/mensajes/${c.id}">💬 Abrir chat</a></div></div>
          <div class="card"><h3>Brief del cliente</h3><p style="color:var(--mut)">${o.brief ? esc(o.brief) : "Sin brief."}</p></div>
          <div class="card f"><h3>Gestión</h3>
            <label>Estado<select data-change="a-status" data-id="${o.id}">${["recibido", "produccion", "listo"].map((s) => `<option value="${s}" ${o.status === s ? "selected" : ""}>${SL[s]}</option>`).join("")}</select></label>
            <label>Responsable<select data-change="a-assign" data-id="${o.id}"><option value="">Sin asignar</option>${S.staff().filter((u) => u.active !== false).map((u) => `<option value="${u.id}" ${o.assignee === u.id ? "selected" : ""}>${esc(u.name)}</option>`).join("")}</select></label>
            <label>Fecha de entrega<input type="date" value="${esc(o.due || "")}" data-change="a-due" data-id="${o.id}"></label>
            ${hidePay ? "" : `<label>Pago<select data-change="a-pay" data-id="${o.id}"><option value="pendiente" ${o.payStatus !== "pagado" ? "selected" : ""}>Pendiente de cobro</option><option value="pagado" ${o.payStatus === "pagado" ? "selected" : ""}>Pagado ✅</option></select></label>
            <small style="color:var(--mut)">Método elegido: ${esc(PAYL[o.payMethod] || PAYL.pendiente)} · Ref. CMP-${esc(String(o.id).slice(0, 8).toUpperCase())}</small>`}</div>
          <div class="card"><h3>Notas internas</h3><small style="color:var(--mut)">Solo las ve el equipo.</small>
            <div class="feed" style="margin:10px 0">${(o.notes || []).map((n) => `<div><span>${dtm(n.ts)}</span> <b>${esc((S.userById(n.by) || {}).name || "")}</b>: ${esc(n.text)}</div>`).join("") || '<small style="color:var(--mut)">Sin notas.</small>'}</div>
            <form class="chat-in" data-form="a-note" data-id="${o.id}" novalidate><input name="text" placeholder="Añadir nota…" autocomplete="off"><button class="btn sm" type="submit">Guardar</button><div class="msg"></div></form></div>
        </div>
        <div class="stack-v">
          <div class="card"><h3>Entregables</h3>
            <div class="list" style="margin:10px 0">${(o.files || []).map((f) => `<div class="file"><span class="ic">${/^image\//.test(f.type) ? "🖼️" : /^video\//.test(f.type) ? "🎞️" : /^audio\//.test(f.type) ? "🎵" : "📄"}</span><div><b>${esc(f.name)}</b><br><small>${(f.size / 1024).toFixed(0)} KB</small></div><button class="btn sm ghost" data-action="a-rmfile" data-id="${o.id}" data-file="${f.id}">Quitar</button></div>`).join("") || '<small style="color:var(--mut)">Aún no hay archivos.</small>'}</div>
            <label class="upl">⬆ Subir archivos (flyer, audio, video, PDF…)<input type="file" multiple data-change="a-upload" data-id="${o.id}"></label>
            <small style="color:var(--mut);display:block;margin-top:6px">${S.cloud ? "Hasta 45 MB por archivo." : "Demo: máx. 1,5 MB por archivo."}</small>
            ${o.status === "listo" ? '<div class="demo-note" style="margin-top:12px">Pedido entregado. El cliente ya puede descargar estos archivos.</div>' : `<label style="margin-top:14px">Mensaje para el cliente (opcional)<textarea id="dmsg" rows="2" placeholder="Aquí tienes tu flyer. ¡Dime si cambiamos algo!"></textarea></label><button class="btn" style="margin-top:10px;width:100%" data-action="a-deliver" data-id="${o.id}">🚀 Entregar al cliente</button>`}</div>
          <div class="card"><h3>Conversación con ${esc(c.name.split(" ")[0])}</h3>
            <div class="chat-log mini">${msgs.map((m) => `<div class="bub ${m.from === "team" ? "me" : "team"}"><small>${m.from === "team" ? esc(m.by || "Equipo") : esc(c.name)} · ${dtm(m.ts)}</small><p>${esc(m.text)}</p>${attach(m.files)}</div>`).join("") || '<small style="color:var(--mut)">Sin mensajes.</small>'}</div>
            <form class="chat-in" data-form="a-msg" data-user="${c.id}" data-order="${o.id}" novalidate><input name="text" placeholder="Escribir al cliente…" autocomplete="off"><button class="btn sm" type="submit">Enviar</button><div class="msg"></div></form></div>
        </div></div>`;
  }

  /* ---------- Chat con clientes ---------- */
  const TPL = ["Tu pedido ya está en producción 🎨", "¿Puedes darnos más detalles o referencias?", "Te lo enviamos hoy mismo ✅", "¿Te gustaría cambiar algo?"];
  function vMensajes(user, sub) {
    const th = S.threads(), cur = sub && S.userById(sub) ? sub : (th[0] && th[0].userId);
    if (cur) S.markReadStaff(cur);
    const c = cur && S.userById(cur), msgs = cur ? S.messages(cur) : [];
    return `<div class="ph"><div><h2>Chat con clientes</h2><p>Habla con tus compradores y envíales los trabajos.</p></div></div>
      <div class="inbox"><div class="threads">${th.length ? th.map((t) => { const u = S.userById(t.userId); return `<a class="thread ${t.userId === cur ? "on" : ""}" href="#/admin/mensajes/${t.userId}"><span class="av">${esc(ini(u.name))}</span><div><b>${esc(u.name)}</b><small>${esc(t.last.text || (t.last.files && t.last.files.length ? "📎 Archivo" : ""))}</small></div>${t.userId !== cur && t.unread ? `<span class="cnt">${t.unread}</span>` : ""}</a>`; }).join("") : '<div class="empty" style="margin:12px">Aún no hay conversaciones.</div>'}</div>
      <div class="chat">${c ? `<div class="chat-head"><div><b>${esc(c.name)}</b><small>${esc(c.company || c.email)}</small></div><a class="btn sm ghost" href="#/admin/clientes/${c.id}">Ver cliente</a></div>
        <div class="chat-log" id="chatlog">${(() => { const last = {}; msgs.forEach((m, i) => { if (m.from === "team" && m.orderId && m.files && m.files.length) last[m.orderId] = i; }); return msgs.map((m, i) => `<div class="bub ${m.from === "team" ? "me" : "team"}"><small>${m.from === "team" ? esc(m.by || "Equipo") : esc(c.name)} · ${dtm(m.ts)}</small><p>${esc(m.text)}</p>${attach(m.files)}${m.orderId && last[m.orderId] === i ? revBadge(S.order(m.orderId)) : ""}</div>`).join(""); })()}</div>
        <div class="tpls">${TPL.map((t) => `<button type="button" class="tpl" data-action="a-tpl" data-text="${esc(t)}">${esc(t)}</button>`).join("")}</div>
        <form class="chat-in" data-form="a-msg" data-user="${c.id}" novalidate><label class="clip" title="Adjuntar archivo">📎<input type="file" name="file"></label><input name="text" placeholder="Escribe un mensaje o adjunta un flyer…" autocomplete="off"><button class="btn sm" type="submit">Enviar</button><div class="msg"></div></form>
        ${(() => { const open = S.allOrders().filter((o) => o.userId === c.id && (o.status !== "listo" || o.review === "cambios")); return can(me(), "pedidos") ? `<details class="deliver"><summary>📦 Entregar un trabajo a ${esc(c.name.split(" ")[0])}</summary>${open.length ? `<form class="f" data-form="a-chatdeliver" data-user="${c.id}" novalidate><label>Pedido<select name="order">${open.map((o) => `<option value="${o.id}">${esc(o.title)}</option>`).join("")}</select></label><label>Archivos terminados (flyer, video, audio, PDF…)<input type="file" name="files" multiple></label><label>Mensaje (opcional)<textarea name="text" rows="2" placeholder="Aquí tienes tu diseño. ¿Lo apruebas o cambiamos algo?"></textarea></label><button class="btn sm" type="submit">Enviar entrega para verificación</button><div class="msg" role="status"></div></form>` : '<p class="muted" style="padding:8px">Este cliente no tiene pedidos pendientes de entregar.</p>'}</details>` : ""; })()}` : '<div class="empty" style="margin:20px">Selecciona una conversación.</div>'}</div></div>`;
  }

  /* ---------- Chat del equipo ---------- */
  const chName = (ch, uid) => ch === "general" ? "# General" : "💬 " + ((S.userById(ch.split(":").filter((x) => x !== "dm" && x !== uid)[0]) || {}).name || "?");
  function vChat(user, sub) {
    const chs = S.channels(user.id), cur = sub && chs.includes(sub) ? sub : "general";
    S.teamSeen(user.id, cur);
    const msgs = S.teamMsgs(cur);
    return `<div class="ph"><div><h2>Chat del equipo</h2><p>Comunicación interna entre trabajadores. Los clientes no ven esto.</p></div></div>
      <div class="inbox"><div class="threads">${chs.map((ch) => { const n = ch === cur ? 0 : S.teamUnread(user.id, ch); return `<a class="thread ${ch === cur ? "on" : ""}" href="#/admin/chat/${ch}"><span class="av">${ch === "general" ? "#" : esc(ini(chName(ch, user.id).slice(3)))}</span><div><b>${esc(chName(ch, user.id))}</b></div>${n ? `<span class="cnt">${n}</span>` : ""}</a>`; }).join("")}</div>
      <div class="chat"><div class="chat-head"><div><b>${esc(chName(cur, user.id))}</b></div></div>
        <div class="chat-log" id="chatlog">${msgs.length ? msgs.map((m) => { const u = S.userById(m.from) || { name: "?" }; return `<div class="bub ${m.from === user.id ? "me" : "team"}"><small>${esc(u.name)} · ${dtm(m.ts)}</small><p>${esc(m.text)}</p>${attach(m.files)}</div>`; }).join("") : '<div class="empty" style="margin:20px">Aún no hay mensajes. Rompe el hielo 👋</div>'}</div>
        <form class="chat-in" data-form="a-team" data-ch="${esc(cur)}" novalidate><label class="clip" title="Adjuntar archivo">📎<input type="file" name="file"></label><input name="text" placeholder="Mensaje al equipo…" autocomplete="off"><button class="btn sm" type="submit">Enviar</button><div class="msg"></div></form></div></div>`;
  }

  /* ---------- Clientes ---------- */
  function vClientes(user, sub) {
    const cl = S.clients(), orders = S.allOrders(), sum = (id) => orders.filter((o) => o.userId === id);
    if (sub && S.userById(sub)) {
      const c = S.userById(sub), os = sum(c.id);
      return `<div class="ph"><div><a class="back" href="#/admin/clientes">← Clientes</a><h2>${esc(c.name)}</h2><p>${esc(c.company || "")} ${esc(c.email)} ${c.phone ? "· " + esc(c.phone) : ""}</p></div><a class="btn sm" href="#/admin/mensajes/${c.id}">💬 Abrir chat</a></div>
        <div class="stats"><div class="stat"><b>${os.length}</b><span>Pedidos</span></div><div class="stat"><b>${money(os.reduce((a, o) => a + o.price, 0))}</b><span>Total comprado</span></div><div class="stat"><b>${fdate(c.createdAt)}</b><span>Cliente desde</span></div></div>
        <div class="list">${os.length ? os.map((o) => `<a class="mrow2" href="#/admin/pedidos/${o.id}"><div><b>${esc(o.title)}</b><small>${fdate(o.createdAt)} · ${money(o.price)}</small></div><span class="badge ${o.status}">${SL[o.status]}</span></a>`).join("") : '<div class="empty">Sin pedidos.</div>'}</div>`;
    }
    const now = Date.now(), seg = (c) => { const n = sum(c.id).length; return [n ? "buyers" : "nobuyers", c.createdAt >= now - 7 * 864e5 ? "new" : ""].join(" "); };
    const cnt = { all: cl.length, buyers: cl.filter((c) => sum(c.id).length).length, nobuyers: cl.filter((c) => !sum(c.id).length).length, new: cl.filter((c) => c.createdAt >= now - 7 * 864e5).length };
    const chip = (k, l) => `<button type="button" class="chip-f ${k === "all" ? "on" : ""}" data-action="a-cseg" data-seg="${k}">${l} <b>${cnt[k]}</b></button>`;
    return `<div class="ph"><div><h2>Clientes</h2><p>${cl.length} registrados · cada uno con su historial.</p></div><div class="row"><a class="btn sm ghost" href="#/admin/difusiones">📣 Enviar difusión</a><button class="btn sm" data-action="a-cexport">⬇ Exportar CSV</button></div></div>
      <div class="toolbar"><input type="search" class="tsearch" data-afilter="clientes" placeholder="🔍 Buscar por nombre, email, empresa o teléfono…" aria-label="Buscar clientes"><div class="chips-f">${chip("all", "Todos")}${chip("buyers", "Con compras")}${chip("nobuyers", "Sin comprar")}${chip("new", "Nuevos (7 días)")}</div></div>
      <div class="tbl t5" id="ctable"><div class="tr th"><span>Cliente</span><span>Email</span><span>Pedidos</span><span>Total</span><span>Desde</span></div>
      ${cl.length ? cl.map((c) => { const os = sum(c.id); return `<a class="tr crow" data-seg="${seg(c)}" data-q="${esc([c.name, c.email, c.company, c.phone].join(" ").toLowerCase())}" href="#/admin/clientes/${c.id}"><span><b>${esc(c.name)}</b>${c.company ? `<br><small style="color:var(--mut)">${esc(c.company)}</small>` : ""}</span><span>${esc(c.email)}</span><span>${os.length}</span><span>${money(os.reduce((a, o) => a + o.price, 0))}</span><span>${fdate(c.createdAt)}</span></a>`; }).join("") : '<div class="tr"><span style="grid-column:1/-1;color:var(--mut)">Aún no hay clientes. Se registran desde la web.</span></div>'}
      <div class="tr none" hidden><span style="grid-column:1/-1;color:var(--mut)">Ningún cliente coincide con el filtro.</span></div></div>`;
  }

  /* ---------- Equipo (superadmin) ---------- */
  const permChecks = (sel, name) => PERMS.map(([k, ic, l]) => `<label class="chk"><input type="checkbox" name="${name || "perm"}" value="${k}" ${sel.includes(k) ? "checked" : ""}> ${ic} ${l}</label>`).join("");
  const svcChecks = (sel) => `<div class="svcmode"><label class="chk"><input type="radio" name="svcmode" value="all" ${!sel ? "checked" : ""}> Todos los servicios</label><label class="chk"><input type="radio" name="svcmode" value="some" ${sel ? "checked" : ""}> Solo estos:</label></div><div class="svcgrid">${D.services.map((x) => `<label class="chk"><input type="checkbox" name="svc" value="${esc(x.id)}" ${sel && sel.includes(x.id) ? "checked" : ""}> ${esc(x.title)}</label>`).join("")}</div>`;
  function vEquipo() {
    const orders = S.allOrders();
    const member = (u) => { const mine = orders.filter((o) => o.assignee === u.id), owner = u.role === "owner";
      return `<div class="order"><div class="top"><div class="who2"><span class="av lg">${esc(ini(u.name))}</span><div><h3>${esc(u.name || u.email)}</h3><small>${esc(u.email)}</small></div></div><span class="badge ${owner ? "listo" : "produccion"}">${ROLE[u.role]}</span></div>
        <small>${mine.filter((o) => o.status !== "listo").length} en curso · ${mine.filter((o) => o.status === "listo").length} entregados ${u.active === false ? "· <b>Desactivado</b>" : ""} ${S.cloud && !S.staffAccepted(u.id) ? "· <b>Invitación enviada, pendiente de aceptar</b>" : ""}</small>
        ${owner ? '<small style="display:block;margin-top:6px">Acceso total.</small>' : `<div class="permchips">${PERMS.filter((p) => (u.perms || []).includes(p[0])).map((p) => `<span class="pchip">${p[1]} ${p[2]}</span>`).join("") || '<small>Sin permisos asignados.</small>'}<span class="pchip">🧰 ${u.svcs ? u.svcs.length + " servicio(s)" : "Todos los servicios"}</span></div>
        <details class="acc"><summary class="btn sm ghost">Editar acceso</summary><form class="f" data-form="a-access" data-id="${u.id}" novalidate>
          <label>Rol<select name="role"><option value="worker" ${u.role === "worker" ? "selected" : ""}>Trabajador</option><option value="admin" ${u.role === "admin" ? "selected" : ""}>Administrador</option></select></label>
          <div class="permgrid">${permChecks(u.perms || [])}</div>${svcChecks(u.svcs)}<button class="btn sm" type="submit">Guardar acceso</button><div class="msg" role="status"></div></form></details>
        <div class="row"><button class="btn sm ghost" data-action="a-toggle-staff" data-id="${u.id}">${u.active === false ? "Reactivar" : "Desactivar"}</button></div>`}</div>`; };
    return `<div class="ph"><div><h2>Equipo</h2><p>Crea trabajadores y administradores y elige a qué puede acceder cada uno.</p></div></div>
      <div class="two"><div class="list">${S.staff().map(member).join("")}</div>
        <div class="stack-v"><form class="f card" data-form="a-addstaff" novalidate><h3>${S.cloud ? "Invitar a un miembro" : "Añadir miembro"}</h3>
          <label>Nombre<input name="name" required></label><label>Email<input name="email" type="email" required></label>
          ${S.cloud ? "" : '<label>Contraseña inicial (mín. 8)<input name="password" type="password" autocomplete="new-password" required></label>'}
          <label>Rol<select name="role" data-change="a-roledef"><option value="worker">Trabajador</option><option value="admin">Administrador</option><option value="owner">Superadmin (acceso total)</option></select></label>
          <div id="newperms"><b style="font-size:.85rem">¿Qué puede ver y hacer?</b><div class="permgrid">${permChecks(DEFP.worker)}</div><b style="font-size:.85rem">Servicios que puede ver</b>${svcChecks(null)}</div>
          <button class="btn" type="submit">${S.cloud ? "Enviar invitación por correo" : "Crear acceso"}</button><div class="msg" role="status"></div>
          <small style="color:var(--mut)">${S.cloud ? "Le llegará un correo con un enlace. Al abrirlo confirma que es su email y crea su propia contraseña. Los permisos los puedes cambiar cuando quieras." : "Entra desde «Acceso equipo» (pie de la web) con ese email y la contraseña inicial."}</small></form>
          ${S.cloud && S.invites().length ? `<div class="card"><h3>Invitaciones sin enviar</h3><p class="muted">No se pudo enviar el correo. Pásales este código: entran en «Acceso equipo» → «Primer acceso o invitación».</p><div class="list" style="margin-top:10px">${S.invites().map((i) => `<div class="file"><div><b>${esc(i.email)}</b><br><small>${ROLE[i.role]} · código: <code>${esc(i.code)}</code></small></div></div>`).join("")}</div></div>` : ""}</div></div>`;
  }

  /* ---------- Agenda (videollamadas) ---------- */
  const WD = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  function vAgenda(user) {
    const h = S.myHost(), bks = S.bookings().filter((b) => b.status === "confirmada" && new Date(b.end) > new Date() && (user.role === "owner" || b.hostId === user.id));
    const tzs = [...new Set([h ? h.tz : Intl.DateTimeFormat().resolvedOptions().timeZone].concat(TZS))];
    const head = `<div class="ph"><div><h2>Agenda</h2><p>Define cuándo atiendes videollamadas de 20 minutos. Tus clientes las reservan desde su panel y desde la portada.</p></div></div>`;
    if (!S.cloud) return head + '<div class="card"><p>La agenda funciona con el servidor real (Supabase).</p></div>';
    const list = bks.length ? bks.map((b) => { const cl = S.userById(b.userId) || { name: "Cliente" }, hs = S.userById(b.hostId) || { name: "?" };
      return `<div class="file"><span class="ic">📹</span><div><b>${esc(cl.name)}</b>${user.role === "owner" ? ` con <b>${esc(hs.name.split(" ")[0])}</b>` : ""}<br><small>${new Date(b.start).toLocaleString("es", { dateStyle: "full", timeStyle: "short" })} · 20 min${b.topic ? " · " + esc(b.topic) : ""}</small></div>
        <div class="row"><a class="btn sm" target="_blank" rel="noopener" href="${esc(b.room)}">Unirse</a><a class="btn sm ghost" target="_blank" rel="noopener" href="${esc(gcal(b, cl.name))}">Google Calendar</a><button class="btn sm ghost" data-action="a-bkcancel" data-id="${esc(b.id)}">Cancelar</button></div></div>`; }).join("") : '<p class="muted">No hay videollamadas reservadas.</p>';
    return head + `<div class="two" style="align-items:start"><div class="stack-v">
      <form class="f card" data-form="a-host" novalidate><h3>Mi disponibilidad</h3>
        <label class="chk"><input type="checkbox" name="enabled" ${!h || h.enabled ? "checked" : ""}> Aceptar reservas</label>
        <label>Título que ve el cliente<input name="title" maxlength="60" value="${esc(h ? h.title : "Consultas")}"></label>
        <label>Zona horaria de tus horarios<select name="tz">${tzs.map((z) => `<option ${h && h.tz === z || (!h && z === tzs[0]) ? "selected" : ""}>${esc(z)}</option>`).join("")}</select></label>
        <label>Tu sala de videollamada fija (opcional: Meet, Zoom…)<input name="room" placeholder="https://meet.google.com/…" value="${esc(h ? h.room : "")}"></label>
        <small class="muted">Si la dejas vacía, cada reserva crea una sala privada de Jitsi (gratis, sin cuenta).</small>
        <button class="btn" type="submit">Guardar</button><div class="msg" role="status"></div></form>
      <div class="card"><h3>Horarios semanales</h3>${h && h.slots.length ? h.slots.map((x) => `<div class="tr2"><span>${WD[x.weekday]} · ${esc(x.start)}–${esc(x.end)}</span><button class="btn sm ghost" data-action="a-avdel" data-id="${esc(x.id)}">Quitar</button></div>`).join("") : '<p class="muted">Aún no has añadido horarios.</p>'}
        <form class="f" data-form="a-avail" novalidate style="margin-top:12px"><div class="row"><label style="flex:1">Día<select name="weekday">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<option value="${d}">${WD[d]}</option>`).join("")}</select></label><label style="flex:1">Desde<input type="time" name="start" value="10:00"></label><label style="flex:1">Hasta<input type="time" name="end" value="13:00"></label></div>
        <button class="btn sm" type="submit">Añadir horario</button><div class="msg" role="status"></div></form></div></div>
      <div class="card"><h3>Próximas videollamadas</h3><div class="list">${list}</div></div></div>`;
  }

  /* ---------- Estadísticas (superadmin) ---------- */
  function vStats() {
    const orders = S.allOrders(), done = orders.filter((o) => o.status === "listo"), rev = orders.reduce((a, o) => a + o.price, 0), paidSum = orders.filter((o) => o.payStatus === "pagado").reduce((a, o) => a + o.price, 0);
    const avg = done.length ? done.reduce((a, o) => a + ((o.deliveredAt || o.updatedAt) - o.createdAt) / 864e5, 0) / done.length : 0;
    const days = lastDays(14), cnt = {}; orders.forEach((o) => { const k = new Date(o.createdAt).toISOString().slice(0, 10); cnt[k] = (cnt[k] || 0) + 1; });
    const bySvc = D.services.map((s) => ({ l: s.title.split(" ")[0], v: orders.filter((o) => o.refId === s.id).reduce((a, o) => a + o.price, 0) }));
    const cntSvc = D.services.map((s) => ({ l: s.title.split(" ")[0], v: orders.filter((o) => o.refId === s.id).length }));
    return `<div class="ph"><div><h2>Estadísticas</h2><p>Rendimiento del negocio y del equipo.</p></div></div>
      <div class="stats"><div class="stat"><b>${money(rev)}</b><span>Ventas registradas</span></div><div class="stat"><b>${money(paidSum)}</b><span>Cobrado</span></div><div class="stat"><b>${money(rev - paidSum)}</b><span>Pendiente de cobro</span></div><div class="stat"><b>${orders.length ? money(Math.round(rev / orders.length)) : money(0)}</b><span>Ticket medio</span></div><div class="stat"><b>${done.length}</b><span>Entregados</span></div><div class="stat"><b>${avg ? avg.toFixed(1) + " d" : "—"}</b><span>Tiempo medio de entrega</span></div><div class="stat"><b>${orders.length ? Math.round((done.length / orders.length) * 100) : 0}%</b><span>Tasa de entrega</span></div><div class="stat"><b>${S.clients().length}</b><span>Clientes</span></div></div>
      <div class="two"><div class="card"><h3>Pedidos · últimos 14 días</h3>${bars(days.map((d) => ({ l: d.l, v: cnt[d.k] || 0 })))}</div><div class="card"><h3>Ventas por servicio</h3>${bars(bySvc, money)}</div></div>
      <div class="two" style="margin-top:20px"><div class="card"><h3>Pedidos por servicio</h3>${bars(cntSvc)}</div>
      <div class="tbl t4" style="align-self:start"><div class="tr th"><span>Trabajador</span><span>Asignados</span><span>En curso</span><span>Entregados</span></div>${S.staff().map((u) => { const m = orders.filter((o) => o.assignee === u.id); return `<div class="tr"><span><b>${esc(u.name)}</b></span><span>${m.length}</span><span>${m.filter((o) => o.status !== "listo").length}</span><span>${m.filter((o) => o.status === "listo").length}</span></div>`; }).join("")}</div></div>
      <p style="color:var(--mut);margin-top:16px;font-size:.85rem">Importes = suma de pedidos registrados. Aún no hay cobros reales (pasarela pendiente).</p>`;
  }

  /* ---------- Contenido y catálogo (superadmin) ---------- */
  function vContenido() {
    const port = S.portfolio();
    return `<div class="ph"><div><h2>Contenido y catálogo</h2><p>Edita lo que ven tus clientes en la web.</p></div></div>
      <h3 class="shop-h" style="margin-top:0">🖼️ Muestras de la portada</h3>
      <div class="two"><form class="f card" data-form="a-portfolio" novalidate><h3>Añadir muestra</h3>
        <label>Título<input name="title" required></label>
        <label>Servicio<select name="tag">${D.services.map((s) => `<option>${esc(s.title)}</option>`).join("")}</select></label>
        <label>Subir imagen o video<input type="file" name="file" accept="image/*,video/*"></label>
        <label>…o pegar enlace (https://…) a imagen o video<input name="url" placeholder="https://"></label>
        <small style="color:var(--mut)">${S.cloud ? "JPG, PNG, WEBP, GIF, MP4 o WEBM, hasta 45 MB." : "Demo: archivos de hasta 3 MB."}</small>
        <button class="btn" type="submit">Añadir a la portada</button><div class="msg" role="status"></div></form>
        <div class="gal">${port.length ? port.map((p) => `<div class="gitem">${p.type === "video" ? `<video src="${esc(p.src)}" muted playsinline preload="metadata"></video>` : `<img src="${esc(p.src)}" alt="${esc(p.title)}">`}<div><b>${esc(p.title)}</b><small>${esc(p.tag)}</small></div><button class="btn sm ghost" data-action="a-del-port" data-id="${p.id}">Eliminar</button></div>`).join("") : '<div class="empty">Aún no hay muestras. Aparecerán en la portada como «Nuestro trabajo».</div>'}</div></div>
      <h3 class="shop-h">🛍️ Servicios</h3>
      <p style="color:var(--mut);margin:-6px 0 14px">Cada servicio tiene varias <b>opciones</b> con su precio. El «desde» de la web es la opción más barata. La animación de la tarjeta se mantiene encima del fondo que subas.</p>
      <div class="svc-grid wide">${D.services.map((s) => `<form class="f card svc-edit" data-form="a-service" data-id="${s.id}" novalidate><h3>${esc(s.title)}</h3>
        <label>Frase<input name="tagline" value="${esc(s.tagline)}"></label>
        <label>Plazo de entrega<input name="delivery" value="${esc(s.delivery)}"></label>
        <label>Resumen en la tarjeta (uno por línea)<textarea name="includes" rows="3">${esc(s.includes.join("\n"))}</textarea></label>
        <h4>Opciones y precios (${C.CURRENCY})</h4><div class="tiers-edit">${(s.tiers || []).map(tierRow).join("")}</div>
        <button type="button" class="btn sm ghost" data-action="a-addtier">+ Añadir opción</button>
        <h4>Fondo de la tarjeta</h4>
        ${s.media && s.media.src ? `<div class="mprev">${s.media.type === "video" ? `<video src="${esc(s.media.src)}" muted playsinline preload="metadata"></video>` : `<img src="${esc(s.media.src)}" alt="">`}<label class="chk"><input type="checkbox" name="mremove"> Quitar el fondo actual</label></div>` : '<small style="color:var(--mut)">Ahora usa solo la animación.</small>'}
        <label>Subir imagen o video de fondo<input type="file" name="mfile" accept="image/*,video/*"></label>
        <label>…o pegar enlace (https://…)<input name="murl" placeholder="https://"></label>
        <button class="btn sm" type="submit">Guardar</button><div class="msg"></div></form>`).join("")}</div>
      <h3 class="shop-h">🎧 Muestras de los servicios</h3>
      <p style="color:var(--mut);margin:-6px 0 14px">Lo que ven tus clientes al pulsar «Muestra». Cambia el título, la nota, la imagen, los audios o el texto de locución de ejemplo.</p>
      <div class="svc-grid wide">${D.services.map((s) => { const sm = (D.samples || {})[s.id] || {}; return `<form class="f card svc-edit" data-form="a-sample" data-id="${s.id}" novalidate><h3>${esc(s.title)}</h3>
        <label>Título de la muestra<input name="title" maxlength="120" value="${esc(sm.title || "")}"></label>
        <label>Nota bajo la muestra<textarea name="note" rows="2" maxlength="400">${esc(sm.note || "")}</textarea></label>
        ${sm.img ? `<div class="mprev"><img src="${esc(sm.img)}" alt=""></div>` : ""}
        <label>Cambiar imagen (subir)<input type="file" name="ifile" accept="image/*"></label>
        <label>…o pegar enlace (https://…)<input name="iurl" placeholder="https://"></label>
        <h4>Audios</h4><div class="aud-edit">${(sm.audios || []).map((x) => `<div class="aud-row" data-src="${esc(x.src)}"><input class="a-t" value="${esc(x.t)}" maxlength="80" aria-label="Título del audio"><audio controls preload="none" src="${esc(x.src)}"></audio><label class="chk"><input type="checkbox" class="a-rm"> Quitar este audio</label></div>`).join("") || '<small style="color:var(--mut)">Sin audios.</small>'}</div>
        <label>Añadir audio · título<input name="newt" maxlength="80" placeholder="Ej.: Spot para peluquería"></label>
        <label>Subir audio (MP3, WAV, M4A…)<input type="file" name="afile" accept="audio/*"></label>
        <label>…o pegar enlace (https://…)<input name="aurl" placeholder="https://"></label>
        <label>Texto de locución de ejemplo (lo lee la voz del navegador; déjalo vacío para quitarlo)<textarea name="tts" rows="2" maxlength="600">${esc(sm.tts || "")}</textarea></label>
        <div class="row"><button class="btn sm" type="submit">Guardar muestra</button><button type="button" class="btn sm ghost" data-action="a-sample-reset" data-id="${s.id}">Restaurar original</button></div><div class="msg"></div></form>`; }).join("")}</div>
      <h3 class="shop-h">📦 Packs mensuales</h3>
      <div class="svc-grid">${D.packs.map((p) => `<form class="f card" data-form="a-pack" data-id="${p.id}" novalidate><h3>${esc(p.title)}</h3><label>Precio al mes (${C.CURRENCY})<input name="price" type="number" min="0" step="1" value="${p.price}"></label><button class="btn sm" type="submit">Guardar</button><div class="msg"></div></form>`).join("")}</div>
      <h3 class="shop-h">📰 Novedades</h3>
      <div class="two"><form class="f card" data-form="a-news" novalidate><h3>Publicar novedad</h3><label>Etiqueta<select name="tag"><option>Novedad</option><option>Formación</option><option>Servicio</option><option>Promo</option></select></label><label>Título<input name="title" required></label><label>Texto<textarea name="body" rows="3" required></textarea></label><button class="btn" type="submit">Publicar</button><div class="msg"></div></form>
        <div class="list">${D.news.map((n) => `<div class="file"><div><b>${esc(n.title)}</b><br><small>${esc(n.tag)} · ${fdate(n.date)}${n.example ? " · ejemplo" : ""}</small></div><button class="btn sm ghost" data-action="a-del-news" data-id="${n.id}">Eliminar</button></div>`).join("")}</div></div>
      <h3 class="shop-h">🎓 Cursos</h3>
      <div class="two"><form class="f card" data-form="a-course" novalidate><h3>Nuevo curso</h3><label>Título<input name="title" required></label><label>Descripción<input name="desc"></label><label>Nivel<select name="level"><option>Básico</option><option>Intermedio</option><option>Avanzado</option></select></label>
        <label>Clases (una por línea: título | minutos | resumen)<textarea name="lessons" rows="4" placeholder="Introducción | 8 | Qué vas a aprender"></textarea></label><button class="btn" type="submit">Crear curso</button><div class="msg"></div></form>
        <div class="list">${D.courses.map((c) => `<div class="file"><div><b>${esc(c.title)}</b><br><small>${c.lessons.length} clases · ${esc(c.level)}${c.example ? " · ejemplo" : ""}</small></div><button class="btn sm ghost" data-action="a-del-course" data-id="${c.id}">Eliminar</button></div>`).join("")}</div></div>`;
  }

  /* ---------- Ajustes y conexiones (superadmin) ---------- */
  const AUTO = { url: null };
  function vAjustes() {
    if (S.cloud && AUTO.url === null) { AUTO.url = ""; S.getAutomationUrl().then((u) => { AUTO.url = u; route(true); }); }
    const st = (ok, t) => `<span class="badge ${ok ? "listo" : "recibido"}">${ok ? "Conectado" : t || "Pendiente"}</span>`;
    const demos = S._db().users.some((u) => u.demo);
    return `<div class="ph"><div><h2>Ajustes y conexiones</h2><p>Estado de las integraciones del negocio.</p></div></div>
      <div class="list">
        <div class="file"><span class="ic">🔗</span><div><b>GoHighLevel · webhook</b><br><small>Recibe leads, registros, pedidos, mensajes y llamadas (js/config.js → WEBHOOK_URL)</small></div>${st(!!C.WEBHOOK_URL)}</div>
        <div class="file"><span class="ic">🤖</span><div><b>GoHighLevel · Studio IA (chat widget)</b><br><small>CHAT_WIDGET_ID en js/config.js</small></div>${st(!!C.CHAT_WIDGET_ID)}</div>
        <div class="file"><span class="ic">🌐</span><div><b>Hosting · Vercel</b><br><small>Despliegue automático desde GitHub. Dominio propio pendiente.</small></div>${st(true)}</div>
        <div class="file"><span class="ic">🗄️</span><div><b>Base de datos y cuentas</b><br><small>${S.cloud ? "Supabase (Fráncfort): cuentas, pedidos, chats y archivos reales." : "Ahora en el navegador (demo). Siguiente paso: servidor real (Supabase)."}</small></div>${S.cloud ? st(true) : st(false, "Demo")}</div>
        <div class="file"><span class="ic">💳</span><div><b>Pasarela de pago</b><br><small>Pendiente de elegir proveedor.</small></div>${st(false)}</div>
      </div>
      <h3 class="shop-h">⚡ Automatizaciones del servidor → GoHighLevel</h3>
      ${S.cloud ? `<form class="f card" data-form="a-autourl" novalidate style="max-width:680px"><p class="muted">Pega aquí la URL del <b>Inbound Webhook</b> de un workflow de GHL. El servidor le enviará solo, sin que nadie tenga la web abierta: <code>pedido_en_produccion</code>, <code>pedido_entregado</code>, <code>pedido_pagado</code>, <code>pedido_revision</code>, <code>pago_pendiente</code> (a los 2 días, una vez), <code>marca_blanca_estado</code> y <code>cuota_marca_proxima</code>. Cada evento lleva email, nombre, teléfono, servicio y precio.</p>
        <label>URL del Inbound Webhook (https://services.leadconnectorhq.com/hooks/…)<input name="url" maxlength="300" placeholder="https://services.leadconnectorhq.com/hooks/..." value="${esc(AUTO.url || "")}"></label>
        <button class="btn sm" type="submit">Guardar</button><div class="msg" role="status"></div><small style="color:var(--mut)">Déjala vacía para desactivarlas. Solo se aceptan direcciones de GoHighLevel.</small></form>` : '<div class="card"><p>Disponible con el servidor real.</p></div>'}
      <h3 class="shop-h">🏦 Pago por transferencia</h3>
      <form class="f card" data-form="a-payinfo" novalidate style="max-width:560px">${(() => { const i = S.paymentInfo(); return `<label>Titular<input name="holder" value="${esc(i.holder || "")}" maxlength="120"></label><label>Banco<input name="bank" value="${esc(i.bank || "")}" maxlength="120"></label><label>IBAN o número de cuenta<input name="iban" value="${esc(i.iban || "")}" maxlength="60"></label><label>Nota para el cliente (opcional)<textarea name="note" rows="2" maxlength="300">${esc(i.note || "")}</textarea></label>`; })()}
        <button class="btn sm" type="submit">Guardar datos de pago</button><div class="msg"></div><small style="color:var(--mut)">Los verán los clientes cuando elijan pagar por transferencia.</small></form>
      <h3 class="shop-h">Datos</h3>
      <div class="card"><p style="color:var(--mut);margin-bottom:14px">${S.cloud ? "Tus datos están en Supabase. Aquí puedes exportar una copia de lo que ves." : "Todo está guardado solo en este navegador. Exporta una copia si quieres conservarlo."}</p>
        <div class="row">${S.cloud ? "" : demos ? '<button class="btn ghost" data-action="a-clear-demo">Borrar datos de ejemplo</button>' : '<button class="btn" data-action="a-seed">Cargar datos de ejemplo</button>'}<button class="btn ghost" data-action="a-export">⬇ Exportar copia (JSON)</button>${S.cloud ? "" : '<button class="btn ghost" data-action="a-reset">Borrar todo y reiniciar</button>'}</div></div>`;
  }


  /* ---------- Revendedores (marca blanca) ---------- */
  function vRevendedores() {
    const R = S.allResellers(), base = location.origin + location.pathname;
    const st = { pending: ["recibido", "Pendiente"], approved: ["listo", "Aprobada"], rejected: ["produccion", "Rechazada"] };
    return `<div class="ph"><div><h2>Revendedores · marca blanca</h2><p>Clientes que venden tus servicios con su propia marca y dominio. Cobran un margen de cada pedido pagado de sus clientes.</p></div></div>
      ${S.cloud ? "" : '<div class="card"><p>La marca blanca funciona con el servidor real (Supabase).</p></div>'}
      <div class="stats"><div class="stat"><b>${R.length}</b><span>Solicitudes</span></div><div class="stat"><b>${R.filter((r) => r.status === "pending").length}</b><span>Por revisar</span></div><div class="stat"><b>${R.filter((r) => r.status === "approved" && r.active).length}</b><span>Tiendas activas</span></div><div class="stat"><b>${R.reduce((t, r) => t + r.customers, 0)}</b><span>Clientes de revendedores</span></div></div>
      <div class="list">${R.length ? R.map((r) => `<div class="file"><span class="ic">🏷️</span><div><b>${esc(r.brand)}</b> <span class="badge ${st[r.status][0]}">${st[r.status][1]}${r.status === "approved" && !r.active ? " · en pausa" : ""}</span><br><small>${esc(r.name)} · ${esc(r.email)}</small><br><small>Tienda: <code>${esc(base)}?r=${esc(r.slug)}</code> · ${r.customers} clientes · margen ${r.margin}%</small>${r.domain ? `<br><small>🌐 Dominio: <code>${esc(r.domain)}</code> — añádelo en Vercel (Settings → Domains) o pídeselo a Claude</small>` : ""}</div>
        <div class="row">${r.status !== "approved" ? `<button class="btn sm" data-action="a-resset" data-id="${esc(r.id)}" data-v="approved">Aprobar</button>` : ""}${r.status === "pending" ? `<button class="btn sm ghost" data-action="a-resset" data-id="${esc(r.id)}" data-v="rejected">Rechazar</button>` : ""}${r.status === "approved" ? `<button class="btn sm ghost" data-action="a-resset" data-id="${esc(r.id)}" data-v="${r.active ? "pause" : "resume"}">${r.active ? "Pausar" : "Reactivar"}</button><button class="btn sm ghost" data-action="a-resmargin" data-id="${esc(r.id)}" data-m="${r.margin}">Margen</button>` : ""}</div></div>`).join("") : '<div class="card"><p class="muted">Aún no hay solicitudes. Los clientes la envían desde su panel → Marca blanca.</p></div>'}</div>`;
  }

  /* ---------- Afiliados ---------- */
  function vAfiliados() {
    const cfg = S.affiliateCfg(), A = S.allAffiliates(), C2 = S.allCommissions();
    const pend = C2.filter((c) => c.status === "pending").reduce((t, c) => t + c.amount, 0), paid = C2.filter((c) => c.status === "paid").reduce((t, c) => t + c.amount, 0);
    const stl = { pending: "Pendiente", paid: "Pagada", void: "Anulada" };
    return `<div class="ph"><div><h2>Afiliados</h2><p>Clientes que recomiendan tu estudio y cobran comisión por cada venta de sus referidos.</p></div></div>
      ${S.cloud ? "" : '<div class="card"><p>El programa de afiliados funciona con el servidor real (Supabase).</p></div>'}
      <div class="stats"><div class="stat"><b>${A.length}</b><span>Afiliados</span></div><div class="stat"><b>${A.reduce((t, a) => t + a.refs, 0)}</b><span>Referidos</span></div><div class="stat"><b>${money(pend)}</b><span>Comisiones por pagar</span></div><div class="stat"><b>${money(paid)}</b><span>Comisiones pagadas</span></div></div>
      <div class="two"><form class="f card" data-form="a-affcfg" novalidate><h3>Condiciones del programa</h3>
        <label>Comisión general (%)<input name="rate" type="number" min="0" max="50" step="1" value="${esc(cfg.rate)}"></label>
        <label>Condiciones extra (se muestran en la página pública)<textarea name="terms" rows="3" maxlength="400">${esc(cfg.terms || "")}</textarea></label>
        <button class="btn sm" type="submit">Guardar</button><div class="msg" role="status"></div><small class="muted">Se aplica a los pedidos que se marquen como pagados a partir de ahora. Máximo 50%.</small></form>
        <div class="card"><h3>Comisiones</h3><div class="list">${C2.length ? C2.slice(0, 20).map((c) => `<div class="file"><div><b>${esc(c.affiliate)}</b> · ${money(c.amount)}<br><small>${esc(c.title)} · ${fdate(c.at)} · ${stl[c.status]}</small></div>${c.status === "pending" ? `<button class="btn sm" data-action="a-compay" data-id="${esc(c.id)}">Marcar pagada</button>` : ""}</div>`).join("") : '<p class="muted">Aún no hay comisiones. Se crean solas cuando marcas un pedido de un referido como pagado.</p>'}</div></div></div>
      <h3 class="shop-h">Tus afiliados</h3>
      <div class="list">${A.length ? A.map((a) => `<div class="file"><span class="ic">🤝</span><div><b>${esc(a.name)}</b> <small>${esc(a.email)}</small><br><small>Código <code>${esc(a.code)}</code> · ${a.refs} referidos · por pagar ${money(a.pending)} · pagado ${money(a.paid)} · comisión ${a.rate}%${a.custom ? " (propia)" : ""}</small>${a.payout ? `<br><small>💳 ${esc(a.payout)}</small>` : ""}</div><div class="row"><button class="btn sm ghost" data-action="a-affrate" data-id="${esc(a.id)}" data-rate="${a.custom ? a.rate : ""}">% propio</button><button class="btn sm ghost" data-action="a-afftoggle" data-id="${esc(a.id)}" data-on="${a.active ? 1 : 0}">${a.active ? "Pausar" : "Reactivar"}</button></div></div>`).join("") : '<div class="card"><p class="muted">Todavía no hay afiliados. Cualquier cliente puede activarse desde su panel → Afiliados.</p></div>'}</div>`;
  }

  /* ---------- Difusiones: promociones, formación y avisos a todos los clientes ---------- */
  const AUD = { all: "Todos los clientes", buyers: "Clientes que ya compraron", nobuyers: "Registrados sin ninguna compra" };
  const KIND = { promo: "🔥 Promoción", formacion: "🎓 Formación", aviso: "📣 Aviso" };
  function vDifusiones() {
    const list = S.allBroadcasts ? S.allBroadcasts() : [];
    const dests = [["", "Sin botón"], ["#/panel/tienda", "Tienda (todos los servicios)"], ["#/panel/formacion", "Formación (cursos)"]]
      .concat(D.courses.map((c) => ["#/panel/formacion/" + c.id, "Curso: " + c.title]))
      .concat(D.services.map((x) => ["#/producto/" + x.id, "Servicio: " + x.title]))
      .concat(D.packs.map((x) => ["#/producto/" + x.id, "Pack: " + x.title])).concat([["custom", "Otro enlace (https://…)"]]);
    const cl = S.clients().filter((u) => u.active !== false);
    return `<div class="ph"><div><h2>Difusiones</h2><p>Envía promociones, formación y avisos a todos tus clientes registrados a la vez.</p></div></div>
      <div class="two"><form class="f card" data-form="a-bcast" novalidate><h3>Nueva difusión</h3>
        <label>Tipo<select name="kind">${Object.entries(KIND).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></label>
        <label>Título<input name="title" maxlength="120" placeholder="Ej.: -20% en flyers animados esta semana" required></label>
        <label>Mensaje<textarea name="body" rows="4" maxlength="1500" placeholder="Cuéntales la promoción o la formación nueva…"></textarea></label>
        <label>Botón hacia…<select name="dest">${dests.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("")}</select></label>
        <label>Texto del botón<input name="ctaLabel" maxlength="40" placeholder="Ej.: Aprovechar oferta" value="Ver más"></label>
        <label>Enlace propio (solo si eliges «Otro enlace»)<input name="url" placeholder="https://"></label>
        <label>Público<select name="audience">${Object.entries(AUD).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></label>
        <label>Caduca el (opcional)<input type="date" name="expires"></label>
        <label class="chk"><input type="checkbox" name="chat" checked> Enviarla también al chat de cada cliente (les llega un aviso)</label>
        ${S.cloud ? `<label>Etiqueta de GHL (opcional, para lanzar un workflow de email/SMS)<input name="ghltag" maxlength="40" placeholder="promo-navidad"></label>` : ""}
        <button class="btn" type="submit">Enviar a ${cl.length} cliente${cl.length === 1 ? "" : "s"} registrado${cl.length === 1 ? "" : "s"}</button><div class="msg" role="status"></div></form>
        <div><h3 class="shop-h" style="margin-top:0">Enviadas</h3><div class="list">${list.length ? list.map((b) => `<div class="file"><span class="ic">${(KIND[b.kind] || "📣").slice(0, 2)}</span><div><b>${esc(b.title)}</b><br><small>${fdate(b.ts)} · ${esc(AUD[b.audience])} · visto por <b>${b.reads}/${b.audienceCount}</b></small></div><button class="btn sm ghost" data-action="a-bdel" data-id="${esc(b.id)}">Quitar</button></div>`).join("") : '<div class="card"><p class="muted">Aún no has enviado ninguna difusión.</p></div>'}</div></div></div>`;
  }

  /* ---------- GoHighLevel (solo superadmin; el token vive en el servidor) ---------- */
  const G = { status: null, contacts: null, convs: null, opps: null, pipes: null, msgs: {}, cur: null, busy: {}, q: "", draft: {} };
  const gload = (key, action, payload, assign) => { if (G.busy[key]) return; G.busy[key] = 1; S.ghl(action, payload).then((r) => { G.busy[key] = 0; assign(r); route(true); }); };
  const gdate = (v) => { if (!v) return ""; const d = new Date(isNaN(v) ? v : Number(v)); return isNaN(d) ? "" : d.toLocaleString("es", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); };
  const gerr = (r) => `<div class="card"><b>⚠️ ${esc(r.error || "No se pudo conectar con GHL")}</b>${r.status === 401 || r.status === 403 ? '<p class="muted">El token no es válido o le faltan permisos. Revisa los permisos de la integración en GHL.</p>' : ""}<div class="row" style="margin-top:12px"><button class="btn sm" data-action="a-ghl-recheck">Reintentar</button></div></div>`;
  const gsetup = () => `<div class="card"><h3>Conectar GoHighLevel (una sola vez)</h3>
    <ol class="steps-l"><li>En GHL entra en <b>Ajustes → Integraciones privadas</b> y crea una integración llamada «CreatiMediaPro». Dale permisos de ver y editar en: <i>Contactos, Conversaciones, Mensajes de conversaciones, Oportunidades</i> y de ver en <i>Ubicaciones</i>. Copia el <b>token</b>.</li>
    <li>Copia también el <b>ID de la ubicación</b> (en GHL: Ajustes → Perfil de la empresa, o en la URL tras <code>/location/</code>).</li>
    <li>Entra en el <a href="https://supabase.com/dashboard/project/pfxshedtwcnjlnnosaqy/functions/secrets" target="_blank" rel="noopener">panel de Supabase → Edge Functions → Secrets</a> y crea dos secretos: <code>GHL_TOKEN</code> y <code>GHL_LOCATION_ID</code>.</li>
    <li>Vuelve aquí y pulsa «Comprobar conexión».</li></ol>
    <p class="muted">El token solo se guarda en el servidor: nunca pasa por la web ni por este chat.</p>
    <div class="row"><button class="btn" data-action="a-ghl-recheck">Comprobar conexión</button></div></div>`;
  function vGhl(sub) {
    const head = `<div class="ph"><div><h2>GoHighLevel</h2><p>Tus clientes, conversaciones y oportunidades de GHL, gestionados desde aquí.</p></div></div>`;
    if (!S.ghl) return head + `<div class="card"><p>Esta conexión funciona con el servidor real (Supabase). En modo demostración no está disponible.</p></div>`;
    if (G.status === null) { gload("status", "status", {}, (r) => { G.status = r; }); return head + `<div class="card"><p>Comprobando la conexión…</p></div>`; }
    const st = G.status;
    if (!st.ok) return head + gerr(st);
    if (!st.configured) return head + gsetup();
    if (!st.connected) return head + gerr(st) + gsetup();
    const cfg = st.config || {};
    const tabs = [["", "Resumen"], ["contactos", "Contactos"], ["conversaciones", "Conversaciones"], ["oportunidades", "Oportunidades"], ["campanas", "Promociones"], ["config", "Configuración"]];
    const nav2 = `<div class="subtabs">${tabs.map(([k, l]) => `<a href="#/admin/ghl${k ? "/" + k : ""}" class="${(sub || "") === k ? "on" : ""}">${l}</a>`).join("")}</div>`;
    let body = "";
    if (!sub) {
      body = `<div class="stats"><div class="stat"><b>✅</b><span>Conectado${st.location ? " · " + esc(st.location) : ""}</span></div><div class="stat"><b>${cfg.autoSync === false ? "Off" : "On"}</b><span>Envío automático de clientes</span></div><div class="stat"><b>${cfg.pipelineId ? "Sí" : "No"}</b><span>Pedidos → oportunidades</span></div></div>
        <div class="card"><h3>¿Qué pasa automáticamente?</h3><ul class="plain"><li>Cada cliente que se registra o inicia sesión se crea/actualiza como contacto en GHL (etiquetas <code>creatimediapro</code>, <code>cliente</code>).</li><li>Cada pedido añade la etiqueta del servicio y, si lo configuras, crea una oportunidad en tu pipeline con su importe.</li><li>Aquí puedes ver contactos, leer y responder conversaciones y lanzar promociones por etiqueta.</li></ul>
        <div class="row" style="margin-top:12px"><button class="btn sm" data-action="a-ghl-syncall">Enviar todos los clientes a GHL ahora</button><button class="btn sm ghost" data-action="a-ghl-recheck">Comprobar conexión</button></div><div class="msg" id="ghl-msg" role="status"></div></div>`;
    } else if (sub === "contactos") {
      if (G.contacts === null) gload("contacts", "contacts", { query: G.q }, (r) => { G.contacts = r; });
      const r = G.contacts;
      body = `<form class="f row" data-form="a-ghl-search" novalidate style="margin-bottom:14px"><input name="q" placeholder="Buscar por nombre, email o teléfono" value="${esc(G.q)}" style="flex:1"><button class="btn sm" type="submit">Buscar</button></form>` +
        (r === null ? `<div class="card"><p>Cargando contactos…</p></div>` : !r.ok ? gerr(r) : `<p class="muted">${esc(r.total)} contactos en GHL${r.contacts.length < r.total ? " (se muestran los primeros " + r.contacts.length + ")" : ""}.</p><div class="list">${r.contacts.length ? r.contacts.map((c) => `<div class="file"><span class="ic">🧑</span><div><b>${esc(c.name || "Sin nombre")}</b><br><small>${esc([c.email, c.phone].filter(Boolean).join(" · "))}</small>${c.tags.length ? `<br>${c.tags.slice(0, 6).map((t) => `<span class="tagc">${esc(t)}</span>`).join(" ")}` : ""}</div></div>`).join("") : '<div class="card"><p>No hay contactos.</p></div>'}</div>`);
    } else if (sub === "conversaciones") {
      if (G.convs === null) gload("convs", "conversations", {}, (r) => { G.convs = r; });
      const r = G.convs, cur = G.cur, th = cur && G.msgs[cur.id];
      const list = r === null ? `<p class="muted">Cargando…</p>` : !r.ok ? gerr(r) : r.conversations.length ? r.conversations.map((c) => `<button type="button" class="mrow2 ${cur && cur.id === c.id ? "on" : ""}" data-action="a-ghl-conv" data-id="${esc(c.id)}" data-contact="${esc(c.contactId)}" data-name="${esc(c.name)}"><div><b>${esc(c.name)}</b>${c.unread ? `<span class="cnt">${c.unread}</span>` : ""}<small>${esc((c.last || "").slice(0, 70))}</small></div><small>${gdate(c.date)}</small></button>`).join("") : "<p class='muted'>Sin conversaciones todavía.</p>";
      const pane = !cur ? `<div class="card"><p class="muted">Elige una conversación para leerla y responder.</p></div>` : `<div class="card"><h3>${esc(cur.name)}</h3>
        <div class="gthread">${!th ? "<p class='muted'>Cargando mensajes…</p>" : !th.ok ? gerr(th) : th.messages.slice().reverse().map((m) => `<div class="gmsg ${m.dir === "outbound" ? "out" : "in"}"><small>${esc(String(m.type || "").replace("TYPE_", ""))} · ${gdate(m.date)}</small><div>${esc(m.body || "(sin texto)")}</div></div>`).join("") || "<p class='muted'>Sin mensajes.</p>"}</div>
        <form class="f" data-form="a-ghl-send" data-contact="${esc(cur.contactId)}" novalidate><div class="row"><select name="type"><option value="SMS">SMS</option><option value="WhatsApp">WhatsApp</option><option value="Email">Email</option></select></div><textarea name="message" rows="3" maxlength="1500" placeholder="Escribe tu respuesta…"></textarea><div class="row"><button class="btn sm" type="submit">Enviar desde GHL</button><button class="btn sm ghost" type="button" data-action="a-ghl-convreload">Actualizar</button></div><div class="msg" role="status"></div></form></div>`;
      body = `<div class="ghl-conv"><div class="list">${list}</div><div>${pane}</div></div>`;
    } else if (sub === "oportunidades") {
      if (G.opps === null) gload("opps", "opportunities", {}, (r) => { G.opps = r; });
      const r = G.opps;
      body = r === null ? `<div class="card"><p>Cargando…</p></div>` : !r.ok ? gerr(r) : `<div class="tbl"><div class="tr th"><span>Oportunidad</span><span>Contacto</span><span>Importe</span><span>Estado</span></div>${r.opportunities.length ? r.opportunities.map((o) => `<div class="tr"><span>${esc(o.name)}</span><span>${esc(o.contact)}</span><span>${money(Number(o.value) || 0)}</span><span>${esc(o.status || "")}</span></div>`).join("") : '<div class="tr"><span style="grid-column:1/-1;color:var(--mut)">Aún no hay oportunidades.</span></div>'}</div>`;
    } else if (sub === "campanas") {
      body = `<div class="card"><h3>Promociones por etiqueta</h3><p class="muted">Pon una etiqueta a todos tus clientes y deja que un <b>workflow de GHL</b> envíe la promoción (email, SMS o WhatsApp) cuando se añada esa etiqueta. Así los envíos pasan por tus reglas de GHL (consentimiento, horarios, bajas).</p>
        <form class="f" data-form="a-ghl-tag" novalidate style="max-width:420px"><label>Etiqueta (ej. promo-navidad)<input name="tag" required maxlength="40" placeholder="promo-navidad"></label><button class="btn" type="submit">Etiquetar a todos los clientes</button><div class="msg" role="status"></div></form></div>`;
    } else if (sub === "config") {
      if (G.pipes === null) gload("pipes", "pipelines", {}, (r) => { G.pipes = r; });
      const r = G.pipes, pid = G.draft.pipelineId != null ? G.draft.pipelineId : cfg.pipelineId, ps = r && r.ok ? r.pipelines : [], pipe = ps.find((p) => p.id === pid);
      body = `<form class="f card" data-form="a-ghl-config" novalidate style="max-width:560px"><h3>Pedidos → oportunidades</h3>
        ${r === null ? "<p class='muted'>Cargando pipelines…</p>" : !r.ok ? gerr(r) : `<label>Pipeline<select name="pipelineId" data-change="a-ghl-pipe"><option value="">— No crear oportunidades —</option>${ps.map((p) => `<option value="${esc(p.id)}" ${p.id === pid ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select></label>
        <label>Etapa inicial<select name="stageId">${(pipe ? pipe.stages : []).map((x) => `<option value="${esc(x.id)}" ${x.id === cfg.stageId ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label>`}
        <label class="chk"><input type="checkbox" name="autoSync" ${cfg.autoSync === false ? "" : "checked"}> Enviar automáticamente clientes y pedidos a GHL</label>
        <button class="btn" type="submit">Guardar</button><div class="msg" role="status"></div></form>
        <div class="card" style="margin-top:18px;max-width:640px"><h3>📥 Mensajes de GHL → chat de la web</h3>
          <p class="muted">Cuando un cliente te escriba por GHL (SMS, WhatsApp, email…), su mensaje aparecerá en «Chat con clientes». Solo se recogen mensajes de clientes que ya tienen cuenta en la web.</p>
          <ol class="steps-l"><li>Genera un secreto aquí: <button type="button" class="btn sm ghost" data-action="a-ghl-secret">Generar secreto</button> <code id="ghl-secret">—</code></li>
          <li>Guárdalo en <a href="https://supabase.com/dashboard/project/pfxshedtwcnjlnnosaqy/functions/secrets" target="_blank" rel="noopener">Supabase → Secrets</a> con el nombre <code>GHL_WEBHOOK_SECRET</code>.</li>
          <li>En GHL crea un <b>workflow</b> con el disparador <i>Customer Replied</i> y la acción <i>Webhook</i> (método POST) a esta URL: <code style="word-break:break-all">${esc(C.SUPABASE_URL || "")}/functions/v1/ghl-webhook</code></li>
          <li>En la acción añade la cabecera (Headers) <code>x-webhook-secret</code> con el mismo secreto. El cuerpo estándar de GHL ya incluye el contacto y el mensaje.</li></ol></div>`;
    }
    return head + nav2 + body;
  }

  /* ---------- API pública ---------- */
  function render(tab, sub, user) {
    hidePay = !can(user, "pagos"); init();
    const owner = user.role === "owner";
    if (["equipo", "contenido", "difusiones", "afiliados", "revendedores", "ghl", "ajustes"].includes(tab) && !owner) tab = "resumen";
    if (TABPERM[tab] && !can(user, TABPERM[tab])) tab = "resumen";
    if (tab === "red" && user.role !== "owner") tab = "resumen";
    const views = { agenda: () => vAgenda(user), revendedores: () => vRevendedores(), red: () => window.CMP_NET.ownerView(), afiliados: () => vAfiliados(), difusiones: () => vDifusiones(), ghl: () => vGhl(sub), resumen: () => vResumen(user), pedidos: () => vPedidos(user, sub), mensajes: () => vMensajes(user, sub), chat: () => vChat(user, sub), clientes: () => vClientes(user, sub), equipo: vEquipo, estadisticas: vStats, contenido: vContenido, ajustes: vAjustes };
    return shell(tab, (views[tab] || views.resumen)(), user);
  }
  function inviteView() {
    init(); const u = me();
    if (!u) return `<div class="wrap auth"><div class="narrow"><div class="eyebrow">Invitación</div><h2>Enlace no válido o caducado</h2><p class="lead">Pide al superadmin que te envíe una invitación nueva.</p><a class="btn" href="#/equipo">Ir al acceso del equipo</a></div></div>`;
    return `<div class="wrap auth"><div class="narrow"><div class="eyebrow">Invitación verificada ✅</div><h2>Crea tu contraseña</h2><p class="lead">Hola ${esc((u.name || u.email).split(" ")[0])}, ya hemos comprobado que este correo es tuyo. Elige una contraseña para entrar al panel.</p>
      <form class="f card" data-form="a-invitepass" novalidate><label>Contraseña (mín. 8)<input name="password" type="password" required autocomplete="new-password"></label><label>Repite la contraseña<input name="password2" type="password" required autocomplete="new-password"></label><button class="btn" type="submit">Guardar y entrar</button><div class="msg" role="status"></div></form></div></div>`;
  }
  function setupView() {
    init();
    const first = !S.hasStaff();
    return `<div class="wrap auth"><div class="narrow"><div class="eyebrow">${first ? "Primer acceso" : "Invitación"}</div><h2>${first ? "Crea el superadmin" : "Crea tu acceso de equipo"}</h2><p class="sub">${first ? "Será la cuenta principal del equipo. Después podrás invitar a trabajadores." : "Usa el email invitado y el código que te dio el superadmin."}</p>
      ${C.DEMO_MODE && !S.cloud ? '<div class="demo-note">Modo demostración: este acceso vive solo en este navegador y no es seguro. Con el servidor real el acceso del equipo estará protegido.</div>' : ""}
      <form class="f card" data-form="a-setup" novalidate><label>Nombre<input name="name" required autocomplete="name"></label><label>Email<input name="email" type="email" required autocomplete="email"></label>
      <label>Contraseña (mín. 8)<input name="password" type="password" required autocomplete="new-password"></label>
      ${S.cloud ? '<label>Código de acceso<input name="code" required autocomplete="off" placeholder="Código recibido"></label>' : ""}
      <button class="btn" type="submit">${first ? "Crear superadmin" : "Crear acceso"}</button><div class="msg" role="status"></div></form>
      ${first ? "" : '<p class="switch"><a href="#/equipo">Ya tengo acceso</a></p>'}</div></div>`;
  }

  async function change(act, el) {
    init(); const u = me(); if (!u || !S.isStaff(u)) return;
    const id = el.dataset.id;
    if (act === "a-status") { S.setStatus(id, el.value, u.id); route(true); }
    else if (act === "a-roledef") { const f = el.closest("form"), box = document.getElementById("newperms"); if (box) box.style.display = el.value === "owner" ? "none" : ""; const def = DEFP[el.value] || []; f.querySelectorAll('input[name="perm"]').forEach((c) => { c.checked = def.includes(c.value); }); }
    else if (act === "a-assign") { S.assign(id, el.value, u.id); route(true); }
    else if (act === "a-ghl-pipe") { G.draft.pipelineId = el.value; route(true); }
    else if (act === "a-pay") { S.setPayStatus(id, el.value); toast("Pago actualizado ✅"); route(true); }
    else if (act === "a-due") { S.setDue(id, el.value); toast("Fecha guardada"); }
    else if (act === "a-upload") {
      const files = [...el.files]; if (!files.length) return;
      try {
        if (files.some((f) => f.size > maxUp())) throw new Error("Un archivo supera el límite de " + (maxUp() / 1e6).toFixed(1).replace(".0", "") + " MB.");
        toast("Subiendo…"); const read = await Promise.all(files.map((f) => upl(f, "orders/" + id))); S.addFiles(id, read);
        if (!S.saveOk()) { const o = S.order(id); o.files = o.files.slice(0, o.files.length - read.length); toast("Almacenamiento lleno: usa archivos más pequeños (demo)."); }
        else toast(read.length + " archivo(s) subido(s)");
      } catch (e) { toast(e.message); }
      route(true);
    }
  }

  function ghlMsgs(id) { S.ghl("messages", { conversationId: id }).then((r) => { G.msgs[id] = r; route(true); }); }
  function click(act, el) {
    init(); const u = me(); if (!u || !S.isStaff(u)) return;
    const id = el.dataset.id;
    if (act === "a-claim") { S.assign(id, u.id, u.id); const o = S.order(id); if (o && o.status === "recibido") S.setStatus(id, "produccion", u.id); toast("Pedido asignado a ti"); route(true); }
    else if (act === "a-deliver") { const o = S.order(id); if (!o || !(o.files || []).length) return toast("Sube al menos un archivo antes de entregar."); const t = document.getElementById("dmsg"); S.deliver(id, u.id, t ? t.value.trim() : ""); toast("Entregado al cliente ✅"); route(true); }
    else if (act === "a-bkcancel") { if (confirm("¿Cancelar esta videollamada?")) { S.cancelBooking(id); toast("Videollamada cancelada"); route(true); } }
    else if (act === "a-avdel") { S.delAvail(id).then(() => route(true)); }
    else if (act === "a-rmfile") { S.removeFile(id, el.dataset.file); route(true); }
    else if (act === "a-ghl-secret") { const a = new Uint8Array(24); crypto.getRandomValues(a); const v = [...a].map((x) => x.toString(16).padStart(2, "0")).join(""); const c = document.getElementById("ghl-secret"); if (c) c.textContent = v; }
    else if (act === "a-cseg") { document.querySelectorAll('[data-action="a-cseg"]').forEach((b) => b.classList.toggle("on", b === el)); applyClientFilter(); }
    else if (act === "a-cexport") {
      const os = S.allOrders(), rows = [["Nombre", "Email", "Teléfono", "Empresa", "Alta", "Pedidos", "Total"]].concat(S.clients().map((c) => { const o = os.filter((x) => x.userId === c.id); return [c.name, c.email, c.phone || "", c.company || "", new Date(c.createdAt).toISOString().slice(0, 10), o.length, o.reduce((a, x) => a + x.price, 0)]; }));
      const csv = "\ufeff" + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`).join(";")).join("\r\n");
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = "clientes-creatimediapro.csv"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast("Exportado ✅");
    }
    else if (act === "a-palette") openPalette();
    else if (act === "a-resset") { const v = el.dataset.v; S.setReseller(id, v === "pause" ? { active: false } : v === "resume" ? { active: true } : { status: v, active: true }); toast("Actualizado ✅"); route(true); }
    else if (act === "a-resmargin") { const v = prompt("Margen del revendedor en % (0–60):", el.dataset.m); if (v === null) return; const n = Number(v); if (isNaN(n) || n < 0 || n > 60) return toast("Número no válido (0–60)"); S.setReseller(id, { margin_pct: n }); route(true); }
    else if (act === "a-compay") { S.setCommission(id, "paid"); toast("Comisión marcada como pagada ✅"); route(true); }
    else if (act === "a-afftoggle") { S.setAffiliate(id, { active: el.dataset.on !== "1" }); route(true); }
    else if (act === "a-affrate") { const v = prompt("Comisión propia para este afiliado (0–50). Déjalo vacío para usar la general:", el.dataset.rate || ""); if (v === null) return; const n = v.trim() === "" ? null : Math.min(50, Math.max(0, Number(v))); if (n !== null && isNaN(n)) return toast("Número no válido"); S.setAffiliate(id, { rate: n }); route(true); }
    else if (act === "a-bdel") { if (confirm("¿Quitar esta difusión? Los clientes dejarán de verla.")) { S.deleteBroadcast(id); route(true); } }
    else if (act === "a-ghl-recheck") { G.status = null; G.contacts = G.convs = G.opps = G.pipes = null; route(true); }
    else if (act === "a-ghl-convreload") { if (G.cur) { delete G.msgs[G.cur.id]; ghlMsgs(G.cur.id); route(true); } }
    else if (act === "a-ghl-conv") { G.cur = { id: el.dataset.id, contactId: el.dataset.contact, name: el.dataset.name }; if (!G.msgs[G.cur.id]) ghlMsgs(G.cur.id); route(true); }
    else if (act === "a-ghl-syncall") {
      const m = document.getElementById("ghl-msg"); el.disabled = true; if (m) m.textContent = "Enviando clientes a GHL…";
      S.ghl("sync_all", {}).then((r) => { el.disabled = false; if (m) { m.textContent = r.ok ? `Listo: ${r.done} clientes enviados${r.failed ? `, ${r.failed} con error` : ""}.` : (r.error || "No se pudo."); m.className = "msg " + (r.ok ? "ok" : "err"); } G.contacts = null; });
    }
    else if (act === "a-addtier") { el.closest("form").querySelector(".tiers-edit").insertAdjacentHTML("beforeend", tierRow({ per: "único" })); }
    else if (act === "a-rmtier") { const row = el.closest(".tier-row"); if (row.parentElement.children.length > 1) row.remove(); else toast("Debe quedar al menos una opción."); }
    else if (act === "a-tpl") { const i = el.closest(".chat").querySelector("input[name=text]"); if (i) { i.value = el.dataset.text; i.focus(); } }
    else if (act === "a-toggle-staff") { const t = S.userById(id); S.setActive(id, t.active === false); route(true); }
    else if (act === "a-sample-reset") { const cs = Object.assign({}, S.content().samples || {}); delete cs[id]; S.setList("samples", cs); S.applyContent(D); toast("Muestra restaurada ✅"); route(true); }
    else if (act === "a-del-port") { S.setList("portfolio", S.portfolio().filter((p) => p.id !== id)); route(true); }
    else if (act === "a-del-news") { S.setList("news", D.news.filter((n) => n.id !== id)); S.applyContent(D); route(true); }
    else if (act === "a-del-course") { S.setList("courses", D.courses.filter((n) => n.id !== id)); S.applyContent(D); route(true); }
    else if (act === "a-seed") { S.seedDemo(); toast("Datos de ejemplo cargados"); route(true); }
    else if (act === "a-clear-demo") { S.clearDemo(); toast("Datos de ejemplo borrados"); route(true); }
    else if (act === "a-export") { const url = URL.createObjectURL(new Blob([S.exportJSON()], { type: "application/json" })); const a = document.createElement("a"); a.href = url; a.download = "creatimediapro-copia.json"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
    else if (act === "a-reset") { if (el.dataset.armed) S.resetAll(); else { el.dataset.armed = "1"; el.textContent = "⚠ Pulsa otra vez para confirmar"; setTimeout(() => { if (el.isConnected) { delete el.dataset.armed; el.textContent = "Borrar todo y reiniciar"; } }, 4000); } }
  }

  async function submit(kind, f, d, say) {
    init();
    if (kind === "a-setup") {
      if (!d.name.trim() || !/^\S+@\S+\.\S+$/.test(d.email || "") || (d.password || "").length < 8) return say("Revisa nombre, email y contraseña (mín. 8).", "err");
      if (S.cloud && !(d.code || "").trim()) return say("Introduce el código de acceso.", "err");
      const r = await S.createOwner(d); if (!r.ok) return say(r.error, "err");
      if (r.pending) return say("Te enviamos un email para confirmar la cuenta. Confírmala y entra desde «Acceso equipo».", "ok");
      S.loginAs(r.user.id); toast(S.isStaff(r.user) ? "Acceso de equipo creado 🎉" : "Cuenta creada"); go(S.isStaff(r.user) ? "admin" : "panel"); return route();
    }
    if (kind === "a-invitepass") {
      if ((d.password || "").length < 8) return say("La contraseña debe tener al menos 8 caracteres.", "err");
      if (d.password !== d.password2) return say("Las contraseñas no coinciden.", "err");
      const r = await S.completeInvite(d.password); if (!r.ok) return say(r.error, "err");
      S.inviteMode = false; toast("¡Listo! Bienvenido al equipo 🎉"); go(S.isStaff(r.user) ? "admin" : "panel"); return route();
    }
    const u = me(); if (!u || !S.isStaff(u)) return;
    const owner = u.role === "owner", id = f.dataset.id;
    const picked = (n) => [...f.querySelectorAll('input[name="' + n + '"]:checked')].map((x) => x.value);
    const svcsSel = () => { const m = f.querySelector('input[name="svcmode"]:checked'); return m && m.value === "some" ? picked("svc") : null; };
    if (kind === "a-host") { if (!can(u, "agenda")) return; const r = await S.saveHost({ enabled: !!d.enabled, title: d.title, tz: d.tz, room: (d.room || "").trim() }); if (!r.ok) return say(r.error, "err"); toast("Disponibilidad guardada ✅"); return route(true); }
    if (kind === "a-avail") { if (!can(u, "agenda")) return; if (!S.myHost()) { const r0 = await S.saveHost({ enabled: true, title: "Consultas", tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Madrid", room: "" }); if (!r0.ok) return say("Primero guarda tu disponibilidad (zona horaria).", "err"); } const r = await S.addAvail({ weekday: Number(d.weekday), start: d.start, end: d.end }); if (!r.ok) return say(r.error, "err"); return route(true); }
    if (kind === "a-chatdeliver") {
      if (!can(u, "pedidos")) return; const files = f.files ? [...f.files.files] : [];
      if (!files.length) return say("Adjunta al menos un archivo.", "err");
      if (files.some((x) => x.size > maxUp())) return say("Un archivo supera el límite de " + (maxUp() / 1e6).toFixed(1).replace(".0", "") + " MB.", "err");
      try { say("Subiendo…"); const read = await Promise.all(files.map((x) => upl(x, "orders/" + d.order))); S.addFiles(d.order, read); S.deliver(d.order, u.id, (d.text || "").trim()); toast("Entrega enviada. Queda pendiente de verificación ✅"); route(true); }
      catch (e) { say(e.message || "No se pudo subir.", "err"); }
      return;
    }
    if (kind === "a-note") { const t = (d.text || "").trim(); if (!t) return; S.addNote(id, t, u.id); route(true); }
    else if (kind === "a-msg") {
      const t = (d.text || "").trim(), file = f.file && f.file.files[0]; let files = [];
      if (file) { try { if (file.size > maxUp()) throw new Error("El archivo supera el límite."); files = [await upl(file, "chat/" + f.dataset.user)]; } catch (e) { return say(e.message, "err"); } }
      if (!t && !files.length) return;
      S.staffSend(f.dataset.user, u.id, t, files, f.dataset.order); if (!S.saveOk()) toast("Almacenamiento lleno (demo): el adjunto puede no haberse guardado.");
      route(true); const i = document.querySelector("[data-form=a-msg] input[name=text]"); i && i.focus();
    } else if (kind === "a-team") {
      const t = (d.text || "").trim(), file = f.file && f.file.files[0]; let files = [];
      if (file) { try { if (file.size > maxUp()) throw new Error("El archivo supera el límite."); files = [await upl(file, "team")]; } catch (e) { return say(e.message, "err"); } }
      if (!t && !files.length) return; S.teamSend(f.dataset.ch, u.id, t, files); route(true);
    } else if (!owner) return;
    else if (kind === "a-access") { const role = d.role === "admin" ? "admin" : "worker"; await S.setAccess(id, role, picked("perm"), svcsSel()); toast("Acceso actualizado ✅"); route(true); }
    else if (kind === "a-addstaff") {
      if (!/^\S+@\S+\.\S+$/.test(d.email || "")) return say("Revisa el email.", "err");
      const payload = { email: d.email, name: d.name, role: d.role, perms: d.role === "owner" ? [] : picked("perm"), svcs: d.role === "owner" ? null : svcsSel() };
      if (S.cloud) { say("Enviando invitación…"); const r = await S.addStaff(payload); if (!r.ok) return say(r.error, "err"); toast(r.emailed ? "Invitación enviada por correo ✅" : "Invitación creada, pero el correo no salió: usa el código"); return route(true); }
      if (!(d.name || "").trim() || (d.password || "").length < 8) return say("Revisa nombre y contraseña (mín. 8).", "err");
      const r = await S.addStaff(Object.assign(payload, { password: d.password })); if (!r.ok) return say(r.error, "err"); toast("Miembro añadido ✅"); route(true);
    } else if (kind === "a-sample") {
      const cur = (D.samples || {})[id] || {}, lim = S.cloud ? S.maxUpload : 3e6, prevCs = S.content().samples || {};
      const audios = [...f.querySelectorAll(".aud-row")].filter((r) => !r.querySelector(".a-rm").checked).map((r) => ({ t: r.querySelector(".a-t").value.trim().slice(0, 80) || "Audio", src: r.dataset.src }));
      let img = cur.img || "";
      try {
        const imf = f.ifile && f.ifile.files[0];
        if (imf) { if (imf.size > lim) throw new Error("La imagen supera el límite."); say("Subiendo imagen…"); const r = await upl(imf, "samples"); img = S.cloud ? r.src : r.dataUrl; }
        else if ((d.iurl || "").trim()) { if (!okUrl(d.iurl.trim())) throw new Error("El enlace de la imagen debe empezar por https://"); img = d.iurl.trim(); }
        const af = f.afile && f.afile.files[0];
        if (af || (d.aurl || "").trim()) {
          let src;
          if (af) { if (af.size > lim) throw new Error("El audio supera el límite."); say("Subiendo audio…"); const r = await upl(af, "samples"); src = S.cloud ? r.src : r.dataUrl; }
          else { if (!okUrl(d.aurl.trim())) throw new Error("El enlace del audio debe empezar por https://"); src = d.aurl.trim(); }
          audios.push({ t: (d.newt || "").trim().slice(0, 80) || "Audio nuevo", src });
        }
      } catch (e) { return say(e.message, "err"); }
      const cs = Object.assign({}, prevCs); cs[id] = { title: (d.title || "").trim().slice(0, 120), note: (d.note || "").trim().slice(0, 400), img, audios, tts: (d.tts || "").trim().slice(0, 600) };
      S.setList("samples", cs);
      if (!S.saveOk()) { S.setList("samples", prevCs); S.applyContent(D); return say("Almacenamiento lleno (demo): usa un archivo más pequeño o un enlace.", "err"); }
      S.applyContent(D); toast("Muestra guardada ✅"); route(true);
    } else if (kind === "a-service") {
      const svcCur = D.services.find((x) => x.id === id);
      const tiers = [...f.querySelectorAll(".tier-row")].map((r, i) => ({ id: r.dataset.tid || "t" + Date.now().toString(36) + i, title: r.querySelector(".t-title").value.trim().slice(0, 80), price: Math.min(50000, Math.max(0, Number(r.querySelector(".t-price").value) || 0)), per: r.querySelector(".t-per").value === "mes" ? "mes" : "único", desc: r.querySelector(".t-desc").value.trim().slice(0, 160), includes: r.querySelector(".t-inc").value.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 10), hot: r.querySelector(".t-hotc").checked })).filter((t) => t.title);
      if (!tiers.length) return say("Añade al menos una opción con nombre.", "err");
      let seenHot = false; tiers.forEach((t) => { if (t.hot) { if (seenHot) t.hot = false; seenHot = true; } });
      let media = svcCur.media || null; const prevMedia = media;
      if (d.mremove) media = null;
      const mf = f.mfile && f.mfile.files[0];
      if (mf) { try { if (mf.size > (S.cloud ? S.maxUpload : 3e6)) throw new Error("El archivo supera el límite."); const r = await upl(mf, "products"); media = { type: /^video\//.test(r.type) ? "video" : "image", src: S.cloud ? r.src : r.dataUrl }; } catch (e) { return say(e.message, "err"); } }
      else if ((d.murl || "").trim()) { if (!okUrl(d.murl.trim())) return say("El enlace debe empezar por https://", "err"); const u = d.murl.trim(); media = { type: /\.(mp4|webm|mov)(\?|$)/i.test(u) ? "video" : "image", src: u }; }
      S.setService(id, { tiers, price: Math.min(...tiers.map((t) => t.price)), delivery: d.delivery.trim(), tagline: d.tagline.trim(), includes: d.includes.split("\n").map((x) => x.trim()).filter(Boolean), media });
      if (!S.saveOk()) { S.setService(id, { media: prevMedia }); S.applyContent(D); return say("Almacenamiento lleno (demo): usa un archivo más pequeño o un enlace.", "err"); }
      S.applyContent(D); toast("Servicio guardado ✅"); route(true);
    } else if (kind === "a-affcfg") {
      S.setAffiliateCfg({ rate: Math.min(50, Math.max(0, Number(d.rate) || 0)), terms: (d.terms || "").trim().slice(0, 400) }); toast("Condiciones guardadas ✅"); route(true);
    } else if (kind === "a-bcast") {
      const title = (d.title || "").trim(); if (!title) return say("Pon un título.", "err");
      let url = d.dest === "custom" ? (d.url || "").trim() : d.dest || "";
      if (url && !/^(#\/|https:\/\/)/.test(url)) return say("El enlace debe empezar por https://", "err");
      const n = S.clients().filter((u) => u.active !== false).length;
      if (!confirm(`¿Enviar «${title}» a ${n} cliente(s)? No se puede deshacer.`)) return;
      say("Enviando…");
      const r = await S.createBroadcast({ kind: d.kind, title, body: (d.body || "").trim(), ctaLabel: url ? (d.ctaLabel || "Ver más").trim() : "", ctaUrl: url, audience: d.audience, expires: d.expires || null }, !!d.chat, me().id);
      if (!r.ok) return say(r.error || "No se pudo enviar.", "err");
      let extra = ""; const tag = (d.ghltag || "").trim();
      if (tag && S.ghl) { const g = await S.ghl("tag_clients", { tag }); extra = g.ok ? ` · GHL: ${g.done} etiquetados` : ` · GHL: ${g.error || "sin conectar"}`; }
      toast("Difusión enviada ✅" + (r.chat ? ` (${r.chat} chats)` : "") + extra); route(true);
    } else if (kind === "a-ghl-search") { G.q = (d.q || "").trim(); G.contacts = null; route(true);
    } else if (kind === "a-ghl-send") {
      const text = (d.message || "").trim(); if (!text) return say("Escribe un mensaje.", "err");
      say("Enviando…"); const r = await S.ghl("send", { contactId: f.dataset.contact, type: d.type, message: text });
      if (!r.ok) return say(r.error || "No se pudo enviar.", "err");
      toast("Mensaje enviado ✅"); const id = G.cur && G.cur.id; if (id) { delete G.msgs[id]; ghlMsgs(id); } G.convs = null; route(true);
    } else if (kind === "a-ghl-tag") {
      const tag = (d.tag || "").trim(); if (!tag) return say("Escribe una etiqueta.", "err");
      if (!confirm(`¿Etiquetar a TODOS los clientes con «${tag}»? Si en GHL hay un workflow con esa etiqueta, se enviará la promoción.`)) return;
      say("Etiquetando…"); const r = await S.ghl("tag_clients", { tag });
      say(r.ok ? `Listo: ${r.done} clientes etiquetados${r.failed ? `, ${r.failed} con error` : ""}.` : (r.error || "No se pudo."), r.ok ? "ok" : "err");
    } else if (kind === "a-ghl-config") {
      const r = await S.ghl("config_set", { pipelineId: d.pipelineId || "", stageId: d.pipelineId ? d.stageId || "" : "", autoSync: !!d.autoSync });
      if (!r.ok) return say(r.error || "No se pudo guardar.", "err");
      G.status = null; G.draft = {}; toast("Configuración guardada ✅"); route(true);
    } else if (kind === "a-autourl") {
      const r = await S.setAutomationUrl((d.url || "").trim()); if (!r.ok) return say(r.error, "err");
      AUTO.url = (d.url || "").trim(); toast("Automatizaciones guardadas ✅"); route(true);
    } else if (kind === "a-payinfo") {
      S.setPaymentInfo({ holder: (d.holder || "").trim().slice(0, 120), bank: (d.bank || "").trim().slice(0, 120), iban: (d.iban || "").trim().slice(0, 60), note: (d.note || "").trim().slice(0, 300) });
      toast("Datos de pago guardados ✅"); route(true);
    } else if (kind === "a-pack") { S.setPack(id, { price: Math.max(0, Number(d.price) || 0) }); S.applyContent(D); toast("Pack guardado ✅"); route(true); }
    else if (kind === "a-news") {
      if (!d.title.trim() || !d.body.trim()) return say("Completa título y texto.", "err");
      S.setList("news", [{ id: "n" + Date.now(), tag: d.tag, date: new Date().toISOString().slice(0, 10), title: d.title.trim(), body: d.body.trim() }].concat(D.news.map((n) => Object.assign({}, n)))); S.applyContent(D); toast("Novedad publicada ✅"); route(true);
    } else if (kind === "a-course") {
      if (!d.title.trim()) return say("Pon un título.", "err");
      const lessons = (d.lessons || "").split("\n").map((l) => l.trim()).filter(Boolean).map((l, i) => { const p = l.split("|").map((x) => x.trim()); return { id: "l" + (i + 1), t: p[0], m: Number(p[1]) || 5, s: p[2] || "" }; });
      if (!lessons.length) return say("Añade al menos una clase.", "err");
      const pal = [["#ff3d8b", "#6a3cf0"], ["#ffc21a", "#ff3d8b"], ["#22d3ee", "#6a3cf0"], ["#4ade80", "#22d3ee"]][D.courses.length % 4];
      S.setList("courses", D.courses.map((c) => Object.assign({}, c)).concat([{ id: "c" + Date.now(), title: d.title.trim(), desc: d.desc.trim(), level: d.level, c1: pal[0], c2: pal[1], lessons }])); S.applyContent(D); toast("Curso creado ✅"); route(true);
    } else if (kind === "a-portfolio") {
      if (!d.title.trim()) return say("Pon un título.", "err");
      let src = "", type = "image";
      const file = f.file && f.file.files[0];
      if (file) { try { if (file.size > (S.cloud ? S.maxUpload : 3e6)) throw new Error("El archivo supera el límite."); const r = await upl(file, "portfolio"); src = S.cloud ? r.src : r.dataUrl; type = /^video\//.test(r.type) ? "video" : "image"; } catch (e) { return say(e.message, "err"); } }
      else if (okUrl(d.url)) { src = d.url.trim(); type = /\.(mp4|webm|mov)(\?|$)/i.test(src) ? "video" : "image"; }
      else return say("Sube un archivo o pega un enlace https válido.", "err");
      const list = S.portfolio().concat([{ id: "p" + Date.now(), type, title: d.title.trim(), tag: d.tag, src }]);
      S.setList("portfolio", list); if (!S.saveOk()) { S.setList("portfolio", list.slice(0, -1)); return say("Almacenamiento lleno (demo). Usa un archivo más pequeño o un enlace.", "err"); }
      toast("Muestra añadida ✅"); route(true);
    }
  }

  /* ---------- Filtro de clientes (en el navegador, sin recargar) ---------- */
  function applyClientFilter() {
    const q = ((document.querySelector('[data-afilter="clientes"]') || {}).value || "").trim().toLowerCase();
    const on = document.querySelector('[data-action="a-cseg"].on'), seg = on ? on.dataset.seg : "all";
    let n = 0; document.querySelectorAll("#ctable .crow").forEach((r) => { const ok = (!q || r.dataset.q.includes(q)) && (seg === "all" || r.dataset.seg.split(" ").includes(seg)); r.hidden = !ok; if (ok) n++; });
    const none = document.querySelector("#ctable .none"); if (none) none.hidden = n > 0 || !document.querySelector("#ctable .crow");
  }
  document.addEventListener("input", (e) => { if (e.target.dataset && e.target.dataset.afilter === "clientes") applyClientFilter(); });

  /* ---------- Paleta de comandos (Ctrl/⌘ + K) ---------- */
  function openPalette() {
    init(); const u = me(); if (!u || !S.isStaff(u) || document.getElementById("pal")) return;
    const owner = u.role === "owner";
    const go = (h) => () => { location.hash = h; };
    const items = [];
    NAV.filter((n) => !n[3] || owner).forEach(([k, ic, l]) => items.push({ t: ic + " " + l, s: "Ir a", q: l, run: go("#/admin" + (k === "resumen" ? "" : "/" + k)) }));
    S.clients().forEach((c) => items.push({ t: "🧑‍💼 " + c.name, s: c.email, q: [c.name, c.email, c.company, c.phone].join(" "), run: go("#/admin/clientes/" + c.id) }));
    S.allOrders().slice(0, 300).forEach((o) => items.push({ t: "📦 " + o.title, s: ((S.userById(o.userId) || {}).name || "") + " · " + money(o.price), q: o.title + " " + ((S.userById(o.userId) || {}).name || "") + " " + o.id, run: go("#/admin/pedidos/" + o.id) }));
    if (owner) { items.push({ t: "📣 Nueva difusión", s: "Acción", q: "difusion promocion enviar nueva", run: go("#/admin/difusiones") }, { t: "🎬 Añadir muestra al portafolio", s: "Acción", q: "portafolio muestra imagen video", run: go("#/admin/contenido") }, { t: "🌙 Cambiar tema claro/oscuro", s: "Acción", q: "tema oscuro claro", run: () => window.CMP_UI.theme && window.CMP_UI.theme() }); }
    items.push({ t: "🌐 Ver la web pública", s: "Acción", q: "web publica inicio", run: go("#/") });
    const el = document.createElement("div"); el.id = "pal"; el.className = "pal";
    el.innerHTML = `<div class="pal-box" role="dialog" aria-label="Buscador rápido"><input id="pal-q" placeholder="Busca clientes, pedidos o acciones…  (Esc para cerrar)" autocomplete="off"><div class="pal-list" id="pal-list"></div><div class="pal-foot"><span>↑↓ moverte</span><span>Enter abrir</span><span>Esc cerrar</span></div></div>`;
    document.body.appendChild(el);
    const input = el.querySelector("#pal-q"), list = el.querySelector("#pal-list"); let cur = 0, shown = [];
    const draw = () => { const q = input.value.trim().toLowerCase(); shown = items.filter((i) => !q || (i.q + " " + i.t).toLowerCase().includes(q)).slice(0, 12); cur = Math.min(cur, Math.max(0, shown.length - 1)); list.innerHTML = shown.length ? shown.map((i, k) => `<button type="button" class="pal-i ${k === cur ? "on" : ""}" data-k="${k}"><b>${esc(i.t)}</b><small>${esc(i.s)}</small></button>`).join("") : '<div class="pal-empty">Sin resultados</div>'; };
    const close = () => { el.remove(); document.removeEventListener("keydown", key, true); };
    const pick = (k) => { const it = shown[k]; close(); if (it) it.run(); };
    function key(e) { if (e.key === "Escape") { e.preventDefault(); close(); } else if (e.key === "ArrowDown") { e.preventDefault(); cur = Math.min(shown.length - 1, cur + 1); draw(); } else if (e.key === "ArrowUp") { e.preventDefault(); cur = Math.max(0, cur - 1); draw(); } else if (e.key === "Enter") { e.preventDefault(); pick(cur); } }
    document.addEventListener("keydown", key, true);
    input.addEventListener("input", () => { cur = 0; draw(); });
    list.addEventListener("click", (e) => { const b = e.target.closest(".pal-i"); if (b) pick(Number(b.dataset.k)); });
    el.addEventListener("mousedown", (e) => { if (e.target === el) close(); });
    draw(); input.focus();
  }
  document.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && location.hash.startsWith("#/admin")) { e.preventDefault(); openPalette(); } });

  window.CMP_ADMIN = { render, setupView, inviteView, change, click, submit };
})();
