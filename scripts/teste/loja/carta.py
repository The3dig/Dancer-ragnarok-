# as fotos dos cartões da aba Raros: o palco da loja sem as letras. python3 carta.py porta id:t:longe,...
import sys,time,subprocess,re
from f import T
src=open('palco.py').read(); p=int(sys.argv[1]); t=T(p); exec(re.search(r't\.js\("""if.*?"""\)',src,re.S).group(0))
t.js("const s=document.createElement('style');s.textContent='.vt-nome,.vt-anda,.vt-f,.vt-v::before{display:none!important}';document.head.appendChild(s);window.VM=window.VM||Vitrine.mostra;return 1")
for q in sys.argv[2].split(','):
    id,s,lo=q.split(':')
    t.js(f"window.PULA=2;document.querySelector('#lojawin [data-ra={id}]').click(); Vitrine.mostra({{entrada:'{id}',longe:{lo},cor:Entradas.LISTA['{id}'].cor}}); return 1"); time.sleep(.3)
    r=t.js(f"window.PULA=2; const c=()=>Entradas.cenas.find(w=>w.pai&&w.id==='{id}'); let n=0; while(!(c()&&c().t>={s})&&n++<300){{ OFF+=33; Vitrine.quadro(); Vitrine.quadro(); pj(.033); await new Promise(r=>setTimeout(r,c()&&c().espera>0?60:0)); }} window.PULA=0; Vitrine.quadro(); Vitrine.quadro(); return (c()||{{}}).t+' '+n",50); print(id,s,r)
    t.foto('k_'+id); r=t.js("window.PULA=2;const c=document.querySelector('#lojawin .vt-cv').getBoundingClientRect(); return [c.x,c.y,c.width,c.height].map(Math.round).join(',')"); x,y,w,h=map(int,r.split(',')); H=min(h,int(w*1.25)); W=int(H*.8)
    subprocess.run(['convert',f'k_{id}.png','-crop',f'{W}x{H}+{x+(w-W)//2}+{y+h-H}','+repage','-resize','240x300!','-quality','84',f'/home/user/dancer-ragnarok-/3d/arte/raros/entrada_{id}.webp'])
