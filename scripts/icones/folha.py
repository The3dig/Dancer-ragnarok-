"""Folha de prova: python3 scripts/icones/folha.py saida.jpg colunas lado arquivo1 arquivo2 ..."""
import sys, os
from PIL import Image, ImageDraw, ImageFont
s, c, t = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); L = sys.argv[4:]; f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11)
o = Image.new('RGB', (c * t, -(-len(L) // c) * (t + 14)), (30, 25, 42)); d = ImageDraw.Draw(o)
for k, a in enumerate(L):
    x, y = k % c * t, k // c * (t + 14); i = Image.open(a).convert('RGBA').resize((t - 8, t - 8), Image.LANCZOS); o.paste(i, (x + 4, y + 2), i); d.text((x + 4, y + t - 4), os.path.basename(a)[:-5][:t // 7], fill=(225, 215, 195), font=f)
o.save(s, quality=88)
