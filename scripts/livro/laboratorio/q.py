# uso: python3 q.py c|p  -> conversa com a sessão aberta (W)
from wd import W
def pega(q): 
    p={'c':4500,'p':4501}[q]; return W(p,cel=q=='c',sessao=open(f'/tmp/lab/s{p}').read())
