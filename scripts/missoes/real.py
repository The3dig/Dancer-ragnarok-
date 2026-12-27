# uma missão inteira de verdade: o AUTO anda até quem pede, a pessoa aceita, caça e volta para entregar
import sys,time
from f import T
p,qid,lv=int(sys.argv[1]),sys.argv[2],int(sys.argv[3]); lim=float(sys.argv[4]) if len(sys.argv)>4 else 170
t=T(p); t0=time.time()
def diz(*a): print(p,round(time.time()-t0),*a,flush=True)
diz(t.js(f"""window.PULA=1; closeDialog(); if(AutoCaca.on)AutoCaca.parar(''); if(AUTO.on)autoStop(''); if({1 if len(sys.argv)>5 else 0}){{const n=NPCS.find(o=>o.name===Quests.byId['{qid}'].giver); P.x=n.x+14; P.z=n.z+10; P.y=groundY(P.x,P.z);}} P.lv={lv}; P.tutorial={{fim:1}}; P.str=P.dex=P.agi=60+{lv}; for(const k in Quests.byId) if(!/^eq_|^c\\d|^oc|^cap/.test(k)) P.qs.done[k]=1; P.qs.act={{}}; clearInterval(window.__v); window.__v=setInterval(()=>{{P.hp=stats.maxHp();P.sp=stats.maxSp();P.dead=false}},50); Encomendas.ir('{qid}'); return P.qGo?P.qGo.name:'sem seta'"""))
fase='ir'
while time.time()-t0<lim:
    r=t.js(f"""const q=Quests.byId['{qid}'], n=NPCS.find(o=>o.name===q.giver), d=n?Math.hypot(n.x-P.x,n.z-P.z):999, F='{fase}';
    if(F==='ir'&&(dialogOpen||d<4.6)) {{ if(!dialogOpen) talk(n); const b=[...document.querySelectorAll('#dialog .dopts button')].find(b=>b.textContent.includes(q.title)); if(!b) return 'SEM PEDIDO '+document.getElementById('dialog').textContent.slice(0,80); b.click(); setTimeout(()=>{{const s=document.querySelector('#quadro [data-sim]'); s&&s.click(); setTimeout(()=>Quests.segue(q.id),200)}},60); return 'aceitou'; }}
    if(F==='caca'){{ if(Quests.pronta(q.id)) {{ Quests.segue(q.id); return 'pronta'; }} if(!P.target&&!(AutoCaca&&AutoCaca.on)&&!AUTO.on) {{ const s=q.steps.find((s,i)=>Quests.prog(q.id,i)<(s.n||1)); if(s) AutoCaca.cacar(s.kill||q.steps[0].kill); }} return 'x '+q.steps.map((s,i)=>Quests.prog(q.id,i)+'/'+s.n).join(' ')+' '+(P.x|0)+','+(P.z|0); }}
    if(F==='volta'&&(d<4.6||dialogOpen)){{ if(!dialogOpen) talk(n); const b=[...document.querySelectorAll('#dialog .dopts button')].find(b=>b.textContent.includes('Entregar: '+q.title)); if(!b) return 'SEM ENTREGA'; b.click(); return 'entregou'; }} return F+' d='+(d|0);""")
    if r=='aceitou': diz('aceitou'); fase='caca'; time.sleep(1)
    elif r=='pronta': diz('caçada pronta'); fase='volta'
    elif r=='entregou': time.sleep(1); diz('entregou', t.js(f"return [Quests.feita('{qid}'),Encomendas.pecas(Quests.byId['{qid}']).map(i=>i+'='+P.inv[i]).join(),document.getElementById('dialog').textContent.slice(0,200)].join(' | ')")); break
    elif r.startswith('SEM'): diz(r); 
    ult=r; time.sleep(1.5)
else: diz('NÃO ACABOU',fase,ult)
diz('erros',t.js("return __err.join()||'nenhum'"))
