"""🗣️ A voz do Guardião do Limiar (25/12, o Rone: "voz imponente com um pouco de eco").
   A fala crua (scripts/som/vozes/*_alex.wav) foi dita por um programa livre de voz em português (Kokoro, licença Apache); aqui ela vira o Guardião:
   fita mais lenta (garganta de gigante), uma camada uma oitava abaixo (o peito), um sussurro por dentro, rouquidão, três ecos e a sala.
   python3 scripts/som/voz_guardiao.py     ->  3d/som/voz_*.mp3 e a curva de volume de cada fala (olhos e boca acompanham) em 3d/som/vozes.js"""
import json, os, subprocess, sys, wave
import numpy as np
from scipy import signal
SR = 44100; A = os.path.dirname(os.path.abspath(__file__)); SAI = os.path.join(A, '../../3d/som'); R = np.random.default_rng(7)
FALAS = {'entra': (['entra1', 'entra2', 'entra3'], [.6, .8], .765), 'volta': (['volta1', 'volta2'], [.42], .73), 'vai': (['vai'], [], .71), 'fica': (['fica'], [], .72)}


def le(n):
    w = wave.open(f'{A}/vozes/{n}_alex.wav'); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; e = np.convolve(np.abs(x), np.ones(400) / 400, 'same'); k = np.nonzero(e > .008)[0]; x = x[max(0, k[0] - 600):k[-1] + 1800]; return signal.resample_poly(x, SR, w.getframerate())
def fil(x, t, f, o=2): return signal.sosfilt(signal.butter(o, f, t, fs=SR, output='sos'), x)
def fita(x, k): return signal.resample(x, int(len(x) / k))
def estica(x, k, N=2048):
    """muda a duração sem mudar o tom (k = duração nova / antiga)"""
    H = N // 8; f, t, Z = signal.stft(x, SR, nperseg=N, noverlap=N - H); m = np.abs(Z); ph = np.angle(Z); w = 2 * np.pi * np.arange(Z.shape[0]) * H / N; T = np.arange(0, Z.shape[1] - 1, 1 / k); ac = ph[:, 0].copy(); O = np.zeros((Z.shape[0], len(T)), complex)
    for i, p in enumerate(T):
        a = int(p); q = p - a; O[:, i] = ((1 - q) * m[:, a] + q * m[:, a + 1]) * np.exp(1j * ac); d = ph[:, a + 1] - ph[:, a] - w; ac += w + d - 2 * np.pi * np.round(d / (2 * np.pi))
    return signal.istft(O, SR, nperseg=N, noverlap=N - H)[1]
def oitava(x): y = estica(x, .5); return signal.resample(y, len(x))
def sussurro(x, N=1024):
    f, t, Z = signal.stft(x, SR, nperseg=N, noverlap=N - N // 4); m = signal.fftconvolve(np.abs(Z), np.ones((11, 1)) / 11, 'same'); y = signal.istft(m * np.exp(2j * np.pi * R.random(Z.shape)), SR, nperseg=N, noverlap=N - N // 4)[1][:len(x)]; return np.pad(y, (0, len(x) - len(y)))
def p(x): return x / (np.max(np.abs(x)) + 1e-9)


def guardiao(x, k):
    m = p(fita(x, k)); t = np.arange(len(m)) / SR; j = np.interp(t, np.arange(0, t[-1] + .1, .03), np.cumsum(R.normal(0, .5, int((t[-1] + .1) / .03) + 1))); rouco = m * (1 + .24 * np.sin(2 * np.pi * 29 * t + j))
    y = .80 * rouco + .42 * fil(p(oitava(m)), 'low', 1300) + .13 * fil(p(sussurro(m)), 'high', 1000); y = np.tanh(1.7 * p(y)) / np.tanh(1.7)
    """o alto-falante do celular quase não toca abaixo de 250 Hz: a fala tem que se entender pelos médios, e o peito é o enfeite"""
    y = y + .12 * fil(fil(y, 'high', 95), 'low', 230) + .95 * fil(fil(y, 'high', 380), 'low', 1100) + 1.9 * fil(fil(y, 'high', 1300), 'low', 4600); y = y - .38 * fil(fil(y, 'high', 105), 'low', 215); return fil(p(np.tanh(1.3 * p(y))), 'high', 75)


def sala(seg=2.7, brilho=2300):
    n = int(SR * seg); t = np.arange(n) / SR; s = []
    for c in range(2): r = R.standard_normal(n) * np.exp(-6.9 * t / seg); r = fil(r, 'low', brilho) + .25 * r * np.exp(-9 * t); r[:int(.045 * SR)] = 0; s.append(fil(r, 'high', 170) / np.sqrt((r * r).sum()))
    return s


curva = {}
for nome, (partes, pausas, k) in FALAS.items():
    y = np.zeros(int(.02 * SR)); ini = []
    for i, q in enumerate(partes): ini.append(round(len(y) / SR, 2)); y = np.concatenate([y, guardiao(le(q), k), np.zeros(int(SR * pausas[i])) if i < len(pausas) else np.zeros(0)])
    seca = y.copy(); y = np.concatenate([y, np.zeros(int(SR * 2.3))]); L, D = y.copy(), y.copy()
    for i, (seg, g) in enumerate(((.27, .34), (.54, .19), (.81, .10))):
        n = int(seg * SR); e = np.zeros_like(y); e[n:] = fil(y, 'low', 1900 - 300 * i)[:-n] * g; a, b = (1, .45) if i % 2 == 0 else (.45, 1); L += e * a; D += e * b
    ir = sala(); m = [signal.fftconvolve(y, q)[:len(y)] for q in ir]; v = .30 * np.max(np.abs(y)) / max(np.max(np.abs(q)) for q in m); L += m[0] * v; D += m[1] * v
    s = np.stack([L, D], 1); fim = np.linspace(1, 0, int(.5 * SR)) ** 1.5; s[-len(fim):] *= fim[:, None]; r = np.sqrt((s[:len(seca)] ** 2).mean()); s = np.tanh(s / r * .20 * 1.15) / 1.15 * .98; pcm = (np.clip(s, -1, 1) * 32000).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '96k', f'{SAI}/voz_{nome}.mp3'], input=pcm, check=True)
    q = SR // 30; e = np.sqrt((seca[:len(seca) // q * q].reshape(-1, q) ** 2).mean(1)); e = np.convolve(e, [.25, .5, .25], 'same'); e = np.clip(np.round(e / np.percentile(e, 96) * 9), 0, 9).astype(int); curva[nome] = [round(len(s) / SR, 2), ''.join(map(str, e)), ini]
    X = np.abs(np.fft.rfft(s[:, 0])) ** 2; f = np.fft.rfftfreq(len(s), 1 / SR); T = X.sum(); print(nome, round(len(seca) / SR, 2), 's de fala,', os.path.getsize(f'{SAI}/voz_{nome}.mp3') // 1024, 'KB  | <90', round(100 * X[f < 90].sum() / T), ' 90-300', round(100 * X[(f >= 90) & (f < 300)].sum() / T), ' 300-1k', round(100 * X[(f >= 300) & (f < 1000)].sum() / T), ' 1-4k', round(100 * X[(f >= 1000) & (f < 4000)].sum() / T), ' rms', round(20 * np.log10(np.sqrt((s[:len(seca)] ** 2).mean())), 1))
open(f'{SAI}/vozes.js', 'w', encoding='utf8').write('// Gerado por scripts/som/voz_guardiao.py: não editar. fala: [segundos, volume 0-9 a cada 1/30 s, começo de cada frase]\nconst VOZES_GUARDIAO = ' + json.dumps(curva, separators=(',', ':')) + ';\n')
