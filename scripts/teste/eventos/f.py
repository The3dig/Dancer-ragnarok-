import socket, json, sys, time
class T:
    def __init__(s,porta): s.p=porta
    def _(s,c):
        k=socket.create_connection(('127.0.0.1',s.p)); k.sendall(json.dumps(c).encode()+b'\n\n'); b=b''
        while True:
            q=k.recv(65536)
            if not q: break
            b+=q
        return json.loads(b.decode())
    def js(s,x,l=40): return s._({'t':'js','x':x,'l':l})
    def foto(s,a): return s._({'t':'foto','x':a if '/' in a else f'/tmp/wk/{a}.png'})
    def abre(s,u): return s._({'t':'abre','x':u})
    def tam(s,w,h): return s._({'t':'tam','x':[w,h]})
    def zoom(s,z): return s._({'t':'zoom','x':z})
    def ate(s,cond,t=60):
        t0=time.time()
        while time.time()-t0<t:
            if s.js('try{return !!('+cond+')}catch(e){return false}')=='true': return True
            time.sleep(.4)
        print('NAO CHEGOU:',cond,s.p); return False
    def entra(s,nome,cls='kravenox'):
        u='lab'+str(int(time.time()*10))[-8:]; t0=time.time()
        s.abre('http://localhost:8765/3d/index.html?servidor=ws%3A%2F%2Flocalhost%3A8790#telaantiga'); time.sleep(1.5)
        PASSO="""try { if (typeof Nuvem!=='undefined'&&!Nuvem.WS.startsWith('ws://localhost')) return 'SERVIDOR ERRADO';
        if (typeof running!=='undefined'&&running) return 'dentro'; const av=document.getElementById('avisos'); if(av&&!av.classList.contains('hidden')){ const b=av.querySelector('button.ouro,button:last-of-type')||av.querySelector('button'); [...av.querySelectorAll('button')].filter(b=>/Entrar|✕|Fechar/.test(b.textContent)).slice(-1)[0]?.click(); return 'aviso'; }
        const f=document.querySelector('.lg-form'); if(f&&!window.__l){ window.__l=1; f.u.value='UU'; f.s.value='senha123'; document.querySelector('.lg-novo').click(); return 'conta'; }
        if(f&&window.__l&&/já existe/.test(f.parentElement.textContent)&&!window.__l2){window.__l2=1;f.querySelector('[type=submit]').click();return 'conta2';} if (typeof Palco!=='undefined'&&Palco.modo==='criar'){ if(!window.__c){ window.__c=1; document.getElementById('name-in').value='NN'+Math.floor(Math.random()*99999); Palco.escolhe&&Palco.escolhe('CC'); document.getElementById('btn-new').click(); return 'criar'; } return 'criando'; }
        const j=document.querySelector('.sl-play[data-p]'); if(j){ if(!window.__j){ window.__j=1; j.click(); } return 'jogar'; } const v=document.querySelector('.sl-card.empty'); if(v){ v.click(); return 'vaga'; }
        const g=document.querySelector('.in-go'); if(g&&!document.getElementById('btn-new').disabled&&!window.__g){ window.__g=1; localStorage.setItem('kvx_abertura','2'); window.VITRINE_MS=6000; g.click(); return 'go'; } return 'espera'; } catch(e) { return 'erro '+e.message; }""".replace('UU',u).replace('NN',nome).replace('CC',cls)
        while time.time()-t0<100:
            r=s.js(PASSO)
            if r=='dentro': break
            assert 'ERRADO' not in str(r), r
            time.sleep(.5)
        else: print('NAO ENTROU',s.p,r)
        s.js("const r0=renderer.render; window.PULA=0; renderer.render=function(a,b){ if(window.PULA&&a===scene) return; return r0.call(this,a,b); }; setInterval(()=>{const p=document.getElementById('pres'); if(p){p.remove();dialogOpen=false}},150); return 1")
        print('entrou',s.p,round(time.time()-t0,1),flush=True)
