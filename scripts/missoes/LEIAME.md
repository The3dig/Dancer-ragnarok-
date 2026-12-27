# Missões de equipamento (`3d/encomendas.js`)

Pedido do Rone de 26/12: "cria quest secundárias que dão equipes, mas lembre-se que tem que ter o manual com tudo isso pra ela caçar e ler".

## Como é

- **26 missões secundárias**, do nível 2 ao 280, uma vez cada. Cada uma dá **uma peça que já existe**, e a história dela é a daquela peça.
- **Não dão o conjunto inteiro** (só o de Couro, do começo do jogo, fecha com missões). Na entrega, a janela mostra a peça, quantas do conjunto a pessoa tem, qual outra vem de missão e qual tem de ser caçada (com o botão que marca e leva).
- **Manual do Caçador, aba Missões:** as novas, as secundárias que já existiam e as da história e escondidas que dão peça. A escondida aparece sem dizer quem é, até a pessoa achar.
- A ficha da peça, no Manual e no Livro do Colecionador, também diz a missão.
- Aster, a Velha, o Bibliotecário, a Mulher sem Rosto e Liora ganharam uma quinta missão, que abre depois da primeira deles.

## Missão nova

Uma linha na lista `L` (ou em `CAP`, para os Capítulos). O item pedido tem de cair do bicho pedido na mesma missão: `todas.py` acusa.
`portal: 'fsinos'` é para quem fica num portal da Central. Não usar aspas nem itálico no texto: no jogo isso quer dizer frase do livro.

## Quando as Linhagens ligarem (item 1 da FILA)

A tabela `MISSAO` do `linhagem.js` já tem as nossas: a mesma missão passa a dar a peça do herói de quem entrega; `eq_fundo` e `eq_invisivel` dão 12 Retalhos.
**Decidir com o Rone** o que fazer por quem já entregou antes: a missão é uma vez só.

## Teste (navegador WebKit de verdade, no computador)

`f.py`, `vivo.py`, `liga.sh` e `novo.py` ligam dois navegadores (celular na porta 9101, computador na 9102) com o `scripts/teste/sobe.sh` ligado. Precisa de `apt-get install gir1.2-webkit2-4.1 python3-gi python3-gi-cairo`.

- `todas.py`: as 26 do começo ao fim, pelos botões de verdade, com as mortes contadas na mão.
- `mig.py`: a separação das missões escondidas (h1 e h2 viraram oc1 e oc2) e a história de "A queda" em diante.
- `rotas.py`: para onde o botão leva em cada missão, para pegar, fazer e entregar.
- `real.py 9101 eq_luvas 6 400`: uma missão inteira andando, caçando e entregando no automático.
O texto de três missões fala da peça de hoje e terá de mudar junto: `eq_vivo` (luvas, e passaria a dar o anel), `eq_fundo` (elmo) e `eq_invisivel` (botas).
