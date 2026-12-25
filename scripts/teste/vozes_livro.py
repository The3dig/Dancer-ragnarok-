"""Confere se cada frase entre aspas (ou em caixa alta) de 3d/vozes.js está mesmo no livro II.
  cd /home/user/kravenox && git show origin/livros-originais:livro/livro-2-o-reino-da-escolha.md > /tmp/l2.md ; python3 scripts/teste/vozes_livro.py /tmp/l2.md"""
import re, sys
L = open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/l2.md', encoding='utf8').read(); S = open('3d/vozes.js', encoding='utf8').read(); S = S[S.index('const VOZ = {'):S.index('const PREMIO')]
lim = lambda t: re.sub(r'\s+', ' ', re.sub(r'[*_—–"“”]|<[^>]+>', ' ', t)).strip().lower()
A = lim(L); ruim = []; n = 0
for q in re.findall(r'"([^"]+)"', S.replace("\\'", "'")):
    for f in re.split(r'(?<=[.?!])\s+', re.sub(r'<[^>]+>', ' ', q)):
        f = lim(f).strip(' .,;:'); n += 1
        if len(f) > 3 and f not in A: ruim.append(f)
for f in re.findall(r'[A-ZÁÉÍÓÚÂÊÔÃÕÇ][A-ZÁÉÍÓÚÂÊÔÃÕÇ ,]{9,}', S):
    n += 1
    if lim(f).strip(' .,') not in A: ruim.append(f)
print(n, 'frases;', 'todas no livro' if not ruim else 'FORA DO LIVRO:'); [print('  -', r) for r in ruim]
