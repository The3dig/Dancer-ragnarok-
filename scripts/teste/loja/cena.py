# fotos de uma cena no mundo, congelando o tempo do jogo: python3 cena.py porta id t1,t2,t3 [dist] [pitch]
import sys,subprocess,time
from f import T
p=int(sys.argv[1]); t=T(p); W,H=(844,390) if p==9101 else (1366,700)
for id in sys.argv[2].split(','):
    ts=[float(x) for x in sys.argv[3].split(',')]; d=sys.argv[4] if len(sys.argv)>4 else '13'; pi=sys.argv[5] if len(sys.argv)>5 else '.28'
    t.js(f"""for(const w of Entradas.cenas.slice())Entradas.larga(w,true); closeDialog(); document.querySelectorAll('#quest,#log,#anuncio,#avisao,.anun,.aviso-tela,#menu,#touch,#hotbar').forEach(e=>e.style.visibility='hidden');
     camS.dist={d};camS.pitch={pi};camS.sobe=0; window.PULA=1; if(!window.pf){{window.pj=window.pj||passoJogo; window.pf=passoFundo; passoJogo=dt=>{{if(!window.CONG)pj(dt)}}; passoFundo=dt=>{{if(!window.CONG)pf(dt)}}}} for(const i of ['slots','tfade','nado-veu','hud','labels']){{const e=document.getElementById(i);if(e)e.style.display='none'}} P.x=window.PX||VIL.x-2;P.z=window.PZ||VIL.z+16;P.y=groundY(P.x,P.z);camS.yaw=window.PYAW||0; window.CONG=1; return 1""")
    t.js(f"P.loja=P.loja||{{}};P.loja.raros={{'entrada:{id}':1}};P.loja.eq={{entrada:'{id}'}};P.face=camS.yaw+.5; for(let i=0;i<14;i++)pj(.05); if(Entradas.cenas[0])Entradas.larga(Entradas.cenas[0],1); for(const f of Golpes.vivos)f.t=f.max; Golpes.tick(.001); camS.cur=camS.dist; Entradas.chego('{id}'); return 1")
    # espera a escultura chegar, depois anda por passos fixos
    t.js('window.CONG=0;return 1'); t.ate('!(Entradas.cenas[0]&&Entradas.cenas[0].espera>0)',20); t.js('window.CONG=1;return 1')
    fs=[]
    for s in ts:
        r=t.js(f"window.PULA=1; let n=0; while(Entradas.cenas[0]&&Entradas.cenas[0].t<{s}&&n++<400){{ pj(.033);}} camS.cur=camS.dist; return Entradas.cenas[0]?Entradas.cenas[0].t:-1",60)
        print(id,s,r,t.js("return Golpes.vivos.length+String.fromCharCode(32)+P.x.toFixed(1)+String.fromCharCode(32)+P.z.toFixed(1)")); t.js("window.PULA=0; await new Promise(r=>setTimeout(r,10)); camS.cur=camS.dist; sky.position.copy(camera.position); draw(); await new Promise(r=>setTimeout(r,60)); return 1"); t.foto(f'c_{p}_{id}_{s}'); fs.append(f'c_{p}_{id}_{s}.png')
    subprocess.run(['montage',*fs,'-tile',f'{len(fs)}x1','-geometry','460x+4+4',f'c_{p}_{id}.jpg'])
