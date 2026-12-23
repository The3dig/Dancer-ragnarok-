"""Orquestra do Reino Quebrado (24/12): instrumentos feitos no código, sem banco de sons.

Cada instrumento é um pequeno modelo: arco esfregando corda (serra passando pelo corpo do violino), garganta de coro,
metal que abre quando sopra forte, corda dedilhada, pele de tambor, sino. A Mesa junta tudo, põe na sala e faz o laço
fechar sem emenda (a cauda do fim cai no começo). As partituras estão em musicas.py.
"""
import os, subprocess, tempfile
import numpy as np
from scipy import signal
from numpy.random import default_rng

SR = 44100
R = default_rng(11)
NOTA = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def midi(s):
    if not isinstance(s, str): return s
    p = NOTA[s[0]]; i = 1
    while s[i] in '#b': p += 1 if s[i] == '#' else -1; i += 1
    return p + 12 * (int(s[i:]) + 1)


def hz(m): return 440. * 2 ** ((np.asarray(m, float) - 69) / 12)
def am(s): return max(1, int(round(s * SR)))
def db(x): return 10 ** (x / 20)


def passeia(m, hzr, amp):
    """valor que passeia devagar (afinação viva)"""
    k = max(4, int(m / SR * hzr) + 4); return np.interp(np.linspace(0, k - 1, m), np.arange(k), R.normal(0, amp, k))


def serra(f, fase=None):
    c = (np.cumsum(f) / SR + (R.random() if fase is None else fase)) % 1; dt = f / SR; y = 2 * c - 1; a = c < dt; u = c[a] / dt[a]; y[a] -= u + u - u * u - 1; b = c > 1 - dt; u = (c[b] - 1) / dt[b]; y[b] -= u * u + u + u + 1; return y


def sos_corpo(picos, lp, hp=40):
    S = [signal.butter(2, hp, 'high', fs=SR, output='sos'), signal.butter(2, min(lp, SR * .45), 'low', fs=SR, output='sos')]
    for f, g, q in picos:
        A = 10 ** (g / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q); b = np.array([1 + al * A, -2 * np.cos(w), 1 - al * A]); a = np.array([1 + al / A, -2 * np.cos(w), 1 - al / A]); S.append(np.concatenate([b / a[0], a / a[0]])[None, :])
    return np.vstack(S)


CORPO = {
    'violino': (sos_corpo([(290, 5, 2.2), (470, 5, 2.2), (980, -4, 1.4), (1420, 4, 1.8), (2700, 6, 1.5), (3700, 3, 1.6)], 7200, 180), sos_corpo([(290, 5, 2.2), (470, 4, 2.2), (1000, -4, 1.4)], 2100, 180)),
    'cello': (sos_corpo([(112, 4, 2), (185, 5, 2.2), (310, 3, 2), (560, 4, 1.7), (1150, 3, 1.5), (2200, 3, 1.5)], 4700, 55), sos_corpo([(112, 4, 2), (185, 5, 2.2), (310, 3, 2)], 1150, 55)),
    'baixo': (sos_corpo([(72, 4, 2), (130, 4, 2), (260, 3, 1.6), (700, 2, 1.4)], 2400, 32), sos_corpo([(72, 4, 2), (130, 4, 2)], 520, 32)),
    'trompa': (sos_corpo([(340, 5, 1.3), (760, 4, 1.4), (1500, 1, 1.4)], 3000, 60), sos_corpo([(340, 5, 1.3)], 640, 60)),
    'trombone': (sos_corpo([(480, 4, 1.3), (1100, 5, 1.3), (2300, 3, 1.4)], 5200, 50), sos_corpo([(480, 4, 1.3)], 800, 50)),
    'trompete': (sos_corpo([(1100, 5, 1.2), (2300, 5, 1.3), (3600, 3, 1.4)], 8000, 160), sos_corpo([(900, 3, 1.2)], 1500, 160)),
    'oboe': (sos_corpo([(1050, 9, 2.2), (2900, 7, 2.4), (300, -3, 1)], 6500, 220), sos_corpo([(1050, 7, 2)], 1900, 220)),
    'gaita': (sos_corpo([(700, 4, 1.3), (1700, 5, 1.6), (3100, 3, 1.6)], 6000, 130), sos_corpo([(700, 4, 1.3)], 1700, 130)),
}
VOG = {'a': [(760, 1.0, 90), (1180, .55, 110), (2650, .3, 170), (3500, .18, 220)], 'o': [(480, 1.0, 80), (840, .5, 100), (2550, .16, 170), (3300, .1, 220)], 'u': [(340, 1.0, 70), (740, .28, 95), (2350, .08, 170)], 'e': [(520, 1.0, 80), (1720, .5, 120), (2550, .32, 170), (3500, .18, 220)], 'm': [(270, 1.0, 70), (900, .06, 130), (2100, .03, 200)]}


def _caixa(semente, f0, f1, n):
    """resposta da caixa de madeira: dezenas de ressonâncias estreitas. É ela que faz cada nota ter uma cor e o vibrato
    acender e apagar os harmônicos, como num instrumento de verdade"""
    r = default_rng(semente); N = int(.075 * SR); t = np.arange(N) / SR; h = np.zeros(N); f = np.sort(np.exp(r.uniform(np.log(f0), np.log(f1), n)))
    for q in f: tau = r.uniform(16, 34) / (np.pi * q); h += r.uniform(.45, 1.5) * r.choice([-1, 1]) / tau * np.exp(-t / tau) * np.cos(2 * np.pi * q * t + r.uniform(-.6, .6))
    H = np.fft.rfft(h, 16384); q = np.fft.rfftfreq(16384, 1 / SR); g = np.sqrt((np.abs(H[(q > f0) & (q < f1)]) ** 2).mean()); h *= .85 / g; h[0] += .5; return h.astype(np.float32)


CAIXA = {k: (_caixa(s, a, b, n), _caixa(s + 50, a, b, n)) for k, s, a, b, n in (('violino', 1, 200, 7000, 78), ('cello', 2, 85, 4600, 74), ('baixo', 3, 45, 2200, 56))}


def madeira(y, corpo):
    if corpo not in CAIXA or y.shape[-1] < 64: return y
    return np.stack([signal.oaconvolve(q, h)[:y.shape[-1]] for q, h in zip(y, CAIXA[corpo])]) if y.ndim == 2 else signal.oaconvolve(y, CAIXA[corpo][0])[:len(y)]


def envelope(m, atq, sol, forma=1.6, queda=0.0):
    """m = amostras totais (com a soltura); atq e sol em segundos"""
    a, s = min(am(atq), m // 2), min(am(sol), m // 2); e = np.ones(m); e[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** forma; e[-s:] *= np.cos(np.linspace(0, np.pi / 2, s)) ** 1.6
    if queda: e *= np.exp(-np.arange(m) / SR * queda)
    return e


def forca_viva(x, claro, escuro, k):
    """brilho acompanha a força: k (0..1, curva) mistura a versão escura com a clara"""
    return signal.sosfilt(escuro, x) * (1 - k) + signal.sosfilt(claro, x) * k


# ------------------------------------------------------------------ instrumentos: devolvem (esquerda, direita)
def abre(y, pan):
    p = (pan + 1) * np.pi / 4; return np.stack([y * np.cos(p), y * np.sin(p)])


def cordas(m, d, v, corpo=None, n=6, atq=.13, sol=.34, larg=.75, trem=0, curva=None):
    """naipe de cordas: n arcos desafinados, cada um com o seu vibrato"""
    corpo = corpo or ('violino' if m >= 62 else 'cello' if m >= 43 else 'baixo'); N = am(d + sol); y = np.zeros((2, N)); t = np.arange(N) / SR; e = envelope(N, atq / (.6 + v), sol) * (curva(np.linspace(0, 1, N)) if curva else 1 - .12 * np.sin(np.linspace(0, np.pi, N))); f0 = hz(m)
    for i in range(n):
        ce = R.normal(0, 6.5) + passeia(N, 1.6, 2.6) + 9 * np.sin(2 * np.pi * (R.uniform(4.9, 6.1) * t + R.random())) * np.minimum(1, t / .4); s = serra(f0 * 2 ** (ce / 1200)); at = am(R.uniform(0, .022)); s = np.concatenate([np.zeros(at), s[:N - at]]); y += abre(s, larg * (2 * (i + .5) / n - 1 + R.uniform(-.1, .1)) if n > 1 else 0)
    if trem: e = e * (.55 + .45 * np.abs(signal.sawtooth(2 * np.pi * trem * t, .5)))
    k = np.clip(.12 + .95 * v * e, 0, 1); c = CORPO[corpo]; y = np.stack([forca_viva(q, *c, k) for q in y]) + signal.sosfilt(c[0], R.normal(0, .05, (2, N)), axis=1); return madeira(y * e * v / n ** .62 * .5, corpo)


def stacc(m, d, v, corpo=None, n=5): return cordas(m, max(.06, d * .55), v, corpo, n, .018, .13, .7)


def pizz(m, d, v, corpo=None):
    f = hz(m); N = am(.75 if m < 55 else .5); y = _ks(f, N, .42, .9935 if m < 55 else .989) + .5 * _ks(f * 1.002, N, .3, .988); c = CORPO[corpo or ('violino' if m >= 62 else 'cello' if m >= 43 else 'baixo')]; y = madeira(signal.sosfilt(c[0], y), corpo or ('violino' if m >= 62 else 'cello' if m >= 43 else 'baixo')) * envelope(N, .001, .12); return abre(y * v * .8, R.uniform(-.2, .2))


def _ks(f, N, brilho, am_, dureza=1):
    D = max(2, int(round(SR / f - .5))); f0 = SR / (D + .5); r = f / f0; M = int(N * r) + 8; b = R.uniform(-1, 1, D); b -= b.mean(); s = np.convolve(np.concatenate([b, b, b]), np.ones(9) / 9, 'same')[D:2 * D]; b = b * brilho + s * (1 - brilho) * 1.8; x = np.zeros(M); x[:min(D, M)] = b[:M]; a = np.zeros(D + 2); a[0] = 1; a[D] = a[D + 1] = -.5 * am_; y = signal.lfilter([1], a, x); return np.interp(np.arange(N) * r, np.arange(M), y)


def harpa(m, d, v): f = hz(m); N = am(min(3.6, 1.1 + 2.6 * (1 - (m - 36) / 70))); y = _ks(f, N, .22 + .3 * v, .9985 if m < 60 else .9972) + .3 * np.sin(2 * np.pi * f * np.arange(N) / SR) * np.exp(-np.arange(N) / SR * 3); return abre(signal.sosfilt(sos_corpo([(220, 3, 1.4), (520, 2, 1.4)], 6500, 50), y) * envelope(N, .0015, .25) * v * .62, (m - 64) / 55)
def alaude(m, d, v): f = hz(m); N = am(min(2.2, .7 + d)); y = _ks(f, N, .5 + .3 * v, .9955) + .55 * _ks(f * 1.0016, N, .4, .994); return abre(signal.sosfilt(sos_corpo([(125, 4, 2), (245, 5, 2), (560, 3, 1.6), (2100, 2, 1.5)], 6000, 70), y) * envelope(N, .001, .16) * v * .55, -.18)
def oud(m, d, v, dobra=0): f = hz(m); N = am(min(1.7, .6 + d)); y = _ks(f, N, .7, .993) + .7 * _ks(f * 1.004, N, .6, .992); y = signal.sosfilt(sos_corpo([(105, 5, 1.8), (210, 5, 1.8), (430, 4, 1.8), (1300, 3, 1.4)], 4200, 60), y); return abre(y * envelope(N, .001, .14) * v * .6, .12)
def salterio(m, d, v): f = hz(m); N = am(1.9); y = _ks(f, N, .85, .9966) + .8 * _ks(f * 1.0024, N, .8, .9962) + .16 * _modos(f * 2, N, [1, 2.01, 3.05], .12); return abre(signal.sosfilt(sos_corpo([(400, 2, 1.4), (1800, 3, 1.4)], 9000, 110), y) * envelope(N, .001, .3) * v * .4, .25)


def _soa(y, f, cai, a, fase):
    """soma em y um seno que morre: a·sen(2πft + fase)·e^(−cai·t), feito por ressonador (bem mais rápido que sen e exp)"""
    n = min(len(y), int(8.5 / cai * SR) + 64); w = 2 * np.pi * f / SR; r = np.exp(-cai / SR); x = np.zeros(n); x[0] = 1; y[:n] += a * signal.lfilter([np.sin(fase), r * np.sin(w - fase)], [1, -2 * r * np.cos(w), r * r], x)


def _modos(f, N, raz, meia, amp=None):
    y = np.zeros(N)
    for i, r in enumerate(raz):
        if f * r < 17000: _soa(y, f * r, .693 / (meia / (1 + .5 * i)), amp[i] if amp else 1 / (1 + i) ** .7, R.uniform(0, 6.28))
    return y * np.minimum(1, np.arange(N) / (.0012 * SR))


_cordas_do_piano = {}


def piano(m, d, v):
    v = round(v * 14) / 14; k = (m, round(d, 2), v)   # o martelo bate sempre igual: guarda a nota pronta
    if k not in _cordas_do_piano: _cordas_do_piano[k] = _piano(*k).astype(np.float32)
    return _cordas_do_piano[k]


def _piano(m, d, v):
    f = hz(m); N = am(min(5, d + .5 + 2.2 * (1 - (m - 30) / 75))); t = np.arange(N) / SR; B = 2.2e-4 * 2 ** ((m - 60) / 14); y = np.zeros(N); br = .55 + .75 * v
    for k in range(1, min(22, int(15000 / f)) + 1):
        a = np.abs(np.sin(np.pi * k * .121)) / k ** (1.75 - .55 * br) * (1 if k > 1 else .85); fk = f * k * np.sqrt(1 + B * k * k); q = .55 + .1 * k + (m - 40) / 40; p1, p2 = R.uniform(0, 6.28, 2)
        for dq, da in ((2.6, .75), (.55, .25)): _soa(y, fk, q * dq, a * da, p1); _soa(y, fk * 1.0006, q * dq, .6 * a * da, p2)
    y += signal.sosfilt(sos_corpo([(180, 4, 1)], 1200, 60), R.normal(0, 1, N)) * np.exp(-t * 90) * .1 * v; s = am(.35 if d > .3 else .2); fim = min(N, am(d) + s); y = y[:fim]; y[-s:] *= np.cos(np.linspace(0, np.pi / 2, s)) ** 1.5; return abre(y * np.minimum(1, np.arange(len(y)) / 40) * v ** 1.3 * .42, (m - 62) / 60)


def celesta(m, d, v): N = am(1.5); return abre(_modos(hz(m), N, [1, 2.0, 3.98, 6.2], .26, [1, .22, .3, .08]) * envelope(N, .001, .4) * v * .34, .3)
def caixinha(m, d, v): N = am(1.7); return abre((_modos(hz(m), N, [1, 2.98, 5.8, 9.1], .3, [1, .3, .22, .06]) + .04 * signal.sosfilt(sos_corpo([], 9000, 2500), R.normal(0, 1, N)) * np.exp(-np.arange(N) / SR * 160)) * envelope(N, .0008, .5) * v * .34, R.uniform(-.25, .25))
def marimba(m, d, v): N = am(.8); return abre(_modos(hz(m), N, [1, 3.93, 9.2], .11 + (72 - m) * .0025, [1, .3, .09]) * envelope(N, .001, .2) * v * .55, (m - 66) / 40)
def vibrafone(m, d, v): N = am(d + 1.6); t = np.arange(N) / SR; return abre(_modos(hz(m), N, [1, 3.99, 10.2], .85, [1, .18, .05]) * (1 + .22 * np.sin(2 * np.pi * 4.6 * t)) * envelope(N, .002, .9) * v * .36, (m - 66) / 40)
def sino(m, d, v): N = am(6.5); return abre(_modos(hz(m), N, [.5, 1, 1.19, 1.5, 2, 2.52, 2.67, 3.01, 4.03, 5.4, 6.8], 1.5, [.6, 1, .75, .35, .6, .2, .28, .2, .16, .1, .06]) * envelope(N, .001, 2.5) * v * .26, 0)
def tubular(m, d, v): N = am(4); return abre(_modos(hz(m), N, [.5, 1, 1.5, 2.0, 2.74, 3.76, 4.9], .9, [.15, 1, .1, .5, .5, .35, .18]) * envelope(N, .001, 1.6) * v * .28, .15)


def vidro(m, d, v):
    """harmônica de vidro: seno que nasce devagar, com um batimento leve"""
    N = am(d + 1.0); t = np.arange(N) / SR; f = hz(m); y = sum(a * np.sin(2 * np.pi * np.cumsum(f * r * 2 ** (passeia(N, 1.2, 2.2) / 1200)) / SR) for r, a in ((1, 1), (1.0022, .6), (2.003, .16), (3.01, .05))); return abre(y * envelope(N, .28, .9) * (1 + .1 * np.sin(2 * np.pi * 4.2 * t)) * v * .26, R.uniform(-.45, .45))


def metais(m, d, v, corpo=None, n=3, atq=.05, sol=.2):
    """trompas, trombones e trompetes: quanto mais forte, mais aberto"""
    corpo = corpo or ('trompa' if m >= 52 else 'trombone'); N = am(d + sol); y = np.zeros((2, N)); t = np.arange(N) / SR; e = envelope(N, atq, sol, 1.1) * (1 - .22 * np.minimum(1, t / .22) + .16 * np.minimum(1, t / max(.3, d)))
    for i in range(n): ce = R.normal(0, 4) + passeia(N, 2, 2) - 45 * np.exp(-t * 38) + 5 * np.sin(2 * np.pi * (5.1 * t + R.random())) * np.minimum(1, t / .7); y += abre(serra(hz(m) * 2 ** (ce / 1200)), .5 * (2 * (i + .5) / n - 1))
    k = np.clip(.04 + 1.05 * (v * e) ** 1.4, 0, 1); return np.stack([forca_viva(q, *CORPO[corpo], k) for q in y]) * e * v / n ** .6 * .5


def coro(m, d, v, vog='a', n=6, atq=.22, sol=.45, larg=.8):
    """naipe de coro cantando uma vogal"""
    N = am(d + sol); y = np.zeros((2, N)); t = np.arange(N) / SR; f0 = hz(m); e = envelope(N, atq, sol)
    for i in range(n): ce = R.normal(0, 8) + passeia(N, 2.2, 4) + 16 * np.sin(2 * np.pi * (R.uniform(4.8, 6) * t + R.random())) * np.minimum(1, t / .5); s = serra(f0 * 2 ** (ce / 1200)); y += abre(s, larg * (2 * (i + .5) / n - 1))
    y += R.normal(0, .12, (2, N)); y = signal.sosfilt(signal.butter(1, 420 if m < 60 else 900, 'low', fs=SR, output='sos'), y, axis=1); esc = 1.0 if m >= 57 else .9; out = np.zeros((2, N))
    for lado, k in ((0, .965), (1, 1.04)):   # gargantas menores de um lado, maiores do outro
        for f, a, b in VOG[vog]: f *= esc * k; B, A = signal.iirpeak(f, f / b, fs=SR); out[lado] += a * signal.lfilter(B, A, y[lado])
    return out * e * v / n ** .6 * 1.9


def orgao(m, d, v, reg=(1, .7, .5, .35, .22, .16, .1)):
    N = am(d + .3); f = hz(m); t = np.arange(N) / SR; y = np.zeros(N)
    for r, a in zip((.5, 1, 2, 3, 4, 6, 8), reg):
        if f * r < 14000: y += a * np.sin(2 * np.pi * f * r * t * (1 + R.normal(0, .0006)) + R.uniform(0, 6.28))
    y += .05 * signal.sosfilt(sos_corpo([(f if f < 6000 else 6000, 8, 2)], 6000, 200), R.normal(0, 1, N)); return abre(y * envelope(N, .05, .28) * v * .17, R.uniform(-.3, .3))


def pad(m, d, v, brilho=1400):
    """colchão escuro que respira"""
    N = am(d + 1.2); y = np.zeros((2, N)); t = np.arange(N) / SR
    for i in range(4): y += abre(serra(hz(m) * 2 ** ((R.normal(0, 7) + passeia(N, .8, 4)) / 1200)), (i - 1.5) * .55)
    return signal.sosfilt(signal.butter(2, brilho * (1 + .0 * v), 'low', fs=SR, output='sos'), y, axis=1) * envelope(N, min(1.2, d * .4), 1.1) * (1 + .18 * np.sin(2 * np.pi * .23 * t + R.random() * 6)) * v * .12


def grave(m, d, v): N = am(d + .25); t = np.arange(N) / SR; f = hz(m); y = np.tanh(1.7 * np.sin(2 * np.pi * f * t)) * .8 + .22 * np.sin(4 * np.pi * f * t); return abre(y * envelope(N, .02, .22) * v * .42, 0)


def rosnado(m, d, v):
    """metais e baixo distorcidos, para as batalhas: abre devagar e ruge"""
    N = am(d + .4); t = np.arange(N) / SR; y = sum(serra(hz(m + o) * 2 ** ((R.normal(0, 9) + passeia(N, 2, 3)) / 1200)) * a for o, a in ((-12, 1), (0, .9), (0, .8), (7, .35))); k = np.clip(np.minimum(1, t / .12) * np.exp(-np.maximum(0, t - .25) * 1.1), .1, 1) * v; b = signal.sosfilt(sos_corpo([(520, 6, 1.1), (1300, 4, 1.2)], 3600, 45), np.tanh(y * 1.6)); a = signal.sosfilt(sos_corpo([(180, 4, 1)], 420, 35), y); q = (a * (1 - k) + b * k) * envelope(N, .02, .36) * v * .42; return np.stack([q, np.roll(q, 260)])


# ------------------------------------------------------------------ linhas: uma melodia inteira num fôlego (notas ligadas)
_KC = np.vstack([[[1.53512485958697, -2.69169618940638, 1.19839281085285, 1, -1.69065929318241, .73248077421585]], signal.butter(2, 150, 'high', fs=SR, output='sos')])


def forca(y):
    """quão forte um som é ouvido (dB, curva K sem o grave, nos trechos mais fortes)"""
    p = (signal.sosfilt(_KC, y, axis=-1) ** 2).reshape(-1, y.shape[-1]).sum(0); c = np.concatenate([[0], np.cumsum(p)]); m = min(am(.4), len(p)); return 10 * np.log10(np.percentile((c[m::200] - c[:-m:200]) / m, 90) + 1e-12)


# volume próprio de cada instrumento, medido e igualado (dB): sem isso as cordas engoliam o coro
CAL = {'cordas': -2, 'coro': 4, 'orgao': 4, 'pad': 3, 'rosnado': 1, 'stacc': 3.5, 'pizz': 2, 'harpa': 3, 'alaude': 6, 'salterio': 10, 'piano': 5, 'celesta': 2.5, 'caixinha': 2.5, 'marimba': 1}


def linha(tipo, notas, spb, expr=1.0):
    """notas = [(tempo, duração, midi, força)] em tempos; devolve (começo em s, estéreo)"""
    t0 = notas[0][0] * spb; fim = max(a + b for a, b, _, _ in notas) * spb; N = am(fim - t0 + .7); t = np.arange(N) / SR; alvo = np.zeros(N); vol = np.zeros(N); vib = np.zeros(N); liga = {'violino': .045, 'cello': .055, 'flauta': .02, 'ney': .05, 'oboe': .025, 'clarineta': .02, 'voz': .06, 'trompa': .05, 'gaita': .02, 'sopro': .03}[tipo]; atq = {'violino': .05, 'cello': .06, 'flauta': .045, 'ney': .07, 'oboe': .035, 'clarineta': .035, 'voz': .08, 'trompa': .06, 'gaita': .02, 'sopro': .04}[tipo]; ult = None
    for q, (b, du, m, v) in enumerate(notas):
        i, j = am(b * spb - t0) if b * spb > t0 else 0, min(N, am((b + du) * spb - t0)); prox = notas[q + 1][0] if q + 1 < len(notas) else 1e9; junto = prox - (b + du) < .02; ligada = ult is not None and i - ult < am(.03); alvo[i:] = m; L = j - i; e = np.ones(L); a = min(L // 2, am(atq * (.55 if ligada else 1))); e[:a] = (.62 if ligada else 0) + (.38 if ligada else 1) * np.sin(np.linspace(0, np.pi / 2, a)) ** 1.3; x = np.linspace(0, 1, L); e *= (.86 + .2 * np.sin(np.pi * np.minimum(1, x * 1.15))) if du * spb > .5 else 1
        if not junto: s = min(L // 2, am(.09)); e[-s:] *= np.cos(np.linspace(0, np.pi / 2, s)) ** 1.2
        vol[i:j] = e * v; ts = np.arange(L) / SR; vib[i:j] = np.clip((ts - .16) / .35, 0, 1) if du * spb > .28 else 0; ult = j
    k = am(liga); g = np.hanning(2 * k + 1); g /= g.sum(); alvo = signal.oaconvolve(np.pad(alvo, k, 'edge'), g, 'valid'); w = am(.012); g = np.hanning(2 * w + 1); g /= g.sum(); vol = np.maximum(0, signal.oaconvolve(np.pad(vol, w), g, 'valid')); fundo = {'violino': 26, 'cello': 24, 'flauta': 12, 'ney': 30, 'oboe': 15, 'clarineta': 5, 'voz': 38, 'trompa': 7, 'gaita': 3, 'sopro': 14}[tipo]; taxa = 5.5 + passeia(N, 1, .25); vb = np.sin(2 * np.pi * np.cumsum(taxa) / SR) * vib; f = hz(alvo) * 2 ** ((fundo * expr * vb + passeia(N, 3, 2.2)) / 1200); ph = 2 * np.pi * np.cumsum(f) / SR; ru = R.normal(0, 1, N)
    if tipo in ('violino', 'cello', 'trompa', 'gaita', 'oboe'):
        x = serra(f) + (.55 * serra(f * 1.0028) if tipo in ('gaita', 'trompa') else 0) + ru * (.045 if tipo != 'oboe' else .02); c = CORPO[tipo]; y = madeira(forca_viva(x, *c, np.clip(.1 + .95 * vol, 0, 1)) * vol * .5, tipo)
    elif tipo in ('flauta', 'ney', 'sopro'):
        am_ = 1 + .16 * vb; sop = signal.sosfilt(sos_corpo([(1500, 4, .8)], 7500, 500), ru) * (.05 if tipo == 'flauta' else .2 if tipo == 'ney' else .1); H = {'flauta': (1, .34, .14, .05, .02), 'ney': (1, .5, .26, .15, .08), 'sopro': (1, .1, .05, .01, 0)}[tipo]; y = (sum(a * np.sin((i + 1) * ph + i) for i, a in enumerate(H)) * am_ * .62 + sop) * vol * .55
    elif tipo == 'clarineta': y = sum(a * np.sin(q * ph + q) for q, a in ((1, 1), (2, .05), (3, .42), (4, .06), (5, .22), (7, .13), (9, .06))) * vol * .4 + ru * .01 * vol
    else:
        x = signal.sosfilt(signal.butter(1, 900, 'low', fs=SR, output='sos'), serra(f) + ru * .1); y = np.zeros(N)
        for fo, a, b in VOG['a']: B, A = signal.iirpeak(fo * 1.08, fo / b, fs=SR); y += a * signal.lfilter(B, A, x)
        y = y * vol * 1.9 + .12 * np.sin(ph) * vol
    return t0, abre(y * db(.85 * (-10 + 20 * np.log10(np.mean([q[3] for q in notas]) / .75) - forca(y))), 0)


# ------------------------------------------------------------------ percussão
def _pele(f0, f1, meia, N, k=1.6, desce=24): t = np.arange(N) / SR; f = f1 + (f0 - f1) * np.exp(-t * desce); return np.tanh(k * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * .693 / meia)) / np.tanh(k)
def _chia(N, lo, hi, meia): return signal.sosfilt(signal.butter(2, [lo, hi], 'band', fs=SR, output='sos'), R.normal(0, 1, N)) * np.exp(-np.arange(N) / SR * .693 / meia)


def bate(nome, v=.8):
    r = R.uniform(.97, 1.03)
    if nome == 'taiko': N = am(1.6); y = _pele(118 * r, 56 * r, .17, N, 2.2) + .4 * _modos(92 * r, N, [1, 1.59, 2.14, 2.65], .1) + .5 * _chia(N, 300, 2600, .009) * v; g, p = .8, R.uniform(-.25, .25)
    elif nome == 'taikao': N = am(2.6); y = _pele(92 * r, 38 * r, .34, N, 2.6, 14) + .35 * _modos(64 * r, N, [1, 1.59, 2.3], .22) + .3 * _chia(N, 200, 1800, .014); g, p = 1.0, 0
    elif nome == 'tom': N = am(.8); y = _pele(190 * r, 104 * r, .1, N, 1.8) + .35 * _chia(N, 500, 3500, .008); g, p = .6, R.uniform(-.4, .4)
    elif nome == 'timpano': N = am(1.9); y = _pele(140 * r, 98, .3, N, 1.3, 40); g, p = .7, -.2
    elif nome == 'doum': N = am(.5); y = _pele(170 * r, 82 * r, .085, N, 1.5, 34) + .16 * _chia(N, 300, 1500, .01); g, p = .75, .1
    elif nome == 'tek': N = am(.18); y = _chia(N, 1500, 7000, .014) * 1.4 + _modos(880 * r, N, [1, 1.7, 2.6], .018) * .6; g, p = .42, .25
    elif nome == 'ka': N = am(.14); y = _chia(N, 1100, 4200, .01) + _modos(620 * r, N, [1, 1.9], .014) * .5; g, p = .34, -.2
    elif nome == 'caixa': N = am(.42); y = _pele(230 * r, 172, .045, N, 1.4) * .7 + _chia(N, 1200, 9000, .055) * 1.1; g, p = .42, .08
    elif nome == 'rufo': N = am(.09); y = _chia(N, 1400, 8000, .02); g, p = .3, .08
    elif nome == 'bumbo': N = am(.7); y = _pele(130, 47, .13, N, 2.4, 30) + .2 * _chia(N, 1500, 5000, .004); g, p = .9, 0
    elif nome == 'choca': N = am(.13); y = _chia(N, 4200, 12000, .022) * np.minimum(1, np.arange(N) / 500); g, p = .2, .45
    elif nome == 'pandeiro': N = am(.3); y = _chia(N, 5000, 14000, .04) + .5 * _modos(6100 * r, N, [1, 1.22, 1.47, 1.8], .05) + .25 * _chia(N, 300, 900, .012); g, p = .24, -.4
    elif nome == 'palma': N = am(.2); y = sum(np.roll(_chia(N, 800, 3800, .016), am(q)) for q in (0, .009, .017)); g, p = .3, R.uniform(-.4, .4)
    elif nome == 'prato': N = am(3.2); t = np.arange(N) / SR; y = (_chia(N, 2800, 15000, .6) + .3 * _chia(N, 500, 3000, .12)); g, p = .26, .3
    elif nome == 'sobe': N = am(2.4); t = np.arange(N) / SR; y = signal.sosfilt(signal.butter(2, 2600, 'high', fs=SR, output='sos'), R.normal(0, 1, N)) * (t / 2.4) ** 3.2 * np.minimum(1, (2.4 - t) / .03); g, p = .3, 0
    elif nome == 'gongo': N = am(6); t = np.arange(N) / SR; y = _modos(74, N, [1, 1.52, 1.98, 2.44, 2.9, 3.61, 4.4, 5.3, 6.7], 1.3) + _chia(N, 300, 5000, .9) * np.minimum(1, t / .35) * .5; g, p = .42, 0
    elif nome == 'bigorna': N = am(1.1); y = _modos(1210 * r, N, [1, 1.47, 2.09, 2.56, 3.39, 4.08, 5.72], .13) + _chia(N, 3000, 12000, .008); g, p = .2, .3
    elif nome == 'osso': N = am(.2); y = _modos(R.uniform(780, 1250), N, [1, 2.57, 4.95], .016) + _chia(N, 1500, 6000, .004) * .6; g, p = .34, R.uniform(-.6, .6)
    elif nome == 'corrente': N = am(.55); y = np.zeros(N); [np.add.at(y, slice(q, q + am(.12)), _modos(R.uniform(1600, 3600), am(.12), [1, 1.41, 2.2], .02)[:N - q] * R.uniform(.3, 1)) for q in np.sort(R.integers(0, am(.4), 9))]; g, p = .2, R.uniform(-.5, .5)
    elif nome == 'relogio': N = am(.12); y = _modos(2300 * (1 if R.random() < .5 else .84), N, [1, 1.9, 3.1], .009) + _chia(N, 3000, 9000, .003) * .5; g, p = .24, .2
    elif nome == 'gota': N = am(.7); t = np.arange(N) / SR; f = R.uniform(700, 1500); y = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.1 * np.minimum(1, t / .03))) / SR) * np.exp(-t * 26); g, p = .3, R.uniform(-.7, .7)
    elif nome == 'baque': N = am(3); y = _pele(74, 27, .6, N, 3, 7) + .25 * _chia(N, 120, 900, .08); g, p = 1.0, 0
    elif nome == 'metal': N = am(2.4); y = _modos(R.uniform(210, 330), N, [1, 1.51, 2.27, 2.98, 4.11, 5.4, 7.1], .42) * .8 + _chia(N, 900, 5000, .03); g, p = .22, R.uniform(-.5, .5)
    else: raise KeyError(nome)
    return abre(y * envelope(len(y), .0006, .06) * g * v, p)


# ------------------------------------------------------------------ mesa
RAIO = False   # guarda cada instrumento separado, para o 'raiox' da mixagem
MUDO = False   # só anota as notas (para o 'confere'), sem fazer som
GRAVES = ('taiko', 'taikao', 'tom', 'timpano', 'doum', 'bumbo', 'baque', 'gongo')
SALAS = {'camara': (1.3, 5200, .010), 'salao': (2.5, 4300, .018), 'catedral': (4.6, 3300, .032), 'caverna': (3.8, 2000, .040), 'praca': (1.7, 5600, .014), 'vazio': (6.0, 2400, .045)}


class Mesa:
    def __init__(s, bpm, tempos, sala='salao', sem=1):
        global R
        R = default_rng(sem); s.bpm, s.spb, s.tempos, s.sala = bpm, 60 / bpm, tempos, sala; s.T = tempos * s.spb; s.N = am(s.T); s.M = s.N + am(9); s.gr = {}; s.papel = None; s.diario = []; s.pistas = {}

    def poe(s, y, t, vol=1.0, eco=.3, quem='?'):
        i = max(0, am(t) if t > 0 else 0); i %= s.N; m = min(y.shape[1], s.M - i)
        if RAIO:
            q = (s.papel or (quem if quem in ('bateria', 'tambor') else 'melodia' if quem[0] == '♪' else 'cor'), quem)
            if q not in s.pistas: s.pistas[q] = np.zeros(s.M, np.float32)
            s.pistas[q][i:i + m] += (y[0, :m] + y[1, :m]) * vol * .7
        g = s.papel or (quem if quem in ('bateria', 'tambor') else 'melodia' if quem[0] == '♪' else 'cor')
        if g not in s.gr: s.gr[g] = np.zeros((2, 2, s.M), np.float32)
        s.gr[g][0, :, i:i + m] += y[:, :m] * vol; s.gr[g][1, :, i:i + m] += y[:, :m] * vol * eco

    def como(s, papel):
        """with M.como('harmonia'): tudo aqui dentro entra nesse grupo da mixagem"""
        class _C:
            def __enter__(q): q.a = s.papel; s.papel = s.papel or papel
            def __exit__(q, *e): s.papel = q.a
        return _C()

    def mistura(s, alvo):
        """equilibra os grupos sozinho: mede cada um onde ele toca (24 pedaços) e leva para o alvo em dB. Os graves (tambor,
        baixo, fundo) são medidos com o grave junto, como se ouve de fone; os outros sem ele, como se ouve no celular"""
        P_ = [1.53512485958697, -2.69169618940638, 1.19839281085285, 1, -1.69065929318241, .73248077421585]; C = [np.vstack([[P_], signal.butter(2, f, 'high', fs=SR, output='sos')]) for f in (150, 42)]; n = 24; m = s.N // n; E = {}
        for g, q in s.gr.items():
            x = (q[0] + .5 * q[1])[:, :s.N].astype(np.float64); E[g] = [np.array([(y[:, i * m:(i + 1) * m] ** 2).mean() for i in range(n)]) + 1e-15 for y in (signal.sosfilt(c, x, axis=1) for c in C)]
        G = {g: 0. for g in E}; GRAVE = ('tambor', 'baixo', 'fundo')
        for _ in range(14):
            tot = [sum(E[g][k] * 10 ** (G[g] / 10) for g in E) for k in (0, 1)]
            for g in E:
                k = g in GRAVE; r = 10 * np.log10(E[g][k] * 10 ** (G[g] / 10) / tot[k]); at = (r > -26) & (E[g][k] > E[g][k].max() * .004)
                if at.any(): G[g] = float(np.clip(G[g] + .6 * (alvo.get(g, -13) - r[at].mean()), -16, 4 if g in ('tambor', 'bateria', 'cor') else 12))
        s.ganhos = G; return {g: db(q) for g, q in G.items()}

    def n(s, inst, b, d, m, v=.7, vol=1.0, eco=.3, humano=.008, **k):
        """uma nota (ou acorde): b = tempo, d = duração em tempos, m = midi, nome ou lista"""
        for q in (m if isinstance(m, (list, tuple)) else [m]): s.diario.append((b, d, midi(q), v * vol, inst.__name__)); MUDO or s.poe(inst(midi(q), d * s.spb, float(np.clip(v * R.uniform(.93, 1.05), .02, 1.2)), **k), b * s.spb + R.normal(0, humano), vol * db(CAL.get(inst.__name__, 0)), eco, inst.__name__)

    def b(s, nome, b, v=.8, vol=1.0, eco=.25): MUDO or s.poe(bate(nome, v * R.uniform(.88, 1.06)), b * s.spb + R.normal(0, .004), vol, eco, 'tambor' if nome in GRAVES else 'bateria')

    def ritmo(s, ini, fim, cel, padrao, vol=1.0, eco=.22, forte=1.0):
        """padrao = {'taiko': 'X..x..x.'}: X forte, x normal, o fraco, . nada; cel = duração de cada casa em tempos"""
        for nome, p in padrao.items():
            q = p.replace(' ', ''); i = 0; b = ini
            while b < fim - 1e-6:
                c = q[i % len(q)]
                if c != '.': s.b(nome, b, {'X': 1.0, 'x': .72, 'o': .42}[c] * forte, vol, eco)
                b += cel; i += 1

    def canta(s, tipo, ini, texto, vol=1.0, eco=.35, pan=0, oit=0, v=.75, expr=1.0):
        """melodia escrita: 'D4:1 F4:.5 r:1 A4:2!' (r = pausa, ! = mais forte, ~ = mais fraca)"""
        b = ini; L = []
        def solta():
            if L and MUDO: L.clear()
            if L: t, y = linha(tipo, L, s.spb, expr); p = (pan + 1) * np.pi / 4; s.poe(np.stack([y[0] * np.cos(p) * 1.41, y[1] * np.sin(p) * 1.41]), t, vol, eco, '♪' + tipo); L.clear()
        for tk in texto.split():
            n, d = tk.split(':'); f = 1.25 if d.endswith('!') else .72 if d.endswith('~') else 1; d = float(d.rstrip('!~'))
            if n == 'r': solta()
            else: s.diario.append((b, d, midi(n) + 12 * oit, vol, tipo)); L.append((b, d, midi(n) + 12 * oit, v * f * R.uniform(.95, 1.04)))
            b += d
        solta(); return b

    def dedilha(s, inst, ini, texto, vol=1.0, eco=.3, oit=0, v=.7, **k):
        b = ini; ant = s.papel; s.papel = s.papel or 'melodia'
        for tk in texto.split():
            n, d = tk.split(':'); f = 1.25 if d.endswith('!') else .72 if d.endswith('~') else 1; d = float(d.rstrip('!~'))
            if n != 'r': s.n(inst, b, d, [midi(q) + 12 * oit for q in n.split('+')], v * f, vol, eco, **k)
            b += d
        s.papel = ant; return b

    def pronto(s, volume=-16.0, ar=1.5, grave_=0.0, **alvo):
        """sala, laço, equalização, cola e volume final; devolve o laço (2, N)"""
        G = s.mistura({'melodia': -3.6, 'harmonia': -7.5, 'movimento': -9.5, 'baixo': -8.5, 'tambor': -12, 'bateria': -13, 'cor': -13, 'fundo': -11, **alvo}); seco = sum(q[0] * G[g] for g, q in s.gr.items()).astype(np.float64); eco = sum(q[1] * G[g] for g, q in s.gr.items()).astype(np.float64); seg, bri, pre = SALAS[s.sala]; m = am(seg * 1.35); t = np.arange(m) / SR; ir = R.normal(0, 1, (2, m)); esc = signal.sosfilt(signal.butter(1, bri, 'low', fs=SR, output='sos'), ir, axis=1); esc2 = signal.sosfilt(signal.butter(1, bri * .35, 'low', fs=SR, output='sos'), ir, axis=1); ir = ir * .25 * np.exp(-t * 16 / seg) + esc * np.exp(-t * 9 / seg) + esc2 * 1.5 * np.exp(-t * 6.3 / seg); ir *= np.minimum(1, t / .006); ir = signal.sosfilt(signal.butter(2, 170, 'high', fs=SR, output='sos'), ir, axis=1); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True)); ir = np.concatenate([np.zeros((2, am(pre))), ir], 1)
        for c in (0, 1):   # primeiros ecos: as paredes mais perto
            for q in range(9): ir[c, am(R.uniform(.007, .022 + pre * 2.2))] += R.choice([-1, 1]) * .16 * .86 ** q
        mol = np.stack([signal.fftconvolve(eco[c], ir[c]) + .25 * signal.fftconvolve(eco[1 - c], ir[c]) for c in (0, 1)]); L = max(mol.shape[1], s.M); y = np.zeros((2, (L // s.N + 1) * s.N)); y[:, :s.M] += seco; y[:, :mol.shape[1]] += mol; y = y.reshape(2, -1, s.N).sum(1)   # tudo que sobra depois do fim volta para o começo
        lado = signal.sosfilt(signal.butter(1, 200, 'high', fs=SR, output='sos'), (y[0] - y[1]) / 2); r = (lado ** 2).mean() / (((y[0] + y[1]) / 2) ** 2).mean(); y = y + (np.clip((.38 / r) ** .5, .45, 1.5) - 1) * np.stack([lado, -lado])   # abre (ou fecha) a orquestra até uma largura boa; o grave fica no meio
        z = np.concatenate([y, y], 1); z = signal.sosfilt(sos_corpo([(70, grave_, .8), (310, -1.8, .9), (2900, .8, .9), (9500, ar, .7)], 18500, 28), z, axis=1); z /= np.sqrt((z ** 2).mean()) + 1e-9; z *= .16
        e = np.sqrt(signal.sosfiltfilt(signal.butter(1, 5, 'low', fs=SR, output='sos'), (z ** 2).mean(0)).clip(1e-9)); g = np.minimum(1, (np.maximum(e, 1e-6) / .17) ** -.42); z *= g; z = np.tanh(z * 1.35) / 1.35; z = z[:, s.N:]; lu = volume_lufs(z); z *= db(volume - lu); p = np.abs(z).max(0); a = am(.004); pk = signal.fftconvolve(np.concatenate([p[-a:], p, p[:a]]), np.ones(2 * a + 1), 'valid') * 0 + np.max(np.lib.stride_tricks.sliding_window_view(np.concatenate([p[-a:], p, p[:a]]), 2 * a + 1), 1)
        g = np.minimum(1, .84 / np.maximum(pk, 1e-6)); w = np.hanning(2 * a + 1); w /= w.sum(); g = signal.fftconvolve(np.concatenate([g[-a:], g, g[:a]]), w, 'valid'); return z * np.minimum(g, 1)


def volume_lufs(x):
    y = signal.sosfilt(np.array([[1.53512485958697, -2.69169618940638, 1.19839281085285, 1, -1.69065929318241, .73248077421585], [1, -2, 1, 1, -1.99004745483398, .99007225036621]]), x, axis=1); m = am(.4); h = am(.1); c = np.concatenate([[0], np.cumsum((y ** 2).sum(0))]); L = (c[m::h] - c[:-m:h]) / m; l = -.691 + 10 * np.log10(L + 1e-12); q = l > -70; r = -.691 + 10 * np.log10(L[q].mean()) - 10; q &= l > r; return -.691 + 10 * np.log10(L[q].mean())


def grava(nome, z, pasta, kbps=128):
    """arquivo com meio segundo antes e dois depois do laço: o jogo volta de b para a"""
    N = z.shape[1]; pre, pos = am(.5), am(2.0); y = np.concatenate([z[:, -pre:], z, z[:, :pos]], 1); r = np.minimum(1, np.arange(y.shape[1]) / 200); y = (y * r).T.astype(np.float32); os.makedirs(pasta, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'aac', '-aac_coder', 'twoloop', '-b:a', f'{kbps}k', '-movflags', '+faststart', os.path.join(pasta, nome + '.mp4')], input=y.tobytes(), check=True); return .5, .5 + N / SR


# ------------------------------------------------------------------ harmonia
QUAL = {'': (0, 4, 7), 'm': (0, 3, 7), 'dim': (0, 3, 6), 'aug': (0, 4, 8), 'sus4': (0, 5, 7), 'sus2': (0, 2, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'maj7': (0, 4, 7, 11), 'm9': (0, 3, 7, 10, 14), 'add9': (0, 4, 7, 14), 'madd9': (0, 3, 7, 14), '6': (0, 4, 7, 9), 'm6': (0, 3, 7, 9), 'maj9': (0, 4, 7, 11, 14), '5': (0, 7), 'dim7': (0, 3, 6, 9), 'm7b5': (0, 3, 6, 10), '7sus4': (0, 5, 7, 10)}


def acorde(c):
    """'Dm', 'Bb/D' → (classe da fundamental, baixo, [classes das notas])"""
    c, _, bx = c.partition('/'); r = NOTA[c[0]]; i = 1
    while i < len(c) and c[i] in '#b': r += 1 if c[i] == '#' else -1; i += 1
    b = r
    if bx: b = NOTA[bx[0]] + sum(1 if q == '#' else -1 for q in bx[1:])
    return r % 12, b % 12, [(r + q) % 12 for q in QUAL[c[i:]]]


def vozes(prog, lo, hi, n=4):
    """abre os acordes em n vozes entre lo e hi, andando o mínimo de um para o outro"""
    ant, out = None, []
    for c in prog:
        _, _, cl = acorde(c); pos = [m for m in range(lo, hi + 1) if m % 12 in cl]; best, bc = None, 1e9
        def tenta(ini, esc):
            nonlocal best, bc
            if len(esc) == n:
                fal = len(set(cl[:3]) - {q % 12 for q in esc}); custo = fal * 14 + (sum(abs(a - b) for a, b in zip(esc, ant)) if ant else abs(np.mean(esc) - (lo + hi) / 2) * 1.2) + sum(14 for a, b in zip(esc, esc[1:]) if b - a < 2) + sum(1.5 for a, b in zip(esc, esc[1:]) if b - a > 12)
                if custo < bc: best, bc = list(esc), custo
                return
            for k in range(ini, len(pos)): tenta(k + 1, esc + [pos[k]])
        tenta(0, []); out.append(best); ant = best
    return out


def baixo(c, oit=2): return acorde(c)[1] + 12 * (oit + 1)
