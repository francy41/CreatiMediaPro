# Lanzamiento de CreatiMediaPro en redes y Meta Ads

Material listo en esta carpeta:

| Archivo | Formato | Uso |
|---|---|---|
| `video/promo-creatimediapro-9x16.mp4` | 1080×1920, ~30 s, con voz y música | Reels, Stories, TikTok y anuncios de Meta (ubicaciones verticales) |
| `anuncios/01-todo-en-un-sitio-1080x1350.png` | 4:5 | Feed de Instagram y Facebook |
| `anuncios/02-gestion-de-redes-1080x1080.png` | 1:1 | Feed, el servicio "Gestión de Redes Sociales" |
| `anuncios/03-story-1080x1920.png` | 9:16 | Stories y Reels |
| `anuncios/04-afiliados-1080x1080.png` | 1:1 | Captar afiliados |
| `anuncios/05-marca-blanca-1080x1080.png` | 1:1 | Captar revendedores (marca blanca) |

Para cambiar textos, precios o la dirección web: edita `tools/make_ads.py` / `tools/make_video.py`
(la constante `URL` está en `tools/ad_lib.py`) y vuelve a ejecutarlos.

## Antes de publicar (imprescindible)

1. **La dirección web debe abrir para cualquiera.** Hoy `creatimediapro.vercel.app` está protegida con
   inicio de sesión de Vercel y el público no puede entrar. Los anuncios llevan `creatimediapro.com`,
   que todavía no está comprada. Hasta comprar el dominio (o quitar la protección) no lances anuncios de pago.
2. Rellena los datos legales en `js/config.js` (`LEGAL`) y revisa los textos con un abogado.
3. Pon en Ajustes tus datos de cobro (transferencia) y los precios finales.
4. Perfil de Instagram/Facebook/TikTok de la marca con el logo de `assets/` y el enlace en la biografía.
5. Cuenta publicitaria de Meta con método de pago, y el píxel de Meta si quieres medir (la web aún no lo lleva).

## Textos para los anuncios

**Texto principal (versión corta):**
¿Tu negocio no tiene tiempo para las redes? Creamos y publicamos tu contenido desde $50 al mes y ves tus estadísticas en tu panel. Sin permanencia.

**Texto principal (versión larga):**
Logos, flyers animados, videos, música, páginas web y anuncios, todo en un solo sitio.
✅ Pides desde el móvil y sigues tu pedido en tu panel
✅ Publicamos por ti en todas tus redes (desde $50/mes)
✅ Sin permanencia
Entra y elige tu servicio.

**Títulos:** "Tus redes, sin que tengas que hacer nada" · "Todo tu marketing en un solo sitio" · "Gestión de redes desde $50/mes"

**Llamada a la acción del botón:** "Más información" o "Solicitar ahora".

**Afiliados:** "Recomienda CreatiMediaPro y gana un 20 % de cada venta durante 12 meses. Gratis y sin mínimos."

**Marca blanca:** "Vende servicios digitales con tu propia marca, tu dominio y tu red de afiliados. Desde $99/mes."

## Campañas sugeridas (para empezar)

1. **Captación de clientes** · objetivo *Clientes potenciales* o *Mensajes*, anuncios: video 9:16 + imagen 01 + imagen 02.
   Público: 25–55 años, propietarios y gestores de pequeños negocios, intereses: marketing digital, emprendimiento, redes sociales.
2. **Remarketing** (cuando haya píxel): visitantes de la web de los últimos 30 días que no compraron, con la imagen 02.
3. **Socios** · afiliados y marca blanca con las imágenes 04 y 05.

Presupuesto de prueba orientativo: 5–10 $/día por campaña durante 7 días; apaga los anuncios que no den resultados
y reparte el presupuesto en los mejores. No hay cifras de resultados garantizadas.

## Reglas de Meta a tener en cuenta
- No prometas resultados concretos ni ingresos garantizados (el anuncio de afiliados habla de comisión, no de ganancias seguras).
- El panel que sale en el video es un ejemplo ilustrativo y así se indica en pantalla.
- Cumple la política de publicidad de Meta y las leyes de tu país sobre publicidad y protección de datos.

## Sobre el video "UGC"
El video está hecho con animación, subtítulos dinámicos y voz sintética: imita el estilo de los videos de creadores,
pero **no sale ninguna persona real**. Para un UGC auténtico (una persona hablando a cámara) puedes encargarlo con el
servicio "Videos UGC y Testimonios" o grabarte tú con el guion del video:

1. "¿Tienes un negocio y no tienes tiempo para las redes sociales?"
2. "En CreatiMediaPro lo tienes todo en un solo sitio: logos, flyers animados, videos, música, webs y anuncios."
3. "Y lo mejor: nosotros creamos y publicamos tu contenido en todas tus redes, desde 50 dólares al mes."
4. "Tú lo ves todo en tu panel, con las estadísticas de tus redes."
5. "Sin permanencia. Empieza hoy en creatimediapro.com."
