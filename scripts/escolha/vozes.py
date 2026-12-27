"""O som que cada herói faz ao ser escolhido (26/12, o Rone: "eles fazem um som, tipo um uhu ou grunhindo").
Tudo esculpido aqui, do zero, só com numpy: garganta (pulsos) passando por uma boca que muda de forma. Nada baixado da internet.
  python3 vozes.py pasta     grava pasta/<nome>.pcm (24 kHz, 16 bits); o monta.js põe no banco de sons da prévia
Kravenox ruge por dentro; Thornox solta um grunhido grave e firme; Lyra faz "uhu!"; Erya ri baixinho; a Mãe solta um "há!" de quem vai à luta;
Seraphyne dá uma risada fria, de boca fechada."""
import sys, os
import numpy as np
SR = 48000; R = np.random.default_rng(26)
VOGAL = {'a': (760, 1220, 2550, 3450, 4300), 'o': (470, 830, 2450, 3300, 4100), 'u': (330, 700, 2300, 3250, 4000), 'i': (290, 2250, 2980, 3600, 4400), 'e': (460, 1850, 2550, 3500, 4300), 'x': (520, 1450, 2500, 3400, 4200), 'm': (255, 1050, 2150, 3000, 3900)}
n = lambda d: int(round(d * SR)); T = lambda d: np.arange(n(d)) / SR
def curva(d, *p): return np.interp(T(d), [q[0] for q in p], [q[1] for q in p])
def lisa(x, ms): k = max(1, int(ms * SR / 1000)); j = np.hanning(k + 2)[1:-1]; j /= j.sum(); return np.convolve(np.pad(x, (k, k), 'edge'), j, 'same')[k:-k]
def acaso(d, hz):
    m = max(4, int(d * hz) + 4); return np.interp(np.arange(n(d)), np.linspace(0, n(d), m), R.standard_normal(m))
def corta(x, lo=0, hi=1e9, ordem=2):
    F = np.fft.rfftfreq(len(x), 1 / SR); H = 1 / np.sqrt(1 + (F / hi) ** (2 * ordem)); H *= 1 if lo <= 0 else (F / lo) ** ordem / np.sqrt(1 + (F / lo) ** (2 * ordem)); return np.fft.irfft(np.fft.rfft(x) * H, len(x))

def boca(x, d, formas, esc=1., larg=1., nariz=0.):
    """cinco ressonâncias em fila, mudando no tempo: é o que faz o ouvido escutar "a", "u", "i"."""
    ts = [q[0] for q in formas]; tab = np.array([VOGAL[q[1]] for q in formas], float) * esc; t = T(d); y = x.tolist()
    for k in range(5):
        F = lisa(np.interp(t, ts, tab[:, k]), 28); F = np.minimum(F, SR * .42); B = np.array((78, 95, 150, 230, 300)[k] * larg + F * .012 + nariz * (30, 220, 260, 300, 320)[k]); r = np.exp(-np.pi * B / SR); b = 2 * r * np.cos(2 * np.pi * F / SR); c = -r * r; a = 1 - b - c
        b, c, a = b.tolist(), c.tolist(), a.tolist(); p1 = p2 = 0.
        for i in range(len(y)): v = a[i] * y[i] + b[i] * p1 + c[i] * p2; p2 = p1; p1 = v; y[i] = v
    return np.diff(np.array(y), prepend=0)

def garganta(d, tom, forca, ar, rouco=.2, dobra=0., trepida=0., hz=27., brilho=3200, aberta=.62):
    """pulsos da garganta: tom em Hz, forca 0-1, ar = sopro junto; rouco = irregular; dobra = pulso sim, pulso não (grave de fera)"""
    f = tom * (1 + .008 * acaso(d, 7) + .012 * rouco * acaso(d, 60) + .05 * rouco ** 2 * acaso(d, 240)); f *= 1 + .010 * np.sin(2 * np.pi * 5.6 * T(d) + 1); ph = np.cumsum(f) / SR; c = ph % 1
    g = np.where(c < aberta * .68, .5 - .5 * np.cos(np.pi * c / (aberta * .68)), np.where(c < aberta, np.cos(np.pi / 2 * (c - aberta * .68) / (aberta * .32)), 0)); pulso = np.diff(g, prepend=0) * SR / np.maximum(f, 30) / 9
    ciclo = np.floor(ph).astype(int); am = 1 + rouco * .35 * R.standard_normal(ciclo.max() + 2)[ciclo]; pulso *= am
    if dobra: pulso *= 1 - dobra * (ciclo % 2)
    if trepida: pulso *= 1 - trepida * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(hz * (1 + .12 * acaso(d, 12))) / SR)) ** 1.5
    return corta(pulso, 0, brilho, 1) * forca + corta(R.standard_normal(n(d)), 400, 9000, 1) * ar * (.55 + .45 * g) * .5

def sala(x, dur=.5, mist=.18, escuro=3800):
    m = n(dur * 1.4); t = np.arange(m) / SR; ir = corta(R.standard_normal(m) * np.exp(-t * 6.9 / dur), 220, escuro, 1); ir[:n(.011)] = 0; ir /= np.sqrt((ir ** 2).sum()); L = len(x) + m; y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L); y *= np.sqrt((x ** 2).mean()) / (np.sqrt((y[:len(x)] ** 2).mean()) + 1e-9); return np.pad(x, (0, m)) + y * mist
def soma(*p):
    m = max(len(q[0]) + n(q[2] if len(q) > 2 else 0) for q in p); y = np.zeros(m)
    for q in p: i = n(q[2] if len(q) > 2 else 0); y[i:i + len(q[0])] += q[0] / (np.abs(q[0]).max() + 1e-9) * q[1]
    return y
satura = lambda x, k: np.tanh(x / (np.abs(x).max() + 1e-9) * k) / np.tanh(k)

def kravenox():
    d = 1.45; e = lisa(curva(d, (0, 0), (.10, .35), (.42, .5), (.56, 1), (.95, .85), (1.3, .2), (1.45, 0)), 40); tom = curva(d, (0, 46), (.42, 58), (.62, 104), (.95, 88), (1.45, 44))
    a = boca(garganta(d, tom, e, e * .22, 1., .45, .75, 25, 2600), d, [(0, 'o'), (.42, 'x'), (.62, 'a'), (1.0, 'a'), (1.4, 'o')], .70, 1.5)
    b = boca(garganta(d, tom * 1.51, e ** 2, e * .1, 1.2, .3, .6, 33, 2000), d, [(0, 'o'), (.6, 'a'), (1.4, 'u')], .60, 2.0); c = corta(R.standard_normal(n(d)), 70, 420, 2) * e ** 1.5 * (1 + .5 * acaso(d, 30))
    return sala(satura(soma((satura(a, 2.4), 1), (satura(b, 2), .55), (c, .30)), 1.3), .8, .22, 2200)
def thornox():
    d = 1.0; e = lisa(curva(d, (0, 0), (.05, .55), (.20, .45), (.27, .08), (.33, .1), (.40, 1), (.66, .75), (.92, .08), (1.0, 0)), 22); tom = curva(d, (0, 92), (.20, 84), (.33, 100), (.45, 142), (.70, 118), (1.0, 74)); s = lisa(curva(d, (0, 0), (.26, 0), (.32, .8), (.38, .15), (1, .05)), 18)
    a = boca(garganta(d, tom, e, s + e * .06, .45, .12, .22, 24, 3000), d, [(0, 'm'), (.24, 'm'), (.33, 'o'), (.5, 'o'), (.8, 'a'), (1, 'o')], .80, 1.15); b = boca(garganta(d, tom / 2, e, e * .05, .6, 0, .3, 24, 900), d, [(0, 'u'), (.4, 'o'), (1, 'u')], .72, 1.6)
    return sala(satura(soma((a, 1), (b, .42)), 1.5), .9, .20, 2600)
def lyra():
    d = .92; e = lisa(curva(d, (0, 0), (.035, .7), (.17, .62), (.215, .02), (.27, .04), (.32, 1), (.60, .85), (.86, .05), (.92, 0)), 16); tom = lisa(curva(d, (0, 330), (.10, 372), (.20, 350), (.27, 430), (.38, 640), (.60, 600), (.92, 470)), 30); s = lisa(curva(d, (0, 0), (.19, 0), (.245, .75), (.31, .2), (.6, .05), (.9, .07)), 14)
    return sala(boca(garganta(d, tom, e, s, .10, brilho=4200, aberta=.70), d, [(0, 'u'), (.92, 'u')], 1.36, 1.0), .7, .20, 5200)
def erya():
    d = 1.05; e = np.zeros(n(d)); s = e.copy(); tom = np.full(n(d), 440.)
    for t0, L, f, v in ((.03, .15, 452, .7), (.24, .15, 505, 1.), (.45, .16, 470, .85), (.67, .24, 408, .6)): t = T(d) - t0; j = (t >= 0) & (t < L); e[j] += v * np.sin(np.pi * np.minimum(1, t[j] / L)) ** .7; h = (t >= -.055) & (t < .03); s[h] += .5 * v * np.sin(np.pi * (t[h] + .055) / .085); tom += np.where((t > -.06) & (t < L + .04), f * (1.05 - .16 * np.clip(t / L, 0, 1)) - 440., 0)
    return sala(boca(garganta(d, lisa(tom, 24), lisa(e, 12), lisa(s, 8) + e * .05, .12, brilho=3800, aberta=.72), d, [(0, 'i'), (.62, 'i'), (.9, 'e'), (1.05, 'e')], 1.33, 1.1), .95, .30, 5200)
def mae():
    d = .86; e = lisa(curva(d, (0, 0), (.06, .02), (.10, 1), (.34, .92), (.62, .35), (.86, 0)), 18); tom = lisa(curva(d, (0, 215), (.10, 262), (.22, 318), (.42, 296), (.86, 196)), 30); s = lisa(curva(d, (0, 0), (.02, .7), (.07, .8), (.12, .15), (.86, .05)), 12)
    return sala(boca(garganta(d, tom, e, s, .22, brilho=3900, aberta=.58), d, [(0, 'x'), (.12, 'a'), (.5, 'a'), (.86, 'x')], 1.16, 1.0), .9, .22, 4400)
def seraphyne():
    d = 1.15; e = np.zeros(n(d)); s = e.copy(); tom = np.full(n(d), 205.)
    for t0, L, f, v in ((.05, .20, 232, .8), (.33, .20, 214, 1.), (.62, .42, 192, .85)): t = T(d) - t0; j = (t >= 0) & (t < L); e[j] += v * np.sin(np.pi * np.minimum(1, t[j] / L)) ** .6; h = (t >= -.05) & (t < .05); s[h] += .35 * v * np.sin(np.pi * (t[h] + .05) / .10); tom += np.where((t > -.05) & (t < L + .06), f * (1.04 - .14 * np.clip(t / L, 0, 1)) - 205., 0)
    a = boca(garganta(d, lisa(tom, 30), lisa(e, 16), lisa(s, 10) + e * .10, .15, brilho=2600, aberta=.70), d, [(0, 'm'), (1.15, 'm')], 1.15, 1.2, .5)
    return sala(a, 1.4, .42, 4200)

def acaba(x):
    x = corta(x, 45, 11000, 2); e = lisa(np.abs(x), 12); k = np.nonzero(e > e.max() * .012)[0]; x = x[max(0, k[0] - n(.004)):k[-1] + n(.03)].copy(); a, b = n(.003), n(.06); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b) ** 1.4
    X = np.fft.rfft(x); m = len(x) // 2; y = np.fft.irfft(X[:m // 2 + 1], m) * .5; return y / np.abs(y).max() * .93
SONS = dict(kravenox=kravenox, thornox=thornox, lyra=lyra, mae=mae, seraphyne=seraphyne, erya=erya)
if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for k, f in SONS.items(): y = acaba(f()); (np.clip(y, -1, 1) * 32000).astype('<i2').tofile(os.path.join(sys.argv[1], f'voz_{k}.pcm')); w = y[np.abs(y) > .02]; print(k, round(len(y) / 24000, 2), 's força', round(float(np.sqrt((w ** 2).mean())), 2))
