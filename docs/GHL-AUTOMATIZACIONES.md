# Automatizaciones con GoHighLevel

Hay **dos canales**, los dos opcionales y gratuitos de configurar:

1. **Eventos desde el navegador** (`WEBHOOK_URL` en `js/config.js`): `lead`, `registro`, `pedido`, `mensaje`, `llamada`.
2. **Eventos desde el servidor** (Ajustes → "Automatizaciones del servidor"): se envían solos aunque nadie tenga la web abierta.
   `pedido_en_produccion`, `pedido_entregado`, `pedido_pagado`, `pedido_revision`, `pago_pendiente`, `marca_blanca_estado`, `cuota_marca_proxima`.

Campos que lleva cada evento: `event`, `email`, `first_name`, `phone`, `item`, `price`, `order_id`, `status`, `pay_status` (y `brand`, `plan`, `due` en los de marca blanca).

## Workflows recomendados en GHL (Automation → Create workflow → trigger "Inbound Webhook")

| Evento | Qué hacer en el workflow |
|---|---|
| `registro` | Crear/actualizar contacto, etiqueta `registro-web`, email de bienvenida. |
| `lead` | Notificar al equipo, esperar 5 min, enviar WhatsApp/SMS de respuesta rápida, crear oportunidad. |
| `pedido` | Etiqueta `pedido`, email de confirmación con la referencia, tarea para el equipo. |
| `pedido_en_produccion` | Aviso "estamos trabajando en tu pedido". |
| `pedido_entregado` | Email "tu entrega está lista"; esperar 3 días y pedir reseña (Google/Trustpilot). |
| `pedido_revision` | Si `review_status` pide cambios, avisar al diseñador. |
| `pedido_pagado` | Recibo + agradecimiento; mover la oportunidad a "Ganada". |
| `pago_pendiente` | Recordatorio amable con los datos de transferencia (se envía una sola vez a los 2 días). |
| `marca_blanca_estado` | Bienvenida a la marca cuando el plan pasa a activo; aviso si se suspende. |
| `cuota_marca_proxima` | Recordatorio de cuota 3 días antes. |

## Pasos
1. En GHL crea un workflow por evento (o uno solo con ramas "If/Else" por `event`).
2. Copia la URL del Inbound Webhook y pégala en el panel: **Back office → Ajustes y conexiones → Automatizaciones del servidor**.
3. Para el token de la API (contactos, conversaciones, oportunidades en el panel) añade en Supabase → Edge Functions → Secrets: `GHL_TOKEN` y `GHL_LOCATION_ID`.
4. Prueba con un pedido de demostración y mira el historial del workflow.
