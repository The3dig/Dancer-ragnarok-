"""Monta retratos de carta com as esculturas e os fundos pintados do Quadros do Cisma (The3dig/kravenox-jogo-casual).
  python3 scripts/retratos_casual.py /home/user/the3dig/kravenox-jogo-casual [saida]
Grava 480x720 em 3d/arte/cartas/<nome>_esc2.webp; quem usa cada um está em RETRATO_ARQ (3d/icones.js)."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
W, H = 480, 720
SUF = '_esc2'   # mudou a pintura? nome novo, porque o celular guarda a imagem antiga pelo nome (e trocar em RETRATO_ARQ, 3d/icones.js)
# nome da carta: (escultura, fundo, tamanho em relação à largura, x do centro, y do pé (1 = base), cor da luz atrás, vira)
R = {
    'fd_rei': ('reivazio', 'mundo-09', 1.42, .50, 1.20, (150, 90, 255), 0), 'fd_gigante': ('gigante', 'mundo-04', 1.30, .50, 1.02, (255, 130, 50), 0), 'guardiao': ('semrosto', 'mundo-05', 1.45, .50, 1.18, (170, 110, 255), 0),
    'sentinela': ('sentinela', 'mundo-09', 1.36, .50, 1.14, (140, 100, 255), 0), 'fd_sentinela': ('sentinela', 'mundo-03', 1.40, .50, 1.16, (90, 130, 255), 1), 'raizNegra': ('raiz', 'mundo-02', 1.28, .50, .93, (255, 70, 50), 0),
    'verme': ('verme', 'mundo-17', 1.02, .50, .93, (190, 220, 90), 0), 'larva': ('larva', 'mundo-17', 1.60, .24, .84, (190, 130, 255), 0), 'larvaMae': ('larvamae', 'mundo-05', 1.72, .20, .86, (200, 100, 255), 0), 'esfera': ('fragmento', 'mundo-11', 1.05, .50, .80, (110, 240, 230), 0),
    'pompom': ('larva', 'mundo-19', 1.46, .27, .84, (200, 150, 255), 0), 'zunzum': ('eco', 'mundo-06', 1.10, .50, 1.02, (150, 130, 255), 0), 'fungolino': ('raiz', 'mundo-19', 1.28, .50, .93, (255, 120, 70), 1),
    'vermeDentes': ('verme', 'mundo-04', 1.02, .50, .93, (255, 170, 80), 1), 'esferica': ('esfera', 'mundo-10', 1.10, .50, .90, (190, 110, 255), 0), 'servoPrimeiro': ('servo', 'mundo-07', 1.14, .45, .80, (170, 220, 255), 0),
    'devorador1': ('devorador', 'mundo-04', 1.30, .50, .90, (255, 50, 50), 0),
    'cap_caos': ('caos', 'mundo-10', 1.12, .50, 1.03, (200, 110, 255), 0), 'cap_cprisao_chefe': ('primeiro', 'mundo-09', 1.34, .50, 1.00, (255, 70, 90), 0),
    'ecoCinza': ('eco', 'mundo-04', 1.10, .50, 1.02, (255, 130, 60), 0), 'fd_eco_sino': ('eco', 'mundo-03', 1.12, .50, 1.03, (100, 130, 255), 1),
}


def monta(base, fig, fundo, k, cx, pe, luz, vira):
    B = Image.open(f'{base}/fundos/{fundo}.jpg').convert('RGB'); e = max(W / B.width, H / B.height) * 1.06; B = B.resize((round(B.width * e), round(B.height * e)), Image.LANCZOS); x0, y0 = (B.width - W) // 2, int((B.height - H) * .35); B = B.crop((x0, y0, x0 + W, y0 + H))
    b = np.asarray(B.filter(ImageFilter.GaussianBlur(2.2)), np.float32) / 255; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    F = Image.open(f'{base}/arte/{fig}.png').convert('RGBA'); F = F.transpose(Image.FLIP_LEFT_RIGHT) if vira else F; w = round(W * k); h = round(F.height * w / F.width)
    if h > H * 1.24: h = round(H * 1.24); w = round(F.width * h / F.height)
    F = F.resize((w, h), Image.LANCZOS); T = Image.new('RGBA', (W, H)); T.paste(F, (round(W * cx - w / 2), round(H * pe - h)), F); f = np.asarray(T, np.float32) / 255; al = f[..., 3:]; cor = np.array(luz, np.float32) / 255
    borra = lambda a, r: np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
    halo = borra(al[..., 0], 46)[..., None]; perto = borra(al[..., 0], 12)[..., None]; centro = np.exp(-(((xx - W * .5) / 250) ** 2 + ((yy - H * .42) / 300) ** 2))[..., None]
    b = b * .62 + cor * (halo * .42 + centro * .16); b *= 1 - .35 * (1 - al) * perto * 0; sombra = np.exp(-(((xx - W * cx) / (W * .42)) ** 2 + ((yy - H * min(pe, .985)) / 26) ** 2))[..., None]; b *= 1 - .7 * sombra
    rgb = f[..., :3] * (0.94 + .22 * np.clip(1 - yy / H, 0, 1)[..., None]); aro = np.clip(perto - borra(al[..., 0], 3)[..., None] * .0, 0, 1); beira = np.clip(al - borra(al[..., 0], 5)[..., None], 0, 1) * 1.5; rgb = rgb + cor * beira * .55
    q = b * (1 - al) + rgb * al; pe_ = np.clip((yy - H * .80) / (H * .20), 0, 1)[..., None]; q *= 1 - .62 * pe_ ** 1.4; v = np.clip(np.hypot((xx - W / 2) / (W * .74), (yy - H / 2) / (H * .70)), 0, 2)[..., None]; q *= 1 - .55 * np.clip(v - .62, 0, 1)
    return Image.fromarray((np.clip(q, 0, 1) * 255 + .5).astype(np.uint8))


if __name__ == '__main__':
    base = os.path.join(sys.argv[1], 'godot/assets'); sai = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../3d/arte/cartas')
    SO = sys.argv[3:]   # só alguns nomes
    for n, a in R.items(): (not SO or n in SO) and monta(base, *a).save(os.path.join(sai, n + SUF + '.webp'), quality=84, method=6)
    print(len(R), 'retratos')
