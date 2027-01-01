import time,json,sys
from f import T
RELOGIO="""if(!window.__D){const R=Date;window.__D=R;window.OFF=0;window.Date=class extends R{constructor(...a){a.length?super(...a):super(R.now()+window.OFF)}static now(){return R.now()+window.OFF}};}
window.hora=(dia,h,m,s=0)=>{const d=new __D();d.setHours(h,m,s,0);while(d.getDay()!==dia)d.setDate(d.getDate()+1);window.OFF=+d-__D.now();return new Date().toString()};"""
def prep(t,lv=60):
    return t.js(RELOGIO+"""if(!window.__err){window.__err=[];addEventListener('error',e=>__err.push(e.message+' '+(e.filename||'').split('/').pop()+':'+e.lineno))}
    window.__log=window.__log||[];if(!window.__logw){window.__logw=1;new MutationObserver(M=>{for(const m of M)for(const n of m.addedNodes)if(n.nodeType===1)__log.push(n.innerHTML)}).observe(document.getElementById('chat'),{childList:true})}
    if(!window.__im){window.__im=setInterval(()=>{if(window.IMORTAL){P.hp=stats.maxHp();P.dead=false}},50)}
    window.PULA=1;closeDialog();P.lv=%d;P.zeny=1e6;return P.name+' '+P.cls+' '+(typeof Guilda.minha)"""%lv)
def guilda(t):
    g=t.js("return String(Guilda.minha())")
    if g!="null": return g
    t.js("const n='Jg'+Math.floor(Math.random()*99999);try{await Nuvem.nome(n,Contas.slot);P.name=n}catch(e){}P.zeny=Math.max(P.zeny,1e6);return 1")
    t.js("Guilda.abrir(true);return 1"); time.sleep(.6)
    t.js("const f=document.querySelector('#guildwin form[data-f=criar]');if(!f)return 'sem form';f.gnome.value='Teste '+(Math.random()*999|0);f.sigla.value='T'+(Math.random()*999|0);f.requestSubmit();return 1")
    for _ in range(20):
        g=t.js("return String(Guilda.minha())")
        if g not in('null','undefined'): break
        time.sleep(.3)
    t.js("Guilda.abrir(false);return 1"); return g
def logs(t,limpa=True):
    return t.js("const r=__log.map(h=>h.replace(/<img[^>]*src=\"([^\"]*)\"[^>]*>/g,(a,s)=>'['+s.split('/').slice(-2).join('/')+']').replace(/<[^>]+>/g,''));%sreturn r.join('\\n')"%('__log.length=0;' if limpa else ''))
def err(t): return t.js("return __err.join(' | ')")
