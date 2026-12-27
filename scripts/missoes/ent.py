from f import T
import time
t=T(9102); t.entra('Pc','kravenox'); t.js("window.__err=[];window.onerror=(m,s,l)=>{__err.push(m+' '+s+':'+l)};window.PULA=1;closeDialog();return 1")
print(t.js("const n=NPCS.find(o=>o.name==='Peixeiro Bené');P.lv=60;P.x=n.x-30;P.z=n.z+30;P.y=0;P.qs.act.eq_mare={k:{tartaruga:12}};P.inv.casco=5;setInterval(()=>{P.hp=stats.maxHp()},50);AutoCaca.cacar('tartaruga');AutoCaca.comecar();return AutoCaca.on+' '+(P.x|0)+','+(P.z|0)"))
time.sleep(4); print('antes',t.js("return AutoCaca.on+' '+AUTO.on")); t.js("Encomendas.ir('eq_mare');return 1"); time.sleep(.5); print('depois',t.js("return AutoCaca.on+' '+AUTO.on"))
t0=time.time()
while time.time()-t0<55:
    r=t.js("const n=NPCS.find(o=>o.name==='Peixeiro Bené');if(dialogOpen||Math.hypot(n.x-P.x,n.z-P.z)<4.6){if(!dialogOpen)talk(n);const b=[...document.querySelectorAll('#dialog .dopts button')].find(b=>b.textContent.includes('Entregar'));if(b){b.click();return 'ENTREGOU'}}return Math.hypot(n.x-P.x,n.z-P.z)|0")
    if r=='ENTREGOU': break
    time.sleep(1.5)
time.sleep(1); print(r,round(time.time()-t0),t.js("return [Quests.feita('eq_mare'),P.inv.luvas_valdora,P.inv.casco,document.getElementById('dialog').textContent.slice(0,150),__err.join()].join(' | ')"))
