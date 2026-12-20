"""Muestras visuales (SVG) de los servicios de publicidad y crecimiento, con marcas ficticias.
Uso: python tools/make_samples2.py   -> escribe samples/img/<id>.svg"""
import math, os, random
from xml.sax.saxutils import escape as X

F = "Inter,'Segoe UI',Roboto,Arial,sans-serif"
W, H = 900, 600
OUT = os.path.join(os.path.dirname(__file__), "..", "samples", "img")


def T(x, y, s, t, fill="#fff", w=800, a="start", ls=0, op=1):
    return f'<text x="{x}" y="{y}" font-family="{F}" font-size="{s}" font-weight="{w}" fill="{fill}" text-anchor="{a}" letter-spacing="{ls}" opacity="{op}">{X(t)}</text>'


def R(x, y, w, h, fill, rx=0, extra=""):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" {extra}/>'


def C(x, y, r, fill, extra=""):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" {extra}/>'


def LG(i, a, b, x2=1, y2=1):
    return f'<linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'


DEFS = LG("gy", "#ffc21a", "#ff3d8b") + LG("gv", "#6a3cf0", "#ff3d8b") + LG("gb", "#3a14b8", "#1c0a6b", 0, 1) + \
    '<linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7ab5" stop-opacity=".55"/><stop offset="1" stop-color="#ff7ab5" stop-opacity="0"/></linearGradient>'


def svg(body, bg="#0d0540", extra_defs=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><defs>{DEFS}{extra_defs}</defs>'
            f'{R(0, 0, W, H, bg)}{"".join(C(x, y, 1.6, "#ffffff22") for x in range(24, W, 48) for y in range(24, H, 48))}{body}</svg>')


def kpi(x, y, w, label, value, delta, up=True, col="#ffc21a"):
    d = "#34e0a1" if up else "#ff6b8a"
    return (R(x, y, w, 92, "#1c0a6b", 16, 'stroke="#ffffff1f"') + T(x + 16, y + 28, 12, label.upper(), "#c9b8ff", 700, "start", 1.5)
            + T(x + 16, y + 62, 30 if w > 180 else 25, value, "#fff", 900) + T(x + w - 14, y + 62, 14 if w > 180 else 11, ("▲ " if up else "▼ ") + delta, d, 800, "end")
            + R(x + 16, y + 76, w - 32, 4, "#ffffff14", 2) + R(x + 16, y + 76, (w - 32) * .7, 4, col, 2))


def line(x, y, w, h, vals, col="url(#gy)", area=True, seed=0):
    mx, mn = max(vals), min(vals)
    pts = [(x + i * w / (len(vals) - 1), y + h - (v - mn) / (mx - mn or 1) * h) for i, v in enumerate(vals)]
    p = "M" + " L".join(f"{a:.1f} {b:.1f}" for a, b in pts)
    s = ""
    for g in range(5):
        s += f'<line x1="{x}" x2="{x + w}" y1="{y + g * h / 4}" y2="{y + g * h / 4}" stroke="#ffffff14"/>'
    if area:
        s += f'<path d="{p} L{x + w} {y + h} L{x} {y + h}Z" fill="url(#ar)"/>'
    s += f'<path d="{p}" fill="none" stroke="{col}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
    s += C(pts[-1][0], pts[-1][1], 7, "#fff", 'stroke="#ff3d8b" stroke-width="4"')
    return s


def bars(x, y, w, h, vals, cols=("#ffc21a",), gap=10):
    n = len(vals)
    bw = (w - gap * (n - 1)) / n
    mx = max(vals)
    return "".join(R(x + i * (bw + gap), y + h - v / mx * h, bw, v / mx * h, cols[i % len(cols)], 6) for i, v in enumerate(vals))


def panel(x, y, w, h, title):
    return R(x, y, w, h, "#150857", 20, 'stroke="#ffffff1f"') + T(x + 18, y + 30, 12, title.upper(), "#c9b8ff", 700, "start", 1.5)


def phone(x, y, w, h, inner, bg="#120a3a", cid="p"):
    return (R(x, y, w, h, "#05010f", 34) + f'<clipPath id="{cid}"><rect x="{x + 7}" y="{y + 7}" width="{w - 14}" height="{h - 14}" rx="28"/></clipPath>'
            f'<g clip-path="url(#{cid})">{R(x + 7, y + 7, w - 14, h - 14, bg)}<g transform="translate({x + 7} {y + 7})">{inner}</g></g>' + R(x + w / 2 - 28, y + 12, 56, 10, "#05010f", 5))


def tag(t):
    return R(24, 22, len(t) * 11 + 34, 30, "#ff3d8b", 15) + T(39, 42, 13, t, "#fff", 800, "start", 2)


S = {}
rnd = random.Random(7)

# ---- META
ad = R(0, 0, 230, 420, "#fff") + R(0, 0, 230, 54, "#fff") + C(26, 28, 14, "url(#gv)") + T(48, 25, 12, "Fit Studio", "#1a0a5e", 800) + T(48, 40, 10, "Patrocinado", "#7a6aa8", 600)
ad += R(0, 54, 230, 230, "url(#gv)") + C(115, 165, 70, "#ffffff22") + T(115, 160, 34, "1ª CLASE", "#fff", 900, "middle") + T(115, 196, 34, "GRATIS", "#ffc21a", 900, "middle")
ad += R(0, 284, 230, 46, "#f4f0ff") + T(14, 312, 12, "fitstudio.com", "#7a6aa8", 600) + R(140, 294, 78, 26, "#3a14b8", 13) + T(179, 312, 11, "Reservar", "#fff", 800, "middle")
ad += T(14, 354, 12, "♥ 1.284   💬 96   ➤", "#1a0a5e", 700) + T(14, 378, 11, "Tu primera clase de prueba, sin compromiso.", "#4a3a7a", 600)
b = tag("CAMPAÑA META · INSTAGRAM Y FACEBOOK") + phone(50, 80, 244, 460, ad, cid="pm")
b += kpi(330, 80, 255, "Alcance", "128K", "34%") + kpi(605, 80, 255, "Clics", "4.2K", "18%") + kpi(330, 188, 255, "Coste por clic", "0,31€", "12%", True, "#34e0a1") + kpi(605, 188, 255, "Reservas", "312", "27%")
b += panel(330, 296, 530, 244, "Resultados · últimos 30 días") + line(356, 336, 478, 150, [20, 26, 24, 34, 40, 38, 52, 60, 58, 72, 80, 96]) + T(356, 520, 11, "Semana 1", "#c9b8ff", 600) + T(834, 520, 11, "Semana 4", "#c9b8ff", 600, "end")
S["ads-meta"] = svg(b)

# ---- TIKTOK
v = R(0, 0, 230, 420, "url(#gv)") + C(115, 170, 90, "#ffffff1a") + T(115, 170, 40, "Gloss", "#fff", 900, "middle") + T(115, 214, 40, "Beauty", "#ffc21a", 900, "middle")
v += R(14, 340, 150, 10, "#ffffffcc", 5) + R(14, 358, 110, 8, "#ffffff88", 4) + R(14, 376, 90, 26, "#ff3d8b", 13) + T(59, 394, 11, "Comprar", "#fff", 800, "middle")
v += "".join(C(206, 230 + i * 44, 16, "#ffffff2a") + T(206, 235 + i * 44, 14, ["♥", "💬", "➤"][i], "#fff", 800, "middle") for i in range(3))
b = tag("CAMPAÑA TIKTOK ADS") + phone(50, 80, 244, 460, v, cid="pt")
b += kpi(330, 80, 255, "Reproducciones", "1.2M", "62%") + kpi(605, 80, 255, "CTR", "2,8%", "0,6 pt", True, "#34e0a1") + kpi(330, 188, 255, "Coste por clic", "0,19€", "21%", True, "#34e0a1") + kpi(605, 188, 255, "Ventas", "428", "39%")
b += panel(330, 296, 530, 244, "Rendimiento por creatividad") + bars(360, 336, 470, 150, [52, 84, 40, 100, 66, 30], ("#ff3d8b", "#ffc21a", "#6a3cf0"), 16)
b += "".join(T(360 + i * 83.7 + 22, 510, 11, f"Video {i + 1}", "#c9b8ff", 600, "middle") for i in range(6))
S["ads-tiktok"] = svg(b)

# ---- GOOGLE + YOUTUBE
def sres(y, title, url, desc, ad=True):
    return (T(40, y, 12, ("Anuncio · " if ad else "") + url, "#34e0a1" if ad else "#c9b8ff", 700) + T(40, y + 26, 21, title, "#ffd966", 800) + T(40, y + 48, 13, desc, "#d8ccff", 500))


b = tag("GOOGLE ADS Y YOUTUBE ADS")
b += R(24, 76, 520, 330, "#150857", 20, 'stroke="#ffffff1f"') + R(44, 92, 480, 40, "#fff", 20) + T(66, 118, 15, "fontanero urgente colmenar viejo", "#1a0a5e", 600) + C(500, 112, 9, "none", 'stroke="#6a3cf0" stroke-width="3"')
b += sres(168, "Fontanería Rápida 24 h · Llegamos en 30 min", "fontaneriarapida.es", "Presupuesto sin compromiso. Reparaciones y urgencias.") + sres(268, "Fontanero Colmenar | Precios claros", "fontaneriarapida.es/precios", "Tarifas cerradas, garantía por escrito.") + sres(340, "Fontaneros de tu zona", "directorio.es/fontaneros", "Compara y elige.", False)
b += R(24, 424, 520, 152, "#150857", 20, 'stroke="#ffffff1f"') + R(44, 442, 210, 118, "url(#gv)", 12) + '<path d="M130 480v42l36-21z" fill="#fff"/>' + T(270, 468, 15, "Anuncio de video · 15 s", "#ffc21a", 800) + T(270, 494, 20, "Averías, ya no más.", "#fff", 800) + R(270, 514, 130, 32, "#ff3d8b", 16) + T(335, 536, 13, "Pedir cita", "#fff", 800, "middle")
b += kpi(568, 76, 150, "Clics", "3.1K", "22%") + kpi(734, 76, 150, "Llamadas", "186", "31%") + kpi(568, 184, 150, "CPA", "6,40€", "15%", True, "#34e0a1") + kpi(734, 184, 150, "ROAS", "5,2x", "0,8", True, "#34e0a1")
b += panel(568, 292, 316, 284, "Conversiones por día") + line(588, 336, 276, 190, [10, 14, 12, 22, 20, 30, 28, 40, 38, 52], "#ffc21a")
S["ads-google"] = svg(b)

# ---- 360
b = tag("CAMPAÑA 360° MULTICANAL")
cols = [("Meta", "#6a3cf0", [60, 72, 80, 96], "0,31€"), ("TikTok", "#ff3d8b", [40, 66, 90, 120], "0,19€"), ("Google", "#ffc21a", [30, 44, 60, 72], "6,40€")]
for i, (n_, c, v, cpc) in enumerate(cols):
    x = 24 + i * 292
    b += panel(x, 76, 276, 250, n_) + bars(x + 24, 120, 228, 150, v, (c,), 14) + T(x + 24, 304, 12, "Coste/clic " + cpc, "#c9b8ff", 700)
b += panel(24, 344, 560, 232, "Embudo unificado") + "".join(
    R(54 + i * 22, 380 + i * 46, 500 - i * 44, 36, ["#6a3cf0", "#8b5cff", "#ff3d8b", "#ffc21a"][i], 10) + T(304, 404 + i * 46, 15, ["Impresiones 2.4M", "Clics 41K", "Leads 3.2K", "Clientes 420"][i], "#fff" if i < 3 else "#1a0a5e", 800, "middle") for i in range(4))
b += kpi(608, 344, 276, "Inversión", "1.800€", "plan", True) + kpi(608, 452, 276, "Ingresos atribuidos", "9.340€", "5,2x", True, "#34e0a1")
S["ads-360"] = svg(b)

# ---- SEO LOCAL
b = tag("SEO LOCAL Y GOOGLE BUSINESS")
b += R(24, 76, 420, 500, "#150857", 22, 'stroke="#ffffff1f"') + R(24, 76, 420, 190, "url(#gb)", 22) + R(24, 240, 420, 26, "#150857") + "".join(R(40 + i * 62, 92 + (i % 3) * 14, 46, 120, "#ffffff10", 8) for i in range(6))
b += '<path d="M234 112c-26 0-46 20-46 46 0 34 46 78 46 78s46-44 46-78c0-26-20-46-46-46z" fill="#ff3d8b"/>' + C(234, 158, 17, "#fff")
b += T(44, 304, 26, "Panadería Los Olivos", "#fff", 900) + T(44, 334, 15, "★★★★★ 4,9  ·  218 reseñas", "#ffc21a", 800) + T(44, 360, 13, "Panadería · Abierto hasta las 21:00", "#c9b8ff", 600)
for i, t in enumerate(["Llamar", "Cómo llegar", "Web"]):
    b += R(44 + i * 128, 380, 118, 38, "#3a14b8", 19) + T(103 + i * 128, 404, 13, t, "#fff", 800, "middle")
b += R(44, 440, 380, 1, "#ffffff22") + T(44, 472, 13, "✓ Horario y fotos actualizados", "#34e0a1", 700) + T(44, 498, 13, "✓ Categorías y servicios completos", "#34e0a1", 700) + T(44, 524, 13, "✓ Respuestas a todas las reseñas", "#34e0a1", 700) + T(44, 550, 13, "✓ Publicaciones semanales", "#34e0a1", 700)
b += kpi(470, 76, 200, "Posición", "#1", "de #7", True, "#34e0a1") + kpi(684, 76, 200, "Llamadas", "+212%", "mes", True) + panel(470, 184, 414, 392, "Visitas a la ficha") + line(494, 232, 366, 250, [14, 18, 20, 26, 34, 40, 55, 70, 88, 110, 138, 170], "url(#gy)")
b += T(494, 540, 11, "Antes", "#c9b8ff", 600) + T(860, 540, 11, "Después de 6 meses", "#c9b8ff", 600, "end")
S["seo"] = svg(b)

# ---- EMAIL + WHATSAPP
em = R(0, 0, 400, 330, "#fff", 18) + R(0, 0, 400, 56, "url(#gv)", 18) + R(0, 30, 400, 26, "url(#gv)") + T(20, 34, 20, "Librería Marea", "#fff", 900) + T(20, 86, 12, "De: Librería Marea · Asunto: 3x2 en novelas este finde 📚", "#7a6aa8", 600)
em += T(20, 130, 28, "3x2 en toda la novela", "#1a0a5e", 900) + T(20, 160, 14, "Solo hasta el domingo. Elige tus favoritas.", "#4a3a7a", 500) + R(20, 184, 170, 100, "#ffd9a8", 12) + R(200, 184, 170, 100, "#ffb3d0", 12) + R(20, 296, 130, 14, "#ece6ff", 7) + R(260, 290, 110, 28, "#ff3d8b", 14) + T(315, 309, 12, "Ver oferta", "#fff", 800, "middle")
wa = R(0, 0, 330, 330, "#0b2a2a", 18) + R(0, 0, 330, 50, "#0f4a43", 18) + R(0, 30, 330, 20, "#0f4a43") + C(26, 25, 14, "#25d366") + T(50, 30, 14, "Librería Marea", "#fff", 800)
wa += R(14, 66, 230, 70, "#143c3a", 14) + T(26, 92, 12, "¡Hola Ana! Tu pedido salió hoy", "#e7fff6", 600) + T(26, 112, 12, "📦 Llega mañana antes de las 14 h", "#e7fff6", 600) + R(70, 150, 246, 56, "#1f6b4c", 14) + T(84, 183, 12, "Genial, gracias 🙌", "#fff", 600)
wa += R(14, 222, 262, 90, "#143c3a", 14) + T(26, 248, 12, "Vuelve con -10% esta semana:", "#e7fff6", 600) + R(26, 262, 120, 32, "#25d366", 16) + T(86, 283, 12, "MAREA10", "#052b1e", 900, "middle")
b = tag("EMAIL MARKETING Y WHATSAPP") + f'<g transform="translate(24 76)">{em}</g><g transform="translate(450 76)">{wa}</g>'
b += kpi(24, 430, 190, "Apertura", "48%", "9 pt") + kpi(232, 430, 190, "Clics", "11,6%", "3 pt") + kpi(450, 430, 210, "Ventas del envío", "2.140€", "34%", True, "#34e0a1") + kpi(678, 430, 206, "Bajas", "0,2%", "0,1", False, "#34e0a1")
b += T(450, 556, 13, "Listas segmentadas · envíos automáticos · cumplimiento RGPD", "#c9b8ff", 700)
S["email"] = svg(b)

# ---- FOTO
def ph_cup(x, y, w, h, c):
    return R(x, y, w, h, c, 18) + C(x + w / 2, y + h * .62, w * .26, "#fff") + R(x + w * .3, y + h * .3, w * .4, h * .34, "#fff", 8) + R(x + w * .3, y + h * .3, w * .4, 8, "#e0d6ff", 4)


b = tag("FOTOGRAFÍA DE PRODUCTO Y LOCAL")
tiles = [("#ffd9a8", "Cafetería"), ("#ffb3d0", "Cosmética"), ("#b8c8ff", "Bebidas"), ("#c8f0d8", "Plantas"), ("#ffe3a3", "Pastelería"), ("#e1c8ff", "Joyería")]
for i, (c, t) in enumerate(tiles):
    x, y = 24 + (i % 3) * 200, 76 + (i // 3) * 214
    b += ph_cup(x, y, 188, 202, c) + R(x + 10, y + 168, len(t) * 8 + 24, 24, "#0d0540cc", 12) + T(x + 22, y + 185, 11, t, "#fff", 800)
b += R(640, 76, 244, 416, "#150857", 22, 'stroke="#ffffff1f"') + T(660, 106, 12, "ANTES  →  DESPUÉS", "#c9b8ff", 700, "start", 1.5)
b += R(660, 124, 100, 160, "#6b5a99", 12) + C(710, 214, 28, "#a99bd0") + R(780, 124, 84, 160, "#ffd9a8", 12) + C(822, 214, 28, "#fff") + R(660, 124, 100, 160, "#00000033", 12)
b += T(660, 322, 13, "✓ Retoque y color", "#34e0a1", 700) + T(660, 348, 13, "✓ Fondo limpio", "#34e0a1", 700) + T(660, 374, 13, "✓ Formatos web y redes", "#34e0a1", 700) + T(660, 400, 13, "✓ Entrega en 72 h", "#34e0a1", 700)
b += R(660, 424, 204, 44, "url(#gy)", 22) + T(762, 452, 15, "25 fotos editadas", "#1a0a5e", 900, "middle")
b += R(24, 504, 596, 72, "#150857", 18, 'stroke="#ffffff1f"') + T(44, 534, 15, "Sesión a domicilio o envío de tus fotos para retocar", "#fff", 800) + T(44, 558, 13, "Fotos para tienda online, carta, redes y publicidad.", "#c9b8ff", 600)
S["foto"] = svg(b)

# ---- UGC
b = tag("VIDEOS UGC Y TESTIMONIOS")
pals = [("#ff3d8b", "#ffc21a", "Me cambió la piel", "Lucía · ★★★★★"), ("#6a3cf0", "#ff7ab5", "Lo recomiendo 100%", "Marcos · ★★★★★"), ("#ffc21a", "#ff3d8b", "Llegó en 24 h", "Sara · ★★★★★")]
for i, (c1, c2, q, n_) in enumerate(pals):
    x = 40 + i * 290
    inner = R(0, 0, 230, 420, "url(#u%d)" % i) + C(115, 150, 46, "#ffffff55") + R(70, 200, 90, 110, "#ffffff44", 40) + R(14, 330, 202, 64, "#0d0540cc", 14) + T(26, 356, 15, "“" + q + "”", "#fff", 800) + T(26, 380, 12, n_, "#ffc21a", 700)
    b += phone(x, 80, 244, 462, inner, cid=f"pu{i}")
S["ugc"] = svg(b, extra_defs="".join(LG(f"u{i}", p[0], p[1], 0, 1) for i, p in enumerate(pals)))
S["ugc"] = S["ugc"].replace("</svg>", T(450, 578, 14, "Creadores reales y guion natural · listos para anuncios de Meta y TikTok", "#c9b8ff", 700, "middle") + "</svg>")

# ---- INFLUENCERS
b = tag("CAMPAÑAS CON INFLUENCERS")
infl = [("@lola.cocina", "84K", "6,1%", "#ff3d8b"), ("@fitcarlos", "212K", "4,3%", "#6a3cf0"), ("@viajes.nuria", "129K", "5,2%", "#ffc21a")]
for i, (h, f, e, c) in enumerate(infl):
    x = 24 + i * 290
    b += R(x, 76, 276, 250, "#150857", 22, 'stroke="#ffffff1f"') + C(x + 52, 130, 30, c) + T(x + 96, 124, 18, h, "#fff", 800) + T(x + 96, 148, 12, "Creadora verificada", "#c9b8ff", 600)
    b += T(x + 24, 210, 38, f, "#fff", 900) + T(x + 24, 232, 12, "SEGUIDORES", "#c9b8ff", 700, "start", 1.5) + T(x + 160, 210, 38, e, "#34e0a1", 900) + T(x + 160, 232, 12, "ENGAGEMENT", "#c9b8ff", 700, "start", 1.5)
    b += R(x + 24, 262, 228, 40, c, 20) + T(x + 138, 288, 14, "Propuesta enviada ✓", "#fff" if c != "#ffc21a" else "#1a0a5e", 800, "middle")
b += panel(24, 344, 560, 232, "Resultado de la campaña") + line(48, 386, 512, 150, [10, 20, 18, 34, 52, 50, 80, 96, 90, 120])
b += kpi(608, 344, 276, "Alcance total", "425K", "campaña", True) + kpi(608, 452, 276, "Coste por visita", "0,22€", "vs anuncios", True, "#34e0a1")
S["influencers"] = svg(b)

# ---- CHATBOT
def bub(x, y, w, t, me=False, t2=None):
    c = "#6a3cf0" if me else "#1c0a6b"
    s = R(x, y, w, 56 if t2 else 40, c, 16) + T(x + 14, y + 25, 13, t, "#fff", 600)
    if t2:
        s += T(x + 14, y + 45, 13, t2, "#fff", 600)
    return s


b = tag("ASISTENTE IA PARA WHATSAPP E INSTAGRAM")
b += R(24, 76, 470, 500, "#150857", 24, 'stroke="#ffffff1f"') + R(24, 76, 470, 64, "#1c0a6b", 24) + R(24, 110, 470, 30, "#1c0a6b") + C(64, 108, 20, "#25d366") + T(96, 104, 16, "Clínica Sonrisa", "#fff", 800) + T(96, 124, 12, "● Asistente IA · responde al instante", "#34e0a1", 700)
b += bub(44, 160, 300, "¡Hola! ¿Qué día te va bien", False, "para una limpieza dental?") + bub(190, 226, 280, "Mañana por la tarde 🙂", True) + bub(44, 284, 360, "Tengo hueco a las 17:00 y a las 18:30.", False, "¿Cuál prefieres?") + bub(300, 356, 170, "A las 17:00", True)
b += R(44, 418, 400, 76, "#143c3a", 16) + T(60, 446, 14, "✅ Cita confirmada", "#e7fff6", 800) + T(60, 470, 13, "Mañana · 17:00 · Limpieza dental", "#e7fff6", 600) + R(44, 518, 340, 40, "#ffffff14", 20) + T(64, 543, 13, "Escribe un mensaje…", "#c9b8ff", 500)
b += kpi(520, 76, 364, "Conversaciones atendidas", "1.482", "24 h/día") + kpi(520, 184, 176, "Citas creadas", "311", "mes") + kpi(708, 184, 176, "Tiempo respuesta", "3 s", "-98%", True, "#34e0a1")
b += panel(520, 292, 364, 284, "Qué resuelve solo") + "".join(R(544, 330 + i * 44, 316, 32, "#ffffff10", 16) + T(560, 351 + i * 44, 13, t, "#fff", 700) + T(850, 351 + i * 44, 13, p, "#ffc21a", 900, "end") for i, (t, p) in enumerate([("Preguntas frecuentes", "46%"), ("Reservas y citas", "31%"), ("Presupuestos", "14%"), ("Pasa a una persona", "9%")]))
S["chatbot"] = svg(b)

# ---- EMBUDO
b = tag("EMBUDO DE VENTAS COMPLETO")
steps = [("Anuncio", "100.000", "#6a3cf0", 840), ("Landing", "7.400", "#8b5cff", 700), ("Lead (email/WhatsApp)", "1.620", "#ff3d8b", 560), ("Cita o presupuesto", "410", "#ff7ab5", 420), ("Cliente", "138", "#ffc21a", 280)]
for i, (t, n_, c, w) in enumerate(steps):
    x = 24 + (840 - w) / 2
    b += R(x, 80 + i * 78, w, 62, c, 14) + T(450, 108 + i * 78, 16, t, "#fff" if c != "#ffc21a" else "#1a0a5e", 800, "middle") + T(450, 130 + i * 78, 20, n_, "#fff" if c != "#ffc21a" else "#1a0a5e", 900, "middle")
b += "".join(T(870, 116 + i * 78, 13, p, "#34e0a1", 800, "end") for i, p in enumerate(["", "7,4%", "21,9%", "25,3%", "33,7%"]))
b += R(24, 480, 840, 96, "#150857", 18, 'stroke="#ffffff1f"') + T(48, 516, 14, "COSTE POR CLIENTE", "#c9b8ff", 700, "start", 1.5) + T(48, 556, 38, "13,04€", "#34e0a1", 900) + T(300, 516, 14, "INGRESO POR CLIENTE", "#c9b8ff", 700, "start", 1.5) + T(300, 556, 38, "84€", "#ffc21a", 900) + T(600, 516, 14, "RETORNO", "#c9b8ff", 700, "start", 1.5) + T(600, 556, 38, "6,4x", "#fff", 900)
S["embudo"] = svg(b)

# ---- RESEÑAS
b = tag("REPUTACIÓN Y RESEÑAS REALES")
b += panel(24, 76, 330, 500, "Valoración media") + T(189, 200, 96, "4,9", "#fff", 900, "middle") + T(189, 244, 30, "★★★★★", "#ffc21a", 800, "middle") + T(189, 276, 14, "basado en 218 reseñas reales", "#c9b8ff", 600, "middle")
for i, (n_, p) in enumerate([(5, 88), (4, 8), (3, 3), (2, 1), (1, 0)]):
    y = 318 + i * 40
    b += T(52, y + 14, 14, f"{n_}★", "#fff", 800) + R(92, y, 220, 14, "#ffffff14", 7) + R(92, y, max(2, 220 * p / 100), 14, "url(#gy)", 7) + T(326, y + 13, 12, f"{p}%", "#c9b8ff", 700, "end")
revs = [("Marta G.", "Atención de diez y el pan, buenísimo.", True), ("Joaquín R.", "Siempre fresco. Repetiremos.", True), ("Elena P.", "Tardaron algo en la tarde, pero lo arreglaron.", True)]
for i, (n_, t, r) in enumerate(revs):
    y = 76 + i * 118
    b += R(374, y, 510, 104, "#150857", 18, 'stroke="#ffffff1f"') + C(412, y + 36, 18, ["#ff3d8b", "#6a3cf0", "#ffc21a"][i]) + T(442, y + 32, 15, n_, "#fff", 800) + T(442, y + 52, 13, "★★★★★" if i < 2 else "★★★★☆", "#ffc21a", 800) + T(396, y + 84, 13, t, "#d8ccff", 500)
    b += R(770, y + 14, 98, 26, "#34e0a122", 13) + T(819, y + 32, 11, "RESPONDIDA", "#34e0a1", 800, "middle", 1)
b += R(374, 436, 510, 140, "url(#gb)", 20, 'stroke="#ffffff1f"') + T(398, 470, 14, "CÓMO LAS CONSEGUIMOS", "#ffc21a", 800, "start", 1.5) + T(398, 500, 15, "Mensaje automático tras cada compra o cita", "#fff", 700) + T(398, 526, 15, "Enlace directo a tu ficha para valorar", "#fff", 700) + T(398, 552, 13, "Solo clientes reales. Nunca reseñas compradas.", "#c9b8ff", 600)
S["resenas"] = svg(b)

# ---- DASHBOARD
b = tag("PANEL DE RESULTADOS Y ANALÍTICA")
b += kpi(24, 76, 205, "Visitas", "48.2K", "18%") + kpi(245, 76, 205, "Leads", "1.320", "26%") + kpi(466, 76, 205, "Ventas", "86.4K€", "31%", True, "#34e0a1") + kpi(687, 76, 197, "Conversión", "4,1%", "0,7", True, "#34e0a1")
b += panel(24, 184, 560, 270, "Ingresos por semana") + line(48, 226, 512, 190, [30, 36, 34, 48, 54, 60, 58, 76, 84, 96, 104, 120], "url(#gy)")
b += panel(600, 184, 284, 270, "Origen del tráfico") + C(742, 320, 70, "none", 'stroke="#6a3cf0" stroke-width="28" stroke-dasharray="190 440"') + C(742, 320, 70, "none", 'stroke="#ff3d8b" stroke-width="28" stroke-dasharray="120 440" stroke-dashoffset="-190"') + C(742, 320, 70, "none", 'stroke="#ffc21a" stroke-width="28" stroke-dasharray="80 440" stroke-dashoffset="-310"')
b += T(742, 326, 20, "100%", "#fff", 900, "middle") + "".join(C(624 + i * 92, 426, 5, c) + T(634 + i * 92, 430, 11, t, "#c9b8ff", 700) for i, (c, t) in enumerate([("#6a3cf0", "Anuncios"), ("#ff3d8b", "Orgánico"), ("#ffc21a", "Email")]))
b += panel(24, 470, 860, 106, "Campañas activas") + "".join(T(48 + i * 280, 520, 15, t, "#fff", 800) + T(48 + i * 280, 546, 13, "ROAS " + r, "#34e0a1", 800) for i, (t, r) in enumerate([("Meta · Lanzamiento", "4,8x"), ("TikTok · Producto", "3,9x"), ("Google · Búsqueda", "6,2x")]))
S["dashboard"] = svg(b)

if __name__ == "__main__":
    import xml.dom.minidom as md
    os.makedirs(OUT, exist_ok=True)
    for k, v in S.items():
        md.parseString(v)
        open(os.path.join(OUT, k + ".svg"), "w", encoding="utf-8").write(v)
    print("ok", len(S), ", ".join(S))
