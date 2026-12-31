"""🗣️ A voz dos NPCs (31/12, o Rone: "dar voz aos npc que nem o marvin das quest de classe").
   Duas partes, para refazer o acabamento sem precisar do programa de voz:
   1) a fala crua, dita pelo Kokoro (programa livre, licença Apache), fica em scripts/som/vozes/<npc>_<fala>_<parte>.wav
        python -m venv /tmp/voz/amb && /tmp/voz/amb/bin/pip install kokoro-onnx soundfile scipy numpy
        kokoro-v1.0.onnx e voices-v1.0.bin: página oficial do kokoro-onnx no GitHub (releases, model-files-v1.1), em /tmp/voz/modelo
        /tmp/voz/amb/bin/python scripts/som/voz_npc.py fala morvan
   2) o acabamento (idade, rouquidão, alto-falante do celular) vira um mp3 por fala
        /tmp/voz/amb/bin/python scripts/som/voz_npc.py pronta morvan        ->  3d/som/npc/morvan_*.mp3 e a lista 3d/som/npcs.js (o jogo toca pelo 3d/voz_npc.js)
   As frases nunca têm o nome do jogador. NPC novo = uma entrada em NPCS, com outra mistura de vozes."""
import json, os, subprocess, sys
import numpy as np
from scipy import signal
SR = 44100; A = os.path.dirname(os.path.abspath(__file__)); CRU = A + '/vozes'; MOD = os.environ.get('KOKORO', '/tmp/voz/modelo')
NPCS = {
    'morvan': {
        'voz': {'pm_santa': .6, 'am_onyx': .4}, 'ritmo': .90, 'fita': .93, 'treme': .011, 'rouco': .13, 'sopro': .07,
        'falas': {   # cada pedaço: (texto, segundos de silêncio depois[, ritmo próprio])
            # 31/12, o Rone: "uma fala pra cada evolução, uma frase de sabedoria pra começar e quando termina ele dá uns parabéns do seu jeito".
            # sabN = quando oferece a provação da evolução N; parN = quando ela termina. Servem para os seis heróis (sem "ele" nem "ela"). Criadas para o jogo, não estão no livro.
            'sab1': [('Força, todo mundo quer.', .4), ('A prova, quase ninguém.', 0)],
            'par1': [('Muitos entram na Torre.', .4), ('Poucos voltam para me contar. Bom começo.', 0)],
            'sab2': [('Na primeira vez, bastou coragem.', .4), ('Agora eu quero ver paciência.', 0)],
            'par2': [('Já não pergunto se você aguenta.', .45), ('Eu vi daqui.', 0)],
            'sab3': [('Quem chega ao topo tem dois caminhos:', .35), ('parar, ou começar de novo.', 0)],
            'par3': [('O Ciclo cobrou tudo, e você pagou.', .45), ('Agora vem a parte mais difícil:', .4), ('aprender a soltar.', 0)],
            'sab4': [('Quem nasceu duas vezes não precisa ter medo dos mortos.', 0)],
            'par4': [('Você desceu entre os mortos e voltou com mais vida.', .45), ('Tem o meu respeito.', 0)],
            'sab5': [('O sino só assusta quem fica esperando a próxima badalada.', 0)],
            'par5': [('O sétimo sino se calou.', .45), ('Que silêncio bom você me deu.', 0)],
            'sab6': [('Coroa nenhuma ensina um rei a hora de parar.', .45), ('Aprenda com o erro dele.', 0)],
            'par6': [('Você derrubou um rei e deixou a coroa no chão.', .45), ('Gostei disso.', 0)],
            'sab7': [('Toda cinza já foi alguém que lutou.', .45), ('Pise com respeito.', 0)],
            'par7': [('Você voltou com cinza nas botas e a cabeça erguida.', .45), ('Muito bem.', 0)],
            'sab8': [('Só aprende a voar quem já se machucou subindo.', 0)],
            'par8': [('Eu guardo esta porta há tanto tempo,', .3), ('e você aprendeu a passar por cima.', 0)],
            'sab9': [('Tem livro que lê a gente por dentro.', .45), ('Não feche os olhos.', 0)],
            'par9': [('Você leu o fim, e mesmo assim voltou.', .45), ('Isso é coragem.', 0)],
            'sab10': [('O último degrau não pede força.', .45), ('Pede que você saiba quem é.', 0)],
            'par10': [('Tantas vezes eu pedi que você se ajoelhasse.', .55), ('Hoje, quem se ajoelha sou eu.', 0)],
            'falta1': [('Ainda não.', 0)],
            'falta2': [('Ainda não.', .4), ('Continue a provação.', 0)],
            'falta3': [('Ainda não.', .4), ('O Ciclo cobra tudo.', 0)],
        }},
    # o Ferreiro Doran (31/12, o Rone: "coloca voz no ferreiro"): homem forte, quente e direto. Cumprimento, Herança e Ascensão são o texto que já estava nas janelas;
    # as do refino são curtas, criadas para o jogo
    'doran': {
        'voz': {'pm_alex': 1}, 'ritmo': 1.06, 'fita': .80, 'treme': 0, 'rouco': .15, 'sopro': .03,
        'falas': {
            'oi1': [('O fogo desta forja nunca apagou, nem no dia do Cisma.', 0)],
            'oi2': [('Trago o aço de volta à vida.', 0)],
            'certo1': [('Esse aço ficou bom.', 0)],
            'certo2': [('Mais uma de volta à vida.', 0)],
            'certo3': [('Boa peça.', .35), ('Cuide bem dela.', 0)],
            'falhou1': [('Não foi desta vez.', .35), ('O fogo continua aceso.', 0)],
            'falhou2': [('O aço é teimoso.', .35), ('Eu sou mais.', 0)],
            'quebrou1': [('Essa, o fogo levou.', .4), ('Eu sinto muito.', 0)],
            'heranca1': [('O golpe que você deu mil vezes não fica no aço.', .35), ('Fica na mão.', .35), ('Eu passo de uma peça para a outra.', 0)],
            'ascensao1': [('Aço bom não envelhece.', .4), ('Envelhece quem esquece dele.', 0)],
        }},
    # 31/12, segunda leva (o Rone: "Amigo já vai fazendo e colocando no ar"): quem cura, quem viaja e a cartomante. O que dizem saiu das janelas deles.
    # Uma voz serve a todas as curandeiras e aos guias (homens e mulheres separados): o jogo sobe ou desce um pouco o tom de cada pessoa (voz_npc.js, pessoa)
    'curandeira': {
        'voz': {'pf_dora': .65, 'af_heart': .35}, 'ritmo': .87, 'fita': 1.0, 'treme': 0, 'rouco': 0, 'sopro': .05,
        'falas': {
            'oi1': [('Deixe-me cuidar de você.', 0)],
            'oi2': [('Que a luz guie os seus passos.', 0, .78)],
            'curou1': [('Pronto.', .35), ('Que a luz guie os seus passos.', 0, .78)],
            'curou2': [('Já passou.', .35), ('Até logo.', 0)],
        }},
    'guia_h': {
        'voz': {'pm_alex': .7, 'im_nicola': .3}, 'ritmo': 1.02, 'fita': 1.02, 'treme': 0, 'rouco': .05, 'sopro': .03,
        'falas': {'oi1': [('Para onde vamos?', 0)], 'oi2': [('Levo você a qualquer cidade que já visitou.', 0)], 'novo1': [('Agora você já sabe o caminho.', .3), ('Pode voltar quando quiser.', 0)], 'vai1': [('Faça boa viagem.', 0)]}},
    'guia_m': {
        'voz': {'pf_dora': .7, 'af_sky': .3}, 'ritmo': 1.0, 'fita': 1.03, 'treme': 0, 'rouco': 0, 'sopro': .04,
        'falas': {'oi1': [('Para onde vamos?', 0)], 'oi2': [('Levo você a qualquer cidade que já visitou.', 0)], 'novo1': [('Agora você já sabe o caminho.', .3), ('Pode voltar quando quiser.', 0)], 'vai1': [('Faça boa viagem.', 0)]}},
    'zaira': {
        'voz': {'pf_dora': .75, 'af_nicole': .25}, 'ritmo': .92, 'fita': .88, 'treme': .006, 'rouco': .05, 'sopro': .12,
        'falas': {
            'oi1': [('Toda carta tem um pedaço de alma.', 0)],
            'oi2': [('Carta que não serve, eu quebro', .1), ('e devolvo os fragmentos.', 0)],
            'mesa1': [('Duas almas no mesmo papel brigam.', .4), ('Se eu acertar a dobra, elas dançam.', 0)],
            'fusao1': [('Viu?', .35), ('Elas dançam.', 0)],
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
        curva[f] = [round(len(y) / SR, 2), ' '.join(q[0] for q in partes), ini]
        X = np.abs(np.fft.rfft(y)) ** 2; h = np.fft.rfftfreq(len(y), 1 / SR); T = X.sum(); fx = lambda a, b: round(100 * X[(h >= a) & (h < b)].sum() / T); print(f'{f:9s} {len(y) / SR:5.2f} s {os.path.getsize(f"{sai}/{npc}_{f}.mp3") // 1024:3d} KB | <250 {fx(0, 250)}% 250-1k {fx(250, 1000)}% 1-4k {fx(1000, 4000)}% | pico {np.abs(y).max():.2f}')
    L = A + '/../../3d/som/npcs.js'; tudo = json.loads(open(L, encoding='utf8').read().split('VOZES_NPC = ')[1].rstrip().rstrip(';')) if os.path.exists(L) else {}; tudo[npc] = {f: c[:2] for f, c in curva.items()}
    open(L, 'w', encoding='utf8').write('// Gerado por scripts/som/voz_npc.py: não editar. NPC: { fala: [segundos, o que ele diz] }\nconst VOZES_NPC = ' + json.dumps(tudo, ensure_ascii=False, separators=(',', ':')) + ';\n')


if __name__ == '__main__':
    if sys.argv[1] == 'fala': fala(sys.argv[2])
    else: pronta(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else A + '/../../3d/som/npc')
