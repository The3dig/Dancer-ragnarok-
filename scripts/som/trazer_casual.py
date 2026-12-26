"""Traz as músicas regravadas do Quadros do Cisma (The3dig/kravenox-jogo-casual, site-musicas/) para os mapas de caça do MMO.
São as mesmas composições do RPG do Kravenox, tocadas com orquestra e mais sombrias (trabalho da sessão do jogo casual, 22 e 23/12).

  python3 scripts/som/trazer_casual.py /home/user/the3dig/kravenox-jogo-casual

Copia cada uma como musica/q_<nome>.mp4 (o recheio é AAC igual) e anota laço, título e ganho em 3d/som/musicas.js.
"""
import json, os, shutil, sys
AQUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
# nome lá: (título aqui, onde toca, volume medido em LUFS)
LISTA = {'alem': ('Além das Areias', 'Areias Rubras', -18.4), 'origem': ('A Origem', 'Cratera do Cisma', -18.5), 'floresta': ('Folhas que não Caem', 'Floresta Morta', -18.5), 'vale': ('O Vale Lembra', 'Vale dos Mortos', -18.5),
         'guerra': ('A Estrada em Chamas', 'Estrada de Valdora', -17.0), 'valdora': ('Valdora Ainda Queima', 'Ruínas de Valdora', -16.4), 'entre': ('O Entre', 'Rio das Memórias', -18.5), 'aster': ('A Canção de Aster', 'Galerias', -18.5),
         'espinhos': ('Três Espinhos, uma Porta', 'Porta dos Três Espinhos', -17.0), 'reiVazio': ('O que Dorme no Fundo', 'Ninho do Verme Colossal', -15.4)}
if __name__ == '__main__':
    de = os.path.join(sys.argv[1], 'site-musicas'); p = os.path.join(AQUI, '3d/som/musicas.js'); s = open(p, encoding='utf8').read(); D = json.loads(s[s.index('{'):s.rindex('}') + 1])
    for n, (t, onde, lu) in LISTA.items():
        d = json.load(open(f'{de}/{n}.json')); shutil.copyfile(f'{de}/{n}.m4a', f'{AQUI}/musica/q_{n}.mp4'); D['q_' + n] = {'loop': 1, 'a': 0.5, 'b': round(0.5 + d['dur'], 5), 't': t, 'v': round(10 ** ((-16.8 - lu) / 20), 3)}; print('q_' + n, round(d['dur']), 's', t, '·', onde)
    open(p, 'w', encoding='utf8').write(s[:s.index('{')] + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n')
