#!/usr/bin/env python3
"""📸 Fotos dos chefes da janela MVP (01/01/2027).
Entra: pasta com um PNG sem fundo de cada chefe (<tipo>.png, 1024x1024), tirado pelo fotoChefe() do chefes.js dentro do jogo aberto.
Sai em 3d/arte/chefes/: <tipo>.webp (corpo inteiro, sem fundo, para o palco da janela) e <tipo>_r.webp (rosto, com fundo, para a lista).
  python3 scripts/retratos/chefes.py /pasta/dos/png [tipo ...]
Foto nova de um chefe que já tem: gravar com NOME NOVO e pôr o nome no terceiro lugar da linha dele no FOTOS do 3d/mvp.js
(o celular guarda a imagem antiga pelo nome).
"""
import os, sys
from PIL import Image, ImageDraw, ImageFilter
SAIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '3d', 'arte', 'chefes')
# tipo: (centro x, centro y, lado do recorte do rosto, cor do fundo). As mesmas cores estão no FOTOS do 3d/mvp.js
T = {
    'tmSentinela': (.50, .22, .42, '6a52c0'), 'tmFuturo': (.43, .28, .46, '8a3a44'), 'tmArauto': (.49, .24, .50, '4f3aa8'), 'tmOndas': (.43, .27, .52, '1f7f8c'), 'tmCeifador': (.50, .24, .50, '7a2a58'),
    'tmReipedra': (.46, .24, .50, '7c7448'), 'tmPrimeirorei': (.50, .22, .42, 'a8782a'), 'tmOssos': (.49, .22, .44, '8a7a5a'), 'tmMao': (.50, .42, .90, '2c2c78'), 'tmAusencia': (.46, .26, .50, '3c4a6a'),
    'larvaMae': (.47, .45, .88, '8a4fd0'), 'raizPetra': (.49, .58, .66, 'b07a34'), 'cristalizado': (.49, .25, .5, '4f6ea8'), 'larvaFogo': (.5, .5, .92, '3f7f8c'),
    'guardiao': (.5, .42, .58, '6a58d8'), 'reiCaranguejo': (.45, .47, .74, '2a93a0'), 'carrasco': (.54, .29, .54, '6c7690'), 'guardiaoBranco': (.59, .35, .54, '2f8a68'),
    'primeiroGuardiao': (.56, .43, .5, '4a62b8'), 'sombraFonte': (.5, .31, .58, '1f93ae'), 'guardiaoBrancoRio': (.57, .34, .54, '2f78c8'), 'kravenox': (.47, .28, .54, '2f9a92'),
    'devorador1': (.42, .44, .66, 'c03a44'), 'vermeColosso': (.5, .21, .44, 'b08440'), 'cataRei': (.55, .29, .56, '8a7ab0'), 'cataGuardiao': (.59, .36, .54, '2f8a4e'),
}
def fundo(n, cor):
    c = tuple(int(cor[i:i + 2], 16) for i in (0, 2, 4)); im = Image.new('RGB', (n, n)); px = im.load()
    for y in range(n):
        for x in range(n):
            d = min(1, (((x / n - .5) ** 2 + (y / n - .42) ** 2) ** .5) / .74); k = (1 - d) ** 1.15; px[x, y] = tuple(int(b * (1 - k) + a * k) for a, b in zip(c, (16, 10, 24)))
    return im
def faz(pasta, t):
    a = Image.open(os.path.join(pasta, t + '.png')).convert('RGBA'); n = a.width; cx, cy, s, cor = T[t]
    a.resize((640, 640), Image.LANCZOS).save(os.path.join(SAIDA, t + '.webp'), quality=84, method=6)
    m = int(n * s); x, y = int(n * cx - m / 2), int(n * cy - m / 2); r = Image.new('RGBA', (m, m)); r.paste(a.crop((x, y, x + m, y + m)), (0, 0)); r = r.resize((384, 384), Image.LANCZOS)
    f = fundo(384, cor); so = Image.new('RGBA', (384, 384)); so.putalpha(r.getchannel('A').filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * .6))); f.paste((6, 3, 10), (4, 7), so); f.paste(r, (0, 0), r)
    f.resize((192, 192), Image.LANCZOS).save(os.path.join(SAIDA, t + '_r.webp'), quality=88, method=6)
os.makedirs(SAIDA, exist_ok=True)
for t in sys.argv[2:] or T: faz(sys.argv[1], t); print(t, os.path.getsize(os.path.join(SAIDA, t + '.webp')) // 1024, 'KB +', os.path.getsize(os.path.join(SAIDA, t + '_r.webp')) // 1024, 'KB')
