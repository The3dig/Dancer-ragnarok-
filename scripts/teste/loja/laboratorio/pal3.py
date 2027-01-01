# pal3.py porta saida ids giros : palco da loja com chapéu alto, no giro pedido
import sys,time; from f import T
from PIL import Image
p,out,L,G=int(sys.argv[1]),sys.argv[2],sys.argv[3].split(','),[float(x) for x in sys.argv[4].split(',')]; ch=sys.argv[5] if len(sys.argv)>5 else 'coroa_espinhos'; t=T(p)
t.js("window.PULA=1;const q=s=>document.querySelector('#lojawin '+s);if(!q('.vt-v')||document.querySelector('#lojawin').classList.contains('hidden'))Loja.abrir();q('.vt-aba[data-pag=raros]').click();await new Promise(r=>setTimeout(r,200));q('[data-rc=montaria]').click();window.v0=window.v0||Chapeus.visual;Chapeus.visual=()=>'%s'==='-'?null:'%s';return 1"%(ch,ch))
b=[float(x) for x in t.js("const r=document.querySelector('#lojawin .vt-v').getBoundingClientRect();return [r.left,r.top,r.right,r.bottom,innerWidth].join()").split(',')]; o=None
for i,k in enumerate(L):
    t.js("document.querySelector('#lojawin [data-ra=%s]').click();return 1"%k); time.sleep(1.6)
    for j,g in enumerate(G):
        t.js("const v=Vitrine.palco;v.pega=true;v.giro=%f;v.lg=0;return 1"%g); time.sleep(.9); t.foto(f'pa{p}'); im=Image.open(f'/tmp/wk/pa{p}.png').convert('RGB'); z=im.width/b[4]; im=im.crop([int(v*z) for v in b[:4]]); im=im.crop((0,0,im.width,int(im.height*.78))).resize((230,int(im.height*.78*230/im.width)))
        if o is None: o=Image.new('RGB',(230*len(L),im.height*len(G)))
        o.paste(im,(230*i,im.height*j))
t.js("Vitrine.palco.pega=false;return 1"); o.save(f'/tmp/wk/{out}.jpg',quality=86)
