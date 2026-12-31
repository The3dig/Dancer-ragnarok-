from q import pega; from save import base; import time,sys
w=pega('c'); w.tam(844,390)
eq={'arma':'espada_cristal','capacete':'elmo_ferro'}
s=base(); w.abre(); w.ate("typeof start==='function' && typeof Livro!=='undefined' && document.readyState==='complete'")
its=w.js("const G=s=>Object.keys(ITEMS).filter(id=>ITEMS[id].kind==='equip'&&ITEMS[id].slot===s&&!ITEMS[id].cls&&(ITEMS[id].price>0||ITEMS[id].set)&&Vida.nivelItem(id)<50);return {arma:G('arma')[0],capacete:G('capacete')[0],armadura:G('armadura')[0],luvas:G('luvas')[0],anel:G('anel').slice(0,2),botas:G('botas')[0]}")
s['equip']={'arma':its['arma'],'capacete':its['capacete'],'armadura':its['armadura'],'luvas':its['luvas'],'botas':its['botas'],'anel1':its['anel'][0],'anel2':its['anel'][1]}
w.entra(s); time.sleep(1.5); print(w.js("return [window.__labE.filter(e=>!/^aviso THREE/.test(e)).slice(0,8), Livro.pontos(), Livro.rank(), P.livro.r, Object.values(ITEMS).length, Livro.listas().conta.cartas.reduce((a,id)=>a+Livro.pesoC(id),0), stats.maxHp(), stats.atk()]"))
