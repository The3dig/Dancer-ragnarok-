# pal.py porta saida aba ids espera colunas : só o palco, uma foto por peça
import sys,time; from f import T
from PIL import Image
p,out,a,L,w,c=int(sys.argv[1]),sys.argv[2],sys.argv[3],sys.argv[4].split(','),float(sys.argv[5]),int(sys.argv[6]); t=T(p)
pag='skins' if a=='skins' else 'raros'
t.js("window.PULA=1;const q=s=>document.querySelector('#lojawin '+s);if(!q('.vt-v')||document.querySelector('#lojawin').classList.contains('hidden'))Loja.abrir();q('.vt-aba[data-pag=%s]').click();await new Promise(r=>setTimeout(r,200));if('%s'==='raros'){q('[data-rc=%s]').click();await new Promise(r=>setTimeout(r,200))}return 1"%(pag,pag,a))
b=[float(x) for x in t.js("const r=document.querySelector('#lojawin .vt-v').getBoundingClientRect();return [r.left,r.top,r.right,r.bottom,innerWidth].join()").split(',')]; fs=[]
for i in L:
    r=t.js("const q=s=>document.querySelector('#lojawin '+s),e=q('[data-ra=\"%s\"]')||q('[data-sk=\"%s\"]')||q('[data-id=\"%s\"]');if(!e)return 'sem '+(q('.vt-c')||{}).outerHTML;e.click();return 1"%(i,i,i))
    if str(r)!='1': print(i,str(r)[:200]); continue
    time.sleep(w); t.foto(f'pa{p}'); im=Image.open(f'/tmp/wk/pa{p}.png').convert('RGB'); k=im.width/b[4]; im=im.crop([int(v*k) for v in b[:4]]); fs.append(im.resize((230,int(im.height*230/im.width))))
h=fs[0].height; o=Image.new('RGB',(230*c,h*((len(fs)+c-1)//c)))
for k,im in enumerate(fs): o.paste(im,((k%c)*230,(k//c)*h))
o.save(f'/tmp/wk/{out}.jpg',quality=86)
