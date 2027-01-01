#!/usr/bin/env python3
"""Ícone do botão Gestos (31/12): o Kravenox comemorando, no quadro azul dos outros botões, com duas notas de ouro.
   O recorte do herói sai do próprio jogo (formas.js com o gesto "festejar"). python3 scripts/icone_gestos.py recorte.png"""
import os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '3d', 'arte', 'ui'); N = 512
base = Image.open(os.path.join(R, 'btn_sit.webp')).convert('RGB').resize((N, N), Image.LANCZOS)
dentro = Image.new('L', (N, N), 0); ImageDraw.Draw(dentro).rounded_rectangle((38, 38, N - 38, N - 38), 74, fill=255); dentro = dentro.filter(ImageFilter.GaussianBlur(5))
azul = Image.new('RGB', (N, N)); p = azul.load()
for y in range(N):
    for x in range(N):
        d = min(1, (((x - 256) / 300) ** 2 + ((y - 235) / 300) ** 2) ** .5); p[x, y] = tuple(int(a + (b - a) * d) for a, b in zip((78, 116, 196), (10, 20, 62)))
im = azul.convert('RGBA')
def junta(im, cam, luz=None):
    a = cam.split()[3]; s = Image.new('RGBA', (N, N), (0, 0, 0, 0)); s.putalpha(ImageChops.offset(a.filter(ImageFilter.GaussianBlur(8)), 0, 8).point(lambda v: int(v * .7)))
    if luz: h = Image.new('RGBA', (N, N), luz + (0,)); h.putalpha(a.filter(ImageFilter.GaussianBlur(14)).point(lambda v: int(v * .6))); im = Image.alpha_composite(im, h)
    return Image.alpha_composite(Image.alpha_composite(im, s), cam)
g = Image.open(sys.argv[1]).convert('RGBA'); g = g.crop(g.split()[3].point(lambda v: 255 if v > 20 else 0).getbbox()); k = min(400 / g.width, 400 / g.height); g = g.resize((int(g.width * k), int(g.height * k)), Image.LANCZOS)
c = Image.new('RGBA', (N, N), (0, 0, 0, 0)); c.paste(g, ((N - g.width) // 2, 262 - g.height // 2), g); im = junta(im, c, (140, 200, 255))
def nota(cx, cy, s, dupla):
    m = Image.new('L', (N, N), 0); d = ImageDraw.Draw(m); w = 11 * s
    def um(x, y): d.ellipse((x - 24 * s, y - 17 * s, x + 20 * s, y + 17 * s), fill=255); d.rectangle((x + 20 * s - w, y - 92 * s, x + 20 * s, y), fill=255)
    um(cx, cy)
    if dupla: um(cx + 62 * s, cy - 10 * s); d.polygon([(cx + 9 * s, cy - 98 * s), (cx + 82 * s, cy - 110 * s), (cx + 82 * s, cy - 84 * s), (cx + 9 * s, cy - 72 * s)], fill=255)
    else: d.polygon([(cx + 9 * s, cy - 92 * s), (cx + 50 * s, cy - 54 * s), (cx + 40 * s, cy - 26 * s), (cx + 20 * s, cy - 58 * s)], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(1.4)); cor = Image.new('RGB', (N, N)); D = ImageDraw.Draw(cor)
    for y in range(N): t = min(1, max(0, (y - cy + 110 * s) / (125 * s))); D.line((0, y, N, y), fill=(int(255 - 60 * t), int(222 - 92 * t), int(120 - 84 * t)))
    esc = ImageChops.subtract(m, m.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(2))); cor = Image.composite(Image.new('RGB', (N, N), (96, 50, 10)), cor, esc.point(lambda v: int(v * .8))); cor = cor.convert('RGBA'); cor.putalpha(m); return cor
im = junta(im, nota(92, 420, 1.0, True), (255, 190, 80)); im = junta(im, nota(404, 428, .95, False), (255, 190, 80))
im = Image.composite(im.convert('RGB'), base, dentro); s = os.path.join(R, 'btn_gestos.webp'); im.resize((128, 128), Image.LANCZOS).save(s, quality=90, method=6); im.save('/tmp/wk/btn_gestos.png'); print(s, os.path.getsize(s))
