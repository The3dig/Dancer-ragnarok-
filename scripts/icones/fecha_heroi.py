"""Revela, emoldura e põe no jogo os ícones de um herói:  python3 scripts/icones/fecha_heroi.py heroi pasta_raw pasta_revelada habilidades.json [lado]
habilidades.json = { heroi: [ { id, tipo, ... } ] } (sai do jogo: SKILLS de cada herói). O nome do arquivo vai sem acento (graçaDoCiclo -> gracaDoCiclo)."""
import sys, os, json, subprocess, unicodedata, shutil
h, raw, rev, js = sys.argv[1:5]; L = sys.argv[5] if len(sys.argv) > 5 else '192'; A = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(js))[h]; pre = '' if h == 'erya' else h + '/'
sem = lambda t: ''.join(c for c in unicodedata.normalize('NFD', t) if unicodedata.category(c) != 'Mn')
os.makedirs(f'{rev}/{h}', exist_ok=True); os.makedirs(f'{raw}/{pre}', exist_ok=True)
for c in ('ecoDoCiclo', 'ressuscitar'):   # habilidades comuns a vários heróis: uma cena só
    if pre and any(s['id'] == c for s in D) and not os.path.exists(f'{raw}/{pre}{c}.raw') and os.path.exists(f'{raw}/{c}.raw'): shutil.copy(f'{raw}/{c}.raw', f'{raw}/{pre}{c}.raw')
tem = [s for s in D if os.path.exists(f'{raw}/{pre}{s["id"]}.raw')]; print('faltam:', [s['id'] for s in D if s not in tem])
subprocess.run(['python3', A + '/revela.py', raw, rev, '384', *[pre + s['id'] for s in tem]], check=True)
t = f'{rev}/{h}/_m'; shutil.rmtree(t, ignore_errors=True); os.makedirs(t); tipos = {}
for s in tem: shutil.copy(f'{rev}/{pre}{s["id"]}.webp', f'{t}/{sem(s["id"])}.webp'); tipos[sem(s['id'])] = s['tipo']
json.dump(tipos, open(t + '/tipos.json', 'w')); subprocess.run(['python3', A + '/moldura.py', t, t + '/tipos.json', f'{A}/../../3d/arte/hab/{h}', L], check=True)
