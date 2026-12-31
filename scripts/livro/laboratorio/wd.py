# fala com o WebKit de verdade pelo WebKitWebDriver
import json, urllib.request, base64, time, subprocess, os
class W:
    def __init__(s, porta=4500, larg=844, alt=390, cel=True, jogo=8765, sessao=None):
        s.b=f'http://127.0.0.1:{porta}'; s.larg,s.alt,s.cel,s.jogo=larg,alt,cel,jogo
        if sessao: s.id=sessao; return
        r=s._('POST','/session',{'capabilities':{'alwaysMatch':{'browserName':'MiniBrowser','webkitgtk:browserOptions':{'binary':'/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser','args':['--automation','--enable-webgl=true']}}}}); s.id=r['sessionId']
        s.c('POST','/timeouts',{'script':120000,'pageLoad':120000}); s.tam(larg,alt)
    def _(s,m,p,d=None):
        q=urllib.request.Request(s.b+p,method=m,data=None if d is None else json.dumps(d).encode(),headers={'Content-Type':'application/json'})
        try: return json.loads(urllib.request.urlopen(q,timeout=180).read())['value']
        except urllib.error.HTTPError as e: raise RuntimeError(e.read().decode()[:600])
    def c(s,m,p,d=None): return s._(m,f'/session/{s.id}{p}',d)
    def js(s,x,*a): return s.c('POST','/execute/sync',{'script':x,'args':list(a)})
    def asy(s,x,*a): return s.c('POST','/execute/async',{'script':'const fim=arguments[arguments.length-1];(async()=>{'+x+'})().then(fim,e=>fim("ERRO "+e.message))','args':list(a)})
    def tam(s,w,h):
        s.c('POST','/window/rect',{'width':w,'height':h})
        for _ in range(3):
            i=s.js('return [innerWidth,innerHeight]'); r=s.c('GET','/window/rect')
            if i==[w,h]: break
            s.c('POST','/window/rect',{'width':r['width']+w-i[0],'height':r['height']+h-i[1]}); time.sleep(.4)
        return s.js('return [innerWidth,innerHeight,devicePixelRatio]')
    def foto(s,arq): open(arq,'wb').write(base64.b64decode(s.c('GET','/screenshot'))); return arq
    def abre(s,extra=''): s.c('POST','/url',{'url':f'http://localhost:{s.jogo}/3d/index.html?servidor=ws%3A%2F%2Flocalhost%3A1'+('&cel=1' if s.cel else '')+extra})
    def ate(s,cond,t=90):
        t0=time.time()
        while time.time()-t0<t:
            if s.js('try{return !!('+cond+')}catch(e){return false}'): return True
            time.sleep(.4)
        raise RuntimeError('não chegou: '+cond+' '+str(s.js('return window.__labE')))
    def entra(s,save):
        s.abre(); s.ate("typeof start==='function' && typeof Livro!=='undefined' && document.readyState==='complete'"); s.js("localStorage.setItem('reino-slot-0',JSON.stringify(arguments[0]))",save)
        s.js("start(true)"); s.ate('running'); time.sleep(2)
        s.js("const r0=renderer.render; window.PULA=1; renderer.render=function(a,b){ if(window.PULA&&a===scene) return; return r0.call(this,a,b); }; setInterval(()=>{const p=document.getElementById('pres'); if(p){p.remove();dialogOpen=false}; const a=document.getElementById('avisos'); if(a) a.classList.add('hidden'); const g=document.querySelector('.in-go'); if(g){let e=g; while(e.parentElement!==document.body) e=e.parentElement; e.remove();} for(const e of document.body.children) if(/Sem conex.o com o Reino/.test(e.textContent)&&e.textContent.length<160) e.style.display='none'},150); try{closeDialog()}catch(e){}")
