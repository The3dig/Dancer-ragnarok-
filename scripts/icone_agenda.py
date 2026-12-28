#!/usr/bin/env python3
"""Ícone do botão "Agenda de eventos" (28/12): um relógio de ouro no quadro azul dos outros botões.
   O aro é o dos selos das cidades (3d/arte/ui/selo_solmira.webp) e o papel é o do livro. python3 scripts/icone_agenda.py"""
import math, os
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont
R = os.path.join(os.path.dirname(__file__), '..', '3d', 'arte', 'ui'); N = 512
base = Image.open(os.path.join(R, 'btn_mais.webp')).convert('RGB').resize((N, N), Image.LANCZOS); f = N / 384
c = lambda *v: tuple(int(x * f) for x in v)
# o quadro azul sem as três barras (igual ao icone_trocar.py)
liso = base.crop(c(36, 14, 348, 52)).resize(c(324, 324), Image.LANCZOS).filter(ImageFilter.GaussianBlur(24 * f)); fundo = base.copy(); fundo.paste(liso, c(30, 30))
borda = Image.new('L', (N, N), 0); ImageDraw.Draw(borda).rectangle(c(20, 20, 364, 364), fill=255); fundo = Image.composite(fundo.filter(ImageFilter.GaussianBlur(10 * f)), base, borda.filter(ImageFilter.GaussianBlur(5 * f)))
im = fundo.convert('RGBA'); D = int(N * .80); o = (N - D) // 2; C = N / 2

def poe(im, cam, luz=None, forca=.6, desce=8):
    a = cam.split()[3]; s = Image.new('RGBA', (N, N), (0, 0, 0, 0)); s.putalpha(ImageChops.offset(a.filter(ImageFilter.GaussianBlur(9)), 0, desce).point(lambda v: int(v * .8)))
    if luz: h = Image.new('RGBA', (N, N), luz + (0,)); h.putalpha(a.filter(ImageFilter.GaussianBlur(20)).point(lambda v: int(v * forca))); im = Image.alpha_composite(im, h)
    return Image.alpha_composite(Image.alpha_composite(im, s), cam)
def camada(m, cor): x = Image.new('RGBA', (N, N), cor + (0,)); x.putalpha(m); return x

# o aro pintado do selo, com o miolo trocado pelo mostrador
selo = Image.open(os.path.join(R, 'selo_solmira.webp')).convert('RGBA'); selo = selo.crop(selo.split()[3].getbbox()).resize((D, D), Image.LANCZOS); aro = Image.new('RGBA', (N, N), (0, 0, 0, 0)); aro.paste(selo, (o, o), selo)
ri = D * .405; miolo = Image.new('L', (N, N), 0); ImageDraw.Draw(miolo).ellipse((C - ri, C - ri, C + ri, C + ri), fill=255); miolo = miolo.filter(ImageFilter.GaussianBlur(1.5))
# mostrador: creme no meio, mais escuro na beira, com o grão do papel do livro
g = Image.radial_gradient('L').resize((int(ri * 2.9),) * 2); rg = Image.new('L', (N, N), 255); rg.paste(g, (int(C - ri * 1.45), int(C - ri * 1.45)))
papel = Image.composite(Image.new('RGB', (N, N), (150, 104, 52)), Image.new('RGB', (N, N), (252, 236, 198)), rg.point(lambda v: min(255, int((v / 255) ** 1.7 * 330))))
livro = Image.open(os.path.join(R, 'btn_tarefas.webp')).convert('L'); w = livro.width; grao = livro.crop((int(w * .28), int(w * .72), int(w * .50), int(w * .84))).resize((N, N), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))
m = sum(i * n for i, n in enumerate(grao.histogram())) / N / N; papel = ImageChops.multiply(papel, Image.merge('RGB', [grao.point(lambda v: max(150, min(255, int(250 + (v - m) * .3))))] * 3)).convert('RGBA'); papel.putalpha(miolo)
im = poe(im, aro, (255, 190, 90), .35); im = Image.alpha_composite(im, papel)
# sombra do aro em cima do mostrador
so = ImageChops.multiply(ImageChops.invert(ImageChops.offset(miolo, 5, 9)).filter(ImageFilter.GaussianBlur(9)), miolo); im = Image.alpha_composite(im, camada(so.point(lambda v: int(v * .62)), (40, 20, 6)))
# marcas das horas: quatro grandes e oito pequenas
mk = Image.new('L', (N, N), 0); d = ImageDraw.Draw(mk)
for h in range(12):
    a = math.radians(h * 30 - 90); grande = h % 3 == 0; r0, r1, l = ri * (.70 if grande else .80), ri * .90, (15 if grande else 7); p = lambda r, s: (C + r * math.cos(a) - s * math.sin(a), C + r * math.sin(a) + s * math.cos(a)); d.polygon([p(r0, l * .45), p(r0, -l * .45), p(r1, -l), p(r1, l)], fill=255)
im = Image.alpha_composite(im, camada(mk.filter(ImageFilter.GaussianBlur(1)), (70, 34, 14)))
def ponteiro(ang, comp, larg, cor, claro):
    m = Image.new('L', (N, N), 0); a = math.radians(ang - 90); p = lambda r, s: (C + r * math.cos(a) - s * math.sin(a), C + r * math.sin(a) + s * math.cos(a))
    ImageDraw.Draw(m).polygon([p(-comp * .20, larg * .5), p(-comp * .20, -larg * .5), p(comp * .62, -larg), p(comp, 0), p(comp * .62, larg)], fill=255); m = m.filter(ImageFilter.GaussianBlur(1.1))
    meio = Image.new('L', (N, N), 0); ImageDraw.Draw(meio).polygon([p(-comp * .20, 0), p(-comp * .20, -larg * .5), p(comp * .62, -larg), p(comp, 0)], fill=255); x = Image.composite(Image.new('RGB', (N, N), claro), Image.new('RGB', (N, N), cor), meio.filter(ImageFilter.GaussianBlur(1.5))).convert('RGBA'); x.putalpha(m); return x
im = poe(im, ponteiro(305, ri * .56, 17, (96, 14, 22), (196, 44, 48)), desce=5); im = poe(im, ponteiro(48, ri * .80, 12, (96, 14, 22), (196, 44, 48)), desce=5)
pino = Image.new('L', (N, N), 0); ImageDraw.Draw(pino).ellipse((C - 21, C - 21, C + 21, C + 21), fill=255); im = poe(im, camada(pino.filter(ImageFilter.GaussianBlur(1)), (214, 150, 52)), desce=4)
br = Image.new('L', (N, N), 0); ImageDraw.Draw(br).ellipse((C - 14, C - 15, C + 3, C + 1), fill=220); im = Image.alpha_composite(im, camada(br.filter(ImageFilter.GaussianBlur(4)), (255, 240, 190)))
im = Image.composite(im.convert('RGB'), base, borda.filter(ImageFilter.GaussianBlur(2 * f)).point(lambda v: 255 if v > 90 else int(v * 2.6)))
s = os.path.join(R, 'btn_agenda.webp'); im.resize((128, 128), Image.LANCZOS).save(s, quality=90, method=6); print(s, os.path.getsize(s))
