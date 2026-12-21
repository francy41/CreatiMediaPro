/* Almacén REAL sobre Supabase (cuentas, pedidos, mensajes, archivos, contenido).
   Se activa solo si js/config.js tiene SUPABASE_URL y SUPABASE_KEY. Si no, la web usa el modo demo (localStorage).
   Mantiene la misma interfaz que store.js / store-admin.js: las pantallas no cambian.
   Estrategia: caché en memoria + escrituras optimistas + recarga completa ante cambios en tiempo real.
   La seguridad real está en la base de datos (RLS y funciones); esto solo es la capa de cliente. */
(function () {
  const C = window.CMP_CONFIG, S = window.CMP_STORE;
  if (!C.SUPABASE_URL || !C.SUPABASE_KEY || !window.supabase) return;

  const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === "x" ? r : (r & 3) | 8).toString(16); }));
  const ms = (s) => (s ? new Date(s).getTime() : 0);
  const isStaff = (u) => !!u && (u.role === "owner" || u.role === "admin" || u.role === "worker");
  const empty = () => ({ me: null, profiles: [], orders: [], messages: [], calls: [], progress: {}, team: [], seen: {}, activity: [], invites: [], content: {}, ownerExists: false, pay: {}, broadcasts: [], bReads: {}, bStats: {}, aff: null, affAll: { affiliates: [], commissions: [], referrals: [] }, res: null, resAll: [], resCust: [], bookings: [], host: null, staffAcc: {}, posts: [], plan: { limit: 0, used: 0 } });
  let db = empty(), loading = null, timer = null, lastSeenWrite = {};

  const fail = (what) => (e) => { console.error(what, e); if (window.CMP_UI) window.CMP_UI.toast("No se pudo guardar. Reintentando…"); loadAll().then(() => S.onChange && S.onChange()); };
  const run = (what, p) => Promise.resolve(p).then((r) => { if (r && r.error) throw r.error; return r; }).catch(fail(what));
  const metaFiles = (files) => (files || []).map((f) => ({ name: f.name, type: f.type || "", size: f.size || 0, path: f.path }));

  /* ---- mapeos fila → objeto de las pantallas ---- */
  const mProfile = (r) => ({ id: r.id, name: r.name, email: r.email, phone: r.phone, company: r.company, role: r.role, perms: r.perms || [], svcs: r.svcs || null, active: r.active, createdAt: ms(r.created_at) });
  const mFile = (f) => ({ id: f.id, name: f.name, type: f.type, size: Number(f.size) || 0, path: f.path, ts: ms(f.created_at), dataUrl: "" });
  const mOrder = (r) => ({ id: r.id, userId: r.user_id, kind: r.kind, refId: r.ref_id, refTitle: r.ref_title, title: r.title, price: Number(r.price), brief: r.brief, status: r.status, payMethod: r.pay_method, payStatus: r.pay_status, review: r.review_status || "", reviewNote: r.review_note || "", recurring: !!r.recurring, assignee: r.assignee, due: r.due || "", createdAt: ms(r.created_at), updatedAt: ms(r.updated_at), deliveredAt: ms(r.delivered_at) || undefined,
    notes: (r.order_notes || []).map((n) => ({ id: n.id, by: n.author_id, text: n.text, ts: ms(n.created_at) })).sort((a, b) => a.ts - b.ts),
    files: (r.order_files || []).map(mFile).sort((a, b) => a.ts - b.ts) });
  const mMsg = (r) => ({ id: r.id, userId: r.user_id, from: r.from_role, by: r.by_name, authorId: r.author_id, text: r.text, files: (r.files || []).map((f) => Object.assign({ dataUrl: "" }, f)), orderId: r.order_id, read: r.read_client, rs: r.read_staff, ts: ms(r.created_at) });
  const mCall = (r) => ({ id: r.id, userId: r.user_id, date: r.date, time: r.time, topic: r.topic, notes: r.notes, status: r.status, createdAt: ms(r.created_at) });
  const mTeam = (r) => ({ id: r.id, ch: r.channel, from: r.author_id, text: r.text, files: (r.files || []).map((f) => Object.assign({ dataUrl: "" }, f)), ts: ms(r.created_at) });

  async function signAll() {
    const paths = new Set();
    db.orders.forEach((o) => o.files.forEach((f) => paths.add(f.path)));
    db.messages.forEach((m) => m.files.forEach((f) => paths.add(f.path)));
    db.team.forEach((m) => m.files.forEach((f) => paths.add(f.path)));
    if (!paths.size) return;
    const { data } = await sb.storage.from("files").createSignedUrls([...paths], 60 * 60 * 24);
    const map = {}; (data || []).forEach((d) => { if (d.signedUrl) map[d.path] = d.signedUrl; });
    const put = (f) => { f.dataUrl = map[f.path] || ""; };
    db.orders.forEach((o) => o.files.forEach(put)); db.messages.forEach((m) => m.files.forEach(put)); db.team.forEach((m) => m.files.forEach(put));
  }

  async function loadContent() {
    const { data } = await sb.from("site_content").select("key,value");
    const c = {}; (data || []).forEach((r) => { c[r.key] = r.value; }); db.content = c;
  }

  async function loadAll() {
    if (loading) return loading;
    loading = (async () => {
      try {
        const { data: sess } = await sb.auth.getSession();
        const uid = sess.session && sess.session.user.id;
        const next = empty();
        const own = await sb.rpc("has_owner"); next.ownerExists = !!own.data;
        db = Object.assign(next, { content: db.content });
        await loadContent();
        if (!uid) return;
        const me = await sb.from("profiles").select("*").eq("id", uid).maybeSingle();
        if (!me.data) return;
        db.me = mProfile(me.data);
        if (db.me.active === false) { await sb.auth.signOut(); db.me = null; return; }
        const staff = isStaff(db.me);
        const q = [
          sb.from("profiles").select("*"),
          sb.from("orders").select("*, order_notes(*), order_files(*)").order("created_at", { ascending: false }),
          sb.from("messages").select("*").order("created_at", { ascending: false }).limit(1000),
          sb.from("calls").select("*"),
          sb.from("progress").select("*")
        ];
        if (staff) q.push(sb.from("team_messages").select("*").order("created_at", { ascending: false }).limit(1000), sb.from("team_seen").select("*"), sb.from("activity").select("*").order("created_at", { ascending: false }).limit(200));
        if (db.me.role === "owner") q.push(sb.from("staff_invites").select("*").eq("used", false).order("created_at", { ascending: false }));
        const r = await Promise.all(q);
        db.profiles = (r[0].data || []).map(mProfile);
        db.orders = (r[1].data || []).map(mOrder);
        db.messages = (r[2].data || []).map(mMsg).sort((a, b) => a.ts - b.ts);
        db.calls = (r[3].data || []).map(mCall);
        (r[4].data || []).forEach((p) => { (db.progress[p.course_id] = db.progress[p.course_id] || []).push(p.lesson_id); });
        if (staff) {
          db.team = (r[5].data || []).map(mTeam).sort((a, b) => a.ts - b.ts);
          (r[6].data || []).forEach((s) => { db.seen[s.channel] = ms(s.seen_at); });
          db.activity = (r[7].data || []).map((a) => ({ id: a.id, by: a.by_id, text: a.text, ts: ms(a.created_at) })).reverse();
        }
        if (db.me.role === "owner") db.invites = (r[staff ? 8 : 5].data || []).map((i) => ({ email: i.email, role: i.role, code: i.code, ts: ms(i.created_at) }));
        const bq = await Promise.all([sb.from("broadcasts").select("*").order("created_at", { ascending: false }).limit(200), sb.from("broadcast_reads").select("*")]);
        db.broadcasts = (bq[0].data || []).map((b) => ({ id: b.id, kind: b.kind, title: b.title, body: b.body, ctaLabel: b.cta_label, ctaUrl: b.cta_url, audience: b.audience, expires: b.expires_at ? ms(b.expires_at) : null, ts: ms(b.created_at) }));
        db.bReads = {}; (bq[1].data || []).forEach((x) => { (db.bReads[x.user_id] = db.bReads[x.user_id] || []).push(x.broadcast_id); });
        if (staff) { const aq = await Promise.all([sb.from("affiliates").select("*"), sb.from("commissions").select("*").order("created_at", { ascending: false }), sb.from("referrals").select("*")]); db.affAll = { affiliates: aq[0].data || [], commissions: aq[1].data || [], referrals: aq[2].data || [] }; }
        else { const ar = await sb.rpc("my_affiliate"); db.aff = ar.data || null; const rr = await sb.rpc("my_reseller"); db.res = rr.data || null; const pq = await Promise.all([sb.from("planner_posts").select("*").order("scheduled_at"), sb.rpc("planner_status")]); db.posts = pq[0].data || []; db.plan = pq[1].data || { limit: 0, used: 0 }; }
        if (staff) { const rq = await Promise.all([sb.from("resellers").select("*"), sb.from("reseller_customers").select("*")]); db.resAll = rq[0].data || []; db.resCust = rq[1].data || []; }
        if (db.me.role === "owner") setTimeout(() => S.syncCatalog(), 1500);
        db.net = null; db.netOwner = null;
        if (db.me.role === "owner") { const nr = await sb.rpc("owner_network"); db.netOwner = nr.data || null; } else if (!staff) { const nr = await sb.rpc("my_network"); db.net = nr.data || null; }
        const bkq = await sb.from("bookings").select("*").order("starts_at"); db.bookings = (bkq.data || []).map((b) => ({ id: b.id, hostId: b.host_id, userId: b.user_id, start: b.starts_at, end: b.ends_at, topic: b.topic, status: b.status, room: b.room_url }));
        db.hostNames = {}; { const hp = await sb.rpc("hosts_public"); (hp.data || []).forEach((x) => { db.hostNames[x.id] = x.name; }); }
        if (staff && (db.me.role === "owner" || (db.me.perms || []).includes("agenda"))) { const hq = await sb.rpc("my_host"); db.host = hq.data || null; }
        if (db.me.role === "owner") { const sq = await sb.rpc("staff_status"); db.staffAcc = {}; (sq.data || []).forEach((x) => { db.staffAcc[x.id] = !!x.accepted; }); }
        const ps = await sb.from("payment_settings").select("data").eq("id", 1).maybeSingle(); db.pay = (ps.data && ps.data.data) || {};
        await signAll();
      } catch (e) { console.error("loadAll", e); }
      finally { loading = null; }
    })();
    return loading;
  }
  const schedule = () => { clearTimeout(timer); timer = setTimeout(() => loadAll().then(() => { S.applyContent(window.CMP_DATA); S.onChange && S.onChange(); }), 350); };
  const authErr = (e) => {
    const m = (e && e.message) || "";
    if (/already registered|already been registered/i.test(m)) return "Ya existe una cuenta con ese email.";
    if (/invalid login/i.test(m)) return "Email o contraseña incorrectos.";
    if (/email not confirmed/i.test(m)) return "Confirma tu email: te enviamos un enlace.";
    if (/password/i.test(m)) return "La contraseña no es válida (mínimo 8 caracteres).";
    if (/rate limit|too many/i.test(m)) return "Demasiados intentos. Espera unos minutos.";
    return m || "No se pudo completar la operación.";
  };
  const logAct = (text) => { const me = db.me; if (!me) return; db.activity.push({ id: uuid(), by: me.id, text, ts: Date.now() }); run("activity", sb.from("activity").insert({ by_id: me.id, text })); };
  const saveContent = (key, value) => { db.content[key] = value; return run("content", sb.from("site_content").upsert({ key, value, updated_at: new Date().toISOString() })); };

  const API = {
    cloud: true,
    maxUpload: 45e6,
    onChange: null,
    async init() {
      try {
        const h = location.hash || "";
        if (/access_token=/.test(h)) {
          const q = new URLSearchParams(h.replace(/^#\/?/, "")), at = q.get("access_token"), rt = q.get("refresh_token");
          if (at && rt) { const r = await sb.auth.setSession({ access_token: at, refresh_token: rt }); if (!r.error) { S.inviteMode = q.get("type") === "invite" || q.get("type") === "recovery"; } }
          history.replaceState(null, "", location.pathname + (S.inviteMode ? "#/equipo/invitacion" : "#/"));
        } else if (/error_description=/.test(h)) { history.replaceState(null, "", location.pathname + "#/equipo"); S.linkError = true; }
      } catch (e) {}
      await loadAll();
      sb.channel("cmp-live").on("postgres_changes", { event: "*", schema: "public" }, schedule).subscribe();
      sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_OUT" && db.me) { const c = db.content, o = db.ownerExists; db = empty(); db.content = c; db.ownerExists = o; setTimeout(() => { S.onChange && S.onChange(true); }, 0); } });
    },

    /* ---- sesión ---- */
    user() { return db.me; },
    async register({ name, email, phone, password }) {
      const { data, error } = await sb.auth.signUp({ email: email.trim().toLowerCase(), password, options: { data: { name: name.trim(), phone: phone.trim(), terms_version: (window.CMP_DATA && window.CMP_DATA.TERMS_VERSION) || "1" } } });
      if (error) return { ok: false, error: authErr(error) };
      if (data.user && data.user.identities && data.user.identities.length === 0) return { ok: false, error: "Ya existe una cuenta con ese email." };
      if (!data.session) return { ok: true, pending: true };
      await loadAll(); return { ok: true, user: db.me };
    },
    async login({ email, password }) {
      const { error } = await sb.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
      if (error) return { ok: false, error: authErr(error) };
      await loadAll();
      if (!db.me) return { ok: false, error: "Esta cuenta está desactivada." };
      return { ok: true, user: db.me };
    },
    logout() { const c = db.content, o = db.ownerExists; db = empty(); db.content = c; db.ownerExists = o; sb.auth.signOut(); },
    async createOwner({ name, email, password, code }) {
      email = email.trim().toLowerCase();
      const chk = await sb.rpc("check_access_code", { p_email: email, p_code: (code || "").trim() });
      if (!chk.data) return { ok: false, error: "Código de acceso no válido, ya usado o sin invitación para ese email." };
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { name: name.trim(), access_code: code.trim() } } });
      if (error) return { ok: false, error: authErr(error) };
      if (!data.session) return { ok: true, pending: true };
      await loadAll(); return { ok: true, user: db.me };
    },
    loginAs() {},
    hasStaff() { return db.ownerExists || db.profiles.some(isStaff); },
    isStaff,

    /* ---- pedidos (cliente) ---- */
    orders(userId) { return db.orders.filter((o) => o.userId === userId).sort((a, b) => b.createdAt - a.createdAt); },
    order(id) { return db.orders.find((o) => o.id === id) || null; },
    createOrder(userId, o) {
      const order = Object.assign({ id: uuid(), userId, status: "recibido", createdAt: Date.now(), updatedAt: Date.now(), assignee: null, notes: [], files: [], due: "" }, o);
      db.orders.unshift(order);
      order._saved = run("order", sb.from("orders").insert({ id: order.id, user_id: userId, kind: order.kind, ref_id: order.refId, ref_title: order.refTitle, title: order.title, price: order.price, brief: order.brief || "", pay_method: order.payMethod || "pendiente", pay_status: "pendiente", recurring: !!order.recurring }));
      return order;
    },
    advance() { return null; },
    STATUS: ["recibido", "produccion", "listo"],

    /* ---- mensajes (cliente) ---- */
    messages(userId) { return db.messages.filter((m) => m.userId === userId).sort((a, b) => a.ts - b.ts); },
    unread(userId) { return db.messages.filter((m) => m.userId === userId && m.from === "team" && !m.read).length; },
    markRead(userId) { if (!S.unread(userId)) return; db.messages.forEach((m) => { if (m.userId === userId && m.from === "team") m.read = true; }); run("read", sb.rpc("mark_read_client")); },
    sendMessage(userId, text) {
      const m = { id: uuid(), userId, from: "client", by: db.me ? db.me.name : "", authorId: userId, text, files: [], read: true, rs: false, ts: Date.now() };
      db.messages.push(m);
      run("msg", sb.from("messages").insert({ id: m.id, user_id: userId, from_role: "client", author_id: userId, by_name: m.by, text, read_client: true, read_staff: false }));
    },

    /* ---- llamadas ---- */
    calls(userId) { return db.calls.filter((c) => c.userId === userId).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)); },
    requestCall(userId, c) {
      const call = Object.assign({ id: uuid(), userId, status: "solicitada", createdAt: Date.now() }, c); db.calls.push(call);
      run("call", sb.from("calls").insert({ id: call.id, user_id: userId, date: c.date, time: c.time, topic: c.topic || "", notes: c.notes || "" })); return call;
    },
    cancelCall(id) { const c = db.calls.find((x) => x.id === id); if (c) c.status = "cancelada"; run("cancel", sb.rpc("cancel_call", { p_id: id })); },

    /* ---- formación ---- */
    progress() { return db.progress; },
    toggleLesson(userId, courseId, lessonId) {
      const a = (db.progress[courseId] = db.progress[courseId] || []), i = a.indexOf(lessonId);
      if (i >= 0) { a.splice(i, 1); run("lesson", sb.from("progress").delete().eq("user_id", userId).eq("course_id", courseId).eq("lesson_id", lessonId)); }
      else { a.push(lessonId); run("lesson", sb.from("progress").upsert({ user_id: userId, course_id: courseId, lesson_id: lessonId })); }
    },
    updateUser(userId, d) {
      if (db.me) { db.me.name = d.name.trim(); db.me.phone = d.phone.trim(); }
      run("profile", sb.from("profiles").update({ name: d.name.trim(), phone: d.phone.trim() }).eq("id", userId)); return db.me;
    },

    /* ---- equipo / back office ---- */
    staff() { return db.profiles.filter(isStaff); },
    clients() { return db.profiles.filter((u) => !isStaff(u)); },
    userById(id) { return db.profiles.find((u) => u.id === id) || null; },
    async addStaff({ email, role, name, perms, svcs }) {
      role = ["owner", "admin"].includes(role) ? role : "worker";
      const body = { email: email.trim(), role, name: (name || "").trim(), perms: perms || [], svcs: svcs || null, siteUrl: location.origin + "/" };
      const r = await sb.functions.invoke("invite-staff", { body });
      if (r.data && r.data.ok) { await loadAll(); return { ok: true, code: r.data.code, emailed: !!r.data.emailed, reason: r.data.reason || "" }; }
      if (r.data && r.data.error) return { ok: false, error: r.data.error };
      const { data, error } = await sb.rpc("create_invite", { p_email: email.trim(), p_role: role, p_perms: perms || [], p_svcs: svcs || null });
      if (error) return { ok: false, error: /ya tiene cuenta/i.test(error.message) ? "Ese email ya tiene cuenta." : "No se pudo crear la invitación." };
      await loadAll(); return { ok: true, code: data, emailed: false };
    },
    setAccess(id, role, perms, svcs) { const u = S.userById(id); if (u && u.role !== "owner") { u.role = role; u.perms = perms; u.svcs = svcs; } return run("access", sb.rpc("set_staff_access", { p_id: id, p_role: role, p_perms: perms, p_svcs: svcs })); },
    staffAccepted(id) { return db.staffAcc[id] !== false; },
    async completeInvite(password) { const r = await sb.auth.updateUser({ password }); if (r.error) return { ok: false, error: /weak|short|least/i.test(r.error.message) ? "La contraseña es demasiado débil (mín. 8)." : "No se pudo guardar la contraseña." }; await loadAll(); return { ok: true, user: db.me }; },
    async reviewOrder(id, decision, note) { const r = await sb.rpc("review_order", { p_order: id, p_decision: decision, p_note: note || "" }); if (r.error) return { ok: false, error: /note_required/.test(r.error.message) ? "Cuéntanos qué cambios necesitas." : "No se pudo registrar tu respuesta." }; await loadAll(); return { ok: true }; },
    /* ---- agenda / videollamadas ---- */
    async hostsPublic() { const r = await sb.rpc("hosts_public"); return r.data || []; },
    async freeSlots(host, from, to) { const r = await sb.rpc("free_slots", { p_host: host, p_from: from, p_to: to }); return r.data || []; },
    async bookSlot(host, start, topic) { const r = await sb.rpc("book_slot", { p_host: host, p_start: start, p_topic: topic || "" }); if (r.error) return { ok: false, error: /taken/.test(r.error.message) ? "Ese horario ya no está disponible. Elige otro." : /too_many/.test(r.error.message) ? "Ya tienes 3 llamadas pendientes. Cancela una para reservar otra." : /forbidden/.test(r.error.message) ? "Solo las cuentas de cliente pueden reservar." : "No se pudo reservar." }; await loadAll(); return { ok: true }; },
    bookings() { return db.bookings; },
    hostName(id) { return db.hostNames && db.hostNames[id] || (S.userById(id) || {}).name || "Equipo"; },
    cancelBooking(id) { const b = db.bookings.find((x) => x.id === id); if (b) b.status = "cancelada"; return run("cancelbk", sb.rpc("cancel_booking", { p_id: id })); },
    myHost() { return db.host; },
    async saveHost(h) { const r = await sb.rpc("setup_host", { p_enabled: !!h.enabled, p_title: h.title, p_tz: h.tz, p_room: h.room || "" }); if (r.error) return { ok: false, error: /tz/.test(r.error.message) ? "Zona horaria no válida (ej. Europe/Madrid)." : /check|violat/i.test(r.error.message) ? "El enlace de sala debe empezar por https://" : "No se pudo guardar." }; await loadAll(); return { ok: true }; },
    async addAvail(a) { const r = await sb.from("availability").insert({ staff_id: db.me.id, weekday: a.weekday, start_time: a.start, end_time: a.end }); if (r.error) return { ok: false, error: "Revisa el horario (la hora de fin debe ser posterior)." }; await loadAll(); return { ok: true }; },
    async delAvail(id) { await sb.from("availability").delete().eq("id", id); await loadAll(); },
    invites() { return db.invites; },
    setActive(id, on) { const u = S.userById(id); if (u && u.role !== "owner") u.active = !!on; run("active", sb.rpc("set_staff_active", { p_id: id, p_active: !!on })); },
    allOrders() { return db.orders.slice().sort((a, b) => b.createdAt - a.createdAt); },
    setStatus(id, status) {
      const o = S.order(id); if (!o) return; o.status = status; o.updatedAt = Date.now(); o.deliveredAt = status === "listo" ? Date.now() : undefined;
      run("status", sb.from("orders").update({ status, updated_at: new Date().toISOString(), delivered_at: status === "listo" ? new Date().toISOString() : null }).eq("id", id)); logAct(`${o.title}: ${status}`);
    },
    assign(id, staffId) {
      const o = S.order(id); if (!o) return; o.assignee = staffId || null; const w = S.userById(staffId);
      run("assign", sb.from("orders").update({ assignee: staffId || null, updated_at: new Date().toISOString() }).eq("id", id)); logAct(`${o.title}: asignado a ${w ? w.name : "nadie"}`);
    },
    /* ---- difusiones (promociones, formación, avisos) ---- */
    _bSees(b, userId) { const has = db.orders.some((o) => o.userId === userId); return b.audience === "all" || (b.audience === "buyers" && has) || (b.audience === "nobuyers" && !has); },
    broadcasts(userId) {
      const now = Date.now(), r = db.bReads[userId] || [];
      return db.broadcasts.filter((b) => (!b.expires || b.expires > now)).map((b) => Object.assign({}, b, { read: r.includes(b.id) })).sort((a, b) => b.ts - a.ts);
    },
    unreadBroadcasts(userId) { return S.broadcasts(userId).filter((b) => !b.read).length; },
    markBroadcastsRead(userId) {
      const r = (db.bReads[userId] = db.bReads[userId] || []), fresh = S.broadcasts(userId).filter((b) => !b.read); if (!fresh.length) return;
      fresh.forEach((b) => r.push(b.id));
      run("bread", sb.from("broadcast_reads").upsert(fresh.map((b) => ({ user_id: userId, broadcast_id: b.id })), { ignoreDuplicates: true }));
    },
    allBroadcasts() {
      const cl = S.clients().filter((u) => u.active !== false);
      return db.broadcasts.map((b) => { const aud = cl.filter((u) => S._bSees(b, u.id)); return Object.assign({}, b, { audienceCount: aud.length, reads: aud.filter((u) => (db.bReads[u.id] || []).includes(b.id)).length }); });
    },
    async createBroadcast(d, alsoChat) {
      const ins = await sb.from("broadcasts").insert({ kind: d.kind, title: d.title, body: d.body, cta_label: d.ctaLabel, cta_url: d.ctaUrl, audience: d.audience, expires_at: d.expires ? new Date(d.expires).toISOString() : null, created_by: db.me.id }).select().single();
      if (ins.error) return { ok: false, error: "No se pudo publicar (revisa el enlace: debe empezar por #/ o https://)." };
      let n = 0;
      if (alsoChat) { const r = await sb.rpc("broadcast_to_chat", { bid: ins.data.id }); n = r.data || 0; }
      logAct("Difusión enviada: " + d.title);
      await loadAll(); return { ok: true, chat: n };
    },
    deleteBroadcast(id) { db.broadcasts = db.broadcasts.filter((b) => b.id !== id); run("bdel", sb.from("broadcasts").delete().eq("id", id)); },
    /* ---- planificador ---- */
    posts() { return db.posts.map((p) => ({ id: p.id, network: p.network, caption: p.caption, media: p.media_url, at: p.scheduled_at, status: p.status })); },
    plan() { return db.plan; },
    async addPost(d) {
      const r = await sb.from("planner_posts").insert({ user_id: db.me.id, network: d.network, caption: d.caption, media_url: d.media || "", scheduled_at: d.at, status: d.status || "planificado" });
      if (r.error) return { ok: false, error: /no_plan/.test(r.error.message) ? "Necesitas un plan activo del Planificador (pagado) para programar publicaciones." : /limit_reached/.test(r.error.message) ? "Has llegado al límite de publicaciones de ese mes en tu plan." : "No se pudo guardar la publicación." };
      await loadAll(); return { ok: true };
    },
    setPost(id, patch) { const p = db.posts.find((x) => x.id === id); if (p) Object.assign(p, patch); run("post", sb.from("planner_posts").update(patch).eq("id", id)); },
    delPost(id) { db.posts = db.posts.filter((x) => x.id !== id); run("post", sb.from("planner_posts").delete().eq("id", id)); },
    /* ---- marca blanca ---- */
    async brandFor(host, slug) { try { const r = await sb.rpc("reseller_brand", { p_host: host || null, p_slug: slug || null }); return r.data || null; } catch (e) { return null; } },
    myReseller() { return db.res; },
    async applyReseller(slug, name) { const r = await sb.rpc("apply_reseller", { p_slug: slug, p_name: name }); if (r.error) return { ok: false, error: /duplicate|unique/i.test(r.error.message) ? "Ese nombre de tienda ya está en uso." : /reserved/.test(r.error.message) ? "Ese nombre está reservado." : /check|violat/i.test(r.error.message) ? "Usa 3–30 letras minúsculas, números o guiones." : "No se pudo enviar la solicitud." }; await loadAll(); return { ok: true }; },
    async updateBrand(b) { const r = await sb.rpc("update_my_brand", { p_name: b.name, p_logo: b.logo || "", p_c1: b.c1, p_c2: b.c2, p_domain: b.domain || "" }); if (r.error) return { ok: false, error: /check|violat/i.test(r.error.message) ? "Revisa el dominio (ej. tienda.midominio.com) y los colores." : /duplicate|unique/i.test(r.error.message) ? "Ese dominio ya está en uso." : "No se pudo guardar." }; await loadAll(); return { ok: true }; },
    async claimReseller(slug, aff) { const r = await sb.rpc("claim_reseller_customer", { p_slug: slug, p_aff: aff || null }); return !!r.data; },
    publicPlans() {
      if (db.pubPlans === undefined) {
        db.pubPlans = null;
        sb.from("reseller_plans").select("id,name,price_month,max_affiliates").eq("active", true).order("sort").then((r) => { db.pubPlans = (r.data || []).map((p) => ({ id: p.id, name: p.name, price: Number(p.price_month), maxAff: p.max_affiliates })); window.CMP_UI && window.CMP_UI.route(true); }).catch(() => {});
      }
      return db.pubPlans;
    },
    /* ---- precios verificados en el servidor: el superadmin publica los vigentes ---- */
    async syncCatalog() {
      try {
        const D = window.CMP_DATA, rows = [];
        D.services.forEach((x) => (x.tiers || []).forEach((t) => rows.push({ id: x.id, price: t.price })));
        (D.packs || []).forEach((x) => rows.push({ id: x.id, price: x.price }));
        const sig = JSON.stringify(rows); if (S._catSig === sig) return; S._catSig = sig;
        await sb.rpc("owner_sync_catalog", { p_items: rows });
      } catch (e) {}
    },
    async getAutomationUrl() { try { const r = await sb.rpc("owner_get_automation_url"); return r.data || ""; } catch (e) { return ""; } },
    async setAutomationUrl(u) { const r = await sb.rpc("owner_set_automation_url", { p_url: u }); return r.error ? { ok: false, error: /invalid_url/.test(r.error.message) ? "La dirección debe ser https y de GoHighLevel (leadconnectorhq.com)." : "No se pudo guardar." } : { ok: true }; },
    /* ---- cobro con tarjeta (Stripe Checkout) ---- */
    async startCheckout(orderIds) {
      try {
        await Promise.all(db.orders.filter((o) => orderIds.includes(o.id) && o._saved).map((o) => o._saved));
        const r = await sb.functions.invoke("pay-checkout", { body: { orderIds } });
        if (r.data && r.data.url) return { ok: true, url: r.data.url };
        const code = r.data && r.data.error; return { ok: false, error: code === "not_configured" ? "not_configured" : "error" };
      } catch (e) { return { ok: false, error: /503|not_configured/.test(String(e && (e.message || e.context && e.context.status))) ? "not_configured" : "error" }; }
    },
    /* ---- red de marca blanca (afiliados de cada marca) ---- */
    myNetwork() { return db.net; },
    ownerNetwork() { return db.netOwner; },
    async _net(fn, args, map) { const r = await sb.rpc(fn, args); if (r.error) { const m = r.error.message || ""; return { ok: false, error: /plan_inactive/.test(m) ? "Tu plan aún no está activo." : /limit/.test(m) ? "Has llegado al máximo de afiliados de tu plan." : /rate/.test(m) ? "Porcentaje no válido: entre tu comisión y la nuestra no puede pasar del 100%." : /forbidden/.test(m) ? "No tienes permiso." : "No se pudo completar." }; } await loadAll(); return { ok: true, data: r.data }; },
    async addSub(p) { const r = await S._net("reseller_add_sub", { p_name: p.name, p_email: p.email || "", p_phone: p.phone || "", p_rate: p.rate }); if (r.ok) r.code = r.data; return r; },
    setSub(id, patch) { return S._net("reseller_set_sub", { p_id: id, p_status: patch.status || null, p_rate: patch.rate != null ? patch.rate : null }); },
    paySub(id) { return S._net("reseller_pay_sub", { p_id: id }); },
    choosePlan(pid) { return S._net("reseller_choose_plan", { p_plan: pid }); },
    setDefaultRate(v) { return S._net("reseller_set_default_rate", { p_rate: v }); },
    ownerSetPlan(rid, o) { return S._net("owner_set_reseller_plan", { p_rid: rid, p_plan: o.plan || null, p_status: o.status || null, p_pct: o.pct != null ? o.pct : null }); },
    ownerPlanPaid(rid) { return S._net("owner_mark_plan_paid", { p_rid: rid }); },
    ownerPlatformPaid(rid) { return S._net("owner_mark_platform_paid", { p_rid: rid }); },
    ownerSavePlan(p) { return S._net("owner_save_plan", { p_id: p.id, p_name: p.name, p_price: p.price, p_limits: p.limits, p_max: p.maxAff, p_active: p.active }); },
    ownerSetSub(id, status) { return S._net("owner_set_sub", { p_id: id, p_status: status }); },
    async uploadBrandLogo(file) {
      const clean = file.name.replace(/[^\w.\-]+/g, "_").slice(-60), path = `${db.me.id}/${uuid()}-${clean}`;
      const up = await sb.storage.from("brands").upload(path, file, { contentType: file.type, upsert: false });
      if (up.error) throw new Error("Logo no válido (PNG, JPG o WEBP, máx. 2 MB).");
      return sb.storage.from("brands").getPublicUrl(path).data.publicUrl;
    },
    allResellers() { return db.resAll.map((r) => { const u = S.userById(r.user_id) || {}; return { id: r.user_id, name: u.name || "—", email: u.email || "", slug: r.slug, brand: r.brand_name, domain: r.domain, status: r.status, margin: Number(r.margin_pct), active: r.active, customers: db.resCust.filter((c) => c.reseller_id === r.user_id).length }; }); },
    setReseller(id, patch) { const r = db.resAll.find((x) => x.user_id === id); if (r) Object.assign(r, patch); run("res", sb.from("resellers").update(patch).eq("user_id", id)); },
    /* ---- afiliados ---- */
    myAffiliate() { return db.aff; },
    async becomeAffiliate() { const r = await sb.rpc("become_affiliate"); if (r.error) return { ok: false }; await loadAll(); return { ok: true, code: r.data }; },
    async claimReferral(code) { const r = await sb.rpc("claim_referral", { ref_code: code }); return !!r.data; },
    setPayout(info) { if (db.aff) db.aff.payout = info; run("payout", sb.rpc("set_payout_info", { info })); },
    affiliateCfg() { return Object.assign({ rate: 20, terms: "" }, db.content.affiliate || {}); },
    setAffiliateCfg(o) { saveContent("affiliate", o); },
    allAffiliates() {
      const A = db.affAll, base = S.affiliateCfg().rate;
      return A.affiliates.map((a) => {
        const u = S.userById(a.user_id) || {}, cs = A.commissions.filter((c) => c.affiliate_id === a.user_id), sum = (st) => cs.filter((c) => c.status === st).reduce((t, c) => t + Number(c.amount), 0);
        return { id: a.user_id, name: u.name || "—", email: u.email || "", code: a.code, rate: a.rate == null ? base : Number(a.rate), custom: a.rate != null, active: a.active, payout: a.payout_info, refs: A.referrals.filter((r) => r.affiliate_id === a.user_id).length, pending: sum("pending"), paid: sum("paid") };
      });
    },
    allCommissions() { return db.affAll.commissions.map((c) => { const o = db.orders.find((x) => x.id === c.order_id) || {}, u = S.userById(c.affiliate_id) || {}; return { id: c.id, affiliate: u.name || "—", title: o.title || "", amount: Number(c.amount), status: c.status, at: ms(c.created_at) }; }); },
    setCommission(id, status) { const c = db.affAll.commissions.find((x) => x.id === id); if (c) c.status = status; run("com", sb.from("commissions").update({ status, paid_at: status === "paid" ? new Date().toISOString() : null }).eq("id", id)); },
    setAffiliate(id, patch) { const a = db.affAll.affiliates.find((x) => x.user_id === id); if (a) Object.assign(a, patch); run("aff", sb.from("affiliates").update(patch).eq("user_id", id)); },
    setPayStatus(id, status) {
      const o = S.order(id); if (!o) return; o.payStatus = status === "pagado" ? "pagado" : "pendiente";
      run("pay", sb.from("orders").update({ pay_status: o.payStatus, updated_at: new Date().toISOString() }).eq("id", id)); logAct(`${o.title}: pago ${o.payStatus}`);
    },
    paymentInfo() { return db.pay || {}; },
    setPaymentInfo(d) { db.pay = d; run("payinfo", sb.from("payment_settings").upsert({ id: 1, data: d, updated_at: new Date().toISOString() })); },
    setDue(id, date) { const o = S.order(id); if (o) o.due = date || ""; run("due", sb.from("orders").update({ due: date || null }).eq("id", id)); },
    addNote(id, text, by) {
      const o = S.order(id); if (!o) return; const n = { id: uuid(), by, text, ts: Date.now() }; o.notes.push(n);
      run("note", sb.from("order_notes").insert({ id: n.id, order_id: id, author_id: by, text }));
    },
    addFiles(id, files) {
      const o = S.order(id); if (!o) return;
      files.forEach((f) => { const row = Object.assign({ id: uuid(), ts: Date.now() }, f); o.files.push(row); run("file", sb.from("order_files").insert({ id: row.id, order_id: id, name: f.name, type: f.type || "", size: f.size || 0, path: f.path })); });
    },
    removeFile(id, fid) {
      const o = S.order(id); if (!o) return; const f = o.files.find((x) => x.id === fid); o.files = o.files.filter((x) => x.id !== fid);
      run("rmfile", sb.from("order_files").delete().eq("id", fid)); if (f && f.path) sb.storage.from("files").remove([f.path]);
    },
    deliver(id, by, text) {
      const o = S.order(id); if (!o) return;
      o.status = "listo"; o.deliveredAt = Date.now(); o.updatedAt = Date.now();
      db.messages.push({ id: uuid(), userId: o.userId, from: "team", by: db.me ? db.me.name : "Equipo", text: text || `Tu pedido «${o.title}» está listo. Ya puedes descargarlo.`, files: o.files.map((f) => Object.assign({}, f)), orderId: id, read: false, rs: true, ts: Date.now() });
      run("deliver", sb.rpc("deliver_order", { p_order: id, p_text: text || "" })).then(() => schedule());
    },
    threads() {
      const map = {};
      db.messages.forEach((m) => { const t = (map[m.userId] = map[m.userId] || { userId: m.userId, last: m, unread: 0 }); if (m.ts >= t.last.ts) t.last = m; if (m.from === "client" && !m.rs) t.unread++; });
      return Object.values(map).filter((t) => S.userById(t.userId)).sort((a, b) => b.last.ts - a.last.ts);
    },
    staffUnread() { return db.messages.filter((m) => m.from === "client" && !m.rs).length; },
    markReadStaff(userId) {
      if (!db.messages.some((m) => m.userId === userId && m.from === "client" && !m.rs)) return;
      db.messages.forEach((m) => { if (m.userId === userId && m.from === "client") m.rs = true; }); run("reads", sb.rpc("mark_read_staff", { p_user: userId }));
    },
    staffSend(userId, by, text, files, orderId) {
      const m = { id: uuid(), userId, from: "team", by: db.me ? db.me.name : "Equipo", authorId: by, text, files: files || [], orderId: orderId || null, read: false, rs: true, ts: Date.now() };
      db.messages.push(m);
      run("staffmsg", sb.from("messages").insert({ id: m.id, user_id: userId, from_role: "team", author_id: by, by_name: m.by, text, files: metaFiles(files), order_id: orderId || null, read_client: false, read_staff: true }));
    },

    /* ---- chat interno ---- */
    channels(staffId) { return ["general"].concat(S.staff().filter((u) => u.id !== staffId).map((u) => "dm:" + [staffId, u.id].sort().join(":"))); },
    teamMsgs(ch) { return db.team.filter((m) => m.ch === ch).sort((a, b) => a.ts - b.ts); },
    teamSend(ch, from, text, files) {
      const m = { id: uuid(), ch, from, text, files: files || [], ts: Date.now() }; db.team.push(m);
      run("team", sb.from("team_messages").insert({ id: m.id, channel: ch, author_id: from, text, files: metaFiles(files) }));
    },
    teamSeen(staffId, ch) {
      const last = S.teamMsgs(ch).slice(-1)[0], t = last ? last.ts : 0;
      if ((db.seen[ch] || 0) >= t) return;
      db.seen[ch] = Date.now();
      if (Date.now() - (lastSeenWrite[ch] || 0) < 2000) return; lastSeenWrite[ch] = Date.now();
      run("seen", sb.from("team_seen").upsert({ staff_id: staffId, channel: ch, seen_at: new Date().toISOString() }));
    },
    teamUnread(staffId, ch) { const seen = db.seen[ch] || 0; return db.team.filter((m) => m.ch === ch && m.from !== staffId && m.ts > seen).length; },
    teamUnreadAll(staffId) { return S.channels(staffId).reduce((a, c) => a + S.teamUnread(staffId, c), 0); },
    activity(n) { return db.activity.slice(-n).reverse(); },
    log(text) { logAct(text); },

    /* ---- archivos ---- */
    async uploadFile(scope, file) {
      const clean = file.name.replace(/[^\w.\-]+/g, "_").slice(-80), path = `${scope}/${uuid()}-${clean}`;
      if (scope === "portfolio" || scope === "products" || scope === "samples") {
        const up = await sb.storage.from("portfolio").upload(path, file, { contentType: file.type, upsert: false });
        if (up.error) throw new Error(/mime|type/i.test(up.error.message) ? "Formato no permitido (imágenes JPG/PNG/WEBP/GIF, video MP4/WEBM o audio MP3/WAV/M4A)." : "No se pudo subir el archivo.");
        return { name: file.name, type: file.type, size: file.size, path, src: sb.storage.from("portfolio").getPublicUrl(path).data.publicUrl };
      }
      const up = await sb.storage.from("files").upload(path, file, { contentType: file.type || "application/octet-stream", upsert: false });
      if (up.error) throw new Error("No se pudo subir «" + file.name + "».");
      const sg = await sb.storage.from("files").createSignedUrl(path, 60 * 60 * 24);
      return { name: file.name, type: file.type || "application/octet-stream", size: file.size, path, dataUrl: (sg.data && sg.data.signedUrl) || "" };
    },

    /* ---- contenido editable ---- */
    content() { return db.content; },
    setService(id, patch) { const c = Object.assign({}, db.content.services || {}); c[id] = Object.assign({}, c[id] || {}, patch); saveContent("services", c); },
    setPack(id, patch) { const c = Object.assign({}, db.content.packs || {}); c[id] = Object.assign({}, c[id] || {}, patch); saveContent("packs", c); },
    setList(key, list) { saveContent(key, JSON.parse(JSON.stringify(list))); },
    portfolio() { return db.content.portfolio || []; },
    applyContent(D) {
      const c = db.content || {};
      D.services.forEach((s) => { const o = c.services && c.services[s.id]; if (o) Object.assign(s, o); });
      D.packs.forEach((p) => { const o = c.packs && c.packs[p.id]; if (o) Object.assign(p, o); });
      if (c.news) { D.news.length = 0; c.news.forEach((n) => D.news.push(n)); }
      if (c.courses) { D.courses.length = 0; c.courses.forEach((n) => D.courses.push(n)); }
      if (D.samples) { D._s0 = D._s0 || JSON.parse(JSON.stringify(D.samples)); Object.keys(D._s0).forEach((k) => { D.samples[k] = JSON.parse(JSON.stringify(D._s0[k])); }); const cs = c.samples || {}; Object.keys(cs).forEach((k) => { D.samples[k] = Object.assign({}, D.samples[k] || {}, cs[k]); }); }
    },

    /* ---- varios ---- */
    exportJSON() { return JSON.stringify(db, (k, v) => (k === "dataUrl" ? undefined : v), 1); },
    resetAll() {}, seedDemo() { return false; }, clearDemo() {},
    saveOk() { return true; },
    /* Función segura del servidor que habla con GoHighLevel (el token vive allí, no en la web). */
    async ghl(action, payload) {
      try {
        const r = await sb.functions.invoke("ghl", { body: Object.assign({ action }, payload || {}) });
        if (r.error) { let m = r.error.message || "Error"; try { const j = await r.error.context.json(); m = j.error || m; } catch (e) {} return { ok: false, error: m }; }
        return r.data || { ok: false, error: "Sin respuesta" };
      } catch (e) { return { ok: false, error: (e && e.message) || "Sin conexión" }; }
    },
    _db() { return { users: db.profiles, content: db.content }; }, _save() {}, _reload() {}
  };
  Object.assign(S, API);
})();
