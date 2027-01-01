"""Recebe os ícones esculpidos pela outra conversa (kit-kravenox/equipamentos/512 do kravenox-jogar) e põe no jogo:
   python3 scripts/icones/recebe.py pasta_512 saida [lado]      corta a sobra transparente, enche a casa da mochila e grava em webp"""
import sys, os, glob
from PIL import Image, ImageFilter, ImageChops
COLAR = {'badalo_silencio', 'chave_entre', 'colar_livro_vazio', 'espelho_portador', 'memoria_engolida', 'pingente_porta', 'relicario_sepulcral', 'relogio_estante', 'sino_sem_badalo'} | {h + '20_colar' for h in ('krav', 'thor', 'lyra', 'sera', 'erya', 'mae')}
ent, sai = sys.argv[1:3]; L = int(sys.argv[3]) if len(sys.argv) > 3 else 144; os.makedirs(sai, exist_ok=True); n = 0
for p in sorted(glob.glob(ent + '/*.webp') + glob.glob(ent + '/*.png')):
    a = Image.open(p).convert('RGBA'); m = a.split()[3].point(lambda v: 255 if v > 70 else 0); x0, y0, x1, y1 = m.getbbox() or (0, 0, *a.size); q = max(x1 - x0, y1 - y0) * 1.05; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    if os.path.splitext(os.path.basename(p))[0] in COLAR:   # colar: na mochila manda o pingente, então corta quase toda a corrente (o alto some em degradê)
        y0 = y0 + int((y1 - y0) * .33); mm = m.crop((0, y0, a.width, y1)).getbbox(); x0, x1 = mm[0], mm[2]; q = max(x1 - x0, y1 - y0) * 1.05; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; al = a.split()[3]; g = Image.new('L', a.size, 255); g.paste(0, (0, 0, a.width, y0)); g = g.filter(ImageFilter.GaussianBlur(9)); a.putalpha(ImageChops.multiply(al, g))
    c = Image.new('RGBA', (int(q), int(q)), (0, 0, 0, 0)); c.paste(a, (int(q / 2 - cx), int(q / 2 - cy))); c = c.resize((L, L), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.1, 60, 2)); c.save(f'{sai}/{os.path.splitext(os.path.basename(p))[0]}.webp', quality=88, method=6); n += 1
print(n, 'ícones em', sai)
