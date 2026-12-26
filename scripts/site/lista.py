"""Gera o lista.json (impressão digital de cada arquivo) e o sw.js do site do MMO, a partir do modelo sw_modelo.js.
  python3 scripts/site/lista.py /home/user/kravenox-jogar/mmo kravenox-mmo-v536
c = código (vai para o aparelho na instalação); a = arte, modelos e sons (vêm quando são usados). Música e vídeo ficam de fora."""
import hashlib, json, os, sys
mmo, versao = sys.argv[1], sys.argv[2]; L = {'c': {}, 'a': {}}
FORA = ('musica/', 'video/', '3d/musica/', '3d/video/')
for raiz, _, fs in os.walk(mmo):
    for f in fs:
        p = os.path.relpath(os.path.join(raiz, f), mmo).replace(os.sep, '/')
        if p in ('sw.js', 'lista.json') or p.startswith(FORA) or p.endswith(('.md', '.txt', '.gitkeep')) or p.startswith('.'): continue
        h = hashlib.sha1(open(os.path.join(raiz, f), 'rb').read()).hexdigest()[:10]
        cod = p.endswith(('.js', '.css', '.html', '.webmanifest')) and not p.startswith(('3d/models/', '3d/props/')); L['c' if cod else 'a'][p] = h
t = json.dumps({k: dict(sorted(v.items())) for k, v in L.items()}, ensure_ascii=False, separators=(',', ':')); open(os.path.join(mmo, 'lista.json'), 'w', encoding='utf8').write(t)
m = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sw_modelo.js'), encoding='utf8').read().replace('@VERSAO@', versao).replace('@IMPRESSAO@', hashlib.sha1(t.encode('utf8')).hexdigest()[:10]); open(os.path.join(mmo, 'sw.js'), 'w', encoding='utf8').write(m)
print(versao, 'código', len(L['c']), 'arte', len(L['a']), 'lista', len(t) // 1024, 'KB')
