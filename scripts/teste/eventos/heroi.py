# heroi.py porta classe nivel grau [semguilda]: entra, veste e registra o nome
from ev import *
p,c,lv,g=int(sys.argv[1]),sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
t=T(p); t.entra('R'+c[:3],c); prep(t,lv); time.sleep(.3)
if len(sys.argv)>5: t.js("const n='Jg'+Math.floor(Math.random()*99999);try{await Nuvem.nome(n,Contas.slot);P.name=n}catch(e){}return 1")
else: print('guilda',guilda(t))
B='/home/user/dancer-ragnarok-/scripts/teste/balanco/'
t.js("window.__LVC=Array.from({length:10},(_,k)=>[110+Math.round(k*30/9),k+4,k]);window.__rn=renderer.render;return 1")
for a in ('sim0','sim1b','sim2'): t.js(open(B+a+'.txt').read())
print(p,t.js("renderer.render=window.__rn;clearInterval(window.__ud);window.veste=(c,L,g)=>{SIM.heroi(c,L);const v=Atributos.comeco();Atributos.gasta(v,ptsTotais(L,P.tier),'atq');Object.assign(P,v);SIM.monta(L,g);P.rel={};P.relEq=[];if(g===3)for(const s of SKILLS)if(P.skillLv[s.id]>0)P.skillLv[s.id]=SK_TOPO;P.hp=stats.maxHp();P.sp=stats.maxSp();P.xp=0;try{buildHotbar()}catch(e){};return P.name+' '+P.cls+P.lv};return veste('%s',%d,%d)"%(c,lv,g)),err(t))
