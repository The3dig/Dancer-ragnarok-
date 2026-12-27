# Teste da tela de escolha do herói (26/12)

Pedido do Rone: clicar no herói e ele atacar; do lado a história e as habilidades; passar o mouse diz o que a habilidade faz;
apertar solta a habilidade com a animação completa. **É um teste separado: nada daqui entra no jogo sem o ok dele.**

- `nucleo.js`: o mínimo do `game3d.js` para os arquivos do jogo rodarem sozinhos.
- `coreografia.js`: movimentos novos do corpo inteiro (35 sequências) por cima dos ossos que os heróis já têm.
- `palco.js`: o lugar de cada herói, câmera, ataque de três golpes, inimigos, brilho e o que acontece em cada habilidade.
- `pano.js`: cabelo, vestido e capa soltos, com peso e vento. O modelo não muda: em repouso cada ponto fica onde o jogo põe.
- `filme.js`: o vídeo de cada herói, filmado na hora no próprio palco (botão Vídeo). Roteiro de cada um em `FILME`.
- `vozes.py`: o som que cada herói faz ao ser escolhido, esculpido do zero; o `monta.js` põe no banco de sons da prévia.
- `ajuste.js`: não deixa o efeito tapar o herói nesta tela.
- `tela.js`, `tela.css`, `index.html`: o que a pessoa lê e aperta. No celular: tocar solta, segurar só mostra o que faz.
- `monta.js`: junta tudo em `pronto/`. Copia os arquivos do jogo SEM MUDAR e tira o texto das habilidades do `classes.js`, `renascer.js` e `degraus.js`.
- `foto.js`: fotografa a tela sem navegador (jsdom + headless-gl), para conferir.

```bash
node teste-escolha/monta.js      # gera teste-escolha/pronto/ (não vai para o Git)
```

Histórias dos heróis: escritas para esta tela, com palavras nossas, a partir do que o próprio jogo já conta. Rever com o livro antes de ir para o jogo.

Se for aprovado, no jogo muda: a tela de escolha (`3d/palco.js`) passa a usar estes arquivos, só na hora de criar o personagem.

Limite do Rone (26/12): "Não mexer nada no jogo, isso é tudo no login." Se for aprovado, estes arquivos entram só na criação de personagem
(entrar no reino, escolher o personagem, criar novo); luta, habilidades, mapas e dados dos jogadores ficam como estão.

## Cuidado aprendido em 27/12
A prévia não abriu no iPhone por um nome sem declarar no `tela.js` (`E = ...` em modo estrito). O contexto do jsdom deixava isso passar calado.
Agora o `foto.js` roda os arquivos num contexto limpo, com as mesmas regras do navegador, e um erro desses para o teste na hora.
