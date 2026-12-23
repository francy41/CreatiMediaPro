/* ===== CONFIGURACIÓN DE CREATIMEDIAPRO =====
   Edita solo este archivo para conectar la web con GoHighLevel. */
window.CMP_CONFIG = {
  BRAND: "CreatiMediaPro",
  CURRENCY: "$",

  // Datos del titular que aparecen en las páginas legales (términos, privacidad…).
  // Rellénalos antes de operar y haz revisar los textos por un abogado.
  LEGAL: { name: "", id: "", address: "", email: "", country: "", law: "" },

  // WhatsApp del negocio en formato internacional, solo números (ej.: 34600111222). Vacío = sin botón flotante.
  WHATSAPP: "",

  // URL del trigger "Inbound Webhook" de un workflow de GHL.
  // Recibe eventos: lead, registro, pedido. Vacío = no se envía nada.
  WEBHOOK_URL: "",

  // ID del chat widget de GHL (Sites → Chat Widget). Vacío = sin chat.
  CHAT_WIDGET_ID: "",

  // Modo demostración: cuentas, pedidos y descargas se guardan SOLO en el
  // navegador de cada visitante (localStorage). Sirve para ver el flujo, pero no
  // es un sistema real de cuentas ni de cobro. Para producción hay que sustituir
  // el almacén (js/store.js) por GHL (contactos, membresías, pagos).
  DEMO_MODE: false,

  // Servidor real (Supabase). La clave "publishable" es pública por diseño: la seguridad
  // la dan las reglas (RLS) de la base de datos. NUNCA pongas aquí la clave service_role.
  // Si SUPABASE_URL queda vacío, la web vuelve al modo demostración (localStorage).
  SUPABASE_URL: "https://pfxshedtwcnjlnnosaqy.supabase.co",
  SUPABASE_KEY: "sb_publishable_Pcvw6nf7UnBD9lCL7J0igQ_Q7LGoWpb"
};
