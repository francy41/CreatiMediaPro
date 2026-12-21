# Lanzamiento y dominio

## Antes de comprar el dominio (todo listo)
- Web desplegada en Vercel, base de datos y funciones en Supabase, seguridad revisada, SEO base (`robots.txt`, `sitemap.xml`, metadatos, manifest).
- Textos legales: rellena `LEGAL` en `js/config.js` y que los revise un abogado.
- Datos bancarios y precios finales en el back office.

## Cuando compres `creatimediapro.com`
1. Vercel → proyecto → Domains: añade `creatimediapro.com` (y `www`) y copia los registros DNS que indique en el registrador.
2. Supabase → Authentication → URL Configuration: cambia **Site URL** a `https://creatimediapro.com` y añade `https://creatimediapro.com/**` a Redirect URLs.
3. Supabase → Edge Functions → Secrets: `SITE_URL=https://creatimediapro.com` (para el cobro).
4. Prueba: registro con confirmación por email, recuperar contraseña, un pedido y el panel de superadmin.
5. Google Search Console: añade la propiedad y envía `https://creatimediapro.com/sitemap.xml`.

## Lo último: pasarela de pago (Stripe)
Ver README, sección "Pago con tarjeta".
