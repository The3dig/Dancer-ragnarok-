#!/usr/bin/env python3
"""Ícone do botão Evoluções, um por herói com corpo em 3D: a última forma dele no quadro azul dos outros botões (24/12).
   python3 scripts/icone_evolucoes.py kravenox thornox"""
import os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops
R = os.path.join(os.path.dirname(__file__), '..', '3d', 'arte')
N = 128 * 3
base = Image.open(os.path.join(R, 'ui', 'btn_mais.webp')).convert('RGB').resize((N, N), Image.LANCZOS)
# fundo do próprio padrão: apaga as barras do meio copiando a faixa lisa de cima, com degradê
liso = base.crop((36, 14, N - 36, 52)).resize((N - 60, N - 60), Image.LANCZOS).filter(ImageFilter.GaussianBlur(24)); m = Image.new('L', (N - 60, N - 60), 255); m = m.filter(ImageFilter.GaussianBlur(3))
fundo = base.copy(); fundo.paste(liso, (30, 30)); borda = Image.new('L', (N, N), 0); ImageDraw.Draw(borda).rectangle((20, 20, N - 20, N - 20), fill=255); fundo = Image.composite(fundo.filter(ImageFilter.GaussianBlur(10)), base, borda.filter(ImageFilter.GaussianBlur(5)))
for heroi in sys.argv[1:]:
    cor = {'kravenox': (255, 120, 40), 'thornox': (255, 200, 90), 'erya': (120, 255, 180), 'mae': (255, 190, 160)}.get(heroi, (200, 140, 255))
    f = Image.open(os.path.join(R, 'formas', heroi, '10_foto.webp')).convert('RGBA'); b = f.split()[3].point(lambda v: 255 if v > 14 else 0).getbbox(); f = f.crop(b); l = N * .93; k = l / max(f.size); f = f.resize((int(f.width * k), int(f.height * k)), Image.LANCZOS)
    im = fundo.copy().convert('RGBA'); luz = Image.new('RGBA', (N, N), cor + (0,)); a = Image.new('L', (N, N), 0); d = ImageDraw.Draw(a); d.ellipse((N * .16, N * .14, N * .84, N * .86), fill=150); luz.putalpha(a.filter(ImageFilter.GaussianBlur(N * .13))); im = Image.alpha_composite(im, luz)
    cam = Image.new('RGBA', (N, N), (0, 0, 0, 0)); p = ((N - f.width) // 2, int(N * .955 - f.height)); cam.paste(f, p, f)
    halo = Image.new('RGBA', (N, N), cor + (0,)); halo.putalpha(cam.split()[3].filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * .55))); som = Image.new('RGBA', (N, N), (0, 0, 0, 0)); som.putalpha(cam.split()[3].filter(ImageFilter.GaussianBlur(5)).point(lambda v: int(v * .7)))
    im = Image.alpha_composite(Image.alpha_composite(Image.alpha_composite(im, halo), ImageChops.offset(som, 0, 5)), cam)
    im = Image.composite(im.convert('RGB'), base, borda.filter(ImageFilter.GaussianBlur(2)).point(lambda v: 255 if v > 90 else int(v * 2.6)))
    s = os.path.join(R, 'ui', f'btn_evolucoes_{heroi}.webp'); im.resize((128, 128), Image.LANCZOS).save(s, quality=88, method=6); print(s, os.path.getsize(s))
