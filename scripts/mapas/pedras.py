# tira do farol os montes de pedra, com a beirada arredondada e sem o musgo verde
import numpy as np
from PIL import Image
from scipy import ndimage as nd
A=Image.open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/figuras/farol2.webp').convert('RGBA'); w,h=A.size
def pedra(x0,y0,x1,y1,s):
    B=np.asarray(A.crop((int(x0*w),int(y0*h),int(x1*w),int(y1*h)))).astype(float).copy(); H,W=B.shape[:2]; yy,xx=np.mgrid[0:H,0:W]; r=np.random.default_rng(s); n=nd.gaussian_filter(r.normal(size=(H,W)),W/14); n/=n.std()
    d=(np.abs((xx-W/2)/(W/2))**2.5+np.abs((yy-H/2)/(H/2))**2.5)**(1/2.5)+n*.045; m=np.clip((.985-d)/.03,0,1); ve=(B[...,1]>B[...,0]*1.06)&(B[...,1]>B[...,2]*1.1); l=B[...,:3].mean(-1); B[...,:3][ve]=(l[ve]*.62)[:,None]*np.array((1,.95,.9)); B[...,3]*=m; 
    bot=np.clip((yy/H-.80)/.2,0,1)*.35; B[...,:3]*=(1-bot)[...,None]; q=Image.fromarray(B.astype(np.uint8)); return q.crop(q.getbbox())
PEDRA=[pedra(.14,.36,.37,.60,1),pedra(.155,.545,.34,.80,2),pedra(.30,.58,.47,.80,3),pedra(.62,.30,.81,.51,4)]
if __name__=='__main__':
    T=Image.new('RGBA',(900,260),(150,135,150,255)); x=5
    for p in PEDRA: T.alpha_composite(p,(x,5)); x+=p.width+8
    T.save('/tmp/wk/p_pedra.png')
