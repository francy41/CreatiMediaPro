"""Mezcla una cuña de radio: voz de locutor (WAV) + cama musical con ducking.
Uso: python tools/make_cuna.py voz.wav samples/audio/cuna-bar-el-patio.wav"""
import sys, wave, struct, math
sys.path.insert(0, "tools")
from make_audio import *
voz_path, out_path = sys.argv[1], sys.argv[2]
w = wave.open(voz_path); sr, ch, sw, n = w.getframerate(), w.getnchannels(), w.getsampwidth(), w.getnframes()
raw = struct.unpack("<%dh" % (n * ch), w.readframes(n)); w.close()
mono = [sum(raw[i*ch:(i+1)*ch]) / ch / 32768 for i in range(n)]
voz = [mono[min(n-1, int(i * sr / SR))] for i in range(int(n * SR / sr))]  # remuestreo lineal simple
lead = 2.2; vdur = len(voz) / SR; total = lead + vdur + 3.2
m = Mix(total); bpm = 104; beat = 60 / bpm; bars = int(total / (4 * beat)) + 1
prog = [(55, [0, 7, 12, 16, 12, 7]), (52, [0, 7, 12, 15, 12, 7]), (48, [0, 7, 12, 16, 12, 7]), (50, [0, 7, 12, 17, 12, 7])]
for bar in range(bars):
    root, pat = prog[bar % 4]; t0 = bar * 4 * beat
    for e in range(8): m.add(pluck(midi(root + pat[e % 6] + (12 if e % 2 else 0)), beat * 1.3, .45, .997), t0 + e * beat / 2)
    m.add(tone(midi(root - 12), 4 * beat, "tri", .22, .08, .5, .4), t0)
    for b in range(4):
        if b in (0, 2): m.add(kick(.55), t0 + b * beat)
        if b in (1, 3): m.add(clap(.22), t0 + b * beat)
    for e in range(8): m.add(hat(.1), t0 + e * beat / 2)
m.add(tone(midi(84), 2.5, "bell", .5), lead + vdur + .3); m.add(kick(.9), lead + vdur + .3)
m.reverb(.25)
# ducking: la música baja cuando habla el locutor
env = [0.0] * m.n; a = 0.0
for i in range(m.n):
    k = i - int(lead * SR); v = abs(voz[k]) if 0 <= k < len(voz) else 0.0
    a += (0.0015 if v > a else 0.00012) * (v - a); env[i] = a
mus = [m.b[i] * (1.0 - 0.72 * min(1.0, env[i] * 14)) for i in range(m.n)]
mp = max(abs(x) for x in mus) or 1; vp = max(abs(x) for x in voz) or 1
out = [mus[i] / mp * 0.62 for i in range(m.n)]
for i, v in enumerate(voz):
    k = i + int(lead * SR)
    if k < m.n: out[k] += v / vp * 0.95
pk = max(abs(x) for x in out)
wv = wave.open(out_path, "wb"); wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR)
wv.writeframes(b"".join(struct.pack("<h", int(math.tanh(x / pk * 1.1) * 30000)) for x in out)); wv.close()
print(out_path, round(total, 1), "s")
