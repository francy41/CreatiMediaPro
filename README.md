# CreatiMediaPro

Web de venta de servicios digitales low cost para el mundo del entretenimiento: logos, flyers animados, música y spots personalizados, páginas web, automatizaciones y packs mensuales. Incluye registro de clientes y un dashboard con servicios pendientes y entregados, descargas, mensajes y llamadas con el equipo, tienda, formación, novedades, pagos y cuenta. Modo claro (por defecto) y oscuro.

Sitio estático (HTML + CSS + JS, sin build). Funciona abriendo `index.html` en un servidor estático.

## Estructura

| Archivo | Qué hace |
|---|---|
| `index.html` | Entrada de la app |
| `css/styles.css` | Diseño premium (tema oscuro, flyers animados) |
| `js/config.js` | **Configuración**: webhook de GHL, chat widget, modo demo |
| `js/data.js` | Catálogo, packs, cursos y novedades (**precios y contenido de ejemplo**) |
| `js/store.js` | Cuentas, pedidos, mensajes, llamadas y progreso de cursos (ahora en `localStorage`) |
| `js/app.js` | Vistas, rutas (`#/panel`, `#/login`…) y eventos |

## Estado actual: modo demostración

- Cuentas, pedidos y descargas se guardan **solo en el navegador** de cada visitante.
- No hay cobro real. Los archivos descargables son marcadores de texto.
- Para producción hay que sustituir `js/store.js` por GHL (contactos, membresías/portal de cliente, pagos) y poner `DEMO_MODE: false`.

## Conexión con GoHighLevel

1. En GHL: Automation → Workflows → trigger **Inbound Webhook**; copia la URL.
2. Pégala en `WEBHOOK_URL` de `js/config.js`.
3. La web envía estos eventos (campo `event`): `lead` (contacto), `registro` (cuenta nueva), `pedido` (compra), `mensaje` (chat del dashboard) y `llamada` (solicitud de llamada).
4. En el workflow usa **Create/Update Contact** y la acción del agente de Studio IA. Filtra por `event` con una condición If/Else.

No guardes tokens ni claves privadas en este repositorio.

## Pendiente

- Definir precios reales de servicios y packs (`js/data.js`).
- URL del webhook de GHL.
- Pasarela de pago y almacén real de cuentas, mensajes, entregas y cursos (backend).
- Sustituir los cursos y novedades de ejemplo (`js/data.js`).
