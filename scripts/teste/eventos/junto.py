# junto.py tipo dia segundos portas...: todos no mesmo evento, cada um no automático
from ev import *
import threading
tipo,dia,seg=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); PS=list(map(int,sys.argv[4:]))
AUTO="P.autoCfg={bichos:[],skills:[],fora:[],hp:50,sp:0,parar:0,cura:50,raio:40};if(!AutoCaca.on)AutoCaca.comecar();return AutoCaca.on"
def ini(p):
    t=T(p); t.js("window.PULA=1;window.IMORTAL=0;closeDialog();AutoCaca.on&&AutoCaca.parar();P.inv.red_x=P.inv.red_g=P.inv.red_m=P.inv.red=900;clearInterval(window.__sp);window.__sp=setInterval(()=>{P.sp=stats.maxSp()},200);if(zoneOf(P.x,P.z)==='castelo')Castelo.sair();P.gEv=null;P.dead=false;P.hp=stats.maxHp();__log.length=0;window.__err.length=0;window.__mort=0;if(!window.__om){window.__om=MASMORRAS.castelo.morreu;MASMORRAS.castelo.morreu=()=>{__mort++;__om()}}return 1"); time.sleep(.5)
    t.js("hora(%d,%s);Castelo.entrar();const i0={};for(const k in P.inv)i0[k]=P.inv[k];window.__i0=i0;window.__z0=P.zeny;window.__t0=time;return 1"%(dia,'21,0,2'))
for p in PS: ini(p); time.sleep(.3)
time.sleep(2.5)
for p in PS: T(p).js(AUTO)
t0=time.time()
while time.time()-t0<seg:
    for p in PS: print(p,T(p).js("if(!P.dead&&!AutoCaca.on){P.autoCfg&&AutoCaca.comecar()}const c=mobs.find(m=>m.chefeG&&!m.dead);return Math.round(time-__t0)+'s '+Castelo.pontos()+' pts; vida '+Math.round(P.hp/stats.maxHp()*100)+'% quedas '+__mort+' pocoes '+(900*4-P.inv.red_x-P.inv.red_g-P.inv.red_m-P.inv.red)+(c?' | chefe '+(c.hp/c.maxHp*100).toFixed(1)+'% '+c.nid.slice(-18)+' dono '+(c.dono===Net.me)+' d'+Math.round(Math.hypot(c.x-P.x,c.z-P.z)):' | sem chefe')+' gente '+Net.peers().filter(r=>r.s&&r.s.gid===Guilda.minha()).length"))
    time.sleep(6)
for p in PS:
    t=T(p); t.js("AutoCaca.on&&AutoCaca.parar();clearInterval(window.__sp);return 1"); print(p,'ganhou',t.js("return (P.zeny-__z0)+' cr; '+Object.keys(P.inv).filter(k=>(P.inv[k]||0)!==(__i0[k]||0)).map(k=>k+' '+((P.inv[k]||0)-(__i0[k]||0))).join(', ')"),'ERROS',err(t))
