"""Acaba o retrato de um NPC (chamado por retratos_npc.js) ou converte uma figura do kit.
  python3 scripts/retratos_npc.py foto.raw larg alt saida.webp        foto crua da placa de vídeo
  python3 scripts/retratos_npc.py figura.png saida.webp               figura pronta (kit do Quadros do Cisma)"""
import sys
import numpy as np
from PIL import Image, ImageFilter
W, H = 360, 520


def acaba(im, sai, foto=True):
    """recorta na pessoa, põe na mesma moldura, dá um fio de luz na beirada e faz o pé sumir"""
    k = min(W / im.width, H / im.height) if foto else min(W / im.width * 1.0, 470 / im.height)   # a foto já vem enquadrada; a figura do kit deixa um respiro em cima
    im = im.convert('RGBa').resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert('RGBA'); T = Image.new('RGBA', (W, H)); T.paste(im, ((W - im.width) // 2, H - im.height)); a = np.asarray(T, np.float32) / 255; al = a[..., 3:]
    y = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]; some = np.clip((1 - y) / .16, 0, 1); some = some * some * (3 - 2 * some); lado = np.linspace(-1, 1, W, dtype=np.float32)[None, :, None]; beira = np.clip((1 - np.abs(lado)) / .10, 0, 1); fora = np.where(al > 0, 1, 0); cor = a[..., :3]
    b = np.asarray(Image.fromarray((al[..., 0] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)), np.float32)[..., None] / 255; fio = np.clip(al - b, 0, 1) * 1.5; cor = np.clip(cor * 1.04 + fio * np.array([.55, .46, .34]), 0, 1)
    Image.fromarray((np.dstack([cor, al * some * beira]) * 255).astype(np.uint8), 'RGBA').save(sai, 'WEBP', quality=86, alpha_quality=90, method=6)


if __name__ == '__main__':
    if len(sys.argv) == 5:
        w, h = int(sys.argv[2]), int(sys.argv[3]); px = np.frombuffer(open(sys.argv[1], 'rb').read(), np.uint8).reshape(h, w, 4)[::-1]; acaba(Image.fromarray(px, 'RGBA'), sys.argv[4])
    else:
        acaba(Image.open(sys.argv[1]).convert('RGBA'), sys.argv[2], False)
