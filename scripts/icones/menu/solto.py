#!/usr/bin/env python3
"""Ícone de item da mochila: a peça sozinha, fundo transparente, enchendo o quadro, com um fio escuro em volta e um clarão leve da cor dela (igual aos equipamentos).
   python3 solto.py /tmp/e red red_g ...    grava 3d/arte/icones/<id>.webp (128 px), ou em SAIDA=pasta"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
P, S = sys.argv[1], os.environ.get('SAIDA') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '3d', 'arte', 'icones'); N = 384; os.makedirs(S, exist_ok=True)
def muda(a, n): p = np.dstack([a[..., :3] * a[..., 3:], a[..., 3]]); r = np.dstack([np.asarray(Image.fromarray(p[..., k]).resize(n, Image.LANCZOS)) for k in range(4)]); q = np.clip(r[..., 3:], 0, 1); return np.dstack([np.where(q > .003, r[..., :3] / np.maximum(q, 1e-4), 0), q])
def nitido(a, raio, f): w = nd.gaussian_filter(a[..., 3], raio) + 1e-4; b = np.dstack([nd.gaussian_filter(a[..., k] * a[..., 3], raio) / w for k in range(3)]); return np.dstack([np.clip(a[..., :3] + (a[..., :3] - b) * f, 0, 1), a[..., 3]])
for n in sys.argv[2:]:
    im = Image.open(f'{P}/{n}.png'); a = np.asarray(im).astype(np.float32); a = a / (65535 if a.max() > 255 else 255); ys, xs = np.nonzero(a[..., 3] > .05); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; e = .90 * N / max(a.shape[:2]); a = muda(a, (max(1, round(a.shape[1] * e)), max(1, round(a.shape[0] * e))))
    q = np.zeros((N, N, 4), np.float32); y, x = (N - a.shape[0]) // 2, (N - a.shape[1]) // 2; q[y:y + a.shape[0], x:x + a.shape[1]] = a; a = q; g = (a[..., :3] @ np.array((.3, .59, .11), np.float32))[..., None]; a[..., :3] = np.clip(g + (a[..., :3] - g) * 1.16, 0, 1) ** 1.10; al = a[..., 3]; m = al > .5
    c = a[..., :3][m].mean(0) if m.any() else np.ones(3); c = np.clip(c / max(c.max(), .05), 0, 1); c = np.clip(c.mean() + (c - c.mean()) * 1.5, .15, 1); cl = np.clip(nd.gaussian_filter(nd.grey_dilation(al, 9), 11), 0, 1) * .34; fio = np.clip(nd.gaussian_filter(nd.grey_dilation(al, 7), 1.7), 0, 1) * .86
    cor, alfa = np.tile(c, (N, N, 1)).astype(np.float32), cl
    for k, f in (((np.array((.02, .02, .04), np.float32)), fio), (a[..., :3], al)): na = f + alfa * (1 - f); cor = (k * f[..., None] + cor * (alfa * (1 - f))[..., None]) / np.maximum(na, 1e-4)[..., None]; alfa = na
    r = np.dstack([cor, alfa]); Image.fromarray((np.clip(r, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(f'{P}/{n}_384.png'); z = nitido(muda(nitido(r, 4, .30), (128, 128)), .7, .30); Image.fromarray((np.clip(z, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(f'{S}/{n}.webp', quality=90, method=6)
