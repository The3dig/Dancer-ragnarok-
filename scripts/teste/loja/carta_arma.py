# fotos dos cartões das armas raras da loja, tiradas do atelie.html. uso: python3 carta_arma.py (com o navegador 9103 e o servidor 8767 ligados)
import sys, time, subprocess, os
sys.path.insert(0, '/tmp/wk')
from f import T
AQ = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(AQ, '../../../3d/arte/raros')
t = T(9103); t.abre('http://localhost:8767/scripts/teste/loja/atelie.html?' + str(time.time())); time.sleep(1.5); t.ate("typeof cartaArma!=='undefined'", 20)
for k in t.js('return Object.keys(ArmasRaras.LISTA).join()').split(','):
    t.js(f"return cartaArma('{k}')"); time.sleep(.25); t.foto('cm')
    subprocess.run(['convert', '/tmp/wk/cm.png', '-crop', '480x600+0+0', '+repage', '-filter', 'Lanczos', '-resize', '240x300', '-quality', '84', f'{D}/arma_{k}.webp'])
