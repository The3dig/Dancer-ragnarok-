# personagem antigo (como o de um jogador de hoje, sem a marca oc): salva, sai, entra e confere
from f import T
import time,json
t=T(9103); t.entra('Lin','lyra')
print(t.js("""P.lv=236;P.tier=3;P.zeny=1234567;P.qs={migrated:1,act:{v3:{k:{ecoCinza:5}},h1:{k:{}},s9:{k:{}},c7:{k:{raizNegra:4}}},done:{p1:1,p2:1,g7:1,s2:1,s10:1,h2:1,cap_cprisao_1:1},vistas:{s1:1}};P.inv.luvas_vale=2;P.inv.elmo_cidade=1;P.inv.cinza=3;P.equip.luvas='luvas_cidade';P.refine={luvas_cidade:7};save();return JSON.stringify([P.lv,P.qs,P.equip,P.refine,P.zeny])"""))
time.sleep(6); print('enviou',t.js("try{Nuvem.enviar&&Nuvem.enviar()}catch(e){return e.message} return 'ok'")); time.sleep(4)
t.entra('Lin','lyra'); t.js("window.__err=[];window.onerror=(m,s,l)=>{__err.push(m+' '+s+':'+l)};return 1"); time.sleep(3)
print(t.js("return JSON.stringify([P.lv,P.qs,P.equip,P.refine,P.zeny,P.inv.luvas_vale,P.inv.elmo_cidade,P.inv.cinza])"))
print(t.js("return Quests.novasCount()+' novas; estados '+JSON.stringify(Encomendas.todas().reduce((o,q)=>{const e=Encomendas.estado(q);o[e]=(o[e]||0)+1;return o},{}))+' '+__err.join()"))
t.js("closeDialog();window.PULA=0;Quests.talk(NPCS.find(n=>n.name==='Mascate Teodoro'));[...document.querySelectorAll('#dialog .dopts button')].find(b=>b.textContent.includes('O caminho que')).click();return 1"); time.sleep(1.5); t.foto('ped')
t.js("document.querySelector('#quadro [data-sim]').click();P.qs.act.eq_invisivel={k:{larvaAbismo:26}};P.inv.ovo_abismo=8;Quests.talk(NPCS.find(n=>n.name==='Mascate Teodoro'));[...document.querySelectorAll('#dialog .dopts button')].find(b=>b.textContent.includes('Entregar')).click();return 1"); time.sleep(2); t.foto('ent')
t.js("closeDialog();Quests.journal({aba:'novas',sel:'eq_sineira'});return 1"); time.sleep(1.5); t.foto('dia')
t.js("Diario.fecha();Livro.abre({item:'botas_vale'});return 1"); time.sleep(1.5); t.foto('liv')
