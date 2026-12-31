#!/usr/bin/env python3
"""Ícones dos NPCs que eram quadrados e saíam cortados dentro do círculo da placa (31/12): balança sem os pratos, taça sem as alças.
   Encolhe o desenho para caber inteiro na roda e põe o mesmo aro dourado dos outros dez (tirado de npc/pocao.webp). python3 scripts/icones/npc_redondos.py"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '3d', 'arte'); N = 256
DE = {'pergaminho': ('ui/btn_missoes2', .80), 'balanca': ('ui/ic_balanca', .72), 'trofeu': ('ui/ic_trofeu', .74), 'estrelas': ('ui/btn_evo', .98), 'broto': ('ui/ic_broto', .84), 'caveira': ('ui/ic_caveira', .84), 'poltrona': ('ui/btn_moveis', .84)}
Y, X = np.mgrid[0:N, 0:N]; r = np.hypot(X - N / 2 + .5, Y - N / 2 + .5) / (N / 2)
aro = np.asarray(Image.open(f'{R}/npc/pocao.webp').convert('RGBA').resize((N, N), Image.LANCZOS)).astype(float) / 255; k = np.clip((r - .865) / .02, 0, 1)[..., None] * aro[..., 3:]
for n, (a, t) in DE.items():
    im = Image.open(f'{R}/{a}.webp').convert('RGB'); w = im.width; im = im.crop((w // 26, w // 26, w - w // 26, w - w // 26)); m = int(N * t); d = np.zeros((N, N, 3)); o = (N - m) // 2; p = np.asarray(im.resize((m, m), Image.LANCZOS)).astype(float) / 255
    # o fundo do próprio desenho continua até a beirada: repete a borda e desfoca, sem emenda
    g = np.pad(p, ((o, N - m - o), (o, N - m - o), (0, 0)), mode='edge'); f = np.dstack([nd.gaussian_filter(g[..., c], 9) for c in range(3)]); q = np.maximum(abs(X - N / 2 + .5), abs(Y - N / 2 + .5)) / (m / 2); s = np.clip((q - .84) / .16, 0, 1)[..., None]; d = g * (1 - s) + f * s; d = d * (1 - .35 * np.clip((r - .55) / .35, 0, 1)[..., None])
    c = d * (1 - k) + aro[..., :3] * k; al = np.where(r < .9, 1, aro[..., 3]); z = Image.fromarray((np.dstack([c, al]).clip(0, 1) * 255 + .5).astype(np.uint8), 'RGBA').resize((128, 128), Image.LANCZOS); z.save(f'{R}/npc/{n}.webp', quality=90, method=6); print(n, os.path.getsize(f'{R}/npc/{n}.webp'))
