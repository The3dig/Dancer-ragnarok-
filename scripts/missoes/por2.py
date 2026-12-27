from f import T
import time
t=T(9103)
t.js("closeDialog();P.x=2060;P.z=1760;return 1"); time.sleep(1.5); t.js("Encomendas.ir('eq_sineira');return 1")
for i in range(24):
    time.sleep(2); r=t.js("return dialogOpen+' '+document.getElementById('dialog').textContent.replace(/\\s+/g,' ').slice(0,160)+' | '+P.x.toFixed(1)+','+P.z.toFixed(1)+' '+AUTO.on+' '+(P.qGo&&P.qGo.name)")
    if i%4==0: print(r[-60:])
    if r.startswith('true'): break
print(i,r); print(t.js("const b=[...document.querySelectorAll('#dialog .dopts button')].find(b=>b.textContent.includes('Outros'));b&&b.click();return new Promise(o=>setTimeout(()=>o(document.getElementById('dialog').textContent.slice(0,90)),300))"))
