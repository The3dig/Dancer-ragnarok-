from q import pega; import sys
w=pega('c'); r=w.js(open('/home/user/dancer-ragnarok-/scripts/livro/t_guarda.js').read()); print('\n'.join(x for x in r if x[:4]=='ERRO') or 'sem erro', len(r)); print(w.js("return window.__labE.filter(e=>!/THREE/.test(e)).slice(0,6)"))
