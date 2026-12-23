"""Utilidades de dibujo para los anuncios y el video de CreatiMediaPro (Pillow + numpy)."""
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
URL = "creatimediapro.com"
FB = "C:/Windows/Fonts/segoeuib.ttf"; FL = "C:/Windows/Fonts/segoeuil.ttf"; FE = "C:/Windows/Fonts/seguiemj.ttf"; FK = "C:/Windows/Fonts/ariblk.ttf"
VIO = (58, 20, 184); NAVY = (20, 8, 80); PINK = (255, 61, 139); YEL = (255, 194, 26); CYA = (34, 211, 238); WHITE = (255, 255, 255); GRN = (74, 222, 128)
_fc = {}
def font(size, path=FB):
    size = max(8, int(size))
    k = (size, path)
    if k not in _fc: _fc[k] = ImageFont.truetype(path, size)
    return _fc[k]
def grad(w, h, c1, c2, angle=0.5):
    y, x = np.mgrid[0:h, 0:w]; t = (x / w * angle + y / h * (1 - angle)); t = np.clip(t, 0, 1)[..., None]
    a = np.array(c1, float); b = np.array(c2, float)
    return Image.fromarray((a * (1 - t) + b * t).astype("uint8"), "RGB").convert("RGBA")
def glow(im, cx, cy, r, color, a=140):
    g = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(g); d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=color + (a,))
    g = g.filter(ImageFilter.GaussianBlur(r / 2.2)); im.alpha_composite(g)
def bg(w, h, kind="vio"):
    im = grad(w, h, (28, 10, 107), (13, 5, 64), .35) if kind == "vio" else grad(w, h, (164, 18, 107), (255, 138, 60), .6)
    glow(im, int(w * .9), int(h * .1), int(w * .45), PINK if kind == "vio" else YEL, 120); glow(im, int(w * .05), int(h * .95), int(w * .5), (106, 60, 240) if kind == "vio" else (106, 60, 240), 110)
    ov = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(ov); s = 54
    for x in range(0, w, s): d.line((x, 0, x, h), fill=(255, 255, 255, 10))
    for y in range(0, h, s): d.line((0, y, w, y), fill=(255, 255, 255, 10))
    im.alpha_composite(ov); return im
def rr(im, box, r, fill, outline=None, width=2):
    ov = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov); d.rounded_rectangle(box, r, fill=fill, outline=outline, width=width); im.alpha_composite(ov)
def shadow(im, box, r, blur=30, off=18, a=110):
    ov = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov); x0, y0, x1, y1 = box; d.rounded_rectangle((x0, y0 + off, x1, y1 + off), r, fill=(0, 0, 0, a)); im.alpha_composite(ov.filter(ImageFilter.GaussianBlur(blur)))
def text(im, xy, s, size, fill=WHITE, path=FB, anchor="la", stroke=0, sfill=None, emoji=False):
    d = ImageDraw.Draw(im); f = font(size, FE if emoji else path)
    if emoji: d.text(xy, s, font=f, embedded_color=True, anchor=anchor)
    else: d.text(xy, s, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=sfill)
def width(s, size, path=FB): return ImageDraw.Draw(Image.new("RGB", (1, 1))).textlength(s, font=font(size, path))
def wrap(s, size, maxw, path=FB):
    out, cur = [], ""
    for w in s.split():
        t = (cur + " " + w).strip()
        if width(t, size, path) <= maxw: cur = t
        else: out.append(cur); cur = w
    if cur: out.append(cur)
    return out
def para(im, x, y, s, size, maxw, fill=WHITE, path=FB, lh=1.15, anchor="l"):
    for ln in wrap(s, size, maxw, path):
        text(im, (x if anchor == "l" else x + maxw / 2, y), ln, size, fill, path, "la" if anchor == "l" else "ma"); y += int(size * lh)
    return y
def pill(im, x, y, s, size, fill=(255, 255, 255, 36), color=WHITE, pad=22, outline=(255, 255, 255, 70)):
    w = int(width(s, size)) + pad * 2; h = int(size * 1.7); rr(im, (x, y, x + w, y + h), h // 2, fill, outline, 2); text(im, (x + w / 2, y + h / 2), s, size, color, anchor="mm"); return w, h
def logo(im, x, y, h):
    h = max(2, int(h))
    l = Image.open("assets/logo-solo-sin-fondo.png").convert("RGBA"); l = l.resize((h, h), Image.LANCZOS); im.alpha_composite(l, (x, y))
def brandbar(im, x, y, size=44):
    logo(im, x, y, int(size * 1.5)); text(im, (x + int(size * 1.7), y + size * .75), "CreatiMedia", size, WHITE, anchor="lm")
    text(im, (x + int(size * 1.7) + width("CreatiMedia", size), y + size * .75), "Pro", size, YEL, anchor="lm")
def cta(im, cx, y, s, size, w=None):
    w = w or int(width(s, size)) + 90; h = int(size * 2); x = cx - w // 2
    shadow(im, (x, y, x + w, y + h), h // 2, 22, 12, 120)
    g = grad(w, h, PINK, YEL, 1); m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w, h), h // 2, fill=255); im.paste(g, (x, y), m)
    text(im, (cx, y + h / 2), s, size, (26, 6, 18), anchor="mm")

def check(im, x, y, size=40):
    text(im, (x, y), "✅", size, emoji=True, anchor="lm")
