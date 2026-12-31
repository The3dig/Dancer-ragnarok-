# separa cada foto de peças soltas em figuras (partes ligadas do desenho)
import numpy as np, sys, os
AQUI=os.path.dirname(os.path.abspath(__file__))+'/'
from PIL import Image
from scipy import ndimage as nd
def separa(n,minimo=900,junta=3):
    A=np.asarray(Image.open(f'{AQUI}figuras/{n}.webp').convert('RGBA')).copy(); m=A[...,3]>40; q=nd.binary_dilation(m,iterations=junta); L,k=nd.label(q); S=[]
    for i,s in enumerate(nd.find_objects(L)):
        d=(L[s]==i+1)&m[s]
        if d.sum()<minimo: continue
        P=A[s].copy(); P[...,3]=np.where(L[s]==i+1,P[...,3],0); S.append(Image.fromarray(P))
    return S
if __name__=='__main__':
    for n in sys.argv[1:]:
        S=separa(n); w=130; T=Image.new('RGBA',(w*10,w*((len(S)+9)//10)),(110,125,90,255))
        for i,p in enumerate(S[:80]):
            p.thumbnail((w-6,w-6)); T.alpha_composite(p,((i%10)*w+3,(i//10)*w+3))
        T.convert('RGB').save(f'/tmp/wk/p_{n}.jpg'); print(n,len(S),[p.size for p in S[:6]])
