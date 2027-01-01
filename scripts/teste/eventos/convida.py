from ev import *
a=T(9101); g=guilda(a); nl=a.js("return P.name")
for p in map(int,sys.argv[1:]):
    t=T(p); n=t.js("return P.name")
    r1=a.js("try{return JSON.stringify(await Nuvem.api('POST','/conta/guilda/convidar',{vaga:Contas.slot,nome:P.name,alvo:'%s'}))}catch(e){return 'x '+e.message}"%n)
    r2=t.js("try{return JSON.stringify(await Nuvem.api('POST','/conta/guilda/aceitar',{vaga:Contas.slot,nome:P.name,guilda:%s}))}catch(e){return 'x '+e.message}"%g)
    t.js("Guilda.abrir(true);setTimeout(()=>Guilda.abrir(false),1200);return 1"); time.sleep(1.6); print(p,n,str(r1)[:80],str(r2)[:80],'minha',t.js("return String(Guilda.minha())"))
