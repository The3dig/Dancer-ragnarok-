#!/usr/bin/env python3
"""Ícone do botão "Trocar de personagem" (27/12): dois heróis do jogo no quadro azul dos outros botões, com as setas de ouro de troca.
   Usa as fotos que o jogo já tem (3d/arte/formas/<herói>/03_foto.webp). python3 scripts/icone_trocar.py"""
import math, os
from PIL import Image, ImageChops, ImageDraw, ImageFilter
R = os.path.join(os.path.dirname(__file__), '..', '3d', 'arte'); N = 512
base = Image.open(os.path.join(R, 'ui', 'btn_mais.webp')).convert('RGB').resize((N, N), Image.LANCZOS); f = N / 384
c = lambda *v: tuple(int(x * f) for x in v)
# o mesmo fundo do ícone de Evoluções: a faixa lisa do quadro azul, sem as três barras
liso = base.crop(c(36, 14, 348, 52)).resize(c(324, 324), Image.LANCZOS).filter(ImageFilter.GaussianBlur(24 * f)); fundo = base.copy(); fundo.paste(liso, c(30, 30))
borda = Image.new('L', (N, N), 0); ImageDraw.Draw(borda).rectangle(c(20, 20, 364, 364), fill=255); fundo = Image.composite(fundo.filter(ImageFilter.GaussianBlur(10 * f)), base, borda.filter(ImageFilter.GaussianBlur(5 * f)))
im = fundo.convert('RGBA')

def junta(im, cam, luz=None, forca=.6):
    a = cam.split()[3]; s = Image.new('RGBA', (N, N), (0, 0, 0, 0)); s.putalpha(ImageChops.offset(a.filter(ImageFilter.GaussianBlur(7)), 0, 6).point(lambda v: int(v * .75)))
    if luz: h = Image.new('RGBA', (N, N), luz + (0,)); h.putalpha(a.filter(ImageFilter.GaussianBlur(16)).point(lambda v: int(v * forca))); im = Image.alpha_composite(im, h)
    return Image.alpha_composite(Image.alpha_composite(im, s), cam)

def busto(h, larg, cx, topo, corte):   # só a cabeça e os ombros, grandes, para ler bem pequeno
    g = Image.open(os.path.join(R, 'formas', h, '03_foto.webp')).convert('RGBA'); b = g.split()[3].point(lambda v: 255 if v > 14 else 0).getbbox(); g = g.crop(b); g = g.crop((int(g.width * corte[0]), 0, int(g.width * corte[1]), int(g.height * corte[2])))
    k = larg / g.width; g = g.resize((int(g.width * k), int(g.height * k)), Image.LANCZOS); a = g.split()[3]; m = Image.new('L', g.size, 255); d = ImageDraw.Draw(m); l = Image.new('L', g.size, 255); e = ImageDraw.Draw(l)
    for y in range(int(g.height * .74), g.height): d.line((0, y, g.width, y), fill=int(255 * (g.height - y) / (g.height * .26)))
    for x in range(24): e.line((x, 0, x, g.height), fill=int(255 * x / 24)); e.line((g.width - 1 - x, 0, g.width - 1 - x, g.height), fill=int(255 * x / 24))
    g.putalpha(ImageChops.multiply(a, ImageChops.multiply(m, l))); cam = Image.new('RGBA', (N, N), (0, 0, 0, 0)); cam.paste(g, (int(cx - g.width / 2), topo), g); return cam

im = junta(im, busto('kravenox', 300, N * .315, 116, (.10, .90, .64)), (255, 90, 40)); im = junta(im, busto('lyra', 236, N * .70, 112, (.08, .84, .58)), (150, 210, 255))

def seta(a0, a1):   # arco com ponta, dourado, com claro em cima e escuro embaixo
    m = Image.new('L', (N, N), 0); d = ImageDraw.Draw(m); rx, ry, g = N * .405, N * .405, N * .078; P = lambda a, r: (N / 2 + (rx + r) * math.cos(a), N / 2 + (ry + r) * math.sin(a)); n = 60
    L = [a0 + (a1 - a0) * i / n for i in range(n + 1)]; w = lambda i: g / 2 * (.35 + .65 * min(1, i / 22)); d.polygon([P(a, w(i)) for i, a in enumerate(L)] + [P(a, -w(i)) for i, a in reversed(list(enumerate(L)))], fill=255)
    s = 1 if a1 > a0 else -1; d.polygon([P(a1, g * 1.25), P(a1, -g * 1.25), P(a1 + s * .30, 0)], fill=255); m = m.filter(ImageFilter.GaussianBlur(1.2))
    cor = Image.new('RGB', (N, N)); D = ImageDraw.Draw(cor)
    for y in range(N): t = (y % (N // 2)) / (N / 2); D.line((0, y, N, y), fill=(int(255 - 70 * t), int(214 - 92 * t), int(110 - 78 * t)))
    dentro = m.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(3)); luz = ImageChops.subtract(m, ImageChops.offset(m.filter(ImageFilter.GaussianBlur(3)), 3, 6)); esc = ImageChops.subtract(m, dentro)
    cor = Image.composite(Image.new('RGB', (N, N), (92, 48, 10)), cor, esc.point(lambda v: int(v * .85))); cor = Image.composite(Image.new('RGB', (N, N), (255, 246, 196)), cor, luz.point(lambda v: int(v * .7))); cor = cor.convert('RGBA'); cor.putalpha(m); return cor
r = math.radians; im = junta(im, seta(r(205), r(318)), (255, 190, 80), .35); im = junta(im, seta(r(25), r(138)), (255, 190, 80), .35)
im = Image.composite(im.convert('RGB'), base, borda.filter(ImageFilter.GaussianBlur(2 * f)).point(lambda v: 255 if v > 90 else int(v * 2.6)))
s = os.path.join(R, 'ui', 'btn_heroi.webp'); im.resize((128, 128), Image.LANCZOS).save(s, quality=90, method=6); im.save('/tmp/btn_heroi.png'); print(s, os.path.getsize(s))
