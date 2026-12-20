/* Extensión del almacén para el back office (equipo, entregas, chat interno, contenido, estadísticas).
   MODO DEMO: usa el mismo localStorage. Para producción se sustituye por Supabase/GHL con la misma interfaz. */
(function () {
  const S = window.CMP_STORE, db = S._db(), save = S._save, uid = S._uid;
  const isStaff = (u) => u && (u.role === "owner" || u.role === "admin" || u.role === "worker");
  const log = (text, by) => { db.activity.push({ id: uid(), ts: Date.now(), text, by: by || "" }); if (db.activity.length > 200) db.activity.shift(); };
  const byId = (id) => db.users.find((u) => u.id === id) || null;

  Object.assign(S, {
    isStaff, userById: byId, log,
    hasStaff() { return db.users.some(isStaff); },
    staff() { return db.users.filter(isStaff); },
    clients() { return db.users.filter((u) => !isStaff(u)); },

    /* ---- equipo ---- */
    async createOwner({ name, email, password }) {
      if (S.hasStaff()) return { ok: false, error: "Ya existe un superadmin." };
      return S._mk({ name, email, password, role: "owner" });
    },
    async addStaff(d) { return S._mk({ name: d.name, email: d.email, password: d.password, role: d.role === "owner" ? "owner" : "worker" }); },
    async _mk({ name, email, password, role }) {
      email = email.trim().toLowerCase();
      if (db.users.some((u) => u.email === email)) return { ok: false, error: "Ya existe una cuenta con ese email." };
      const salt = uid();
      const u = { id: uid(), name: name.trim(), email, phone: "", salt, pass: await S._hash(password, salt), createdAt: Date.now(), role, active: true };
      db.users.push(u); log("Nuevo miembro del equipo: " + u.name); save();
      return { ok: true, user: u };
    },
    setActive(id, on) { const u = byId(id); if (u && u.role !== "owner") { u.active = !!on; save(); } },
    loginAs(id) { S._sess.set(id); },

    /* ---- pedidos ---- */
    allOrders() { return db.orders.slice().sort((a, b) => b.createdAt - a.createdAt); },
    setStatus(id, status, by) { const o = S.order(id); if (!o) return; o.status = status; o.updatedAt = Date.now(); if (status === "listo") o.deliveredAt = Date.now(); else delete o.deliveredAt; log(`${o.title}: ${status}`, by); save(); },
    assign(id, staffId, by) { const o = S.order(id); if (!o) return; o.assignee = staffId || null; o.updatedAt = Date.now(); const w = byId(staffId); log(`${o.title}: asignado a ${w ? w.name : "nadie"}`, by); save(); },
    /* ---- difusiones (promociones, formación, avisos) ---- */
    _bSees(b, userId) { const has = db.orders.some((o) => o.userId === userId); return b.audience === "all" || (b.audience === "buyers" && has) || (b.audience === "nobuyers" && !has); },
    broadcasts(userId) {
      const now = Date.now(), r = (db.bReads || {})[userId] || [];
      return (db.broadcasts || []).filter((b) => (!b.expires || b.expires > now) && S._bSees(b, userId)).map((b) => Object.assign({}, b, { read: r.includes(b.id) })).sort((a, b) => b.ts - a.ts);
    },
    unreadBroadcasts(userId) { return S.broadcasts(userId).filter((b) => !b.read).length; },
    markBroadcastsRead(userId) { const m = (db.bReads = db.bReads || {}); const l = (m[userId] = m[userId] || []); let ch = false; S.broadcasts(userId).forEach((b) => { if (!b.read) { l.push(b.id); ch = true; } }); if (ch) save(); },
    allBroadcasts() {
      const cl = S.clients().filter((u) => u.active !== false);
      return (db.broadcasts || []).slice().sort((a, b) => b.ts - a.ts).map((b) => { const aud = cl.filter((u) => S._bSees(b, u.id)); return Object.assign({}, b, { audienceCount: aud.length, reads: aud.filter((u) => ((db.bReads || {})[u.id] || []).includes(b.id)).length }); });
    },
    async createBroadcast(d, alsoChat, by) {
      const b = { id: uid(), kind: d.kind, title: d.title, body: d.body, ctaLabel: d.ctaLabel, ctaUrl: d.ctaUrl, audience: d.audience, expires: d.expires || null, ts: Date.now() };
      (db.broadcasts = db.broadcasts || []).push(b);
      let n = 0;
      if (alsoChat) S.clients().filter((u) => u.active !== false && S._bSees(b, u.id)).forEach((u) => { S.staffSend(u.id, by, b.title + "\n" + b.body + (b.ctaUrl ? "\n" + b.ctaLabel + ": " + b.ctaUrl : ""), [], null); n++; });
      db.activity.push({ id: uid(), ts: Date.now(), text: "Difusión enviada: " + b.title }); save();
      return { ok: true, chat: n };
    },
    deleteBroadcast(id) { db.broadcasts = (db.broadcasts || []).filter((b) => b.id !== id); save(); },
    /* ---- agenda, equipo e invitaciones: solo con el servidor real ---- */
    async hostsPublic() { return []; }, async freeSlots() { return []; }, async bookSlot() { return { ok: false, error: "Solo con el servidor real." }; }, bookings() { return []; }, hostName() { return "Equipo"; }, cancelBooking() {}, myHost() { return null; }, async saveHost() { return { ok: false }; }, async addAvail() { return { ok: false }; }, async delAvail() {},
    setAccess() {}, staffAccepted() { return true; }, async completeInvite() { return { ok: false }; }, async reviewOrder() { return { ok: false, error: "Solo con el servidor real." }; },
    /* ---- planificador: solo con el servidor real ---- */
    posts() { return []; }, plan() { return { limit: 0, used: 0 }; }, async addPost() { return { ok: false, error: "Solo con el servidor real." }; }, setPost() {}, delPost() {},
    /* ---- marca blanca: solo con el servidor real ---- */
    async brandFor() { return null; }, myReseller() { return null; }, async applyReseller() { return { ok: false, error: "Solo con el servidor real." }; }, async updateBrand() { return { ok: false }; }, async claimReseller() { return false; },
    allResellers() { return []; }, setReseller() {},
    /* ---- afiliados: solo con el servidor real ---- */
    myAffiliate() { return null; }, async becomeAffiliate() { return { ok: false }; }, async claimReferral() { return false; }, setPayout() {},
    affiliateCfg() { return Object.assign({ rate: 20, terms: "" }, db.content.affiliate || {}); }, setAffiliateCfg(o) { db.content.affiliate = o; save(); },
    allAffiliates() { return []; }, allCommissions() { return []; }, setCommission() {}, setAffiliate() {},
    setPayStatus(id, status) { const o = S.order(id); if (o) { o.payStatus = status === "pagado" ? "pagado" : "pendiente"; log(`${o.title}: pago ${o.payStatus}`); save(); } },
    paymentInfo() { return db.content.payment || {}; },
    setPaymentInfo(d) { db.content.payment = d; save(); },
    setDue(id, date) { const o = S.order(id); if (o) { o.due = date || ""; save(); } },
    addNote(id, text, by) { const o = S.order(id); if (o) { (o.notes = o.notes || []).push({ id: uid(), by, text, ts: Date.now() }); save(); } },
    addFiles(id, files) { const o = S.order(id); if (o) { o.files = (o.files || []).concat(files.map((f) => Object.assign({ id: uid(), ts: Date.now() }, f))); save(); } },
    removeFile(id, fid) { const o = S.order(id); if (o) { o.files = (o.files || []).filter((f) => f.id !== fid); save(); } },
    deliver(id, by, text) {
      const o = S.order(id); if (!o) return;
      const w = byId(by);
      S.setStatus(id, "listo", by);
      db.messages.push({ id: uid(), userId: o.userId, from: "team", by: w ? w.name : "Equipo", text: text || `Tu pedido «${o.title}» está listo. Ya puedes descargarlo.`, ts: Date.now(), read: false, rs: true, orderId: id, files: (o.files || []).map((f) => ({ name: f.name, type: f.type, dataUrl: f.dataUrl })) });
      log(`Entregado: ${o.title}`, by); save();
    },

    /* ---- mensajes con clientes ---- */
    threads() {
      const map = {};
      db.messages.forEach((m) => { const t = (map[m.userId] = map[m.userId] || { userId: m.userId, last: m, unread: 0 }); if (m.ts >= t.last.ts) t.last = m; if (m.from === "client" && !m.rs) t.unread++; });
      return Object.values(map).filter((t) => byId(t.userId)).sort((a, b) => b.last.ts - a.last.ts);
    },
    staffUnread() { return db.messages.filter((m) => m.from === "client" && !m.rs).length; },
    markReadStaff(userId) { let ch = false; db.messages.forEach((m) => { if (m.userId === userId && m.from === "client" && !m.rs) { m.rs = true; ch = true; } }); if (ch) save(); },
    staffSend(userId, by, text, files, orderId) {
      const w = byId(by);
      db.messages.push({ id: uid(), userId, from: "team", by: w ? w.name : "Equipo", text, ts: Date.now(), read: false, rs: true, orderId: orderId || null, files: files || [] });
      save();
    },

    /* ---- chat interno ---- */
    channels(staffId) { return ["general"].concat(S.staff().filter((u) => u.id !== staffId).map((u) => "dm:" + [staffId, u.id].sort().join(":"))); },
    teamMsgs(ch) { return db.team.filter((m) => m.ch === ch).sort((a, b) => a.ts - b.ts); },
    teamSend(ch, from, text, files) { db.team.push({ id: uid(), ch, from, text, ts: Date.now(), files: files || [] }); save(); },
    teamSeen(staffId, ch) { (db.seen[staffId] = db.seen[staffId] || {})[ch] = Date.now(); save(); },
    teamUnread(staffId, ch) { const seen = (db.seen[staffId] || {})[ch] || 0; return db.team.filter((m) => m.ch === ch && m.from !== staffId && m.ts > seen).length; },
    teamUnreadAll(staffId) { return S.channels(staffId).reduce((a, c) => a + S.teamUnread(staffId, c), 0); },

    /* ---- actividad ---- */
    activity(n) { return db.activity.slice(-n).reverse(); },

    /* ---- contenido editable (catálogo, packs, novedades, cursos, portfolio) ---- */
    content() { return db.content; },
    setService(id, patch) { const c = (db.content.services = db.content.services || {}); c[id] = Object.assign(c[id] || {}, patch); save(); },
    setPack(id, patch) { const c = (db.content.packs = db.content.packs || {}); c[id] = Object.assign(c[id] || {}, patch); save(); },
    setList(key, list) { db.content[key] = list; save(); },
    portfolio() { return db.content.portfolio || []; },
    applyContent(D) {
      const c = db.content;
      D.services.forEach((s) => { const o = c.services && c.services[s.id]; if (o) Object.assign(s, o); });
      D.packs.forEach((p) => { const o = c.packs && c.packs[p.id]; if (o) Object.assign(p, o); });
      if (c.news) { D.news.length = 0; c.news.forEach((n) => D.news.push(n)); }
      if (c.courses) { D.courses.length = 0; c.courses.forEach((n) => D.courses.push(n)); }
      if (D.samples) { D._s0 = D._s0 || JSON.parse(JSON.stringify(D.samples)); Object.keys(D._s0).forEach((k) => { D.samples[k] = JSON.parse(JSON.stringify(D._s0[k])); }); const cs = c.samples || {}; Object.keys(cs).forEach((k) => { D.samples[k] = Object.assign({}, D.samples[k] || {}, cs[k]); }); }
    },

    /* ---- respaldo ---- */
    exportJSON() { return JSON.stringify(db, null, 1); },
    resetAll() { try { localStorage.removeItem("cmp.v1"); } catch (e) {} location.hash = "#/"; location.reload(); },

    /* ---- datos de ejemplo para ver el back office con vida ---- */
    seedDemo() {
      if (db.users.some((u) => u.demo)) return false;
      const staff = S.staff(), D = window.CMP_DATA, now = Date.now(), H = 36e5, DAY = 24 * H;
      const people = [["María Soler", "Discoteca Misón"], ["Dani Ortega", "DJ Dani O."], ["Producciones Nova", "Nova Events"], ["Lucía Vega", "Cantante"], ["Radio Costa FM", "Radio Costa"], ["Club Terraza 21", "Terraza 21"]];
      const cl = people.map((p, i) => { const u = { id: uid(), name: p[0], email: "demo" + (i + 1) + "@ejemplo.test", phone: "600 00" + i + " 000", salt: "x", pass: "!", createdAt: now - (20 - i * 2) * DAY, role: "client", active: true, demo: true, company: p[1] }; db.users.push(u); return u; });
      const st = ["recibido", "produccion", "listo"];
      const plan = [[0, "flyer", 2, 5], [0, "logo", 1, 9], [1, "musica", 1, 3], [2, "spot", 0, 1], [3, "web", 1, 4], [4, "musica", 2, 12], [5, "flyer", 2, 6], [1, "flyer", 0, 0], [2, "flyer", 1, 2], [3, "logo", 2, 15], [4, "spot", 1, 3], [5, "auto", 0, 0], [0, "flyer", 2, 18], [2, "musica", 2, 10]];
      plan.forEach(([ci, sid, si, ago], k) => {
        const sv = D.services.find((x) => x.id === sid), c = cl[ci], created = now - ago * DAY - k * H, w = staff.length ? staff[k % staff.length] : null;
        const o = { id: uid(), userId: c.id, kind: "service", refId: sid, refTitle: sv.title, title: sv.title, price: sv.price, brief: "Proyecto para " + c.company + " (ejemplo)", status: st[si], createdAt: created, updatedAt: created + 6 * H, assignee: si === 0 && k % 2 ? null : (w && w.id), notes: [], files: [], due: new Date(created + 4 * DAY).toISOString().slice(0, 10), demo: true };
        if (si === 2) o.deliveredAt = created + 2 * DAY;
        db.orders.push(o);
      });
      [[0, "client", "Hola, ¿para cuándo está el flyer del sábado?", 3 * H], [0, "team", "¡Hola María! Lo tenemos en producción, hoy lo recibes.", 2 * H], [1, "client", "¿Podéis añadir mi logo nuevo al jingle?", 5 * H], [3, "client", "Buenas, ¿cómo va la web?", 1 * H]].forEach(([i, from, text, ago]) =>
        db.messages.push({ id: uid(), userId: cl[i].id, from, text, ts: now - ago, read: from === "client", rs: from === "team", by: from === "team" ? "Equipo" : undefined }));
      log("Datos de ejemplo cargados"); save(); return true;
    },
    clearDemo() {
      const ids = db.users.filter((u) => u.demo).map((u) => u.id);
      db.users = db.users.filter((u) => !u.demo);
      db.orders = db.orders.filter((o) => !ids.includes(o.userId));
      db.messages = db.messages.filter((m) => !ids.includes(m.userId));
      db.calls = db.calls.filter((c) => !ids.includes(c.userId));
      save();
    }
  });
})();
