# Relíquias do MMO, esculpidas

Uma de cada chefe, **68 no total, todas prontas** (25/12/2026). O nome do arquivo é o `id` da relíquia no jogo. A lista, com o dono e a lenda de cada
uma, é a do `mmo/PEDIDO_ARTE.md` (ramo `main`); aqui ela está em `fonte/reliquias.json`.

| Pasta | O que tem |
|---|---|
| `512/` | a relíquia com fundo transparente, 512 x 512 WebP, com um halo discreto da cor dela |
| `128/` | a mesma, já reduzida e com a nitidez certa para a mochila |
| `folha-*.jpg` | todas com nome, dono, lenda e o tamanho da mochila: campo e Reino, Torre, Abismo e Ossário, Livro II e Fendas, encontros e eventos |
| `fonte/` | o programa que esculpe (Blender por Python) |

Seis chegam mais perto no `128` que no `512`, porque a corrente ou o cordão as deixava miúdas na mochila: Presa do Alfa, os dois medalhões, Brasa
Guardada, Lanterna do Primeiro Guardião e Badalo Rachado.

## A regra do desenho

A lenda manda. A Bolsa de Ácido está furando o próprio frasco; o Olho que Não Pisca está preso de pálpebra aberta; da Boca Costurada sobraram três
pontos e o quarto está arrancado; a Coroa do Rei sem Nome tem o nome raspado por dentro. Nada de carinha, forma gordinha ou cor chapada: metal riscado,
osso sujo, pedra lascada. Runas, letras e símbolos são inventados: nenhum alfabeto de verdade.

## Como é feito

- `fonte/rbase.py`: vidro, gelo, mármore, madeira, membrana, cera, líquido, chama, fumaça, olho, pano pintado. O metal e o osso vêm de
  `../equipamentos/fonte/forja.py`.
- `fonte/r1_campo_e_reino.py` a `r4_livro_e_encontros.py`: uma função por relíquia.
- `fonte/acabamento.py`: enquadra, dá contraste, põe o halo e grava em 512 e 128. `fonte/folhas.py PASTA_DAS_FONTES` refaz as folhas.

```
cd fonte
$PY fazer.py --peca=olho_noite --saida=/tmp/r/olho_noite.png --px=380 --am=10      # rascunho, uns 15 s
$PY fazer.py --peca=olho_noite --saida=/tmp/r/olho_noite.png --px=720 --am=26      # final, uns 60 s
python3 acabamento.py /tmp/r ..
```
