"""Moldura e selo dos ícones de habilidade: python3 scripts/icones/moldura.py pasta_revelada tipos.json saida [lado]
tipos.json = { "id do arquivo": "tipo" }. Ativas: quadrado de canto redondo, borda na cor do tipo e o selo da função. Passivas: redondas, sem selo."""
import sys, os, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
ent, tip, sai = sys.argv[1:4]; L = int(sys.argv[4]) if len(sys.argv) > 4 else 160; T = json.load(open(tip)); os.makedirs(sai, exist_ok=True); K = 4; N = L * K
COR = dict(strike=(226, 78, 58), charge=(226, 78, 58), bolt=(244, 146, 52), blast=(246, 196, 72), nova=(232, 120, 220), drain=(206, 40, 78), heal=(92, 220, 122), buff=(92, 172, 246), step=(166, 118, 248), res=(255, 236, 178), passiva=(168, 166, 184))
def simb(d, t, x, y, r, c):   # o desenho branco do selo, em volta de (x, y)
    P = lambda *a: [(x + r * a[i], y + r * a[i + 1]) for i in range(0, len(a), 2)]; w = int(r * .26)
    if t in ('strike', 'charge'): d.line(P(-.42, .42, .5, -.5), fill=c, width=int(r * .24)); d.polygon(P(.36, -.62, .66, -.66, .62, -.36), fill=c); d.line(P(-.62, .02, -.02, .62), fill=c, width=int(r * .2)); d.line(P(-.62, .62, -.42, .42), fill=c, width=int(r * .26))
    elif t == 'bolt': d.line(P(-.62, 0, .3, 0), fill=c, width=int(r * .26)); d.polygon(P(.08, -.5, .72, 0, .08, .5), fill=c)
    elif t == 'blast':
        pts = []
        for i in range(16): a = i * math.pi / 8 - math.pi / 2; q = .78 if i % 2 == 0 else .34; pts.append((x + r * q * math.cos(a), y + r * q * math.sin(a)))
        d.polygon(pts, fill=c)
    elif t == 'nova': d.ellipse(P(-.7, -.7, .7, .7), outline=c, width=int(r * .2)); d.ellipse(P(-.24, -.24, .24, .24), fill=c)
    elif t == 'drain': d.polygon(P(0, -.76, .44, .1, -.44, .1), fill=c); d.ellipse(P(-.47, -.22, .47, .72), fill=c)
    elif t == 'heal': d.rectangle(P(-.2, -.66, .2, .66), fill=c); d.rectangle(P(-.66, -.2, .66, .2), fill=c)
    elif t == 'buff':
        for o in (-.32, .26): d.line(P(-.56, o + .3, 0, o - .26, .56, o + .3), fill=c, width=int(r * .24), joint='curve')
    elif t == 'step':
        for o in (-.34, .24): d.line(P(o - .22, -.56, o + .34, 0, o - .22, .56), fill=c, width=int(r * .24), joint='curve')
    elif t == 'res': d.ellipse(P(-.3, -.8, .3, -.14), outline=c, width=int(r * .18)); d.rectangle(P(-.1, -.16, .1, .78), fill=c); d.rectangle(P(-.46, .04, .46, .24), fill=c)
def forma(t, f=0):
    m = Image.new('L', (N, N), 0); d = ImageDraw.Draw(m); a = f * K
    d.ellipse((a, a, N - 1 - a, N - 1 - a), fill=255) if t == 'passiva' else d.rounded_rectangle((a, a, N - 1 - a, N - 1 - a), int(N * .2) - a // 2, fill=255); return m
for i, t in T.items():
    p = f'{ent}/{i}.webp'
    if not os.path.exists(p): print('sem', i); continue
    im = Image.open(p).convert('RGB').resize((N, N), Image.LANCZOS); cor = np.array(COR.get(t, COR['passiva']), float); o = Image.new('RGBA', (N, N), (0, 0, 0, 0)); F0 = forma(t); F1 = forma(t, L * .026); F2 = forma(t, L * .046)
    y, x = np.mgrid[0:N, 0:N]; g = .62 + .55 * (1 - (x + y) / (2 * N)); g += .35 * np.exp(-((x - y * .9 - N * .02) / (N * .07)) ** 2) * (y < N * .5); met = np.clip(cor * .8 * g[..., None] + 26 * g[..., None], 0, 255).astype(np.uint8)
    o.paste(Image.new('RGB', (N, N), (8, 6, 12)), (0, 0), F0); o.paste(Image.fromarray(met), (0, 0), F1); o.paste(Image.new('RGB', (N, N), (8, 6, 12)), (0, 0), F2); F3 = forma(t, L * .054); o.paste(im, (0, 0), F3)
    s = ImageChops.subtract(F3, F3.filter(ImageFilter.GaussianBlur(N * .035))); o.paste(Image.new('RGB', (N, N), (4, 3, 8)), (0, 0), s.point(lambda v: min(255, int(v * 1.5))))
    if t != 'passiva':
        d = ImageDraw.Draw(o); r = N * .178; cx = cy = N - r - N * .012; d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(8, 6, 12, 255)); r2 = r * .90; esc = tuple(int(v * .34) for v in cor); d.ellipse((cx - r2, cy - r2, cx + r2, cy + r2), fill=esc + (255,), outline=tuple(int(v) for v in cor) + (255,), width=int(N * .016)); simb(d, t, cx, cy, r2 * .74, (255, 250, 240, 255))
    o.resize((L, L), Image.LANCZOS).save(f'{sai}/{i}.webp', quality=90, method=6)
print(len(T), 'com moldura')
