"""Genera los anuncios (PNG) de lanzamiento. Uso: python tools/make_ads.py  (salida en marketing/anuncios)"""
import sys; sys.path.insert(0, "tools")
from ad_lib import *
OUT = "marketing/anuncios/"
def foot(im, w, h, y=None):
    y = y or h - 150; text(im, (w / 2, y), "Sin permanencia · Pide desde tu móvil", 34, (216, 204, 255), FL, "mm"); text(im, (w / 2, y + 52), URL, 44, WHITE, anchor="mm")

def ad_todo():  # 1080x1350 feed
    w, h = 1080, 1350; im = bg(w, h); brandbar(im, 70, 70, 46)
    pill(im, 70, 190, "Para cualquier negocio", 32, (255, 194, 26, 40), YEL)
    y = para(im, 70, 270, "Todo tu marketing en un solo sitio", 78, w - 140, WHITE, FK, 1.06)
    y = para(im, 70, y + 14, "Diseño, video, música, web y anuncios. Pides, sigues y recibes desde tu panel.", 36, w - 160, (216, 204, 255), FL, 1.25)
    items = [("🎨", "Logo", "$25"), ("🎬", "Reels y video", "$30"), ("📲", "Flyer animado", "$15"), ("🌐", "Página web", "$120"), ("📣", "Anuncios Meta", "$79"), ("🎵", "Música y spots", "$35")]
    gx, gy, cw, chh, gap = 70, y + 40, 460, 150, 20
    for i, (e, t, p) in enumerate(items):
        x = gx + (i % 2) * (cw + gap); yy = gy + (i // 2) * (chh + gap); rr(im, (x, yy, x + cw, yy + chh), 30, (255, 255, 255, 26), (255, 255, 255, 60), 2)
        text(im, (x + 28, yy + chh / 2 - 4), e, 58, emoji=True, anchor="lm"); text(im, (x + 112, yy + 50), t, 36, anchor="lm"); text(im, (x + 112, yy + 100), "desde " + p, 34, YEL, anchor="lm")
    cy = gy + 3 * (chh + gap) + 14; cta(im, w // 2, cy, "Ver todos los servicios", 40); text(im, (w / 2, cy + 120), URL, 42, WHITE, anchor="mm"); im.convert("RGB").save(OUT + "01-todo-en-un-sitio-1080x1350.png")

def ad_redes():  # 1080x1080
    w, h = 1080, 1080; im = bg(w, h, "pink"); brandbar(im, 70, 60, 42)
    text(im, (70, 190), "GESTIÓN DE REDES", 40, YEL, anchor="lm"); y = para(im, 70, 230, "Nosotros creamos y publicamos tu contenido", 72, w - 140, WHITE, FK, 1.06)
    by = y + 165; text(im, (70, by), "desde", 44, (255, 235, 245), FL, "ls"); text(im, (70 + width("desde ", 44, FL) + 10, by), "$50", 150, YEL, FK, "ls"); text(im, (70 + width("desde ", 44, FL) + 10 + width("$50", 150, FK) + 14, by), "/mes", 50, WHITE, anchor="ls")
    yy = by + 80
    for t in ["8, 12, 16 publicaciones o mes completo", "Envías tus videos o los creamos nosotros", "Estadísticas de todas tus redes en tu panel"]:
        check(im, 70, yy, 44); text(im, (140, yy), t, 38, anchor="lm"); yy += 70
    cta(im, w // 2, h - 190, "Elige tu paquete", 46); text(im, (w / 2, h - 56), URL, 40, WHITE, anchor="mm"); im.convert("RGB").save(OUT + "02-gestion-de-redes-1080x1080.png")

def ad_story():  # 1080x1920
    w, h = 1080, 1920; im = bg(w, h); brandbar(im, 70, 120, 50)
    text(im, (w / 2, 330), "¿Tu negocio sin tiempo", 74, anchor="mm", path=FK); text(im, (w / 2, 420), "para las redes?", 74, YEL, FK, "mm")
    cards = [("📲", "Publicamos por ti", "desde $50/mes"), ("🎬", "Reels y video", "desde $30"), ("🎨", "Logo y marca", "desde $25"), ("🌐", "Tu página web", "desde $120"), ("📣", "Anuncios en Meta", "desde $79")]
    y = 520
    for e, t, p in cards:
        shadow(im, (80, y, w - 80, y + 190), 40, 26, 14, 90); rr(im, (80, y, w - 80, y + 190), 40, (255, 255, 255, 30), (255, 255, 255, 70), 2)
        text(im, (140, y + 95), e, 84, emoji=True, anchor="lm"); text(im, (260, y + 70), t, 50, anchor="lm"); text(im, (260, y + 130), p, 42, YEL, anchor="lm"); y += 215
    cta(im, w // 2, y + 20, "Empieza hoy", 54, 640); text(im, (w / 2, y + 190), URL, 56, anchor="mm"); text(im, (w / 2, y + 250), "Sin permanencia", 36, (216, 204, 255), FL, "mm"); im.convert("RGB").save(OUT + "03-story-1080x1920.png")

def ad_afil():
    w, h = 1080, 1080; im = bg(w, h, "pink"); brandbar(im, 70, 60, 42)
    text(im, (70, 190), "PROGRAMA DE AFILIADOS", 38, YEL, anchor="lm"); text(im, (70, 275), "Recomienda y gana", 84, WHITE, FK, "lm")
    text(im, (70, 570), "20%", 270, YEL, FK, "ls"); text(im, (70 + width("20%", 270, FK) + 24, 500), "de cada", 56, anchor="ls"); text(im, (70 + width("20%", 270, FK) + 24, 566), "venta", 56, anchor="ls")
    yy = 680
    for t in ["Gratis y sin mínimos", "Tu enlace personal", "12 meses por cada referido"]:
        check(im, 70, yy, 46); text(im, (140, yy), t, 42, anchor="lm"); yy += 72
    cta(im, w // 2, h - 190, "Quiero mi enlace", 46); text(im, (w / 2, h - 56), URL + "/#/afiliados", 38, anchor="mm"); im.convert("RGB").save(OUT + "04-afiliados-1080x1080.png")

def ad_wl():
    w, h = 1080, 1080; im = bg(w, h); brandbar(im, 70, 60, 42)
    text(im, (70, 200), "MARCA BLANCA", 40, YEL, anchor="lm"); y = para(im, 70, 240, "Tu propia agencia, con tu propia marca", 70, 540, WHITE, FK, 1.04)
    bx = (630, 230, 1020, 640); shadow(im, bx, 30, 30, 20, 120); rr(im, bx, 30, (255, 255, 255, 255)); rr(im, (630, 230, 1020, 290), 30, (236, 230, 255, 255))
    for i, c in enumerate([(255, 95, 87), (255, 189, 46), (40, 200, 64)]): ImageDraw.Draw(im).ellipse((655 + i * 28, 252, 671 + i * 28, 268), fill=c)
    text(im, (660, 320), "TU MARCA", 34, NAVY, anchor="lm")
    for i, (a, b) in enumerate([(PINK, YEL), (VIO, CYA), (YEL, PINK), ((34, 184, 160), VIO)]):
        x = 660 + (i % 2) * 170; yy2 = 360 + (i // 2) * 120; g = grad(150, 100, a, b, .6); m = Image.new("L", (150, 100), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, 150, 100), 18, fill=255); im.paste(g, (x, yy2), m)
    yy = 790
    for t in ["Tu logo, tu dominio, tus colores", "Todo el catálogo listo para vender", "Red de afiliados propia"]:
        check(im, 70, yy, 42); text(im, (135, yy), t, 36, anchor="lm"); yy += 56
    text(im, (w - 70, 700), "desde $99", 64, YEL, FK, "rm"); text(im, (w - 70, 755), "al mes", 36, anchor="rm")
    cta(im, w // 2, 955, "Ver planes", 38); text(im, (w / 2, 1052), URL + "/#/revendedores", 34, anchor="mm"); im.convert("RGB").save(OUT + "05-marca-blanca-1080x1080.png")
for f in (ad_todo, ad_redes, ad_story, ad_afil, ad_wl): f()
print("ok")
