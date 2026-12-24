"""Capa de 1200x630 que aparece quando o link do jogo é mandado no WhatsApp, Instagram, Discord (marcas og: em 3d/index.html).
   python3 scripts/video/capa.py pasta_dos_quadros tomada quadro [saida]"""
import json, os, subprocess, sys
from PIL import Image, ImageEnhance
AQUI = os.path.dirname(os.path.abspath(__file__)); Q, tom, n = sys.argv[1], sys.argv[2], int(sys.argv[3]); SAI = sys.argv[4] if len(sys.argv) > 4 else os.path.join(AQUI, '../../3d/arte/ui/capa_redes.jpg'); W, H = 1200, 630
os.makedirs('/tmp/video', exist_ok=True); json.dump([['capa', 0, 1, 'capa', 'Reino Quebrado', 'De que lado você vai ficar?']], open('/tmp/video/capa.json', 'w')); subprocess.run(['node', os.path.join(AQUI, 'letreiros.js'), '/tmp/video/capa.json', '/tmp/video/capa', str(W), str(H)], check=True)
im = Image.open(f'{Q}/{tom}/{n:05d}.jpg').convert('RGB'); e = max(W / im.width, H / im.height); im = im.resize((round(im.width * e), round(im.height * e)), Image.LANCZOS); y = int((im.height - H) * .35); im = im.crop(((im.width - W) // 2, y, (im.width - W) // 2 + W, y + H)); im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.08)).enhance(1.08)
L = Image.open('/tmp/video/capa/capa.png').convert('RGBA'); im.paste(L, (0, 0), L); im.save(SAI, quality=88, optimize=True, progressive=True); print(SAI, os.path.getsize(SAI) // 1024, 'KB')
