# capa da novidade das armas e gestos: capaArmas() do atelie.html com o recorte do Kravenox no trono por cima. uso: python3 capa_gestos.py recorte.png
import sys, time, subprocess
sys.path.insert(0, '/tmp/wk')
from f import T
from PIL import Image, ImageFilter
t = T(9103); t.abre('http://localhost:8767/scripts/teste/loja/atelie.html?' + str(time.time())); time.sleep(1.5); t.ate("typeof capaArmas!=='undefined'", 20); t.js('return capaArmas()'); time.sleep(.4); t.foto('capa')
f = Image.open('/tmp/wk/capa.png').convert('RGBA').crop((0, 0, 1440, 810)); g = Image.open(sys.argv[1]).convert('RGBA'); g = g.crop(g.split()[3].point(lambda v: 255 if v > 200 else 0).getbbox()); k = 560 / g.height; g = g.resize((int(g.width * k), 560), Image.LANCZOS)
h = Image.new('RGBA', f.size, (255, 190, 90, 0)); c = Image.new('RGBA', f.size, (0, 0, 0, 0)); c.paste(g, ((1440 - g.width) // 2, 235), g); h.putalpha(c.split()[3].filter(ImageFilter.GaussianBlur(26)).point(lambda v: int(v * .5)))
Image.alpha_composite(Image.alpha_composite(f, h), c).convert('RGB').resize((960, 540), Image.LANCZOS).save(__file__.replace('scripts/teste/loja/capa_gestos.py', '3d/arte/novas/gestos.webp'), quality=84, method=6)
