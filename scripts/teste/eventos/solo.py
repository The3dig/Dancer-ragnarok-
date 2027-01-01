from ev import *
# quanto o Chefe dura na mão de um só: solo.py porta semana
p,w=int(sys.argv[1]),sys.argv[2]; t=T(p)
t.js("closeDialog();AutoCaca.on&&AutoCaca.parar();if(zoneOf(P.x,P.z)==='castelo')Castelo.sair();P.gEv=null;P.dead=false;P.hp=stats.maxHp();IMORTAL=0;PULA=1;P.inv.red_x=P.inv.red_g=P.inv.red_m=P.inv.red=900;clearInterval(window.__sp);window.__sp=setInterval(()=>{P.sp=stats.maxSp()},200);hora(2,21,0,3);window.OFF+=7*864e5*(%s);return 1"%w); time.sleep(.6)
t.js("Castelo.entrar();return 1"); time.sleep(3.2); t.js("P.autoCfg={bichos:[],skills:[],fora:[],hp:50,sp:0,parar:0,cura:50,raio:40};AutoCaca.comecar();return 1"); time.sleep(9)
Q="const c=mobs.find(m=>m.chefeG&&!m.dead);return [time,c?c.hp/c.maxHp:-1,P.hp/stats.maxHp(),3600-P.inv.red_x-P.inv.red_g-P.inv.red_m-P.inv.red].join()"
a=list(map(float,t.js(Q).split(','))); time.sleep(float(sys.argv[3]) if len(sys.argv)>3 else 30); b=list(map(float,t.js(Q).split(',')))
v=(a[1]-b[1])/(b[0]-a[0]); print(p,t.js("return P.cls+' lv'+P.lv"),'por segundo %.3f%%'%(v*100),'dura %.1f min'%(1/v/60 if v>0 else 0),'vida %d%% pocoes %d em %ds'%(b[2]*100,b[3]-a[3],b[0]-a[0]),'forca x%.2f'%(v*600))
t.js("AutoCaca.parar();Castelo.sair();return 1")
