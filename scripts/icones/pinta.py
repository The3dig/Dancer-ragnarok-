"""Acabamento de pintura dos ícones: python3 scripts/icones/pinta.py pasta_dos_png pasta_de_saida [lado] [ids...]
Pincelada (Kuwahara), contorno escuro, halo da cor da peça, brilho do que acende e umas faíscas. Sai em webp com fundo transparente."""
import sys, os, glob, zlib
import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import uniform_filter, gaussian_filter, binary_dilation, zoom

ent, sai, lado = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 160
ids = sys.argv[4:] or sorted(os.path.basename(f)[:-4] for f in glob.glob(ent + '/*.png') if not f.endswith('_luz.png'))
os.makedirs(sai, exist_ok=True)

def kuwahara(a, r):
    """quatro janelas em volta de cada ponto: fica a média da mais lisa, como a pincelada segue a forma"""
    s = 2 * r + 1; m = [uniform_filter(a[..., c], s, mode='nearest') for c in range(3)]; l = a @ np.array([.3, .59, .11]); ml = uniform_filter(l, s, mode='nearest'); v = uniform_filter(l * l, s, mode='nearest') - ml * ml
    m = np.stack(m, -1); melhor = None; out = np.zeros_like(a)
    for dy in (-r, r):
        for dx in (-r, r):
            vs, ms = np.roll(v, (dy, dx), (0, 1)), np.roll(m, (dy, dx), (0, 1))
            if melhor is None: melhor, out = vs.copy(), ms.copy()
            else: k = vs < melhor; melhor[k] = vs[k]; out[k] = ms[k]
    return out

for i in ids:
    c = np.asarray(Image.open(f'{ent}/{i}.png').convert('RGBA')).astype(np.float32) / 255; z = np.asarray(Image.open(f'{ent}/{i}_luz.png').convert('RGBA')).astype(np.float32)[..., :3] / 255
    al = c[..., 3]; ys, xs = np.where(al > .5)
    if len(xs) < 50: print('vazio', i); continue
    # centraliza com uma folga e leva para 3x o tamanho final
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); m = max(x1 - x0, y1 - y0) * 1.17; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; N = lado * 3
    def corta(im, mode='RGB'): return np.asarray(Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8), mode).transform((N, N), Image.AFFINE, (m / N, 0, cx - m / 2, 0, m / N, cy - m / 2), Image.BICUBIC)).astype(np.float32) / 255
    rgb, a, luz = corta(c[..., :3]), corta(al, 'L'), corta(z)
    # cor até a beirada (sem franja escura)
    d = gaussian_filter(a, 3); cheio = np.stack([gaussian_filter(rgb[..., k] * a, 3) for k in range(3)], -1) / np.maximum(d, 1e-3)[..., None]; rgb = rgb * a[..., None] + cheio * (1 - a[..., None])
    p = kuwahara(rgb, max(2, N // 150)); rgb = rgb * .35 + p * .65
    nit = np.stack([gaussian_filter(rgb[..., k], N / 200) for k in range(3)], -1); rgb = np.clip(rgb + (rgb - nit) * .9, 0, 1)
    # halo: a cor média do que acende (ou da peça) espalhada atrás
    peso = luz.max(-1) * a; tem = peso.sum() / (a.sum() + 1); cor = (luz * peso[..., None]).sum((0, 1)) / (peso.sum() + 1e-3) if tem > .004 else (rgb * a[..., None]).sum((0, 1)) / a.sum()
    cor = np.clip(cor / max(cor.max(), .05), 0, 1); halo = gaussian_filter(a, N * .035) * .62 + gaussian_filter(a, N * .085) * .5
    bloom = np.stack([gaussian_filter(luz[..., k] * a, N * .012) * .8 + gaussian_filter(luz[..., k] * a, N * .04) * .9 for k in range(3)], -1)
    # faíscas
    rd = np.random.default_rng(zlib.crc32(i.encode())); fa = np.zeros((N, N), np.float32); yy, xx = np.mgrid[0:N, 0:N]; perto = gaussian_filter(a, N * .07)
    n = 0
    for _ in range(400):
        x, y = rd.integers(int(N * .06), int(N * .94), 2)
        if a[y, x] > .05 or perto[y, x] < .1: continue
        r = rd.uniform(.0035, .0085) * N; dx, dy = np.abs(xx - x), np.abs(yy - y); fa = np.maximum(fa, np.exp(-(dx ** 2 + dy ** 2) / (r * r)) + .6 * np.exp(-dx / (r * 1.6) - (dy / (r * .28)) ** 2) + .6 * np.exp(-dy / (r * 1.6) - (dx / (r * .28)) ** 2)); n += 1
        if n >= 9: break
    # contorno escuro
    borda = np.clip(gaussian_filter((binary_dilation(a > .5, iterations=max(2, N // 190))).astype(np.float32), 1.1), 0, 1)
    fundo_a = np.clip(halo * (.42 if tem > .004 else .2), 0, .8); fa = np.clip(fa, 0, 1) * (.95 if tem > .004 else 0)
    fundo = np.ones((N, N, 3)) * cor * .9; fa3 = fa[..., None]; fundo = fundo * (1 - fa3) + (cor * .4 + .6) * fa3; fundo_a = np.maximum(fundo_a, fa)
    esc = np.array([.035, .02, .055]); A = borda[..., None]; f = fundo * (1 - A) + esc * A; fA = np.maximum(fundo_a, borda * .93)
    out = f * (1 - a[..., None]) + rgb * a[..., None]; oa = np.maximum(fA, a); out = np.clip(out + bloom * (.35 + .65 * a[..., None]), 0, 1); oa = np.clip(np.maximum(oa, bloom.max(-1) * .75), 0, 1)
    im = Image.fromarray((np.dstack([out, oa]) * 255).astype(np.uint8), 'RGBA')
    pm = np.asarray(im).astype(np.float32); pm[..., :3] *= pm[..., 3:] / 255; w = [np.asarray(Image.fromarray(pm[..., k]).resize((lado, lado), Image.LANCZOS)) for k in range(4)]; al2 = np.clip(w[3], 0, 255); rr = np.stack([np.clip(w[k] / np.maximum(al2, 1) * 255, 0, 255) for k in range(3)] + [al2], -1)
    Image.fromarray(rr.astype(np.uint8), 'RGBA').save(f'{sai}/{i}.webp', quality=90, method=6)
print(len(ids), 'prontos')
