import sys,threading
from f import T
def r(p):
    t=T(p); t.js("window.CONG=0; try{save()}catch(e){} setTimeout(()=>location.reload(),60); return 1")
    import time; time.sleep(3)
    P="""try{ if(typeof running!=='undefined'&&running) return 'dentro'; const av=document.getElementById('avisos'); if(av&&!av.classList.contains('hidden')){[...av.querySelectorAll('button')].slice(-1)[0]?.click(); return 'aviso';}
    const j=document.querySelector('.sl-play[data-p]'); if(j){ if(!window.__j){window.__j=1;j.click();} return 'jogar';} const f=document.querySelector('.lg-form'); if(f) return 'login'; const g=document.querySelector('.in-go'); if(g&&!document.getElementById('btn-new').disabled&&!window.__g){window.__g=1;window.VITRINE_MS=6000;g.click();return 'go';} return 'espera'; }catch(e){return 'erro '+e.message}"""
    for i in range(80):
        x=t.js(P)
        if x=='dentro': break
        time.sleep(.4)
    t.js("const r0=renderer.render; window.PULA=0; renderer.render=function(a,b){ if(window.PULA&&a===scene) return; return r0.call(this,a,b); }; setInterval(()=>{const p=document.getElementById('pres'); if(p){p.remove();dialogOpen=false}},150); setInterval(()=>{P.hp=stats.maxHp();P.dead=false},300); return 1"); print(p,x)
L=[threading.Thread(target=r,args=(int(a),)) for a in sys.argv[1:]]; [a.start() for a in L]; [a.join() for a in L]
