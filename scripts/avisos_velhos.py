"""Passa os avisos antigos de 3d/avisos.js para 3d/avisos_antigos.js (só é baixado quando a pessoa pede "Mais antigas").
Quem chama é o publicar.sh: quando a lista passa de 40, ficam os 24 mais novos."""
import os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../3d/'); f = open(R + 'avisos.js', encoding='utf8').read(); L = f.split('\n'); a = next(i for i, l in enumerate(L) if 'const NOVIDADES = [' in l); b = next(i for i in range(a, len(L)) if L[i].strip() == '];'); itens = [i for i in range(a + 1, b) if re.match(r"\s*\{ id: 'n\d+'", L[i])]
if len(itens) > 40:
    corte = itens[24]; velhos = L[corte:b]; g = R + 'avisos_antigos.js'; antes = open(g, encoding='utf8').read().split('\n') if os.path.exists(g) else ["/* avisos antigos (scripts/avisos_velhos.py). O avisos.js baixa este arquivo só quando alguém toca em \"Mais antigas\" */", 'window.AVISOS_ANTIGOS = [', '];']
    k = next(i for i, l in enumerate(antes) if 'AVISOS_ANTIGOS = [' in l); open(g, 'w', encoding='utf8').write('\n'.join(antes[:k + 1] + velhos + antes[k + 1:])); open(R + 'avisos.js', 'w', encoding='utf8').write('\n'.join(L[:corte] + L[b:])); print('avisos antigos:', len([l for l in velhos if "id: 'n" in l]))
