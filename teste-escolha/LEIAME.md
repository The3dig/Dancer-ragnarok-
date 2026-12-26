# Teste da tela de escolha do herói (26/12)

Pedido do Rone: clicar no herói e ele atacar; do lado a história e as habilidades; passar o mouse diz o que a habilidade faz;
apertar solta a habilidade com a animação completa. **É um teste separado: nada daqui entra no jogo sem o ok dele.**

- `nucleo.js`: o mínimo do `game3d.js` para os arquivos do jogo rodarem sozinhos.
- `coreografia.js`: movimentos novos do corpo inteiro (35 sequências) por cima dos ossos que os heróis já têm.
- `palco.js`: o lugar de cada herói, câmera, ataque de três golpes, inimigos, brilho e o que acontece em cada habilidade.
- `ajuste.js`: não deixa o efeito tapar o herói nesta tela.
- `tela.js`, `tela.css`, `index.html`: o que a pessoa lê e aperta. No celular: tocar solta, segurar só mostra o que faz.
- `monta.js`: junta tudo em `pronto/`. Copia os arquivos do jogo SEM MUDAR e tira o texto das habilidades do `classes.js`, `renascer.js` e `degraus.js`.
- `foto.js`: fotografa a tela sem navegador (jsdom + headless-gl), para conferir.

```bash
node teste-escolha/monta.js      # gera teste-escolha/pronto/ (não vai para o Git)
```

Histórias dos heróis: escritas para esta tela, com palavras nossas, a partir do que o próprio jogo já conta. Rever com o livro antes de ir para o jogo.

Se for aprovado, no jogo muda: a tela de escolha (`3d/palco.js`) passa a usar estes arquivos; os movimentos do `coreografia.js` podem valer também na luta.
