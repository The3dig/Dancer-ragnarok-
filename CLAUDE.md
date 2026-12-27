# Reino Quebrado Online (MMO do Kravenox)

Projeto pessoal do Rone. As regras gerais do universo ficam no repositório
`The3dig/kravenox` (o livro é o cânone; mudanças de rumo vão para
`decisoes.md`).

**Comece lendo `ESTADO.md` e `MEMORIA.md`**: o que está pronto, o que está pendente e as
últimas versões. Ao terminar um trabalho, atualize o `ESTADO.md`.

## Idioma e jeito de falar

**Regra: falar com o Rone só em português.** Vale para TODA mensagem no chat:
avisos curtos durante o trabalho ("agora vou testar…"), resultados de teste,
perguntas, explicações e o resumo final. Nenhuma frase em inglês, nem as
curtinhas do meio do trabalho. Código, comentários, nomes de arquivo e commits
também em português.

- Respostas **curtas**. O Rone joga no iPhone e no Mac e lê no celular.
- Ele se preocupa com o gasto: fotografar só quando precisa, juntar as fotos
  numa grade pequena, não reler arquivo grande inteiro.
- **Arte nova sai do nosso estúdio** (regra do Rone, 25/12): nada de Gemini nem Canva. Ver "Arte" abaixo.

## Onde pode escrever

- **Dancer-ragnarok-** (este repositório): o jogo. Trabalhar no ramo da sessão.
- **The3dig/kravenox-jogar**: só dentro de `mmo/` (é o site publicado).
- **The3dig/kravenox** (o livro): **só leitura**.
- Cloudflare: só o worker **kravenox-mmo**. Nunca mexer no kravenox-duelo.
  A chave é posta pelo proxy da máquina: nunca pedir chave no chat.
- Não baixar assets gratuitos da internet. Não pagar nem assinar nada.
- Sem PR, a não ser que o Rone peça. Sem nome de modelo nos commits.

## O jogo é todo on-line

- Servidor: `servidor/` (Cloudflare, `kravenox-mmo.kravenox.workers.dev`).
- Para publicar o servidor, ver `servidor/LEIAME.md`.
- Novidade importante para os jogadores entra na lista `NOVIDADES` de
  `3d/avisos.js`, com um id novo. O aviso de uso de internet fica sempre
  no topo. (O `scripts/publicar.sh` faz isso sozinho.)

## Publicar (sempre com o script)

```bash
RODAPE="<linhas de autoria que a sessão pede>" \
  bash scripts/publicar.sh "mensagem do commit" ["título do aviso" "texto do aviso"]
```

Ele sobe as versões (`sw.js` dancarina-vN, rótulo "versão DD/MM · NNN" em
`3d/index.html`, `mmo/sw.js` kravenox-mmo-vN), gera `artifact.html` e as docs,
faz commit e push no Dancer, copia o que mudou para `kravenox-jogar/mmo/3d/`
e publica o site. Se `kravenox-jogar` não estiver clonado ao lado do Dancer,
clonar antes (`/home/user/kravenox-jogar`).

## Testar antes de publicar

```bash
bash scripts/teste/sobe.sh            # liga o jogo (8765) e o servidor local (8790)
node scripts/teste/exemplo.js         # cria conta + personagem, entra e fotografa
```

- `scripts/teste/base.js` tem `abrir()` e `foto()`; veja as dicas no topo dele
  (`#kravenox`, `#faccoes`, Central, herói imortal).
- Os servidores caem entre as conversas: rodar o `sobe.sh` de novo.
- **Mapa novo ou mexido: `node scripts/teste/caminhos.js <mapa>`** (regra do Rone, 24/12: muita
  gente joga no automático e no offline, então o AUTO tem que chegar em tudo). Confere se todo NPC,
  bicho e passagem é alcançável, sorteia trajetos e liga a caça automática de verdade. Só publicar
  com "todos chegaram" e `parado 0s`. O caminho do AUTO é o `3d/caminho.js` (mapa inteiro, usa `blocked()`).
- Teste demorado: rodar em segundo plano. Se falhar calado, ficam fotos velhas:
  conferir que saiu `RES`.
- Fotos de tela grande: reduzir antes de olhar (ex.: 844 px de largura).

## Regras de código que custaram caro

- **Imagem sempre com `(window.GAME_BASE || '')` na frente** de `'arte/...'`,
  também dentro de CSS montado no JS. No teste local funciona sem, mas no site
  publicado o jogo fica em `3d/` e a imagem quebra (vira "?"). Aconteceu em
  10/12 na tela da Presença e nos estandartes.
- Nada de comentário `//` no meio de uma linha com código depois; usar `/* */`.
- Superfícies na mesma altura piscam no celular (z-fighting): afastar uns
  centímetros ou usar `polygonOffset`.
- Muro, portão e corredor: conferir que o desenho bate com a colisão
  (`blocked()`), senão o herói "atravessa a parede".

## Ícones (regra do Rone, 05/12)

**Antes de publicar qualquer coisa, revisar os ícones** na foto do teste
(Mac e celular): nada de emoji grande em página, ícone gigante, cortado ou
quebrado. Usar os ícones pintados de `3d/arte/ui/` (e os de item via
`Icones.html`, os de item soltos em `3d/arte/icones/`, os de habilidade em
`3d/arte/hab/<herói>/`). O que não existir, fazer aqui ou pedir à outra conversa.

## Arte (regra do Rone, 25/12: "não precisa usar Gemini e Canva")

Dois Claudes fazem a arte, cada um a sua parte ("não façam a mesma coisa, dividem as obrigações"):
- **Esta conversa (o jogo):** ícones das **habilidades**, cartas, mapas, telas. As habilidades saem de
  `scripts/icones/` (`cinema.glsl` + `habilidades.js` + `hab_<herói>.js`; `roda_cinema.js` renderiza,
  `fecha_heroi.py` revela, põe a moldura e grava em `3d/arte/hab/<herói>/`). Cor de fundo e borda pelo tipo.
- **A conversa do Quadros do Cisma:** **equipamentos, relíquias e materiais**, esculpidos em Blender. Ela entrega em
  `kravenox-jogar`, ramo `claude/new-session-7fm2ni`, `kit-kravenox/equipamentos/512/<id>.webp`; aqui o
  `scripts/icones/recebe.py` corta e põe em `3d/arte/icones/`. Pasta dela: só leitura.
- O que ele reprovou como **infantil**: forma lisa e gordinha, cor viva chapada, contorno preto grosso, faísca em
  volta, peças repintadas iguais (`base.glsl`, `receitas.js`, `pinta.py`: não usar esse visual).
- O original recebido vai **como veio** para `3d/arte/originais/` e nunca é apagado. O que veio do Gemini antes de
  25/12 está registrado em `3d/arte/PEDIDOS_GEMINI.md`.
- Mostrar amostra ao Rone antes de fazer um lote grande em estilo novo.

## Livro e conteúdo novo

O livro é o cânone. Personagens e fatos: `The3dig/kravenox`, em `universo/`.

**Onde está o texto do livro** (não está no ramo `main` do kravenox!):
- `origin/livros-originais`: `livro/livro-1-reino-quebrado.md` e
  `livro/livro-2-o-reino-da-escolha.md` (texto inteiro, ~80 mil palavras).
- `origin/livros-reino-quebrado`: fichas de lugares em `universo/lugares/`
  (cidade-submersa, floresta-morta, valdora, vale-dos-mortos) e o
  `documentos/documento-mestre-v1.md`.
- Ler sem trocar de ramo: `git show origin/livros-originais:livro/livro-1-reino-quebrado.md`.
  Não ler o livro inteiro de uma vez: procurar o capítulo (`grep -n "^#"`).
Conteúdo inventado para o jogo leva a marca "Criado para o jogo, não está no
livro" (no comentário ou na ficha).
