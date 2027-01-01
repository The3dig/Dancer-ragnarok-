from ev import *
# cast.py porta tipo dia segundos [foto]
p,tipo,dia,seg=int(sys.argv[1]),sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
t=T(p); o=[]
t.js("window.PULA=1;closeDialog();AutoCaca.on&&AutoCaca.parar();clearInterval(window.__bt);clearInterval(window.__sp);if(zoneOf(P.x,P.z)==='castelo')Castelo.sair();return 1"); time.sleep(.6)
o.append(t.js("IMORTAL=1;P.gEv=null;__log.length=0;__err.length=0;const a=hora(%d,%s);Castelo.entrar();const i0={};for(const k in P.inv)i0[k]=P.inv[k];window.__i0=i0;window.__z0=P.zeny;window.__t0=time;return a.slice(16,24)+' '+zoneOf(P.x,P.z)+' lv'+P.lv"%(dia,'21,2,3' if tipo=='pvp' else '21,0,2')))
time.sleep(2.5)
AUTO="P.autoCfg={bichos:[],skills:[],fora:[],hp:0,sp:0,parar:0,cura:0,raio:40};if(!AutoCaca.on)AutoCaca.comecar();return AutoCaca.on"
if tipo=='baus':
    t.js("window.__bt=setInterval(()=>{const bs=Castelo._baus();const m=mobs.find(m=>m.mimico&&!m.dead);if(m){P.x=m.x+1.6;P.z=m.z;P.face=Math.atan2(m.x-P.x,m.z-P.z);attack();return}if((window.__bw=(window.__bw||0)+1)%50)return;const b=bs.find(b=>!b.ab);if(b){P.x=b.x+1.2;P.z=b.z;const n=Castelo.nearest();n&&n.fn()}},100);return 1")
else:
    o.append('auto '+t.js(AUTO)); t.js("window.__sp=setInterval(()=>{P.sp=stats.maxSp()},200);return 1")
t0=time.time()
while time.time()-t0<seg:
    o.append(t.js("return Math.round(time-__t0)+'s '+Castelo.pontos()+' pts '+P.gEv.prem+' pr | '+(document.getElementById('placar-ev')?.innerText||'').replace(/\\n/g,' ')+' | '+mobs.filter(m=>m.castelo&&!m.dead).map(m=>m.d.name.split(' ')[0]+' '+Math.round(m.hp/m.maxHp*100)+'% d'+Math.round(Math.hypot(m.x-P.x,m.z-P.z))).join(', ')")); time.sleep(4)
if len(sys.argv)>5: t.js("window.PULA=0;return 1"); time.sleep(2.5); t.foto(sys.argv[5]); t.js("window.PULA=1;return 1")
t.js("AutoCaca.on&&AutoCaca.parar();clearInterval(window.__bt);clearInterval(window.__sp);return 1")
o.append('ganhou: '+t.js("return (P.zeny-__z0)+' cr; '+Object.keys(P.inv).filter(k=>(P.inv[k]||0)!==(__i0[k]||0)).map(k=>k+' '+((P.inv[k]||0)-(__i0[k]||0))).join(', ')"))
o.append(logs(t)[-1500:]); o.append('ERROS '+err(t)); print('=====',p,tipo,*o,sep='\n',flush=True)
