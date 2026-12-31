import sys,json,base64,os
from f import T
t=T(int(os.environ.get('P','9102'))); D='/tmp/wk/car/'; os.makedirs(D,exist_ok=True)
t.js(open('carimbo.js').read())
def tira(n,**o):
    u=t.js('return await CARIMBO('+json.dumps(o)+')',50)
    if not str(u).startswith('data:'): print(n,'FALHOU',str(u)[:300]); return
    open(D+n+'.png','wb').write(base64.b64decode(u.split(',')[1])); print(n,t.js('return __info.length+" "+__info.slice(0,14).join(" | ")')[:600],flush=True)
