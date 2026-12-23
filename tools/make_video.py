"""Video promocional vertical 9:16 de CreatiMediaPro (estilo creador/UGC con subtitulos).
Requiere: pillow, numpy, imageio-ffmpeg y voz 'Microsoft Helena' de Windows.
Uso: python tools/make_video.py   -> marketing/video/promo-creatimediapro-9x16.mp4"""
import sys, os, math, wave, struct, subprocess, random
sys.path.insert(0, "tools")
import numpy as np
from PIL import Image, ImageDraw
from ad_lib import *
import imageio_ffmpeg
FF = imageio_ffmpeg.get_ffmpeg_exe(); W, H, FPS = 1080, 1920, 30
TMP = os.environ.get("VID_TMP", "tmp_video"); os.makedirs(TMP, exist_ok=True); OUT = "marketing/video/promo-creatimediapro-9x16.mp4"
SEGS = [
 ("¿Tienes un negocio y no tienes tiempo para las redes sociales?", "hook"),
 ("En CreatiMediaPro lo tienes todo en un solo sitio: logos, flyers animados, videos, música, páginas web y anuncios.", "todo"),
 ("Y lo mejor: nosotros creamos y publicamos tu contenido en todas tus redes, desde cincuenta dólares al mes.", "redes"),
 ("Tú lo ves todo en tu panel, con las estadísticas de tus redes sociales.", "panel"),
 ("Sin permanencia. Empieza hoy en creatimediapro punto com.", "cta"),
]
CAPS = [s[0].replace("creatimediapro punto com", "creatimediapro.com").replace("cincuenta dólares", "$50") for s in SEGS]
# 1) voz con SAPI
def tts(i, s):
    out = os.path.abspath(f"{TMP}/v{i}.wav")
    ps = f"Add-Type -AssemblyName System.Speech; $s=New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.SelectVoice('Microsoft Helena Desktop'); $s.Rate=1; $s.SetOutputToWaveFile('{out}'); $s.Speak('{s}'); $s.Dispose()"
    subprocess.run(["powershell", "-NoProfile", "-Command", ps], check=True)
    w = wave.open(out); sr, n, ch, sw = w.getframerate(), w.getnframes(), w.getnchannels(), w.getsampwidth(); raw = w.readframes(n); w.close()
    a = np.frombuffer(raw, "<i2").astype(np.float32) / 32768; a = a.reshape(-1, ch).mean(1) if ch > 1 else a
    return np.interp(np.linspace(0, len(a) - 1, int(len(a) * 44100 / sr)), np.arange(len(a)), a).astype(np.float32)
voices = [tts(i, s[0]) for i, s in enumerate(SEGS)]; SR = 44100
starts, t = [], 0.35
for v in voices: starts.append(t); t += len(v) / SR + 0.45
TOTAL = t + 0.9; N = int(TOTAL * FPS); print("duracion", round(TOTAL, 1), "s")
# 2) audio: voz + cama musical
tt = np.arange(int(TOTAL * SR)) / SR; mus = np.zeros_like(tt); bpm = 104; beat = 60 / bpm
roots = [55, 55, 49, 52]
for b in range(int(TOTAL / beat) + 1):
    t0 = b * beat; i0 = int(t0 * SR); i1 = min(len(tt), int((t0 + beat) * SR))
    if i0 >= len(tt): break
    k = np.arange(i1 - i0) / SR
    if b % 2 == 0: mus[i0:i1] += .5 * np.sin(2 * np.pi * (110 * np.exp(-k * 18) + 45) * k) * np.exp(-k * 9)
    f = 440 * 2 ** ((roots[(b // 4) % 4] - 69 + (12 if b % 2 else 0)) / 12); mus[i0:i1] += .13 * np.sign(np.sin(2 * np.pi * f / 2 * k)) * np.exp(-k * 3.2)
    h = np.random.RandomState(b).randn(i1 - i0) * np.exp(-k * 40) * .06; mus[i0:i1] += h
    if b % 4 == 0:
        for q in (0, 4, 7, 12): mus[i0:i1] += .035 * np.sin(2 * np.pi * 440 * 2 ** ((roots[(b // 4) % 4] + 12 + q - 69) / 12) * k) * np.minimum(1, k * 8)
env = np.ones_like(tt) * .55
vox = np.zeros_like(tt)
for v, s in zip(voices, starts):
    i = int(s * SR); vox[i:i + len(v)] += v; e = np.zeros_like(tt); e[max(0, i - 2000):i + len(v) + 2000] = 1; env -= .33 * np.convolve(e, np.ones(4000) / 4000, "same")
fade = np.minimum(1, np.minimum(tt / .3, (TOTAL - tt) / .8))
mix = (mus * np.clip(env, .2, 1) + vox * 1.45) * fade; mix = np.tanh(mix * 1.1) * .9
wf = wave.open(f"{TMP}/audio.wav", "wb"); wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes((mix * 32767).astype("<i2").tobytes()); wf.close()
# 3) video
def eo(x): x = min(1, max(0, x)); return 1 - (1 - x) ** 3
def ob(x):
    x = min(1, max(0, x)); c = 1.70158; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
BG = bg(W, H)
def captions(im, t, i):
    words = CAPS[i].split(); a = starts[i]; dur = len(voices[i]) / SR; L = [len(w) + 1 for w in words]; tot = sum(L); acc = 0; times = []
    for l in L: times.append(a + dur * acc / tot); acc += l
    cur = max([j for j, x in enumerate(times) if t >= x] or [0])
    lines, ln = [], []
    for j, w in enumerate(words):
        ln.append(j)
        if width(" ".join(words[k] for k in ln), 66) > W - 190: lines.append(ln[:-1]); ln = [j]
    lines.append(ln); lines = [l for l in lines if l]
    page = [l for l in lines if cur in l]; pi = lines.index(page[0]) if page else 0; show = lines[max(0, pi - 0):pi + 1]
    y = 1360
    for l in show:
        wtxt = " ".join(words[k] for k in l); x = W / 2 - width(wtxt, 66) / 2
        for k in l:
            pre = " ".join(words[m] for m in l[:l.index(k)]); xx = x + (width(pre + " ", 66) if pre else 0)
            on = k == cur
            if on: rr(im, (int(xx - 12), y - 6, int(xx + width(words[k], 66) + 12), y + 86), 22, PINK + (255,))
            text(im, (xx, y), words[k], 66, WHITE if on or k < cur else (225, 215, 255), FB, "la", 4, (20, 8, 80))
        y += 100
def hdr(im, t):
    logo(im, 70, 215, 76); text(im, (162, 253), "CreatiMedia", 46, anchor="lm"); text(im, (162 + width("CreatiMedia", 46), 253), "Pro", 46, YEL, anchor="lm")
def big(im, s, y, size, t0, t, col=WHITE):
    k = ob((t - t0) / .45)
    if k <= 0: return
    f = max(10, int(size * (.6 + .4 * k))); text(im, (W / 2, y), s, f, col, FK, "mm", 6, (20, 8, 80))
def card(im, x, y, w, h, e, t, p, k):
    if k <= 0: return
    s = .75 + .25 * k; cx, cy = x + w / 2, y + h / 2; w2, h2 = int(w * s), int(h * s); x0, y0 = int(cx - w2 / 2), int(cy - h2 / 2)
    shadow(im, (x0, y0, x0 + w2, y0 + h2), 34, 22, 12, 90); rr(im, (x0, y0, x0 + w2, y0 + h2), 34, (255, 255, 255, 38), (255, 255, 255, 80), 2)
    text(im, (x0 + 40, cy), e, int(68 * s), emoji=True, anchor="lm"); text(im, (x0 + 135, cy - 26), t, int(40 * s), anchor="lm"); text(im, (x0 + 135, cy + 28), p, int(36 * s), YEL, anchor="lm")
def scene(im, name, t, lt):
    if name == "hook":
        big(im, "¿SIN TIEMPO", 560, 120, starts[0], t); big(im, "PARA TUS REDES?", 700, 92, starts[0] + .25, t, YEL)
        k = ob((t - starts[0] - .3) / .5); text(im, (W / 2, 930), "😩", int(260 * max(.01, k)), emoji=True, anchor="mm") if k > .05 else None
        for j, (e, s) in enumerate([("💬", "12 mensajes sin responder"), ("📅", "Hace 9 días sin publicar"), ("😴", "No llego a todo")]):
            kk = ob((t - starts[0] - .8 - j * .35) / .45); xo = (1 - kk) * 700
            if kk > 0: rr(im, (150 + int(xo) * (1 if j % 2 else -1), 1060 + j * 96, 930 + int(xo) * (1 if j % 2 else -1), 1140 + j * 96), 30, (255, 255, 255, 46), (255, 255, 255, 70), 2); text(im, (190 + int(xo) * (1 if j % 2 else -1), 1100 + j * 96), e + "  " + s, 38, anchor="lm") if False else (text(im, (185 + int(xo) * (1 if j % 2 else -1), 1100 + j * 96), e, 44, emoji=True, anchor="lm"), text(im, (260 + int(xo) * (1 if j % 2 else -1), 1100 + j * 96), s, 38, anchor="lm"))
    elif name == "todo":
        big(im, "TODO EN", 480, 118, starts[1], t); big(im, "UN SOLO SITIO", 620, 118, starts[1] + .2, t, YEL)
        items = [("🎨", "Logo y marca", "desde $25"), ("📲", "Flyers animados", "desde $15"), ("🎬", "Reels y video", "desde $30"), ("🎵", "Música y spots", "desde $35"), ("🌐", "Páginas web", "desde $120"), ("📣", "Anuncios Meta", "desde $79")]
        for j, (e, a, b) in enumerate(items): card(im, 70 + (j % 2) * 480, 780 + (j // 2) * 170, 460, 150, e, a, b, ob((t - starts[1] - .6 - j * .55) / .4))
    elif name == "redes":
        big(im, "CREAMOS Y", 450, 118, starts[2], t); big(im, "PUBLICAMOS", 590, 130, starts[2] + .2, t, YEL); big(im, "POR TI", 725, 118, starts[2] + .4, t)
        cols = [PINK, YEL, CYA, (106, 60, 240), GRN]; n = 0
        for r in range(4):
            for c in range(7):
                kk = ob((t - starts[2] - 1.0 - (r * 7 + c) * .045) / .3); x = 100 + c * 130; y = 800 + r * 104
                rr(im, (x, y, x + 110, y + 92), 20, (255, 255, 255, 28), (255, 255, 255, 40), 1)
                if kk > 0 and (r * 7 + c) % 3 != 2:
                    s = int(76 * kk); cx, cy = x + 55, y + 46; rr(im, (cx - s // 2, cy - s // 2 + 6, cx + s // 2, cy + s // 2 + 6), 16, cols[(r + c) % 5] + (255,))
        k = ob((t - starts[2] - 3.4) / .5)
        if k > 0:
            f = int(54 * k); rr(im, (230, 1330 - 0, 850, 1330), 1, (0, 0, 0, 0))
    elif name == "panel":
        big(im, "TUS ESTADÍSTICAS", 470, 86, starts[3], t); big(im, "EN TU PANEL", 590, 118, starts[3] + .2, t, YEL)
        k = eo((t - starts[3] - .3) / .6); ph = (260, 740, 820, 1330); y0 = int(ph[1] + (1 - k) * 200)
        shadow(im, (ph[0], y0, ph[2], y0 + 590), 48, 30, 20, 130); rr(im, (ph[0], y0, ph[2], y0 + 590), 48, (255, 255, 255, 255)); rr(im, (ph[0] + 14, y0 + 14, ph[2] - 14, y0 + 576), 38, (20, 8, 90, 255))
        text(im, (ph[0] + 50, y0 + 60), "Resumen del mes", 32, anchor="lm"); text(im, (ph[2] - 50, y0 + 60), "ejemplo", 24, (190, 170, 255), FL, "rm")
        for j, (a, b) in enumerate([("Publicaciones", "12"), ("Alcance", "38,4K"), ("Seguidores", "+312")]):
            x = ph[0] + 40 + j * 170; rr(im, (x, y0 + 100, x + 155, y0 + 200), 18, (255, 255, 255, 24)); text(im, (x + 14, y0 + 126), a, 20, (200, 185, 255), anchor="lm"); text(im, (x + 14, y0 + 168), b, 38, anchor="lm")
        for j, hh in enumerate([34, 46, 40, 58, 52, 70, 64, 82, 76, 94]):
            g = min(1, max(0, (t - starts[3] - .9 - j * .1) / .4)); bh = int(hh * 2.0 * eo(g)); x = ph[0] + 45 + j * 49
            if bh > 0: rr(im, (x, y0 + 440 - bh, x + 36, y0 + 440), 8, (255, 61, 139, 255) if j % 2 else (140, 90, 255, 255))
        for j, (n, v, c) in enumerate([("Instagram", 82, YEL), ("TikTok", 64, CYA)]):
            yy = y0 + 480 + j * 48; text(im, (ph[0] + 40, yy), n, 24, anchor="lm"); rr(im, (ph[0] + 190, yy - 7, ph[2] - 100, yy + 7), 7, (255, 255, 255, 40)); g = eo((t - starts[3] - 1.6 - j * .2) / .6); rr(im, (ph[0] + 190, yy - 7, ph[0] + 190 + int((ph[2] - 100 - ph[0] - 190) * v / 100 * g), yy + 7), 7, c + (255,))
        text(im, (W / 2, 1360), "Cifras inventadas, solo ilustrativas", 26, (200, 185, 255), FL, "mm") if False else None
    elif name == "cta":
        k = ob((t - starts[4]) / .6); logo(im, int(W / 2 - 150 * k), 480, int(300 * k)) if k > .02 else None
        big(im, "EMPIEZA HOY", 880, 120, starts[4] + .3, t); big(im, "SIN PERMANENCIA", 1010, 70, starts[4] + .5, t, YEL)
        k2 = ob((t - starts[4] - 1.0) / .5)
        if k2 > 0: cta(im, W // 2, 1110, URL, int(56 * k2), 760)
for i in range(1):
    pass
def frame(t):
    im = BG.copy(); hdr(im, t)
    i = max([j for j, s in enumerate(starts) if t >= s - .15] or [0]); lt = t - starts[i]
    zoom = 1 + .02 * math.sin(t * 1.3)
    scene(im, SEGS[i][1], t, lt); captions(im, t, i)
    if i == 3: text(im, (W / 2, 1520), "Cifras de ejemplo, no son una promesa de resultados", 26, (200, 185, 255), FL, "mm")
    if i == 2 and t - starts[2] > 3.2:
        k = ob((t - starts[2] - 3.2) / .5); text(im, (W / 2, 1255), "desde $50/mes", int(84 * k), YEL, FK, "mm", 5, (20, 8, 80))
    return im.convert("RGB")
cmd = [FF, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", f"{TMP}/audio.wav", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "medium", "-crf", "20", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", OUT]
p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
for n in range(N):
    p.stdin.write(frame(n / FPS).tobytes())
    if n % 90 == 0: print("frame", n, "/", N, flush=True)
p.stdin.close(); p.wait(); print("listo", OUT)
