"""🗣️ A voz dos NPCs (31/12, o Rone: "dar voz aos npc que nem o marvin das quest de classe").
   Duas partes, para refazer o acabamento sem precisar do programa de voz:
   1) a fala crua, dita pelo Kokoro (programa livre, licença Apache), fica em scripts/som/vozes/<npc>_<fala>_<parte>.wav
        python -m venv /tmp/voz/amb && /tmp/voz/amb/bin/pip install kokoro-onnx soundfile scipy numpy
        kokoro-v1.0.onnx e voices-v1.0.bin: página oficial do kokoro-onnx no GitHub (releases, model-files-v1.1), em /tmp/voz/modelo
        /tmp/voz/amb/bin/python scripts/som/voz_npc.py fala morvan
   2) o acabamento (idade, rouquidão, alto-falante do celular) vira um mp3 por fala
        /tmp/voz/amb/bin/python scripts/som/voz_npc.py pronta morvan <pasta de saída>
   As frases saem do que o NPC já diz no jogo, sem o nome do jogador. NPC novo = uma entrada em NPCS, com outra mistura de vozes."""
import json, os, subprocess, sys
import numpy as np
from scipy import signal
SR = 44100; A = os.path.dirname(os.path.abspath(__file__)); CRU = A + '/vozes'; MOD = os.environ.get('KOKORO', '/tmp/voz/modelo')
NPCS = {
    'morvan': {
        'voz': {'pm_santa': .6, 'am_onyx': .4}, 'ritmo': .90, 'fita': .93, 'treme': .011, 'rouco': .13, 'sopro': .07,
        'falas': {   # cada pedaço: (texto, segundos de silêncio depois[, ritmo próprio])
            'oferece1': [('Sinto a Essência crescer em você.', .5), ('Prove o seu valor, e eu abro o caminho.', 0)],
            'oferece2': [('Está na hora.', .45), ('Prove o seu valor, e eu abro o caminho.', 0)],
            'oferece3': [('Você chegou ao topo.', .5), ('A Fonte guarda a memória de todos, e pode devolver a sua.', 0)],
            'falta1': [('Ainda não.', 0)],
            'falta2': [('Ainda não.', .4), ('Continue a provação.', 0)],
            'falta3': [('Ainda não.', .4), ('O Ciclo cobra tudo.', 0)],
            'evolui1': [('Você conseguiu.', .45), ('A Torre do Cisma reconhece a sua força.', .55), ('Ajoelhe-se,', .5), ('e levante.', 0)],
            'evolui2': [('Eu vi daqui.', .45), ('Poucos chegam a este degrau.', .55, .84), ('Feche os olhos,', .5), ('e levante.', 0)],
            'evolui3': [('Você completou o Grande Ciclo.', .5), ('Agora vem a parte mais difícil:', .45), ('soltar.', 0)],
        }},
}


def fala(npc):
    import soundfile as sf
    from kokoro_onnx import Kokoro
    k = Kokoro(MOD + '/kokoro-v1.0.onnx', MOD + '/voices-v1.0.bin'); n = NPCS[npc]; v = sum(p * k.get_voice_style(q) for q, p in n['voz'].items()).astype(np.float32)
    for f, partes in n['falas'].items():
        for i, (t, _, *r) in enumerate(partes): x, sr = k.create(t, voice=v, speed=r[0] if r else n['ritmo'], lang='pt-br'); sf.write(f'{CRU}/{npc}_{f}_{i + 1}.wav', x, sr, subtype='PCM_16')


def fil(x, t, f, o=2): return signal.sosfilt(signal.butter(o, f, t, fs=SR, output='sos'), x)
def p(x): return x / (np.max(np.abs(x)) + 1e-9)
def le(n):
    import soundfile as sf
    x, sr = sf.read(f'{CRU}/{n}.wav'); e = np.convolve(np.abs(x), np.ones(400) / 400, 'same'); k = np.nonzero(e > .006)[0]; x = x[max(0, k[0] - 700):k[-1] + 2200]; m = min(240, len(x) // 4); x[:m] *= np.linspace(0, 1, m); x[-m * 4:] *= np.linspace(1, 0, m * 4); return signal.resample_poly(x, SR, sr)
def sussurro(x, R, N=1024):
    f, t, Z = signal.stft(x, SR, nperseg=N, noverlap=N - N // 4); m = signal.fftconvolve(np.abs(Z), np.ones((11, 1)) / 11, 'same'); y = signal.istft(m * np.exp(2j * np.pi * R.random(Z.shape)), SR, nperseg=N, noverlap=N - N // 4)[1][:len(x)]; return np.pad(y, (0, len(x) - len(y)))


def humano(x, n, R):
    """a idade: fita um pouco mais lenta, o tom que treme de leve e sem regra, um fio de rouquidão e de ar. Nada de oitava, eco nem gigante"""
    N = int(len(x) / n['fita']); t = np.arange(N) / SR; q = np.arange(0, t[-1] + .2, .05); anda = np.interp(t, q, np.convolve(R.normal(0, 1, len(q)), [.25, .5, .25], 'same')); fase = 2 * np.pi * np.cumsum(5.2 + .7 * anda) / SR
    vel = n['fita'] * (1 + n['treme'] * np.sin(fase) + .5 * n['treme'] * anda); pos = np.cumsum(vel); pos *= (len(x) - 1) / pos[-1]; m = p(np.interp(pos, np.arange(len(x)), x)) * (1 + .05 * np.sin(fase + .8))
    j = np.interp(t, q, np.cumsum(R.normal(0, .5, len(q)))); y = m * (1 + n['rouco'] * np.sin(2 * np.pi * 31 * t + j)) + n['sopro'] * fil(p(sussurro(m, R)), 'high', 1200)
    """o alto-falante do celular quase não toca abaixo de 250 Hz: a fala se entende pelos médios"""
    y = p(y); y = y + .45 * fil(fil(y, 'high', 350), 'low', 1000) + 2.5 * fil(fil(y, 'high', 1300), 'low', 4600) - .25 * fil(fil(y, 'high', 100), 'low', 220); return fil(p(np.tanh(1.35 * p(y))), 'high', 85)


def pronta(npc, sai):
    os.makedirs(sai, exist_ok=True); n = NPCS[npc]; R = np.random.default_rng(11); curva = {}
    for f, partes in n['falas'].items():
        y = np.zeros(int(.03 * SR)); ini = []
        for i, (t, pausa, *_) in enumerate(partes): ini.append(round(len(y) / SR, 2)); y = np.concatenate([y, humano(le(f'{npc}_{f}_{i + 1}'), n, R), np.zeros(int(SR * pausa))])
        seca = y.copy(); y = np.concatenate([y, np.zeros(int(.35 * SR))]); k = int(.32 * SR); ir = R.standard_normal(k) * np.exp(-np.arange(k) / SR * 6.9 / .30); ir[:int(.011 * SR)] = 0; w = fil(fil(signal.fftconvolve(y, ir)[:len(y)], 'low', 2600), 'high', 220)
        y = y + .10 * w / np.max(np.abs(w)) * np.max(np.abs(y)); at = np.abs(seca) > .02; r = np.sqrt((seca[at] ** 2).mean()); y = np.tanh(y / r * .29); y[-2000:] *= np.linspace(1, 0, 2000); pcm = (np.clip(y, -1, 1) * 32000).astype('<i2').tobytes()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '64k', f'{sai}/{npc}_{f}.mp3'], input=pcm, check=True)
        q = SR // 30; e = np.sqrt((seca[:len(seca) // q * q].reshape(-1, q) ** 2).mean(1)); e = np.convolve(e, [.25, .5, .25], 'same'); e = np.clip(np.round(e / np.percentile(e, 96) * 9), 0, 9).astype(int); curva[f] = [round(len(y) / SR, 2), ''.join(map(str, e)), ini, [q[0] for q in partes]]
        X = np.abs(np.fft.rfft(y)) ** 2; h = np.fft.rfftfreq(len(y), 1 / SR); T = X.sum(); fx = lambda a, b: round(100 * X[(h >= a) & (h < b)].sum() / T); print(f'{f:9s} {len(y) / SR:5.2f} s {os.path.getsize(f"{sai}/{npc}_{f}.mp3") // 1024:3d} KB | <250 {fx(0, 250)}% 250-1k {fx(250, 1000)}% 1-4k {fx(1000, 4000)}% | pico {np.abs(y).max():.2f}')
    json.dump(curva, open(f'{sai}/{npc}.json', 'w', encoding='utf8'), ensure_ascii=False)


if __name__ == '__main__':
    if sys.argv[1] == 'fala': fala(sys.argv[2])
    else: pronta(sys.argv[2], sys.argv[3])
