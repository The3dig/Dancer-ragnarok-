from of import *
import base64
h=sys.argv[1]; ao=sys.argv[2] if len(sys.argv)>2 else '24'; V=sys.argv[3] if len(sys.argv)>3 else '[[0,1.15,6.4],[.75,1.15,6.4],[1.57,1.15,6.4],[3.14,1.15,6.4],[2.4,1.15,6.4,4],[.4,1.15,6.4,1]]'; c,l=(sys.argv[4] if len(sys.argv)>4 else '3,2').split(',')
abre(h); t0=time.time(); t.js("window.X=null; faz(%s).then(r=>window.X=r); return 1"%ao); t.ate('window.X',110); print(t.js('return window.X',900),round(time.time()-t0),t.js('return window.PARTES',3000))
e=t.js("return folha(%s,%s,%s)"%(V,c,l)); foto('sk_'+h,82,1400)
if 'grava' in sys.argv:
    n=int(t.js('return window.BIN.length')); b=base64.b64decode(''.join(t.js('return window.BIN.slice(%d,%d)'%(i,i+100000)) for i in range(0,n,100000))); id=t.js('return Skin.id',80).strip('"'); import os; os.makedirs('/home/user/lote2/3d/arte/skins',exist_ok=True); open(f'/home/user/lote2/3d/arte/skins/{id}.bin','wb').write(b); import gzip; print(id,len(b),'gz',len(gzip.compress(b)))
