/* Red de marca blanca: planes, afiliados de cada marca y reparto de ventas.
   Vista de árbol para el dueño de marca (myView) y para el superadmin (ownerView).
   Con servidor real usa window.CMP_STORE; en demostración usa un motor local con datos de ejemplo. */
(function () {
  const S = window.CMP_STORE, D = window.CMP_DATA;
  let esc, money, fdate, toast, route;
  const init = () => { ({ esc, money, fdate, toast, route } = window.CMP_UI); };
  const num = (v) => Number(v) || 0, round2 = (n) => Math.round(n * 100) / 100;
  const pct = (n) => `${num(n).toLocaleString("es", { maximumFractionDigits: 1 })}%`;
  const ini = (n) => (String(n || "?").trim()[0] || "?").toUpperCase();
  const $modal = () => document.getElementById("modal");
  const svcTitle = (id) => { const s = D.services.find((x) => x.id === id); return s ? s.title : id === "_all" ? "Resto de servicios" : id; };
  const PALETTE = ["#6a3cf0", "#ff3d8b", "#ffc21a", "#22b8a0", "#ff7a3c", "#3a14b8"];
  const colorOf = (s) => PALETTE[[...String(s)].reduce((t, c) => t + c.charCodeAt(0), 0) % PALETTE.length];

  /* ======================= Motor local (demostración) ======================= */
  const KEY = "cmp.demoNet";
  const PLANS = [
    { id: "p1", name: "Inicial", price: 99, limits: { web: 2, flyer: 15, video: 4, logo: 2, spot: 2, _all: 6 }, maxAff: 10, active: true },
    { id: "p2", name: "Crece", price: 199, limits: { web: 5, flyer: 40, video: 10, logo: 5, spot: 5, _all: 12 }, maxAff: 30, active: true },
    { id: "p3", name: "Agencia", price: 399, limits: { web: 12, flyer: 100, video: 25, logo: 12, spot: 12, _all: 30 }, maxAff: 100, active: true },
    { id: "pu", name: "Ilimitado", price: 799, limits: {}, maxAff: null, active: true }
  ];
  const mkSub = (id, name, email, rate, status, customers, orders, gross, pending, paid, code) => ({ id, name, email, phone: "600 000 000", code, rate, status, since: new Date(Date.now() - orders * 4e6 - 1e9).toISOString(), customers, orders, gross, pending, paid });
  const mkRes = (o) => Object.assign({ platformPct: 10, defaultRate: 20, planNext: new Date(Date.now() + 18 * 864e5).toISOString().slice(0, 10), invoices: [], usage: {} }, o);
  const seed = () => ({
    plans: PLANS,
    direct: [
      { id: "d1", name: "Pablo Ríos", email: "pablo@ejemplo.com", code: "PABLO123", rate: 15, status: "activo", since: new Date(Date.now() - 5e9).toISOString(), customers: 4, orders: 6, gross: 380, pending: 57, paid: 0 },
      { id: "d2", name: "Irene Salas", email: "irene@ejemplo.com", code: "IRENE456", rate: 15, status: "activo", since: new Date(Date.now() - 3e9).toISOString(), customers: 2, orders: 2, gross: 90, pending: 0, paid: 13.5 }
    ],
    resellers: [
      mkRes({ id: "r1", name: "Laura Moreno", email: "laura@estudioluna.com", brand: "Estudio Luna", slug: "estudio-luna", status: "approved", active: true, planId: "p2", planStatus: "activo", customers: 19, usage: { web: 3, flyer: 22, video: 4, logo: 2, spot: 1, tienda: 1 },
        affiliates: [
          mkSub("s1", "Ana Ruiz", "ana@ejemplo.com", 25, "activo", 6, 9, 640, 80, 80, "ANA25A1B"),
          mkSub("s2", "Luis Mora", "luis@ejemplo.com", 20, "activo", 4, 6, 410, 0, 82, "LUIS20C2"),
          mkSub("s3", "Carla Vega", "carla@ejemplo.com", 15, "activo", 2, 2, 120, 18, 0, "CARL15D3"),
          mkSub("s4", "Dani Pons", "dani@ejemplo.com", 20, "inactivo", 0, 0, 0, 0, 0, "DANI20E4"),
          mkSub("s5", "Marta Gil", "marta@ejemplo.com", 30, "activo", 7, 12, 960, 144, 144, "MART30F5")] }),
      mkRes({ id: "r2", name: "Jorge Blanco", email: "jorge@pixelnorte.com", brand: "Pixel Norte", slug: "pixel-norte", status: "approved", active: true, planId: "p1", planStatus: "pendiente", planNext: null, customers: 3, usage: { flyer: 4 },
        affiliates: [mkSub("s6", "Nora Díaz", "nora@ejemplo.com", 20, "inactivo", 1, 1, 60, 12, 0, "NORA20G6"), mkSub("s7", "Raúl Peña", "raul@ejemplo.com", 25, "inactivo", 0, 0, 0, 0, 0, "RAUL25H7")] })
    ].map((r) => { r.planName = (PLANS.find((p) => p.id === r.planId) || {}).name; r.planPrice = (PLANS.find((p) => p.id === r.planId) || {}).price; return r; })
  });
  const L = {
    st: null,
    load() {
      if (!this.st) { try { this.st = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} if (!this.st) { this.st = seed(); this.save(); } }
      this.st.resellers.forEach((r) => this.calc(r)); return this.st;
    },
    save() { try { localStorage.setItem(KEY, JSON.stringify(this.st)); } catch (e) {} },
    calc(r) {
      const a = r.affiliates, gross = a.reduce((t, x) => t + x.gross, 0), aff = a.reduce((t, x) => t + x.pending + x.paid, 0), plat = round2(gross * r.platformPct / 100);
      r.totals = { gross, aff, platform: plat, net: round2(gross - aff - plat), platformDue: r.platformDue != null ? r.platformDue : plat };
      const p = this.st.plans.find((x) => x.id === r.planId); r.planName = p ? p.name : null; r.planPrice = p ? p.price : null;
    },
    myNetwork() {
      const st = this.load(), r = st.resellers[0], p = st.plans.find((x) => x.id === r.planId);
      return { demo: true, brand: r.brand, slug: r.slug, status: r.status, planStatus: r.planStatus, planNext: r.planNext, platformPct: r.platformPct, defaultRate: r.defaultRate,
        plan: p ? { id: p.id, name: p.name, price: p.price, limits: p.limits, maxAff: p.maxAff } : null, plans: st.plans.filter((x) => x.active), affiliates: r.affiliates, totals: r.totals, usage: r.usage };
    },
    ownerNetwork() { const st = this.load(); return { demo: true, plans: st.plans, direct: st.direct, resellers: st.resellers }; },
    find(id) { const st = this.load(); for (const r of st.resellers) { const s = r.affiliates.find((x) => x.id === id); if (s) return [r, s]; } return [null, null]; },
    async addSub(p) {
      const r = this.load().resellers[0], pl = this.st.plans.find((x) => x.id === r.planId);
      if (r.planStatus !== "activo") return { ok: false, error: "Tu plan aún no está activo." };
      if (pl && pl.maxAff != null && r.affiliates.filter((x) => x.status === "activo").length >= pl.maxAff) return { ok: false, error: "Has llegado al máximo de afiliados de tu plan." };
      if (p.rate < 0 || p.rate > 80 || p.rate + r.platformPct > 100) return { ok: false, error: "Porcentaje no válido." };
      const code = (p.name.replace(/[^A-Za-z]/g, "").slice(0, 4) + Math.random().toString(36).slice(2, 6)).toUpperCase();
      r.affiliates.unshift(mkSub("s" + Date.now(), p.name, p.email, p.rate, "activo", 0, 0, 0, 0, 0, code)); this.save(); return { ok: true, code };
    },
    async setSub(id, patch) {
      const [r, s] = this.find(id); if (!s) return { ok: false, error: "No encontrado." };
      if (patch.rate != null && (patch.rate < 0 || patch.rate > 80 || patch.rate + r.platformPct > 100)) return { ok: false, error: "Porcentaje no válido." };
      if (patch.status === "activo" && r.planStatus !== "activo") return { ok: false, error: "Tu plan no está activo." };
      Object.assign(s, patch); this.save(); return { ok: true };
    },
    async paySub(id) { const [, s] = this.find(id); if (s) { s.paid = round2(s.paid + s.pending); s.pending = 0; this.save(); } return { ok: true }; },
    async choosePlan(pid) { const r = this.load().resellers[0]; if (r.planId !== pid || r.planStatus !== "activo") { r.planId = pid; r.planStatus = "pendiente"; } this.save(); return { ok: true }; },
    async setDefaultRate(v) { const r = this.load().resellers[0]; if (v < 0 || v > 80 || v + r.platformPct > 100) return { ok: false, error: "Porcentaje no válido." }; r.defaultRate = v; this.save(); return { ok: true }; },
    async ownerSetPlan(rid, o) {
      const r = this.load().resellers.find((x) => x.id === rid); if (!r) return { ok: false };
      if (o.plan) r.planId = o.plan; if (o.status) r.planStatus = o.status; if (o.pct != null) r.platformPct = o.pct;
      if (o.status === "activo" && !r.planNext) r.planNext = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
      if (o.status === "suspendido" || o.status === "sin_plan") r.affiliates.forEach((a) => { a.status = "inactivo"; });
      this.save(); return { ok: true };
    },
    async ownerPlanPaid(rid) { const r = this.load().resellers.find((x) => x.id === rid); if (!r) return { ok: false }; this.calc(r); r.planStatus = "activo"; r.planNext = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10); r.invoices.unshift({ period: new Date().toISOString().slice(0, 7) + "-01", amount: r.planPrice, status: "pagada" }); this.save(); return { ok: true }; },
    async ownerPlatformPaid(rid) { const r = this.load().resellers.find((x) => x.id === rid); if (r) { r.platformDue = 0; this.save(); } return { ok: true }; },
    async ownerSavePlan(p) { const st = this.load(), i = st.plans.findIndex((x) => x.id === p.id); if (i >= 0) st.plans[i] = p; else st.plans.push(p); this.save(); return { ok: true }; },
    async ownerSetSub(id, status) { const [, s] = this.find(id); if (s) { s.status = status; this.save(); } return { ok: true }; }
  };
  const A = () => (S.cloud && S.myNetwork ? S : L);
  const my = () => (A() === S ? S.myNetwork() : L.myNetwork());
  const owner = () => (A() === S ? S.ownerNetwork() : L.ownerNetwork());

  /* ======================= Piezas de interfaz ======================= */
  const state = (s) => s.status === "inactivo" ? ["Inactivo", "off"] : num(s.pending) > 0 ? [`Pago pendiente ${money(s.pending)}`, "warn"] : ["Al día", "ok"];
  const node = (o) => `<button type="button" class="tnode ${o.cls || ""}" data-action="n-open" data-kind="${o.kind}" data-id="${esc(o.id)}"><span class="tav" style="--c:${o.c || colorOf(o.name)}">${esc(ini(o.name))}</span><span class="tbody"><b>${esc(o.name)}</b><small>${o.sub || ""}</small></span>${o.badge ? `<em class="tbadge ${o.bcls || ""}">${o.badge}</em>` : ""}</button>`;
  const addNode = (label, act, id) => `<button type="button" class="tnode add" data-action="${act}"${id ? ` data-id="${esc(id)}"` : ""}><span class="tav">+</span><span class="tbody"><b>${label}</b></span></button>`;
  const subNode = (s, kind) => { const [t, c] = state(s); return node({ kind, id: s.id, name: s.name, sub: `${pct(s.rate)} · ${money(s.gross)} vendidos`, badge: t, bcls: c, cls: s.status === "inactivo" ? "dim" : "" }); };
  const kpi = (label, value, sub) => `<div class="stat"><b>${value}</b><span>${label}</span>${sub ? `<small class="muted">${sub}</small>` : ""}</div>`;
  const splitDemo = (price, rate, platPct) => { const a = round2(price * rate / 100), p = round2(price * platPct / 100); return { a, p, n: round2(price - a - p) }; };
  const modal = (html) => { $modal().innerHTML = `<div class="modal" data-action="close"><div class="box netbox" role="dialog" aria-modal="true"><button class="xbtn" data-action="close-btn" aria-label="Cerrar">✕</button>${html}</div></div>`; };
  const row = (a, b) => `<div class="tr2"><span>${a}</span><b>${b}</b></div>`;
  const affLink = (n, s) => `${location.origin}${location.pathname}?r=${n.slug}&a=${s.code}`;

  /* ---------- Vista del dueño de marca ---------- */
  function myView() {
    init(); const n = my();
    if (!n) return "";
    const demoTag = n.demo ? `<div class="notice">Datos de ejemplo para que veas cómo funciona. Con el servidor real verás tu red.</div>` : "";
    const pst = { activo: ["Plan activo", "ok"], pendiente: ["Pendiente de pago", "warn"], suspendido: ["Suspendido", "off"], sin_plan: ["Sin plan", "off"] }[n.planStatus] || ["—", "off"];
    const t = n.totals || { gross: 0, aff: 0, platform: 0, net: 0, platformDue: 0 };
    const ex = splitDemo(100, n.defaultRate, n.platformPct);
    const head = `<div class="ph"><div><h2>Tu red de afiliados</h2><p>Quién vende por ti, cuánto vende y qué hay que pagar.</p></div></div>${demoTag}`;
    const plans = `<div class="plans">${n.plans.map((p) => `<div class="plan ${n.plan && n.plan.id === p.id ? "on" : ""}"><h4>${esc(p.name)}</h4><div class="pp"><b>${money(p.price)}</b>/mes</div>
      <ul>${p.maxAff == null ? "<li>Afiliados ilimitados</li>" : `<li>Hasta ${p.maxAff} afiliados</li>`}${Object.keys(p.limits).length ? Object.entries(p.limits).filter(([k]) => k !== "_all").slice(0, 4).map(([k, v]) => `<li>${v} ${esc(svcTitle(k)).toLowerCase()}/mes</li>`).join("") + (p.limits._all != null ? `<li>${p.limits._all} más de cada otro servicio</li>` : "") : "<li><b>Todos los servicios sin límite</b></li>"}</ul>
      <button class="btn sm ${n.plan && n.plan.id === p.id && n.planStatus === "activo" ? "ghost" : ""}" data-action="n-plan" data-id="${esc(p.id)}"${n.plan && n.plan.id === p.id && n.planStatus === "activo" ? " disabled" : ""}>${n.plan && n.plan.id === p.id ? (n.planStatus === "activo" ? "Tu plan" : "Pendiente de pago") : "Elegir"}</button></div>`).join("")}</div>`;
    const agreement = `<div class="card agree"><h3>📜 Vuestro acuerdo</h3>
      <div class="agr-grid"><div>${row("Tu plan", n.plan ? `${esc(n.plan.name)} · ${money(n.plan.price)}/mes` : "—")}${row("Estado", `<span class="tbadge ${pst[1]}">${pst[0]}</span>`)}${n.planNext ? row("Próxima cuota", fdate(Date.parse(n.planNext))) : ""}${row("Nosotros producimos", "flyers, audios, spots, webs y más")}${row("Nuestra parte", `${pct(n.platformPct)} de las ventas de tus afiliados`)}</div>
      <div class="split"><small>Ejemplo: una venta de ${money(100)}</small><div class="sbar"><span style="width:${n.defaultRate}%;background:#ff3d8b"></span><span style="width:${n.platformPct}%;background:#ffc21a"></span><span style="flex:1;background:#6a3cf0"></span></div>
        <div class="legend"><span><i style="background:#ff3d8b"></i>Afiliado ${money(ex.a)}</span><span><i style="background:#ffc21a"></i>Nosotros ${money(ex.p)}</span><span><i style="background:#6a3cf0"></i>Tú ${money(ex.n)}</span></div>
        <form class="inline" data-form="n-defrate"><label>% que das por defecto a tus afiliados<input name="rate" type="number" min="0" max="80" step="1" value="${n.defaultRate}"></label><button class="btn sm" type="submit">Guardar</button><div class="msg" role="status"></div></form></div></div></div>`;
    const usage = n.plan ? `<div class="card"><h3>Uso de tu plan este mes</h3>${Object.keys(n.plan.limits).length ? Object.entries(n.plan.limits).filter(([k]) => k !== "_all").map(([k, lim]) => { const u = num((n.usage || {})[k]), p = Math.min(100, Math.round(u * 100 / lim)); return `<div class="use"><span>${esc(svcTitle(k))}</span><div class="pl-bar"><i class="${p >= 90 ? "hi" : ""}" style="width:${p}%"></i></div><b>${u} / ${lim}</b></div>`; }).join("") : '<p class="muted">Tu plan no tiene límites: úsalo sin restricciones.</p>'}</div>` : "";
    const tree = `<div class="card treecard"><div class="tree-h"><h3>🌳 Tu red</h3><div class="legend"><span><i style="background:#12b886"></i>Al día</span><span><i style="background:#f5a623"></i>Pago pendiente</span><span><i style="background:#a99bd0"></i>Inactivo</span></div></div>
      <div class="tree"><ul><li>${node({ kind: "me", id: "me", name: n.brand, sub: `${n.affiliates.length} afiliados · ${money(t.gross)} vendidos`, cls: "root", c: "#3a14b8" })}<ul>${n.affiliates.map((s) => `<li>${subNode(s, "sub")}</li>`).join("")}<li>${addNode("Agregar afiliado", "n-add")}</li></ul></li></ul></div></div>`;
    const totals = `<div class="stats">${kpi("Vendido por tus afiliados", money(t.gross))}${kpi("Comisión de afiliados", money(t.aff))}${kpi(`Nuestra parte (${pct(n.platformPct)})`, money(t.platform), t.platformDue ? `por liquidar ${money(t.platformDue)}` : "")}${kpi("Te queda a ti", money(t.net))}</div>`;
    return head + (n.planStatus === "activo" ? "" : `<div class="notice warn">Elige un plan para activar tu red. Hasta que lo activemos tras el pago, no puedes añadir afiliados.</div>`) + totals + tree + agreement + usage + `<h3 class="shop-h">Planes de marca blanca</h3>${plans}<p class="muted" style="margin-top:8px">Los pagos de cuotas y comisiones se registran a mano hasta que conectemos la pasarela de pago.</p>`;
  }

  /* ---------- Vista del superadmin ---------- */
  function ownerView() {
    init(); const o = owner(); if (!o) return `<div class="ph"><div><h2>Red de marcas</h2></div></div><div class="card"><p>No hay datos de la red o no tienes permiso.</p></div>`; const R = o.resellers, planPrice = (r) => num(r.planPrice);
    const subs = R.reduce((t, r) => t + r.affiliates.length, 0), mrr = R.filter((r) => r.planStatus === "activo").reduce((t, r) => t + planPrice(r), 0), share = R.reduce((t, r) => t + num(r.totals && r.totals.platform), 0), due = R.reduce((t, r) => t + num(r.totals && r.totals.platformDue), 0);
    const stBadge = { activo: ["Plan activo", "ok"], pendiente: ["Pendiente de pago", "warn"], suspendido: ["Suspendido", "off"], sin_plan: ["Sin plan", "off"] };
    const dNode = (d) => node({ kind: "direct", id: d.id, name: d.name, sub: `${pct(d.rate)} · ${money(d.gross)} vendidos`, badge: state(d)[0], bcls: state(d)[1], cls: d.status === "inactivo" ? "dim" : "" });
    const rNode = (r) => { const b = stBadge[r.planStatus] || ["—", "off"]; return node({ kind: "reseller", id: r.id, name: r.brand, sub: `${esc(r.planName || "Sin plan")} · ${r.affiliates.length} afiliados`, badge: b[0], bcls: b[1], cls: "brand", c: "#ff3d8b" }); };
    const tree = `<div class="tree"><ul><li>${node({ kind: "me", id: "me", name: "Tú · CreatiMediaPro", sub: `${R.length} marcas · ${o.direct.length + subs} afiliados`, cls: "root", c: "#3a14b8" })}<ul>
      <li>${node({ kind: "group", id: "g1", name: "Afiliados directos", sub: `${o.direct.length} afiliados`, cls: "group", c: "#ffc21a" })}<ul>${o.direct.map((d) => `<li>${dNode(d)}</li>`).join("")}${o.direct.length ? "" : '<li><span class="muted">Aún no hay afiliados directos.</span></li>'}</ul></li>
      <li>${node({ kind: "group", id: "g2", name: "Marcas blancas", sub: `${R.length} marcas`, cls: "group", c: "#6a3cf0" })}<ul>${R.map((r) => `<li>${rNode(r)}${r.affiliates.length ? `<ul>${r.affiliates.map((s) => `<li>${subNode(s, "osub")}</li>`).join("")}</ul>` : ""}</li>`).join("")}${R.length ? "" : '<li><span class="muted">Aún no hay marcas blancas.</span></li>'}</ul></li></ul></li></ul></div>`;
    const planEdit = (p) => `<form class="f card planedit" data-form="n-plan-save" data-id="${esc(p.id)}" novalidate><h4>${esc(p.name)} <small class="muted">(${esc(p.id)})</small></h4>
      <div class="row"><label style="flex:2">Nombre<input name="name" value="${esc(p.name)}" maxlength="40" required></label><label style="flex:1">Precio/mes<input name="price" type="number" min="0" step="1" value="${p.price}"></label><label style="flex:1">Máx. afiliados<input name="max" type="number" min="1" placeholder="sin límite" value="${p.maxAff == null ? "" : p.maxAff}"></label></div>
      <label>Cupos al mes (una línea por servicio: <code>id:cantidad</code>, <code>_all:cantidad</code> para el resto; vacío = ilimitado)<textarea name="limits" rows="3">${esc(Object.entries(p.limits).map(([k, v]) => `${k}:${v}`).join("\n"))}</textarea></label>
      <label class="chk"><input type="checkbox" name="active"${p.active === false ? "" : " checked"}> Visible para nuevos clientes</label><button class="btn sm" type="submit">Guardar plan</button><div class="msg" role="status"></div></form>`;
    return `<div class="ph"><div><h2>Red: marcas blancas y afiliados</h2><p>Todo lo que cuelga de ti: afiliados directos, marcas blancas y los afiliados de cada marca. Pulsa un nodo para ver sus datos y gestionarlo.</p></div></div>
      ${o.demo ? '<div class="notice">Datos de ejemplo (modo demostración). Con el servidor real verás tu red.</div>' : ""}
      <div class="stats">${kpi("Cuotas mensuales activas", money(mrr), "ingresos recurrentes")}${kpi("Tu % sobre afiliados de marca", money(share), due ? `por cobrar ${money(due)}` : "al día")}${kpi("Marcas blancas", R.length, `${R.filter((r) => r.planStatus === "activo").length} activas`)}${kpi("Afiliados", o.direct.length + subs, `${o.direct.length} directos · ${subs} de marcas`)}</div>
      <div class="card treecard"><div class="tree-h"><h3>🌳 Mapa de la red</h3><div class="legend"><span><i style="background:#12b886"></i>Al día</span><span><i style="background:#f5a623"></i>Pago pendiente</span><span><i style="background:#a99bd0"></i>Inactivo</span></div></div>${tree}</div>
      <h3 class="shop-h">Planes de marca blanca</h3><p class="muted" style="margin:-6px 0 12px">Edita precios y cupos. Los cambios se aplican a quienes elijan el plan a partir de ahora.</p>
      <div class="svc-grid wide">${o.plans.map(planEdit).join("")}
        <form class="f card planedit" data-form="n-plan-save" data-id="" novalidate><h4>➕ Nuevo plan</h4><div class="row"><label style="flex:1">Código (letras y números)<input name="id" maxlength="12" pattern="[a-z0-9]+" required placeholder="p5"></label><label style="flex:2">Nombre<input name="name" maxlength="40" required></label><label style="flex:1">Precio/mes<input name="price" type="number" min="0" step="1" value="0"></label></div>
          <label>Cupos (<code>web:3</code> por línea)<textarea name="limits" rows="2"></textarea></label><label>Máx. afiliados (vacío = sin límite)<input name="max" type="number" min="1"></label><button class="btn sm" type="submit">Crear plan</button><div class="msg" role="status"></div></form></div>`;
  }

  /* ---------- Detalle de un nodo ---------- */
  function detail(kind, id) {
    init();
    if (kind === "sub" || kind === "osub") {
      const isOwner = kind === "osub"; let s, n;
      if (isOwner) { const o = owner(); for (const r of o.resellers) { const f = r.affiliates.find((x) => x.id === id); if (f) { s = f; n = r; } } } else { n = my(); s = n && n.affiliates.find((x) => x.id === id); }
      if (!s) return; const [stt, cls] = state(s), link = isOwner ? "" : affLink(n, s);
      modal(`<div class="eyebrow">Afiliado${isOwner ? ` de ${esc(n.brand)}` : ""}</div><h3>${esc(s.name)} <span class="tbadge ${cls}">${stt}</span></h3>
        <div class="dgrid">${row("Email", esc(s.email || "—"))}${row("Teléfono", esc(s.phone || "—"))}${row("Código", `<code>${esc(s.code)}</code>`)}${row("Alta", fdate(Date.parse(s.since)))}${row("Su comisión", pct(s.rate))}${row("Clientes traídos", s.customers)}${row("Pedidos pagados", s.orders)}${row("Vendido", money(s.gross))}${row("Comisión pendiente de pago", `<span style="color:#d98200">${money(s.pending)}</span>`)}${row("Comisión pagada", money(s.paid))}</div>
        ${link ? `<div class="card aff-link" style="margin:12px 0"><small>Enlace de este afiliado</small><div class="linkbox"><code id="afflink">${esc(link)}</code><button class="btn sm" data-action="aff-copy">Copiar</button></div></div>` : ""}
        ${isOwner ? "" : `<form class="inline" data-form="n-subrate" data-id="${esc(s.id)}"><label>Cambiar su % (solo afecta a ventas futuras)<input name="rate" type="number" min="0" max="80" step="1" value="${s.rate}"></label><button class="btn sm ghost" type="submit">Guardar %</button><div class="msg" role="status"></div></form>`}
        <div class="row" style="margin-top:12px">${!isOwner && num(s.pending) > 0 ? `<button class="btn" data-action="n-paysub" data-id="${esc(s.id)}">✔ Marcar ${money(s.pending)} como pagado</button>` : ""}<button class="btn ${s.status === "activo" ? "ghost" : ""}" data-action="${isOwner ? "n-osub" : "n-togsub"}" data-id="${esc(s.id)}" data-v="${s.status === "activo" ? "inactivo" : "activo"}">${s.status === "activo" ? "Desactivar" : "Activar"}</button></div>`);
    } else if (kind === "reseller") {
      const o = owner(), r = o.resellers.find((x) => x.id === id); if (!r) return; const t = r.totals || {}, b = { activo: ["Plan activo", "ok"], pendiente: ["Pendiente de pago", "warn"], suspendido: ["Suspendido", "off"], sin_plan: ["Sin plan", "off"] }[r.planStatus] || ["—", "off"];
      modal(`<div class="eyebrow">Marca blanca</div><h3>${esc(r.brand)} <span class="tbadge ${b[1]}">${b[0]}</span></h3>
        <div class="dgrid">${row("Responsable", esc(r.name))}${row("Email", esc(r.email))}${row("Plan", `${esc(r.planName || "—")} ${r.planPrice != null ? `· ${money(r.planPrice)}/mes` : ""}`)}${row("Próxima cuota", r.planNext ? fdate(Date.parse(r.planNext)) : "—")}${row("Clientes", r.customers)}${row("Afiliados", r.affiliates.length)}${row("Vendido por afiliados", money(t.gross))}${row("Comisión de afiliados", money(t.aff))}${row(`Tu parte (${pct(r.platformPct)})`, money(t.platform))}${row("Por liquidar contigo", `<span style="color:#d98200">${money(t.platformDue)}</span>`)}${row("Le queda a la marca", money(t.net))}</div>
        <form class="inline" data-form="n-resplan" data-id="${esc(r.id)}"><label>Plan<select name="plan">${o.plans.map((p) => `<option value="${esc(p.id)}"${p.id === r.planId ? " selected" : ""}>${esc(p.name)} · ${money(p.price)}</option>`).join("")}</select></label><label>Estado<select name="status">${["activo", "pendiente", "suspendido", "sin_plan"].map((s) => `<option value="${s}"${s === r.planStatus ? " selected" : ""}>${{ activo: "Activo", pendiente: "Pendiente de pago", suspendido: "Suspendido", sin_plan: "Sin plan" }[s]}</option>`).join("")}</select></label><label>Tu % sobre sus afiliados<input name="pct" type="number" min="0" max="50" step="1" value="${r.platformPct}"></label><button class="btn sm" type="submit">Guardar</button><div class="msg" role="status"></div></form>
        <div class="row" style="margin-top:12px"><button class="btn" data-action="n-planpaid" data-id="${esc(r.id)}">💳 Cuota del mes recibida</button>${num(t.platformDue) > 0 ? `<button class="btn ghost" data-action="n-platpaid" data-id="${esc(r.id)}">Marcar mi ${money(t.platformDue)} como cobrado</button>` : ""}</div>
        ${r.invoices && r.invoices.length ? `<h4 style="margin-top:14px">Cuotas registradas</h4>${r.invoices.slice(0, 6).map((i) => row(fdate(Date.parse(i.period)), `${money(i.amount)} · ${esc(i.status)}`)).join("")}` : ""}`);
    } else if (kind === "direct") {
      const o = owner(), d = o.direct.find((x) => x.id === id); if (!d) return;
      modal(`<div class="eyebrow">Afiliado directo</div><h3>${esc(d.name)} <span class="tbadge ${state(d)[1]}">${state(d)[0]}</span></h3><div class="dgrid">${row("Email", esc(d.email))}${row("Código", `<code>${esc(d.code)}</code>`)}${row("Su comisión", pct(d.rate))}${row("Clientes traídos", d.customers)}${row("Pedidos", d.orders)}${row("Vendido", money(d.gross))}${row("Pendiente de pago", money(d.pending))}${row("Pagado", money(d.paid))}</div>
        <p class="muted" style="margin-top:10px">Para pagar sus comisiones o cambiar su % usa la sección <b>Afiliados</b>.</p><a class="btn" href="#/admin/afiliados" data-action="close-btn">Ir a Afiliados</a>`);
    } else if (kind === "me" || kind === "group") {
      toast(kind === "me" ? "Este eres tú: de aquí cuelga toda la red." : "Pulsa uno de los nodos de abajo para ver sus datos.");
    }
  }

  function addForm() {
    init(); const n = my(); if (!n) return;
    if (n.planStatus !== "activo") return toast("Primero elige un plan y espera a que lo activemos.");
    const ex = (r) => splitDemo(100, r, n.platformPct);
    modal(`<div class="eyebrow">Tu red</div><h3>Agregar afiliado</h3><form class="f" data-form="n-addsub" novalidate>
      <label>Nombre<input name="name" required maxlength="80" autocomplete="off"></label><label>Email<input name="email" type="email" maxlength="120"></label><label>Teléfono / WhatsApp<input name="phone" maxlength="30"></label>
      <label>Su comisión (% de cada venta)<input name="rate" type="number" min="0" max="${Math.min(80, 100 - n.platformPct)}" step="1" value="${n.defaultRate}" id="n-rate"></label>
      <p class="muted" id="n-prev">De una venta de ${money(100)}: él recibe ${money(ex(n.defaultRate).a)}, nosotros ${money(ex(n.defaultRate).p)} (${pct(n.platformPct)}) y a ti te quedan ${money(ex(n.defaultRate).n)}.</p>
      <button class="btn" type="submit">Crear afiliado</button><div class="msg" role="status"></div></form>`);
    const inp = document.getElementById("n-rate"); inp.addEventListener("input", () => { const e = ex(num(inp.value)); document.getElementById("n-prev").textContent = `De una venta de ${money(100)}: él recibe ${money(e.a)}, nosotros ${money(e.p)} (${pct(n.platformPct)}) y a ti te quedan ${money(e.n)}.`; });
  }

  /* ======================= Acciones ======================= */
  const done = (r, okMsg) => { if (r && r.ok) { $modal().innerHTML = ""; toast(okMsg); route(true); } else toast((r && r.error) || "No se pudo completar."); };
  async function click(act, el) {
    init(); const id = el.dataset.id, a = A();
    if (act === "n-open") return detail(el.dataset.kind, id);
    if (act === "n-add") return addForm();
    if (act === "n-plan") { if (!confirm("¿Elegir este plan? Quedará pendiente hasta que confirmemos tu pago.")) return; return done(await a.choosePlan(id), "Plan solicitado ✅ Te avisaremos al activarlo."); }
    if (act === "n-paysub") return done(await a.paySub(id), "Pago registrado ✅");
    if (act === "n-togsub") return done(await a.setSub(id, { status: el.dataset.v }), el.dataset.v === "activo" ? "Afiliado activado ✅" : "Afiliado desactivado");
    if (act === "n-osub") return done(await a.ownerSetSub(id, el.dataset.v), "Hecho ✅");
    if (act === "n-planpaid") return done(await a.ownerPlanPaid(id), "Cuota registrada y plan activo ✅");
    if (act === "n-platpaid") return done(await a.ownerPlatformPaid(id), "Liquidación registrada ✅");
  }
  async function submit(kind, f, d, say) {
    init(); const a = A();
    if (kind === "n-addsub") {
      if ((d.name || "").trim().length < 2) return say("Escribe el nombre.", "err");
      const r = await a.addSub({ name: d.name.trim(), email: (d.email || "").trim(), phone: (d.phone || "").trim(), rate: num(d.rate) });
      if (!r.ok) return say(r.error || "No se pudo crear.", "err"); $modal().innerHTML = ""; toast(`Afiliado creado ✅ Código ${r.code}`); route(true);
    } else if (kind === "n-subrate") { const r = await a.setSub(f.dataset.id, { rate: num(d.rate) }); if (!r.ok) return say(r.error || "Porcentaje no válido.", "err"); done(r, "Porcentaje actualizado ✅");
    } else if (kind === "n-defrate") { const r = await a.setDefaultRate(num(d.rate)); if (!r.ok) return say(r.error || "Porcentaje no válido.", "err"); toast("Guardado ✅"); route(true);
    } else if (kind === "n-resplan") { const r = await a.ownerSetPlan(f.dataset.id, { plan: d.plan, status: d.status, pct: num(d.pct) }); if (!r.ok) return say(r.error || "No se pudo guardar.", "err"); done(r, "Marca actualizada ✅");
    } else if (kind === "n-plan-save") {
      const limits = {}; String(d.limits || "").split("\n").map((l) => l.trim()).filter(Boolean).forEach((l) => { const [k, v] = l.split(":"); if (k && Number.isFinite(Number(v))) limits[k.trim()] = Number(v); });
      const id = f.dataset.id || String(d.id || "").trim().toLowerCase(); if (!/^[a-z0-9]{1,12}$/.test(id)) return say("El código solo admite letras y números (máx. 12).", "err");
      const r = await a.ownerSavePlan({ id, name: String(d.name || "").trim(), price: num(d.price), limits, maxAff: d.max ? num(d.max) : null, active: !!f.active ? f.active.checked : true });
      if (!r.ok) return say(r.error || "No se pudo guardar el plan.", "err"); toast("Plan guardado ✅"); route(true);
    }
  }

  window.CMP_NET = { myView, ownerView, click, submit, local: L };
})();
