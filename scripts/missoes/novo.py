# entra de novo nos dois (página nova) e deixa pronto
import threading
from f import T
def vai(p,n):
    t=T(p); t.entra(n,'kravenox'); t.js("window.__err=[];window.onerror=(m,s,l)=>{__err.push(m+' '+s+':'+l)};window.confirmaAv=1;closeDialog();document.querySelectorAll('#pres').forEach(e=>e.remove());return 1")
L=[threading.Thread(target=vai,args=a) for a in ((9101,'Cel'),(9102,'Pc'))]
[x.start() for x in L]; [x.join() for x in L]
