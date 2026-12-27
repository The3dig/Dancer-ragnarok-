# Tela de escolha do herói (26/12; no jogo desde 27/12)

Pedido do Rone: clicar no herói e ele atacar; do lado a história e as habilidades; passar o mouse diz o que a habilidade faz; apertar solta
com a animação completa; botão Vídeo; som de cada herói ao ser escolhido; quem já tem personagem vê a mesma comemoração ao entrar.
**Limite dele: "Não mexer nada no jogo, isso é tudo no login."**

## Como está ligada
- A tela é uma **página à parte** (`3d/escolha/index.html`), aberta por cima do login num quadro (`iframe`). Assim os ajustes dela nos golpes,
  a cena, a câmera e os sons ficam só ali: nada do mundo, da luta, dos sons ou dos modelos do jogo muda.
- `3d/escolha/ponte.js` (carregado no `3d/index.html`, antes do `contas.js`) abre e fecha a tela, passa os personagens da conta e faz o que
  só o jogo faz: conferir o nome, criar, entrar, apagar, sair da conta, voltar.
- **A tela antiga continua inteira** (`3d/palco.js` e `contas.js`) e é a reserva: celular fraco (`leveAuto = fraco`), arquivo que não veio,
  falta de memória ou jogo que fechou nesta tela caem nela sozinhos. Para abrir a antiga de propósito: `#telaantiga` no endereço.
- Ganchos no jogo: `contas.js` (`Ponte.prepara`, `Ponte.abre`, `Ponte.larga`), uma linha no `loop` do `game3d.js` (`window.ESCOLHA`),
  um `<script>` no `3d/index.html` e uma linha no `scripts/publicar.sh`.

## Arquivos (3d/escolha/)
- `nucleo.js`: o mínimo do `game3d.js` para os arquivos do jogo rodarem sozinhos. `ajuste.js`: não deixa o efeito tapar o herói nesta tela.
- `coreografia.js`: movimentos do corpo inteiro (35 sequências) por cima dos ossos que os heróis já têm. `pano.js`: cabelo, vestido e capa soltos.
- `palco.js`: o lugar de cada herói, câmera, ataque de três golpes, inimigos, brilho e o que acontece em cada habilidade.
- `filme.js`: o vídeo de cada herói, filmado na hora no próprio palco. Roteiro em `FILME`.
- `tela.js`, `tela.css`, `index.html`: o que a pessoa lê e aperta.
- `dados.js`, `hab/`, `vozes.js` e `3d/som/heroi.bin`: gerados, não editar à mão.
- `prova.html`, `prova.js`: conferir a tela em vários tamanhos com uma conta de mentira, sem servidor.

## Mudou habilidade, forma ou ícone no jogo?
O `publicar.sh` já chama `node scripts/escolha/gera.js`, que refaz `dados.js` (de `classes.js`, `renascer.js` e `degraus.js`) e as folhas de ícones.
Se entrar herói novo ou o número de habilidades deixar de ser 20, o gerador avisa e a tela fica com os dados de antes: ajustar `tela.js` e `palco.js`.
Os sons dos heróis: `node scripts/escolha/gera.js --vozes` (esculpidos do zero em `vozes.py`).

## Testar
- `node scripts/escolha/foto.js roteiro.js`: a tela sem navegador (jsdom + headless-gl), num contexto limpo, com as mesmas regras do navegador.
- `scripts/teste/base.js` entra pela tela antiga (`reino-tela-antiga`), então os testes de sempre continuam valendo.

## Cuidado aprendido em 27/12
A prévia não abriu no iPhone por um nome sem declarar (`E = ...` em modo estrito). O contexto do jsdom deixava isso passar calado; o `foto.js`
agora roda num contexto limpo e um erro desses para o teste na hora.

Histórias dos heróis: palavras nossas, a partir do que o jogo já conta. Falta conferir com o livro (o Rone foi avisado).
