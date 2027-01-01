# Livro do Colecionador (`3d/livro.js`)

Um livro só para tudo o que se junta no jogo, pedido do Rone de 27/12. Abre no botão do livro, na barra de cima.

## Como é

- **Onze abas** (`ABAS`): Chapéus, Pets, Armas, Armaduras (com luvas e botas), Joias, Cartas, Relíquias, Montaria, Móveis, Materiais e Outros. Mais a página **Início**, com o rank, quanto falta em cada uma e os oito ranks.
- **Chapéus e Pets são as janelas de antes** (`chapeus.js` e `mascotes.js`, sem mexer nelas): o livro põe a tira das abas do lado (`poe` e `vigia`). Regras, bônus e o que cada um tem ficam lá.
- **A peça entra sozinha** quando a pessoa acha (`confere`, a cada 0,9 s). Vender ou quebrar depois não tira do livro.
- **Guardar** (31/12): nas abas de `GUARDA`, a pessoa entrega uma peça e pode tirar de volta (`guarda`, `tira`, `guardaTudo`). Nas cartas, ganhar dá ataque e magia e guardar dá vida, até 12% cada (`curva`, `pesoC`).
- **Rank de aventureiro** (31/12): 1 ponto por achado e mais 1 por peça guardada, em qualquer aba e nos chapéus (`RANKS`, `mede`). As medalhas saem de `scripts/medalhas_rank.py`.
- **Móveis** (31/12): moram no `comodos.js`; o Livro só mostra, conta e chama o `fazer` de lá.
- **Quem já jogava** começa com tudo o que tem ou já teve e dá para saber (`comeca`): mochila, vestido, cartas encaixadas, baú da casa, túmulo, leilão, banca, desafios.
- **Completar uma aba dá só um título.** Nenhum bônus por completar. Os nomes foram criados para o jogo, não estão no livro do Rone.
- **O que não dá mais para conseguir não conta** (`da`): peça de outro herói, a joia e o medalhão da outra facção, peça que saiu de linha.

## O que fica salvo

`P.livro = { s, n, u, g, r }` (está na lista `keep` do `save()`):
- `s`: o que foi achado, 5 letras por item (`cod(id)`), tudo num texto só. O livro cheio pesa 2 mil letras.
- `n`: o que ainda não foi visto (a bolinha vermelha). `u`: os oito últimos achados.
- `g`: o que está guardado, `{ carta: a versão entregue }`. `r`: o maior rank já comemorado.

Chapéus, pets, relíquias e montaria não são gravados aqui: a conta sai de onde já moram (`P.chap`, `P.pets`, `P.rel`, ninho).

## Item novo no jogo

Entra sozinho na aba certa (`abaDe`). Se ele **não cai de monstro**, pôr uma linha em `VEM` dizendo de onde vem: o teste acusa quem ficou sem.

## Teste

```bash
cd scripts/mascotes/laboratorio && C=700 bash roda.sh ../../livro/t_livro.js     # uns 65 s, o jogo inteiro em simulação
```
Os erros contados no `RES` do fim são de imagem e som, que a simulação não tem.

`t_guarda.js` (31/12) roda dentro do jogo aberto, no navegador de teste: guardar, bônus, rank, móveis e todas as fichas. Devolve a lista; o que falhou começa com `ERRO`. O laboratório que abre o jogo sem servidor está em `scripts/livro/laboratorio/`.

`t_conjuntos.js` (01/01) confere a aba Conjuntos (`3d/conjuntos.js`) nos seis heróis, os caminhos até ela e a queda do nível 20. Leva uns 15 segundos.

`t_jornada.js` (31/12) confere a aba Montaria (`3d/jornada_ave.js`): sem a ave, os níveis 1 a 10, a conta dos itens, os botões e os retratos. Precisa de uns 10 segundos.
