# Capa da novidade do Corcel de Cinzas esculpido: ele correndo num campo queimado.  python3 capa_corcel.py foto.png saida.webp   (a foto sai do montaria_foto.js)
import sys, numpy as np
from PIL import Image, ImageFilter, ImageDraw
foto, saida = sys.argv[1:3]; W, H = 1920, 1080; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); r = np.random.default_rng(11)
def nuvem(esc, sem, sx=1.):
    a = np.zeros((H, W), np.float32); k = 1.; t = 0; g = np.random.default_rng(sem)
    for o in range(5): n = max(2, int(esc / 2 ** o)); q = Image.fromarray((g.random((max(2, H // n + 2), max(2, int(W / (n * sx)) + 2))) * 255).astype('u1')).resize((W, H), Image.BICUBIC); a += np.asarray(q).astype(np.float32) / 255 * k; t += k; k *= .55
    return a / t
hz = H * .66; ceu = np.clip(yy / hz, 0, 1)[..., None]; n = nuvem(460, 3, 2.4)[..., None]; n2 = nuvem(200, 5, 3.)[..., None]
im = np.array([20, 9, 16]) * (1 - ceu) + np.array([196, 66, 22]) * ceu ** 2.6 * (.45 + .95 * n) + np.array([255, 170, 70]) * np.exp(-((xx - W * .62) / (W * .30)) ** 2 - ((yy - hz) / (H * .20)) ** 2)[..., None] * .85; im *= (.72 + .5 * n2)
serra = hz - 34 - 60 * nuvem(240, 8, 1.)[int(H * .3)] - 34 * np.abs(np.sin(np.arange(W) / 170.)) ; m = (yy > serra[None, :])[..., None] & (yy < hz + 4)[..., None]; im = np.where(m, np.array([34, 13, 14]) + 18 * n, im)
ch = np.clip((yy - hz) / (H - hz), 0, 1)[..., None]; racha = np.abs(nuvem(150, 21, 2.2) - .5)[..., None]; brasa = np.exp(-(racha / .010) ** 1.2) * (.25 + .75 * ch); solo = np.array([30, 15, 15]) * (1.3 - .6 * ch) * (.6 + .8 * n2) + np.array([255, 110, 24]) * brasa * .75; im = np.where((yy >= hz)[..., None], solo, im)
tela = Image.fromarray(np.clip(im, 0, 255).astype('u1')).convert('RGBA').filter(ImageFilter.GaussianBlur(1.6))
f = Image.open(foto).convert('RGBA'); f = f.crop(f.getbbox()); h = int(H * .95); w = int(f.width * h / f.height); f = f.resize((w, h), Image.LANCZOS); x, y = int(W * .54 - w / 2), int(H * .985 - h)
# sombra no chão e clarão dos cascos
s = Image.new('L', (W, H)); ImageDraw.Draw(s).ellipse((x + w * .12, H * .90, x + w * .88, H * 1.0), fill=210); tela.alpha_composite(Image.merge('RGBA', [Image.new('L', (W, H), 6)] * 3 + [s.filter(ImageFilter.GaussianBlur(26))]))
# rastro de fogo para trás (a montaria corre para a esquerda)
def brilho(pts, raio, cor, forca):
    c = Image.new('L', (W, H)); d = ImageDraw.Draw(c)
    for px, py, q in pts: d.ellipse((px - q * 2.4, py - q, px + q * 2.4, py + q), fill=255)
    a = np.asarray(c.filter(ImageFilter.GaussianBlur(raio))).astype(np.float32) / 255 * forca; return a[..., None] * np.array(cor)
luz = np.zeros((H, W, 3), np.float32); tr = [(x + w * .55 + i * 34 + r.normal(0, 10), H * .93 - abs(r.normal(0, 1)) * (8 + i * 2.1), 9 - i * .22) for i in range(36)]; luz += brilho(tr, 16, [255, 104, 24], .9) + brilho(tr, 34, [255, 130, 40], .8)
b = np.asarray(tela.convert('RGB')).astype(np.float32); tela = Image.fromarray(np.clip(b + luz, 0, 255).astype('u1')).convert('RGBA'); tela.alpha_composite(f, (x, y))
# fagulhas no vento
fg = Image.new('RGB', (W, H)); d = ImageDraw.Draw(fg)
for i in range(190): px, py = r.random() * W, H * (.06 + .9 * r.random() ** .8); q = r.random() ** 3 * 5 + 1.1; c = [(255, 120, 30), (255, 180, 80), (255, 90, 20)][i % 3]; L = q * (3 + 5 * r.random()); d.line((px, py, px + L, py - L * .32), fill=c, width=max(1, int(q)))
e = np.asarray(fg).astype(np.float32); e2 = np.asarray(fg.filter(ImageFilter.GaussianBlur(7))).astype(np.float32) * 1.7; a = np.asarray(tela.convert('RGB')).astype(np.float32) + e * .85 + e2; v = 1 - np.clip((np.hypot((xx - W * .52) / (W * .64), (yy - H * .52) / (H * .74)) - .55) / .6, 0, 1) ** 1.4 * .72
Image.fromarray(np.clip(a * v[..., None] * 1.06, 0, 255).astype('u1')).resize((960, 540), Image.LANCZOS).save(saida, quality=85, method=6)
