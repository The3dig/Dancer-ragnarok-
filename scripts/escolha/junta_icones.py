# Junta os 20 ícones de habilidade de cada herói numa folha só (5 x 4, na ordem da tela): 6 arquivos em vez de 120.
# uso: junta_icones.py saida.webp icone1.webp ... icone20.webp   (os ícones do jogo não são alterados)
import sys
from PIL import Image
L = 160; saida, *ic = sys.argv[1:]; f = Image.new('RGBA', (L * 5, L * 4))
for i, a in enumerate(ic): f.paste(Image.open(a).convert('RGBA').resize((L, L), Image.LANCZOS), (i % 5 * L, i // 5 * L))
f.save(saida, quality=90, method=6)
