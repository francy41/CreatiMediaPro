/* Almacén de datos (cuentas, pedidos, entregas).
   MODO DEMO: todo se guarda en localStorage del navegador de cada visitante.
   Para producción, sustituye las funciones de este archivo por llamadas a GHL
   (contactos, membresías/portal de cliente, pagos) manteniendo la misma interfaz. */
(function () {
  const KEY = "cmp.v1";
  let db = { users: [], orders: [], session: null };
  try { db = Object.assign(db, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} };
  const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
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
    user() { return db.users.find((u) => u.id === db.session) || null; },
    async register({ name, email, phone, password }) {
      email = email.trim().toLowerCase();
      if (db.users.some((u) => u.email === email)) return { ok: false, error: "Ya existe una cuenta con ese email." };
      const salt = uid();
      const u = { id: uid(), name: name.trim(), email, phone: phone.trim(), salt, pass: await hash(password, salt), createdAt: Date.now() };
      db.users.push(u); db.session = u.id; save();
      return { ok: true, user: u };
    },
    async login({ email, password }) {
      email = email.trim().toLowerCase();
      const u = db.users.find((x) => x.email === email);
      if (!u || u.pass !== (await hash(password, u.salt))) return { ok: false, error: "Email o contraseña incorrectos." };
      db.session = u.id; save();
      return { ok: true, user: u };
    },
    logout() { db.session = null; save(); },
    orders(userId) { return db.orders.filter((o) => o.userId === userId).sort((a, b) => b.createdAt - a.createdAt); },
    createOrder(userId, o) {
      const order = Object.assign({ id: uid(), userId, status: "recibido", createdAt: Date.now(), updatedAt: Date.now() }, o);
      db.orders.push(order); save(); return order;
    },
    advance(orderId) {
      const o = db.orders.find((x) => x.id === orderId);
      if (!o) return null;
      const i = STATUS.indexOf(o.status);
      if (i < STATUS.length - 1) { o.status = STATUS[i + 1]; o.updatedAt = Date.now(); save(); }
      return o;
    },
    order(id) { return db.orders.find((x) => x.id === id) || null; }
  };
  window.CMP_STORE = S;
})();
