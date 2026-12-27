# Balanço: quanto vale cada equipamento, carta, conjunto e relíquia

O herói luta no AUTO de verdade contra um alvo que não morre, sempre com os mesmos sorteios, e a conta compara com e sem o item.

1. `bash scripts/teste/sobe.sh` e abrir o jogo: `PORTA=9333 HASH="#dia" node scripts/teste/vivo.js` (deixar aberto).
2. Carregar o simulador, nesta ordem, com `node scripts/teste/fala.js @arquivo`:
   primeiro `window.__LVC=Array.from({length:10},(_,k)=>[110+Math.round(k*30/9),k+4,k])`, depois `sim0`, `sim1b`, `sim2`, `sim3`, `sim4`.
3. Medir:
   - cartas: `window.__n=3; window.__cls2=['kravenox','erya']; window.__cs=[['carta_kravenox_t4','anel',160]]` e `run_e.txt` (percentual de dano a mais, por herói);
   - conjuntos: `run_s.txt` (`window.__sets` escolhe quais);
   - relíquias: `run_r.txt` (`window.__rl` escolhe quais);
   - caminhos de atributos: `window.__a={cls:['kravenox','erya'],lvs:[110,200],ws:{atq:'atq',eq:'eq',res:'res'},n:2}` e `run_a.txt`, de novo até sair `falta: 0` (dano em 9 s e quantos golpes aguenta).

Cuidados que custaram caro: medir a base ao lado de cada item (o jogo muda no meio do teste); usar `S.carta` (relógio de mentira), porque os golpes à distância dos magos chegam por `setTimeout`;
diferença menor que 5% é sorteio. O alvo fica na metade da vida: "vida quase cheia" e "menos de 30%" entram na conta à parte.
