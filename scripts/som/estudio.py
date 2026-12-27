"""Estúdio de som do Reino Quebrado Online: ferramentas para esculpir som do zero (24/12).

Tudo é sintetizado aqui com numpy e scipy: nada de banco de sons nem arquivo da internet (regra do projeto).
Cada som é uma lista de números de -1 a 1, a 48 kHz. As peças principais:
  pinta(d, M)          ruído com o desenho M(tempo, frequência): sopro, lâmina no ar, fogo, vento, água
  modos(d, f, ...)     coisas que ressoam: metal, pedra, osso, madeira, vidro, sino
  graos(d, ...)        muitos estalinhos: brasa, cascalho, folhas, ossos, cacos
  voz(d, tom, vogais)  garganta de bicho: pulsos roucos passando por uma boca que muda de forma
  corda(d, f)          corda dedilhada (harpa, arco)
  sala(x, ...)         eco do lugar
"""
import numpy as np
from scipy import signal

SR = 48000
R = np.random.default_rng(7)


def semente(s):
    global R
    R = np.random.default_rng(s)


def n(d): return max(1, int(round(d * SR)))
def tempo(d): return np.arange(n(d)) / SR
def ale(a, b): return R.uniform(a, b)


def branco(d): return R.standard_normal(n(d))


def colorido(d, k):
    """ruído com inclinação: k = 0 branco, 1 rosa, 2 marrom"""
    m = n(d); f = np.fft.rfftfreq(m, 1 / SR); f[0] = f[1] if m > 1 else 1
    x = np.fft.irfft(np.fft.rfft(R.standard_normal(m)) / np.maximum(f, 18) ** (k / 2), m); return x / (np.std(x) + 1e-9)


def pontos(d, *p, exp=False):
    """envelope por pontos (t, v); exp=True liga os pontos em curva (soa mais natural em volume)"""
    t = tempo(d); a = np.array([q[0] for q in p]) * (d if max(q[0] for q in p) <= 1.0001 and d != 1 else 1); v = np.array([q[1] for q in p], float)
    return np.exp(np.interp(t, a, np.log(np.maximum(v, 1e-4)))) - 1e-4 if exp else np.interp(t, a, v)


def cai(d, atq=.002, meia=.08):
    """ataque rápido e queda exponencial (meia = tempo para cair 6 dB)"""
    t = tempo(d); return np.minimum(1, t / max(atq, 1e-5)) * np.exp(-np.maximum(0, t - atq) * .693 / meia)


def filtro(x, tipo, f, ordem=2):
    f = np.clip(np.array(f, float), 12, SR / 2 * .96); return signal.sosfilt(signal.butter(ordem, f, {'lp': 'low', 'hp': 'high', 'bp': 'band'}[tipo], fs=SR, output='sos'), x)


def ressoa(x, f, q):
    b, a = signal.iirpeak(min(f, SR * .45), q, fs=SR); return signal.lfilter(b, a, x)


def _mascara(x, M, jan=1024):
    """passa um som por um desenho M(t, f) que muda com o tempo"""
    pas = jan // 4; f, t, Z = signal.stft(np.pad(x, (0, jan)), SR, nperseg=jan, noverlap=jan - pas); T, F = np.meshgrid(t, np.maximum(f, 1)); _, y = signal.istft(Z * M(T, F), SR, nperseg=jan, noverlap=jan - pas); y = y[:len(x)]; return np.pad(y, (0, len(x) - len(y)))


def pinta(d, M, cor=0, jan=1024): return _mascara(colorido(d, cor), M, jan)


def faixa(F, c, larg):
    """sino em oitavas em volta de c (Hz), largura em oitavas"""
    return np.exp(-.5 * (np.log2(F / np.maximum(c, 1)) / larg) ** 2)


def onda(d, f, forma='sen', fase=None):
    """oscilador com o tom variando (f pode ser curva)"""
    f = np.broadcast_to(f, (n(d),)); ph = 2 * np.pi * np.cumsum(f) / SR + (ale(0, 6.28) if fase is None else fase)
    if forma == 'sen': return np.sin(ph)
    c = (ph / (2 * np.pi)) % 1
    if forma == 'serra': return 2 * c - 1 - _blep(c, f)
    if forma == 'quad': return np.where(c < .5, 1., -1.) + _blep(c, f) - _blep((c + .5) % 1, f)
    return 4 * np.abs(c - .5) - 1


def _blep(c, f):
    dt = np.asarray(f) / SR; y = np.zeros_like(c); a = c < dt; u = np.where(a, c / np.maximum(dt, 1e-9), 0); y += np.where(a, u + u - u * u - 1, 0); b = c > 1 - dt; u = np.where(b, (c - 1) / np.maximum(dt, 1e-9), 0); y += np.where(b, u * u + u + u + 1, 0); return y


def fm(d, fc, fmod, ind): return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(fc, (n(d),))) / SR + ind * np.sin(2 * np.pi * np.cumsum(np.broadcast_to(fmod, (n(d),))) / SR))


METAL = [1, 1.47, 2.09, 2.56, 3.39, 4.08, 4.86, 5.72, 6.65, 7.9, 9.1]
VIDRO = [1, 2.32, 4.25, 6.63, 9.38]
MADEIRA = [1, 2.57, 4.95, 8.1]
SINO = [.5, 1, 1.19, 1.5, 2, 2.52, 2.67, 3.01, 4.03, 5.4, 6.8]


def modos(d, f0, razoes, meia, amp=None, desaf=.006, brilho=1.0):
    """barra ou placa batida: cada parcial cai no seu tempo (as agudas caem antes)"""
    t = tempo(d); y = np.zeros(n(d))
    for i, r in enumerate(razoes):
        f = f0 * r * (1 + ale(-desaf, desaf))
        if f > 20000: continue
        a = (amp[i] if amp else 1 / (1 + i) ** .55) * ale(.7, 1.15) * brilho ** i; y += a * np.sin(2 * np.pi * f * t + ale(0, 6.28)) * np.exp(-t * .693 / (meia / (1 + .55 * i)))
    return _fim(y * np.minimum(1, t / .0008))


def _fim(y):
    """os últimos 18% descem até o zero: sem estalo no corte"""
    k = max(1, int(len(y) * .18)); y = y.copy(); y[-k:] *= np.linspace(1, 0, k) ** 1.3; return y


def graos(d, quantos, f, meia, amp=(.3, 1), dens=None, razoes=(1, 2.7), q=None):
    """estalinhos espalhados; dens = curva de onde eles caem (pontos t 0..1, v)"""
    y = np.zeros(n(d)); u = R.random(quantos)
    if dens is not None: g = np.linspace(0, 1, 400); c = np.cumsum(np.interp(g, [p[0] for p in dens], [p[1] for p in dens])); u = np.interp(u, c / c[-1], g)
    for x in u:
        m = np.exp(ale(np.log(meia[0]), np.log(meia[1]))); L = min(m * 9, .5); g = modos(L, np.exp(ale(np.log(f[0]), np.log(f[1]))), razoes, m) + (R.standard_normal(n(L)) * np.exp(-tempo(L) * .693 / (m * .4)) * .5 if q is None else 0)
        i = int(x * d * SR); g = g[:len(y) - i]; y[i:i + len(g)] += g * ale(*amp)
    return y


def corda(d, f, brilho=.5, amort=.996):
    """corda dedilhada (Karplus-Strong)"""
    N = max(2, int(SR / f)); b = R.uniform(-1, 1, N); b = b * brilho + np.convolve(b, np.ones(5) / 5, 'same') * (1 - brilho); x = np.zeros(n(d)); x[:min(N, len(x))] = b[:len(x)]
    a = np.zeros(N + 2); a[0] = 1; a[N] = -amort * .5; a[N + 1] = -amort * .5; y = signal.lfilter([1], a, x); return y


def satura(x, k): return np.tanh(x * k) / np.tanh(k)


def sala(x, dur=.6, brilho=3500, mist=.25, pre=.012, sobra=1.0):
    """eco: resposta de sala feita de ruído que cai e escurece; sobra = quanto da cauda fica no arquivo (1 = tudo)"""
    m = n(dur * 1.5); t = np.arange(m) / SR; ir = R.standard_normal(m) * np.exp(-t * 6.9 / dur); esc = filtro(ir, 'lp', brilho); ir = ir * np.exp(-t * 14 / dur) * .5 + esc; ir = np.concatenate([np.zeros(n(pre)), filtro(ir, 'hp', 140)]); ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
    m2 = len(x) + int(len(ir) * sobra); mol = signal.fftconvolve(x, ir)[:m2]; mol = mol / (np.max(np.abs(mol)) + 1e-9) * np.max(np.abs(x)); return _soma(x * (1 - mist * .4), mol * mist)


def _soma(a, b):
    m = max(len(a), len(b)); return np.pad(a, (0, m - len(a))) + np.pad(b, (0, m - len(b)))


def soma(*partes):
    """junta camadas: (som, volume) ou (som, volume, começo em segundos)"""
    m = max(len(p[0]) + n(p[2] if len(p) > 2 and p[2] else 0) - (0 if len(p) > 2 and p[2] else 1) for p in partes) + 1; y = np.zeros(m)
    for p in partes: i = n(p[2]) if len(p) > 2 and p[2] else 0; y[i:i + len(p[0])] += p[0][:m - i] * p[1]
    return y


def forca(x, alvo=.9): return x / (np.max(np.abs(x)) + 1e-9) * alvo


def lento(d, hz, sua=2):
    """valor que passeia devagar entre 0 e 1 (tremor de chama, respiração)"""
    k = max(3, int(d * hz) + 3); p = R.random(k + sua); return np.interp(np.linspace(0, k - 1, n(d)), np.arange(k), p[:k])


def _treme(d, passo):
    x = np.arange(0, n(d) + passo, passo); return np.interp(np.arange(n(d)), x, R.normal(0, 1, len(x)))


VOGAL = {'a': (780, 1200, 2600), 'e': (520, 1750, 2500), 'i': (310, 2200, 3000), 'o': (470, 850, 2450), 'u': (330, 750, 2300), 'r': (420, 1100, 1700), 'x': (900, 2100, 3600)}


def voz(d, tom, boca, rouco=.35, ar=.2, larg=.16, tam=1.0, sub=0.0, trem=0.0):
    """garganta: tom = curva em Hz; boca = [(t, vogal)...]; rouco = irregularidade; tam < 1 bicho grande; sub = pulso dobrado"""
    f = np.broadcast_to(tom, (n(d),)).astype(float); jit = _treme(d, 400); f = f * (1 + .055 * rouco * jit)
    ph = np.cumsum(f) / SR; c = ph % 1; g = np.where(c < .62, .5 - .5 * np.cos(np.pi * c / .62), np.cos(np.pi / 2 * (c - .62) / .38)); g = np.diff(g, prepend=0); g /= np.std(g) + 1e-9
    if sub: g *= 1 - sub * (np.floor(ph) % 2) * .8
    if trem: g *= 1 - trem * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(np.full(n(d), ale(26, 34))) / SR + 2 * jit * rouco))
    g *= 1 + rouco * .5 * _treme(d, 200); g = g + R.standard_normal(n(d)) * ar * (1 + np.maximum(0, g))
    ts = [b[0] * d for b in boca]; F3 = np.array([VOGAL[b[1]] for b in boca], float) * tam
    def M(T, F): m = np.zeros_like(F) + .012; return m + sum(w * faixa(F, np.interp(T, ts, F3[:, i]), larg * (1 + .3 * i)) for i, w in enumerate((1, .62, .34)))
    return _mascara(g, M)


def acaba(x, pico=.92, entra=.0012, sai=.02):
    """acabamento: tira o grave inútil e o silêncio do fim, amacia as pontas e acerta o volume"""
    x = filtro(x, 'hp', 28); e = np.abs(x) / (np.max(np.abs(x)) + 1e-9); k = np.nonzero(e > .0035)[0]; x = x[:min(len(x), k[-1] + n(.012))] if len(k) else x
    a, b = min(n(entra), len(x) // 4), min(n(sai), len(x) // 3); x = x.copy(); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b) ** 1.5; return forca(x, pico)
