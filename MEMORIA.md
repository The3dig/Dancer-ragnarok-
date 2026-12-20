# Memória do projeto (o que aprendemos conversando com o Rone)

Resumo das conversas longas, para a conversa nova não começar do zero.
Ler junto com `CLAUDE.md` (regras) e `ESTADO.md` (versões e pendentes).

## Como o Rone trabalha
- Joga no iPhone e no Mac; manda foto/vídeo do bug. Resposta curta, em português.
- Pede arte ao Gemini (um prompt por vez). Modelo 3D: Gemini → TRELLIS → `.glb`.
- Cuida do gasto: conversa longa gasta com contexto relido. Melhor abrir
  conversa nova por assunto e deixar o contexto nestes arquivos.
- Já reclamou várias vezes de ícone feio/quebrado: revisar ícone em foto
  antes de publicar, sempre.

## Mapa do jogo no código (`3d/game3d.js`)
- `mapaDe(x,z)`: z < -300 é o "mundo de baixo" dividido por x:
  praia (x<-250), valdora, floresta (>250), vale (>650), cidade (>1000),
  memórias (>=1400). O resto é o reino (Solmira). Torre: `inTower(z)`, TZ=420.
- Zonas com nome e música: lista `solmira: { name, music, town }` (~linha 2435).
- Cada região tem arquivo próprio: `solmira.js`, `praia.js`, `valdora.js`,
  `floresta.js`, `vale.js`, `cidade.js`, `memorias.js`, `catacumbas.js`,
  `central.js`, `tower.js`, `fendas.js`, `arena.js`, `arena_faccoes.js`.
  Para um mundo novo, copiar o jeito de um deles.
- Passagens entre mapas: PGATE, RGATE_P, VGATE_R, MGATE, CGATE, VALE_GATE,
  FGATE, VGATE_V. Limiar = `Catacumba.LIM` (x 2080, z 1700, r 150), com
  `C.EXTRAS` e `C.ANEXOS`. Muro/portão: o desenho tem que bater com `blocked()`.

## Lições (bugs que já aconteceram)
- Imagem sem `GAME_BASE` vira "?" no site (Presença e estandartes, 10/12).
- Muro sem vão na colisão: herói atravessa (Arena das Facções).
- Chão na mesma altura pisca: `polygonOffset` ou afastar uns cm.
- Bicho que "Desviou" e fica parado: causa raiz não achada; o AUTO larga o
  bicho (`desvT`, `semDano`) para não gastar o offline parado.
- Torre: 90 andares; dos 31 aos 90 usa `curva(i)` lisa (antes saltava 11x).
- Várias conversas usam o mesmo ramo: `git fetch` + `merge` antes de começar.

## Livro (só leitura, repositório kravenox)
- Texto: ramo `origin/livros-originais` (`livro/livro-1-...md`, `livro-2-...md`).
- Fichas de lugares: ramo `origin/livros-reino-quebrado` (`universo/lugares/`).
- Lugares do livro que ainda NÃO estão no jogo (conferir no texto):
  Cidade das Cinzas; Além das Montanhas / A Primeira Cidade; Vila sem Nome;
  Cidade sem Nome; Cidade dos Espinhos; Prisão entre Mundos; Biblioteca do Fim;
  Mundo sem Nome; Estrada entre as Estrelas; Mundo Verde.

## Pendências de arte
- Thornox no TRELLIS (o prompt do Kravenox já foi dado).
- Primeiro Silêncio: esperando `.glb` (imagem em `3d/arte/para3d/silencio_corpo.jpg`).
- Ícone de jarro; lote 3 antigo; revisão geral de ícones.
