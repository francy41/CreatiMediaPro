# CreatiMediaPro

Landing de captación de [creatimediapro.com](https://creatimediapro.com): servicios digitales low cost para el mundo del entretenimiento (logos, flyers animados, música y spots personalizados, webs, automatizaciones y packs mensuales).

Es un único archivo estático: `index.html`.

## Conexión con GoHighLevel (Studio IA)

1. En GHL: Automation → Workflows → Create → trigger **Inbound Webhook**. Copia la URL.
2. En `index.html`, pega la URL en `CONFIG.WEBHOOK_URL`.
3. Envía un formulario de prueba para que GHL detecte los campos.
4. En el workflow añade **Create/Update Contact** y la acción del agente de Studio IA.
5. Opcional: pon el ID del chat widget de GHL en `CONFIG.CHAT_WIDGET_ID`.

No guardes tokens ni claves privadas en este repositorio.

## Pendiente

- Precios de los packs Básico, Pro y Estudio (ahora figuran como `$—`).
- URL del webhook de GHL.
