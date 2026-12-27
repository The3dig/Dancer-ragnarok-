from f import T
import time
t=T(9103); t.entra('Lin','lyra'); t.js("window.__err=[];window.onerror=(m,s,l)=>{__err.push(m+' '+s+':'+l)};window.PULA=1;closeDialog();P.lv=236;setInterval(()=>{P.hp=stats.maxHp();P.dead=false},50);delete P.qs.done.eq_cprisao;delete P.qs.done.eq_sineira;return 1")
t.js("Encomendas.ir('eq_sineira');return 1"); 
print('portal:',t.ate("dialogOpen&&/Odália/.test(document.getElementById('dialog').textContent)",35), t.js("return document.getElementById('dialog').textContent.replace(/\\s+/g,' ').slice(0,200)+' | '+(P.x|0)+','+(P.z|0)"))
t.js("const b=[...document.querySelectorAll('#dialog .dopts button')].find(b=>b.textContent.includes('Outros'));b&&b.click();return 1"); time.sleep(1); print('outros:',t.js("const r=document.getElementById('dialog').textContent.slice(0,90);closeDialog();return r"))
t.js("Capitulos.entrar(0);return 1"); time.sleep(4); t.js("closeDialog();return 1")
print('cap:',t.js("const n=NPCS.find(o=>o.name==='Aster');const o=Quests.talk(n);const r=o+' '+[...document.querySelectorAll('#dialog .dopts button')].map(b=>b.textContent.slice(0,40)).join('/');const b=[...document.querySelectorAll('#dialog .dopts button')].find(b=>b.textContent.includes('A chave que'));if(!b)return r;b.click();document.querySelector('#quadro [data-sim]').click();Quests.segue('eq_cprisao');const g=Quests.target();return r+' | seta '+(g?(g.x|0)+','+(g.z|0):'nada')+' | aqui '+zoneOf(P.x,P.z)"))
print('mata:',t.js("let n=0;for(const m of [...mobs]) if(/^cap_cprisao/.test(m.type)&&n<40){killMob(m);n++} return n+' mortos '+JSON.stringify(P.qs.act.eq_cprisao)+' '+__err.join()"))
