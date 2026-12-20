/* ===== CONFIGURACIÓN DE CREATIMEDIAPRO =====
   Edita solo este archivo para conectar la web con GoHighLevel. */
window.CMP_CONFIG = {
  BRAND: "CreatiMediaPro",
  CURRENCY: "$",

  // URL del trigger "Inbound Webhook" de un workflow de GHL.
  // Recibe eventos: lead, registro, pedido. Vacío = no se envía nada.
  WEBHOOK_URL: "",

  // ID del chat widget de GHL (Sites → Chat Widget). Vacío = sin chat.
  CHAT_WIDGET_ID: "",

  // Modo demostración: cuentas, pedidos y descargas se guardan SOLO en el
  // navegador de cada visitante (localStorage). Sirve para ver el flujo, pero no
  // es un sistema real de cuentas ni de cobro. Para producción hay que sustituir
  // el almacén (js/store.js) por GHL (contactos, membresías, pagos).
  DEMO_MODE: true
};
