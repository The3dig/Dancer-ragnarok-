# abas.py porta saida mac(0/1) abas : fotografa abas da loja. aba = skins | entrada | arma ... [:id]
import sys,time; from f import T
from PIL import Image
p,out,mac,L=int(sys.argv[1]),sys.argv[2],sys.argv[3],sys.argv[4].split(','); t=T(p)
t.js("window.PULA=1;"+("Object.defineProperty(window,'devicePixelRatio',{get:()=>2,configurable:true});renderer.setPixelRatio(.85);lastFit='';fitScreen();" if mac=='1' else '')+"Loja.darDiam&&Loja.darDiam(9000);Loja.abrir();return 1")
fs=[]
for a in L:
    a,_,i=a.partition(':'); pag=a if a in('inicio','passe','skins','diam','off','cod') else 'raros'
    r=t.js("""const q=s=>document.querySelector('#lojawin '+s);const b=q('.vt-aba[data-pag=%s]');if(!b)return [...document.querySelectorAll('#lojawin .vt-aba')].map(x=>x.dataset.pag).join();b.click();await new Promise(r=>setTimeout(r,250));if('%s'==='raros'){q('[data-rc=%s]').click();await new Promise(r=>setTimeout(r,250))}const k='%s';if(k){(q('[data-ra="'+k+'"]')||q('[data-sk="'+k+'"]')||{click(){window.SEM=k}}).click()}return 1"""%(pag,pag,a,i)); 
    if r!=1: print(a,r)
    time.sleep(float(sys.argv[5]) if len(sys.argv)>5 else 3.5); t.foto(f'ab{p}'); im=Image.open(f'/tmp/wk/ab{p}.png').convert('RGB'); fs.append(im.resize((700,int(im.height*700/im.width))))
n=2; h=fs[0].height; o=Image.new('RGB',(1400,h*((len(fs)+1)//2)))
for k,im in enumerate(fs): o.paste(im,((k%2)*700,(k//2)*h))
o.save(f'/tmp/wk/{out}.jpg',quality=86)
