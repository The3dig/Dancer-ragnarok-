from ev import *
import os
# tr.py porta classe grau seg [zona] : corre a fenda no automático e cronometra
p,c,g,seg=int(sys.argv[1]),sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); z=sys.argv[5] if len(sys.argv)>5 else 'ftrono'; lv={'ftrono':300,'fcinzas':200,'fsinos':140}[z]
t=T(p); CONT=os.environ.get('CONT'); M=os.environ.get('MODO','so')
if not CONT: print(t.js(("window.PULA=1;closeDialog();AutoCaca.on&&AutoCaca.parar();document.getElementById('autowin')?.classList.add('hidden');if(inTower(P.z)){P.x=VIL.x;P.z=VIL.z+6}P.dead=false;const r=veste('%s',%d,%d);IMORTAL=0;P.tier=Math.max(P.tier||0,3);P.dgSemana=null;P.fendaRun={};P.fendaBau={};if('@M'==='grupo')Bots.candidatos().slice(0,3).forEach(c=>Bots.chamar(c.i,1));__log.length=0;__err.length=0;P.inv.red_x=P.inv.red_g=P.inv.red_m=P.inv.red=900;clearInterval(window.__sp);window.__sp=setInterval(()=>{P.sp=stats.maxSp()},200);window.__mo=0;return r+' tier '+P.tier"%(c,lv,g)).replace('@M',M)))
if not CONT: time.sleep(.5); print(t.js(("MASMORRAS['%s'].entrar('@M',undefined,true);window.__t0=time;return zoneOf(P.x,P.z)"%z).replace('@M',M))); time.sleep(3)
A="P.autoCfg={bichos:['fd_sombra','fd_espinho','fd_sentinela','fd_eco_sino','fd_sineiro','fd_brasa','fd_eco_cinza','fd_queimado'],chefes:true,skills:[],fora:[],hp:60,sp:0,parar:0,cura:60,raio:90}"
t.js(A+";AutoCaca.comecar();return 1"); t0=time.time(); ant=''; ini=None
while time.time()-t0<seg:
    r=t.js("""if(P.dead&&!window.__dd){__mo++;window.__dd=1}if(!P.dead){window.__dd=0;if(zoneOf(P.x,P.z)!=='%s'&&__mo<9){MASMORRAS['%s'].entrar('so')}if(!AutoCaca.on){%s;AutoCaca.comecar()}}
    const V=mobs.filter(m=>m.fenda&&!m.dead),b=V.find(m=>m.papel==='c'||m.papel==='t');return [Math.round(time-__t0)+'s','vivos '+V.length,b?b.papel+' '+(b.hp/b.maxHp*100).toFixed(1)+'%%'+(b.invul?' imune':''):'-','vida '+Math.round(P.hp/stats.maxHp()*100),'quedas '+__mo,'poc '+(3600-P.inv.red_x-P.inv.red_g-P.inv.red_m-P.inv.red),zoneOf(P.x,P.z),P.fendaBau['%s']?'BAU':''].join(' | ')"""%(z,z,A,z))
    print(r,flush=True)
    if 'BAU' in r: break
    time.sleep(3)
t.js("AutoCaca.on&&AutoCaca.parar();return 1"); print(err(t))
