#!/usr/bin/env python3
"""Ícones das abas Armas e Roupas da mochila (27/12): peças que o jogo já tem, no quadro azul dos outros ícones de aba.
   Usa só arte da casa (3d/arte/icones). python3 scripts/icones_mochila.py"""
import os
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps
R = os.path.join(os.path.dirname(__file__), '..', '3d', 'arte'); N = 512
base = Image.open(os.path.join(R, 'ui', 'btn_mais.webp')).convert('RGB').resize((N, N), Image.LANCZOS); f = N / 384
c = lambda *v: tuple(int(x * f) for x in v)
# o mesmo fundo do botão Trocar de personagem (icone_trocar.py): a faixa lisa do quadro azul, sem as três barras
liso = base.crop(c(36, 14, 348, 52)).resize(c(324, 324), Image.LANCZOS).filter(ImageFilter.GaussianBlur(24 * f)); fundo = base.copy(); fundo.paste(liso, c(30, 30))
borda = Image.new('L', (N, N), 0); ImageDraw.Draw(borda).rectangle(c(20, 20, 364, 364), fill=255)
fundo = Image.composite(fundo.filter(ImageFilter.GaussianBlur(10 * f)), base, borda.filter(ImageFilter.GaussianBlur(5 * f)))

def peca(nome, lado, cx, cy, espelha=False):
    g = Image.open(os.path.join(R, 'icones', nome + '.webp')).convert('RGBA'); g = g.crop(g.split()[3].point(lambda v: 255 if v > 60 else 0).getbbox())
    if espelha: g = ImageOps.mirror(g)
    k = lado / max(g.size); g = g.resize((int(g.width * k), int(g.height * k)), Image.LANCZOS)
    cam = Image.new('RGBA', (N, N), (0, 0, 0, 0)); cam.paste(g, (int(cx * N - g.width / 2), int(cy * N - g.height / 2)), g); return cam

def junta(im, cam, luz, forca=.55):
    a = cam.split()[3]; s = Image.new('RGBA', (N, N), (0, 0, 0, 0)); s.putalpha(ImageChops.offset(a.filter(ImageFilter.GaussianBlur(7)), 0, 7).point(lambda v: int(v * .8)))
    h = Image.new('RGBA', (N, N), luz + (0,)); h.putalpha(a.filter(ImageFilter.GaussianBlur(18)).point(lambda v: int(v * forca)))
    return Image.alpha_composite(Image.alpha_composite(Image.alpha_composite(im, h), s), cam)

def grava(nome, camadas):
    im = fundo.convert('RGBA')
    for cam, luz in camadas: im = junta(im, cam, luz)
    s = os.path.join(R, 'ui', nome + '.webp'); im.convert('RGB').resize((128, 128), Image.LANCZOS).save(s, quality=90, method=6); print(s, os.path.getsize(s))

grava('inv_armas', [(peca('cajado_guardiao', 430, .5, .5, True), (255, 190, 90)), (peca('arma_valdora', 440, .5, .5), (190, 215, 255))])
grava('inv_roupas', [(peca('gibao_couro', 400, .46, .49), (255, 200, 140)), (peca('amuleto', 250, .76, .66), (120, 200, 255))])
