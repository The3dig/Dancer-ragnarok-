from f import T
import json,time
t=T(9102)
t.js("""window.PULA=1; P.tutorial={fim:1}; closeDialog();
window.dorme=ms=>new Promise(r=>setTimeout(r,ms));
window.faz=async (q)=>{ const r=[]; const n=NPCS.find(o=>o.name===q.giver)||{name:q.giver}; P.lv=q.lv-1; closeDialog();
 let of=Quests.talk({...n},()=>{}); const antes=[...document.querySelectorAll('#dialog .dopts button')].some(b=>b.textContent.includes(q.title)); if(of&&antes) r.push('apareceu antes do nível'); closeDialog();
 P.lv=q.lv; if(q.req){ P.qs.done[q.req]=1; }
 if(!Quests.talk({...n},()=>{})) return ['não oferece']; const b=[...document.querySelectorAll('#dialog .dopts button')].find(b=>b.textContent.includes(q.title)); if(!b) return ['sem botão']; b.click(); await dorme(30);
 const p=document.querySelector('#quadro'); if(!p) return ['sem pedido']; if(!p.textContent.includes(ITEMS[q.peca].name)) r.push('pedido sem a peça'); p.querySelector('[data-sim]').click(); await dorme(10);
 if(!Quests.ativa(q.id)) return ['não aceitou']; const it0=P.inv[q.peca]||0, z0=P.zeny;
 for(const s of q.steps){ if(s.kill){ if(!MOBDEF[s.kill]) return ['bicho não existe '+s.kill]; for(let i=0;i<s.n;i++) Quests.onKill({type:s.kill,d:MOBDEF[s.kill]}); } else { if(!Object.entries(MOBDEF).some(([t,D])=>!D.alfa&&(D.drops||[]).some(d=>d[0]===s.item)&&q.steps.some(k=>k.kill===t))) r.push('o bicho pedido não solta '+s.item); P.inv[s.item]=(P.inv[s.item]||0)+s.n; } }
 if(!Quests.pronta(q.id)) return ['não ficou pronta']; Quests.talk({...n},()=>{}); const e=[...document.querySelectorAll('#dialog .dopts button')].find(b=>b.textContent.includes('Entregar: '+q.title)); if(!e) return ['sem entregar']; e.click(); await dorme(420);
 if(!Quests.feita(q.id)||Quests.ativa(q.id)) r.push('não terminou'); if((P.inv[q.peca]||0)!==it0+1) r.push('não deu a peça'); if(P.zeny!==z0+q.rw.zeny) r.push('coroas'); for(const s of q.steps) if(s.item&&P.inv[s.item]) r.push('item não foi entregue');
 const d=document.getElementById('dialog'); if(!d.textContent.includes(ITEMS[q.peca].name)||d.classList.contains('hidden')) r.push('sem a janela da entrega: '+d.textContent.slice(0,60)); const bt=[...d.querySelectorAll('.dopts button')].map(b=>b.dataset.l).join('/'); const cj=(d.textContent.match(/você tem \\d+ de \\d+\\..*|completou.*!/)||[''])[0].slice(0,150); closeDialog(); P.lv=q.lv; if(Quests.talk({...n},()=>{})&&[...document.querySelectorAll('#dialog .dopts button')].some(b=>b.textContent.includes(q.title))) r.push('ofereceu de novo'); closeDialog();
 return r.length?r:['ok',Vida.nivelItem(q.peca)<=q.lv?'':'PEÇA PEDE '+Vida.nivelItem(q.peca),bt,cj]; }; return 1""")
n=json.loads(t.js("return JSON.stringify(Encomendas.L.map(q=>q.id))"))
for i in n: print(i,t.js(f"return faz(Quests.byId['{i}']).then(r=>r.join(' | '))"))
print('erros',t.js("return __err.join('\\n')||'nenhum'")); print(t.js("return Object.keys(P.qs.done).filter(k=>/^eq_/.test(k)).length"))
