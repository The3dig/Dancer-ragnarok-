# corta os enfeites das molduras e dos balões (enfeites.js) em 3d/arte/raros/enfeite_<id>.webp. uso: python3 enfeites.py
import sys, time, base64, io, os
sys.path.insert(0, '/tmp/wk')
from f import T
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../3d/arte/raros')
t = T(9103); t.abre('http://localhost:8767/scripts/teste/loja/atelie.html?' + str(time.time())); time.sleep(1.5); t.ate("typeof enfeites!=='undefined'||document.title.startsWith('ERRO')", 20); print(t.js('return document.title'))
r = t.js('return enfeites()', 50); ids, u = r.split('|'); g = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
for i, k in enumerate(ids.split(',')):
    x, y = (i % 7) * 214, i // 7 * 214; g.crop((x, y, x + 214, y + 214)).resize((96, 96), Image.LANCZOS).save(f'{D}/enfeite_{k}.webp', quality=88, method=6)
