# Bancada dos eventos

Mede um evento com o jogo de verdade, no automático, sem esperar a hora dele (o relógio da página é adiantado). Feita em 01/01/2027.

## Ligar
1. `bash scripts/teste/sobe.sh` (jogo na 8765) e `node scripts/teste/servidor_sem_wrangler.mjs 8790` (servidor local).
2. Copiar esta pasta para `/tmp/wk` e rodar `bash /tmp/wk/liga.sh`: abre duas páginas WebKit, 9101 (celular, 844x390) e 9102 (Mac, 1366x700).
3. Entrar com um herói vestido: `python3 heroi.py 9101 seraphyne 300 1` (porta, classe, nível, grau). Entrar nas duas com uns 8 s de diferença.
   Grau 1 = equipamento comum, grau 3 = forte, com habilidades no 15.

## Medir
- `tr.py <porta> <classe> <grau> <segundos> [fsinos|fcinzas|ftrono]`: corre uma Fenda no automático e mostra vida do chefe, quedas e poções. `CONT=1` segue a corrida que já está andando.
- `cast.py <porta> <bonecos|monstros|baus|chefe|pvp> <dia> <segundos>`: evento do castelo. `solo.py <porta> <semana> <segundos>`: quanto dura o Campeão. `junto.py`: as duas páginas juntas.
- `convida.py 9102`: põe a 9102 na guilda da 9101.
- Na página: `hora(dia, h, m, s)` adianta o relógio, `__log` guarda as mensagens, `__err` os erros.
- O tempo que vale é o do jogo (`time`), não o do relógio: com duas páginas abertas o jogo anda mais devagar que o real.

## Como decidir
- Três perfis: iniciante da faixa (grau 1), forte (grau 3) e os dois juntos. **Nunca medir pelo Ludi.**
- Chefe de evento: de 3 a 6 minutos para o comum sozinho, mais de um minuto para o forte, sem queda do comum no automático. Golpe comum tira de 3% a 9% da vida do iniciante.
- As contas moram em `3d/forca.js` (o jeito de usar está no topo do arquivo), o prêmio em `3d/premios.js`, e o automático sai dos círculos por `3d/desvio.js`.

`invasao_pela_metade.patch`: a Invasão e a Chuva de Estrelas novas, escritas e **não testadas** (`git apply` na raiz do repositório; falta pôr `Eventos.brinca()` no `evento()` do `3d/auto.js`).
