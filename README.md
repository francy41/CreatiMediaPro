# CreatiMediaPro

Web de venta de servicios digitales low cost para negocios, marcas, emprendedores, artistas y eventos: logos, flyers animados, video, música y spots, páginas web, tiendas online, automatizaciones y packs mensuales. Incluye registro de clientes y un dashboard con servicios pendientes y entregados, descargas, mensajes y llamadas con el equipo, tienda, formación, novedades, pagos y cuenta. Modo claro (por defecto) y oscuro.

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
| `js/store-cloud.js` | **Almacén real sobre Supabase** (se activa si `config.js` tiene `SUPABASE_URL`) |
| `js/vendor/supabase.js` | Librería oficial `@supabase/supabase-js` 2.120.1 (bundle de navegador) |
| `js/app.js` | Vistas, rutas (`#/panel`, `#/login`…) y eventos |

## Servidor real (Supabase)

Proyecto **CreatiMediaPro** (región eu-central-1). `js/config.js` lleva la URL y la clave *publishable*, que son públicas por diseño; la seguridad la dan las reglas de la base de datos (RLS). **Nunca** pongas la clave `service_role` en el repositorio.

- **Cuentas:** Supabase Auth (email + contraseña). Roles: `client`, `worker`, `owner`.
- **Primer superadmin:** se crea en `#/equipo` con un *código de primer acceso* que vive solo en la base (`private_config`) y se borra al usarse.
- **Trabajadores:** el superadmin los invita (Equipo → Generar invitación) y pasa el código; la persona entra en `#/equipo/registro` con ese email y código.
- **Tablas:** `profiles`, `orders`, `order_notes`, `order_files`, `messages`, `calls`, `progress`, `team_messages`, `team_seen`, `activity`, `site_content`, `staff_invites`, `private_config`.
- **Permisos:** cliente solo ve y escribe lo suyo; equipo ve todo; superadmin gestiona equipo y contenido. Entrega, invitaciones y lecturas pasan por funciones SQL que comprueban el rol.
- **Archivos:** bucket privado `files` (entregas y adjuntos, URLs firmadas) y bucket público `portfolio` (muestras de la portada; solo imágenes/video).
- **Tiempo real:** los mensajes y pedidos se actualizan en vivo.
- Las migraciones están en el historial del proyecto de Supabase. Si `SUPABASE_URL` queda vacío, la web vuelve al modo demostración.

## Back office (equipo)

- Acceso: pie de la web → **Acceso equipo** (`#/equipo`). El primer acceso crea el **superadmin** (con el código de primer acceso).
- **Superadmin**: resumen, pedidos (tablero Nuevo / En producción / Entregado), chat con clientes, chat del equipo, clientes, equipo (añadir/desactivar trabajadores), estadísticas, contenido (muestras de la portada, precios, packs, novedades, cursos) y ajustes/conexiones.
- **Trabajador**: resumen, sus pedidos, chat con clientes, chat del equipo y clientes.
- Entrega: el trabajador sube archivos al pedido y pulsa «Entregar al cliente»; el cliente lo recibe en su chat y en Descargas.
- La sesión es por pestaña en modo demo. Con Supabase la sesión es normal y entra desde cualquier dispositivo.
- Solo en modo demo: Ajustes → «Cargar datos de ejemplo».

## Modo demostración (sin Supabase)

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

## Productos, opciones de precio y compra por pasos

- Cada servicio tiene varias **opciones** (p. ej. Flyer animado: 1 flyer · 4 al mes · 8 al mes). Se definen en `js/data.js` (`tiers`, precios de ejemplo) y se editan desde el back office → **Contenido y catálogo**: nombre, precio, pago único o mensual, descripción, qué incluye y opción destacada. El «desde» de la web es siempre la opción más barata.
- Al pulsar «Ver opciones» se abre `#/producto/<id>` con un flujo de 3 pasos: elegir opción → contar la idea → cómo seguir: **hablar con el equipo**, **pagar por transferencia**, **que nos indiquen cómo pagar**, o **comprar directamente** (reserva el pedido; la pasarela online queda para el final).
- Cada pedido guarda método de pago, estado de cobro (pendiente/pagado, lo marca el equipo en el pedido) y una referencia `CMP-XXXXXXXX` para el concepto de la transferencia.
- Los datos de transferencia (titular, banco, IBAN, nota) se escriben en el back office → **Ajustes** y los ve el cliente al elegir transferencia y en «Pagos». Tabla `payment_settings` (lectura para usuarios con sesión, escritura solo del dueño).
- **Fondo de cada producto**: imagen o video (subida o enlace) por servicio; la animación se mantiene encima.

## GoHighLevel dentro del superadmin

- La función `ghl` (Supabase Edge Function, desplegada en el proyecto) habla con la API v2 de GHL. **El token nunca está en la web ni en el repositorio**: vive como secreto del servidor (`GHL_TOKEN` y `GHL_LOCATION_ID`, en Supabase → Edge Functions → Secrets).
- Solo el superadmin puede usar la pestaña **GoHighLevel** (contactos, conversaciones con respuesta por SMS/WhatsApp/Email, oportunidades, promociones por etiqueta y configuración). Los clientes solo pueden sincronizar sus propios datos y pedidos.
- Automático: registro/inicio de sesión del cliente → contacto en GHL (etiquetas `creatimediapro`, `cliente`); pedido → etiqueta del servicio y, si hay pipeline configurado, una oportunidad con el importe.
- Las promociones masivas se hacen **por etiqueta**: un workflow de GHL con esa etiqueta envía el mensaje (respeta consentimiento y bajas).
- **Entrada GHL → chat:** la función `ghl-webhook` (pública, protegida por el secreto `GHL_WEBHOOK_SECRET` en la cabecera `x-webhook-secret`) recibe de un workflow de GHL (*Customer Replied* → Webhook) los mensajes entrantes y los mete en el chat del cliente (por contacto GHL o email). Ignora mensajes salientes, vacíos, de desconocidos y duplicados.
- Tabla `ghl_contacts` (enlace cliente ↔ contacto GHL): solo lectura para el equipo, escritura solo desde la función.

## Catálogo y venta

- 19 servicios para cualquier negocio (logo, flyers, video, música, spots, webs, tienda online, carta QR, catálogo, redes, planificador, crecimiento de audiencia real, etc.), cada uno con 3 opciones de precio editables desde el superadmin. Los precios son ejemplos.
- Filtros por categoría, venta cruzada ("Suele combinarse con", "Sigue comprando") y barra de compra fija en móvil.
- **No se venden seguidores falsos** (incumple las normas de las plataformas). El servicio de audiencia son campañas de anuncios para llegar a gente real.

## Superadmin

Resumen con indicadores (ventas, MRR, cobrado, conversión, ticket medio), embudo y alertas; buscador Ctrl/⌘+K; clientes con filtros y exportación CSV; **Difusiones** (promociones, cursos y avisos a todos o a un segmento, con opción de enviarlos también al chat y a GHL); **Afiliados**; **Marca blanca**; GoHighLevel.

## Afiliados

Cualquier cliente activa su enlace `?ref=CODIGO` desde su panel. La comisión (por defecto 20 %, configurable) se calcula en el servidor cuando el pedido de un referido pasa a *pagado*, durante 12 meses. El superadmin marca las comisiones como pagadas. Tablas: `affiliates`, `referrals`, `commissions`.

## Marca blanca (revendedores)

El cliente solicita su tienda desde Panel → Marca blanca (nombre y dirección corta). Tras la aprobación del superadmin puede poner logo, colores y dominio. La tienda se abre con `?r=<slug>` o desde su dominio (el dominio hay que añadirlo también en Vercel → Domains; el revendedor crea un CNAME a `cname.vercel-dns.com`). Los clientes que se registran en esa tienda quedan asociados y el revendedor cobra un margen permanente (30 % por defecto, ajustable) de cada pedido pagado. Tablas: `resellers`, `reseller_customers`; bucket público `brands` para logos.

## Planificador de publicaciones

Servicio de suscripción (9 / 19 / 39 USD al mes de ejemplo). Con el plan pagado, el cliente programa sus publicaciones en un calendario en Panel → Planificador; el límite mensual (30 / 120 / 500) lo aplica la base de datos. **Organiza y recuerda; no publica automáticamente** en las redes (eso requeriría conectar cada red con su API).

## Pendiente

- Definir precios reales de servicios y packs (`js/data.js`).
- URL del webhook de GHL.
- Supabase: desactivar «Confirm email» o configurar SMTP propio (el correo integrado está muy limitado) y activar la protección de contraseñas filtradas (plan Pro).
- Validar precios en el servidor antes de cobrar (hoy el precio del pedido lo manda el navegador).
- Pasarela de pago y almacén real de cuentas, mensajes, entregas y cursos (backend).
- Sustituir los cursos y novedades de ejemplo (`js/data.js`).
