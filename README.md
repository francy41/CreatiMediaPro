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
| `js/store-admin.js` | Equipo, entregas, chat interno, estadísticas y contenido editable (misma base demo) |
| `js/admin.js` | Back office del equipo (`#/admin`): vistas y acciones |
| `js/app.js` | Vistas, rutas (`#/panel`, `#/login`…) y eventos |

## Back office (equipo)

- Acceso: pie de la web → **Acceso equipo** (`#/equipo`). La primera vez crea el **superadmin**.
- **Superadmin**: resumen, pedidos (tablero Nuevo / En producción / Entregado), chat con clientes, chat del equipo, clientes, equipo (añadir/desactivar trabajadores), estadísticas, contenido (muestras de la portada, precios, packs, novedades, cursos) y ajustes/conexiones.
- **Trabajador**: resumen, sus pedidos, chat con clientes, chat del equipo y clientes.
- Entrega: el trabajador sube archivos al pedido y pulsa «Entregar al cliente»; el cliente lo recibe en su chat y en Descargas.
- La sesión es por pestaña, así puedes probar equipo y cliente a la vez en dos pestañas del mismo navegador.
- Ajustes → «Cargar datos de ejemplo» llena el back office con clientes y pedidos ficticios; se pueden borrar.

## Estado actual: modo demostración

- Cuentas, pedidos, mensajes, archivos y contenido se guardan **solo en el navegador** (localStorage). Equipo y clientes solo se ven entre sí en el mismo navegador.
- El acceso del equipo **no es seguro** en demo: cualquiera con acceso al navegador puede abrirlo. Con servidor real irá protegido.
- Archivos subidos: máx. ~1,5 MB en demo (se guardan en el navegador).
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
- Servidor real (cuentas con roles, archivos, tiempo real) y acceso seguro del equipo.
- Pasarela de pago y almacén real de cuentas, mensajes, entregas y cursos (backend).
- Sustituir los cursos y novedades de ejemplo (`js/data.js`).
