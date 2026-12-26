"""Junta as tomadas, os letreiros e a trilha num vídeo.
   python3 scripts/video/monta.py trailer|abertura d|p pasta_dos_quadros trilha.wav saida.mp4 [de ate]
   python3 scripts/video/monta.py trailer d pasta trilha.wav folha.jpg 14.5,16,17.2 [colunas]     (só alguns instantes, numa folha, para conferir)
   d = deitado (1920×1080), p = em pé (1080×1920). 'de ate' (segundos) monta só um pedaço, para conferir."""
import os, sys, subprocess, json
import numpy as np
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import roteiros
qual, forma, QUADROS, SOM, SAI = sys.argv[1:6]; R = getattr(roteiros, qual.upper()); FOTO = SAI.endswith('.jpg'); DE, ATE = (float(sys.argv[6]), float(sys.argv[7])) if len(sys.argv) > 7 and not FOTO else (0., R['dur']); FPS = 24
W, H = (R.get('tam') or (1920, 1080)) if forma == 'd' else (1080, 1920); LETRAS = f'/tmp/video/letras_{qual}_{forma}'
suave = lambda x: (lambda q: q * q * (3 - 2 * q))(min(1., max(0., x)))
# ---- letreiros (desenhados pelo letreiros.js, com as letras do jogo)
rot = f'/tmp/video/letras_{qual}.json'; os.makedirs('/tmp/video', exist_ok=True); json.dump(R['letras'], open(rot, 'w')); subprocess.run(['node', os.path.join(AQUI, 'letreiros.js'), rot, LETRAS, str(W), str(H)], check=True)
TXT = {l[0]: Image.open(f'{LETRAS}/{l[0]}.png').convert('RGBA') for l in R['letras']}
# ---- sombra nos cantos
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); r2 = ((xx / W - .5) * 1.9) ** 2 + ((yy / H - .5) * 1.9) ** 2; VIN = (1 - .42 * np.clip(r2 - .35, 0, 1) ** 1.3)[..., None].astype(np.float32); del yy, xx, r2
# curva de cor: um pouco mais de contraste, sombra puxando para o azul e luz para o quente
x = np.arange(256) / 255.; s = x + .05 * np.sin((x - .5) * 2 * np.pi); CURVA = [np.clip((s + d * (1 - x) ** 2 + l * x ** 2 * (1 - x) * 1.2) * 255, 0, 255).astype(np.uint8) for d, l in ((-.004, .035), (0., .012), (.012, -.02))]
LUT = CURVA[0].tolist() + CURVA[1].tolist() + CURVA[2].tolist()
_g = {}
def quadro(tom, k):
    """quadro k da tomada; k quebrado (câmera lenta) mistura os dois vizinhos"""
    n = _g.setdefault(tom, len([f for f in os.listdir(f'{QUADROS}/{tom}') if f.endswith('.jpg')])); k = min(max(k, 0), n - 1); a = int(k); f = k - a; le = lambda i: Image.open(f'{QUADROS}/{tom}/{i:05d}.jpg').convert('RGB')
    return le(a) if f < .06 or a + 1 >= n else le(a + 1) if f > .94 else Image.blend(le(a), le(a + 1), f)
def corta(im, zoom, dx=0., dy=0.):
    """preenche a tela, com zoom e tremida (em frações da tela)"""
    w, h = im.size; e = min(w / W, h / H) / zoom; cw, ch = W * e, H * e; cx, cy = w / 2 + dx * cw, h / 2 + dy * ch; cx = min(max(cx, cw / 2), w - cw / 2); cy = min(max(cy, ch / 2), h - ch / 2); return im.resize((W, H), Image.LANCZOS if zoom < 1.2 else Image.BICUBIC, (cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2))
def letra(q, t):
    """letreiro no tempo t, já com a entrada e a saída"""
    id, a, b, jeito = q[:4]
    if t < a or t > b: return None
    forte = jeito.startswith('lado') or jeito == 'logo'; ent = .5 if jeito == 'fala' else .7 if jeito == 'logo' else .22; sai = .28 if b < R['dur'] - .1 else .001; k = suave((t - a) / ent) * suave((b - t) / sai); u = min(1., (t - a) / (.5 if forte else ent)); z = 1 + (.20 if forte else .045 if jeito == 'frase' else 0) * (1 - u) ** 3; dx = -.035 * (1 - u) ** 3 * W if jeito.startswith('nome') else 0; im = TXT[id]
    if z != 1 or dx: cw, ch = W / z, H / z; cy = H * (.29 if forte else .8); im = im.resize((W, H), Image.BICUBIC, (W / 2 - cw / 2, max(0, cy - cy / z), W / 2 + cw / 2, min(H, cy + (H - cy) / z))) if z != 1 else im.transform((W, H), Image.AFFINE, (1, 0, -dx, 0, 1, 0))
    return im, k
cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-ss', str(DE), '-t', str(ATE - DE), '-i', SOM, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', R.get('preset', 'slow'), '-crf', str(R.get('crf', 18)), '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.2', '-g', '48', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:a', 'aac', '-b:a', R.get('kbps', '256k'), '-movflags', '+faststart', '-shortest', SAI]
P = None if FOTO else subprocess.Popen(cmd, stdin=subprocess.PIPE); C = R['clipes']; BARRA = R.get('barra', 104) if forma == 'd' else 0; rng = np.random.default_rng(7); N = int(round((ATE - DE) * FPS)); T = [float(a) for a in sys.argv[6].split(',')] if FOTO else [DE + i / FPS for i in range(N)]; folha = []
for i, t in enumerate(T):
    c = next((q for q in reversed(C) if t >= q[1] - 1e-6), None); z = np.zeros((H, W, 3), np.float32)
    if c and t < c[1] + c[2] + .02:
        tom, a, d, ini = c[:4]; op = c[4] if len(c) > 4 else {}; u = t - a; fl = [f for f in R['clarao'] if 0 <= t - f < .5]; g = (t - fl[-1]) if fl else 9; golpe = np.exp(-g * 9) if g < .5 else 0; soco = .05 * np.exp(-u * 10) if a >= R.get('soco', 14) else 0; zoom = op.get('zoom', 1.0) * (1.012 + soco + .03 * golpe); tr = .006 * golpe; dx, dy = (rng.uniform(-tr, tr), rng.uniform(-tr, tr)) if golpe > .02 else (0, 0)
        im = corta(quadro(tom, round((ini + u * op.get('vel', 1)) * FPS, 3)), zoom, dx, dy).point(LUT); z = np.asarray(im, np.float32) * VIN
        ent, sai = op.get('entra', 0), op.get('sai', 0); k = (suave(u / ent) if ent else 1) * (suave((a + d - t) / sai) if sai else 1)
        if k < 1: z *= k
        if golpe > .01: z = z + (255 - z) * min(1, golpe * .72) * np.array([1, .97, .92], np.float32)
    im = Image.fromarray(np.clip(z, 0, 255).astype(np.uint8))
    if BARRA:   # faixas de cinema: fecham no começo e abrem no nome do jogo
        k = suave((t - .2) / 1.0) * (1 - suave((t - R.get('abre', 1e9)) / .7)); h = int(BARRA * k)
        if h: im.paste((0, 0, 0), (0, 0, W, h)); im.paste((0, 0, 0), (0, H - h, W, H))
    for q in R['letras']:
        L = letra(q, t)
        if L: L, k = L; im.paste(L, (0, 0), L.getchannel('A').point(lambda v, k=k: int(v * k)) if k < 1 else L)
    fim = suave((R['dur'] - t) / R.get('apaga', 1.0))
    if fim < 1: im = im.point(lambda v: int(v * fim))
    if FOTO: folha.append(im.resize((480, 270) if forma == 'd' else (270, 480), Image.LANCZOS)); continue
    P.stdin.write(im.tobytes())
    if i % 120 == 0: print(f'{i}/{N}', flush=True)
if FOTO:
    n = int(sys.argv[7]) if len(sys.argv) > 7 else 3; a, b = folha[0].size; F = Image.new('RGB', (a * n, b * ((len(folha) + n - 1) // n))); [F.paste(q, ((k % n) * a, (k // n) * b)) for k, q in enumerate(folha)]; F.save(SAI, quality=85); print(SAI, F.size); sys.exit()
P.stdin.close(); P.wait(); print(SAI, '%.1f MB' % (os.path.getsize(SAI) / 1e6))
