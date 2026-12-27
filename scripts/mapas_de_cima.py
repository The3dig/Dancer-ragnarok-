"""Junta as fotos aéreas (mapas_de_cima.js) e grava os mapas do jogo.
  python3 scripts/mapas_de_cima.py reino valdora ...
3d/arte/mapas/<mapa>.webp         o mapa inteiro, PM pontos por metro (minimapa e mapa grande)
3d/arte/mapas/c_<cidade>.webp     cada cidade ampliada (9 pontos por metro), para a tela da cidade"""
import json, os, sys
from PIL import Image, ImageEnhance, ImageFilter, ImageChops
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = os.path.join(R, '3d/arte/mapas'); PM = 4.5
# a mesma área que a tela da cidade mostra (BigMap: R * 3,2 por R * 2)
CIDADES = json.load(open(os.path.join(R, 'scripts/mapas_cidades.json'), encoding='utf8'))
def agua(T, fundo, claro):
    """troca a cor lisa do fundo (onde não há nada) por água funda, clareando perto das ilhas"""
    import numpy as np
    from scipy import ndimage as nd
    A = np.asarray(T, float); q = A[::7, ::7].astype(int).reshape(-1, 3); v, n = np.unique(q // 3, axis=0, return_counts=True); cor = v[n.argmax()] * 3 + 1.5; m = np.clip((np.abs(A - cor).max(-1) - 9) / 12, 0, 1); p = 6; peq = m[::p, ::p]
    perto = nd.gaussian_filter((nd.uniform_filter(peq, 9) > .55).astype(float), 26); perto = np.clip(perto / max(.01, perto.max()) * 1.5, 0, 1); r = np.random.default_rng(5); on = sum(nd.gaussian_filter(r.normal(size=peq.shape), s) * s * k for s, k in ((3, .5), (9, .8), (24, 1.1))); on = np.clip(.5 + on * .55, 0, 1); k = np.clip(perto * .8 + on * .28, 0, 1)[..., None]
    W = Image.fromarray((np.asarray(fundo, float) * (1 - k) + np.asarray(claro, float) * k).astype('uint8')).resize(T.size, Image.BICUBIC); return Image.fromarray((A * m[..., None] + np.asarray(W, float) * (1 - m[..., None])).astype('uint8'))
def pinta(i):
    """um pouco de aquarela: tira o chuvisco, realça as beiradas e esquenta as cores"""
    liso = i.filter(ImageFilter.MedianFilter(3)); i = Image.blend(i, liso, .55)
    borda = i.convert('L').filter(ImageFilter.GaussianBlur(1.2)); borda = ImageChops.subtract(i.convert('L').filter(ImageFilter.GaussianBlur(5)), borda, scale=.8); i = Image.composite(Image.new('RGB', i.size, (38, 26, 20)), i, borda.point(lambda v: min(120, v)))
    return ImageEnhance.Contrast(ImageEnhance.Color(i).enhance(1.12)).enhance(1.06)
for r in sys.argv[1:]:
    P = f'/tmp/mapas/{r}'; I = json.load(open(P + '/info.json')); N = I['LADO'] * I['PX']; nx, nz = -(-I['w'] // I['LADO']), -(-I['h'] // I['LADO']); T = Image.new('RGB', (nx * N, nz * N)); falta = 0
    for j in range(nz):
        for k in range(nx):
            f = f'{P}/{k}_{j}.jpg'
            if os.path.exists(f): T.paste(Image.open(f).convert('RGB'), (k * N, j * N))
            else: falta += 1
    T = T.crop((0, 0, round(I['w'] * I['PX']), round(I['h'] * I['PX'])))
    if r == 'memorias': T = agua(T, (6, 30, 44), (26, 104, 116))
    if r == 'limiar':   # o céu escuro fora da ilha (raio 153 no meio) e da arena vira uma cor lisa antes de virar nebulosa
        import numpy as np
        A = np.asarray(T).copy(); yy, xx = np.mgrid[0:A.shape[0], 0:A.shape[1]] / I['PX']; fora = (np.hypot(xx - 185, yy - 155) > 153) & (np.hypot(xx - 112, yy - 474) > 101) & (A.max(-1) < 62); fora &= ~((np.abs(xx - (148 + (300 - yy) * .253)) < 8.5) & (yy > 285) & (yy < 385)); A[fora] = (93, 50, 124); T = agua(Image.fromarray(A), (12, 6, 28), (58, 34, 104))
    os.makedirs(D, exist_ok=True)
    m = pinta(T.resize((round(I['w'] * PM), round(I['h'] * PM)), Image.LANCZOS)); m.save(f'{D}/{r}.webp', quality=80, method=6); print(r, m.size, os.path.getsize(f'{D}/{r}.webp') // 1024, 'KB', 'faltam' if falta else '', falta or '')
    for c in CIDADES:
        if c['reg'] != r: continue
        x, z, w, h = (c['x'] - c['R'] * 1.6 - I['x0']) * I['PX'], (c['z'] - c['R'] - I['z0']) * I['PX'], c['R'] * 3.2 * I['PX'], c['R'] * 2 * I['PX']
        q = Image.new('RGB', (round(w), round(h)), (20, 14, 24)); q.paste(T, (-round(x), -round(z))); q = pinta(q); q.save(f"{D}/c_{c['id']}.webp", quality=80, method=6); print('  ', c['id'], q.size, os.path.getsize(f"{D}/c_{c['id']}.webp") // 1024, 'KB')
