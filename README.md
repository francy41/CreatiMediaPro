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

- 32 servicios para cualquier negocio, incluidas campañas en Meta, TikTok, Google y YouTube, SEO local, email, UGC, influencers, asistente IA, embudos y analítica (logo, flyers, video, música, spots, webs, tienda online, carta QR, catálogo, redes, planificador, crecimiento de audiencia real, etc.), cada uno con 3 opciones de precio editables desde el superadmin. Los precios son ejemplos.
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

## Equipo, permisos e invitaciones

Roles: **superadmin**, **administrador** y **trabajador**. El superadmin elige, persona por persona, qué puede ver (pedidos, chat con clientes, chat del equipo, clientes, estadísticas, importes de pago, agenda) y qué servicios. Pedidos y mensajes se filtran en la base de datos (RLS); estadísticas, importes y clientes se ocultan en la interfaz. Las pestañas Contenido, Difusiones, Afiliados, Marca blanca, GoHighLevel y Ajustes son solo del superadmin.

La invitación se envía por correo con la Edge Function `invite-staff` (solo superadmin): la persona abre el enlace, queda verificado su email y crea su contraseña. Si el correo no sale, hay un código de respaldo. **Requisito:** en Supabase → Authentication → URL Configuration, pon la *Site URL* de la web y añade la URL a *Redirect URLs*.

## Entregas con validación del cliente

Desde Chat con clientes → «Entregar un trabajo», el equipo sube los archivos terminados. El pedido queda *pendiente de verificación*; el cliente lo **aprueba** o **pide cambios** (con comentario) desde su panel. Los estados se ven en el chat y en el pedido. Si el cliente no responde en 7 días, una tarea diaria (`pg_cron`) lo da por aprobado.

## Agenda de videollamadas

Cada miembro con permiso «agenda» define sus horarios semanales. Los clientes reservan huecos de 20 minutos desde la portada o su panel; cada reserva crea una sala de Jitsi (o usa la sala fija del miembro) y un enlace para añadirla a Google Calendar. Una sincronización real con Google Calendar (leer ocupación) requeriría credenciales OAuth propias.

## Legal

Páginas en `#/legal/...` (términos, privacidad, cookies, reembolsos, uso aceptable, afiliados y marca blanca), aceptación obligatoria al registrarse y al comprar (se guarda versión y fecha), y aviso de cookies. Rellena `LEGAL` en `js/config.js` (titular, ID fiscal, dirección, email, país). **Son plantillas: haz que las revise un abogado de tu país.**

## Logo y recursos de marca

En `assets/`: logo (SVG/PNG), versión horizontal clara y oscura, favicon, imagen para compartir (`og-image`), banner y post cuadrado para redes.

## Pendiente

- Definir precios reales de servicios y packs (`js/data.js`).
- URL del webhook de GHL.
- Supabase: desactivar «Confirm email» o configurar SMTP propio (el correo integrado está muy limitado) y activar la protección de contraseñas filtradas (plan Pro).
- Validar precios en el servidor antes de cobrar (hoy el precio del pedido lo manda el navegador).
- Pasarela de pago y almacén real de cuentas, mensajes, entregas y cursos (backend).
- Sustituir los cursos y novedades de ejemplo (`js/data.js`).

## Muestras de servicios

Cada servicio tiene una muestra (botón «Muestra» en el catálogo y bloque en la página del producto): imagen creada con una marca ficticia y, en los servicios de audio, pistas para escuchar. Los flyers y el video son animados. Se regeneran con `python tools/make_samples.py` (imágenes), `python tools/make_audio.py` (música sintetizada) y `python tools/make_cuna.py voz.wav salida.wav` (voz + música con la música bajando cuando habla el locutor). El audio es de demostración generado por ordenador; el servicio real se produce a medida. En móvil el catálogo se muestra en 2 columnas.

### Editar las muestras (superadmin)
En **Back office → Contenido y catálogo → 🎧 Muestras de los servicios** cada servicio tiene su formulario: título, nota, imagen (subir o enlace), audios (subir MP3/WAV/M4A o enlace, renombrar, quitar) y texto de locución de ejemplo. «Restaurar original» vuelve a la muestra incluida. Se guarda en `site_content` (clave `samples`) y se mezcla sobre `samples` de `js/data.js` en `applyContent`. El bucket público `portfolio` admite audio.

## Tema claro / oscuro
La web arranca en **claro**; el botón de la luna de la barra superior cambia a oscuro. La preferencia se guarda en `localStorage` con la clave `cmp.theme.v2`. La barra superior es siempre violeta de marca.


## Seguridad
- **Cabeceras HTTP** (`vercel.json`): CSP estricta (solo tu dominio, Supabase y el widget de GoHighLevel), HSTS, `nosniff`, sin iframes ajenos, política de permisos y de referrer. Si añades otro servicio externo (analítica, pasarela de pago…), hay que permitirlo ahí.
- **Base de datos**: RLS activado en todas las tablas; los clientes solo pueden cambiar `name`, `phone` y `company` de su perfil; los roles y permisos solo los cambia el superadmin. El almacenamiento de archivos de clientes es privado.
- **XSS**: todo texto de usuario se escapa al pintarlo; comprobado con cargas maliciosas en nombre, teléfono, brief y formulario de contacto.
- **Pendiente para la pasarela de pago**: el precio de cada pedido debe calcularse en el servidor (hoy lo envía el navegador y el equipo comprueba el importe antes de marcar «pagado»). Ver migración `security_hardening_orders_and_grants` (límites de precio y de longitud de textos).
- Activar en Supabase → Authentication la protección contra contraseñas filtradas.

## Marca blanca y red de afiliados

- **Planes mensuales** (editables por el superadmin en *Red de marcas*): Inicial 99 $, Crece 199 $, Agencia 399 $ e Ilimitado 799 $, con cupos por servicio y máximo de afiliados.
- Solo las marcas con **plan activo** pueden crear afiliados (dos niveles: marca → afiliado; los afiliados no reclutan).
- **Reparto de cada venta pagada** de un cliente traído por un afiliado de marca: el afiliado cobra el % fijado por el dueño de la marca, la plataforma el **10 %** (editable por marca) y el resto es del dueño. Ej.: venta de 100 $ con afiliado al 25 % → 25 / 10 / 65. Si el pago se anula, el reparto pasa a *anulada*.
- Enlace de afiliado de marca: `?r=<marca>&a=<código>`.
- **Vista de árbol**: el dueño de marca ve sus afiliados (pago pendiente, activar/desactivar, agregar, pagar); el superadmin ve afiliados directos + marcas blancas y los afiliados de cada una.
- Base de datos: `reseller_plans`, `sub_affiliates`, `reseller_sales`, `plan_invoices` (RLS activo) y funciones `my_network`, `owner_network`, `reseller_*`, `owner_*`.
- Las cuotas y comisiones se **registran a mano** hasta conectar la pasarela de pago. Revisa el modelo con un abogado.

## Pago con tarjeta (Stripe) y precios seguros

- **Precios verificados en el servidor:** la tabla `catalog_prices` y un trigger impiden que un cliente cree un pedido con un precio que no esté en el catálogo o lo cambie después. El superadmin publica los precios vigentes automáticamente al entrar (`owner_sync_catalog`).
- **Cobro:** funciones de Supabase `pay-checkout` (crea la sesión de Stripe Checkout leyendo los importes de la base de datos) y `stripe-webhook` (verifica la firma y marca el pedido como pagado). Están desplegadas pero **inactivas** hasta añadir los secretos.
- **Activarlo (gratis, Stripe solo cobra comisión por pago):**
  1. Crea tu cuenta en stripe.com y copia la clave secreta (`sk_...`, mejor primero en modo prueba).
  2. En Supabase → Edge Functions → Secrets añade `STRIPE_SECRET_KEY` (y opcional `STRIPE_CURRENCY`, por defecto `usd`).
  3. En Stripe → Developers → Webhooks crea un endpoint a `https://pfxshedtwcnjlnnosaqy.supabase.co/functions/v1/stripe-webhook` con el evento `checkout.session.completed` y guarda su secreto `whsec_...` como `STRIPE_WEBHOOK_SECRET`.
- Mientras no existan los secretos, el pedido queda reservado y se paga por transferencia o chat.
