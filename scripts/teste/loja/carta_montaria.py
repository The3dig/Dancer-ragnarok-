# fotos dos cartões das montarias da loja, tiradas do atelie.html. uso: python3 carta_montaria.py (com o navegador 9103 e o servidor 8767 ligados)
import sys, time, subprocess, os
sys.path.insert(0, '/tmp/wk')
from f import T
AQ = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(AQ, '../../../3d/arte/raros')
JEITO = { 'quimera': '5,.50,{x:.22,z:.95}', 'draco': '5,.66,{z:.78,x:.25}', 'arraia': '6,.55,{z:.66,c:1}', 'tartaruga': '6,.70,{z:.88,x:.12}', 'corcel': '6,.72,{m:1,f:3.1,x:.2,z:.95}', 'lobo': '5,.66,{x:.22,z:.95}', 'cervo': '6,.66', 'carneiro': '5,.62,{x:.15,z:1}', 'pantera': '6,.72,{m:1,f:3.0,x:.12,z:.95}', 'escorpiao': '5,.60,{z:.76,x:.12}' }
t = T(9103); t.abre('http://localhost:8767/scripts/teste/loja/atelie.html?' + str(time.time())); time.sleep(1.5); t.ate("typeof carta!=='undefined'", 20)
for k, a in JEITO.items():
    if len(sys.argv) > 1 and k not in sys.argv[1:]: continue
    t.js(f"return carta('{k}',{a})"); time.sleep(.25); t.foto('cm'); s = f'{D}/montaria_{k}.webp'
    subprocess.run(['convert', '/tmp/wk/cm.png', '-crop', '480x600+0+0', '+repage', '-filter', 'Lanczos', '-resize', '240x300', '-quality', '84', s])
