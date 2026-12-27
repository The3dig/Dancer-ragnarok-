# Mascotes: desenhos e testes (27/12)

O código do jogo é o `3d/mascotes.js`. Aqui ficam só as ferramentas.

## Os 104 desenhos (`3d/arte/mascotes/`)
`<bicho>.webp` é o medalhão do mascote e `isca_<bicho>.webp` a isca dele: 192 px, uns 10 KB cada. Saem do próprio modelo 3D do jogo, sem Gemini e sem Canva.

1. `bash scripts/mascotes/laboratorio/roda.sh ../mini.js` fotografa os 52 bichos com fundo transparente em `/tmp/lab/mini` (`SO="pompom zunzum"` faz só alguns). O enquadramento de cada um está em `conf.json`.
2. `NODE_PATH=/tmp/lab/node_modules RAIZ=$PWD node scripts/mascotes/compoe.js /tmp/lab/mini 3d/arte/mascotes` monta o medalhão e a isca. A cor do fundo é a do lugar onde o bicho vive (`LUGAR`); chefe tem aro de ouro.

Bicho novo que possa virar mascote: pôr em `conf.json` e em `LUGAR`, rodar os dois e conferir a 50 px.

## Os testes (o jogo inteiro numa simulação, sem navegador)
`laboratorio/jogo.js` é o mesmo motor de `scripts/escolha/foto.js`, abrindo o jogo em vez da tela de heróis. Precisa de `jsdom`, `gl` e `@napi-rs/canvas` numa pasta fora do repositório (`LIB=/caminho/node_modules`, senão `/tmp/lab/node_modules`).

- `bash scripts/mascotes/laboratorio/roda.sh t_bolsa.js`: save antigo, repetidos, quintal cheio, save estragado, janela.
- `... t_captura.js`: golpe de um milhão, espinhos, veneno, bicho do servidor, falha, sucesso, caça automática.
- `... t_leilao.js`: vende, compra, retira e cai a internet, com o servidor local (`bash scripts/teste/sobe.sh` antes).
- `... t_ninho.js`: os nove itens do Ninho. Com `ID=osso_oco` ele anda de verdade até a porta.

Cada linha sai com `OK` ou `FALHOU`.
