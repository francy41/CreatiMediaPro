/* Almacén de datos (cuentas, pedidos, entregas).
   MODO DEMO: todo se guarda en localStorage del navegador de cada visitante.
   Para producción, sustituye las funciones de este archivo por llamadas a GHL
   (contactos, membresías/portal de cliente, pagos) manteniendo la misma interfaz. */
(function () {
  const KEY = "cmp.v1";
  let db = { users: [], orders: [], session: null, messages: [], calls: [], progress: {}, team: [], seen: {}, activity: [], content: {}, broadcasts: [], bReads: {} };
  try { db = Object.assign(db, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  const state = { ok: true };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); state.ok = true; } catch (e) { state.ok = false; } };
  const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  const sess = { get() { try { return sessionStorage.getItem("cmp.sess"); } catch (e) { return null; } }, set(v) { try { v ? sessionStorage.setItem("cmp.sess", v) : sessionStorage.removeItem("cmp.sess"); } catch (e) {} } };
  const STATUS = ["recibido", "produccion", "listo"];

  async function hash(pw, salt) {
    const txt = salt + pw;
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt));
      return Array.from(new Uint8Array(buf)).map((x) => x.toString(16).padStart(2, "0")).join("");
    }
    let h = 0; for (const ch of txt) h = (h * 31 + ch.charCodeAt(0)) | 0; return "f" + h; // respaldo débil (solo demo)
  }

  const S = {
    STATUS,
    user() { return db.users.find((u) => u.id === sess.get()) || null; },
    async register({ name, email, phone, password }) {
      email = email.trim().toLowerCase();
      if (db.users.some((u) => u.email === email)) return { ok: false, error: "Ya existe una cuenta con ese email." };
      const salt = uid();
      const u = { id: uid(), name: name.trim(), email, phone: phone.trim(), salt, pass: await hash(password, salt), createdAt: Date.now() };
      db.users.push(u); sess.set(u.id);
      db.messages.push({ id: uid(), userId: u.id, from: "team", text: "¡Bienvenido a CreatiMediaPro! Escríbenos aquí cualquier duda sobre tus pedidos. (Mensaje automático)", ts: Date.now(), read: false });
      save();
      return { ok: true, user: u };
    },
    async login({ email, password }) {
      email = email.trim().toLowerCase();
      const u = db.users.find((x) => x.email === email);
      if (!u || u.pass !== (await hash(password, u.salt))) return { ok: false, error: "Email o contraseña incorrectos." };
      if (u.active === false) return { ok: false, error: "Esta cuenta está desactivada." };
      sess.set(u.id); save();
      return { ok: true, user: u };
    },
    logout() { sess.set(null); },
    orders(userId) { return db.orders.filter((o) => o.userId === userId).sort((a, b) => b.createdAt - a.createdAt); },
    createOrder(userId, o) {
      const order = Object.assign({ id: uid(), userId, status: "recibido", createdAt: Date.now(), updatedAt: Date.now(), assignee: null, notes: [], files: [], due: "" }, o);
      db.activity.push({ id: uid(), ts: Date.now(), text: "Nuevo pedido: " + (o.title || "") });
      db.orders.push(order); save(); return order;
    },
    advance(orderId) {
      const o = db.orders.find((x) => x.id === orderId);
      if (!o) return null;
      const i = STATUS.indexOf(o.status);
      if (i < STATUS.length - 1) { o.status = STATUS[i + 1]; o.updatedAt = Date.now(); save(); }
      return o;
    },
    order(id) { return db.orders.find((x) => x.id === id) || null; },
    /* ---- mensajes ---- */
    messages(userId) { return db.messages.filter((m) => m.userId === userId).sort((a, b) => a.ts - b.ts); },
    unread(userId) { return db.messages.filter((m) => m.userId === userId && m.from === "team" && !m.read).length; },
    markRead(userId) { let ch = false; db.messages.forEach((m) => { if (m.userId === userId && m.from === "team" && !m.read) { m.read = true; ch = true; } }); if (ch) save(); },
    sendMessage(userId, text, demoReply) {
      db.messages.push({ id: uid(), userId, from: "client", text, ts: Date.now(), read: true, rs: false });
      const lastTeam = db.messages.filter((m) => m.userId === userId && m.from === "team").pop();
      if (demoReply && !(S.hasStaff && S.hasStaff()) && (!lastTeam || Date.now() - lastTeam.ts > 5 * 60000)) {
        db.messages.push({ id: uid(), userId, from: "team", text: "Hemos recibido tu mensaje y te responderemos lo antes posible. (Respuesta automática)", ts: Date.now() + 1, read: true });
      }
      save();
    },
    /* ---- llamadas ---- */
    calls(userId) { return db.calls.filter((c) => c.userId === userId).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)); },
    requestCall(userId, c) { const call = Object.assign({ id: uid(), userId, status: "solicitada", createdAt: Date.now() }, c); db.calls.push(call); save(); return call; },
    cancelCall(id) { const c = db.calls.find((x) => x.id === id); if (c) { c.status = "cancelada"; save(); } },
    /* ---- formación ---- */
    progress(userId) { return (db.progress[userId] = db.progress[userId] || {}); },
    toggleLesson(userId, courseId, lessonId) {
      const p = S.progress(userId), a = (p[courseId] = p[courseId] || []), i = a.indexOf(lessonId);
      if (i >= 0) a.splice(i, 1); else a.push(lessonId); save();
    },
    /* ---- cuenta ---- */
    updateUser(userId, d) { const u = db.users.find((x) => x.id === userId); if (u) { u.name = d.name.trim(); u.phone = d.phone.trim(); save(); } return u; }
  };
  S._sess = sess; S._reload = () => { try { Object.assign(db, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {} }; S._db = () => db; S._save = save; S._uid = uid; S._hash = hash; S.saveOk = () => state.ok;
  window.CMP_STORE = S;
})();
