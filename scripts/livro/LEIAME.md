# Livro do Colecionador (`3d/livro.js`)

Um livro só para tudo o que se junta no jogo, pedido do Rone de 27/12. Abre no botão do livro, na barra de cima.

## Como é

- **Dez abas** (`ABAS`): Chapéus, Pets, Armas, Armaduras (com luvas e botas), Joias, Cartas, Relíquias, Montaria, Materiais e Outros. Mais a página **Início**, com quanto falta em cada uma.
- **Chapéus e Pets são as janelas de antes** (`chapeus.js` e `mascotes.js`, sem mexer nelas): o livro põe a tira das abas do lado (`poe` e `vigia`). Regras, bônus e o que cada um tem ficam lá.
- **A peça entra sozinha** quando a pessoa acha (`confere`, a cada 0,9 s). Nada é entregue; vender ou quebrar depois não tira do livro.
- **Quem já jogava** começa com tudo o que tem ou já teve e dá para saber (`comeca`): mochila, vestido, cartas encaixadas, baú da casa, túmulo, leilão, banca, desafios.
- **Completar uma aba dá só um título.** Nenhum bônus. Os nomes foram criados para o jogo, não estão no livro do Rone.
- **O que não dá mais para conseguir não conta** (`da`): peça de outro herói, a joia e o medalhão da outra facção, peça que saiu de linha.

## O que fica salvo

`P.livro = { s, n, u }` (está na lista `keep` do `save()`):
- `s`: o que foi achado, 5 letras por item (`cod(id)`), tudo num texto só. O livro cheio pesa 2 mil letras.
- `n`: o que ainda não foi visto (a bolinha vermelha). `u`: os oito últimos achados.

Chapéus, pets, relíquias e montaria não são gravados aqui: a conta sai de onde já moram (`P.chap`, `P.pets`, `P.rel`, ninho).

## Item novo no jogo

Entra sozinho na aba certa (`abaDe`). Se ele **não cai de monstro**, pôr uma linha em `VEM` dizendo de onde vem: o teste acusa quem ficou sem.

## Teste

```bash
cd scripts/mascotes/laboratorio && C=700 bash roda.sh ../../livro/t_livro.js     # uns 65 s, o jogo inteiro em simulação
```
Os erros contados no `RES` do fim são de imagem e som, que a simulação não tem.
