import sys,threading,time,subprocess
from f import T
p=int(sys.argv[1]); t=T(p); t.js("""if(!window.__fk){window.__fk=1; const n0=performance.now.bind(performance); window.OFF=0; performance.now=()=>n0()+window.OFF; const rr=renderer.render; renderer.render=function(a,b){ if(window.PULA==2) return; return rr.call(this,a,b); }; }
 if(!window.pf){window.pj=window.pj||passoJogo; window.pf=passoFundo; passoJogo=dt=>{if(!window.CONG)pj(dt)}; passoFundo=dt=>{if(!window.CONG)pf(dt)}}
 window.CONG=1;window.PULA=2;if(!document.querySelector('#lojawin:not(.hidden)'))Loja.abrir();document.querySelector('#lojawin [data-pag=raros]').click();return 1"""); fs=[]
S=[x for x in sys.argv[3].split(',')]
for id in sys.argv[2].split(','):
    t.js(f"window.PULA=2;document.querySelector('#lojawin [data-ra={id}]').click();return 1"); time.sleep(.3)
    for s in S:
        r=t.js(f"window.PULA=2; const c=()=>Entradas.cenas.find(w=>w.pai&&w.id==='{id}'); let n=0; while(!(c()&&c().t>={s})&&n++<300){{ OFF+=33; Vitrine.quadro(); Vitrine.quadro(); pj(.033); if(c()&&c().espera>0) await new Promise(r=>setTimeout(r,60)); }} window.PULA=0; Vitrine.quadro(); Vitrine.quadro(); return (c()||{{}}).t+' '+n",50); print(id,s,r)
        n=f'p_{p}_{id}_{s}'; t.foto(n)
        r=t.js("window.PULA=2;const c=document.querySelector('#lojawin .vt-cv').getBoundingClientRect(); return [c.x,c.y,c.width,c.height].map(Math.round).join(',')"); x,y,w,h=r.split(','); subprocess.run(['convert',n+'.png','-crop',f'{w}x{h}+{x}+{y}','+repage','-resize','x330',n+'.jpg']); fs.append(n+'.jpg')
subprocess.run(['montage',*fs,'-tile','6x','-geometry','+3+3',f'pal_{p}.jpg'])
